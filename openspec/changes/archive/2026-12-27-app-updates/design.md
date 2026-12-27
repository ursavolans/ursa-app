# Design

## Context

- `prod/server.ts` serves the files of the build; everything under `/assets/` has a hash in its name and is cached for a year. Pages come from the server on every load, so a reload always brings the newest version. What is missing is the reason to reload.
- There is no service worker. A return to the application only refetches the records (`refetchOnWindowFocus`).
- After a deployment the files of the former version are gone. The router already reloads once when the code of a screen cannot be loaded, but only when a screen that was not opened before is opened.
- The state of an open sheet, of typed text and of `use-kept` lives in memory and is lost by a reload. Nine forms keep the text of a closed sheet in memory as well: eight in a `Map` of their own (task, day note, idea, project note, new project, project settings, stage, link), quick add in its state. The timer, the grouping, the hidden items and the moving light live in the storage of the device.
- Reads of the server functions use `GET`, writes use `POST` (`src/data/*-fns.ts`); all of them pass through `serverFnFetch` in `src/start.ts`.

## Goals / Non-Goals

**Goals:** the owner always works in the deployed version without doing anything; not one typed word is lost.

**Non-Goals:** no service worker and no offline copy; no comparison of older and newer, any difference counts, so a rollback is loaded in the same way.

## Decisions

- **The name of a version is set once per build** (`define` in `vite.config.ts`; the build reads this file more than once, so the first name is kept in the environment of its process) and stands in both halves of the build, in the browser and on the server. In development it is always `dev`. A commit hash was considered: the image is built from `platform/` alone and does not know it. A comparison of the hashed file names was considered as well: it would read the page and depend on its markup.
- **`GET /version` returns the name as plain text** with `Cache-Control: no-store` and joins the public addresses in `src/start.ts`. A public address is needed, because an expired session would answer with the sign-in page. The name is a build time in base 36 and says nothing about the content. `/healthz` stays `ok`, as the deployment platform expects.
- **The application asks on `visibilitychange` and on a `pageshow` from the page cache**, not by an interval. An interval would find a version while the owner is reading. A request that fails right after the return is repeated once after three seconds, because a phone often has no connection in the first moment.
- **The rules are a pure function** (`src/lib/app-version.ts`): the running version, the answer, the version tried last and whether the moment is quiet give `stay`, `wait` or `load`. An answer counts only when it has the form of a name.
- **A quiet moment is read from the screen when it is needed**, as `pull-refresh.tsx` and `sky-life.tsx` do: a sheet, the calendar, a menu, a confirmation, a filled text field, a message. A message without an action counts too, because it may be `Not saved`. A change of screen that is still running counts as well: when its code is cut off, the router reloads on its own, and it does so only once per session. No screen has to report anything, so a new sheet is covered from its first day.
- **Writes are counted in `serverFnFetch`**, the one place all of them pass: every request that is not a `GET`. The count of TanStack Query alone would miss the writes that do not use a mutation (day notes, photos, turning one entry into another); it is asked as well, because it knows the writes that still wait for their turn. For one second after the last answer a write still counts as running, because one action may consist of several writes.
- **The next chance is the end of a navigation** (`router.subscribe("onResolved")`). The address is already the new one, so a plain reload opens the section the owner has chosen. The server is asked once more before that: without a connection a reload would replace a working application with an error page.
- **Drafts are carried over the reload** (`src/lib/drafts.ts`). `draftStore(name)` returns the `Map` a form already works with and knows all of them. Right before an update every store writes its drafts to `sessionStorage` under its own name; the new version takes them when the code of the form is loaded, and removes them there. A parcel that does not fit, for example because of photos, makes the update wait. Two other ways were considered: waiting while a draft exists would let one forgotten draft hold back every update without a sign, and writing every change to the storage would keep private text there all the time. A form that changes the shape of its drafts gives its store a new name.
- **Reads cut off by the reload fail silently.** WebKit cancels the running requests when a reload begins, while the old screen stays in sight until the new one arrives; it would say `No connection`. After the reload began, `serverFnFetch` holds a failure back for ten seconds. If the screen is still there after that, the error is a real one and is shown.
- **The version that was tried is kept in `sessionStorage`.** If the storage is not available, the application does not reload at all: a missed update is better than a loop.

## Risks / Trade-offs

- [The place in a list and a chosen day of Today are lost at an update] → it happens at most once per deployment and only on a return without a touch; the address of the screen stays.
- [A short blank moment on the return] → the page comes from the server with its records and paints at once.
- [Two containers with different versions during a deployment] → a version is tried once; the next deployment has another name.
- [The first update still needs the old way] → the version without this change cannot update itself: after the deployment the application is closed completely once more.

## Migration Plan

No data changes. A rollback is a deployment of the former image; applications that run the newer version load it on the next return.
