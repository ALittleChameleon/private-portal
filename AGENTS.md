# Portal Río Loa: instructions for agents

- Before changing anything, read `docs/README.md` and the documents in `docs/` that apply to the task.
- When a change alters how the code is organized or works, or how it is deployed or run locally, update `docs/` in the same change. `docs/` covers only that: no plans, pending work or decision history.
- Code in English (names, files, comments, CSS tokens, `/api` routes). User-facing text, page URLs and `docs/` in Spanish.
- Colors, type, spacing and radii only as tokens in `src/app/globals.css`. Every input is built on `src/core/components/Field.tsx`.
- Every new table enables RLS. Database changes are new files in `supabase/migrations/`; never edit an applied migration.
- Do not commit, push or open pull requests unless the maintainer asks.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
