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

## Pass History
*(Populated after each pass)*
