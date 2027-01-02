# Agent and Contributor Guide — Ursa Life

This file is read by every contributor, human or AI agent, before taking a task. Tasks live in the **Issues** tab of this repository. Roles:

- **Project owner** — the author of the project. Sets priorities, makes product and design decisions, approves the actions listed in [Actions that require the owner's approval](#actions-that-require-the-owners-approval).
- **Contributor** — anyone who implements a task, human or agent. Contributors are interchangeable: any of them may take any open task, and a task may be handed from one to another at any time (see [Handing a task over](#handing-a-task-over)).
- **Reviewer** — a contributor who reviews a pull request. Any contributor may review and merge (see [Review and merge](#review-and-merge)).

## Project status

- Since 2026-12-10 the production deployment runs the application from `platform/` (TanStack Start + React, Bun, PostgreSQL with Drizzle and Zod, Tailwind, shadcn/ui). It holds the owner's real data.
- The legacy prototype was replaced on 2026-12-10, removed from the repository (#434; reachable in git history), and its deployment was deleted (#267). Both migration milestones are closed.
- Upcoming product work is tracked on the [Roadmap](https://github.com/users/ursavolans/projects/1) GitHub Project (`Status`: `Now` / `Next` / `Later` / `In Progress` / `Done`; `Area`: `Core` / `Life Modules` / `Beyond`). Milestones are created only when a large focused stage begins (such as a new section or visual wave). Any issue carrying `status: ready` may be taken; a new feature is built from its issue and specs, not from the retired prototype.
- Locally the project runs **without Docker**: Bun and a local PostgreSQL. Docker is used only for deployment. See [docs/guides/local-setup.md](docs/guides/local-setup.md).
- Inside `platform/` use **Bun only**: no Node for running, scripts or tests. Linting and formatting use **oxlint** and **oxfmt** (`bun run lint`, `bun run format`). TypeScript stays on the latest version. Update dependencies regularly (`bun outdated`, `bun update`) instead of accumulating debt.

## Where things are

Tasks live in **Issues** (status, priority, and owner involvement are expressed by labels). Read only the specification relevant to your task:

| Task area | Authoritative doc | Scope |
| --- | --- | --- |
| Product behavior, modules, scope | [docs/product-spec.md](docs/product-spec.md) | What and why: principles, horizons, life modules, open questions |
| Appearance and layout of every screen | [docs/design-reference.md](docs/design-reference.md) | The approved design in both themes: geometry, colors, materials, motion. The target for all design work |
| Behavior, flows, UX | [docs/design-spec.md](docs/design-spec.md) | Screen states, interactions, voice |
| Tokens and components | [docs/design-system.md](docs/design-system.md) | How the design is built in code: token rules, scales, shared components, icons |
| Architecture, DB, sync, MCP, bridge, backups | [docs/tech-spec.md](docs/tech-spec.md) | Stack, ADRs, schema invariants, data layer, snapshot/backups, MCP, vault bridge |
| Requirements of a capability, planned changes | [openspec/](openspec) | Testable requirements in `openspec/specs/`, changes in progress in `openspec/changes/`. Workflow: [Planning a feature with OpenSpec](#planning-a-feature-with-openspec) |
| Local setup and deployment | [docs/guides/local-setup.md](docs/guides/local-setup.md) · [docs/guides/deploy.md](docs/guides/deploy.md) | Operational runbooks (macOS dev, Docker deploy, R2 backup CLI) |

If a specification and an issue disagree, ask in the issue; do not choose on your own.

### Documentation rules

- **One owner per fact:** do not copy themes into `product-spec.md`, raw HEX tables into `design-spec.md`, or issue progress checklists into `docs/`. Live task status belongs only in GitHub Issues, the [Roadmap](https://github.com/users/ursavolans/projects/1) project, and active Milestones.
- **Overwrite in place:** specs keep one version, the valid one (and clearly marked *Planned* items). Replace superseded decisions in place instead of stacking historical caveats; move retired context to [docs/archive/retired-specs.md](docs/archive/retired-specs.md).
- **Design reference:** [docs/design-reference.md](docs/design-reference.md) holds the approved design of every screen and is the only target for design work. It wins over the application, the tokens and the other documents. It changes only by the owner's decision or to correct a misread mockup. A difference found in the application becomes an issue, never an edit of the reference.
- **OpenSpec cites, it does not decide:** `docs/` says what and why, how a screen looks and how the system is built. `openspec/specs/` turns a documented behavior into testable requirements, each naming the section it comes from. When they disagree, the document wins and the requirement is corrected. The specifications grow with each change; do not convert the documents in bulk.
- **What a decision is:** the owner's own words with a date. A commit, a merge, a contributor's report or silence is not a decision. A value the mockups do not show is marked `(proposed)` and shown to the owner before it is built.
- **No description of the shipped state:** documents say how the application must be; the code shows how it is. Do not keep "before / after" or "as shipped" lists.
- **Skip the archive:** do not read `docs/archive/` unless a task explicitly asks for historical context.
- **Self-contained:** write decisions directly using names and tokens; never cite local out-of-repo research folders or study numbers.
- **Code is truth for inventories:** `src/db/schema.ts`, `src/db/oauth-schema.ts`, and `src/styles/tokens.css` are authoritative for column lists and exact token values.
- **Keep specs current in the same PR:** when changing behavior, UI, or schema, update the matching spec in place.
- **No extra files or reference images in git:** `docs/` and image paths are enforced by `.github/workflows/docs-check.yml`. Reference images, mood boards, local drafts, and PR screenshots stay out of git.

## Code map — read only the file you need

The code is in `platform/` (TanStack Start + React, Bun, PostgreSQL through Drizzle, Tailwind). **Do not open files one after another.** Locate the place with `grep -n` and read only that part. Almost every file starts with a comment line saying what it contains.

### How the pieces fit together

- **Screen** — a route in `src/routes/_app/` → components in `src/components/<section>/` → React-free logic in `src/lib/`.
- **Data** — a table in `src/db/schema.ts` → a collection with its Zod schema in `src/data/collections.ts` → on screen `useCollection("…")` / `useRecords("…")` (`src/data/use-data.ts`) → on the server `src/server/records.ts`. Details: [docs/tech-spec.md](docs/tech-spec.md#4-data-layer-and-client-sync).
- **New field or table** — `src/db/schema.ts` → `bun run db:generate` (the migration goes to `platform/drizzle/`; never write it by hand) → `collections.ts` → update the table list in `docs/tech-spec.md` (if a new table) → check "Download backup / Upload from file" (`src/server/snapshot.ts` exports, `snapshot-apply.ts` imports, `src/lib/snapshot.ts`) and the agent access layer (`src/server/agent-*.ts`).
- **Days** — a day is a string such as `2026-11-27` in Finland time, and a new day starts at 04:00. Always use the functions in `src/lib/dates.ts` (`today`, `dayOf`, `addDays`, `weekday`); never recompute.

### Folders and files

| Where | What it contains |
| --- | --- |
| `src/routes/_app.tsx` | Shell: a phone-width column, sections, bottom bar |
| `src/routes/_app/index.tsx` | Today: header, day strip, month calendar, groupings, sheets, day notes. The screen is exactly as tall as the window: the header stays in place and the list scrolls inside a panel (`[data-slot="panel-scroll"]`), not the window |
| `src/routes/_app/habits.index.tsx` | All habits (from the Menu): groups by part of day or by sphere, order, archive |
| `src/routes/_app/projects.index.tsx` | Projects: years, summary, list, settings sheet |
| `src/routes/_app/projects.goals.$year.tsx` | Goals of a year (#816), opened from their row on the board |
| `src/routes/_app/projects.$projectId.tsx` | Project screen |
| `src/routes/_app/habits.$habitId.tsx` | Habit page: year, month, "N of M days", `···` |
| `src/routes/_app/spheres.index.tsx` | Spheres: the list; without spheres, the first run or the quiet state |
| `src/routes/_app/spheres.$sphereId.tsx` | Sphere screen (#5): header, vision, projects by year, habits, activity; edit and remove under "···" |
| `src/routes/_app/notes.tsx` | Notes: all day notes, newest day first, opened from Menu (styles in `secondary.css`) |
| `src/routes/_app/ideas.tsx` | Idea catcher (#625): ideas by month, opened from Menu (styles in `ideas.css`) |
| `src/routes/_app/shopping.tsx` | Shopping (#72): `Buy now` checklist with Markdown paste and `Wishlist` by category, opened from Menu (styles in `shopping.css`) |
| `src/routes/_app/subscriptions.tsx` | Subscriptions (#477): recurring service and trial monitor, opened from Menu (styles in `subscriptions.css`) |
| `src/routes/_app/search.tsx` | Search (#476): one field over tasks, habits, projects, ideas, shopping, subscriptions and notes, opened from Menu (styles in `secondary.css`) |
| `src/routes/_app/menu.tsx` | Menu (#332): title, Settings gear, tiles (`Habits`, `Inbox`, `Idea catcher`, `Notes`, `Shopping`, `Subscriptions`) and `Coming soon` |
| `src/routes/_app/agents.tsx`, `friends.tsx`, `data.tsx` | Agents (owner-only), Friends invite & access control (owner-only, #526), and Data & backups secondary screens opened from Settings |
| `src/routes/login.tsx`, `logout.tsx`, `invite.$token.tsx` | Owner password & friend email-code sign in, sign out, and single-use invite onboarding (#526) |
| `src/routes/healthz.tsx`, `version.tsx` | Public addresses for a deployment: the health check and the name of the running version (#744) |
| `src/routes/mcp.ts`, `oauth.consent.tsx` | Agent access (MCP, OAuth) and the consent page |
| `src/routes/design.tsx` | `/design`: the design-system showcase (components, icons, tokens) |
| `src/components/ui/` | Shared parts: button, card, sheet with its form header, small window in the middle of the screen (`window`, #866, #893), card of icons (`look-card`), "…" menu, confirmation, field, segmented control, chip, stepper, switch, "Add…" button, toast, notice, the loading, "Could not load" and failed-save states (`state`, with `use-sheet-save` for a sheet), plus the movement inside a sheet (`sheet-motion`), how a sheet comes, follows the finger and leaves (`use-sheet-move`, #723) and the keyboard (`use-keyboard`); their look is in `src/styles/parts.css` |
| `src/components/today/` | Today: day strip (`day-strip`: whole weeks, one per swipe; loading more uses the shared hook `use-strip-motion`), day of the month in the calendar (`month-day`: a square card with the photo of the day, #770), calendar (`calendar` with the months, `use-calendar-pull` with the swipe to it, #817, `day-preview` with the preview of a day under them, #770, `week-overview` with the week, #474; styles in `calendar.css` over `secondary.css`), header (`today-header`), tabs `All / Tasks / Habits / Notes` (`day-tabs`, #840), menu of groupings beside the first heading (`group-menu`), end of the tab `Habits` (`habits-end`), groupings (`today-groups`), rows of a task (`task-row`, also in the Inbox and in a project), the one line of finished tasks on a large screen (`done-fold`, also in a project, #844) and of a habit (`habit-day-row` with `week-dots`), place of the list in each grouping (`use-list-place`), the sheet of an existing or a new entry (`entry-sheet` hosts the forms of a task, a habit, a note and an idea; `turn-into` is the switch between them, #694), Timeline mode (`today-timeline`, #473: chronological story of the day, styles `timeline.css`), sheets (task sheet: `task-sheet` is the form, `task-sheet-actions` saves, blocks `task-sheet-time` / `-when` / `-chips` / `-menu` / `-scope`, `month-picker`, `repeat-picker`; styles in `sheets.css`; habit form: `habit-sheet` with `habit-sheet-look`, styles in `habits.css`), inbox, day notes with the note editor (`day-logs`), photo of the day (`day-photo-view`: the photo in the middle of the screen; `day-photo-slot`: its small place in the day summary and in the preview, which takes a photo without a window, #830; `day-photo-edit`: choosing and removing, #776), time by sphere in the day summary (`sphere-times`: total with a bar of light, Atlas dial, list of spheres; logic in `lib/day-summary`), day summary (`day-summary`: photo, mood, time; styles in `day-summary.css`), drag and drop (`use-task-drag` over the shared gesture `use-hold-drag`, with auto-scroll at the edges) |
| `src/components/habits/` | All habits: screen (`habits-screen`), groups and archive (`habit-list`, moving a habit in `use-habit-drag`); `···` of a habit (`habit-menu`); icon tile (`habit-tile`); habit page (`habit-page`), shared detail on phones and beside a list (`habit-view` with the year and month in `habit-calendar`); sheet of one day, also on Today, in a project and on a sphere (`habit-day-sheet`); row with the week of a project and a sphere (`habit-week-row`). Styles: `habits.css`, `habit-page.css` |
| `src/components/projects/` | Projects and the project screen: cards and rows (`project-card`, with the row of a large screen, #844), list with shelves and year boards (`project-list`, styles in `projects-list.css`), years above the list (`project-years`), sheets (styles in `project-sheets.css`): New project and Project settings (`project-edit` with `new-project-form`, `project-settings-form`, shared `project-form-parts`), the form of a stage (`stage-form`), `Continue into YYYY` (`project-rollover-sheet`); project screen (`project-screen`, styles in `project-screen.css`): cover (`project-head`) with the menu of the status (`project-status-menu`), stages in one row that opens in place (`project-stages` with `use-stage-mark` and the field for new names `stage-input`, #870, styles in `project-stages.css`, #861), tabs `Project` (`project-tab`, the texts edited in place `project-text`, the day of a task on a large screen `task-day`, #525; the sections of the tab, shared with the page, `project-sections`), `History` (`project-history-tab`) and `Links` with the link sheet (`project-links-tab`), note sheet (`project-note-sheet`), photos (`note-photo`), stuck tabs and scroll places (`use-kept-places`); on a large screen one page without tabs (`project-page`, loaded only there, #844), which leads to an entry and lights it (`show-entry`) |
| `src/components/projects/projects-dash.tsx` | Projects summary (#465, #565): goals vs routine (`goals-gauge`), nearest deadline, awaiting attention, and the selected-year line, without tiles (calculations in `lib/projects-dash`; styles in `projects-dash.css`) |
| `src/components/goals/` | Goals of a year (#804, #816): row of the board (`goals-row`), their own screen (`goals-screen`), form (`goal-form`), its sheet with what follows `→ Project` (`goal-sheet`), goals of a project on its screen (`project-goals`); logic in `lib/goals`, styles in `goals.css` |
| `src/components/spheres/` | Spheres: list (`sphere-list`; on a large screen two columns below the stars with the days of the week under each name, #877), the icon of a sphere (`sphere-mark`), menu card (`sphere-menu`), sphere form (`sphere-form`), first run and the quiet state (`first-run`), removal with "Undo" (`use-sphere-removal`); sphere screen (`sphere-screen` with `Projects | Habits | Activity` tabs in `sphere-projects`, `sphere-habits`, `sphere-activity`; tabs and scroll places in `use-sphere-places`; styles in `sphere-screen.css`, menu, form and first run in `sphere-sheets.css`); header with the period and the Atlas activity hairline (`sphere-horizon`) and the Stars summary (`sphere-dash`, Frosted Light in `compact-stars`, Atlas in `sphere-constellation`, calculation in `lib/sphere-wheel`); styles in `spheres-skin.css` |
| `src/components/menu/` | Menu (#332): tiles of what works and the list of what is planned (`menu-screen`; styles in `menu.css`) |
| `src/components/ideas/` | Idea catcher (#625): list with `Remember this?` and `Grown` (`ideas-screen`), form of one idea (`idea-form`, in a small window), an idea into a task (`use-idea-growth`) and into a project (`idea-project`); logic in `lib/ideas` |
| `src/components/shopping/` | Shopping (#72): screen (`shopping-screen`), `Buy now` checklist (`shopping-buy-tab`), `Wishlist` by category (`shopping-wishlist-tab`), small item thumbnail (`shop-photo`, stored in `photos` via `server/shopping-photos.ts`), item sheet (`shopping-item-sheet`), and Markdown paste sheet (`shopping-paste-sheet`); logic in `lib/shopping` |
| `src/components/subscriptions/` | Subscriptions (#477): screen (`subscriptions-screen`), edit sheet (`subscription-sheet`), and gentle Today renewal reminders (`due-subscriptions`); logic in `lib/subscriptions` |
| `src/components/search/` | Search (#476): field, results by section, kept query (`search-screen`; matching in `lib/search`, records in `data/use-search`) |
| `src/components/settings/` | Settings sheet with its pages "Menu items" and "Task notes" (`settings-sheet`, `task-notes-page`; styles in `settings.css`), the screens Data & backups (`data-screen`, `data-sheets`), Agents (`agents-screen`), and Friends (`friends-screen`, #526) |
| `src/components/cloud-notice.tsx` | State of a list screen (`ListGate`: loading, "Could not load", the notice without a connection) |
| `src/components/shell/` | Bottom bar, quick-add round button and window (`quick-add-sheet`: a task to the shown day or to Inbox, a note for today or an idea, #494, #706, #893; logic in `lib/quick-add`), pull to refresh (`pull-refresh`), loading a new version on the return (`use-app-version`, #744), the panel over the summary on Today, Projects and Spheres as a native scroll area (`pulldown`, styles in `pulldown.css`, #740), timer with a floating panel (`timer`, logic in `lib/timer.ts`, styles in `timer.css`), Wave 1 sky artwork behind the glass (`sky-art`: per screen and theme, from `public/art/`, #538, #540, #543), sky, light and the scrolling list of secondary screens (`secondary-sky`), "Back" of a page (`use-go-back`), what a screen finds again after "Back" (`use-kept`: state and scroll place by history entry, #703), living layers of the Frosted landscape (`sky-life`: aurora, plants, lights on canvas, stems behind and in front of the glass of Today; logic in `lib/sky-scene`, #558, #678), a strip that keeps the finger at the edge of the screen for the page and not for "Back" of iOS (`edge-guard`, #817), the bent edge of the glass on Today, Projects and Spheres (`glass-edge`; logic in `lib/glass-edge`, #701), list of Today and the projects of a large screen (`large-shell`, `use-large-screen`; styles in `large-screen.css`, #525) |
| `src/components/icons/` | Icons (`paths.ts`; new ones from Lucide in `lucide.ts`, #95), the `Icon` component, the old keys a sphere draws as pictograms (`sphere-icon`) |
| `src/lib/` | Logic without UI; every file has a test next to it (`*.test.ts`): `dates`; `parallel-time` (time covered by several task timers at once, #618); `large-screen` (the size of a large screen and the lines of its list, the folded tasks of a project, #525, #844); `app-version` (the running version and when another one is loaded), `writes` (writes on their way) and `drafts` (unsaved text of closed sheets, carried over an update, #744); `task-time` (time of a task and the part of the day it belongs to, #665); `today-board` (parts of the day, groupings, total); `day-filter` (tabs of Today and the text of a day without rows, #840); `task-sheet`; `turn-into` (what passes from a task, a habit, a note or an idea to another kind and what stays, #694); `ideas` (months of the ideas, the old idea of the day, ideas from Quick add, #625); `shopping` (Markdown list parser, `Buy now` section grouping and `Bought` split, `Wishlist` categories, #72); `subscriptions` (per-currency monthly totals, cycle advancement, Today renewal window, #477); `invites` (email/code normalization, invite lifecycle status, URL builder, #526); `task-save` (task-sheet writes: "Save", editing, moving and ending a series); `habits` (plans of a day, marks, texts, order, days of the year and month, "N of M days"); `habit-convert` (habits of older files); `projects` (statuses, deadline); `goals` (goals of a year, outcomes, text of a project made from one, #804); `milestones` (stages and their path); `project-history` (the days of a project's history and its pinned note); `spheres` (order, colors, the areas of the first run); `autoshift`; `inbox`; `day-plan` (days with plans, for the dots of the strip and the calendar); `day-logs` (day notes, their grouping and headings); `search` (matching, order and the part of the text of a result, #476); `calendar` (months, Monday-first grid); `week-overview` (tasks and load of the days of a week, #474); `links`; `format`; `snapshot`; `agent-view` / `agent-access`; `balance` (sphere balance: active day, shares, rhythm); `sphere-activity` (periods and "N of M days" on the sphere screen); `variants` (disputed design variants, "Variant 2", switchable on a device from Settings); `day-summary` (day summary: dial arcs and sphere list, edge auto-scroll); `day-preview` (lines about a day in the day summary and in the preview of the calendar, days with a photo, #770); `glide` (the one movement of the sheets and of the swipe to the calendar: spring, flick, edge, #723); `project-plate` (drawing of a project without a photo); `sphere-wheel` (active days per sphere, period, stars geometry); `sky-scene` (landscape layers: aurora, breeze, stem spring); `glass-edge` (how the edge of the glass bends the picture behind it); `timeline` (Timeline mode on Today: anchors, "Now", notes and habits in order; `today-timeline` renders it) |
| `src/data/` | Data layer: `collections.ts`, `use-data.ts`, server functions `*-fns.ts` (including `timer-fns.ts` and `use-timers.ts` for cross-device timers, #766), assembly of Today (`use-today-board`, `today-data`), `planned-days`, `use-autoshift`, `use-project-notes` |
| `src/db/` | Tables (`schema.ts`, `oauth-schema.ts`), connection, fictitious seed data `seed.ts` (`bun run db:seed`) |
| `src/server/` | Server only: records (`records.ts`, scoped by `userId`), request session context (`auth-context.ts`, #526), cross-device timers (`timers.ts`, #766), sign-in (`auth.ts`, `login-guard.ts`), friend invites & email codes (`invites.ts`, `mail.ts`, #526), shopping photos (`shopping-photos.ts`), "Download backup" (`snapshot.ts`; loading into the database in `snapshot-apply.ts`, values from the file in `snapshot-values.ts`), security headers (`security-headers.ts`: HSTS behind HTTPS, CSP in report-only mode, #328), MCP (`mcp.ts`; `agent-data.ts` reads, `agent-write.ts` writes, `agent-entries.ts` adds shopping items, wishes, subscriptions and ideas, #825), OAuth, project notes, one entry turned into another (`turn-into.ts`) |
| `src/styles/` | `tokens.css` holds **all** numbers and colors of the design system for Wave 1 themes (**Frosted Light**, default, and **Celestial Atlas**; legacy A–D resolve to `frosted` in `src/lib/skin.ts`); `app.css` connects Tailwind; `theme-d.css` holds shared sky, panel and dock layout rules; `parts.css` holds the look and movement of the shared parts; per-section styles include `timeline.css` (Timeline mode on Today), `sheets.css` (task sheet, repeat settings, Inbox, Quick add, #655), `project-sheets.css` (sheets of projects), `goals.css` (goals of a year), `sphere-screen.css` (sphere screen), `sphere-sheets.css` (menu of a sphere, sphere form, first run), `ideas.css` (Idea catcher), `shopping.css` (Shopping), `subscriptions.css` (Subscriptions), `timer.css` (floating timer), `menu.css` (Menu), `settings.css` (Settings sheet), `auth.css` (Sign in and Agent access), `settings-pages.css` (Agents, Data & backups, common states), `secondary.css` (frame of Calendar, Notes, All habits, habit page, Agents and Data & backups; the Notes list), `habits.css` (All habits, habit form, sheet of a day), `habit-page.css`, `motion.css` (shared micro-interactions, #534), `rows.css` (rows of tasks and habits, parts of the day, day notes, #654), `main-screens.css` (frame of Today, Projects and Spheres: header, panel, handle; header of Today), `pulldown.css` (how that panel moves and what stands behind it, #740), `day-summary.css` (day summary), `projects-list.css` and `projects-dash.css` (Projects), `project-screen.css` (project screen and the note sheet), `project-stages.css` (stages of a project), `spheres-skin.css` (Spheres), `sky-art.css` (pictures behind the screens), and `large-screen.css` (iPad and desktop browser, #525) |
| `e2e/` | Screen tests in WebKit at 390 px, with Chromium for Menu glass: `<section>.webkit.test.ts`, run with `bun run test:e2e`. `support/pixels.ts` reads rendered screenshot samples |
| `prod/` | Production server, migrations for Docker, encrypted R2 backups (`backup.ts`, `backup-cli.ts`), and the read-only macOS local mirror (`backup-mirror.ts`, `backup-mirror-cli.ts`) |
| `drizzle/` | Database migrations, generated by `bun run db:generate` |

### Checks before a pull request

`bun run check` (`lint`, `format --check`, `typecheck`, `check:specs`, and unit tests) · `bun run test:e2e` (screen tests; run those that touch your area). Local setup: [docs/guides/local-setup.md](docs/guides/local-setup.md).

### Naming

- **`id`, class and `data-…` names must not be hidden by content blockers.** Do not start a name with `ad` (`addX`, `ad-`, `ads`) and do not use `banner`, `sponsor`, `promo`, `popup-ad` or similar advertising words. Use `newX` or `createX` instead; a message strip is called `notice`.
- **Scope CSS `data-…` rules to their component.** Never write an unscoped global attribute selector such as `[data-quiet]` across stylesheets; qualify it with the owning `[data-slot="…"]` (use `:where([data-slot="…"])` when preserving base specificity) and `grep` existing CSS before introducing a new state attribute.
- A new screen or a major part gets a new file in the appropriate folder. A new folder or a notable file gets a row in the code map above.

## Labels

| Group | Labels |
| --- | --- |
| Status | `status: ready` — may be taken · `status: in progress` — taken by a contributor · `status: in review` — a pull request is open. An open issue without a status label is backlog and is not available for pick-up. A closed issue is done. |
| Priority | `priority: high` · `priority: medium` · `priority: low` |
| Owner | `needs owner` — requires a decision or a manual action from the project owner. Contributors do not pick these tasks up. |
| Automation | `dependencies` — dependency updates opened by Dependabot |

Every task that is ready for work carries a status label and a priority label.

## Picking up a task

1. Take an issue labeled `status: ready`. When several are available, take the one with the higher priority. Skip an issue that says "Start after #N" while #N is still open, an issue labeled `needs owner`, and an issue explicitly assigned to someone else.
2. Check what is currently `status: in progress`. Do not take a task from the same zone (see below); pick another.
3. Right away set the label `status: in progress` and comment "Taking this — <your tool or model name>", so that it is visible who is working on it.
4. Read the issue and the related specifications completely. For any visual, animated, or touch-interactive task, also read [Visual acceptance](#visual-acceptance) before writing code. If something is unclear, do not guess: comment with the question, replace `status: in progress` with `needs owner`, and stop. The owner restores `status: ready` after answering.

## Planning a feature with OpenSpec

An issue that adds a feature or changes documented behavior gets exactly one [OpenSpec](https://github.com/Fission-AI/OpenSpec) change, in the same branch and pull request as the code. Bug fixes (including a return to the approved design), chores, documentation and dependency updates get none.

1. **Propose** (skill `openspec-propose`): creates `openspec/changes/<name>/` with the proposal, the requirements, the design and the tasks. Add `x-issue: <number>` to its `.openspec.yaml`.
2. **Settle the questions.** Code starts when the change has no open product or design question. Ask an open question in the issue, as in step 4 of [Picking up a task](#picking-up-a-task).
3. **Apply** (`openspec-apply-change`): implement the tasks and update the matching documents in `docs/`. If the plan changes on the way, correct it with `openspec-update-change`.
4. **Archive in the same pull request** (`openspec-archive-change`): the last commit of the pull request that implements the change, once the review has no remarks. Never leave an unarchived change on `main` or defer archiving to a follow-up pull request. Archiving merges the requirements into `openspec/specs/` and moves the change to `openspec/changes/archive/`.

- The rules for the content of a change are in [openspec/config.yaml](openspec/config.yaml).
- `bun run check:specs` (included in `bun run check`) runs strict validation (`openspec validate --all --strict`), checks archived task completion (`openspec validate --archived`), verifies `x-issue` metadata on changes, and checks `CLAUDE.md` and skill symlinks.
- `bun run check:specs:ci` adds the merge gate that fails if any unarchived change remains in `openspec/changes/`. The `openspec-check` CI workflow runs it on every pull request to `main` and every push to `main`.
- `CLAUDE.md` symlinks to `AGENTS.md` so Claude Code loads these rules automatically. The skills live in `.agents/skills/`; `.claude/skills/` and `.grok/skills/` symlink to them. They call `openspec`: where it is not on `PATH`, run `./tooling/bin/openspec` from the root of the repository.
- The skills are generated, so do not edit them by hand. After an update of `@fission-ai/openspec`, run `./tooling/bin/openspec update` and commit the result.

## Several tasks at once

Several tasks may be in progress at the same time if they do not touch the same place.

- Every task gets its own branch from a **fresh** `main` and its own working directory, so changes do not mix: `git worktree add ../ursa-issue-<number> -b issue-<number>-short-name origin/main`.
- Tasks from the same **zone** are done one after another, even when different contributors took them:
  - **day and year strips** (the Today day strip, the year strips, the back buttons);
  - **project screen** (milestones, notes, cover and vision, project settings);
  - **global styles** (design-system migration, shared CSS changes) — while such a task is in progress, take no other task.
  If you are unsure which zone a task belongs to, ask in a comment on the issue.
- Before opening a pull request, update from `main` (`git fetch origin && git rebase origin/main`), rerun the checks and the tests, and only then open it.
- If a conflict appears in your branch after another pull request is merged, resolve it in your branch without losing anything that was already merged. If you cannot, ask in the issue.
- After the pull request is merged, remove the temporary `git worktree` and delete the local branch (`git worktree remove ../ursa-issue-<number>` and `git branch -d issue-<number>-short-name`).

## Handing a task over

The owner may switch between contributors at any moment. Leave every task in a state another contributor can continue:

- Commit and push the branch regularly, in small steps.
- When you stop before the task is finished, leave a comment on the issue: what is done, what remains, which files and decisions matter, how to run the checks. Keep `status: in progress` and the branch name in the comment.
- When you continue someone else's task, read that comment and the branch first, then add a comment "Continuing from <branch or pull request>".
- Work in small steps, read only the files you need, and do not rerun the whole test suite repeatedly.

## Visual acceptance

Apply this checklist to every visual, animated, or touch-interactive change, including corrections to an approved design. Consult it before writing code, before opening a pull request, and during review.

1. **Before implementation — 1:1 parity checklist.** Map each owner decision to the design reference section, screens, layers, states, exceptions and observable result. Verify that the approved study actually applies its rules to each target. When porting an approved interactive HTML study, work directly from its DOM/SVG, CSS and script rather than rewriting layers or choreography from a prose summary alone:
   - **Layers & drawing order:** account for every visual layer (masks, gradients, glows, crests, shadows, icon and orb treatments) without dropping or simplifying details.
   - **Hit-targets & touch geometry:** match target shapes (circular vs rectangular) and place an interactive `<button>` over non-control tap zones so iOS Safari touch fuzzing never retargets interior taps onto nearby buttons.
   - **Motion & React separation:** isolate `requestAnimationFrame`-driven attributes and styles from React re-render props (repaint synchronously in `useLayoutEffect` on commit) and preserve proportional mid-flight interruption/reversal.
   - **SVG filter bounds:** give `<filter>` elements on zero-radius or degenerate-axis shapes explicit `filterUnits="userSpaceOnUse"` bounds (`x`, `y`, `width`, `height`) so WebKit never clips them to `0×0`.
   - **Scoped state attributes:** `grep` stylesheets for any new `data-…` attribute before using it and keep CSS attribute selectors scoped to their owning `[data-slot="…"]`.
   Keep reference captures outside Git and use synthetic data.
2. **Before merge — resting, mid-motion and enlarged crops in both engines.** Compare the approved frame with the production build on identical fixtures in Chromium and WebKit. Include the 390 px review frame and the target phone profile with its scale and safe areas. Record commit, viewport, engine, motion and transparency settings. Provide full frames, **enlarged crops of centerpiece artwork** side-by-side against the reference, and **mid-motion frames (~35–50% through each key transition)**—not settled frames alone. Inspect both corners of moving panels closed, partway and fully open, with short and long content, plus boundary data states (quiet/empty periods, tight low-activity layouts, full activity). Check other themes and accessibility fallbacks.
3. **Test rendered output and real touch input.** For mobile touch gestures, hit-testing and tap-driven animations, run WebKit E2E tests with `hasTouch: true` and `page.touchscreen.tap(…)` (desktop mouse clicks miss iOS Safari touch-fuzzing on tight layouts) and assert rendered pixels for every distinct animated effect (not only one variant). A computed filter or mask alone cannot prove a visual effect. For glass, change a sharp colour boundary on the actual scene behind the component, leaving the material untouched. Reverse the colours and sample the gap and both sides of the edge inside each surface at rest and after scrolling. Require separate negative controls for an opaque obstruction and for missing blur. An input painted inside the component cannot prove transmission. Reproduce the defect on the previous build and keep the regression test in required CI. If an engine cannot capture an effect on an isolated control, document that limit and require a rendering check in a capable engine. Keep device verification pending. For masks, test pixels on both sides of each arc. For grain, compare a smooth patch and text at native scale. Include a negative control that fails when the effect is disabled. Resolve mismatches or describe them explicitly for an owner decision.
4. **After deployment**, verify the public build and replay key states in the installed app on the target device. Record the model, OS, browser or Home Screen mode, accessibility settings and observed result. Report delivery, browser verification and physical-device acceptance separately. Keep missing evidence pending, including when attachments or device access are unavailable. A green build, merge or resource hash alone never closes visual acceptance.

## Review and merge

- **Any contributor may review and merge a pull request.** There is no dedicated reviewer. Prefer that the reviewer is not the author; if no one else is available, the author reviews the diff against the checklist below and records that in a comment.
- What to check:
  - the task is done completely and nothing unrelated was changed;
  - the change does not duplicate an existing component or function, adds no unused code, and has no clearly simpler equivalent. Duplication of a shared part is fixed before the merge; any other simplification does not hold up a correct pull request: a small one is made in the same branch, a larger one becomes a separate issue. Code the pull request does not touch and matters of taste are left alone;
  - sizes come only from design-system tokens; raw `px` values are limited to the `0px`, `1px` and `2px` exceptions (borders and focus outlines);
  - input fields are at least 16 px;
  - names do not start with `ad…` and do not contain `banner`;
  - CSS `data-…` selectors are scoped to their owning `[data-slot="…"]` and do not collide across screens;
  - for visual, animated, or touch-interactive changes, the [Visual acceptance](#visual-acceptance) checklist was followed (1:1 layer/hit-target/motion parity against the reference, touch-mode E2E + rendered-pixel checks, enlarged and mid-motion crops in Chromium and WebKit, and `userSpaceOnUse` SVG filter bounds where needed);
  - there are no secrets and no real personal data of the owner;
  - if behavior, UI, or schema changed, the matching specification in `docs/` was updated in place (no duplicate facts, historical caveats, extra files in `docs/`, or reference images in git);
  - a feature or a change of documented behavior has its OpenSpec change with `x-issue`, archived in the last commit of the same pull request, and `openspec-check` CI passes;
  - `bun run lint`, `bun run typecheck`, the unit tests and CI pass.
- Put remarks in a single pull-request comment, as a list. The author fixes them in the same branch; the reviewer then looks again.
- `main` accepts a pull request only when the checks `fast`, `e2e`, `docker` (`platform-ci`), `links` (`docs-check`) and `validate` (`openspec-check`) have passed. They report on every pull request; the jobs of `platform-ci` are skipped, which counts as passed, when neither `platform/` nor their workflow changed. Renaming one of these jobs, or adding a `paths` filter to its `pull_request` trigger, blocks every merge until the branch protection is updated.
- With no remarks and green CI, merge the pull request and set the issue's label accordingly (a merged pull request with `Closes #<number>` closes the issue by itself).

## Human collaborators

Human collaborators with write access follow the same rules as agents: a branch `issue-<number>-short-name` from a fresh `main`, the label `status: in progress` and a comment when taking a task, a pull request with `Closes #<number>`, then `status: in review`.

- The owner may assign complex tasks (large changes, migrations, animations, delicate concurrency) to a particular collaborator. An issue assigned to someone is not taken by others.
- If a task requires one of the actions listed below, the collaborator also stops and asks the owner.

## Delivering work

- Work on a separate branch: `issue-<number>-short-name`. Never push or force-push to `main`. It is protected, it is deployed automatically, and it holds real data. Work only through pull requests.
- Open a pull request with `Closes #<number>` in its description.
- Put the same line, `Closes #<number>`, on its own line in the message of the commit that finishes the task. Then the issue closes after the merge into `main` even if someone else opened the pull request. If the task is not fully done, write `Refs #<number>` instead.
- Write issues, comments, pull requests and commit messages in **English**, in a formal and concise style. In a pull request describe what was done, what was not done and why, and how to verify it. Include screenshots at 390 px width for visual changes.
- Set the issue label to `status: in review`.
- If you find a bug or have an idea along the way, create a new issue and do not fix what is outside your task. Leave its milestone unset unless it belongs to an active stage milestone.

## Design system

- Sizes of text, spacing, corner radii, buttons, shadows and colors come **only from tokens** in [docs/design-system.md](docs/design-system.md): Tailwind classes (`text-body`, `p-sp-7`, `rounded-card`, `bg-card`, …) or `var(--…)`. Pixel numbers and `#RRGGBB` colors are allowed only in `platform/src/styles/tokens.css`. Exceptions are `0px`, `1px` and `2px` widths (borders and focus outlines) and data that is not styling. Square brackets may compose a value from tokens (`w-[min(var(--app-width),100%)]`) or hold a unitless number (`leading-[1.4]`). Arbitrary values (`p-[13px]`, `text-[#333]`) are errors, and an automated test catches them. The default Tailwind scales (`p-4`, `text-lg`) are disabled.
- If you need a size or color that is not in the scale, take it from [docs/design-reference.md](docs/design-reference.md) and add a token. If the reference does not have it either, do not invent one: ask in a comment, the owner decides, and it is added to the reference and to the tokens.
- Build a new screen or element from what already exists (card, pill, round button, sheet, toast) instead of drawing it again. These live in `platform/src/components/ui/`; the list is in the "Components" section of the design-system document.
- **UX before themes:** shared screen structure, flows, and controls must be recorded in `docs/design-spec.md`, tracked as GitHub Issues, and implemented **before** adding a new visual theme (Wave 2 themes must layer cleanly via `tokens.css` + artwork + skin CSS without reworking un-migrated screens). Verify empty states (`0m tracked`, 0 starred projects), mid-week real-data counts (e.g., 8 spheres on Tuesday), and open sheets (`New task`, `New habit`, `New note`, `Edit sphere`) at 390 px before merging visual work.

## Actions that require the owner's approval

> ⛔ If a task requires one of these actions, stop, label the issue `needs owner`, and describe in a comment exactly what you want to do.

- Deleting files, databases, branches or servers; `git push --force`; rewriting history.
- Any payments, subscriptions, purchases of domains or credits.
- Changing repository visibility or settings, and publishing anything externally (websites, messages to people).
- Access to the owner's personal accounts and personal files.
- Changing server security settings: SSH, firewall, users, opening ports.
- Secrets: keys and tokens must never be written to code, commits, issues or pull requests. They belong only in `.env` (listed in `.gitignore`) or in the deployment platform's secrets.
- Personal data: real entries of the owner never enter the repository; tests use fictitious data only.

## Maintenance

- Every issue that is ready for work has a status label and a priority label.
- A decision of the owner that changes a specification goes into the specification immediately; otherwise contributors will keep working from the old one.
- Keep **README.md** current with notable milestones, badges, and links. Live task status stays in GitHub Issues and the [Roadmap](https://github.com/users/ursavolans/projects/1) project.

## General

- Language of issues, comments, pull requests, commit messages, documentation, code comments, and the application interface is English.
- Small steps and frequent commits are better than one large change.
- When in doubt, ask instead of guessing.
