# MiniResearch

[Open MiniResearch](https://nicobeep.github.io/miniresearch/) to find PubMed papers, build a reading list and export references.

## Search and refine

1. Enter a topic or PubMed query under **Explore papers**. **Check query** shows the result count, warnings, MeSH checks and PubMed’s interpretation. Search and validation work without AI.
2. Open **Query Assistant** for a separate conversation. Describe the topic or choose **Refine current query**. Ask a follow-up, such as “Include synonyms for virtual surgical planning.” Review the suggested query and match count. Use **Undo last change** to restore an earlier draft. **Use in search** runs the current draft with your filters.
3. Choose publication years, article types and batch size under **Filters**. Counts in the filter drawer reflect loaded papers. **Show more** retrieves another batch. Narrow large searches to stay within the first 10,000 matches.
4. Open a title to read its abstract. Use the bookmark to save a paper, or select multiple papers and choose **Save to list**. **Export** uses the current selection or all loaded papers in the view when none are selected. Use RIS or CSV for full Unicode text. The basic PDF uses a limited character set.
5. **Save search** stores the query with its filters in **History**. Saved searches and papers stay in this browser. Recent searches expire with the tab. Closing the chat keeps the conversation until you reload or start a new chat.

Searches go to NCBI. The optional assistant sends messages and recent context to the selected provider and checks draft queries with PubMed. Do not enter patient information or confidential study details. Verify AI suggestions, citations and the source records before use.

## Enable chat

On the public site, open **Query Assistant → AI settings**. Select Gemini or Claude, enter your own API key and a model available to your account, then save. Provider charges and quotas may apply. The key stays in session storage by default. Persistent storage is optional. To remove a key, save a blank key for that provider. Other pages on the same origin can access browser storage. Use the Python edition to keep keys server-side.

## Run the Python edition

From the main branch with Python 3.10 or newer, run the following command. No additional packages are required.

    python server.py

Open http://127.0.0.1:8000/ if your browser does not open automatically. To enable AI, create a local .env file beside server.py and restart the server. Set AI_PROVIDER=gemini and GEMINI_API_KEY, or AI_PROVIDER=claude and ANTHROPIC_API_KEY. Override GEMINI_MODEL or CLAUDE_MODEL as needed. Never commit keys. NCBI_API_KEY and NCBI_EMAIL are optional. See server.py for rate limits and port settings. Keep the server on localhost unless protected by HTTPS and access control.

## Test and publish

    python -m unittest -v
    python build_web.py

The tests use simulated upstream responses. The build combines the shared interface, export code and browser API adapter into dist/index.html. Publish that file as index.html on the Web branch for GitHub Pages. Keep the Python edition and build sources on main.

MiniResearch is independent of NCBI and NLM. [PubMed help](https://pubmed.ncbi.nlm.nih.gov/help/) · [NCBI policies](https://www.ncbi.nlm.nih.gov/home/about/policies/)
