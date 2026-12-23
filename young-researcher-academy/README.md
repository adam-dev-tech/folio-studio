# Young Researcher Academy
## From Curiosity to Academic Research

An original, offline learning program for ages 9-11, with Professor Pixel as a guide. Built from the supplied Young Researcher Academy brief. Version 1.0, 18 December 2026.

## Start here

**Easiest:** Save `Young-Researcher-Academy.html` to your device and open it in a modern browser. That edition contains the complete course, styles, and scripts in one file. A file-preview pane may show only a preview; open the saved HTML file in a browser to use its controls.

**Editable folder edition:** Extract the ZIP first. Open `index.html` in a browser. Keep `index.html`, `styles.css`, `content.js`, and `app.js` in the same folder. Do not open index.html directly inside the ZIP preview.

No server, installation, account, database, npm, Node.js, framework, downloaded font, or build step is needed to use either edition. JavaScript must be enabled for the local file. Managed school devices can restrict local HTML/JavaScript; ask the school's trusted administrator rather than trying to bypass restrictions. Markdown documents provide a non-interactive alternative.

## What is included

- 20 adventure stops: Modules 0-18 plus a dedicated responsible-AI checkpoint.
- 46 short lessons, with three objectives, at most five vocabulary entries, story, explanations, examples, a common mistake, visual, guided work, independent challenge, reflection, adult note, and completion tracking.
- 230 lesson questions with immediate explanatory feedback, plus additional simulated tool activities.
- 10 research-method field-guide entries; a glossary; all 14 report sections; source and citation practice.
- Offline question and keyword builders, source scorecard, notes, four-step plan wizard, method chooser, variables and fair tests, ethics, editable tables, SVG charts and statistics, conclusion practice, report/reference builders, revision, poster planning, and an optional rehearsal timer.
- Five complete supervised project guides: paper bridges, paper airplanes, ice wrapping, paper and water, and normal-care plant observation.
- Local backups, text/HTML/CSV/SVG exports, printing, and a properly limited completion certificate.

The suggested path places responsible AI before the final quest. The interface has no locked lesson gates; review ethics and obtain actual adult approval before any practical work. A lesson estimate is a pacing suggestion, not a deadline. Projects and complex lessons may need multiple sessions.

## Privacy, saving, and backups

The academy has no network-request code, tracking, ads, cookies, accounts, public chat, location collection, uploads, or connected AI. Resource links open external sites only after a confirmation; those sites have their own data practices.

The site uses `localStorage` for the fictional name, progress, quiz choices, drafts, note cards, selected project, stage checks, and preferences. **Saving for files opened with a `file:` URL varies by browser.** A visible warning appears if storage cannot be used or the saved record is unreadable. Work still functions in memory; export before closing or reloading. Storage is not encrypted. A person with access to the same browser profile may see it.

Use **Privacy & local backups -> Export all my work** regularly. This saves JSON locally. Restore using the file chooser on that page, then confirm replacement. Importing does not upload the file. Imports are limited to 25 MB and validated for the supported state version. Use one active tab/copy at a time; simultaneous tabs do not merge changes. Moving the file, changing browser/device, private browsing, or clearing browser storage may separate or erase progress. Import a backup when changing editions.

Use fictional explorer names only. Do not enter legal names, addresses, passwords, precise private locations, medical details, photographs, or other personal information. Reset progress keeps writing drafts and notes; erase all removes only this app's record and session, not other sites' data. Keep a backup before either action.

## How the tools should be understood

Generated questions are drafts, not approved studies. The source detective gives reasons, not a numerical truth score. Method suggestions are fixed rules, not research approval. Writing checks assess coverage and provide examples; they do not automatically judge the accuracy or quality of free writing. Citation formatting does not establish that a source exists. Adult-review checkboxes are self-reports.

Chart Lab supports 1-20 nonnegative numeric values up to 1,000,000, with unique labels and one comma per input row. The table accepts up to 30 rows and retains text and missing outcomes. Chart Lab deliberately refuses missing/non-numeric values rather than changing them to zero. Capped results and irregular time series should stay in documented tables unless an appropriate representation is planned with an adult. Line charts require equally spaced, increasing numeric or ISO-date time labels. Pictographs use whole counts 0-20, one circle per unit. Pie charts require stated non-overlapping parts of a positive whole and at most eight slices. These are scope limits, not universal rules about all research charts.

All preset records and fictional source/AI examples are labeled simulations. Actual observations are never automatically invented. The report builder starts with blank sections, except the selected fictional nickname. Credit adults and AI accurately.

## Documents and source files

| File | Purpose |
| --- | --- |
| `index.html`, `styles.css`, `app.js`, `content.js` | Editable, dependency-free website |
| `course-data.json` | Readable content mirror for inspection and reuse; not fetched at runtime |
| `COURSE-GUIDE.md` | Complete lesson text, worked practice, questions, methods, report guide, and projects |
| `TEACHER-GUIDE.md` | Facilitation, pacing, safety, assessment, adaptations, and limitations |
| `PRINTABLES.md` and `PRINTABLES.html` | Research worksheets; HTML edition opens and prints in a browser |
| `QUIZ-ANSWER-KEY.md` | Explained lesson and activity answers for adults and self-checking |
| `CURRICULUM-MAP.md` | Lesson inventory and feature-to-page map |
| `RESOURCES.md` | Real external resources, verification notes, and source-to-lesson map |
| `QA-REPORT.md` | What was actually tested, fixes, and untested conditions |

## Accessibility and print

Use the skip link, keyboard Tab/Shift+Tab, Enter/Space, visible focus, text-size selector, light/dark mode, and motion controls. System reduced-motion preferences are also respected. Animations are optional and have static explanations. Chart values appear as text and tables. No activity requires dragging, sound, flashing, or a fast response. The optional timer is not a score or deadline.

Use an activity's Print button or the browser's print command. HTML plan/report/poster exports contain the entered writing without the surrounding teaching controls. Lesson worksheets download as plain text. `PRINTABLES.html` is a printable worksheet pack. Completion certificates say exactly "Certificate of Course Completion" and do not claim a degree, qualification, university credential, or license. See QA-REPORT.md: this has not received a comprehensive accessibility certification or a child usability study.

## Editing and maintenance

Edit styles in `styles.css`, behavior in `app.js`, and lesson data in `content.js` (the `window.ACADEMY` object). Keep `course-data.json` in sync when changing content. A maintainer changing the source folder must regenerate the single-file edition to update that separate copy. No regeneration is needed simply to use the course.

The code uses a restrictive Content Security Policy, plain-text escaping for learner content, whitelisted backup fields, and HTTP(S)-only citation URL formatting. These are safeguards, not a security certification. Do not use this small offline learning tool to store confidential research or personal data. Original graphics are inline SVG; no external images, fonts, video, or copyrighted illustration collection is bundled. External resources remain the work of their respective organizations.
