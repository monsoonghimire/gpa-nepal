"""Build two static student guides, reusing the calculator's metadata and visual style."""
from pathlib import Path
from html import escape
import re
import sys

ROOT = Path(__file__).resolve().parent
SITE = "https://gpa.monsoonghimire.com.np/"
GUIDES = {
    "calculate-gpa": {
        "title": "How to Calculate GPA from Marks in Nepal | GPA Nepal",
        "h1": "How to calculate GPA from marks",
        "description": "Learn how to turn theory and internal marks into letter grades and calculate credit-weighted GPA in Nepal, with a complete NEB Class 12 example.",
        "intro": "A step-by-step method for BLE, SEE and NEB students, with a worked Class 12 Science example.",
        "content": """
<h2>1. Convert each component's marks into a percentage</h2>
<p>Use the full marks for that particular component, not the full marks of the entire subject. For example, 63 out of 75 in theory is 84%, while 23 out of 25 in internal assessment is 92%. Calculate with the actual marks; rounding a percentage before assigning a grade can move it into the wrong band.</p>
<div class="formula">Percentage = obtained marks ÷ full marks × 100</div>
<p>Look up the percentage in the <a href="../../#grading">Nepal letter grading table</a>. In this example, 84% is A (3.6 grade points) and 92% is A+ (4.0 grade points). Do not combine the raw theory and internal marks before assigning the component grades.</p>
<h2>2. Apply credit hours</h2>
<p>Credit hours describe the curriculum weight of a component. A subject with more credit hours contributes more to the final GPA. Multiply each component's grade point by its credit hours and add the products. Divide by the total credit hours of all required credit-bearing components.</p>
<div class="formula"><div>Σ (grade point × credit hours)</div><div class="fraction-line"></div><div>Total credit hours</div></div>
<h2>3. Try a complete Class 12 Science example</h2>
<p>These are fictional marks for the general-education Science with Computer Science combination. The splits and credits correspond to the curriculum data used in GPA Nepal. Check your own registered subjects before using them.</p>
<div class="guide-table-wrap" tabindex="0" role="region" aria-label="Worked Class 12 GPA table">
<table class="guide-table" id="worked-example">
<caption>Example marks, grades, credits and weighted points</caption>
<thead><tr><th scope="col">Subject</th><th scope="col">Theory</th><th scope="col">Internal</th><th scope="col">TH / IN credits</th><th scope="col">Weighted points</th></tr></thead>
<tbody>
<tr><th scope="row">English</th><td>63/75 · A</td><td>23/25 · A+</td><td>3 / 1</td><td>14.80</td></tr>
<tr><th scope="row">Nepali</th><td>53/75 · B+</td><td>22/25 · A</td><td>2.25 / 0.75</td><td>9.90</td></tr>
<tr><th scope="row">Physics</th><td>60/75 · A</td><td>24/25 · A+</td><td>3.75 / 1.25</td><td>18.50</td></tr>
<tr><th scope="row">Chemistry</th><td>54/75 · B+</td><td>22/25 · A</td><td>3.75 / 1.25</td><td>16.50</td></tr>
<tr><th scope="row">Mathematics</th><td>68/75 · A+</td><td>24/25 · A+</td><td>3.75 / 1.25</td><td>20.00</td></tr>
<tr><th scope="row">Computer Science</th><td>44/50 · A</td><td>47/50 · A+</td><td>2.5 / 2.5</td><td>19.00</td></tr>
</tbody>
<tfoot><tr><th scope="row" colspan="3">Total</th><td>27 credits</td><td>98.70</td></tr></tfoot>
</table>
</div>
<div class="guide-answer"><span>Estimated GPA</span><strong>3.66 <small>/ 4.00</small></strong><p>98.70 ÷ 27 = 3.6555…; round only the final displayed GPA.</p></div>
<p>For English alone, the calculation is (3.6 × 3) + (4.0 × 1) = 14.8 weighted points. Its subject grade point is 14.8 ÷ 4 = 3.70. For the overall GPA, include every required component rather than averaging the six subject grade points.</p>
<a class="guide-cta" href="../../neb/">Try the NEB GPA calculator →</a>
<h2>4. Avoid common calculation mistakes</h2>
<ul class="guide-bullets">
<li><strong>Do not assume every subject has 75/25 marks.</strong> The example's Computer Science subject uses 50/50. BLE templates and optional subjects have their own structures.</li>
<li><strong>Do not treat NG as zero grade points.</strong> Minimum component requirements matter. A high internal score cannot compensate for a below-minimum theory grade.</li>
<li><strong>Do not multiply GPA by 25 to claim an exact percentage.</strong> Letter grade bands discard information about the original marks. A GPA alone does not identify a unique raw percentage.</li>
<li><strong>Do not omit a required subject.</strong> Missing entries make an estimate incomplete. Exclude only genuinely non-credit subjects.</li>
</ul>
<h2>5. Choose the correct calculator for your examination</h2>
<p><a href="../../ble/">BLE Class 8</a> uses a standard 50/50 template with a local subject that may vary; <a href="../../see/">SEE Class 10</a> includes registered optional subjects; <a href="../../neb/">NEB Class 12</a> offers general-education subject combinations. Use the subject settings if your official marks or credits differ.</p>
<h2>Sources and scope</h2>
<p>Calculation guidance follows the <a href="https://moecdc.gov.np/content/647/letter-grading-directory--2083/" target="_blank" rel="noopener noreferrer">CDC Letter Grading Directive, 2083</a>. The Class 12 worked example uses the <a href="https://butwal.neb.gov.np/get-file/downloads/Downloads-202607241641052900.pdf" target="_blank" rel="noopener noreferrer">NEB Butwal subject, full-mark and credit-hour tables</a> (pp. 23–30). The worked marks are illustrative, not an actual result. GPA Nepal provides an unofficial estimate only.</p>
"""
    },
    "read-grade-sheet": {
        "title": "Nepal Grade Sheet Explained: TH, IN, CH, GP and NG | GPA Nepal",
        "h1": "How to read your grade sheet",
        "description": "Understand TH, IN, credit hours, grade point, final grade and NG on a Nepalese BLE, SEE or NEB grade sheet, and learn what to enter in a GPA calculator.",
        "intro": "Know what each field means, what you need for a GPA calculation, and why a high total mark does not always mean a graded result.",
        "content": """
<h2>What do the abbreviations mean?</h2>
<dl class="guide-glossary">
<div><dt>TH — Theory</dt><dd>The written/theory assessment component. Check its full marks and credit hours.</dd></div>
<div><dt>IN — Internal</dt><dd>Internal or practical assessment, as defined for the subject. It is graded separately from theory.</dd></div>
<div><dt>CH — Credit hour</dt><dd>The component or subject's curriculum weight. Use the printed value; it determines the contribution to GPA.</dd></div>
<div><dt>GP — Grade point</dt><dd>The numerical point value attached to a letter grade, such as A = 3.6 and B+ = 3.2 under the 2083 scale.</dd></div>
<div><dt>FG — Final grade</dt><dd>The reported subject-level grade, reflecting theory and internal assessment. It does not necessarily reveal both separate component grades.</dd></div>
<div><dt>NG — Not Graded</dt><dd>A component or result that does not meet the applicable grading requirement. It is not the same as a normal grade with zero points.</dd></div>
</dl>
<h2>Read a subject row before entering your result</h2>
<p>Here is a fictional Class 12 English subject written in two lines, as it may appear on a grade sheet. The exact layout differs by school or examination authority.</p>
<div class="guide-table-wrap" tabindex="0" role="region" aria-label="Example English grade sheet components">
<table class="guide-table"><caption>Illustrative English component grades</caption>
<thead><tr><th scope="col">Component</th><th scope="col">CH</th><th scope="col">GP</th><th scope="col">Grade</th></tr></thead>
<tbody><tr><th scope="row">English (TH)</th><td>3.00</td><td>3.6</td><td>A</td></tr><tr><th scope="row">English (IN)</th><td>1.00</td><td>4.0</td><td>A+</td></tr></tbody>
</table>
</div>
<p>Choose <strong>Grades</strong> mode, select A under Theory and A+ under Internal, and confirm the two credit values. The weighted subject grade point is (3.6 × 3 + 4.0 × 1) ÷ 4 = <strong>3.70</strong>. It is not simply (3.6 + 4.0) ÷ 2.</p>
<p>If your sheet provides only a final letter grade and no separate theory/internal detail, the original component grades cannot be recovered uniquely. Check with your school rather than inventing marks or splitting that grade into two identical entries.</p>
<h2>Why does GPA Nepal show NG even if my total marks look good?</h2>
<p>Under the 2083 directive, eligibility for original certificates requires at least D in theory and C in internal assessment, where those components apply. For a common 75/25 subject:</p>
<ul class="guide-bullets">
<li>25/75 theory is about 33.33%, below the 35% theory threshold. Even 25/25 internally does not correct this component.</li>
<li>9/25 internally is 36%, whose letter band is D; it is still below the C minimum for internal assessment.</li>
</ul>
<p>GPA Nepal withholds a numeric overall GPA when an applicable minimum is not met. If a result is NG or withheld, confirm its meaning and the relevant rules with your school or examination authority. Do not rely on an unofficial estimate to determine re-examination or certificate eligibility.</p>
<h2>What information should you share?</h2>
<p>To use the calculator, you only need your registered subjects, marks or component grades, full marks and credits. A name is required only if you choose to generate a PDF report; a symbol number is optional. Avoid uploading your original grade sheet or sharing registration numbers, dates of birth or other personal details in public.</p>
<p>GPA Nepal's downloadable PDF is an unofficial, watermarked estimate. It does not replace a board-issued result or school-issued grade sheet. The calculator processes entries on your device; it does not send the student name, symbol number or marks to a GPA Nepal server.</p>
<a class="guide-cta" href="../../#calculator">Open the GPA calculator →</a>
<h2>Where to check the official rules</h2>
<p>Refer to the <a href="https://moecdc.gov.np/content/647/letter-grading-directory--2083/" target="_blank" rel="noopener noreferrer">CDC Letter Grading Directive, 2083</a> and the <a href="https://moecdc.gov.np/storage/gallery/1675395534.pdf" target="_blank" rel="noopener noreferrer">CDC companion booklet for Grade 4–8 and Grade 9–10</a>. For your specific grade sheet, the examination authority or school remains the primary source for applicable credits, registered subjects and results.</p>
"""
    }
}

def build(slug, data, home):
    head = home.split("</head>",1)[0]
    head = re.sub(r'\n<meta name="google-site-verification"[^>]*>', "", head)
    head = re.sub(r'\n<script type="application/ld\+json">.*?</script>', "", head, flags=re.S)
    for expression,text in [
        (r'(<title>).*?(</title>)',data["title"]),
        (r'(<meta name="description" content=")[^"]*(">)',data["description"]),
        (r'(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(">)',data["title"]),
        (r'(<meta (?:property="og:description"|name="twitter:description") content=")[^"]*(">)',data["description"])
    ]:
        head = re.sub(expression,lambda m:m[1]+escape(text,quote=True)+m[2],head)
    canonical = SITE+"guides/"+slug+"/"
    head = head.replace(f'<link rel="canonical" href="{SITE}">',f'<link rel="canonical" href="{canonical}">')
    head = head.replace(f'<meta property="og:url" content="{SITE}">',f'<meta property="og:url" content="{canonical}">')
    head = head.replace('href="style.css"','href="../../style.css"').replace('href="favicon.png"','href="../../favicon.png"').replace('src="app.mjs"','src="../../guide-theme.mjs"')
    other = next(k for k in GUIDES if k != slug)
    return head+f'''</head>
<body id="top">
<a class="skip-link" href="#guide-content">Skip to guide</a>
<header class="site-header">
  <div class="header-inner">
    <a class="brand" href="../../" aria-label="GPA Nepal home"><span class="brand-symbol" aria-hidden="true">G<span>.</span></span><span>GPA Nepal</span></a>
    <nav aria-label="Main navigation"><a class="nav-current" href="../../#calculator">Calculator</a><a href="../../#grading">Grading system</a></nav>
    <button class="icon-button theme-toggle" id="theme" type="button" aria-label="Switch to dark mode" title="Switch theme"><span id="theme-icon" aria-hidden="true">☾</span></button>
  </div>
</header>
<main class="page guide-page" id="guide-content">
  <div class="guide-header">
    <a class="guide-back" href="../../">← Back to GPA Nepal</a>
    <h1>{escape(data["h1"])}</h1>
    <p>{escape(data["intro"])}</p>
  </div>
  <article class="panel info-card guide-article">
  {data["content"]}
  </article>
  <section class="panel info-card exam-guide" aria-labelledby="related-guide-heading">
    <h2 id="related-guide-heading">Continue learning</h2>
    <nav class="exam-links guide-links" aria-label="More GPA Nepal resources">
      <a href="../{other}/"><strong>{escape(GUIDES[other]["h1"])}</strong><span>{escape(GUIDES[other]["intro"])}</span></a>
      <a href="../../"><strong>GPA Nepal calculator</strong><span>BLE · SEE · NEB</span></a>
    </nav>
  </section>
</main>
<footer class="site-footer"><span>GPA Nepal</span><span>Designed &amp; developed by <a href="https://monsoonghimire.com.np/" target="_blank" rel="noopener noreferrer">Monsoon Ghimire</a></span></footer>
</body>
</html>
'''

if __name__ == "__main__":
    home = (ROOT/"index.html").read_text(encoding="utf-8")
    for slug,data in GUIDES.items():
        target = ROOT/"guides"/slug/"index.html"
        output = build(slug,data,home)
        if "--check" in sys.argv:
            assert target.read_text(encoding="utf-8") == output, f"Stale guide {slug}; run npm run build:pages"
        else:
            target.parent.mkdir(parents=True,exist_ok=True)
            target.write_text(output,encoding="utf-8")
    print("Student guides "+("verified." if "--check" in sys.argv else "generated."))
