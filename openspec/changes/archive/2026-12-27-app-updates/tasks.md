# Tasks

## 1. The version of a build

- [x] 1.1 Set the name of the version once per build in `vite.config.ts`, `dev` in development; verify that a production build holds the same name in `dist/client` and in `dist/server`, and let the `docker` job of `platform-ci` check it
- [x] 1.2 Add `GET /version` and make it public in `src/start.ts`; verify in `e2e/login.test.ts` that it answers without a session, is not cached, and that a neighboring address still asks for a sign-in
- [x] 1.3 Describe the address and the verification of a deployment in `docs/guides/deploy.md` (4, 8, 9) and the version in `docs/tech-spec.md` (4); verify with `bun run check`

## 2. Loading a new version

- [x] 2.1 Write the rules in `src/lib/app-version.ts`; verify in `app-version.test.ts`: same version, another version, quiet or not, a version tried before, an answer that is not a name, no storage
- [x] 2.2 Count the writes on their way in `serverFnFetch` (`src/lib/writes.ts`); verify in a unit test that a failed write leaves the count too and that the count falls a second after the last answer
- [x] 2.3 Ask on the return and load at a quiet moment (`src/components/shell/use-app-version.ts`, used by `_app.tsx`); verify in `e2e/app-version.webkit.test.ts`: a return with another version keeps the screen, the same version does not reload, a running timer goes on
- [x] 2.4 Wait while something is open, typed, being saved or touched, and load after the next change of section; verify in `e2e/app-version.webkit.test.ts` with an open form, a query in Search, a write held back, a message, a screen that is still opening and a late answer
- [x] 2.5 Never reload twice for one version, without a connection or for a wrong answer; verify in `e2e/app-version.webkit.test.ts`
- [x] 2.6 Hold back the failures of reads that the reload cuts off; verify in `e2e/app-version.webkit.test.ts` with slow records and a slow page that no error is shown
- [x] 2.7 Carry the drafts of closed sheets over an update (`src/lib/drafts.ts`, used by the nine forms); verify in `drafts.test.ts` the way there and back, a form loaded later and a storage that is full, and in `e2e/app-version.webkit.test.ts` with quick add and a project note
- [x] 2.8 Add section 2.5, New versions, to `docs/design-spec.md` and the new files to the code map in `AGENTS.md`; verify with `bun run check`

## 3. The whole way

- [x] 3.1 Build two production versions, open the first, replace it with the second on the same port and return to the application; verify in WebKit and Chromium that the second one is running and that a former version cannot be reached by "Back"

## Workflow follow-up

- Archive the change in the last commit of the pull request, once the review has no remarks.
- After the deployment compare `/version` before and after, and ask the owner to close the application completely one last time.
