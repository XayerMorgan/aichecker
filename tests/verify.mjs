#!/usr/bin/env node
/**
 * AI Tell Checker — Headless Verification & Benchmark Suite
 * Runs the real <script> from index.html inside a lightweight deterministic DOM shim.
 * Zero external dependencies. Exit code 0 = all assertions pass.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { spawnSync } from "node:child_process";
import { performance } from "node:perf_hooks";

const ROOT = process.cwd();
const htmlPath = path.join(ROOT, "index.html");
const html = fs.readFileSync(htmlPath, "utf8");

// Extract inline <script>
const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
if (scriptMatches.length === 0) {
  console.error("FAIL: No <script> block found in index.html");
  process.exit(1);
}
const scriptCode = scriptMatches.map(m => m[1]).join("\n");

// Lightweight deterministic DOM shim
function makeEl(id = "") {
  const classes = new Set();
  const attrs = new Map();
  const listeners = new Map();
  const el = {
    id,
    tagName: "DIV",
    value: "",
    textContent: "",
    _innerHTML: "",
    get innerHTML() { return this._innerHTML; },
    set innerHTML(v) { this._innerHTML = String(v); },
    style: {},
    children: [],
    dataset: {},
    title: "",
    type: "",
    get className() { return [...classes].join(" "); },
    set className(v) { classes.clear(); String(v).split(/\s+/).filter(Boolean).forEach(c => classes.add(c)); },
    selectionStart: 0,
    selectionEnd: 0,
    setSelectionRange(s, e) { this.selectionStart = s; this.selectionEnd = e; },
    classList: {
      add: (...c) => c.forEach(x => classes.add(x)),
      remove: (...c) => c.forEach(x => classes.delete(x)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (classes.has(c)) { classes.delete(c); return false; }
          classes.add(c); return true;
        }
        if (force) classes.add(c); else classes.delete(c);
        return !!force;
      },
      contains: (c) => classes.has(c)
    },
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: (k) => attrs.get(k) ?? null,
    addEventListener: (ev, fn) => {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    dispatchEvent: (ev) => {
      const fns = listeners.get(ev.type || ev) || [];
      fns.forEach(fn => fn(typeof ev === "string" ? { type: ev, target: el, preventDefault() {} } : ev));
    },
    click() { this.dispatchEvent("click"); },
    focus() {},
    select() {},
    scrollIntoView() {},
    appendChild(child) { this.children.push(child); return child; },
    removeChild(child) { this.children = this.children.filter(c => c !== child); return child; },
    querySelector: () => makeEl("qs"),
    querySelectorAll: () => []
  };
  return el;
}

const elements = new Map();
function getEl(id) {
  if (!elements.has(id)) elements.set(id, makeEl(id));
  return elements.get(id);
}

// Pre-seed default values matching index.html
getEl("genreSelect").value = "web";
getEl("shieldGenre").value = "fiction";
getEl("shieldDensity").value = "compact";
getEl("lmEndpointInput").value = "http://localhost:1234/v1";
getEl("lmModelSelect").value = "local-model";

const docListeners = new Map();
const documentShim = {
  getElementById: (id) => getEl(id),
  createElement: (tag) => { const e = makeEl(tag); e.tagName = tag.toUpperCase(); return e; },
  querySelector: () => makeEl("qs"),
  querySelectorAll: () => [],
  body: makeEl("body"),
  addEventListener: (ev, fn) => {
    if (!docListeners.has(ev)) docListeners.set(ev, []);
    docListeners.get(ev).push(fn);
  },
  execCommand: () => true
};

const localStorageMap = new Map();
let fetchCallCount = 0;
let mockFetchImpl = async () => { throw new Error("offline"); };
const sandbox = {
  console,
  Math,
  Date,
  RegExp,
  Array,
  Object,
  String,
  Number,
  Boolean,
  Set,
  Map,
  JSON,
  Error,
  URL,
  URLSearchParams,
  AbortController,
  performance,
  fetch: (...args) => { fetchCallCount++; return mockFetchImpl(...args); },
  document: documentShim,
  window: {
    matchMedia: () => ({ matches: false }),
    localStorage: {
      getItem: (k) => localStorageMap.has(k) ? localStorageMap.get(k) : null,
      setItem: (k, v) => localStorageMap.set(k, String(v)),
      removeItem: (k) => localStorageMap.delete(k)
    }
  },
  navigator: { clipboard: null },
  setTimeout: (fn) => { return 0; },
  clearTimeout: () => {},
  requestAnimationFrame: (fn) => { fn(performance.now() + 500); return 0; },
  cancelAnimationFrame: () => {},
  DOMParser: class { parseFromString() { return { querySelectorAll: () => [], body: { textContent: "" } }; } }
};
sandbox.localStorage = sandbox.window.localStorage;
sandbox.globalThis = sandbox;

const ctx = vm.createContext(sandbox);
const tBoot0 = performance.now();
vm.runInContext(scriptCode, ctx, { filename: "index.html" });
// Expose top-level const/let helpers into sandbox via wrapper
const api = vm.runInContext(`({
  LEXICON_VERSION: typeof LEXICON_VERSION !== "undefined" ? LEXICON_VERSION : null,
  LAST_UPDATED: typeof LAST_UPDATED !== "undefined" ? LAST_UPDATED : null,
  RULES: typeof RULES !== "undefined" ? RULES : [],
  analyze,
  countWords,
  buildAnnotatedHtml,
  buildShieldPrompt,
  openShieldModal,
  focusSpan,
  cleanSafeArtifacts,
  performUndo,
  resetBaseline,
  pinCurrentBaseline,
  loadTextFromFileContent,
  buildMarkdownReport,
  buildHtmlReport,
  getSpanSuggestions,
  applySpanFix,
  editSpanInEditor,
  isLocalEndpoint,
  buildWordDiffHtml,
  checkLmStudioConnection,
  runLmStudioRewrite,
  applyLmStudioRewrite,
  runBatchAudit,
  inspectBatchItem,
  buildBatchCsv,
  buildBatchJson,
  toggleLiveScan,
  setLiveScanEnabled,
  scheduleLiveScan,
  toggleRuleMute,
  setCustomPhrases,
  exportStyleProfileJson,
  importStyleProfileJson,
  resetStyleProfile,
  buildBookmarkletCode,
  applyUrlHashPayload,
  setEditorTab,
  getParagraphHeatmap: () => typeof lastParagraphHeatmap !== "undefined" ? lastParagraphHeatmap : [],
  getRenderedSpans: () => typeof renderedSpans !== "undefined" ? renderedSpans : [],
  getLastJson: () => typeof lastJsonSchema !== "undefined" ? lastJsonSchema : "",
  getLastFindings: () => typeof lastFindings !== "undefined" ? lastFindings : [],
  samples: {
    grok: typeof SAMPLE_GROK_POST !== "undefined" ? SAMPLE_GROK_POST : "",
    taco: typeof SAMPLE_GEMINI_TACO !== "undefined" ? SAMPLE_GEMINI_TACO : "",
    stealth: typeof SAMPLE_GEMINI_STEALTH !== "undefined" ? SAMPLE_GEMINI_STEALTH : "",
    ai2026: typeof SAMPLE_2026_AI !== "undefined" ? SAMPLE_2026_AI : "",
    ai2024: typeof SAMPLE_2024_ARTIFACT !== "undefined" ? SAMPLE_2024_ARTIFACT : "",
    human1776: typeof SAMPLE_HUMAN_1776 !== "undefined" ? SAMPLE_HUMAN_1776 : ""
  }
})`, ctx);
const bootMs = performance.now() - tBoot0;

let passed = 0;
let failed = 0;
function assert(cond, msg) {
  if (cond) {
    passed++;
  } else {
    failed++;
    console.error("  FAIL:", msg);
  }
}

console.log(`=== AI Tell Checker Verification Suite (v${api.LEXICON_VERSION}) ===`);
console.log(`Boot & parse time: ${bootMs.toFixed(2)} ms | Rules loaded: ${api.RULES.length} | index.html size: ${(html.length / 1024).toFixed(1)} KB`);

function runScan(text, genre = "web") {
  getEl("input").value = text;
  getEl("genreSelect").value = genre;
  const t0 = performance.now();
  api.analyze();
  const ms = performance.now() - t0;
  const jsonStr = api.getLastJson();
  const parsed = jsonStr ? JSON.parse(jsonStr) : null;
  return { ms, parsed, annotated: getEl("annotatedView").innerHTML };
}

// 1. Calibration sample checks
const sampleExpectations = [
  { name: "Grok Social Post (2026)", text: api.samples.grok, genre: "social", min: 75, max: 100, eraSub: "Grok" },
  { name: "Gemini Taco Story (2026 AI)", text: api.samples.taco, genre: "narrative", min: 80, max: 100, eraSub: "2026+" },
  { name: "Gemini Stealth Essay (2026)", text: api.samples.stealth, genre: "web", min: 75, max: 100, eraSub: "2026+" },
  { name: "2026 AI Essay", text: api.samples.ai2026, genre: "web", min: 85, max: 100, eraSub: "2026+" },
  { name: "2024 GPT-4 + Chat Residue", text: api.samples.ai2024, genre: "web", min: 90, max: 100, eraSub: "2023" },
  { name: "1776 Human Control", text: api.samples.human1776, genre: "oratory", min: 0, max: 15, eraSub: "Human" }
];

console.log("\n[1] Calibration Samples:");
for (const s of sampleExpectations) {
  const res = runScan(s.text, s.genre);
  const sc = res.parsed?.score ?? -1;
  const era = res.parsed?.likely_era ?? "";
  console.log(`  - ${s.name}: score=${sc}/100, words=${res.parsed?.word_count}, era="${era}", time=${res.ms.toFixed(2)}ms`);
  assert(sc >= s.min && sc <= s.max, `${s.name} score ${sc} outside [${s.min}, ${s.max}]`);
  assert(era.includes(s.eraSub), `${s.name} era "${era}" missing "${s.eraSub}"`);
}

// 2. Hostile Inputs
console.log("\n[2] Hostile Input Torture Tests:");

// Empty input
getEl("input").value = "   \n\t  ";
api.analyze();
assert(getEl("results").style.display === "none", "Empty input hides results");
assert(getEl("inputErrorBox").classList.contains("show"), "Empty input shows alert box");

// Short text (<150 words)
const shortRes = runScan("This matters because it is not simply a tool; it serves as a cornerstone.", "web");
assert(shortRes.parsed.word_count < 150, "Short text word count < 150");
assert(shortRes.parsed.likely_era.includes("<150w"), `Short text should withhold era, got "${shortRes.parsed.likely_era}"`);
assert(getEl("caveatBox").classList.contains("show"), "Short text shows caveat warning");

// XSS / HTML injection resilience
const xssText = `Certainly! Here is <script>alert("xss")</script> and <img src=x onerror=alert(1)> in [Company Name]. This matters because it is not simply <b>bold</b>.`;
const xssRes = runScan(xssText, "web");
assert(!xssRes.annotated.includes("<script>"), "XSS <script> escaped in annotatedView");
assert(!xssRes.annotated.includes("<img "), "XSS <img> escaped in annotatedView");
assert(xssRes.parsed.score >= 90, "Tier 1 artifact still triggers 90+ floor on hostile HTML");

// Unicode stress (U+202F + ZWSP + emojis)
const uniText = "Hello\u202Fworld\u200B test — one — two — three 🚀✨ " + "word ".repeat(160);
const uniRes = runScan(uniText, "web");
assert(uniRes.annotated.includes("[U+202F]"), "U+202F highlighted visibly");
assert(uniRes.annotated.includes("[ZWSP]"), "ZWSP highlighted visibly");

// Huge 10,000-word payload performance
const hugeText = (api.samples.taco + "\n\n").repeat(29); // ~10,300 words
const hugeRes = runScan(hugeText, "narrative");
console.log(`  - 10k-word stress test: words=${hugeRes.parsed.word_count}, score=${hugeRes.parsed.score}, time=${hugeRes.ms.toFixed(2)}ms`);
assert(hugeRes.parsed.word_count >= 10000, "Huge payload >= 10,000 words");
assert(hugeRes.ms < 1500, `Huge payload took ${hugeRes.ms.toFixed(1)}ms (budget <1500ms)`);

// Prompt Shield modes
api.openShieldModal("wrap");
const wrapOut = getEl("shieldOutput").value;
assert(wrapOut.includes("ANTI-TELL"), "Shield wrap mode generates directive");
api.openShieldModal("system");
const sysOut = getEl("shieldOutput").value;
assert(sysOut.includes("<writing_style_protocol"), "Shield system mode generates protocol");
api.openShieldModal("rewrite");
const rwOut = getEl("shieldOutput").value;
assert(rwOut.includes("Rewrite the passage below"), "Shield rewrite mode generates surgical rewrite");

// 3. Metadata, Version Sync, Span Jump & A11y checks
console.log("\n[3] Static Integrity, Version Sync, Span Jump & A11y:");
const ver = api.LEXICON_VERSION;
const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/);
const titleStr = titleMatch ? titleMatch[1] : "";
const hasReducedMotion = html.includes("prefers-reduced-motion");
assert(titleStr.includes("v" + ver), `<title> "${titleStr}" must match v${ver}`);
assert(html.includes(`id="versionTag">v${ver}`), `#versionTag must display v${ver}`);
assert(html.includes(`tells.yaml v${ver}`), `Help/footer must reference tells.yaml v${ver}`);
assert(!html.includes("tells.yaml v3.1.0"), "No stale tells.yaml v3.1.0 references");
assert(!html.includes("Spec v3.3"), "No stale Spec v3.3 references");
assert(hasReducedMotion, "prefers-reduced-motion media query present");
assert(html.includes('<button type=\\"button\\" class=\\"cat-head\\"'), "Category headers are keyboard-focusable <button> elements");

// Span jump test on Gemini Taco Story
runScan(api.samples.taco, "narrative");
const spans = api.getRenderedSpans();
assert(spans.length >= 10, `Expected >=10 rendered spans on Taco Story, got ${spans.length}`);
api.focusSpan(0);
assert(getEl("spanCounterLabel").textContent === `1 / ${spans.length}`, `Span inspector counter expected "1 / ${spans.length}", got "${getEl("spanCounterLabel").textContent}"`);
assert(getEl("spanInspectorMeta").innerHTML.includes(spans[0].rule_id), "Span inspector meta displays focused rule_id");

console.log(`  - <title>: "${titleStr}"`);
console.log(`  - prefers-reduced-motion: ${hasReducedMotion} | renderedSpans: ${spans.length}`);

// 4. Pass 2 Vertical Leap: Auto-Clean Safe Artifacts, Revision Delta & Undo Safety
console.log("\n[4] Auto-Clean, Revision Delta & Undo Safety:");
api.resetBaseline();
const beforeTaco = runScan(api.samples.taco, "narrative");
const cleanTaco = api.cleanSafeArtifacts();
const afterTaco = JSON.parse(api.getLastJson());
console.log(`  - Gemini Taco Auto-Clean: cleaned=${cleanTaco.totalCleaned} (${cleanTaco.details.join(", ")}), score ${beforeTaco.parsed.score} -> ${afterTaco.score}`);
assert(cleanTaco.totalCleaned >= 4, `Expected >=4 cleaned items on Taco Story, got ${cleanTaco.totalCleaned}`);
assert(afterTaco.score < beforeTaco.parsed.score, `Expected score drop after Auto-Clean (${beforeTaco.parsed.score} -> ${afterTaco.score})`);
assert(getEl("deltaPill").classList.contains("improved"), "Delta pill shows improved state");
assert(getEl("deltaPill").textContent.includes("Before " + beforeTaco.parsed.score), "Delta pill includes baseline score");

// Undo restores exact original text & score
api.performUndo();
assert(getEl("input").value === api.samples.taco, "Undo after Auto-Clean restores exact original text");
assert(JSON.parse(api.getLastJson()).score === beforeTaco.parsed.score, "Undo restores exact original score");

// Auto-Clean on 2024 GPT-4 Artifact sample
api.resetBaseline();
runScan(api.samples.ai2024, "web");
const clean2024 = api.cleanSafeArtifacts();
const cleaned2024Text = getEl("input").value;
console.log(`  - 2024 Artifact Auto-Clean: cleaned=${clean2024.totalCleaned} (${clean2024.details.join(", ")})`);
assert(!cleaned2024Text.includes("oaicite"), "Auto-Clean stripped oaicite");
assert(!cleaned2024Text.includes("utm_source=chatgpt.com"), "Auto-Clean stripped utm_source=chatgpt.com");
assert(!cleaned2024Text.includes("\u202F"), "Auto-Clean normalized U+202F");
assert(!cleaned2024Text.includes("\u21A9"), "Auto-Clean stripped footnote arrow");

// Clear + Undo safety
getEl("clearBtn").click();
assert(getEl("input").value === "", "Clear empties input");
api.performUndo();
assert(getEl("input").value === cleaned2024Text, "Undo after Clear restores exact draft");

// 5. Pass 3 Lateral Leap: File Import Guardrails & Standalone Report Exports
console.log("\n[5] File Import Guardrails & Audit Report Exports:");
const impEmpty = api.loadTextFromFileContent("", "empty.txt");
assert(!impEmpty.ok && impEmpty.reason === "empty", "Empty file import rejected cleanly");
const impBin = api.loadTextFromFileContent("PNG\u0000binary\u0000data", "image.png");
assert(!impBin.ok && impBin.reason === "binary", "Binary file import rejected cleanly");
const impHuge = api.loadTextFromFileContent("a".repeat(2 * 1024 * 1024 + 10), "huge.txt");
assert(!impHuge.ok && impHuge.reason === "too_large", ">2 MB file import rejected cleanly");

const prevBeforeImport = getEl("input").value;
const impOk = api.loadTextFromFileContent(api.samples.stealth, "stealth.md");
assert(impOk.ok && impOk.words === 419, `Valid .md import loads 419 words (got ${impOk.words})`);
const mdRep = api.buildMarkdownReport();
const htmlRep = api.buildHtmlReport();
assert(mdRep.includes(`# AI Tell Checker Audit Report (v${ver})`), "Markdown report has synced version header");
assert(mdRep.includes("2026+ Gemini 3 / Opus 5.5 / GPT-6"), "Markdown report includes detected style era");
assert(htmlRep.startsWith("<!DOCTYPE html>"), "HTML report is standalone document");
assert(htmlRep.includes(`AI Tell Checker Audit Report (v${ver})`), "HTML report has synced version header");

// XSS check on exported HTML report
runScan(`Certainly! <script>alert(1)</script> This matters because it is not simply a test.`, "web");
const xssHtmlRep = api.buildHtmlReport();
assert(!xssHtmlRep.includes("<script>alert(1)</script>"), "Exported HTML report escapes raw <script> tags");

// Undo after Import restores prior text
api.performUndo();
assert(getEl("input").value === prevBeforeImport, "Undo after File Import restores prior draft");
console.log(`  - Markdown report: ${mdRep.length} chars | Standalone HTML report: ${htmlRep.length} chars`);

// 6. Pass 1 (v3.8.0): Inline Per-Span Micro-Rewrites & Exact Editor Selection Jump
console.log("\n[6] Inline Micro-Rewrites & Edit Selection Jump:");
api.resetBaseline();
const stealthBefore = runScan(api.samples.stealth, "web");
const stealthSpans = api.getRenderedSpans();
const hyphenIdx = stealthSpans.findIndex(s => s.rule_id === "t2.stripped_compound_hyphens");
assert(hyphenIdx !== -1, "Found stripped compound hyphen span in Gemini Stealth Essay");
const hySugs = api.getSpanSuggestions(stealthSpans[hyphenIdx]);
assert(hySugs.length > 0 && hySugs[0].replacement.includes("-"), `Expected hyphen restoration suggestion, got ${JSON.stringify(hySugs)}`);
const hyOrigTerm = stealthSpans[hyphenIdx].term;
const fixedOk = api.applySpanFix(hyphenIdx, hySugs[0].replacement);
assert(fixedOk, "applySpanFix succeeded");
assert(getEl("input").value.includes(hySugs[0].replacement), "Replaced span with hyphenated suggestion");
api.performUndo();
assert(getEl("input").value === api.samples.stealth, "Undo after applySpanFix restores exact original text");

// Test Edit in Editor cursor selection
runScan(api.samples.stealth, "web");
const sp0 = api.getRenderedSpans()[0];
api.editSpanInEditor(0);
assert(getEl("input").selectionStart === sp0.start && getEl("input").selectionEnd === sp0.end, "editSpanInEditor selects exact [start, end] range");

// Test capitalization preservation on AI vocabulary
const capSug = api.getSpanSuggestions({ rule_id: "lex.delve", term: "Delves", tier: 3 });
assert(capSug.length > 0 && capSug[0].replacement === "Examines", `Case preservation failed: got ${JSON.stringify(capSug)}`);
console.log(`  - Fixed "${hyOrigTerm}" -> "${hySugs[0].replacement}" (+ Undo verified) | Case-preserved "Delves" -> "${capSug[0].replacement}"`);

// 7. Pass 2 (v3.9.0): Local LM Studio Rewrite Bridge & Word-Level Diff
console.log("\n[7] Local LM Studio Bridge & Before/After Diff:");
assert(fetchCallCount === 0, `Zero network requests on boot/scan (got ${fetchCallCount})`);
assert(api.isLocalEndpoint("http://localhost:1234/v1"), "Allows localhost:1234");
assert(api.isLocalEndpoint("http://127.0.0.1:1234/v1"), "Allows 127.0.0.1:1234");
assert(!api.isLocalEndpoint("https://api.openai.com/v1"), "Blocks remote cloud endpoints for privacy");

// Diff accuracy & XSS escaping
const diffHtml = api.buildWordDiffHtml("This delves into <script>bad</script>.", "This looks at safe text.");
assert(diffHtml.includes("diff-del") && diffHtml.includes("diff-ins"), "Word diff marks deletions and insertions");
assert(!diffHtml.includes("<script>"), "Word diff escapes raw <script> tags");

// Offline LM Studio graceful error
mockFetchImpl = async () => { throw new Error("ECONNREFUSED"); };
const offRes = await api.checkLmStudioConnection();
assert(!offRes.ok && offRes.reason === "offline", "Offline LM Studio returns clean offline error");
assert(getEl("lmStatusMsg").textContent.includes("CORS"), "Offline guidance mentions LM Studio CORS setting");

// Privacy block on non-local endpoint
getEl("lmEndpointInput").value = "https://evil.example.com/v1";
const privRes = await api.checkLmStudioConnection();
assert(!privRes.ok && privRes.reason === "non_local", "Non-local endpoint blocked before fetch");
getEl("lmEndpointInput").value = "http://localhost:1234/v1";

// Connected LM Studio + full detect -> rewrite -> diff -> apply -> undo loop
mockFetchImpl = async (url) => {
  if(String(url).endsWith("/models")){
    return { ok: true, json: async () => ({ data: [{ id: "qwen2.5-14b-instruct" }] }) };
  }
  return {
    ok: true,
    json: async () => ({
      choices: [{ message: { content: "In 1998, I wrote down the recipe on a stained napkin and tried it twice on the stove. There is a simple reason it worked: we used fresh limes and kept the pan hot." } }]
    })
  };
};
const connRes = await api.checkLmStudioConnection();
assert(connRes.ok && connRes.models[0] === "qwen2.5-14b-instruct", "Loaded local model from localhost:1234/v1/models");

api.resetBaseline();
const beforeLm = runScan(api.samples.ai2026, "web");
const rwRes = await api.runLmStudioRewrite();
assert(rwRes.ok && rwRes.text.includes("stained napkin"), "Local LM Studio rewrite returned clean text");
assert(getEl("lmDiffPreview").innerHTML.includes("diff-ins"), "Diff preview rendered insertions");
const applied = api.applyLmStudioRewrite();
assert(applied, "applyLmStudioRewrite applied rewrite");
const afterLm = JSON.parse(api.getLastJson());
assert(afterLm.score < beforeLm.parsed.score, `Score dropped after local rewrite (${beforeLm.parsed.score} -> ${afterLm.score})`);
api.performUndo();
assert(getEl("input").value === api.samples.ai2026, "Undo after LM Studio rewrite restores exact original draft");
console.log(`  - LM Studio local loop: model="${connRes.models[0]}", score ${beforeLm.parsed.score} -> ${afterLm.score} (+ Undo verified)`);

// 8. Pass 3 (v4.0.0): Batch Multi-File Audit Triage & CSV/JSON Export
console.log("\n[8] Batch Multi-File Audit Triage & CSV/JSON Export:");
const tBatch0 = performance.now();
const batchRes = api.runBatchAudit([
  { name: "1776_human.txt", content: api.samples.human1776 },
  { name: "=FORMULA_ATTACK.md", content: api.samples.ai2024 },
  { name: "taco_story.md", content: api.samples.taco },
  { name: "stealth_essay.txt", content: api.samples.stealth },
  { name: "grok_post.md", content: api.samples.grok },
  { name: "bad_binary.bin", content: "BIN\u0000DATA" },
  { name: "empty.txt", content: "   " }
], "web");
const batchMs = performance.now() - tBatch0;
assert(batchRes.count === 5 && batchRes.skipped === 2, `Batch expected 5 valid + 2 skipped, got ${batchRes.count}/${batchRes.skipped}`);
assert(batchRes.rows[0].score >= batchRes.rows[batchRes.rows.length - 1].score, "Batch results sorted highest-to-lowest score");
assert(batchRes.rows[batchRes.rows.length - 1].name === "1776_human.txt", "1776 Human Control ranked lowest in batch");
assert(batchMs < 150, `Batch audit took ${batchMs.toFixed(1)}ms (budget <150ms)`);

const csvOut = api.buildBatchCsv();
assert(csvOut.includes(`"'=FORMULA_ATTACK.md"`), "CSV neutralizes spreadsheet formula injection (=)");
assert(csvOut.split("\n").length === 6, "CSV has header + 5 rows");

const batchJson = JSON.parse(api.buildBatchJson());
assert(batchJson.app_version === ver && batchJson.file_count === 5, "Batch JSON matches app version & count");

// Inspect batch item loads into editor + Undo restores prior text
const beforeInspect = getEl("input").value;
assert(api.inspectBatchItem(0), "inspectBatchItem(0) succeeds");
assert(getEl("input").value === batchRes.rows[0].content, "inspectBatchItem loads ranked #1 file into editor");
api.performUndo();
assert(getEl("input").value === beforeInspect, "Undo after Batch Inspect restores prior draft");
console.log(`  - Audited 5 valid + 2 skipped files in ${batchMs.toFixed(2)}ms | Top: ${batchRes.rows[0].name} (${batchRes.rows[0].score}/100) | Lowest: ${batchRes.rows[4].name} (${batchRes.rows[4].score}/100)`);

// 9. Pass 1 (v4.1.0): Live Auto-Scan Mode & 25k-char Guardrail
console.log("\n[9] Live Auto-Scan Mode & Performance Guardrail:");
api.setLiveScanEnabled(true, true);
assert(getEl("liveScanBtn").getAttribute("aria-pressed") === "true", "Live Scan toggle sets aria-pressed=true");
assert(getEl("liveScanLabel").textContent === "Live: ON", "Live Scan label shows Live: ON");
// Empty input in live mode does NOT flash red error alert
getEl("input").value = "";
api.analyze({ live: true });
assert(!getEl("inputErrorBox").classList.contains("show"), "Live mode skips error flash on empty input");
// Huge >25k-char input pauses live scan cleanly
getEl("input").value = "word ".repeat(6000); // 30,000 chars
const liveAllowedHuge = api.scheduleLiveScan(false);
assert(!liveAllowedHuge, "Live scan pauses automatically above 25,000 chars");
assert(getEl("charStatsLabel").textContent.includes("Live paused"), "Displays plain-language live paused notice");
api.setLiveScanEnabled(false, true);
assert(getEl("liveScanBtn").getAttribute("aria-pressed") === "false", "Live Scan toggles back OFF cleanly");
console.log("  - Live toggle, empty-input silence, and >25k-char auto-pause verified.");

// 10. Pass 2 (v4.2.0): Custom Style Profile (Rule Muting + Regex-Safe Custom Phrases + JSON Export/Import)
console.log("\n[10] Custom Style Profile (Rule Muting & Custom Banned Phrases):");
api.resetStyleProfile(true);
const sampleWithDelve = "We delve into C++ tooling and circle back every week. " + "plain human text ".repeat(35);
const baseCustomRes = runScan(sampleWithDelve, "web");
assert(baseCustomRes.parsed.findings.some(f => f.rule_id === "lex.delve"), "lex.delve fires before muting");
api.toggleRuleMute("lex.delve", true);
const mutedRes = runScan(sampleWithDelve, "web");
assert(!mutedRes.parsed.findings.some(f => f.rule_id === "lex.delve"), "Muted rule lex.delve no longer fires");

const customCount = api.setCustomPhrases("C++, circle back, (unclosed_paren", true);
assert(customCount === 3, `Expected 3 custom phrases saved, got ${customCount}`);
const customRes = runScan(sampleWithDelve, "web");
const customHits = customRes.parsed.findings.filter(f => f.rule_id === "custom.house_style");
assert(customHits.length === 2, `Expected 2 custom house-style hits (C++ and circle back), got ${customHits.length}`);
assert(getEl("profileBadgeBtn").classList.contains("show"), "Profile badge visible when custom rules active");

// Custom phrases appear in Surgical Rewrite Prompt
api.openShieldModal("rewrite");
assert(getEl("shieldOutput").value.includes("CUSTOM HOUSE-STYLE BANNED PHRASES"), "Surgical Rewrite Prompt includes custom banned phrases");

// Export / Import round-trip + invalid JSON rejection
const exportedProf = api.exportStyleProfileJson();
api.resetStyleProfile(true);
assert(!getEl("profileBadgeBtn").classList.contains("show"), "Reset hides profile badge");
const badImp = api.importStyleProfileJson("{not valid json");
assert(!badImp.ok && badImp.reason === "parse_error", "Invalid profile JSON rejected cleanly");
const goodImp = api.importStyleProfileJson(exportedProf);
assert(goodImp.ok && goodImp.muted === 1 && goodImp.custom === 3, "Profile JSON round-trip restored 1 muted + 3 custom");
api.resetStyleProfile(true);
console.log("  - Rule muting, regex-hostile custom phrases ('C++', '(unclosed_paren'), Prompt Shield sync, and JSON round-trip verified.");

// 11. Pass 3 (v4.3.0): URL-Hash Intake & Browser Bookmarklet Companion
console.log("\n[11] URL-Hash Intake & Browser Bookmarklet Companion:");
const bm = api.buildBookmarkletCode("https://example.local/aichecker/index.html");
assert(bm.startsWith("javascript:(()=>{") && bm.includes("#text="), "Bookmarklet generates valid javascript: URI with #text= hash");

const sampleHash = api.applyUrlHashPayload("#sample=taco");
assert(sampleHash.ok && sampleHash.mode === "sample" && sampleHash.sample === "taco", "#sample=taco deep-link loads Taco Story");
assert(JSON.parse(api.getLastJson()).score >= 85, "#sample=taco auto-scans accurately");

const badSample = api.applyUrlHashPayload("#sample=nonexistent");
assert(!badSample.ok && badSample.reason === "unknown_sample", "Unknown #sample= rejected cleanly");

const prevBeforeHash = getEl("input").value;
const textHash = api.applyUrlHashPayload("#genre=academic&text=" + encodeURIComponent("This matters\u0000 because it delves into meticulous framing."));
assert(textHash.ok && textHash.mode === "text", "#text= hash payload loads and scans");
assert(!getEl("input").value.includes("\u0000"), "Null bytes stripped from #text= hash payload");
assert(getEl("genreSelect").value === "academic", "#genre= parameter applied");
api.performUndo();
assert(getEl("input").value === prevBeforeHash, "Undo after Hash Load restores prior draft");
console.log("  - Bookmarklet generator, #sample= deep-link, #text=&genre= intake (+ null-byte strip & Undo) verified.");

// 12. Pass 1 (v4.4.0): Side-by-Side Split-Screen Live Editor & Highlighted Spans
console.log("\n[12] Side-by-Side Split-Screen View:");
runScan(api.samples.taco, "narrative");
api.setEditorTab("split");
assert(getEl("editorStage").classList.contains("split-mode"), "Split View activates .split-mode grid");
assert(getEl("annotatedView").classList.contains("active"), "Split View keeps annotatedView active");
assert(getEl("input").style.display === "block", "Split View keeps textarea visible alongside spans");
api.focusSpan(0);
assert(getEl("editorStage").classList.contains("split-mode"), "focusSpan preserves split-mode");
api.editSpanInEditor(0);
assert(getEl("editorStage").classList.contains("split-mode"), "editSpanInEditor preserves split-mode");
api.setEditorTab("edit");
assert(!getEl("editorStage").classList.contains("split-mode"), "Switching back to Edit exits split-mode");
console.log("  - Split View toggle, dual visibility, and span-focus/edit preservation verified.");

// 13. Pass 2 (v4.5.0): Paragraph-Level Heatmap Minimap
console.log("\n[13] Paragraph-Level Heatmap Minimap:");
runScan(api.samples.stealth, "web");
const hm = api.getParagraphHeatmap();
assert(hm.length === 5, `Gemini Stealth Essay should have 5 heatmap paragraphs, got ${hm.length}`);
assert(getEl("paraHeatmapWrap").classList.contains("show"), "Heatmap strip visible for multi-paragraph text");
assert(hm.some(p => p.heat === "high" || p.heat === "mod"), "Heatmap flags hot paragraphs on AI essay");
assert(hm.every(p => p.firstSpanIdx >= 0), "Every hot paragraph maps to a jumpable firstSpanIdx");

// Single-paragraph text hides heatmap strip cleanly
runScan("Just one single short paragraph with no breaks.", "web");
assert(!getEl("paraHeatmapWrap").classList.contains("show"), "Heatmap hidden for single-paragraph text");
console.log(`  - 5-paragraph stealth heatmap: [${hm.map(p => `P${p.index}:${p.heat}(${p.aiCount})`).join(", ")}]`);

// 14. Pass 3 (v4.6.0): Zero-Dependency Node CLI Companion (aichecker-cli.mjs)
console.log("\n[14] Node CLI Companion (aichecker-cli.mjs):");
const cliPath = path.join(ROOT, "aichecker-cli.mjs");
const verRun = spawnSync(process.execPath, [cliPath, "--version"], { encoding: "utf8" });
assert(verRun.status === 0 && verRun.stdout.trim() === `aichecker v${ver}`, `CLI --version expected "aichecker v${ver}", got "${verRun.stdout.trim()}"`);

const jsonRun = spawnSync(process.execPath, [cliPath, "README.md", "--json"], { encoding: "utf8" });
assert(jsonRun.status === 0, `CLI README.md --json exited ${jsonRun.status}`);
const cliJson = JSON.parse(jsonRun.stdout);
assert(cliJson.app_version === ver && cliJson.file_count === 1 && cliJson.results[0].words > 100, "CLI --json returns valid schema & word count");

const csvRun = spawnSync(process.execPath, [cliPath, "README.md", "--csv"], { encoding: "utf8" });
assert(csvRun.status === 0 && csvRun.stdout.includes(`"rank","file","score"`), "CLI --csv outputs valid header");

// Stdin piping + CI/CD --threshold exit code 1 (fail) and exit code 0 (pass)
const failGate = spawnSync(process.execPath, [cliPath, "--stdin", "--threshold", "60"], { input: api.samples.ai2026, encoding: "utf8" });
assert(failGate.status === 1, `CLI --threshold 60 on 2026 AI sample should exit 1, got ${failGate.status}`);

const passGate = spawnSync(process.execPath, [cliPath, "--stdin", "--genre", "oratory", "--threshold", "60"], { input: api.samples.human1776, encoding: "utf8" });
assert(passGate.status === 0, `CLI --threshold 60 on 1776 Human Control should exit 0, got ${passGate.status}`);
console.log(`  - CLI --version, --json, --csv, --stdin, and CI/CD --threshold (exit 1 on AI / exit 0 on Human) verified.`);

console.log(`\nSUMMARY: ${passed} passed, ${failed} failed.`);
process.exit(failed > 0 ? 1 : 0);
