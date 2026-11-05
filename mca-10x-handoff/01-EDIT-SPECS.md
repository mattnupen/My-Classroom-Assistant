# Edit Specs — targeted changes to existing files

Each spec: what to change, why, and how you'll know it's right. Make surgical edits; preserve surrounding content and voice. Where exact code is given, treat it as the required shape, not necessarily verbatim text — adapt names only if the live file genuinely differs from what's described.

---

## §1 — File moves into `my-classroom.example/`

| From | To | Notes |
|---|---|---|
| `brain/your-classroom-ai.md` | `my-classroom.example/your-classroom-ai.md` | Move as-is (it's already the blank template with bracket placeholders and Option A/B framing). |
| `brain/class-story.md` | `my-classroom.example/class-story.md` | Keep only the file's own instructions/header rules; strip any real entries so the template starts empty. |

Leave in `brain/` (engine, shipped): `persona-packs.md`, `teaching-principles.md`, `research-foundations.md`, `evidence-engine.md`, `evidence-packs/` (shipped packs), `safety-rules.md`, `weekly-rhythm.md`, plus the new `challenge-deck/`.

**Check:** no file under `brain/` is one the teacher personalizes; `grep -rn "brain/your-classroom-ai\|brain/class-story" .` returns only historical mentions you've updated to the new paths.

## §2 — `_nav.js`: engine list + teacher list

Goal: `_nav.js` becomes fully engine-owned (replaceable on update); teacher-built apps live in `my-classroom/my-apps.js`.

1. Keep `DEFAULT_APPS` exactly as the shipped-tools list. Keep `CLASSAI_DEMO` untouched.
2. Where the sidebar builds its app list, change it to concatenate defensively:
   ```js
   var TEACHER_APPS = (window.MY_APPS && Array.isArray(window.MY_APPS)) ? window.MY_APPS : [];
   var ALL_APPS = DEFAULT_APPS.concat(TEACHER_APPS);
   ```
3. If teacher apps exist, render them under a small sidebar divider labeled **"Your apps"**.

**Check:** with no `my-classroom/` folder, the sidebar renders shipped tools with zero errors; with a populated `my-apps.js`, teacher apps appear after the divider.

## §3 — Tool pages: load `my-apps.js`

In every shipped tool page that includes `_nav.js`, add **before** the `_nav.js` script tag:
```html
<script src="../my-classroom/my-apps.js"></script>
```
A missing file fails silently under `file://` (that's fine — §2's defensive check covers it). Relative `<script src>` loads are permitted under `file://`; only `fetch()` is blocked — same reasoning already documented in `CLAUDE.md`.

**Check:** `grep -l "_nav.js" local-tools/*.html` and `grep -l "my-apps.js" local-tools/*.html` return the same list.

## §4 — Dashboard data moves out of the dashboard

In `ClassAI-dashboard.html`:
1. Add `<script src="../my-classroom/dashboard-data.js"></script>` in `<head>` (or before the dashboard script runs).
2. Change the loader: use `window.DASHBOARD_DATA` if present; otherwise fall back to the existing inline block. **Keep the inline `id="dashboard-data"` block as the fresh-install default** (welcome-state cards) and keep `id="dashboard-demo-data"` exactly as is — the demo button behavior must not change.
3. Migration (not this edit) ports a live teacher's card content into `my-classroom/dashboard-data.js`.
4. Update the corresponding rule in `CLAUDE.md`'s "Files Claude Edits" — already handled in the replacement `CLAUDE.md`; just confirm the schema described there (cards with `id`, `title`, `body`, `progress`, `tone`) matches the live inline block, and correct the template in `my-classroom.example/dashboard-data.js` if the real schema has fields this review didn't see.

**Check:** fresh clone → dashboard shows default welcome cards; with `dashboard-data.js` present → its cards win; demo button unchanged in both cases.

## §5 — `.gitignore`

Add, with a short comment:
```
# The teacher's classroom — never shipped, never overwritten by updates
my-classroom/
```

## §6 — `brain/safety-rules.md`: the mode gate

Add a section near the top (after any preamble, before topic-specific rules), in the file's existing voice:

> **The data-mode gate.** Before touching anything that could contain student information, check `my-classroom/data-policy.md`. In **Locked-Room mode** (the default), never open, request, or accept student-identifying data — rosters, gradebook exports, named work — anywhere, in any form; route the teacher to the offline tools. In **District-approved direct mode**, you may open exports the teacher places in `my-classroom/inbox/`, and nothing else — and even then, everything you *write* stays aggregate-only. No mode ever permits student names in `class-story.md`, `dashboard.md`, dashboard cards, slides, or anything projected or published. If `data-policy.md` is missing, behave as Locked-Room and offer to set it up.

Do not weaken any existing rule while adding this (mandated reporter, never naming students publicly, etc. all stand in both modes).

**Check:** the file reads coherently top to bottom; every absolute "never sees student data" phrasing in it is either kept (if mode-independent) or scoped to Locked-Room.

## §7 — Permissions collateral: Mode B inserts

Files: `setup/permissions/admin-pitch.md`, `privacy-explainer.md`, `privacy-one-pager.html`, `parent-letter.md`.

1. Keep Mode A as the presented default throughout — the pitch leads with the Locked-Room architecture, unchanged.
2. Add a clearly bounded section to `admin-pitch.md` and `privacy-explainer.md` (draft to adapt into Matt's voice):

> **An optional second mode, for districts that want it.** Some districts, having reviewed Anthropic's education data terms, approve teachers to let Claude work with gradebook exports directly — it removes the export-summarize-paste step. This project supports that as an explicit, opt-in switch: the teacher records the district's approval (who, when) in a one-page data-mode record, the AI's rules change only in the one documented way, and everything the AI *stores or displays* remains aggregate-only in both modes. The default is, and remains, the Locked-Room mode described above. The record template: `setup/permissions/data-mode-record.md`.

3. `privacy-one-pager.html`: add one line under the diagram — *"Two modes: by default, the box never opens (Locked-Room). Districts may approve a documented direct mode; even then, nothing the AI keeps or shows contains a student's name."* Also add the fifth-rule line from §15.
4. `parent-letter.md`: add a bracketed optional paragraph the teacher includes only in Mode B, stating plainly that the district has approved direct processing under its data agreement and what that means.

**Check:** a Mode A teacher can hand out every document unmodified with no mention of Mode B beyond "an optional mode exists"; a Mode B teacher has honest language ready.

## §8 — Bug fixes

1. **`brain/weekly-rhythm.md`** — every `for-class/[today's date]/` reference becomes `my-classroom/for-class/[today's date]/`. (The folder now exists via the example template.)
2. **`setup/getting-started.md`** — replace the `[Cowork's site]` placeholder with a real link: https://claude.com/download (install), and https://support.claude.com for troubleshooting. While there: note that Claude for Teachers gives verified US K-12 educators free access — one sentence, with a link to https://www.anthropic.com/learn/claude-for-teachers — verify that URL resolves before committing; if not, link the announcement instead.
3. **`docs/teacher-app-builder.md`** — "The seven offline apps" → count the live sidebar and state the real number, or sidestep with "the included offline apps."
4. **Naming** — pick one public name for `class-pulse.html`. Recommendation: call it **Class Pulse** everywhere (README, sidebar label, docs), with "your AI export" as a descriptive phrase, not a title. Do not rename the file itself in this pass.

## §9 — Skill reference files

In `skills/teacher-app-builder/references/` (after Phase 4 step 1 brings them in):
1. **`scaffold-base.html`** — fold in the house style from `content-templates/app-ui-guidelines.md`: the shared `.app-hero` header (app name as `<h1>`, one-line description as `<h2>`), the app palette, IIFE-wrapped script. Add a `{{BACK_LINK}}` slot rendering a plain "← Back to Class Tools" link (relative path from `my-classroom/apps/<slug>/` to `local-tools/ClassAI-dashboard.html` is `../../../local-tools/ClassAI-dashboard.html` — verify by counting, and note in a comment). Generated apps do **not** include `_nav.js`.
2. **`manifest-rebuild.md`** → rename `my-apps-upsert.md`; rewrite for the `MY_APPS` array in `my-classroom/my-apps.js`: Read → edit the JS array literal → Write, no shell, preserve every other entry and any comments; postcondition = read back and confirm the new `id` present. Entry shape: `{ id, label, file, description }` with `file` relative to `local-tools/` (i.e., `../my-classroom/apps/<slug>/app.html`).
3. **`conversation-flow.md`** — update any path or manifest mentions to match; add one question to the resolved spec: none needed for data mode (the skill always builds Locked-Room tools; state that in the flow's preamble).
4. After edits, confirm `app-ui-guidelines.md` still exists as the standard for *shipped* tools; add a line at its top: "The app-builder scaffold implements this standard — generated apps inherit it automatically."

## §10 — `setup/getting-started.md`: two tracks

Restructure to this outline, porting every existing section's body (edit for flow, don't rewrite):

1. **Intro** (new, short): two tracks — *Try it today* (~30 min, fictional data only) and *Launch with students* (governance; days, on the district's clock). You can and should finish Track 1 before starting Track 2.
2. **Track 1 — Try it today:** ①Install Cowork (fixed link) → ②Open this folder, say "set up my classroom" — the AI interviews you, asks the data-mode question (default: Locked-Room), and ends by making something real → ③Dry run with the fictional class (existing §7 body) → ④Meet the Challenge Deck (new short pointer to `brain/challenge-deck/`).
3. **Track 2 — Launch with students:** existing "fit check" → admin permission → family notification → crisis card → student involvement plan → launch (existing bodies, existing order within the track). Frame it as a checklist **the AI project-manages** — add one line: "Ask your AI to run the launch checklist; it will draft the admin pitch and parent letter with your details and track what's done in `my-classroom/`."
4. Keep the honest fit-check content, but move the Chromebook point up and split it accurately: the offline tools run in any browser on any device including Chromebooks; it's Cowork (the AI side) that needs a Mac or Windows machine — and note Cowork's web/mobile access may change this; suggest checking https://support.claude.com.

**Check:** a teacher can go from download to a produced artifact without reading Track 2; nothing from the original file is lost.

## §11 — `TUTORIAL.md`

Retitle to **"Demo Script: Presenting My Classroom Assistant"** and add a two-line preface: this is the walkthrough for *showing* the project (PD sessions, colleagues, admin); to set it up for your own classroom, see the README's one-sentence install. Update any paths changed by this work order. No other rewrite.

## §12 — The four remaining challenge cards

Create in `brain/challenge-deck/`, one per shipped evidence pack: `improving-attendance.md`, `class-participation.md`, `calmer-transitions.md`, `reading-comprehension.md`. Follow the exemplar (`reducing-missing-work.md`) structure *exactly* — same sections, same lengths, same tone. Derive "the weekly play pattern" and "done at the finale" from each pack's own moves; propose a measurable weekly metric that `class-pulse.html` or a simple tally can produce (attendance % present; participation tally counts; transition minutes lost; for reading comprehension, use the pack's own assessment cadence and say plainly if the metric needs teacher judgment rather than an export). Where a pack lacks what a card needs, note the gap at the bottom of the card as a TODO for Matt rather than inventing research.

## §13 — `class-pulse.html`: the download button

Add alongside the existing copy-paste output: **"Download this pulse"** producing a Markdown file named `pulse-YYYY-MM-DD.md` via the existing `<a download>` pattern (Locked-Room invariant: no filesystem writes, download only). File contents: the same name-free aggregate summary, plus a tiny header (date, class label *as typed by the teacher* — warn in the UI not to use a student name, period only). Under the button, one instruction line: "Drop this into `my-classroom/pulses/` — Monday, your AI reads the newest one automatically." Keep copy-paste as the fallback path. Confirm the generated content contains no per-student rows in any code path before shipping.

## §14 — `brain/weekly-rhythm.md`: the Monday ritual rewrite

Rewrite the weekly section around the file-drop: Friday (or week's end) → run Class Pulse → download → drop into `my-classroom/pulses/`. Monday → open Cowork, say **"run Monday"** → the AI reads the newest pulse, compares to the trend and the season target, updates `my-classroom/dashboard.md`, proposes 2–3 moves *each tagged with the evidence-pack card it draws from*, and generates the approved materials into `my-classroom/for-class/[date]/`. Keep the daily voice-first rhythm untouched. Keep the paste path as a one-line fallback.

## §15 — The fifth rule, stated where the four live

Wherever the four Locked-Room invariants are listed for humans (`privacy-one-pager.html`, `app-ui-guidelines.md`, README if it lists them), add the fifth: **"If it touches a name, it opens in your browser. If it's aggregate-only, it can live in Cowork."** `CLAUDE.md` (replacement) already carries the agent-facing version.
