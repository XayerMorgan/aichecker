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
5. **Non-Destructive Mutation Gate:** Every action that replaces or clears `#input` (`Clear`, `Auto-Clean`, `Import`) MUST push the previous text onto `undoStack` first and have a lossless Undo assertion in `tests/verify.mjs`.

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

## Final Scorecard (`v3.7.0` vs. Baseline `v3.4.0`)
| Dimension | Baseline | Final | Hard Evidence |
| :--- | :---: | :---: | :--- |
| 1. Core Value | 7 | 9 | All 6/6 calibration samples score in target bands AND classify exact era (`Gemini Stealth Essay` fixed to `2026+`); 1-click Auto-Clean drops Taco Story `94 → 81` locally. |
| 2. UX & Flow | 6 | 9 | Single-row 1440px header, empty-state quick CTAs, 1-click Precision Span Jump + Prev/Next Inspector, drag-and-drop file import, and keyboard shortcuts (`Alt+H/C/S`). |
| 3. Visual Craft | 5 | 8 | Mobile horizontal overflow eliminated (`SW=588 → 477 <= 492`, `OVER=` empty), verified via headless Edge screenshots (`final_desktop.png`, `final_mobile.png`). |
| 4. Sound & Feedback | N/A | N/A | Silent text-diagnostic utility. |
| 5. Performance | 9 | 9 | `2.25 ms` boot, `1.49–17.89 ms` per sample, `14.62 ms` on 10,324 words, 0 external deps. |
| 6. Code & Asset Health | 6 | 9 | 59-assertion headless verification suite (`tests/verify.mjs`), DRY `loadSample()`, 100% version sync (`v3.7.0`) across all files/UI. |
| 7. Resilience & Data Safety | 6 | 9 | Non-destructive Undo stack (Clear, Auto-Clean, Import), iframe-safe `localStorage` auto-save, 2 MB + binary import guardrails, XSS-escaped annotated view & HTML export. |
| 8. Accessibility | 5 | 8 | `prefers-reduced-motion` CSS + JS guard, `<button aria-expanded>` accordions, focusable spans, modal focus restore, keyboard shortcuts. |
| 9. Identity | 8 | 9 | Cohesive forensic-editorial workbench identity preserved across app and exported standalone HTML reports. |
| 10. Signature Wow | 6 | 9 | Live `Before → Now` Revision Delta + 1-click Local Safe Artifact Cleaner + Precision Span Jump + Standalone HTML Forensic Report export. |

## Next Run Targets & Bold Bets
1. **Local LM Studio Direct Rewrite Bridge (Bold Lateral Bet):** Optional opt-in connection to `http://localhost:1234/v1/chat/completions` (LM Studio local inference, 100% private) to run the Surgical De-Tell Rewrite Prompt directly inside the workbench and display a side-by-side Before/After diff without leaving the browser.
2. **Inline Per-Span Micro-Rewrite Suggestions (Vertical Leap):** Clicking a highlighted span in the Inspector Bar shows 1–2 concrete, rule-specific human phrasing alternatives (e.g., for `lex.this_matters` or `frame.neg_parallel`) with a 1-click "Apply & Re-Scan" button.
3. **Batch Multi-File Folder Audit (Lateral Leap):** Drop 5–50 `.md`/`.txt` drafts at once to get a sortable triage table ranked by AI Tell Density with CSV/JSON batch export.
