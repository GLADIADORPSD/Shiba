"""Check the static routes that will ship on GitHub Pages."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.anchors = set()
        self.links = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if key := attrs.get("id"):
            assert key not in self.anchors, key
            self.anchors.add(key)
        self.links.extend(attrs[k] for k in ("href", "src", "data-full") if attrs.get(k))

pages = {p: Page(p) for p in [*ROOT.glob("*.html"), *(ROOT / "biografias").glob("*.html")]}
assert len(pages) == 5
for p, page in pages.items():
    source = p.read_text(encoding="utf-8")
    assert 'class="site-nav"' in source and 'Família Shiba · GTA RP</span></footer>' in source, p
    assert "noindex" not in source, p
    for link in page.links:
        url = urlsplit(link)
        if url.netloc or url.scheme:
            continue
        target = (p.parent / url.path).resolve() if url.path else p
        if target.is_dir():
            target /= "index.html"
        assert target.is_relative_to(ROOT) and target.is_file(), (p, link)
        if url.fragment and target in pages:
            assert url.fragment in pages[target].anchors, (p, link)
print("OK: cinco páginas, navegação, rodapé, arquivos e âncoras.")
