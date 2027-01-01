# GPA Nepal — v1.2 Student guides and organic growth
Developer: Monsoon Ghimire  
Live site: https://gpa.monsoonghimire.com.np/

## v1.2 — Student guides and organic growth
- [Calculate GPA from marks](https://gpa.monsoonghimire.com.np/guides/calculate-gpa/): a full worked NEB example with a test against the existing engine and source-backed credits.
- [Read a grade sheet](https://gpa.monsoonghimire.com.np/guides/read-grade-sheet/): component abbreviations, NG, privacy and limitations.
- Genuine article links on each calculator page, six canonical URLs in the sitemap, and responsive guide pages that respect the saved light/dark theme.
- Edit guide content in `build_guides.py`; regenerate exam and guide pages with `npm run build:pages`. No student tracking, paid links, or fabricated result data.

## v1.1 — SEO and growth
- Three crawlable, fully functional examination pages: [BLE](https://gpa.monsoonghimire.com.np/ble/), [SEE](https://gpa.monsoonghimire.com.np/see/), [NEB](https://gpa.monsoonghimire.com.np/neb/).
- Unique titles, descriptions, self-referencing canonical URLs, social previews, homepage WebSite markup, sitemap, robots.txt and static grading information.
- Shared calculation/PDF modules with exam-specific default selection. Regenerate examination HTML after changing the homepage with `npm run build:pages`.
- No ranking or indexing guarantee; use Google Search Console to monitor coverage, search queries, impressions and clicks. No visitor tracking or collection of student information added.

## RC2 refinements
- Explicit theme-aware dropdown colors, with a native accessible customizable picker in supporting browsers and a native fallback elsewhere.
- Compact desktop spacing, full-width single local subject choice, consolidated subject guidance and clearer form outlines.
- Marks input, subject combinations, GPA engine and PDF report logic are unchanged.

## Run
Open a terminal in this folder and run `python3 -m http.server 8000`.
Open http://localhost:8000. No backend, database, third-party UI packages or external fonts.
For a no-server portable HTML demo: `python3 build_preview.py` then open GPA-Nepal-Preview.html.
Tests: `npm test` or `node --test`.
Static release checks: `npm run check:release`.

## Phase 3/4: user interface and report
- Compact side-by-side theory/internal inputs grouped by subject; mobile stacked rows.
- Immediate loading of a matching template when an examination/combination changes;
  confirmation before replacing filled entries.
- Marks / grades modes retain known original marks and grades without inventing missing marks.
- Custom subject settings: name, full marks, component credits, component inclusion, remove/add.
- Weighted grade point per subject and live full GPA, but only when all enabled entries are valid.
- Clear entries, realistic example, light/dark theme, source references and grading table.
- Guided NEB elective group selection, SEE Optional I/II choices and BLE local-subject categories.
- Download a local A4 PDF of the estimate with student name, marks or grades, watermarks and page numbering.
  The report is deliberately distinct from an official transcript and carries no official seals or verification details. A symbol number is optional and self-reported.
- Only the theme preference may be stored locally; names, optional symbol numbers, marks and grades are not persisted or transmitted. PDFs are deliberately saved by the user; the image-based export has no selectable text.

## Learn the architecture
- index.html: semantic structure and accessible controls.
- style.css: responsive black/white layout, theme tokens and states.
- engine.mjs: pure official-scale grading and weighted GPA.
- subjects.mjs: eight source-backed templates and guided choice catalog.
- view-model.mjs: subject grouping, marks and grade input, validation, summary and mode consistency.
- app.mjs: events, template loading, rendering and live result.
- report.mjs: validated report data, canvas drawing and a minimal JPEG-backed PDF writer.
- tests: 70 automated tests including 3.60 BLE and 3.66 SEE sample results.
- DATA-NOTES.md: source audit and limitations.
- build_preview.py: builds a portable HTML preview from the modular source.

## Use
Select an examination and subject combination. Enter all theory/internal scores or letter grades.
Check each subject name, full marks and credit hours against your own grade sheet, especially
the local BLE subject. The ellipsis button expands each subject's settings.
A custom subject is editable; disable only a component that is genuinely not applicable.
Changing a template replaces current entries; changing one guided subject replaces only that subject and requires confirmation when it has scores. Mode switching does not fabricate original marks.
Enter a student name (and optionally a self-reported symbol number) and complete your entries to download the unofficial PDF (including NG results).
Incomplete or invalid entries do not receive a numeric GPA; a below-minimum grade likewise
withholds the result. Subject "GP" is a weighted grade point, not a claimed official final letter grade.

## Rules and limitations
- Letter Grading Directive, 2083, Annex 1 and section 6(2)(a):
  https://moecdc.gov.np/content/647/letter-grading-directory--2083/
  https://giwmscdnone.gov.np/media/pdf_upload/LetterGrading083_k5pneb6.pdf
- Teacher, school, municipality and exam-year variations require confirmation. See DATA-NOTES.md.
- Guided NEB general-education electives are based on the July 2026 subject list. SEE includes a subset of common Optional I/II subjects; some SEE mark splits are based on a reproduced 2082 notice and the standard 4-credit weighting. Not all school-specific combinations have been verified. Technical/vocational,
  non-credit, historic/re-exam policies and school-specific terminal examinations require
  additional research. Custom mode is available for verified values.
- Minimum grade rules are a conservative product decision for estimates, not a certificate decision.
- 70 automated Node tests passed; static HTML and portable script were checked. The PDF rendering was visually inspected using a native Canvas-compatible renderer and opened as an A4 PDF. GitHub Actions run #1 successfully executed Chromium automation for desktop and 360px mobile width, including grade and elective changes, PDF downloads and the offline preview. Manual testing on real student devices is still recommended.
- Design approved through v0.5. The production site uses GitHub Pages with custom HTTPS. Run quality checks and review any new release on real devices.

## v0.5 report refinements
- Pale sky-blue report accent, serif title, compact student/exam information, serial numbers and verified theory subject reference codes.
- Mark totals for theory, internal, combined, and credit hours appear with the compact estimated GPA directly under the final subject table.
- Grade-only input does not imply raw marks. BLE or unverified/manual subject codes are displayed as a dash.
- Optional self-reported symbol number. No date of birth, registration number, school logo, school identification details or signatures.
- Website retains its original monochrome theme. PDF is image-based, and a generated NEB, SEE and multi-page sample were rendered and inspected with a native Canvas-compatible renderer. Browser UI/download smoke tests subsequently passed in release-candidate CI.

## Release candidate (1 January 2027)
- Approved v0.5 interface and PDF layout preserved.
- 82 NEB general-education elective catalog entries; 18 common SEE optional entries; 7-subject BLE standard structure. These are not claims of complete nationwide curriculum eligibility.
- Input validation includes finite practical limits for manual data (0.01–100 component credit hours, 1–10,000 full marks). These are application safeguards, not board regulations.
- Strict client-side CSP; standalone preview includes exact hashes for inline script and CSS. No tracking, analytics or runtime external dependencies; only theme preference is retained by the app. Report files remain on the device unless the user shares them.
- GitHub Actions CI configuration performs automated tests and browser smoke testing without automatic publication. First CI run passed all steps, including the browser smoke test: https://github.com/monsoonghimire/gpa-nepal/actions/runs/53122440706
- `DEPLOYMENT.md`: supervised GitHub Pages/domain setup and release checklist.
- Public GitHub repository approved by Monsoon: https://github.com/monsoonghimire/gpa-nepal. No license selected yet; production publication remains separate.
