"""Check generated local links, fragments and reference markers after rendering."""

import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

root = Path("book/_book").resolve()


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        content = path.read_text()
        assert not re.search(
            r"\?\?\s*\(?(?:def|thm|fig)-|citation-unresolved", content
        ), path
        self.feed(content)

    def handle_starttag(self, tag, attrs):
        for k, v in attrs:
            if k == "id":
                self.ids.add(v)
            if k in ("href", "src") and v:
                self.links.append(v)


pages = {p: Page(p) for p in root.rglob("*.html") if "site_libs" not in p.parts}
assert len(pages) == len(list(Path("book").rglob("*.qmd")))
meme = "https://www.reddit.com/r/mathmemes/comments/1yiqftf/caltax/"
for path in pages:
    header = path.read_text().split('<nav class="navbar', 1)[0]
    assert meme in header.partition('id="quarto-announcement"')[2], path
errors = set()
for p, page in pages.items():
    for link in page.links:
        u = urlsplit(link)
        if u.scheme or u.netloc:
            continue
        dst = (p.parent / unquote(u.path)).resolve() if u.path else p
        if dst.is_dir():
            dst = dst / "index.html"
        if (
            not dst.is_relative_to(root)
            or not dst.exists()
            or (
                u.fragment
                and dst in pages
                and unquote(u.fragment) not in pages[dst].ids
            )
        ):
            errors.add((str(p.relative_to(root)), link))
if errors:
    raise SystemExit(sorted(errors))
print(len(pages), "pages checked")

# Raw shortcode output must also resolve with scripting disabled.
for chapter in Path("book").glob("*/*.qmd"):
    if chapter.parent.name in {"playground", "reference", "exercises"}:
        continue
    rendered = root / chapter.relative_to("book").with_suffix(".html")
    assert "<caltax-demo " in rendered.read_text(), chapter
    assert any("assets/generated/" in link for link in pages[rendered].links), chapter
