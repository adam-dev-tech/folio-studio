# Folio Studio 0.2 | Offline research toolkit

## Start here

The portable edition is Folio-Studio.html. Download and open it locally in a modern desktop Chromium browser. It contains the Rust WebAssembly engine, browser interface, PDF.js, fflate and jStat. No local server or model is required for core tools. The Linux bundle also contains the portable edition.

The Linux x86-64 edition includes a Rust loopback launcher, llama.cpp b6000, SmolLM2 135M Instruct Q4_K_M, whisper.cpp 1.7.6 and multilingual Whisper tiny. Extract the entire ZIP. From the Linux directory run:

    chmod +x folio bin/llama-cli bin/whisper-cli
    sh Start.sh

Keep the terminal open. Use the printed 127.0.0.1 address if a browser does not open. Save before closing. Press Ctrl+C in the terminal to stop the service. Use a recent x86-64 Linux distribution with AVX2/FMA, glibc, libstdc++, libgomp and libcurl. Tested in Debian 13. This package does not install system libraries. On a single-user machine the server listens only on loopback. Other processes on the same machine can access it. Use trusted local files and a private device.

For OCR, install Tesseract and the language packs you need. The default is eng. Set FOLIO_LANG to eng+ind or another installed combination. On Debian, package names include tesseract-ocr, tesseract-ocr-eng and tesseract-ocr-ind. For SAV and covariance-based SEM install the Python requirements once, preferably in an isolated environment:

    python3 -m venv .venv
    .venv/bin/python -m pip install -r requirements.txt
    FOLIO_PYTHON="$PWD/.venv/bin/python" sh Start.sh

Package installation may require internet. For air-gapped machines bring matching packages from a connected machine. The app uses local files and engines at runtime. Browser extensions, cloud-synced download folders and operating system services are outside the app.

## First session

1. Select Try sample project or import documents. PDF, DOCX, TXT, MD, CSV, TSV, BibTeX, RIS, SRT and VTT are supported. Desktop OCR runs on PDF pages without text. For standalone images, recordings and SPSS files choose OCR & audio.
2. Select a document in the header, then choose All 39 tools. Select the scores CSV first for numerical tools. Select the prose sample for reading, writing, teaching and study.
3. Choose Source tutor and ask a keyword question. Find evidence retrieves verbatim sources. Ask local model produces a draft. Lecture notes uses the active document only. The other two AI modes use the active file first followed by the rest of the library, up to three excerpts per document and 5,800 characters total. Model output can include unsupported statements, especially from the bundled small model. Check original passages. The test model invented a country identification in one response. Never use the generated text as citation evidence.
4. Save project downloads unencrypted JSON containing extracted text, decisions, notes, tags, drafts, responses, scores and review dates. Store it privately. Original binaries, transient reports, chat answers and unsaved form fields are excluded. Export reports separately. Open project in Library restores earlier Folio project files. Keep backups. Quiz and discussion aliases may identify people.
5. Maximum input 30 MB per document and 1.5 million extracted characters per document. Split lengthy audio into clips under 15 minutes. Complex PDFs, layout, passwords, handwriting, unusual fonts, multilingual text and tables may cause extraction errors. Segment numbers refer to extracted passages, not original page numbers.

## Tool inventory

The public reference is https://draistudio.com/ . Entries indicate implemented workflows and their limits. Some related tools share an editor or analysis engine. No proprietary data or original web service is included.

|No.|Tool|Implemented scope|
|---|---|---|
|1|Research model|Term-based hypothesis and variable draft|
|2|Theory finder|Four example bibliographic leads and imported text lists|
|3|Scale library|Three reference leads and imported listings. Check instruments, permissions and validation independently|
|4|Methods|Editable structured study design|
|5|Power|Known-SD two-sided normal test with equal group sizes|
|6|Survey|Local consent, 1–5 responses, CSV and analysis. One device|
|7|Transcription|Desktop Whisper recording import|
|8|SPSS editor|Delimited text and desktop SAV conversion. Metadata such as labels may be lost. No syntax interpreter|
|9|Statistics|Descriptives, linear/logistic models, paired and Welch t, ANOVA, TOST, Spearman, mediation and moderation|
|10|SEM|Desktop semopy CFA and covariance SEM. Browser two-block Mode A PLS path model from Data analysis|
|11|Fuzzy sets|Calibrated memberships, truth table, consistency, coverage, PRI and prime implicants. No cover selection|
|12|Sensitivity|Common complete sample, one control per specification. No curve inference|
|13|Network|Pearson correlations and network for up to 20 columns. No panel estimator|
|14|Event study|Benchmark-adjusted CAR, AAR and CAAR for aligned periods|
|15|Coding|Manual passage tags and JSON export|
|16|Synthesis|Local extracts and optional model draft. No external paper search|
|17|Bibliometrics|Simple RIS/BibTeX year, author and coauthor counts. Nested fields may be missed|
|18|Screening|Two decisions, conflict list and Cohen's kappa on one device. No enforced blinding|
|19|Reference audit|Repeated DOI candidates and user-supplied snapshot comparison. No live registry or retraction check|
|20|Journals|Keyword ranking of your own journal records|
|21|Calls|Keyword ranking of your own calls and dates|
|22|Editing|Repetition and long segment check, correspondence drafts|
|23|Citations|Single-article BibTeX and RIS export|
|24|Essay outline|Source-based arguments and counterargument prompts|
|25|Tutor|Extractive search and local model Q&A|
|26|Tournament|Shared-device turns and leaderboard|
|27|Exam|Cloze questions, marking and Moodle GIFT export|
|28|Discussion|Local posts and term frequency|
|29|Syllabus|Weekly plan|
|30|Lesson|Timed class draft|
|31|Slides|Editable Markdown and presentation with notes|
|32|Assignment|Brief and rubric template|
|33|Rubric|Three editable criteria and grading|
|34|Feedback|Criterion comments and strengths|
|35|Moderation|Two graders, discrepancy flags and provisional mean|
|36|Lecture|Transcript extracts, questions and local notes|
|37|Flashcards|Cloze cards, fixed intervals and TSV|
|38|Study planner|Daily review topics and ICS export|
|39|Notes|Extractive notes, text and print export|

## Analysis guide

Headers are required for CSV/TSV. Use decimal points, replace numeric missing-value codes and check row counts. Selected columns follow file order. Malformed rows and rows missing any selected value are dropped. For independent-group comparisons provide equally sized groups with complete columns. For paired methods each row must be one pair. Do not interpret alpha for unrelated items. The two-block PLS option requires two or more indicators per construct. It uses centroid inner weighting, Mode A outer weights and first-item sign orientation. For desktop SEM use simple column names and equations such as F =~ x1 + x2 + x3 + x4 and Y ~ F on separate lines. Check identification, residuals and fit. No automatic causal interpretation, bootstrap inference, comprehensive SPSS compatibility or complete statistical validation is claimed.

## Build the desktop launcher

The source ZIP includes prebuilt Folio-Studio.html. With stable Rust installed, run cargo build --release --offline in Studio. The executable appears in target/release/folio or folio.exe. For Windows and macOS build on the target system. Native builds on those platforms have not been verified. Local programs must be on PATH. Use FOLIO_GGUF and FOLIO_WHISPER for compatible model paths, FOLIO_CHATML=1 for ChatML, and FOLIO_PYTHON for your interpreter. Unix feeds prompts via standard input. Windows passes them in process arguments which may be visible to local users. Audio CLI flags were tested on Linux only.

To rebuild the browser bundle install Node, Python 3 and Rust, then run:

    rustup target add wasm32-unknown-unknown
    npm install --ignore-scripts --omit=optional
    python build.py
    cargo build --release --offline

Run cargo test --offline for Rust tests. For the browser and native integration tests install requirements.txt plus playwright, pillow, python-docx, reportlab and scipy. Set CHROMIUM to a local Chromium executable or install Playwright Chromium. Use Python 3.12 and a system with DejaVu Sans and Tesseract. Run sh run_tests.sh from Studio. To include model tests, set FOLIO_TEST_AUDIO to whisper.cpp's test file samples/jfk.wav, configure engines as above and set LAUNCHER to the launcher path. These tests cover sample results and routes. They do not validate every edge case.

## Bundled Linux engine sources

* https://github.com/ggml-org/llama.cpp/releases/tag/b6000 • Ubuntu x64 CLI and CPU libraries
* https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF • SmolLM2-135M-Instruct-Q4_K_M.gguf renamed small.gguf
* https://github.com/ggml-org/whisper.cpp/tree/v1.7.6 • whisper-cli CPU build
* https://huggingface.co/ggerganov/whisper.cpp • ggml-tiny.bin renamed whisper.bin

Model and engine license texts are under licenses in the Linux distribution. PDF.js, fflate and jStat notices are included in the HTML.
