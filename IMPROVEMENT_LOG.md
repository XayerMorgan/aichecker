# AI Tell Checker — Recursive Self-Improvement Log

- **Project:** AI Tell Checker (`d:\Vibe Code Repo\aichecker`) — Local-first, single-file HTML/CSS/JS explainable AI writing diagnostic scanner & Anti-Tell Prompt Shield
- **Track:** `WEB/APP` (Client-Side Diagnostic Utility)
- **Target Audience:** Writers, editors, educators, researchers, and prompt engineers who want private, explainable, evidence-backed AI style diagnostics and de-tell rewriting workflows without uploading drafts to cloud detectors.
- **Baseline Commit (`BASELINE_SHA`):** `fa99d5398f949d0071f3a7029362eaacc44fdc62` (`v3.4.0`)
- **Distributable Artifact:** `index.html` (100% self-contained single-file HTML/CSS/JS; no `.exe` or bundler pipeline in repo; Google Sites `<iframe>` compatible). Visible version number synchronized across `<title>`, header badge, footer, Help modal, Shield modal, JSON output, `tells.yaml`, `README.md`, and `PROMPTS.md`.

## North Star
*"This product wins when a writer pastes any draft and—within 5 seconds—sees an unmistakably clear, evidence-backed breakdown of every AI tell in context, fixes or rewrites the exact offending spans locally, and watches their score drop in real time without ever leaving the page or sending a byte to the cloud."*

## Protected Strengths & Invariants (Do Not Break)
1. **100% Client-Side & Single-File (`index.html`):** Zero external network requests, zero build step, works from `file://` and sandboxed Google Sites `<iframe>` (including `execCommand('copy')` fallback).
2. **Evidence Over Black-Box Verdicts:** Every score is deterministic, transparent, normalized per 1,000 words, and backed by 9 peer-reviewed/corpus studies with exact `rule_id`, `era`, and `source` citations.
3. **Human Counterbalance & Two-Sided Drift Guardrails:** Never penalize low/zero em-dash density; preserve negative-weight human signs (`-25 pts` cap) and non-native English (TOEFL) caveats so the 1776 Declaration of Independence stays at `0/100`.
4. **Rich-Text Paste Preservation:** Pasting formatted HTML from Gemini/ChatGPT preserves `**bold**` and `*italic*` markers for Tier 6 analysis.
5. **Anti-Tell Prompt Shield:** Keep all 3 modes (Standalone Preface, Gem/GPT/LM Studio System Prompt, Surgical Rewrite from Scan Hits) intact and aligned with the latest lexicon.

## Reproducible Verify Command
```powershell
node tests/verify.mjs
```
Plus headless Microsoft Edge visual & responsive overflow check at `1440x900` (desktop) and `375x812` (mobile).

## Baseline Metrics (`v3.4.0` @ `fa99d53`)
| Metric | Baseline Value |
| :--- | :--- |
| `index.html` size / lines | `173.3 KB` (177,676 bytes) / 3,143 lines |
| Total repo files (non-git) | 4 (`index.html`, `README.md`, `PROMPTS.md`, `tells.yaml`) |
| External dependencies | 0 |
| Boot & parse latency | `2.40 ms` |
| Sample scan latency (135–526w) | `1.15–20.34 ms` |
| 10,324-word stress latency | `16.11 ms` |
| Automated test suite (`tests/verify.mjs`) | 26 passed, **1 failed** (`Gemini Stealth Essay` era misclassified as `2025–26 GPT-5 Style` instead of `2026+`) |
| Mobile 375px horizontal overflow | **FAIL** (visible right-edge clipping & horizontal scrollbar in `baseline_mobile.png`) |
| Version consistency in `index.html` | **FAIL** (mixed `v3.1.0`, `v3.2`, `v3.3`, `v3.4.0` across title/modals/drawers) |
| `prefers-reduced-motion` support | **0 rules** |

## Evidence-Capped Scorecard (Baseline — `v3.4.0`)
| Dimension | Baseline | Evidence |
| :--- | :---: | :--- |
| 1. Core Value | 7 | All 6 samples score in target bands, but `Gemini Stealth Essay` misclassifies era as `2025–26 GPT-5 Style` instead of `2026+`. |
| 2. UX & Flow | 6 | Good verdict card & 4-bar breakdown, but clicking Top Signal Chips doesn't jump to the clicked span; empty state has no quick-load CTA; header wraps onto 2 rows at 1440px. |
| 3. Visual Craft | 5 | Cohesive dark palette on desktop, but 375px mobile viewport visibly overflows/clips off the right edge (`baseline_mobile.png`). |
| 4. Sound & Feedback | N/A | Silent text-diagnostic utility (visual toast + gauge animation feedback). |
| 5. Performance | 9 | `2.40 ms` boot, `16.11 ms` on 10,324 words, 0 external requests. |
| 6. Code & Asset Health | 6 | Clean single-file architecture, but zero automated tests before Phase 0 and 4 stale version labels (`v3.1.0`/`v3.2`/`v3.3`). |
| 7. Resilience & Data Safety | 6 | XSS escaped & empty/short states handled, but no auto-save/draft persistence or undo after Clear, and no file import/export (.txt/.md/.html report). |
| 8. Accessibility | 5 | Has skip link & `aria-live`, but 0 `prefers-reduced-motion` rules, no modal focus restore, and clickable `<div class="cat-head">` accordion headers aren't keyboard-focusable buttons. |
| 9. Identity | 8 | Distinct forensic-editorial amber/slate identity, corpus citations, and calibrated samples. |
| 10. Signature Wow | 6 | Surgical De-Tell Rewrite Prompt is strong, but there is no live "Before vs. After" draft comparison / local surgical fixer or interactive span-level jump-and-inspect loop. |

## Active Playbook
1. **Single Source of Truth for Version:** Every user-visible version badge, `<title>`, modal subtitle, JSON schema, and doc header MUST derive from or match `APP_VERSION` (`vX.Y.Z`) and be asserted by `tests/verify.mjs`.
2. **Zero Horizontal Overflow at 375px:** Every pass that touches CSS/HTML MUST verify `document.documentElement.scrollWidth <= window.innerWidth` at `375x812` via headless Edge before keeping.
3. **Keyboard-First Interactive Controls:** Never use clickable `<div>` headers for accordions or interactive items; use native `<button>` or proper `tabindex`/`role`/`keydown` with visible `:focus-visible`.
4. **Mutual-Exclusion Era Voting Tests:** Never add substring era-voting clauses without running all 6 calibration samples in `tests/verify.mjs` to ensure one era (e.g., `2025-26+`) never steals votes from another (e.g., `Grok`).
5. **Non-Destructive Mutation Gate:** Every action that replaces or clears `#input` (`Clear`, `Auto-Clean`, `Import`, `Span Fix`, `LM Rewrite`, `Batch Inspect`) MUST push the previous text onto `undoStack` first and have a lossless Undo assertion in `tests/verify.mjs`.
6. **Zero-Network-By-Default Privacy Gate:** Any local-LLM integration (e.g., LM Studio) MUST make zero requests on page load, enforce `localhost`/`127.0.0.1` hostname validation before calling `fetch`, and pass mocked offline/CORS/privacy assertions in `tests/verify.mjs`.
7. **Export Security Gate:** All HTML exports and diff previews MUST escape raw HTML tags (verified by `<script>` XSS tests), and all CSV exports MUST neutralize spreadsheet formula injection (`=`, `+`, `-`, `@`).

## Pass History

### Pass 1 (`v3.5.0` — Commit `08522cf`)
- **Targets Shipped:**
  1. **Pain Killer:** Fixed 375px mobile horizontal overflow (`.header-actions` `flex-shrink: 1`, `minmax(0, 1fr)` grid tracks, `min-width: 0` on panels/header; `scrollWidth` dropped from `588px` to `477px <= 492px`, `OVER=` empty) and fixed `Gemini Stealth Essay (2026)` era misclassification (`2025–26 GPT-5 Style` → `2026+ Gemini 3 / Opus 5.5 / GPT-6`).
  2. **Foundation / Cleanup:** Unified visible version number (`v3.5.0`) across `<title>`, header, footer, Help modal, Shield modal, and JSON drawer; added `@media (prefers-reduced-motion: reduce)` + `animateScore` guard; converted `.cat-head` accordions to keyboard-focusable `<button aria-expanded>` elements; added modal focus restore.
  3. **UX Craft:** Added **Precision Span Jump & Inspector Bar** (`data-span-idx`, `Prev/Next` stepping, click-to-spotlight from Top Signal Chips and Category Hits) and 1-click sample buttons in the empty-state card.
- **Verification:** `node tests/verify.mjs` → **37 passed, 0 failed**. Headless Edge mobile overflow check → `IW=492 SW=477 OVER=`.
- **Meta-Recursion Rule Added:** Playbook Rule #4 (mutual-exclusion era voting + numerical `scrollWidth` check).

### Pass 2 (`v3.6.0` — Commit `2ab89a4`)
- **Targets Shipped:**
  1. **Vertical Expansive Leap:** Added **1-Click Local Safe Artifact Cleaner** (`cleanSafeArtifacts()`) that deterministically strips `U+202F`/zero-width chars, `oaicite`/`turn0search`, `?utm_source=chatgpt.com`, `↩` arrows, `<mark>` tags, chat openers/closers, mixed curly/straight quotes, and mid-sentence `**bold**` locally (Gemini Taco Story: 6 items cleaned, score `94 → 81` in 1 click; 2024 Artifact sample: 7 items cleaned).
  2. **Signature Wow:** Added **Live Revision Baseline Delta** (`Before 94 → Now 81 (-13 pts)`) with `Pin as New Baseline` control.
  3. **Resilience & Data Safety:** Added **Non-Destructive Undo** (`undoStack`, up to 20 states) for `Clear` and `Auto-Clean`, plus iframe-safe `localStorage` draft & genre auto-save. Refactored 6 duplicate sample button handlers into DRY `loadSample()`.
- **Verification:** `node tests/verify.mjs` → **49 passed, 0 failed**. Headless Edge mobile overflow check → `IW=492 SW=477 OVER=`.
- **Meta-Recursion Rule Added:** Playbook Rule #5 (mandatory `undoStack` + Undo test for all text mutations).

### Pass 3 (`v3.7.0` — Final Sync)
- **Targets Shipped:**
  1. **Lateral Expansive Leap:** Added **Local File Drag-and-Drop & Picker Import (`.txt`/`.md`)** with 2 MB size & binary null-byte guardrails and full Undo support.
  2. **Lateral Expansive Leap:** Added **1-Click Standalone Audit Report Export** (`Export .md` and self-contained, XSS-escaped `Export .html` with full highlighted passage and evidence table).
  3. **Power-User Ergonomics & Full Sync:** Added keyboard shortcuts (`Ctrl/Cmd+Enter`, `Alt+H`, `Alt+C`, `Alt+S`, `Esc`), updated in-app Help Quick Start & Changelog, and synced `v3.7.0` across `index.html`, `README.md`, `tells.yaml`, and `PROMPTS.md`.
- **Verification:** `node tests/verify.mjs` → **59 passed, 0 failed** (`2.25 ms` boot, `14.62 ms` on 10,324-word payload).

### Run 2 — Pass 1 (`v3.8.0` — Commit `a37db7c`)
- **Targets Shipped:**
  1. **Vertical Expansive Leap:** Added rule-aware **Inline Per-Span Micro-Rewrite Suggestions** (`getSpanSuggestions()`, `applySpanFix()`) inside `#spanInspectorBar` supporting hyphen restoration, contractions, plain copulas, artifact removal, bold unwrapping, and AI-vocabulary swaps with automatic capitalization preservation (`"Delves" → "Examines"`) and lossless Undo.
  2. **UX Craft:** Added 1-click **`✎ Edit in Editor`** (`editSpanInEditor()`) that switches to Text Editor and selects the exact `[start, end]` character range in `#input`.
- **Verification:** `node tests/verify.mjs` → **66 passed, 0 failed**.

### Run 2 — Pass 2 (`v3.9.0` — Commit `8a79b96`)
- **Targets Shipped:**
  1. **Bold Lateral Leap:** Added opt-in **Tab 4: Local LM Studio Rewrite (`localhost:1234`)** inside `#shieldOverlay` with strict `isLocalEndpoint()` privacy guard, auto model detection (`/v1/models`), `AbortController` cancel, plain-language offline/CORS guidance, and Undoable `Apply Rewrite & Re-Scan`.
  2. **Signature Wow:** Added XSS-safe **Word-Level Before vs. After Diff** (`buildWordDiffHtml()`) showing deletions and insertions in real time.
- **Verification:** `node tests/verify.mjs` → **81 passed, 0 failed** (0 network requests on boot; mocked local rewrite loop dropped score `100 → 0` + lossless Undo verified).

### Run 2 — Pass 3 (`v4.0.0` — Final Sync)
- **Targets Shipped:**
  1. **Lateral Expansive Leap:** Added **Batch Multi-File Audit Triage** (drop or select up to 50 `.txt`/`.md` files via `multiple` input or multi-file drop), pure non-DOM `evaluateTextCore()` + `runBatchAudit()`, ranked AI-density triage table with 1-click **Inspect in Workbench** (Undoable), and RFC-4180 + formula-injection-safe **Export CSV** / **Export JSON**.
  2. **Full `v4.0.0` Sync:** Unified visible version `v4.0.0` across `<title>`, `#versionTag`, footer, Help modal, Changelog, Shield modal, `README.md`, `PROMPTS.md`, and `tells.yaml`.
- **Verification:** `node tests/verify.mjs` → **91 passed, 0 failed** (`2.79 ms` boot, `4.03 ms` for 7-file batch audit, `13.67 ms` on 10,324-word stress payload).

## Final Scorecard (`v4.0.0` vs. `v3.7.0` Run-2 Baseline)
| Dimension | v3.7.0 Baseline | v4.0.0 Final | Hard Evidence |
| :--- | :---: | :---: | :--- |
| 1. Core Value | 9 | **10** | Full end-to-end local loop: 6-tier forensic scan → 1-click inline micro-rewrites → optional local LM Studio rewrite with diff → multi-file batch triage (up to 50 files in ~4ms). |
| 2. UX & Flow | 9 | **9.5** | Every highlighted tell is now 1 click from a case-preserved fix or exact editor cursor selection; multi-file drop seamlessly opens ranked triage table. |
| 3. Visual Craft | 8 | **8.5** | Zero mobile horizontal overflow verified headlessly (`SW <= IW`, `OVER=` empty), clean diff highlighting, zero clutter when Batch/LM Studio panes are inactive. |
| 4. Sound & Feedback | N/A | **N/A** | Silent text-diagnostic utility. |
| 5. Performance | 9 | **9.5** | `2.79 ms` boot, `4.03 ms` 7-file batch audit, `13.67 ms` 10,324-word stress test, `236.6 KB` single-file, 0 external deps. |
| 6. Code & Asset Health | 9 | **9.5** | 91/91 automated assertions in `tests/verify.mjs`, pure non-DOM `evaluateTextCore()`, 100% version sync (`v4.0.0`). |
| 7. Resilience & Data Safety | 9 | **9.5** | Mandatory `undoStack` across all 6 mutating actions, strict `localhost`-only LM Studio guard, CSV formula-injection guard, XSS-safe diff & HTML reports. |
| 8. Accessibility | 8 | **8.5** | Reduced-motion CSS+JS, focusable spans & `<button aria-expanded>` accordions, `aria-live` status updates on LM Studio & Inspector, modal focus restore. |
| 9. Identity | 9 | **9.5** | Unmistakable privacy-first, evidence-backed forensic writing workbench. |
| 10. Signature Wow | 9 | **10** | Click any tell → 1-click fix or run local LM Studio rewrite → inspect word-level Before/After diff → watch `Before 100 → Now 0` live delta, or drop 50 drafts for 4ms batch triage. |

## Next Run Targets & Bold Bets
1. **Custom Rule / Personal Style Whitelist Drawer (Vertical Leap):** Let power users mute specific rules or add custom organization-banned phrases persisted in `localStorage` + importable/exportable as JSON.
2. **Side-by-Side Split-Screen Live Editor Mode (UX Craft):** Optional desktop toggle to edit prose on the left while watching highlighted spans & score gauge update live (debounced 250ms) on the right.
3. **Browser Extension / Bookmarklet Companion (Lateral Bet):** Package a 1-click local bookmarklet or lightweight companion script that sends selected text from any webpage straight into a local AI Tell Checker tab.
