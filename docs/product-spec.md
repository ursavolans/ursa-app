# Product Specification — Ursa Life

> **About this document**
> Authoritative specification of **what** Ursa Life is and **why**: purpose, product principles, horizons, life modules, external integrations, product decisions, and open questions.
> - Visual direction, themes, screens, and interactions: [design-spec.md](design-spec.md) and [design-system.md](design-system.md).
> - Architecture, data invariants, agent access (MCP), vault bridge, and backups: [tech-spec.md](tech-spec.md).
> - Live task status and roadmap tracking: [Roadmap](https://github.com/users/ursavolans/projects/1) and [GitHub Issues](../../../issues).

## 1. Purpose and audience

**What should become easier.** Tracking tasks, projects, personal state, and everyday life logistics in one calm, unified system suited to the owner's way of working, connected to extended notes in Obsidian and AI agents via MCP:

- **Tasks and Habits:** calm daily execution without clutter or guilt.
- **Projects:** clear progress across goals and effortless switching without losing context or next steps.
- **State:** energy level, mood, and daily moments alongside work so patterns, triggers, and blockers become visible.
- **Life modules:** focused, lightweight helpers (ideas, events and trips, shopping, subscriptions, health, pets, breathing) that stay quiet in Menu and surface on Today only when relevant.

**Background.**

- A personal application connecting everything into one system: spheres of life → projects → tasks and habits → balance, daily state, and life modules.
- Commercial apps were rejected because of subscriptions, vendor lock-in, and lack of direct AI agent access (MCP) and Obsidian vault sync.

## 2. Principles

**The application must not:**

- Have sub-tasks: they complicate the structure and hide part of the work.
- Create visual noise or nested card-in-card clutter.
- Impose a complex priority system.
- Use stressful gamification, harsh percentages, or red guilt indicators for missed habits or quiet spheres.

**What defines Ursa:**

- **Calm, airy atmosphere:** quiet daily focus paired with optional richer overviews (visual direction and themes live in [design-spec.md](design-spec.md)).
- **Clear three-horizon core plus modular Menu:** **Today → Projects → Spheres** plus **Menu**.
- **Core + Light Modules architecture:** specialized life modules store their own structured data in Menu without duplicating the task/habit engine; when something is due (a trip prep task, a subscription renewal, a pet treatment, a medication), it surfaces gently on Today.
- **ADHD-friendly daily execution:** "Now and Later" focus mode, single "Next step" per project, automatic carry-over to tomorrow, with the date cleared after 7 days, and a 04:00 day boundary.
- **Low maintenance and inexpensive return:** Ursa should free more attention than it takes to maintain. Returning after a break must never require clearing a backlog first; old commitments remain retrievable without being silently discarded, rescheduled, or declared obsolete.
- **Preserving experience across projects:** projects preserve three views of work — **intent** (what and why, references), **process** (intermediate photos, decisions, obstacles, solutions, and where to resume), and **outcome** (what was made or learned, including paused or unfinished work).
- **Voluntary observation:** state logging and reflection are always optional. Gaps, quiet spheres, or uneven constellations carry no judgment or automatic interpretation; any AI-assisted reflection stays on demand, cites dates and entries, and leaves decisions with the person.
- **AI-assisted data entry via MCP:** agents can read context, add or reschedule tasks, mark habits, and (as modules land) help populate trips, subscriptions, or shopping lists.
- **Honest visualization of completed work:** where time goes, when work happened, sphere rhythm, and whether effort goes to projects or stays in routine.

## 3. Core Architecture and Scenarios

### 3.1 The 3 Horizons + Menu

1. **Today** — daily execution and daily pulse:
   - Tasks, habits, and day notes in one calm list.
   - Five view/grouping modes: **Parts of day**, **Projects**, **Spheres**, **Now and Later**, and **Timeline** (chronological story of the day placing completed tasks, day notes, and habits in real time order around a "Now" marker).
   - **Quick add:** round button in the bottom bar for fast capture of a task (to the shown day or to Inbox), a note (for today) or an idea (to the Idea catcher); `+ Add task` on a project for a task of that project.
   - **Day state:** **Photo of the day**, timestamped **Day notes**, and a lightweight **Mood & energy** check-in (calm word + `1–10` energy) are live inside Today (replacing the retired standalone Diary).
   - **Calendar (`Week | Month`):** month grid and a **Week overview** of 7 scrollable day cards with the tasks and the load of each day; events join them later (planned).
   - **Inbox:** quick triage sheet for tasks without a project that have no date or no sphere. Undated tasks of a project wait in the project.
   - **Timer** on tasks with a floating panel (elapsed time, pause/resume, stop, quick-complete).
2. **Projects** — goal execution across years:
   - Projects organized by year, spanning one or more spheres, with covers, vision, deadlines, **Next step**, tasks, habits, **Milestones** (independent of tasks), links (`obsidian://` and web), and a **History** by day of notes with photos, reached stages and finished work, with one note pinned to the project.
   - **Goals of a year:** what the person wants, above the projects that lead there. A goal has a name, a "why", a year and spheres, but no deadline, next step or percentage; it leads to any number of projects, stays when one is made from it, and only the person decides that it is reached, goes on into the next year or is let go. Something without a year waits in the Idea catcher.
   - Pull-down dashboard contrasting time spent **on projects vs routine**, upcoming deadlines, projects awaiting a Next step, and annual summaries.
3. **Spheres** — life balance and long-term perspective:
   - Flexible set of life spheres (starting from the 8 classic wheel-of-life spheres) with vision, activity history, and projects by year.
   - Pull-down balance view, the Ursa constellation (**Stars**), with three separate, non-judgmental layers: 0–10 personal feeling with period notes, time/activity shares (planned), and weekly rhythm (planned).
4. **Menu** — life modules and cross-cutting utilities:
   - **Active now:** **Habits** (full habit manager and archive), **Inbox** (quick access), **Idea catcher** (one place for everything that is not a task: project ideas, gifts, creative ideas, places to try), **Notes** (all day notes grouped by date, newest first; tap to edit), **Shopping** (`Buy now` store-grouped checklist with Markdown paste and `Bought` clearing, plus `Wishlist` slow wants by category with one-tap `→ Buy now`), and **Subscriptions** (compact recurring service and trial monitor with per-currency monthly averages, nearest-renewal sorting, `Trial` badges, and gentle pre-renewal reminders on Today). **Global Search** in its header looks through tasks, habits, projects, ideas, shopping items, subscriptions and notes.
     - The Idea catcher is kept cleanly separate from task Inbox and asks for no order: an idea waits as long as it likes, one old idea a day comes back under `Remember this?`, and one that matures becomes a task or a project with one tap.
     - *Planned:* things saved from the iPhone Share sheet (a text, a link, a picture); an agent moves ideas into the Obsidian vault over MCP.
   - **Mind & Time (planned):**
     - **Events & Trips** — one unified chronological feed of upcoming events and trips that moves automatically to a **Past / Archive** memory folder once completed:
       - Supports **one-off** events/trips and **yearly recurring** events (birthdays, anniversaries). A recurring event is one persistent card containing yearly editions so past gifts, venues, and notes stay together across years.
       - Events stay lightweight (date, place, prep tasks that stop auto-carrying on the event day, notes).
       - Trips support optional modular blocks without forcing empty forms: **Logistics** (flights, trains, hotels, tickets — suitable for AI/MCP import from email), **Packing & Prep checklists** (with reusable templates), **Places & Tips** (with external map links rather than a heavy built-in map engine), **Notes & Photos**, upcoming weather preview shortly before departure, and a quiet **one-line weather memory** once the trip has passed.
   - **Money & Stuff:**
     - **Shopping** — active in Menu; two lightweight tabs: **`Buy now`** (fast store-grouped checklist with free-form sections, Markdown list paste from AI chats, and a dimmed `Bought` list at the bottom with `Clear bought` and `Undo`) and **`Wishlist`** (slow-burning wants by category — home, stationery, clothes, craft, books, courses, joy — with optional small photo, link, and note, and a one-tap **"→ Buy now"** action).
     - **Subscriptions** — active in Menu; compact monitor for recurring digital services and trials: normalized monthly average per currency (without exchange rates), list sorted by next renewal date, `Trial` badge, folded `Paused` section, one-tap `Mark renewed`, and a gentle reminder surfacing on Today (default 3 days before renewal, configurable per subscription) so unwanted charges never slip through.
   - **Care & Calm (planned):**
     - **Medicine** — personal health log alongside tasks and habits (medications, doctor visits, symptoms, measurements).
     - **Pets** — pet profiles, vet visits, vaccinations, recurring treatments (surfacing on Today when due), and care notes.
     - **Breathing** — instant 1-tap interactive calm breathing utility (e.g. box breathing / 4-7-8), optionally logging a linked mindfulness habit.

### 3.2 Cross-cutting workflows

- **A typical day:** open Today → gauge energy and adjust flexible tasks → use "Now and Later" or Parts of day and run the timer → mark habits along the way → jot day notes or attach a photo of the day → switch to Timeline in the evening to see the flow of the day → unfinished tasks auto-carry to tomorrow at 04:00 (and the date clears after 7 carry-overs).
- **Weekly Review (planned):** a calm 3-step guided flow connecting all three horizons — triage Inbox/carried-over tasks → check active projects missing a Next step → glance at the week load and sphere balance/feelings.
- **Global Search:** fast search across tasks, projects, project notes, day notes, habits, ideas, shopping items and subscriptions; the other Menu modules join it when they are built.

## 4. Current Scope vs. Planned

Live progress and priorities are tracked in the [Roadmap](https://github.com/users/ursavolans/projects/1) and [GitHub Issues](../../../issues), not duplicated here.

- **Live in production:** Today (all 5 modes including Timeline, day notes, Photo of the day, pull-down day summary, timer, Quick add, Inbox, gentle subscription renewal reminders), Projects (goals of a year, list, year strip, detail screen, milestones, notes + photos, pull-down dashboard), Spheres (list, detail screen, activity, pull-down Stars constellation), Menu (Habits manager and archive, Inbox, Idea catcher, Notes, Shopping, Subscriptions), Settings (themes, per-user data export/import, MCP agent management, and owner-managed Friends access by personal invite link + 6-digit email code), and encrypted off-server backups.
- **Planned (tracked in Issues):**
  - **Goals:** wraps of a month and of a year (goals, completed projects and stages, time by sphere, photos of the day and a few words of one's own), `→ Goal` from the Idea catcher, goals on the sphere screen.
  - **Today & Planning:** Weekly Review flow, subjective task rating, optional project retrospective.
  - **Spheres:** shares of time and actions, weekly rhythm.
  - **Menu modules:** the Share sheet and the vault for the Idea catcher, Events & Trips, Medicine, Pets, Breathing.
  - **Integrations & Expansion:** Obsidian vault bridge, cross-links between items, per-user time zones, daytime appearances, and the large-screen layout in Celestial Atlas (Frosted Light: [design-spec.md §2.4](design-spec.md#24-large-screens)).
- **Ideas, not scheduled.** They were only thought about: there is no issue and no promise. An idea leaves this list when the owner decides to plan it (it gets an issue) or to drop it.
  - Project lifetime mode.
  - Harada goal-setting method.
  - Deeper analysis of time on projects vs routine.
  - Links between health records and habits.

## 5. Data and Portability

- One relational database where modular tables connect cleanly to core records (tasks, habits, projects, spheres, calendar dates).
- The number of spheres is flexible; starting set is the classic 8 spheres of the wheel of life, freely editable.
- A project or task may belong to multiple spheres.
- Data safety: every user's personal entries, settings, and state records stay isolated in their own space; JSON **"Download backup"** and **"Upload from file"** operate only on the signed-in user's records and merge safely without overwriting existing data; automated encrypted off-server backups cover the entire `ursa` schema (details in [tech-spec.md](tech-spec.md#5-portability-and-backups)).
- **Access for friends:** the owner may invite friends from Settings → **Friends** using single-use personal links (`/invite/<token>`) confirmed with a 6-digit email verification code. Each friend gets a full, isolated Ursa space with their own JSON backups; AI agents (MCP) and invite management stay owner-only. The owner can suspend/restore a friend's access immediately or permanently delete a friend's account and data (after which a new invite link is needed to return).

## 6. Connections with the outside world

- **AI agents (MCP):** OAuth sign-in with "read only" and "read and write" modes (no permanent deletion); see [tech-spec.md](tech-spec.md#6-agent-access-mcp).
- **Obsidian notes vault (planned):**
  - `obsidian://` links on tasks, projects, notes, and visions render as the note's title.
  - Project notes and completed project steps/milestones sync to the project note's log; open project tasks appear in a small mirror section.
  - One-off tasks, day notes, and the daily plan sync to the daily note without duplicating entries.
  - Contract is specified in [tech-spec.md](tech-spec.md#7-obsidian-vault-bridge).

## 7. Success criterion

Two weeks of living without the previous task tool, with no desire to go back.

## 8. Decisions

- No paid-tier limitations.
- Icons are ready-made or generated (Lucide / matched SVG paths); none are drawn by hand, except the ten pictograms of the spheres (2026-12-24).
- Visual design direction and active themes are governed solely by [design-spec.md](design-spec.md).
- Standalone Diary is retired (2026-12-15); Photo of the day and Day mood/energy live in Today, while event/trip memories live in Events & Trips.
- Unfinished tasks move to tomorrow automatically after 04:00; after 7 carry-overs the date is cleared and the task waits in Inbox, or in its project.
- A removed sphere leaves its tasks, projects and habits in place, only without the sphere; `Undo` returns it (2026-12-24).
- Penpot is discontinued (2026-12-16); specifications in `docs/`, `/design`, and 390 px screenshots are the authoritative design reference.
- The product name is Ursa Life (owner, 2026-12-29). Backup files written before that date and marked `Ursa App` still upload.

## 9. Open questions

- What counts as a "good day": volume completed vs evenness across spheres.
- What happens to the ratings and period notes of a removed sphere.
- Progress ring on projects: how to compute completion percentage cleanly when tasks are added mid-project.
