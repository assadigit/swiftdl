# AGENTS.md — SwiftDL+

*Created 2026-12-30 by the owner's instruction, as the routing entry point for AI coding
agents. This file routes you to the project's real documentation and adds only the
workflow-kit pointers below. It deliberately does not duplicate the contributing and
programme rules — those stay in `CONTRIBUTING.md` and the programme docs.*

## Read this first

1. **`CONTRIBUTING.md`** — setup, project layout, PR rules, commit conventions
   (Conventional Commits with scopes: `engine`, `cli`, `app`, `ui`, `extension`,
   `release`), the release flow, and the extension publishing steps.
2. **`CHANGELOG.md`** → `[Unreleased]` — what is in flight. Every change updates the
   changelog under **Unreleased** in the same commit.
3. For the + programme: **`docs/swiftdl-plus/NEXT-SESSION.md`** →
   **`docs/swiftdl-plus/BACKLOG.md`** (the live queue — read it first; it is the one
   place every not-yet-shipped item lives) → **`docs/swiftdl-plus/PROGRESS.md`**.
4. For UI-refresh / toolbar work: **`docs/session-prompt.md`** §0 (the first five
   minutes of every session) and **`docs/SESSION-NOTES.md`**.
5. Programme rulebooks inside extracted packs (e.g.
   `docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/06-Agent-Instructions/MASTER-AGENT-RULES.md`)
   govern their own programmes.

## Working conventions (recorded here because no AGENTS.md existed before)

- **Direct-to-main is this repo's convention** (owner commits directly to `main`;
  see `docs/swiftdl-plus/DECISIONS.md` #1). Never force-push or rewrite shared
  history; never claim a push that did not happen.
- The root `*IMPLEMENTATION-PACK*.zip` files stay at root until their programme is
  accepted — do not delete or rename them.
- UI changes require visual (VLM) review before "complete"; a build that compiles
  but has not been visually reviewed is not complete — if the tool is unavailable,
  mark the gate BLOCKED, honestly.
- Releases: bump the version in the three files, `chore(release): x.y.z`, annotated
  tag, `git push --follow-tags`, verify the draft, then publish (verify-first).
- Keep user data and secrets out of logs, screenshots and commits. This is a fork of
  `harshsinghsv/swiftdl`; updates point at this fork's releases only, never the
  original repo's.

## Multi-agent workflow kit (owner-authorized)

Two owner-authorized folders were installed 2026-12-30 — do not remove, relocate, or tidy
them away:

- **`.agent-workflow/`** — the Multi-Agent Git Workflow Kit: `README.md` (start
  there), `QUICK_REFERENCE_FLASHCARD.md`, `prompts/` (seven protocol prompts) and
  `templates/` (session tracker, agent handoff report).
- **`coordination/`** — `trackers/` (one tracker per development programme),
  `reports/` (finalization / handoff / integration / tidy-up reports), `templates/`.
  Note: the + programme's queue stays in `docs/swiftdl-plus/BACKLOG.md` —
  `coordination/` serves only new programmes that have no home.

What every session does with it: after the reading order above, read
`.agent-workflow/README.md`; follow
`.agent-workflow/prompts/PARALLEL_AGENT_PROTOCOL.md` throughout (one agent = one
assignment = one isolated writable workspace = one dedicated branch; separate browser
sessions are NOT separate workspaces; never assume the sandbox persists — re-clone
from the remote and re-verify `git log -1` matches `origin/main` when in doubt);
follow `.agent-workflow/prompts/SESSION_FINALIZATION_PROTOCOL.md` before ending any
session — it wraps the programme close-outs (which stay in force) with the full
pre-close inspection (staged/unstaged/untracked changes, relevant ignored files,
local commits, stashes, worktrees, subagent outputs, deliverables outside the
repository) and requires commit + push + remote verification with full SHAs in the
report. Use `SESSION_CONTINUATION_PROMPT.md` only when concrete unfinished work
remains; `INTEGRATION_PROMPT.md` when combining completed work;
`REPOSITORY_TIDY_UP_PROMPT.md` for maintenance; `PROMPT_LIBRARY_MAINTENANCE.md` to
improve the kit.

**Precedence:** where this file or the kit conflicts with `CONTRIBUTING.md`, the
programme docs, or the pack rulebooks, those win for their scope; the kit governs
coordination and preservation only.
