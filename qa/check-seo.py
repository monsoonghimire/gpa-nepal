"""Check canonical URLs, sitemap, metadata, links and static examination content."""
from html.parser import HTMLParser
from pathlib import Path
from subprocess import check_output
from urllib.parse import urljoin
from xml.etree import ElementTree as ET
import json

root = Path(__file__).resolve().parents[1]
site = "https://gpa.monsoonghimire.com.np/"
pages = {"": "BLE", "ble/": "BLE", "see/": "SEE", "neb/": "NEB", "guides/calculate-gpa/": None, "guides/read-grade-sheet/": None}
class Audit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = self.h1 = ""
        self.current = None
        self.meta = {}
        self.canon = []
        self.links = []
        self.assets = []
        self.selected = []
        self.grade_table = []
        self.in_grade = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("title", "h1"): self.current = tag
        if tag == "meta": self.meta[a.get("name", a.get("property"))] = a.get("content", "")
        if tag == "link":
            if a.get("rel") == "canonical": self.canon.append(a["href"])
            if a.get("rel") in ("stylesheet", "icon"): self.assets.append(a["href"])
        if tag == "a": self.links.append(a["href"])
        if tag == "script" and "src" in a: self.assets.append(a["src"])
        if tag == "input" and a.get("name") == "exam" and "checked" in a: self.selected.append(a["value"])
        if tag == "tbody" and a.get("id") == "grade-scale": self.in_grade = True
        if self.in_grade and tag == "td": self.current = "td"
    def handle_data(self,data):
        if self.current == "title": self.title += data
        if self.current == "h1": self.h1 += data
        if self.current == "td": self.grade_table.append(data)
    def handle_endtag(self,tag):
        if tag == self.current: self.current = None
        if tag == "tbody": self.in_grade = False

ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
urls = [n.text for n in ET.parse(root/"sitemap.xml").findall("s:url/s:loc", ns)]
assert urls == [site+slug for slug in pages]
assert f"Sitemap: {site}sitemap.xml" in (root/"robots.txt").read_text()
assert (root/"CNAME").read_text().strip() == "gpa.monsoonghimire.com.np"
bands = json.loads(check_output(["node","--input-type=module","-e",'import {bands} from "./engine.mjs"; console.log(JSON.stringify(bands))'],cwd=root))
titles, descriptions = set(), set()
for slug,exam in pages.items():
    path = root/slug/"index.html"
    html = path.read_text()
    a = Audit(); a.feed(html)
    assert a.canon == [site+slug]
    assert a.meta["og:url"] == site+slug
    assert a.meta["og:title"] == a.title == a.meta["twitter:title"]
    assert a.meta["og:description"] == a.meta["description"] == a.meta["twitter:description"]
    assert a.h1 and a.selected == ([exam] if exam else [])
    assert "noindex" not in a.meta.get("robots","").lower()
    assert a.meta["version"] == "1.2.0"
    assert a.title not in titles and a.meta["description"] not in descriptions
    titles.add(a.title);descriptions.add(a.meta["description"])
    links = set(urljoin(site+slug,href) for href in a.links)
    if exam:
        assert links >= set(urls[1:])
    else:
        assert site in links and any(url in links and url != site+slug for url in urls[-2:])
    assert all((path.parent/asset).is_file() for asset in a.assets)
    if exam:
        assert a.grade_table[1::3] == [b[1] for b in bands]
        assert a.grade_table[2::3] == ["—" if b[2] is None else f"{b[2]:.1f}" for b in bands]
        if slug:
            assert "Worked example:" in html
        else:
            assert '"@type":"WebSite","name":"GPA Nepal"' in html
            assert a.meta.get("google-site-verification"), "Keep the existing Search Console ownership tag"
    else:
        assert "grade" in html.lower() and "CDC Letter Grading Directive" in html
        assert not a.meta.get("google-site-verification")
print("SEO checks passed: six unique crawlable pages, canonical URLs, sitemap, metadata, links, initial exams, and grade table parity.")
