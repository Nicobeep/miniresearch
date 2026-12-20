"""Build the single-file GitHub Pages edition using only public constants."""
import json
import re
from pathlib import Path

from server import ARTICLE_TYPES, SYSTEM

ROOT = Path(__file__).resolve().parent


def build():
    def read(name):
        return (ROOT / name).read_text(encoding="utf-8")

    policy = """<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src https://eutils.ncbi.nlm.nih.gov https://generativelanguage.googleapis.com https://api.anthropic.com; base-uri 'none'; form-action 'none'">"""
    page = read("index.html").replace('<link rel="stylesheet" href="style.css">',
                                      policy + "\n<style>\n" + read("style.css") + "</style>")
    settings = 'const SYSTEM = ' + json.dumps(SYSTEM) + '\nconst ARTICLE_TYPES = ' + json.dumps(ARTICLE_TYPES)
    script = "\n".join([settings, read("exports.js"), read("web-api.js"), read("app.js")])
    script = re.sub(r"^import .*?$|^export ", "", script, flags=re.MULTILINE)
    if "</script" in script.lower():
        raise ValueError("Unexpected script terminator")
    return page.replace('<script type="module" src="app.js"></script>',
                        '<script type="module">\n' + script + '</script>')


if __name__ == "__main__":
    target = ROOT / "dist/index.html"
    target.parent.mkdir(exist_ok=True)
    target.write_text(build(), encoding="utf-8")
    print(target)
