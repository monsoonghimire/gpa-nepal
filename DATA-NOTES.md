# GPA Nepal — Phase 2 source audit (2027-01-01)

## Hierarchy
1. Ministry / CDC Letter Grading Directive 2083, Annex 1; section 6(2)(a).
2. NEB general education subject code, full marks and credit hours (July 2026).
3. CDC companion booklet and individual subject curriculums for the standard SEE/BLE structures.
4. The student's actual grade sheet, school registration, or current municipality curriculum
   for applicable subject combinations, credit hours or newer year-specific changes.

## NEB Class 12 general education
Primary reference: https://butwal.neb.gov.np/get-file/downloads/Downloads-202607241641052900.pdf
Grade 12 rows for Nepali 0021 = 75/25, 2.25/.75; English 0041 = 75/25, 3/1;
Mathematics 0081 (also elective 4021) = 75/25, 3.75/1.25;
Social Studies and Life Skills 0061 = 75/25, 3.75/1.25;
Physics 1021, Chemistry 3021, Biology 2021, Accounting 1041,
Business Studies 2161, Economics 3041, History 1221, Sociology 2121
= 75/25, 3.75/1.25; Computer Science 4281 = 50/50, 2.5/2.5.
The course descriptions and grouping support mathematics as an alternative
to social studies, and one elective from each of three different groups:
https://moecdc.gov.np/storage/gallery/1672286726.pdf
https://surkhet.neb.gov.np/neb-notice-file/Notices-202508301214059778.pdf#page=59
Additional non-credit subjects are excluded. Templates are illustrative general-education
combinations, not guaranteed course eligibility. Technical education has other codes/structures.

## SEE
CDC companion booklet, printed pp. 20–21:
https://moecdc.gov.np/storage/gallery/1675395534.pdf
Nepali, English, Mathematics, Science & Technology: 5 credits each (3.75 + 1.25).
Social Studies: 4 credits (3 + 1).
Optional Mathematics and Optional Science: 4 credits each (3 + 1).
The recommended example for Optional Mathematics + Optional Science gives 117.2/32 = 3.66.
Optional Mathematics sample: https://moecdc.gov.np/storage/gallery/1704349792.pdf
Optional Science curriculum: https://moecdc.gov.np/storage/gallery/1672128861.pdf#page=153
Computer Science curriculum, p. 2: 4 credits, 50% external and 50% internal.
https://moecdc.gov.np/storage/gallery/1726386456.pdf
Full subject marks assumed 100, consistent with the cited standard curriculum weighting.
The optional subject combinations are examples. Confirm the latest examination grid,
especially following revised optional mathematics documents, and actual subject selections.

## BLE
CDC companion booklet printed p. 15: seven subjects, 32 credits, 50/50 marks.
Five core subjects each have 5 credits (2.5 + 2.5); Health, Physical and Creative
Arts has 3 (1.5 + 1.5), Local Subject/Mother Tongue/Sanskrit 4 (2 + 2).
Worked example gives 115.2/32 = 3.60.
https://moecdc.gov.np/storage/gallery/1675395534.pdf
The NEB updated draft BLE framework says local governments manage BLE, and references
the standard 50% internal assessment. Draft is supporting context, not a final directive.
https://neb.gov.np/download-notice-file/Notices-202610011501406408.pdf
Municipality-specific local curriculum and any alternative language or extra subject
must be confirmed before claiming exact results.

## Status
Reference data reviewed against the cited government documents. Eight preset templates
coded, all 35 automated tests pass, including 3.60 BLE and 3.66 SEE official sample results.
Browser execution not verified; more grade-sheet regression cases, optional catalog,
curriculum-year variants and manual UX verification are outstanding. No live deployments.

## v0.4 guided electives audit
NEB: four elective groups from the July 2026 Butwal NEB general education tables,
using the Class 12 theory code, full marks and proportional component credits.
All listed general electives have 5 credits. The dropdowns block two choices from
the same elective group and duplicate Mathematics/Social Studies where the same
curriculum is selected as compulsory. Language electives retain distinct codes.
School registration and eligibility, technical and vocational structures, and
non-credit subjects are not covered by the dropdown logic.
SEE: optional subject grouping from NEB Subject Codes 2080:
https://www.see.gov.np/uploads/news/t7cvMwuziVdXVvji.pdf
Common additional optional subjects' marks splits use the published reproduction
of the SEE 2082 internal assessment marks-entry notice (secondary source):
https://www.collegenp.com/news/see-2082-internal-assessment-marks-entry-notice
Standard four-credit options based on CDC companion booklet; individual subject
curricula and later year-specific changes require verification. Population Education
is Optional I (2031), 75/25; Office Management & Account is Optional II (3011),
75/25; Computer Science is Optional II (3031), 50/50. The dropdown is a subset,
not a full SEE catalog. BLE remains a standard template with locally confirmed
subject label options.
63 automated tests passed; sample report was opened/rendered successfully.
Actual browser interactions and mobile visual checks remain unverified.

## v0.5 report code policy
NEB Grade 12 reference theory codes from official NEB tables:
https://surkhet.neb.gov.np/neb-notice-file/Notices-202508301214059778.pdf#page=61
The sample Class 11 transcript is a visual reference only; Grade 11 subject codes do not
replace Grade 12 subject codes. SEE codes are based on NEB's Subject Codes 2080 table
(see above); check current exam-year codes. This version reports the theory reference
code once per subject, not derived internal codes. BLE school/municipal codes and
custom/renamed subject codes are deliberately unavailable unless verified.

## RC1 final coverage decision
The 2083 Letter Grading Directive Annex 1 and section 6(2)(a) were rechecked:
https://giwmscdnone.gov.np/media/pdf_upload/LetterGrading083_k5pneb6.pdf
Minimum D theory and C internal apply to issuing original certificates for grades
8, 10 and 12. The app withholds the numeric estimate when an enabled component
is below the applicable minimum, as a conservative calculator convention.
The BLE framework published in 2083 confirms local-government responsibility:
https://neb.gov.np/detail/232
The first release remains modern general education, with an editable manual mode.
It does not cover old-curriculum SEE, technical/vocational programs, or every
municipality's local curriculum. More source checks are required before enlarging
coverage. No actual student marks or identifiers are embedded in the release.

## RC1 test confirmation
GitHub Actions quality-check run #1 completed successfully against commit
efef94a98470c2265f1e49381378b9d46098e548:
https://github.com/monsoonghimire/gpa-nepal/actions/runs/53122440706
70 unit/regression tests, release integrity checks, and browser smoke for BLE,
SEE, NEB, elective changes, grade inputs, PDF download, clear entries, theme,
360px mobile viewport and offline preview all passed. Source-data limitations
remain documented; no website publication or DNS change was performed.
