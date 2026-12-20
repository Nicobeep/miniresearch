"""Offline regression checks for the local API and the standalone build."""
import json
import threading
import unittest
from http.client import HTTPConnection
from unittest.mock import patch

import build_web
import server


def records(*ids):
    articles = "".join(f"""
        <PubmedArticle><MedlineCitation><PMID>{pmid}</PMID>
        <Article><ArticleTitle>A <i>sample</i> title.</ArticleTitle>
        <Abstract><AbstractText Label="Aim">Test.</AbstractText></Abstract>
        <Journal><JournalIssue><PubDate><MedlineDate>2024 Nov</MedlineDate>
        </PubDate></JournalIssue></Journal></Article></MedlineCitation></PubmedArticle>
        """ for pmid in ids)
    return f"<PubmedArticleSet>{articles}</PubmedArticleSet>".encode()


class MiniResearchTests(unittest.TestCase):
    def setUp(self):
        for cache in (server.search_cache, server.check_cache, server.mesh_cache):
            cache.data.clear()

    def test_filter_grouping(self):
        query = server.read_filters({"q": "A OR B", "from": "2020", "types": "Review,Case report"})
        self.assertEqual(query, '((A OR B) AND (Review[pt] OR Case Reports[pt])) AND ("2020"[dp] : "3000"[dp])')
        with self.assertRaises(server.ApiError):
            server.read_filters({"q": "A", "from": "2025", "to": "2020"})

    @patch("server.ncbi", return_value=records("2", "1"))
    @patch("server.ncbi_json", return_value={"esearchresult": {"idlist": ["1", "2"], "count": "56"}})
    def test_order_pagination_cache(self, find, fetch):
        params = {"q": "sample", "sort": "pub_date", "max": "20"}
        first = server.api_search(params)
        self.assertEqual([a["pmid"] for a in first["articles"]], ["1", "2"])
        self.assertEqual(first["articles"][0]["title"], "A sample title")
        self.assertEqual(first["articles"][0]["year"], "2024")
        self.assertTrue(server.api_search(params)["cached"])
        server.api_search({**params, "offset": str(first["next"])})
        self.assertEqual(find.call_count, 2)
        self.assertEqual(find.call_args.args[1]["retstart"], 2)
        self.assertEqual(fetch.call_count, 2)
        with self.assertRaises(server.ApiError):
            server.api_search({**params, "offset": "10000"})

    @patch("server.ncbi", side_effect=[records("1"), records("1", "2")])
    @patch("server.ncbi_json", return_value={"esearchresult": {"idlist": ["1", "2"], "count": "2"}})
    def test_missing_records_are_not_cached(self, find, fetch):
        self.assertEqual(server.api_search({"q": "x"})["missing"], 1)
        self.assertEqual(server.api_search({"q": "x"})["missing"], 0)

    @patch("server.ncbi_json")
    def test_check(self, find):
        find.side_effect = [{"esearchresult": {"count": "52", "querytranslation": "example"}},
                            {"esearchresult": {"count": "1"}}]
        params = {"q": '"Mandible"[MeSH Terms]'}
        result = server.api_check(params)
        self.assertEqual(result["mesh"], [{"name": "Mandible", "found": True}])
        self.assertEqual(result["count"], 52)
        self.assertEqual(server.api_check(params), result)
        self.assertEqual(find.call_count, 2)

    @patch("server.ai_allow", return_value=True)
    @patch("server.http_json")
    @patch.multiple(server, GEMINI_KEY="test-only", ANTHROPIC_KEY="test-only")
    def test_chat_context(self, post, allow):
        params = {"topic": "Broaden it", "history": [
            {"role": "user", "content": "test"}, {"role": "assistant", "content": "draft"}]}
        with patch.object(server, "AI_PROVIDER", "gemini"):
            post.return_value = {"candidates": [{"content": {"parts": [{"text": "reply"}]}}]}
            self.assertEqual(server.api_suggest(params, "local")["reply"], "reply")
            self.assertEqual([m["role"] for m in post.call_args.args[1]["contents"]], ["user", "model", "user"])
        with patch.object(server, "AI_PROVIDER", "claude"):
            post.return_value = {"content": [{"type": "text", "text": "reply"}]}
            self.assertEqual(server.api_suggest(params, "local")["reply"], "reply")
            self.assertEqual(post.call_args.args[1]["messages"][1]["content"], "draft")

    @patch.object(server, "GEMINI_KEY", "test-key-must-never-appear")
    def test_files_and_config(self):
        with server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler) as http:
            thread = threading.Thread(target=http.serve_forever, daemon=True)
            thread.start()
            try:
                for path in ["/", "/style.css", "/app.js", "/exports.js", "/api.js", "/api/config", "/.env"]:
                    client = HTTPConnection(*http.server_address, timeout=3)
                    client.request("GET", path)
                    reply = client.getresponse()
                    self.assertEqual(reply.status, 404 if path == "/.env" else 200)
                    data = reply.read().decode()
                    self.assertNotIn(server.GEMINI_KEY, data)
                    if path == "/api/config":
                        self.assertIn("aiEnabled", json.loads(data))
                    client.close()
            finally:
                http.shutdown()
                thread.join()
        html = build_web.build()
        self.assertIn("Query Assistant", html)
        self.assertIn("function webConfig()", html)
        self.assertNotIn('src="app.js"', html)
        self.assertNotIn(server.GEMINI_KEY, html)


if __name__ == "__main__":
    unittest.main()
