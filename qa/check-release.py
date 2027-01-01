"""No external dependencies: check local assets, standalone build and CSP integrity."""
from html.parser import HTMLParser
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from hashlib import sha256
from base64 import b64encode
import re

root = Path(__file__).resolve().parents[1]

class Audit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=set()
        self.asset_paths=[]
        self.csp=None
        self.labels=[]
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        ident=attrs.get("id")
        if ident:
            assert ident not in self.ids, f"Duplicate id {ident}"
            self.ids.add(ident)
        if tag=="meta" and attrs.get("http-equiv","").lower()=="content-security-policy":
            self.csp=attrs["content"]
        if tag=="label" and "for" in attrs:self.labels.append(attrs["for"])
        if tag=="script" and "src" in attrs:self.asset_paths.append(attrs["src"])
        if tag=="link" and attrs.get("rel")=="stylesheet":self.asset_paths.append(attrs["href"])
        assert not any(k.startswith("on") for k in attrs),"Unexpected inline event handler"

def inspect(html):
    a=Audit();a.feed(html)
    assert set(a.labels)<=a.ids, "A label's input id is missing"
    assert "connect-src 'none'" in a.csp
    assert "object-src 'none'" in a.csp
    assert "base-uri 'none'" in a.csp
    assert {"rows","preset","result","download","student-name","symbol-number"}<=a.ids
    for asset in a.asset_paths:
        assert "://" not in asset and (root/asset).is_file(),f"Bad asset: {asset}"
    return a
source=(root/"index.html").read_text()
assert "1.0.0-rc.2" in source
inspect(source)
for filename in ["engine.mjs","subjects.mjs","view-model.mjs","report.mjs","app.mjs"]:
    run(["node","--check",str(root/filename)],check=True)
with TemporaryDirectory() as td:
    target=Path(td)/"preview.html"
    run(["python3",str(root/"build_preview.py"),str(target)],check=True)
    html=target.read_text()
    a=inspect(html)
    assert not a.asset_paths, "Standalone preview must not need separate scripts or styles"
    for tag,directive in [("script","script-src"),("style","style-src")]:
        body=re.search(f"<{tag}>(.*?)</{tag}>",html,re.S).group(1)
        digest=b64encode(sha256(body.encode()).digest()).decode()
        assert f"{directive} 'sha256-{digest}';" in a.csp,"Invalid standalone CSP hash"
        if tag=="script":
            js=Path(td)/"preview.js"
            js.write_text(body)
            run(["node","--check",str(js)],check=True)
print("Release checks passed: source assets, labels, syntax, standalone preview and CSP hashes.")
