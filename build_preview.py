"""Build a single portable HTML demo from the modular source; no external bundler."""
from pathlib import Path
import re
import base64
import hashlib
import sys

root = Path(__file__).resolve().parent
destination = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "GPA-Nepal-Preview.html"
html = (root / "index.html").read_text(encoding="utf-8")
html = re.sub(r'\n<meta name="google-site-verification"[^>]*>', "", html)
css = (root / "style.css").read_text(encoding="utf-8")
parts = []
for filename in ["engine.mjs", "subjects.mjs", "view-model.mjs", "report.mjs", "app.mjs"]:
    source = (root / filename).read_text(encoding="utf-8")
    # Our project uses only single-line named imports and declaration exports.
    source = re.sub(r"^import .*;\s*$", "", source, flags=re.M)
    source = re.sub(r"^export (?=const |function )", "", source, flags=re.M)
    parts.append("// " + filename + "\n" + source)
script = '"use strict";\n' + "\n\n".join(parts)
assert "</script" not in script.lower()
assert "</style" not in css.lower()
# Match the exact inline text inserted into the standalone HTML, including its newlines.
def csp_hash(body):
    return "'sha256-" + base64.b64encode(hashlib.sha256(body.encode("utf-8")).digest()).decode("ascii") + "'"
style_body="\n"+css+"\n"
script_body="\n"+script+"\n"
html=html.replace("script-src 'self';", "script-src "+csp_hash(script_body)+";")
html=html.replace("style-src 'self';", "style-src "+csp_hash(style_body)+";")
html = html.replace('<link rel="stylesheet" href="style.css">', "<style>"+style_body+"</style>")
html = html.replace('<script type="module" src="app.mjs"></script>', "")
html = html.replace('href="favicon.png"', 'href="data:image/png;base64,'+base64.b64encode((root/"favicon.png").read_bytes()).decode("ascii")+'"')
for slug in ("ble", "see", "neb", "guides/calculate-gpa", "guides/read-grade-sheet"):
    html = html.replace(f'href="{slug}/"', f'href="https://gpa.monsoonghimire.com.np/{slug}/"')
html = html.replace("</body>", "<script>"+script_body+"</script>\n</body>")
destination.write_text(html, encoding="utf-8")
print(destination)
