"use strict";
const $ = (id) => document.getElementById(id),
  esc = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)),
  msg = (s) => ($("msg").textContent = s),
  view = $("view");
let docs = [],
  idx = 0,
  page = 0,
  wasm,
  pdf,
  cache,
  doc,
  lines,
  keys,
  ranked;
const tabs = [
    "Library",
    "Read & search",
    "Data analysis",
    "Review & code",
    "References",
    "Research plan",
    "Writing desk",
    "Teaching",
    "Study room",
  ],
  icons = ["▤", "⌕", "▥", "◫", "§", "◎", "✎", "◇", "▱"];
$("nav").innerHTML = tabs
  .map(
    (t, i) =>
      `${i === 5 ? "<small>Create</small>" : ""}<button onclick="go(${i})"><span>${icons[i]}</span>${t}</button>`,
  )
  .join("");
function engine(s, m = 0) {
  const data = new TextEncoder().encode(s),
    p = wasm.reserve(data.length);
  new Uint8Array(wasm.memory.buffer, p, data.length).set(data);
  return new TextDecoder().decode(
    new Uint8Array(wasm.memory.buffer, wasm.run(m), wasm.size()),
  );
}
function analyze(text, q = "") {
  let a = text
    .split(/(?<=[.!?。؟])\s+|\n+/u)
    .flatMap((x) => x.match(/.{1,1200}/gu) || [])
    .map((x) => x.trim())
    .filter(Boolean);
  const [k, r] = engine(q.replace(/\s+/g, " ") + "\n" + a.join("\n")).split(
    "\n\n",
  );
  return [
    a,
    k ? k.split("\n").map((s) => s.split("\t")) : [],
    r ? r.split(",").map(Number) : [],
  ];
}
function download(name, text) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "application/octet-stream" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function save() {
  download("Folio-project.json", JSON.stringify({ folio: 1, docs }));
}
function check(t) {
  if (!t.trim()) throw Error("No text found. Scanned pages require OCR first.");
  if (t.length > 1500000)
    throw Error("Split this file into sections under 1.5 million characters.");
}
function add(name, text) {
  check(text);
  docs.push({
    name,
    text,
    notes: "",
    codes: [],
    decision: "Pending",
    drafts: {},
    due: {},
  });
  idx = docs.length - 1;
}
function addText() {
  try {
    add($("title").value || "Notes", $("body").value);
    $("paste").close();
    $("body").value = $("title").value = "";
    go(1);
  } catch (e) {
    alert(e.message);
  }
}
function pick() {
  $("files").click();
}
$("restore").onchange = async (e) => {
  try {
    let f = e.target.files[0];
    if (!f) return;
    let p = JSON.parse(await f.text());
    if (p.folio !== 1 || !Array.isArray(p.docs)) throw Error();
    for (let d of p.docs) {
      check(d.text);
      if (
        typeof d.name != "string" ||
        typeof d.text != "string" ||
        !Array.isArray(d.codes) ||
        !d.drafts ||
        !d.due ||
        d.codes.some((c) => !Number.isInteger(c.i) || typeof c.tag !== "string")
      )
        throw Error();
    }
    if (
      !docs.length ||
      confirm("Replace this session with the saved project?")
    ) {
      docs = p.docs;
      idx = 0;
      go(0);
    }
  } catch {
    msg("Could not read this project.");
  }
  e.target.value = "";
};
async function extract(f) {
  if (f.size > 30000000) throw Error("30 MB limit per file.");
  if (/\.pdf$/i.test(f.name)) {
    if (!pdf) {
      const mod = (s) =>
        import(
          URL.createObjectURL(new Blob([bytes(s)], { type: "text/javascript" }))
        );
      globalThis.pdfjsWorker = await mod("WORKER_BYTES");
      pdf = await mod("PDF_BYTES");
    }
    let file = await pdf.getDocument({
        data: new Uint8Array(await f.arrayBuffer()),
        isEvalSupported: false,
        useWorkerFetch: false,
        disableFontFace: true,
      }).promise,
      parts = [];
    try {
      for (let i = 1; i <= file.numPages; i++) {
        msg(`Reading ${f.name} · ${i}/${file.numPages}`);
        let p = await file.getPage(i);
        let txt = (await p.getTextContent()).items.map((t) => t.str).join(" ");
        if (!txt.trim() && nativeMode) {
          msg("OCR • page " + i + " of " + file.numPages);
          const base = p.getViewport({ scale: 1 }),
            viewport = p.getViewport({
              scale: Math.min(2.5, 3200 / Math.max(base.width, base.height)),
            }),
            canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          await p.render({ canvasContext: canvas.getContext("2d"), viewport })
            .promise;
          try {
            txt = await local(
              "ocr",
              await new Promise((resolve) => canvas.toBlob(resolve)),
            );
          } catch (e) {
            throw Error("OCR failed on page " + i + ". " + e.message);
          }
        }
        parts.push(txt);
        p.cleanup();
      }
    } finally {
      await file.destroy();
    }
    return parts.join("\n\n");
  }
  if (/\.docx$/i.test(f.name)) {
    let xml = fflate.unzipSync(new Uint8Array(await f.arrayBuffer()), {
      filter: (x) =>
        x.name === "word/document.xml" && x.originalSize < 25000000,
    })["word/document.xml"];
    if (!xml) throw Error("Missing or oversized DOCX body.");
    let tree = new DOMParser().parseFromString(
      new TextDecoder().decode(xml),
      "application/xml",
    );
    return Array.from(tree.getElementsByTagNameNS("*", "p"), (p) =>
      Array.from(p.getElementsByTagNameNS("*", "t"), (t) => t.textContent).join(
        "",
      ),
    ).join("\n");
  }
  if (!/\.(txt|md|csv|tsv|bib|ris|vtt|srt)$/i.test(f.name))
    throw Error("Unsupported extension.");
  return f.text();
}
async function loadFiles(list) {
  let errors = [],
    before = docs.length;
  for (let f of Array.from(list)) {
    try {
      msg("Reading " + f.name);
      add(f.name, await extract(f));
    } catch (e) {
      errors.push(f.name + " • " + e.message);
    }
  }
  go(docs.length > before ? (/\.[ct]sv$/i.test(docs[idx].name) ? 2 : 1) : 0);
  msg(errors.join("\n"));
}
$("files").onchange = async (e) => {
  await loadFiles(e.target.files);
  e.target.value = "";
};
window.ondragover = (e) => e.preventDefault();
window.ondrop = (e) => {
  e.preventDefault();
  loadFiles(e.dataTransfer.files);
};
$("active").onchange = (e) => {
  idx = +e.target.value;
  go(page);
};
function sample() {
  add(
    "Workshop scores.csv",
    "Practice hours,Pretest,Posttest\n1,48,54\n2,52,61\n4,57,72\n3,60,70\n6,65,84\n5,62,81\n4,60,77\n2,51,62",
  );
  add(
    "Retrieval practice • illustrative notes",
    `Retrieval practice asks learners to recall material without looking at their notes. In our fictional workshop, eight learners completed a pretest and a posttest. Learners used flashcards to practise retrieval after short reading sessions. Practice time varied from one to six hours. Every learner scored higher on the posttest. Longer practice time may reflect differences in prior knowledge or motivation. Without a control group, we cannot attribute the gains to retrieval practice alone. A follow-up experiment could randomly assign learners to retrieval practice or rereading. Delayed testing would help distinguish immediate performance from long-term retention.`,
  );
  go(1);
}
function go(n) {
  msg("");
  page = n;
  doc = docs[idx];
  $("active").innerHTML = docs.length
    ? docs
        .map(
          (d, i) =>
            `<option value="${i}" ${i === idx ? "selected" : ""}>${esc(d.name)}</option>`,
        )
        .join("")
    : "<option>No documents</option>";
  document
    .querySelectorAll("nav button")
    .forEach((b, i) => b.classList.toggle("on", i === page));
  if (doc && cache !== doc) {
    [lines, keys, ranked] = analyze(doc.text);
    cache = doc;
  }
  view.innerHTML =
    !doc || !n
      ? home()
      : `<small>${esc(doc.name)}</small><h1>${tabs[n]}</h1>` +
        [null, read, data, review, refs, desk, desk, desk, study][n]();
  if (doc && n >= 5 && n <= 7) template();
  if (doc && n === 3) filterLines("");
  if (doc && n === 2 && $("cols")) {
    advanced();
    calculate();
  }
  if (!doc && n)
    msg("Import a file, paste text or try the sample to use " + tabs[n] + ".");
  window.scrollTo(0, 0);
}
function home() {
  return `<section class="hero"><svg viewBox="0 0 300 283" aria-hidden="true"><circle cx="172" cy="110" r="93" fill="#f2b374"/><path d="M20 226Q143 105 313 137V290H0" fill="#94b699"/><path d="M40 250Q112 175 310 183V290H0" fill="#387664"/><g transform="rotate(-12 155 180)"><path d="M34 122H276V249Q215 232 155 253Q99 232 34 249Z" fill="#12463d"/><path d="M42 103Q102 88 155 124Q208 87 268 103V235Q208 218 155 246Q99 218 42 235Z" fill="#fffdf3"/><path d="M155 124Q208 87 268 103V235Q208 218 155 246Z" fill="#f7edd2"/><g stroke="#82a494" fill="none" stroke-width="2">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path transform="translate(0 ${i * 12})" d="M60 126Q99 118 137 139M173 139Q211 118 250 126"/>`).join("")}</g><path fill="#d97148" d="M210 99L230 96V157L220 150L210 161Z"/></g></svg><div><small>Personal research studio</small><h1>Bring your work<br>into focus.</h1><p>Drop papers, datasets or notes here to explore them privately on this device.</p><div class="row"><button class="dark" onclick="pick()">＋ Import files</button><button onclick="$('paste').showModal()">Paste text</button></div><p style="font-size:12px;margin-bottom:0">PDF · DOCX · TXT · MD · CSV · TSV · RIS · BIB · SRT · VTT</p></div></section>
<div class="row" style="margin-top:18px"><button class="dark" onclick="catalog()">Browse all 39 tools ↗</button><button onclick="media()">OCR, audio & SPSS</button></div><h2>My library <small>${docs.length} files</small></h2><div class="row"><button onclick="$('restore').click()">Open project</button><button onclick="sample()">Try sample project ↗</button></div>
${docs.map((d, i) => `<article class="row"><button class="grow" onclick="idx=${i};go(${/\.[ct]sv$/i.test(d.name) ? 2 : 1})">${esc(d.name)}</button><small>${esc(d.decision)}</small><button onclick="if(confirm('Remove from session?')){docs.splice(${i},1);idx=0;go(0)}">Remove</button></article>`).join("")}
<h2>Explore tools</h2><div class="grid">${["Find passages and key terms", "Explore numeric relationships", "Screen sources and tag quotes", "Inspect citations and export", "Design a study or survey", "Outline and revise a paper", "Build lessons and assessments", "Practise recall and plan reviews"].map((s, i) => `<button class="tile" onclick="go(${i + 1})"><b>↗</b><small>0${i + 1}</small><h3>${tabs[i + 1]}</h3><p>${s}</p></button>`).join("")}</div>`;
}

function summary() {
  return ranked
    .slice(0, 5)
    .sort((a, b) => a - b)
    .map((i) => `[${i + 1}] ${lines[i]}`)
    .join("\n\n");
}
function read() {
  return `<div class="row"><input class="grow" id="q" placeholder="Find evidence across all files…" onkeydown="if(event.key==='Enter')search()"><button class="dark" onclick="search()">Search library</button></div><div id="hits"></div><div class="grid"><article style="grid-column:span 1"><small>Key passages · verbatim</small><pre dir="auto">${esc(summary() || doc.text.slice(0, 900))}</pre><button onclick="download('Extract.txt',doc.name+'\\n'+summary())">Export passages</button></article><article><small>Frequent terms</small><p>${doc.text.trim().split(/\s+/).length} words · ${lines.length} segments</p>${keys
    .slice(0, 9)
    .map(
      ([w, n], i) =>
        `<button class="chip" onclick="$('q').value=keys[${i}][0];search()">${esc(w)} · ${n}</button><div class="bar" style="width:${(100 * n) / keys[0][1]}%"></div>`,
    )
    .join("")}</article></div>
<h2>Notebook</h2><textarea placeholder="Record findings, limitations and next steps…" oninput="doc.notes=this.value">${esc(doc.notes)}</textarea><details><summary>Full extracted text</summary><pre dir="auto">${esc(doc.text)}</pre></details><button onclick="download('Notes.txt',doc.name+'\\n'+summary()+'\\n\\n'+doc.notes)">Export notes</button> <button onclick="print()">Print / PDF</button>`;
}
function search() {
  let q = $("q").value.trim();
  $("hits").innerHTML = q
    ? docs
        .map((d, j) => {
          let [a, , r] = analyze(d.text, q);
          return r.length
            ? `<article><button onclick="idx=${j};go(1)">${esc(d.name)}</button>${r
                .slice(0, 4)
                .map((i) => `<blockquote>[${i + 1}] ${esc(a[i])}</blockquote>`)
                .join("")}</article>`
            : "";
        })
        .join("") || "<p>No matching terms. Try another keyword.</p>"
    : "";
}
function parse(s) {
  let delim = s.split("\n")[0].includes("\t") ? "\t" : ",",
    rows = [],
    row = [],
    field = "",
    quoted = false;
  for (let i = 0; i < s.length; i++) {
    let c = s[i];
    if (c === '"') {
      if (quoted && s[i + 1] === '"') {
        field += c;
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (c === delim || c === "\n")) {
      row.push(field.trim());
      field = "";
      if (c === "\n") {
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else field += c;
  }
  row.push(field.trim());
  if (row.some(Boolean)) rows.push(row);
  return quoted ? [] : rows;
}
let table;
function data() {
  table = parse(doc.text);
  if (!table.length || table[0].length < 2 || table.length < 3)
    return '<p>Select a CSV or TSV file with column headers and at least two data rows.</p><button onclick="sample();idx--;go(2)">Load sample data</button>';
  return `<p>Select numeric columns in file order. The first two checked columns become X and Y. Only complete rows are included.</p><select id="mode" onchange="calculate()"><option value="1">Descriptive statistics &amp; regression</option><option value="2">Correlation pairs</option><option value="3">Regression sensitivity</option><option value="4">Market-adjusted event study</option></select><p id="hint"></p><article id="cols">${table[0].map((h, i) => `<label><input type="checkbox" value="${i}" onchange="calculate()" ${i < 2 ? "checked" : ""}> ${esc(h)}</label>`).join("")}</article><article><pre id="stats"></pre><div id="plot"></div><button onclick="download('Statistics.txt',doc.name+'\\n'+$('stats').textContent)">Export results</button></article><p>Use the paired test only for matched measurements and α only for items measuring the same construct. Fuzzy-set metrics require calibrated memberships. No significance or causal conclusion is implied.</p><details><summary>Preview · first 10 rows</summary><pre>${esc(
    table
      .slice(0, 11)
      .map((r) => r.join("   "))
      .join("\n"),
  )}</pre></details>`;
}
function calculate() {
  let ids = Array.from(
      document.querySelectorAll("#cols input:checked"),
      (x) => +x.value,
    ),
    out = $("stats");
  $("plot").innerHTML = "";
  if (ids.length < 2 || ids.length > 50) {
    out.textContent = "Select 2 to 50 columns.";
    return;
  }
  let mode = +$("mode").value;
  $("hint").textContent = [
    "",
    "",
    "All selected column pairs use the same complete rows.",
    "Select at least three columns. Each additional column enters a separate regression as a single control.",
    "First selected column = benchmark returns. Others = asset returns in the same units. Order rows by event time and supply only the event window. The table shows up to 200 complete periods.",
    "Conditions first, outcome last. 1 = present, 0 = absent. Case count uses membership above 0.5. PRI measures proportional reduction in inconsistency.",
    "Two independent groups in separate columns. Complete rows only.",
    "Each column is an independent group. Complete rows only.",
    "First column predictor X, second column binary outcome Y.",
    "Paired measurements in two columns. Enter equivalence margin in original units.",
    "Select two ordinal or numeric columns.",
    "Select predictor X, mediator M, outcome Y, in order.",
    "Select predictor X, moderator W, outcome Y, in order.",
    "Choose two consecutive blocks of standardized reflective indicators in A then B order. Reverse-code items before import.",
  ][mode];
  $("marginBox").hidden = mode !== 9;
  $("cutBox").hidden = mode !== 13;
  if (mode === 3 && ids.length < 3) {
    out.textContent = "Choose one or more controls.";
    return;
  }
  let rows = table
    .slice(1)
    .filter((r) => r.length === table[0].length)
    .map((r) => ids.map((i) => (r[i] === "" ? NaN : Number(r[i]))))
    .filter((r) => r.every(Number.isFinite));
  out.textContent =
    ids.map((id, i) => `${i + 1}   ${table[0][id]}`).join("\n") +
    `\nRows excluded  ${table.length - 1 - rows.length}\n` +
    engine(rows.map((r) => r.join("\t")).join("\n"), mode);
  if (rows.length < 2) return;
  if (mode === 5) out.textContent += reducePatterns(rows);
  if (mode === 2) network(rows);
  if (mode >= 6)
    out.textContent =
      out.textContent.split("Complete rows")[0] +
      "Complete rows " +
      rows.length +
      "\n" +
      extraStats(rows, mode);
  if (mode !== 1) return;
  let scale = (i) => {
      let a = Infinity,
        b = -Infinity;
      for (let r of rows) {
        a = Math.min(a, r[i]);
        b = Math.max(b, r[i]);
      }
      return (v) => (a === b ? 0.5 : (v - a) / (b - a));
    },
    sx = scale(0),
    sy = scale(1);
  $("plot").innerHTML =
    `<small>Y against X · first 2000 complete rows</small><svg viewBox="0 0 550 210" style="width:100%;max-width:640px;display:block"><path d="M30 10V180H535" stroke="#9aa" fill="none"/><text x="5" y="25">Y</text><text x="515" y="205">X</text>${rows
      .slice(0, 2000)
      .map(
        ([x, y]) =>
          `<circle cx="${42 + 480 * sx(x)}" cy="${170 - 150 * sy(y)}" r="5" fill="#197565" opacity=".7"><title>${x}, ${y}</title></circle>`,
      )
      .join("")}</svg>`;
}
function review() {
  return `<p>${["Pending", "Include", "Exclude"].map((t) => t + " " + docs.filter((d) => d.decision === t).length).join(" · ")}</p><div class="row">${["Pending", "Include", "Exclude"].map((t) => `<button class="${doc.decision === t ? "on" : ""}" onclick="doc.decision='${t}';go(3)">${t}</button>`).join("")}<button onclick="exportReview()">Export all decisions</button></div>
<h2>Code a passage</h2><input placeholder="Filter text" oninput="filterLines(this.value)"><select id="pass" style="width:100%;margin:12px 0" onchange="preview()"></select><blockquote id="quote"></blockquote><input id="tag" placeholder="Theme or code"><button class="dark" onclick="if($('pass').value&&$('tag').value.trim()){doc.codes.push({tag:$('tag').value,i:+$('pass').value});go(3)}">Add code</button>
${doc.codes.map((c, j) => `<article><button onclick="doc.codes.splice(${j},1);go(3)">Remove</button> ${esc(c.tag)} · [${c.i + 1}]<blockquote>${esc(lines[c.i])}</blockquote></article>`).join("")}`;
}
function filterLines(q) {
  $("pass").innerHTML = lines
    .map((s, i) =>
      s.toLowerCase().includes(q.toLowerCase())
        ? `<option value="${i}">[${i + 1}] ${esc(s.slice(0, 100))}</option>`
        : "",
    )
    .filter(Boolean)
    .slice(0, 500)
    .join("");
  preview();
}
function preview() {
  $("quote").textContent = lines[$("pass").value] || "No matches";
}
function exportReview() {
  download(
    "Decisions.json",
    JSON.stringify(
      docs.map((d) => {
        let a = analyze(d.text)[0];
        return {
          name: d.name,
          decision: d.decision,
          notes: d.notes,
          codes: d.codes.map((c) => ({ ...c, quote: a[c.i] })),
        };
      }),
      null,
      2,
    ),
  );
}
function dois(s) {
  return (s.match(/10\.\d{4,9}\/[-._;()/:a-zA-Z0-9]+/gi) || []).map((x) =>
    x.replace(/[.;)]+$/, "").toLowerCase(),
  );
}
function refs() {
  let a = docs.flatMap((d) => dois(d.text)),
    unique = [...new Set(a)];
  return `<p>${unique.length} distinct DOI candidates across the library · ${a.length - unique.length} repeated mentions. Pattern matches only. Check punctuation and verify sources independently.</p><article><pre>${esc(unique.join("\n") || "No DOI candidates found.")}</pre><button onclick="download('DOIs.txt',[...new Set(docs.flatMap(d=>dois(d.text)))].join('\\n'))">Export list</button></article>
<h2>Citation builder</h2><article>${["Title", "Author", "Year", "Journal", "DOI"].map((k, i) => `<label>${k}<br><input style="width:100%" id="ref${i}" value="${esc(i === 0 ? doc.name : i === 4 ? dois(doc.text)[0] || "" : "")}"></label>`).join("")}<button onclick="citation(true)">BibTeX</button> <button onclick="citation(false)">RIS</button></article>`;
}
function citation(b) {
  let [t, a, y, j, d] = [0, 1, 2, 3, 4].map((i) =>
    $("ref" + i).value.replace(/[{}\\]/g, ""),
  );
  download(
    b ? "Citation.bib" : "Citation.ris",
    b
      ? `@article{folio${idx},\n title={${t}},\n author={${a}},\n year={${y}},\n journal={${j}},\n doi={${d}}\n}`
      : `TY  - JOUR\nTI  - ${t}\nAU  - ${a}\nPY  - ${y}\nJO  - ${j}\nDO  - ${d}\nER  - \n`,
  );
}

function patterns() {
  let [x = "the predictor", y = "the outcome", z = "context"] = keys.map(
      (k) => k[0],
    ),
    topics = keys.slice(0, 6).map((k) => k[0]),
    s = summary(),
    title = doc.name;
  return {
    5: {
      "Conceptual model": `Candidate terms from ${title}\n${x} → ${y}\nPossible moderator: ${z}\n\nQuestion: How does ${x} relate to ${y} in [population]?\nNull hypothesis: No association between these variables.\nAlternative: [direction and theoretical rationale]\nConfounders:\nOperational definitions:\nEvidence against the model:\n\nSource passages\n${s}`,
      Methods: `Research question:\nDesign and justification:\nSetting and recruitment:\nInclusion and exclusion rules:\nSample size rationale:\nMeasures and scale sources:\nProcedure:\nMissing data strategy:\nPrimary outcome and analysis:\nEthics, consent and storage:\n\nSource material\n${s}`,
      Questionnaire: `Exploratory prompts • review and pilot before use\nExplain purpose, privacy and withdrawal rights here.\n\n${topics.map((t, i) => `${i + 1}. How would you describe your experience with ${t}?\nResponse:\n`).join("\n")}\nWhat have we missed?`,
      "Literature matrix": docs
        .map(
          (d) =>
            `${d.name} • ${d.decision}\nQuestion:\nMethod:\nFindings:\nLimitations:\nNotes: ${d.notes}\n`,
        )
        .join("\n"),
    },
    6: {
      "Essay outline": `${title}\nCentral claim:\nWhy it matters:\n\n${ranked
        .slice(0, 4)
        .map(
          (i, j) =>
            `Argument ${j + 1}\nEvidence [${i + 1}] ${lines[i]}\nInterpretation:\nCounterargument:\n`,
        )
        .join("\n")}\nConclusion:\nReferences:`,
      "Editorial check": `Segments over 35 words (first 20)\n${
        lines
          .map((l, i) => (l.split(/\s+/).length > 35 ? `[${i + 1}] ${l}` : ""))
          .filter(Boolean)
          .slice(0, 20)
          .join("\n") || "None"
      }\n\nRepeated segments: ${lines.length - new Set(lines).size}\nCheck claims against original sources and resolve citation gaps.`,
      "Cover letter": `Dear Editor,\n\nPlease consider our manuscript “${title}” for [journal].\n\nResearch question:\nPrincipal finding:\nContribution to this journal:\nEthics and disclosures:\nCorresponding author:\n\nSincerely,\n[Name]`,
      "Reviewer response": `Manuscript: ${title}\n\nReviewer comment:\nResponse with evidence:\nChange made:\nPage and line:\n\nRemaining questions:`,
      "Venue comparison": `Manuscript: ${title}\n\n${[1, 2, 3].map((i) => `Venue ${i}\nScope fit:\nRecent relevant papers:\nIndexing evidence and date:\nFees and waivers:\nCall deadline:\nDecision:\n`).join("\n")}`,
    },
    7: {
      "Lesson plan": `${title} • 45 minutes\n\n5 min • Ask learners to define ${x}.\n10 min • Read and annotate these extracts.\n${s}\n\n15 min • In pairs, explain the relationship between ${x} and ${y}.\n10 min • Compare explanations with source evidence.\n5 min • Exit ticket: what is still uncertain?`,
      Syllabus: `${title}\n${topics.map((t, i) => `\nWeek ${i + 1} • ${t}\nOutcome: Explain ${t} using a source example.\nActivity: Discuss limitations.\nAssessment: Short reflection.`).join("\n")}`,
      Slides: `# ${title}\n\n${ranked
        .slice(0, 6)
        .map(
          (i, j) =>
            `---\n# Evidence ${j + 1}\n${lines[i]}\n\nSpeaker notes: Explain passage ${i + 1} in context.`,
        )
        .join("\n\n")}`,
      "Assignment & rubric": `Using ${title}, assess one claim about ${x}. Cite two passages and discuss one limitation.\nDue:\n\nRubric • 12 points\n${["Evidence", "Reasoning", "Clarity"].map((t) => `${t} (0–4)\n4: precise and fully supported\n2: partially developed\n0: absent`).join("\n")}\n\nFeedback\nStrength:\nEvidence from submission:\nNext step:`,
      Discussion: `${title}\n\n${ranked
        .slice(0, 3)
        .map(
          (i) =>
            `“${lines[i]}”\nWhat supports this statement? What would change your mind?\nResponses:\n`,
        )
        .join("\n")}`,
    },
  }[page];
}
function desk() {
  return `${page === 5 ? '<details><summary>Sample size • two independent means</summary><p>Equal groups, two-sided α = 0.05, 80% power. Normal approximation with common known SD. Allow separately for attrition.</p><label>Standardized difference d <input type="number" min="0.01" step=".05" value=".5" oninput="this.nextElementSibling.textContent=this.valueAsNumber>0?Math.ceil(2*(2.801585/this.valueAsNumber)**2)+\x60 per group\x60:\x60Enter a positive d\x60"><b>63 per group</b></label></details>' : ""}<p>Editable starting points based on frequent words and source extracts. Review suggested topics and replace prompts before use.</p><select id="kind" onchange="template()">${Object.keys(
    patterns(),
  )
    .map((k) => `<option>${k}</option>`)
    .join(
      "",
    )}</select><article><textarea id="draft" style="min-height:430px" oninput="doc.drafts[$('kind').value]=this.value"></textarea><div class="row"><button class="dark" onclick="download($('kind').value+'.md',$('draft').value)">Export Markdown</button><button onclick="if(confirm('Reset this draft?')){delete doc.drafts[$('kind').value];template()}">Reset draft</button></div></article>`;
}
function template() {
  let k = $("kind").value;
  $("draft").value = doc.drafts[k] ?? patterns()[k];
}
function cards() {
  let used = new Set(),
    arr = [];
  for (let [w] of keys) {
    let i = ranked.find(
      (i) =>
        !used.has(i) &&
        lines[i].length > 24 &&
        lines[i].toLowerCase().includes(w),
    );
    if (i === undefined) continue;
    used.add(i);
    arr.push([lines[i].replace(new RegExp(w, "giu"), "_____"), w, i]);
    if (arr.length === 10) break;
  }
  return arr;
}
function study() {
  let a = cards();
  return `<p>Complete each passage from memory. Mark it for another review now or in three days. Save your project to keep review dates.</p><div class="row"><button onclick="download('Cards.tsv',cards().map(([q,w])=>q.replaceAll('\\t',' ')+'\\t'+w).join('\\n'))">Export TSV</button><button onclick="download('Quiz.txt',cards().map(([q],i)=>(i+1)+'. '+q).join('\\n\\n')+'\\n\\nAnswer key\\n'+cards().map(c=>c[1]).join(', '))">Export quiz</button></div>${a.map(([q, w, i], j) => `<article><small>Card ${j + 1} · passage ${i + 1} · ${doc.due[i] > Date.now() ? "Review " + new Date(doc.due[i]).toLocaleDateString() : "Due now"}</small><h3>${esc(q)}</h3><input aria-label="Answer ${j + 1}" id="answer${j}"> <button onclick="checkAnswer(${j})">Check</button><p id="result${j}"></p><button onclick="doc.due[${i}]=0;go(8)">Again</button> <button onclick="doc.due[${i}]=Date.now()+259200000;go(8)">In 3 days</button></article>`).join("") || "<p>Add more prose to generate cards.</p>"}<h2>Revision schedule</h2><textarea oninput="doc.drafts.schedule=this.value">${esc(
    doc.drafts.schedule ??
      keys
        .slice(0, 7)
        .map(
          ([k], i) =>
            new Date(Date.now() + 86400000 * i).toLocaleDateString() +
            " • Recall and review " +
            k,
        )
        .join("\n"),
  )}</textarea>`;
}
function checkAnswer(j) {
  let w = cards()[j][1];
  $("result" + j).textContent =
    $("answer" + j)
      .value.trim()
      .toLowerCase() === w
      ? "Correct"
      : "Source term: " + w;
}
window.onbeforeunload = (e) => {
  if (docs.length) {
    e.preventDefault();
    e.returnValue = true;
  }
};
WebAssembly.instantiate(bytes("RUST_BYTES"))
  .then((r) => {
    wasm = r.instance.exports;
    go(0);
  })
  .catch((e) =>
    msg("Open this file in a current desktop browser. " + e.message),
  );
