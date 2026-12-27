# Design

## Context

- `prod/server.ts` serves the files of the build; everything under `/assets/` has a hash in its name and is cached for a year. Pages come from the server on every load, so a reload always brings the newest version. What is missing is the reason to reload.
- There is no service worker. A return to the application only refetches the records (`refetchOnWindowFocus`).
- After a deployment the files of the former version are gone. The router already reloads once when the code of a screen cannot be loaded, but only when a screen that was not opened before is opened.
- The state of an open sheet, of typed text and of `use-kept` lives in memory and is lost by a reload. The timer, the grouping, the hidden items and the moving light live in the storage of the device.
- Reads of the server functions use `GET`, writes use `POST` (`src/data/*-fns.ts`); all of them pass through `serverFnFetch` in `src/start.ts`.

## Goals / Non-Goals

**Goals:** the owner always works in the deployed version without doing anything; not one typed word is lost.

**Non-Goals:** no service worker and no offline copy; no comparison of older and newer, any difference counts, so a rollback is loaded in the same way.

## Decisions

- **The name of a version is set once per build** (`define` in `vite.config.ts`) and stands in both halves of the build, in the browser and on the server. In development it is always `dev`. A commit hash was considered: the image is built from `platform/` alone and does not know it. A comparison of the hashed file names was considered as well: it would read the page and depend on its markup.
- **`GET /version` returns the name as plain text** with `Cache-Control: no-store` and joins the public addresses in `src/start.ts`. A public address is needed, because an expired session would answer with the sign-in page. The name is a build time in base 36 and says nothing about the content. `/healthz` stays `ok`, as the deployment platform expects.
- **The application asks on `visibilitychange` and on a `pageshow` from the page cache**, not by an interval. An interval would find a version while the owner is reading. A request that fails right after the return is repeated once after three seconds, because a phone often has no connection in the first moment.
- **The rules are a pure function** (`src/lib/app-version.ts`): the running version, the answer, the version tried last and whether the moment is quiet give `stay`, `wait` or `load`. An answer counts only when it has the form of a name.
- **A quiet moment is read from the screen when it is needed**, as `pull-refresh.tsx` and `sky-life.tsx` do: a sheet, the calendar, a menu, a confirmation, a filled text field, a message with an action. No screen has to report anything, so a new sheet is covered from its first day.
- **Writes are counted in `serverFnFetch`**, the one place all of them pass: every request that is not a `GET`. The count of TanStack Query would miss the writes that do not use a mutation (day notes, photos, turning one entry into another).
- **The next chance is the end of a navigation** (`router.subscribe("onResolved")`). The address is already the new one, so a plain reload opens the section the owner has chosen.
- **The version that was tried is kept in `sessionStorage`.** If the storage is not available, the application does not reload at all: a missed update is better than a loop.

## Risks / Trade-offs

- [The place in a list and a chosen day of Today are lost at an update] → it happens at most once per deployment and only on a return without a touch; the address of the screen stays.
- [A short blank moment on the return] → the page comes from the server with its records and paints at once.
- [Two containers with different versions during a deployment] → a version is tried once; the next deployment has another name.
- [The first update still needs the old way] → the version without this change cannot update itself: after the deployment the application is closed completely once more.

## Migration Plan

No data changes. A rollback is a deployment of the former image; applications that run the newer version load it on the next return.
