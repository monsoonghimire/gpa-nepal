"""Generate crawlable examination landing pages from the shared calculator HTML."""
from pathlib import Path
from html import escape
import re
import sys

ROOT = Path(__file__).resolve().parent
SITE = "https://gpa.monsoonghimire.com.np/"
PAGES = {
    "ble": {
        "exam": "BLE", "class": "8", "title": "BLE GPA Calculator – Class 8 Nepal | GPA Nepal",
        "h1": "BLE GPA calculator.", "description": "Calculate your Class 8 BLE GPA in Nepal from theory and internal marks or grades. Choose your local subject, check credits and download an unofficial report.",
        "subtitle": "Estimate your Class 8 Basic Level Examination GPA using marks or grades.",
        "subjects": 7, "credits": 32,
        "guide": """<h2>Calculate your Class 8 BLE GPA</h2>
<p>Choose the standard seven-subject template, then select your local subject or mother tongue. The CDC companion booklet uses a 50-mark theory and 50-mark internal structure for the standard subjects. Local subjects and assessment arrangements can differ by school or municipality, so compare the template with your examination's grade sheet.</p>
<h3>Worked example: BLE English</h3>
<p>With 43/50 in theory (A, 3.6) and 48/50 in internal assessment (A+, 4.0), the two 2.5-credit components produce a weighted subject grade point of (3.6 × 2.5 + 4.0 × 2.5) ÷ 5 = <strong>3.80</strong>. Your overall GPA also includes the credit-weighted points of all remaining subjects.</p>
<p><a href="https://moecdc.gov.np/storage/gallery/1675395534.pdf" target="_blank" rel="noopener noreferrer">Source: CDC Letter Grading Companion Booklet, Grade 4–8 (p. 15) ↗</a></p>"""
    },
    "see": {
        "exam": "SEE", "class": "10", "title": "SEE GPA Calculator – Class 10 Nepal | GPA Nepal",
        "h1": "SEE GPA calculator.", "description": "Calculate your Class 10 SEE GPA from theory and internal marks or letter grades, including optional mathematics and computer science. Download an unofficial grade report.",
        "subtitle": "Estimate your Class 10 Secondary Education Examination GPA using marks or grades.",
        "subjects": 7, "credits": 32,
        "guide": """<h2>Calculate your Class 10 SEE GPA</h2>
<p>The common seven-subject template includes Nepali, English, Mathematics, Science and Technology, Social Studies and two optional subjects. Choose the optional subjects registered for your examination. Most subjects in the template use 75 theory and 25 internal marks; optional Computer Science uses 50 theory and 50 internal marks.</p>
<h3>Worked example: SEE English</h3>
<p>With 63/75 in theory (A, 3.6) and 24/25 internally (A+, 4.0), English's 3.75 and 1.25 component credits give (3.6 × 3.75 + 4.0 × 1.25) ÷ 5 = <strong>3.70</strong>. Repeat the calculation across all your credit-bearing components. If a registered optional subject is not listed, choose custom subjects and enter the correct component marks and credits.</p>
<p><a href="https://moecdc.gov.np/storage/gallery/1675395534.pdf" target="_blank" rel="noopener noreferrer">Source: CDC Letter Grading Companion Booklet, Grade 9–10 (pp. 20–21) ↗</a> · <a href="https://moecdc.gov.np/storage/gallery/1726386456.pdf" target="_blank" rel="noopener noreferrer">Optional Computer Science curriculum ↗</a></p>"""
    },
    "neb": {
        "exam": "NEB", "class": "12", "title": "NEB Class 12 GPA Calculator – Nepal | GPA Nepal",
        "h1": "NEB Class 12 GPA calculator.", "description": "Calculate your NEB Class 12 GPA for Science, Management or Humanities in Nepal. Select registered electives, enter theory and internal marks or grades and download an unofficial report.",
        "subtitle": "Estimate your Class 12 NEB GPA for Science, Management or Humanities.",
        "subjects": 6, "credits": 27,
        "guide": """<h2>Calculate your NEB Class 12 GPA</h2>
<p>Choose the subject combination that matches your registered curriculum. General education templates support Science with Computer Science or Biology, Management and Humanities. English carries 4 credits, Nepali 3 credits and the typical remaining four credit-bearing subjects 5 credits each, totalling 27 credits. Select three electives from different groups where applicable.</p>
<p>For the Science Computer Science template, Physics, Chemistry and Mathematics have 75 theory and 25 internal marks, while Computer Science has 50 theory and 50 internal marks. Component credits follow the subject's specified split.</p>
<h3>Worked example: Class 12 Mathematics</h3>
<p>With 60/75 in theory (A, 3.6) and 23/25 in internal assessment (A+, 4.0), the 3.75 and 1.25-credit components give (3.6 × 3.75 + 4.0 × 1.25) ÷ 5 = <strong>3.70</strong>. Include all required credit-bearing subjects to estimate your overall GPA; exclude non-credit subjects. Confirm technical or other curricula separately.</p>
<p><a href="https://butwal.neb.gov.np/get-file/downloads/Downloads-202607241641052900.pdf" target="_blank" rel="noopener noreferrer">Source: NEB subject, full-mark and credit-hour tables (pp. 23–30) ↗</a> · <a href="https://surkhet.neb.gov.np/neb-notice-file/Notices-202508301214059778.pdf#page=59" target="_blank" rel="noopener noreferrer">Curriculum structure ↗</a></p>"""
    }
}

def page(slug, data, home):
    html = re.sub(r'\n<meta name="google-site-verification"[^>]*>', "", home)
    html = re.sub(r'<title>.*?</title>', f'<title>{escape(data["title"])}</title>', html)
    html = re.sub(r'(<meta name="description" content=")[^"]*(">)', lambda m:m[1]+escape(data["description"], quote=True)+m[2], html)
    html = re.sub(r'(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(">)', lambda m:m[1]+escape(data["title"],quote=True)+m[2], html)
    html = re.sub(r'(<meta (?:property="og:description"|name="twitter:description") content=")[^"]*(">)', lambda m:m[1]+escape(data["description"],quote=True)+m[2], html)
    html = html.replace(f'<link rel="canonical" href="{SITE}">', f'<link rel="canonical" href="{SITE}{slug}/">')
    html = html.replace(f'<meta property="og:url" content="{SITE}">', f'<meta property="og:url" content="{SITE}{slug}/">')
    # Site-name markup is required only on the domain/subdomain homepage.
    html = re.sub(r'\n<script type="application/ld\+json">.*?</script>', '', html, flags=re.S)
    html = html.replace('href="style.css"', 'href="../style.css"').replace('src="app.mjs"', 'src="../app.mjs"').replace('href="favicon.png"', 'href="../favicon.png"')
    html = html.replace('class="brand" href="#top"', 'class="brand" href="../"')
    html = html.replace('<h1>Calculate your GPA.</h1><p>Estimate your grades for BLE, SEE and NEB Class 12.</p>', f'<h1>{escape(data["h1"])}</h1><p>{escape(data["subtitle"])}</p>')
    html = html.replace('value="BLE" checked', 'value="BLE"').replace(f'value="{data["exam"]}">', f'value="{data["exam"]}" checked>')
    html = html.replace('BLE · Class 8</span></div>', f'{data["exam"]} · Class {data["class"]}</span></div>')
    html = html.replace('id="count">7', f'id="count">{data["subjects"]}').replace('id="credits">32', f'id="credits">{data["credits"]}')
    components = data["subjects"]*2
    html = html.replace('0 / 14', f'0 / {components}').replace('max="14">0 of 14', f'max="{components}">0 of {components}')
    for other in PAGES:
        html = html.replace(f'href="{other}/"', f'href="../{other}/"' + (' aria-current="page"' if other == slug else ''))
    html = html.replace('href="guides/', 'href="../guides/')
    html = html.replace('<!-- examination guide -->', '<section class="panel info-card exam-guide">'+data["guide"]+'</section>')
    return html

def main():
    home = (ROOT/"index.html").read_text(encoding="utf-8")
    for slug, data in PAGES.items():
        target = ROOT/slug/"index.html"
        content = page(slug, data, home)
        if "--check" in sys.argv:
            assert target.read_text(encoding="utf-8") == content, f"Stale {slug} page; run python3 build_pages.py"
        else:
            target.parent.mkdir(exist_ok=True)
            target.write_text(content, encoding="utf-8")
    print("Examination pages " + ("verified." if "--check" in sys.argv else "generated."))

if __name__ == "__main__":
    main()
