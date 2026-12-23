# Quality Assurance Report

**Young Researcher Academy, version 1.0**  
**Test date:** 18 December 2026  
**Test browser:** Chromium 144.0.7559.96 (headless, Linux)  
**Automated checks:** 198 passed out of 198; 0 failed in the final regression run.

## What was tested

The complete single-file HTML artifact was loaded into Chromium through DOM injection. It contains the same lesson data, JavaScript, and CSS as the editable folder edition. The managed test browser rejected direct `file:` and loopback HTTP navigation with `ERR_BLOCKED_BY_ADMINISTRATOR`; those navigation policies were not changed or bypassed. No user-facing server or build step was added. DOM injection is a development test method, not a step the learner needs to perform.

This distinction matters: the final code was exercised in a browser, but actual local-file-origin persistence and native download/save dialogs were not independently verified. Saved-state branches were tested using a controlled localStorage-compatible test adapter. Separate tests simulated unavailable storage and malformed saved data. Export Blob contents were inspected without automating native save dialogs. The test adapter is not present in the delivered application.

## Coverage

- Content validation: 46 lessons; 230 lesson quiz questions; exactly three objectives and five quiz questions per lesson; at most five vocabulary entries; two or more examples; nonempty explanations, practice, feedback, reflection, and adult notes.
- Navigation and structural checks on 100 routes: home, course, toolkit, glossary, resources, adult guidance, privacy, projects, certificate, 20 module pages, 46 lessons, 20 module tool views, and five full project guides. Each checked route had one main heading; form controls had programmatic labels.
- Fictional explorer selection, immediate quiz explanations, lesson completion, question-builder dependent choices, plan transfer, offline keyword suggestions, and source-check reasons.
- Note creation, deletion, and export; learner HTML rendered as text rather than executable markup; complete four-step plan text/HTML exports; method suggestions; variable roles; fair-test comparisons.
- Data-table editing, row add/remove, CSV export, spreadsheet-formula-prefix mitigation, and data-to-chart transfer. A missing value was rejected rather than converted to zero or the string "null."
- Bar, line, pictograph, and pie chart paths; text/table alternatives; numeric summaries; SVG export with title and description. The known values 2, 4, 4, 6, 9 produced count 5, sum 25, mean 5, median 4, mode 4, minimum 2, maximum 9, and range 7.
- Rejection of empty input, missing values, infinity, negatives, duplicate labels, excess rows, one-point lines, categorical lines, irregular time gaps, fractional pictograph values, zero-total pies, and pie inputs not identified as parts of a whole. Equal-interval numeric and ISO-date lines were accepted.
- Blank-by-default report sections, coverage-only checks, escaped HTML/text report exports, citation-part matching, real-source confirmation, HTTP(S)-only citation URLs, invalid calendar dates, reference export, and reference-to-report transfer.
- Revision feedback that does not claim to grade meaning; optional timer start/pause/reset; poster-plan export; accurate AI-use statement transfer; project-selection resets; project-guide export.
- Certificate unavailable for an incomplete record, then available with the exact "Certificate of Course Completion" title and explicit non-credential disclaimer after all self-reported conditions were present.
- JSON backup export and local restoration, invalid-import recovery, cancellation of a progress reset, confirmed reset that preserves drafts, and fresh-page restoration through the test storage adapter.
- Dark mode, 200% text size, reduced-motion behavior, manual animation-step controls, keyboard skip-link/toggle operation, search, glossary filtering, and full-text print copies of report textareas.
- Responsive checks for home, a lesson, chart, editable data table, report, and project views at 390, 768, and 1440 pixels. No horizontal **page** overflow remained; wide data tables and charts use their own scrolling containers.
- A supplementary check confirmed Chart Lab fits a 390-pixel viewport at 200% text size. The mobile menu opens, and Escape closes it.

No uncaught JavaScript errors were recorded in the final main test run. No automatic network requests were recorded while exercising the offline course. The delivered JavaScript was also checked with `node --check` during development; Node.js is not needed by the learner.

## Fixes made during testing

The mobile menu originally toggled a class that the stylesheet did not use; its CSS/behavior selectors now agree. Visually hidden labels in the editable table originally contributed to page overflow on a narrow screen; they are now contained within the table's scrolling region. The fictional-name change handler was aligned with its control ID. Numeric table transfer now explicitly rejects the parser's missing/invalid result. Rendering distinguishes a genuine numeric zero from an unfilled cell. The search button is kept on one line. Backup size handling is documented with its 25 MB limit.

Two earlier failed assertions were test-harness problems rather than application defects: the SVG test expected a bare `<desc>` tag instead of the correctly labeled `<desc id="...">`, and the synthetic state injector needed to escape an HTML closing-script sequence from its own malicious-text test case. Both harness problems were corrected before the final run.

## Visual inspection

Desktop dashboard, full lesson, chart, dark chart, mobile dashboard, mobile data layout, large-text layout, and print-oriented report output were rendered for inspection. The print pathway copies full textarea contents into print-only text blocks so writing is not clipped by a fixed textarea height. The worksheet pack also has a separate formatted HTML edition. No PDF or native-printer conformance is claimed.

## Security and privacy scope

The app contains no connected AI, fetch/XHR/WebSocket calls, analytics, cookies, tracking, public posting, or upload functionality. It uses relative local assets in the folder edition and inline equivalents in the single-file edition. External resources are not automatically loaded and require an adult-review confirmation before navigation. Local backups and exports are intentionally user-controlled files.

Learner strings are escaped when inserted into HTML, citation URLs are limited to HTTP(S), and imported state is field-whitelisted with limits. These measures and the tests are not an independent penetration test or security certification. Local browser data are not encrypted. A shared browser profile can expose drafts, and browser settings may prevent saving. Never use this course for personal, sensitive, or confidential research data.

## Remaining limitations and honest boundaries

Actual `file:` opening, native file-save dialogs, and browser-origin localStorage behavior were not tested in this managed environment. Safari, Firefox, Edge, iOS/Android browsers, native printing, offline operating-system file handlers, and assistive technologies were not separately tested. No full WCAG conformance audit, screen-reader walkthrough, child usability trial, educational-outcome study, or formal ethics approval was performed. Key form labels and keyboard routes were checked, but that is not complete accessibility certification.

Open-ended writing, the truth of learner-entered evidence, source existence, consent, adult approval, authorship, and scientific adequacy cannot be verified by these fixed-rule tools. Chart inputs are intentionally small and limited to nonnegative numeric values with documented labeling rules. A simulation-only project must remain explicitly labeled. Completion and adult-review records are self-reported; the certificate is not a credential.

Read RESOURCES.md for the actual external-source verification record, including the direct-retrieval limitation for R3. Links and external policies can change. Use real adult review, keep backups, and assess any practical setup before proceeding.

## Detailed automated checklist

- PASS: Content: 46 lessons / 230 explained quiz items
- PASS: Lesson structure m00a
- PASS: Lesson structure m01a
- PASS: Lesson structure m01b
- PASS: Lesson structure m02a
- PASS: Lesson structure m02b
- PASS: Lesson structure m03a
- PASS: Lesson structure m03b
- PASS: Lesson structure m04a
- PASS: Lesson structure m04b
- PASS: Lesson structure m05a
- PASS: Lesson structure m05b
- PASS: Lesson structure m05c
- PASS: Lesson structure m05d
- PASS: Lesson structure m06a
- PASS: Lesson structure m06b
- PASS: Lesson structure m07a
- PASS: Lesson structure m07b
- PASS: Lesson structure m08a
- PASS: Lesson structure m08b
- PASS: Lesson structure m08c
- PASS: Lesson structure m09a
- PASS: Lesson structure m09b
- PASS: Lesson structure m09c
- PASS: Lesson structure m10a
- PASS: Lesson structure m10b
- PASS: Lesson structure m10c
- PASS: Lesson structure m11a
- PASS: Lesson structure m11b
- PASS: Lesson structure m12a
- PASS: Lesson structure m12b
- PASS: Lesson structure m12c
- PASS: Lesson structure m13a
- PASS: Lesson structure m13b
- PASS: Lesson structure m14a
- PASS: Lesson structure m14b
- PASS: Lesson structure m14c
- PASS: Lesson structure m15a
- PASS: Lesson structure m15b
- PASS: Lesson structure m16a
- PASS: Lesson structure m16b
- PASS: Lesson structure m17a
- PASS: Lesson structure m17b
- PASS: Lesson structure m18a
- PASS: Lesson structure m18b
- PASS: Lesson structure m19a
- PASS: Lesson structure m19b
- PASS: Route and labels home
- PASS: Route and labels course
- PASS: Route and labels tools
- PASS: Route and labels glossary
- PASS: Route and labels resources
- PASS: Route and labels grownups
- PASS: Route and labels privacy
- PASS: Route and labels projects
- PASS: Route and labels certificate
- PASS: Route and labels module/0
- PASS: Route and labels module/1
- PASS: Route and labels module/2
- PASS: Route and labels module/3
- PASS: Route and labels module/4
- PASS: Route and labels module/5
- PASS: Route and labels module/6
- PASS: Route and labels module/7
- PASS: Route and labels module/8
- PASS: Route and labels module/9
- PASS: Route and labels module/10
- PASS: Route and labels module/11
- PASS: Route and labels module/12
- PASS: Route and labels module/13
- PASS: Route and labels module/14
- PASS: Route and labels module/15
- PASS: Route and labels module/16
- PASS: Route and labels module/17
- PASS: Route and labels module/18
- PASS: Route and labels module/19
- PASS: Route and labels lesson/m00a
- PASS: Route and labels lesson/m01a
- PASS: Route and labels lesson/m01b
- PASS: Route and labels lesson/m02a
- PASS: Route and labels lesson/m02b
- PASS: Route and labels lesson/m03a
- PASS: Route and labels lesson/m03b
- PASS: Route and labels lesson/m04a
- PASS: Route and labels lesson/m04b
- PASS: Route and labels lesson/m05a
- PASS: Route and labels lesson/m05b
- PASS: Route and labels lesson/m05c
- PASS: Route and labels lesson/m05d
- PASS: Route and labels lesson/m06a
- PASS: Route and labels lesson/m06b
- PASS: Route and labels lesson/m07a
- PASS: Route and labels lesson/m07b
- PASS: Route and labels lesson/m08a
- PASS: Route and labels lesson/m08b
- PASS: Route and labels lesson/m08c
- PASS: Route and labels lesson/m09a
- PASS: Route and labels lesson/m09b
- PASS: Route and labels lesson/m09c
- PASS: Route and labels lesson/m10a
- PASS: Route and labels lesson/m10b
- PASS: Route and labels lesson/m10c
- PASS: Route and labels lesson/m11a
- PASS: Route and labels lesson/m11b
- PASS: Route and labels lesson/m12a
- PASS: Route and labels lesson/m12b
- PASS: Route and labels lesson/m12c
- PASS: Route and labels lesson/m13a
- PASS: Route and labels lesson/m13b
- PASS: Route and labels lesson/m14a
- PASS: Route and labels lesson/m14b
- PASS: Route and labels lesson/m14c
- PASS: Route and labels lesson/m15a
- PASS: Route and labels lesson/m15b
- PASS: Route and labels lesson/m16a
- PASS: Route and labels lesson/m16b
- PASS: Route and labels lesson/m17a
- PASS: Route and labels lesson/m17b
- PASS: Route and labels lesson/m18a
- PASS: Route and labels lesson/m18b
- PASS: Route and labels lesson/m19a
- PASS: Route and labels lesson/m19b
- PASS: Route and labels tools/welcome
- PASS: Route and labels tools/research
- PASS: Route and labels tools/observe
- PASS: Route and labels tools/question
- PASS: Route and labels tools/keywords
- PASS: Route and labels tools/source
- PASS: Route and labels tools/notes
- PASS: Route and labels tools/plan
- PASS: Route and labels tools/methods
- PASS: Route and labels tools/variables
- PASS: Route and labels tools/ethics
- PASS: Route and labels tools/data
- PASS: Route and labels tools/chart
- PASS: Route and labels tools/conclusion
- PASS: Route and labels tools/report
- PASS: Route and labels tools/citation
- PASS: Route and labels tools/review
- PASS: Route and labels tools/present
- PASS: Route and labels tools/project
- PASS: Route and labels tools/ai
- PASS: Route and labels project/bridges
- PASS: Route and labels project/planes
- PASS: Route and labels project/ice
- PASS: Route and labels project/paper
- PASS: Route and labels project/plant
- PASS: Fictional name selection persists in storage adapter
- PASS: Quiz feedback and lesson completion
- PASS: Question builder dependent choices and plan copy
- PASS: Offline keyword builder
- PASS: Source feedback explains evidence and uncertainty
- PASS: Note creation, export, deletion, and escaped HTML
- PASS: Four-step plan and complete text/HTML exports
- PASS: Method suggestions and adult-review caution
- PASS: Variable sorting and fair-test comparison
- PASS: Data table, missing-value guard, CSV safety, rows, and chart transfer
- PASS: Bar statistics known values
- PASS: Mean, median, mode, range verified against hand-worked example
- PASS: All-zero bars
- PASS: Empty chart rejected
- PASS: Missing value rejected
- PASS: Infinity rejected
- PASS: Negative value rejected
- PASS: Duplicate labels rejected
- PASS: Excess rows rejected
- PASS: Valid time line
- PASS: Valid ISO dates
- PASS: Irregular time gaps rejected
- PASS: Line rejects categorical labeling
- PASS: One-point line rejected
- PASS: Valid pictograph
- PASS: Fraction pictograph rejected
- PASS: Valid pie parts
- PASS: Zero-total pie rejected
- PASS: Pie without whole rejected
- PASS: Export chart preparation
- PASS: SVG export retains accessible description
- PASS: Report stays blank until written; coverage and escaped exports
- PASS: Citation puzzle, real-source confirmation, safe URL/date checks, and report copy
- PASS: Revision comparison does not falsely grade meaning
- PASS: Optional timer start/pause/reset and poster export
- PASS: Honest AI-use statement transfers unchanged
- PASS: Project change resets self-reports and incomplete certificate stays gated
- PASS: Backup payload, local import, invalid file, and confirmed reset
- PASS: Completed certificate contains exact title and limitations
- PASS: Fresh-page restoration from persisted state adapter
- PASS: Dark mode, 200% text, reduced-motion and manual diagram controls
- PASS: Responsive routes at 390px
- PASS: Responsive routes at 768px
- PASS: Responsive routes at 1440px
- PASS: Keyboard skip and toggle operation
- PASS: Unavailable storage still permits tools and backup export
- PASS: Malformed saved state produces a recovery warning, not a crash
- PASS: Lesson and glossary search
- PASS: Print copies preserve full textarea text
- PASS: No uncaught JavaScript errors
- PASS: No automatic network requests during course interactions
