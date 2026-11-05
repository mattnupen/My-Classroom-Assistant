# Work Order — My Classroom Assistant v2.0 Integration

**Audience:** the Claude agent running in Cowork inside the `MyClassroomAssistant/` project folder.
**Author:** prepared with Matt on 2026-07-27, based on a full review of the repo at that date.
**Scope:** product and documentation only. Marketing materials (video scripts, website copy for promotion) are out of scope — do not create or modify them.

## What this package is

The `mca-10x-handoff/` folder you are reading contains everything needed to ship v2.0:

- **`00-WORK-ORDER.md`** — this file. The plan, the rules, and the acceptance criteria.
- **`01-EDIT-SPECS.md`** — targeted-edit specifications for existing files that were only partially reviewed. You have the live files; make surgical edits that satisfy each spec. Never blind-overwrite these.
- **`new-files/`** — complete replacement and new files, mirroring their destination paths in the repo. These were written against the full text of the originals and can be copied into place (after the diff review described below).

The strategic intent, in one sentence: **make "everything except `my-classroom/` is disposable" true**, so updates become "replace the engine, keep the classroom" — then layer the data-policy switch, the Challenge Deck, the pulse file-drop, and the in-Cowork dashboard on top of that foundation.

## Ground rules

1. **Backup before anything.** Ask Matt to duplicate the entire project folder in Finder/Explorer and confirm before you begin Phase 1. Do not proceed without confirmation.
2. **Matt reviews every phase.** At the end of each phase, stop, summarize what changed (files touched, one line each), and wait for his go-ahead.
3. **Check current state first.** This work order was written against the repo as of 2026-07-27. The repo may have drifted. Before each phase, verify the assumptions it makes (file names, section headings, the inline dashboard JSON block) still hold. Where they don't, adapt and tell Matt what differed.
4. **Preserve Matt's voice.** Where a spec says "draft" (e.g., the four remaining challenge cards, the Mode B permission inserts), write in the same register as the surrounding file — plain, warm, teacher-to-teacher. Read two neighboring files first to calibrate.
5. **Respect the project's own guardrails.** `CLAUDE.md` forbids opening the local tools via Bash — that rule holds during this work too. All browser-behavior checks go on Matt's manual verification list, not yours.
6. **Never delete without a passing doctor check.** Moves are copy-first; originals are removed only in the final cleanup step of a phase, after verification.
7. **Ask when ambiguous.** A wrong guess in `CLAUDE.md` or the skill propagates to every classroom.

## Phase plan

Run in order. Each phase ends with its acceptance criteria met and Matt's sign-off.

### Phase 1 — The `my-classroom/` split + update system
1. Copy `new-files/my-classroom.example/` into the repo root.
2. Move teacher-owned files into the example template per `01-EDIT-SPECS.md` §1: `brain/your-classroom-ai.md` and a blanked `class-story.md` become the template copies; shipped engine files stay put.
3. Apply the `_nav.js`, tool-page, and dashboard-data edits (`01-EDIT-SPECS.md` §2–4).
4. Add `new-files/VERSION`, `new-files/CHANGELOG.md`, `new-files/migrations/2.0-adopt-existing-setup.md`. Add `my-classroom/` to `.gitignore` per §5.
5. Replace `CLAUDE.md` with `new-files/CLAUDE.md` — **diff it against the current file first** and port anything Matt added after 2026-07-27.

**Accept when:** a fresh clone contains no teacher state outside `my-classroom.example/`; `CLAUDE.md` references no path that doesn't exist; the migration file reads as executable prose; `git status` shows `my-classroom/` ignored.

### Phase 2 — Data policy (Mode A / Mode B)
1. `data-policy.md` template is already in the example folder (Phase 1).
2. Apply the `safety-rules.md` mode-gate edit and the permissions-collateral inserts (`01-EDIT-SPECS.md` §6–7).
3. Add `new-files/setup/permissions/data-mode-record.md`.

**Accept when:** every file that previously stated "the AI never sees student data" as an absolute now routes through the data policy; Mode A remains the default everywhere; the one-page record template exists and is linked from `getting-started.md`.

### Phase 3 — Bug fixes
Apply `01-EDIT-SPECS.md` §8: the `for-class/` ghost path, the `[Cowork's site]` placeholder link, the seven-vs-ten app count, and the AI Export / `class-pulse.html` naming alignment.

**Accept when:** `grep -r "for-class/" --include="*.md"` outside `my-classroom` paths returns nothing stale; no bracketed placeholder links remain; app counts match the actual sidebar.

### Phase 4 — Skill rebuild
1. Copy `new-files/skills/teacher-app-builder/SKILL.md` into `skills/teacher-app-builder/`. Unzip the current `teacher-app-builder-skill-upload.zip` and bring its `references/` folder in beside it — this becomes the skill's source of truth in the repo.
2. Apply `01-EDIT-SPECS.md` §9: fold `content-templates/app-ui-guidelines.md` into `references/scaffold-base.html`, update `references/manifest-rebuild.md` → `my-apps-upsert.md`, update the conversation-flow references.
3. Regenerate `teacher-app-builder-skill-upload.zip` from `skills/teacher-app-builder/` and replace the root zip.

**Accept when:** the skill's steps reference only files and paths that exist in v2.0; nothing in the skill or `CLAUDE.md` mentions `manifest.json`; the zip's contents match the `skills/` source exactly.

### Phase 5 — Front door
1. Replace `README.md` with `new-files/README.md` (same diff-first rule as `CLAUDE.md`).
2. Restructure `setup/getting-started.md` into the two-track shape per `01-EDIT-SPECS.md` §10, porting all existing section bodies.
3. Retitle and reframe `TUTORIAL.md` per §11.

**Accept when:** exactly one document says "start here" (the README), it's under 500 words, and every claim in it is true of the current repo.

### Phase 6 — Challenge Deck, dashboard, Monday ritual
1. Copy in `new-files/brain/challenge-deck/` (the README/template and the completed `reducing-missing-work.md` card).
2. Draft the four remaining cards from their evidence packs, following the exemplar's structure exactly (`01-EDIT-SPECS.md` §12).
3. Copy in `new-files/content-templates/season-snapshot.jsx` and `architecture.mermaid`.
4. Apply the `class-pulse.html` download-button spec and the `weekly-rhythm.md` rewrite (§13–14).

**Accept when:** five cards exist and each links to a real evidence pack; `dashboard.md` in the example folder matches what `CLAUDE.md` says the AI maintains; the weekly rhythm describes the pulse file-drop, not the paste.

## Two empirical checks (do these early, in this Cowork session)

The in-Cowork dashboard design assumes rendering behavior that was verified against third-party documentation, not tested in this exact build of Cowork:

1. Create a throwaway `test.md` and `test.jsx` (self-contained, Recharts import only). Confirm both render in the interface on creation.
2. Close and re-open `test.md`. **Does it render again, or show raw text?** If existing files don't re-render on open, note in `CLAUDE.md` that "show my dashboard" means *regenerate* `dashboard.md`, not merely open it. Delete the test files after.

## Matt's manual verification list (browser work — not the agent's)

After Phase 1 and again after Phase 6, Matt double-clicks and confirms:
1. `local-tools/ClassAI-dashboard.html` opens via `file://` with no `my-classroom/` present (fresh-clone simulation) — sidebar shows shipped tools, dashboard shows its built-in default/demo state, no console errors that break the page.
2. Same check *with* a populated `my-classroom/` — teacher apps appear in the sidebar; dashboard cards reflect `dashboard-data.js`.
3. `class-pulse.html` produces a downloaded pulse file with a dated filename and no student names anywhere in it.
4. One generated app (via the rebuilt skill) opens standalone, passes its verification gate, and appears on the dashboard after re-open.

## Final report

When all phases are accepted, produce `INTEGRATION-REPORT.md` at the repo root: files added / changed / moved / deleted, the results of the two empirical checks, anything you adapted because the repo had drifted, and open questions for Matt. Then remind him: commit, tag `v2.0.0`, and pilot the migration with 2–3 real teachers before announcing.
