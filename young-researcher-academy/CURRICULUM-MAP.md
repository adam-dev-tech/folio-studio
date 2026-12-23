# Curriculum and Feature Map

46 lessons, 230 lesson quiz questions, 20 stops, 5 complete projects. Modules 0-18 retain the requested structure. The AI checkpoint is internally module 19 but placed before the final quest in the suggested journey.

## Lesson inventory

### Module 0: Welcome to the adventure

Place: Curiosity Village

- M00A: Your first step into the Research Kingdom

Tool route: `#tools/welcome`

### Module 1: What is academic research?

Place: Curiosity Village

- M01A: Research is more than a search box
- M01B: Guess, notice, or conclude?

Tool route: `#tools/research`

### Module 2: Notice and wonder

Place: Observation Garden

- M02A: Look closely, think carefully
- M02B: Your curiosity journal

Tool route: `#tools/observe`

### Module 3: Build a research question

Place: Question Mountain

- M03A: From a big topic to one good question
- M03B: Can evidence answer it?

Tool route: `#tools/question`

### Module 4: Find the background

Place: Library Forest

- M04A: Build a background bookshelf
- M04B: Search words that work

Tool route: `#tools/keywords`

### Module 5: Become a source detective

Place: Source Detective Station

- M05A: Stop and check the source
- M05B: Compare sideways, then trace backward
- M05C: Spot a tilted view
- M05D: Mistakes, jokes, and peer review

Tool route: `#tools/source`

### Module 6: Read and take notes

Place: Notebook Nook

- M06A: Read like an idea detective
- M06B: Notes that keep the idea and its source

Tool route: `#tools/notes`

### Module 7: Make a research plan

Place: Planning Camp

- M07A: Your plan is a research recipe
- M07B: Plan time, limits, and a small practice run

Tool route: `#tools/plan`

### Module 8: Choose your method

Place: Method Workshop

- M08A: Watch, measure, compare, or test?
- M08B: People and stories need extra care
- M08C: Research with existing information

Tool route: `#tools/methods`

### Module 9: Make a fair comparison

Place: Fair Test Field

- M09A: An idea you can check
- M09B: One change, a clear measurement
- M09C: Repeat, measure, and stay cautious

Tool route: `#tools/variables`

### Module 10: Care, privacy, and honesty

Place: Ethics Crossing

- M10A: Permission, privacy, and real choice
- M10B: The safety traffic light
- M10C: An honest research record

Tool route: `#tools/ethics`

### Module 11: Collect good data

Place: Data Island

- M11A: A table that tells the truth
- M11B: Missing values and small samples

Tool route: `#tools/data`

### Module 12: Make data understandable

Place: Chart City

- M12A: Five ways to describe a set of numbers
- M12B: Choose a chart that fits
- M12C: Percentages, unusual values, and patterns

Tool route: `#tools/chart`

### Module 13: Think about your results

Place: Evidence Lookout

- M13A: A conclusion that fits its evidence
- M13B: Useful uncertainty

Tool route: `#tools/conclusion`

### Module 14: Write your research report

Place: Writing Castle

- M14A: Open your report with a clear question
- M14B: Tell what you did and what happened
- M14C: Finish with limits, credit, and your own voice

Tool route: `#tools/report`

### Module 15: Give credit

Place: Citation Bridge

- M15A: Build a bridge back to your sources
- M15B: Give credit without copying

Tool route: `#tools/citation`

### Module 16: Review and improve

Place: Revision Studio

- M16A: Give KIND feedback
- M16B: Make a stronger second draft

Tool route: `#tools/review`

### Module 17: Share your research

Place: Presentation Arena

- M17A: One research story, many ways to share
- M17B: Questions are invitations to think

Tool route: `#tools/present`

### AI checkpoint: Use AI responsibly

Place: AI Checkpoint

- M19A: AI is a helper, not an authority
- M19B: Check the AI and describe the help

Tool route: `#tools/ai`

### Module 18: Your final research quest

Place: Research Hero Hall

- M18A: Choose and plan your final quest
- M18B: Follow the evidence all the way home

Tool route: `#tools/project`


## Required visualizations and their paths

| Visual | Location |
| --- | --- |
| Research cycle | Welcome and research lessons; step controls and static explanation |
| Question funnel | Question Builder and Module 3 |
| Source-evaluation flow | Source Detective and Module 5 |
| Primary versus secondary | Source Detective and Module 5 |
| Method decision guide | Method Chooser; ten-method field guide |
| Variables diagram | Fair Tests and Module 9 |
| Fair-test animation | Fair Test Builder; optional animated emphasis, not a physics model |
| Ethics traffic light | Ethics tool and Module 10; words/symbols supplement color |
| Data table demonstration | Data lessons and editable table |
| Animated bar chart | Chart Lab; numeric labels, static table, and description |
| Correlation versus causation | Data/interpretation lessons; alternative common-cause diagram |
| Report structure map | Report lessons and Report Builder |
| Citation-building puzzle | Give Credit tool and Module 15 |
| Revision cycle | Review & Revise and Module 16 |
| Final journey map | Dashboard, final quest, and completion lessons |

## Additional interaction coverage

| Requested feature | Implemented approach |
| --- | --- |
| Research versus non-research sorting | Button-choice examples with explanatory feedback |
| Observation versus assumption | Illustrated scene, choices, and curiosity journal |
| Keyword builder / query puzzle | Offline query text builder and fixed comparison questions; no live search |
| Source scorecard / credibility meter | Evidence-present checkboxes and reasoned feedback; no false mathematical truth score |
| Main idea / paraphrase practice | Selection questions, teaching passage examples, and note cards |
| Digital notes | Local cards with source, quote, own note, and question; export/delete |
| Plan wizard | Four editable steps; coverage check; full text/HTML export |
| Method chooser | Fixed-rule suggestions with strengths, limits, and adult-review warning |
| Variable sorting / fair test | Keyboard-selectable roles and condition comparisons |
| Ethics scenarios | Green/yellow/red explanations, not color alone |
| Data table / units / error spotting | Editable records, missingness notes, CSV export, and activity questions |
| Charts and statistics | Bar/line/pictograph/pie, numeric validation, summaries, SVG export, table and text |
| Conclusion judge | Evidence-aligned choices and a revision response |
| Report builder | All 14 requested sections, model/weak examples, prompts, and exports |
| Citation puzzle / reference builder | Five-part learning pattern; checked-source webpage formatter and credit scenarios |
| Review / KIND | Quality checklist, before/after text comparison, and respectful feedback writing |
| Presentation | Poster plan, optional three-minute timer, audience questions, and checklist |
| AI checking | Fictional unsupported answers and an honest use statement |
| Final projects | Five complete guides and the 13-stage checklist |
| Certificate | Self-reported completion gate; exact completion title and explicit non-credential disclaimer |
| Search and glossary | In-course keyword search; definitions, examples, and lesson links |
| Privacy and display | Local saving/fallback, JSON backup/restore, confirmed resets; light/dark/text/motion |

## Deliberate scope choices

Activities use keyboard-operable buttons and selects instead of drag-and-drop. The main-idea practice uses selectable choices rather than a free-text automatic highlighter. Citation matching and plagiarism scenarios share the reading/credit activity bank. The research-method tree and animations are explanatory guides, not machine-learning advisors or scientific simulators. The source scorecard gives reasons rather than a numeric credibility score. Charts accept a small, documented input scope and reject values that the current representation would distort. These choices preserve the teaching intent without falsely claiming automatic judgment.

A completion button records practice, not perfect performance. Every lesson has a five-question explained quiz, worked self-check, independent challenge, reflection, and adult note. Open-ended writing is never silently graded by the program. The certificate and approval checks rely on the learner/adult's truthful local record.
