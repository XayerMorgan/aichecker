#!/usr/bin/env node
/**
 * AI Tell Checker — Zero-Dependency Node CLI Companion
 * Reuses the exact 6-tier scoring engine directly from index.html (single source of truth).
 *
 * Usage:
 *   node aichecker-cli.mjs <file-or-dir...> [options]
 *   type draft.md | node aichecker-cli.mjs --stdin [options]
 *
 * Options:
 *   --genre <key>       Baseline genre: web|social|narrative|academic|email|oratory (default: web)
 *   --profile <file>    Path to exported Custom Style Profile .json
 *   --threshold <N>     CI/CD exit-1 gate if any file scores >= N (0-100)
 *   --json              Output machine-readable JSON
 *   --csv               Output RFC-4180 formula-safe CSV
 *   --stdin             Read passage text from standard input
 *   --version, -v       Print version and exit
 *   --help, -h          Print help and exit
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(__dirname, "index.html");

function loadEngine() {
  const html = fs.readFileSync(htmlPath, "utf8");
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  if (scriptMatches.length === 0) {
    throw new Error("Could not locate <script> engine in index.html");
  }
  const code = scriptMatches.map(m => m[1]).join("\n");

  const makeEl = () => ({
    value: "", textContent: "", innerHTML: "", style: {}, children: [],
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {}, getAttribute: () => null, addEventListener() {},
    focus() {}, select() {}, click() {}, appendChild() {}, removeChild() {},
    querySelector: () => makeEl(), querySelectorAll: () => []
  });
  const els = new Map();
  const getEl = (id) => { if (!els.has(id)) els.set(id, makeEl()); return els.get(id); };
  getEl("genreSelect").value = "web";

  const sandbox = {
    console, Math, Date, RegExp, Array, Object, String, Number, Boolean,
    Set, Map, JSON, Error, URL, URLSearchParams, AbortController,
    performance: { now: () => Date.now() },
    document: {
      getElementById: getEl,
      createElement: () => makeEl(),
      querySelector: () => makeEl(),
      querySelectorAll: () => [],
      body: makeEl(),
      addEventListener() {},
      execCommand: () => true
    },
    window: { matchMedia: () => ({ matches: false }), localStorage: null },
    navigator: {},
    setTimeout: () => 0,
    clearTimeout() {},
    requestAnimationFrame: () => 0
  };
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);
  vm.runInContext(code, ctx, { filename: "index.html" });
  return vm.runInContext(`({
    APP_VERSION,
    GENRE_BASELINES,
    evaluateTextCore,
    importStyleProfileJson,
    csvCell
  })`, ctx);
}

function collectFiles(targets) {
  const out = [];
  const exts = new Set([".txt", ".md", ".markdown", ".text"]);
  function walk(p) {
    const stat = fs.statSync(p);
    if (stat.isFile()) {
      out.push(p);
    } else if (stat.isDirectory()) {
      for (const entry of fs.readdirSync(p, { withFileTypes: true })) {
        if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
        const full = path.join(p, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.isFile() && exts.has(path.extname(entry.name).toLowerCase())) {
          out.push(full);
        }
      }
    }
  }
  for (const t of targets) {
    if (!fs.existsSync(t)) {
      throw new Error(`Path not found: ${t}`);
    }
    walk(t);
  }
  return out;
}

function printHelp(ver) {
  console.log(`AI Tell Checker CLI v${ver} (100% local, zero dependencies)

Usage:
  node aichecker-cli.mjs <file-or-dir...> [options]
  type draft.md | node aichecker-cli.mjs --stdin [options]

Options:
  --genre <key>       web | social | narrative | academic | email | oratory (default: web)
  --profile <file>    Load exported Custom Style Profile .json
  --threshold <N>     Exit with code 1 if any file scores >= N (for CI/CD gates)
  --json              Output structured JSON
  --csv               Output RFC-4180 formula-safe CSV
  --stdin             Read text from standard input
  --version, -v       Show version
  --help, -h          Show this help`);
}

async function main() {
  const engine = loadEngine();
  const args = process.argv.slice(2);
  let genre = "web";
  let profilePath = null;
  let threshold = null;
  let format = "table";
  let readStdin = false;
  const targets = [];

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--help" || a === "-h") { printHelp(engine.APP_VERSION); process.exit(0); }
    if (a === "--version" || a === "-v") { console.log(`aichecker v${engine.APP_VERSION}`); process.exit(0); }
    if (a === "--json") { format = "json"; continue; }
    if (a === "--csv") { format = "csv"; continue; }
    if (a === "--stdin") { readStdin = true; continue; }
    if (a === "--genre" && args[i + 1]) { genre = args[++i].toLowerCase(); continue; }
    if (a === "--profile" && args[i + 1]) { profilePath = args[++i]; continue; }
    if (a === "--threshold" && args[i + 1]) {
      threshold = Number(args[++i]);
      if (Number.isNaN(threshold) || threshold < 0 || threshold > 100) {
        console.error("Error: --threshold must be a number between 0 and 100.");
        process.exit(2);
      }
      continue;
    }
    if (a.startsWith("-")) {
      console.error(`Error: Unknown option "${a}". Use --help for usage.`);
      process.exit(2);
    }
    targets.push(a);
  }

  if (!engine.GENRE_BASELINES[genre]) {
    console.error(`Error: Unknown genre "${genre}". Valid: ${Object.keys(engine.GENRE_BASELINES).join(", ")}`);
    process.exit(2);
  }

  if (profilePath) {
    const rawProf = fs.readFileSync(profilePath, "utf8");
    const res = engine.importStyleProfileJson(rawProf);
    if (!res.ok) {
      console.error(`Error: Invalid Style Profile JSON at ${profilePath}`);
      process.exit(2);
    }
  }

  const items = [];
  if (readStdin) {
    const chunks = [];
    for await (const chunk of process.stdin) chunks.push(chunk);
    items.push({ name: "<stdin>", content: Buffer.concat(chunks).toString("utf8") });
  } else {
    if (targets.length === 0) {
      printHelp(engine.APP_VERSION);
      process.exit(2);
    }
    const files = collectFiles(targets);
    for (const f of files) {
      const buf = fs.readFileSync(f);
      if (buf.length > 2 * 1024 * 1024 || buf.includes(0)) continue;
      items.push({ name: path.relative(process.cwd(), f) || f, content: buf.toString("utf8") });
    }
  }

  const results = items.map(it => {
    const r = engine.evaluateTextCore(it.content, genre);
    return {
      file: it.name,
      score: r.score,
      band: r.band,
      words: r.words,
      ai_hits: r.aiHits,
      likely_era: r.likelyEra,
      top_signal: r.topSignal
    };
  }).sort((a, b) => b.score - a.score || b.ai_hits - a.ai_hits);

  if (format === "json") {
    console.log(JSON.stringify({
      app_version: engine.APP_VERSION,
      genre,
      threshold,
      file_count: results.length,
      results
    }, null, 2));
  } else if (format === "csv") {
    const header = ["rank", "file", "score", "band", "words", "ai_hits", "likely_era", "top_signal"].map(engine.csvCell).join(",");
    const rows = results.map((r, idx) =>
      [idx + 1, r.file, r.score, r.band, r.words, r.ai_hits, r.likely_era, r.top_signal].map(engine.csvCell).join(",")
    );
    console.log([header, ...rows].join("\n"));
  } else {
    console.log(`AI Tell Checker CLI v${engine.APP_VERSION} (genre=${genre}, files=${results.length})`);
    console.log("-".repeat(88));
    console.log("SCORE  BAND       WORDS  FILE                             ERA");
    console.log("-".repeat(88));
    for (const r of results) {
      const sc = String(r.score).padStart(3) + "/100";
      const bd = r.band.toUpperCase().padEnd(9);
      const wd = String(r.words).padStart(5);
      const fn = (r.file.length > 31 ? "..." + r.file.slice(-28) : r.file).padEnd(32);
      console.log(`${sc} ${bd} ${wd}  ${fn} ${r.likely_era}`);
    }
    console.log("-".repeat(88));
  }

  if (threshold !== null && results.some(r => r.score >= threshold)) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error("Error:", err && err.message ? err.message : err);
  process.exit(2);
});
