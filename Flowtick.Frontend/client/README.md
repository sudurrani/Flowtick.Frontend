# Flowtick client

React + TypeScript + Vite frontend for Flowtick, replacing the ASP.NET MVC views in the parent folder.
The .NET project stays in the repo as the **reference** during migration (do not delete or restructure it).

Flowtick is a project and task management app (Kanban and Scrum boards, backlog and sprints, task detail,
timesheets, roles and invitations). A product of BK-InfoTech.

> **Read this first when you come back to the project.** "Where we are" and "What's next" below are the hand-off.
> The Claude project notes (`MEMORY.md`) hold the same facts in more detail.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build locally
npm run lint       # oxlint
```

## Environments

Vite picks the env file from the mode: `npm run dev` uses `.env.development`, `npm run build` uses `.env.production`.
Dev and prod both point at the same gateway (there is no staging).

| Variable                   | Purpose                                                                  |
| -------------------------- | ------------------------------------------------------------------------ |
| `VITE_APP_ENV`             | `development` or `production`                                            |
| `VITE_API_BASE_URL`        | API gateway base URL, with trailing slash                                |
| `VITE_ENABLE_SOCIAL_LOGIN` | `true` shows the Google/Facebook buttons (designed, no backend yet)      |

Personal overrides go in `.env.local` (gitignored), **except** values that `.env.development` already sets: Vite ranks `.env.development` above
`.env.local`, so those overrides go in `.env.development.local` (also gitignored). Example, a local gateway:
`VITE_API_BASE_URL=http://localhost:55500/api/` in `.env.development.local`; delete the file to go back to the live gateway. Restart `npm run dev` after any change. Only `VITE_`-prefixed variables reach the browser, so never put secrets in these files.
`.env.local` also holds a **test account** for checking the real API from scripts: `FLOWTICK_TEST_EMAIL` and `FLOWTICK_TEST_PASSWORD`
(no `VITE_` prefix, so they never reach the bundle). Use it only for safe calls (sign in, reads); ask the owner before anything that creates or changes data.
Values are read in one place, `src/lib/env.ts`, which throws if one is missing.

---

## Where we are

**Design (Steps 1 to 3) and Step 4 (real API, Phases 0 to 6) are built.** Phase 0 and Phase 1 sections 1-2 are committed (`f69d9b8`); everything after that (Phase 1 sections 3-6, Phases 2-6, built up to 2026-11-27) is **not committed**, waiting for the owner's review and testing. The client builds and lints cleanly.
Every page calls the real API and **no sample data is left**; sign-in is required everywhere (development too). Features the gateway has no endpoint for are hidden or marked "Soon" (see What's next). The dev app uses the **live** gateway.
Nothing has been visually checked by the assistant (no browser available): the checks used are `npm run build`, `npm run lint`,
logic tests run with Node, and calls to the live gateway with the test account. The owner reviews every page in the browser and sends changes.
Last commits by the owner: `3bbb773` (design complete), `f69d9b8` (Phase 1 sections 1 and 2). Everything after that is **not committed yet** (owner commits after review).

| Step | What | Status |
| --- | --- | --- |
| 1 | Scaffold, env, API client, route skeleton | Done |
| 2 | Landing `/`, login, 5-step sign-up wizard | Done (wired in Step 4 Phase 1) |
| 3a | App shell: sidebar, header, global modals | Done |
| 3b | Dashboard `/dashboard` | Done |
| 3c | Board `/project/:projectId/board/:boardId` + task side panel | Done. Owner approved the side panel (keep it; improve later, see 3e) |
| 3d | Backlog `/project/:projectId/backlog` + sprint dialogs | Done (owner feedback applied: themed selects, menus, no inner scrollbars) |
| 3e | Task detail full page `/task/:taskId` | Done, **waiting for the owner's review** |
| 3f | Timesheet, Profile, My Tasks, Project Settings, Project Invitation, Forgot/Reset password | Done (committed in `3bbb773`) |
| 4 | Functionality: API, auth guards, real data | Built: Phase 0 and Phase 1 sections 1-2 committed; Phase 1 sections 3-6 and Phases 2-6 built, **not committed** |

### What exists, by area

- **Landing and auth (Step 2).** Landing `/` (one component per section under `pages/landing/sections`, styles scoped under `.lp`).
  `/auth/login` and the sign-up wizard `/auth/signup` → `verify` → `account` → `work-type` → `project`
  (state in `pages/auth/signup/SignUpFlow.tsx`, kept in `sessionStorage` key `flowtick.signup`; the password is held in memory only). Wired to the API in Step 4 Phase 1 section 3 (see the Step 4 checklist).
  Forgot and reset password pages were built in 3f. Logo sizes must match the legacy app (350px on auth pages, 200px in the sidebar).
  The split-layout auth pages use tighter vertical spacing (scoped under `.auth-split` in `auth.css`, owner request 2026-11-27) so each form fits a
  laptop screen without scrolling; the centred-card pages (Verify, Work type, Invitation) keep their spacing.
- **App shell (3a).** Collapsible sidebar (project and board tree, "Soon" items for My Tasks and Reports), mobile drawer below 820px,
  header (one-line breadcrumb, search, Board/Backlog toggle, notifications, user menu), and global modals
  (Add member, Add board, Create/Update project, Delete project). Header and the sidebar logo row are both 56px. Header controls are 28px.
  The user menu was redesigned in 3f at the owner's request: white card with avatar, role and email, a quiet stats strip (overdue turns red), then My profile and Sign out. All legacy items are kept except Permissions, and Appearance, which were removed (roles are per project and will live in Project Settings as "Members and roles"; Appearance (theme, density) will become a section of Settings) (My Tasks, Notifications and Settings show a "Soon" tag until their pages exist).
  Clicking a project opens its only board, or its first Scrum board; with several boards and none Scrum it just expands.
- **Dashboard (3b).** Order is "what needs me first": welcome card, **Needs attention**, **My tasks today** (table) and **What's next**,
  then status metric cards, My projects and Active sprints (real data since Phase 5). The Step 3 Overview filters, sparklines, Task analytics,
  Recent activity and My charts (Chart Builder) were removed in Phase 5 (no endpoint); restore them from `3bbb773` if one appears.
- **Board (3c).** Toolbar (Assignee, Type, Priority multi-selects, "Only title", Sprint selector for Scrum boards, Clear, Create menu),
  status columns that scroll on their own, task cards, **drag and drop between columns** (`@dnd-kit/core`; keyboard users use the card "⋯ → Move to"),
  inline "+ Create" quick create, the four sprint confirmation dialogs, Create task modal, and the **task side panel** opened by clicking a card
  (URL `?task=ERP-29`). The header search filters cards through the URL (`?q=`). Filters are remembered per board in `localStorage`.
  Completed sprints are read-only.
- **Backlog (3d).** Sprint panels in the order Active, Planned, Backlog, then a collapsed Completed group. Each sprint has a header (state, dates, days left or done count)
  and an action button (**Start sprint** and **Complete sprint**, both with a confirmation dialog; **Reopen** is disabled because the legacy app had no API for it).
  The body shows the goal, lead and points, a stats strip, a progress bar, workload bars per person and the task table (type icon, key, title, priority, assignee picker,
  status and a searchable **Move to** select). Rows can be **dragged** between sprints and the backlog, even onto a collapsed sprint (`@dnd-kit/core`; keyboard users use Move to).
  Also: filters (Assignee, Type, Priority, Status) saved per project, a Sort menu, the header search (`?q=`), the Create sprint dialog, an inline Add task row, and the task side panel.
  Completed sprints are read-only. Only projects with a Scrum board have a Backlog (others show a short message). Board and Backlog share one in-memory store, `useProjectData()`.
- **Task page (3e).** `/task/:taskId` (the id is the task key, `ERP-31`; a sub-task is `ERP-29.1`). Two columns: title (edited in place), description
  (formatted text, **Edit** opens the editor with Save/Cancel), attachments (upload, open, remove), **Child work items** (an epic's tasks, or any other task's sub-tasks, with an add row),
  Linked work items ("Soon"), and the shared **Activity** feed on the left; status button, people, priority, labels ("Soon"), parent and sprint on the right (sticky). Epic and type pickers sit
  in the top row. Edits write to the shared store, so the Board and Backlog follow. Completed sprints are read-only. Breadcrumb shows Projects / project / key.
  The **rich-text editor is TipTap (MIT)** in `components/task/RichEditor.tsx`, loaded as its own chunk (about 420 KB, 133 KB gzipped) only when an editor first appears.
  Images can be pasted (a screenshot or copied image), dropped or picked; today they are embedded in the HTML (max 5 MB each). HTML is cleaned by `lib/richText.ts` before it is shown.
  The side panel and the page share `components/task/ActivityFeed.tsx` (comments, history with field changes, work log, merged chronological "All").
- **Timesheet (3f).** `/timesheet`: tabs Today (default), This week, Last week, This month (Mon to Fri weeks), one fetch filtered on the client, day header rows on multi-day views, People filter, totals row for one person, inline 24-hour Time-Out editing with live Hours/Short/Extra. The server will calculate those figures in Step 4; Save should send only edited rows.
- **Profile (3f).** `/profile`: read-only email, full name, avatar colour (presets plus custom) with a live avatar preview.
- **My Tasks (3f, new page, no legacy).** `/my-tasks` from the sidebar and the user menu. Summary tiles (Open, In review, Overdue, Due soon, Hours; click to narrow), tabs Assigned to me / Reviewing / Reported by me / Involving me, filters (Project, Type, Priority, Status, search, Show completed), **Group by** Project / Status / Priority / Due date, status change inline, row opens the task side panel. "Due" is the task's own due date, otherwise the sprint end date. Kanban tasks carry their own due date; Scrum tasks use the sprint end.
- **Project Settings (3f).** `/project/:projectId/settings`, opened from the sidebar project menu. Cards: Details (name, key read-only because task codes use it, category, end date, description, colour; Save/Reset), Members and roles (role dropdown per member, remove with inline confirm, Add member opens the existing dialog; the Owner is locked and nobody can remove themselves), Boards (rename, delete with confirm, Add board opens the existing dialog), Notifications ("Soon"), Danger zone (owner only, opens the type-the-name Delete dialog). Contributors and Readers see everything read-only with a note. Not built: reordering boards, transferring ownership. Changes stay on the page until reload; Step 4 wires PUT flowtick/projects/{id}, members and boards APIs.
- **Project Invitation (3f).** `/invitation`, public and outside the app shell, on the centred auth card with the 350px logo. Shows the project name and invited email with a Join button. Variants: new user (`?state=new`: button becomes "Create account and join", goes to sign-up) and expired or invalid link (`?state=expired`, or any missing query value). `?state=` exists only for design review and goes in Step 4, where the API decides: `GET flowtick/user/exist`, `POST flowtick/project/member/join` (201 returns the token).
- **Forgot / Reset password (3f, wired in Step 4 section 4).** Same split layout as Login. Forgot: one email field, then a "Check your email" screen with resend; it never says whether the address has an account. Reset (from the email link `?email=&code=`): new and confirm password, the legacy's four rules (8 characters, upper, lower, number) with a strength meter, success screen, and an expired or invalid link screen that offers a new link. Details in the Step 4 checklist.
- **Modals (3f).** All dialogs moved to the compact scale (13px text, 32px fields, 28px buttons, 480px wide) in `components/modals/modals.css`.
- **Task effort fields.** `BoardTask` has optional `dueDate`, `estimateHours`, `spentHours`. The task page sidebar shows Due date and Time tracking (editable estimate, time spent read-only from the Work log, progress bar, over-estimate in amber). All three need new backend fields; Time spent should be the sum of the work log. Helpers are in `lib/taskDates.ts`.
- **Dropdowns and menus.** Every single-choice dropdown is `components/ui/SearchSelect` (select2 style: boxed trigger, teal focus ring, optional search box, icons, colour dots, avatars,
  tags; `block` makes the full-width version used in dialogs). Multi-select filters use `FilterDropdown`, people use `PersonPicker`. Both menus open through `AnchoredMenu` (see Gotchas).
  The only native `<select>` left is the landing contact form's team size.
- **Task types** (`taskTypes` in `lib/taskMeta.ts`, gateway ids) use the legacy icons and colours everywhere: Epic purple bolt, Story light-blue check box, Task blue boxed check,
  Sub-task linked circles, Bug red bug. Sub-tasks are never created from the Backlog or Board create menus (they need a parent).

### Finding a page

Run `npm run dev` and open **http://localhost:5173/dev/pages**. It lists every screen as a clickable link with its route, the legacy page it replaces and its status, including the preview variants (`?state=new|expired|done`) and a read-only Project settings view. It exists in development builds only. **When you add a page or a preview variant, add a row in `src/pages/dev/PagesIndexPage.tsx` and in the table below.**
It also has a **Fixed values (to revisit)** section: values hard-coded because the gateway has no endpoint for them yet (today: project board type ids,
Scrum 1 / Basic 2 / Kanban 3). **When you hard-code another one, add it to `src/pages/dev/fixedValues.ts`.** In Step 4, check that the production build does not serve `/dev/pages`.

### Legacy page → new route

| Legacy (MVC) | New route | Status |
| --- | --- | --- |
| `App/See` (landing) | `/` | Done |
| `Auth/Login`, `Auth/SignUp` | `/auth/login`, `/auth/signup/...` | Done |
| `Forgot/Password`, `Password/Reset` | `/auth/forgot-password`, `/auth/reset-password?email=&code=` | Done, real API (section 4). `/Password/Reset?…` redirects to the new route |
| `Dashboard/Main` | `/dashboard` | Done (`Dashboard/Index` is dead) |
| `Board/Project` | `/project/:projectId/board/:boardId` | Done (`Board/Index`, `Board/Index1`, `Project/Board` are dead) |
| `Project/Backlog` | `/project/:projectId/backlog` | Done (`Project/NewBacklog` is dead, confirmed by the owner) |
| `Task/Detail` | `/task/:taskId` | Done (`Task/View` is empty and dead) |
| `Timesheet/List` | `/timesheet` | Done |
| `User/Profile` | `/profile` | Done |
| (none, new) | `/my-tasks` | Done (real data, Phase 5) |
| `Project/Settings` | `/project/:projectId/settings` | Done (3f). The sidebar "Project settings" item links here; the Create project dialog stays a modal |
| `Project/Invitation` | `/invitation?flowtick=&email=&project=` | Done (3f), same query names as the emailed links |

---

## What's next

### Next: the owner reviews and tests Step 4, then commits. All phases are built (2026-11-27)

**Owner to test** (they change data, so the assistant did not run them live; use a test project):
sign-up, Forgot/Reset (and which address the reset email links to), invitation join; task page writes (comment, attachments, editor images,
child/sub-task, parent, create sprint); Timesheet save; status changes from My Tasks and the Dashboard.

**Phase 6 (cleanup and Phase 1 section 6 wrap-up): what was done**
- `VITE_REQUIRE_AUTH` removed (env file, `env.d.ts`, `lib/env.ts`, `routes/guards.tsx`, Session tools): sign-in is always required.
- Notifications: no endpoint, so the bell opens a "Soon" note instead of sample alerts. `lib/mockShell.ts` deleted (last sample-data file),
  with the sample-only types `UserStats`, `AppNotification`, `TaskComment`, `TaskHistoryEntry`, `WorkLogEntry`.
- `chart.js` and `react-chartjs-2` uninstalled; unused dashboard CSS (87 rules) and `components/ui/InertLink` removed.
- Create task dialog: the description uses the rich-text editor (images are embedded: the task has no id yet).
- `/dev/pages`: every app page marked Done (links that used sample ids now say "open it from the sidebar"); Fixed values now also list task
  types/statuses, sprint states and priority. Confirmed absent from the production build (no dev pages or test-account values in `dist`).
- Stale "design only / sample data" comments updated.

**Still open (needs the backend or the owner)**
- No endpoint: notifications, work log, labels, priority/due date/estimate (kept on screen only), task type change, linked work items,
  member role change/removal, board rename/delete, reopen sprint, dashboard analytics/activity/charts, social login.
- Owner content: landing contact form endpoint, footer contact, Privacy/Terms/Cookie pages, real testimonials and stats, white logo.
- Data oddities seen live: two projects keyed "BHA"; a project with no key; two accounts named "Shahid Ullah" (ids 1 and 24); tasks in
  project 9 that is not in the test account's project list; BHA "Second Sprint" still active after its end date.
- Later polish (README "Design polish"): modal polish pass, per-route page titles, error boundary, route-level code splitting (main JS 832 KB).

**Phase 5 (My Tasks and Dashboard): what was built**
- **My Tasks** reads `GET flowtick/tasks` (all projects in one call; checked live: 211 tasks for the test account). When a task's project is
  loaded in the shared store, that copy is used (sprint, priority). Tiles are **To Do / In progress / In review / Done** (assigned to me; the
  gateway has no due dates or hours, so Overdue, Due soon, Hours, the Due and Spent/Est. columns and "Group by Due date" were removed; an old
  saved "due" grouping falls back to Project). Status changes save at once through `hooks/useSetTaskStatus.ts` (store if the project is loaded,
  else `PUT tasks/{id}/status`; rolls back with an error toast). A row opens the side panel with **`?task=<task id>`** (ids are unique, keys are not);
  the task's project loads when it opens.
- **Dashboard** (`pages/dashboard/useDashboardData.ts`): welcome (open tasks, in progress, reviews waiting for you, done, active sprints,
  projects, my progress %), **Needs attention** (tasks waiting for my review; tasks I reported with nobody assigned), **In progress** (my
  in-progress tasks; ticking marks Done, unticking puts it back), **What's next** (Up next = my To Do, In review, Reported by me), status
  **metric cards** (no trends or sparklines: no history), **My projects** (projects/me) and **Active sprints** (Scrum projects, from
  `GET project/{id}/backlog` `taskStatusCount`: done/all and days left; links to the Backlog).
- Tasks of projects not in `projects/me` are left out of both pages (live: the test account has tasks in project 9, which it is not a member of).
  The user-menu counts still include them.
- **Not shown (no endpoint):** Task analytics (velocity, completion, burndown), Recent activity, My charts (Chart Builder), the Overview
  date-range/project filter and metric trends. Their files were deleted (`dashboardData.ts`, `chartConfig.ts`, `lib/chartSetup.ts`, sections
  ChartBuilderModal, ChartCard, MyCharts, OverviewBar, RecentActivity, Sparkline, TaskAnalytics); restore them from commit `3bbb773` if an
  endpoint appears. `chart.js` and `react-chartjs-2` were uninstalled in Phase 6. Main bundle 873 KB -> 833 KB.
- Status changes from these pages are not tested live (they change data).

**Phase 4 (Timesheet)** is built (2026-11-27), not committed, waiting for the owner's review.

**Phase 4 (Timesheet): what was built** (`api/timesheets.ts`, `useTimesheets()`, `pages/timesheet/TimesheetPage.tsx`)
- `GET ess/timesheets` (checked live): `{ data: [...] }`, this month up to today, **one row per person per day including weekends**; days
  without an entry have id 0 and "Absent" or "Off"; times are UTC and shown in local time (as legacy). The People filter lists whoever the server sent.
- **Rows without a Time-Out show "In progress"**: for those the server's figures are not meaningful (live: hours = the clock-in time).
  Complete rows show the server's Hours/Short/Extra (no complete row existed live, so that display is untested).
- Time-Out is editable once the person has clocked in. While editing, Hours is previewed from the two times; Short/Extra say "on save"
  (the server's rule, e.g. the length of a working day, is not known). Totals for one person sum the server figures.
- **Save sends only the edited rows** (`POST ess/timesheets`, legacy shape: id as text, Time-In as the local time shown, Time-Out converted
  to UTC, server figures echoed, `Action: ""`), then reloads. Legacy also sent partial lists whenever its filter was on. **Not tested live.**
- `pages/timesheet/timesheetData.ts` deleted.

**Phase 3 (work core)** is built (2026-11-27), not committed, waiting for the owner's review.
`npm run build` and `npm run lint` pass again. Nothing was seen in a browser; reads were checked live, writes were not (they change data).

**Phase 3 (work core): what was built**
- `api/work.ts` (project tasks, sprints, sprint membership, every task/sprint write) and `api/taskDetail.ts` (one task with
  comments, history `taskLogs` and children; comments; attachments; watchers). `api/issuedToken.ts` is shared by first-project and invitation join.
- **Shared store** (`components/shell/ProjectDataProvider.tsx`): one TanStack query per project, loaded on demand with `useProjectWork(projectId)`;
  optimistic changes that save through the API and roll back with an error toast. **Tasks are addressed by numeric id**
  (`updateTask(taskId, patch)`, `moveTaskToSprint(taskId, sprintId)`): keys are not unique across projects (live data has **two projects keyed "BHA"**,
  ids 1 and 10, and one with no key). A sub-task's change also updates its parent's sub-task row. After a title/description save the task is reloaded.
  Priority, labels, due date and estimate stay on screen only (no gateway field). Reopen sprint shows "not supported".
- `types/board.ts`: `BoardTask` has `id` and `projectId`; `boardId` is gone. `lib/taskMeta.ts` holds the gateway ids (Epic 1, Story 2, Task 3, Sub-task 4, Bug 5; statuses 1-4).
- **Task page** `/task/:key?project=<id>`: `paths.task(key, projectId)` adds `?project=` (every in-app link does). Without it, every project whose key
  matches the prefix is loaded and searched. Loading, error (retry) and not-found states. Description, comments and history from
  `GET flowtick/tasks/{id}` (`useTaskDetail`); title, description, status, people and epic save through the store.
  Sub-tasks are ordinary tasks on the gateway (keys like `BHA-12`, not `BHA-29.1`), so they open as normal task pages; reviewer and reporter are editable on them now.
  **Type is shown, not editable** (no endpoint; changing it on screen only would silently revert). A task whose parent is a story shows the parent
  as a link instead of the epic picker.
- **Child work items**: every task whose parent is this one, from the loaded project tasks; Add posts `project/{id}/tasks` with `parentId`
  (epic: Story/Task/Bug; others: Sub-task, as legacy).
- **Activity** (`components/task/ActivityFeed.tsx`, page and side panel): real comments (add only, no edit/delete endpoint; the panel's plain text is
  escaped into paragraphs) and history from `taskLogs` (some entries have no user name: shown as "Someone"). **Work log** tab says "Soon" (no endpoint).
- **Attachments**: list, upload one file at a time (10 MB limit), open from the gateway link, remove with an inline confirm. **Editor images**
  (description and comments on the task page) upload to the task's attachments and link by address; if the upload gives no address the image is
  embedded as before.
- **Side panel**: description from the task detail, real activity, saves by id. **Create sprint** waits for the server and stays open on failure; lead from real members.
- Header context, My Tasks lookups and the My Tasks panel/rows use `projectId` and real members.
- `pages/board/boardData.ts` **deleted**.

**Phase 3: not tested live (they change data; please try with a test project)** add comment, upload/remove attachment, editor image upload
(the upload's response address is a guess from legacy: `data.url` or `data.location`), create child/sub-task, change parent, create sprint.


### 3f (built)
Timesheet, Profile, My Tasks, Project Settings, Project Invitation, Forgot/Reset password: all built as design and committed by the owner in `3bbb773` ("Design Implementation Completed").

### 3e review notes (built, awaiting the owner's review)
Built from `Views/Task/Detail.cshtml` and `task-detail.js`. Differences from legacy, on purpose: three priority levels (as everywhere in the new app) instead of five;
the "All" activity tab is a merged feed (legacy left it empty); Labels and Linked work items are disabled with a "Soon" tag (legacy had links that did nothing);
sub-task pages are editable for title, description, status, priority and assignee (reviewer and reporter come from the parent); a sub-task cannot be created from the Backlog row (it needs a parent).
Still to improve later: watchers and @mentions, estimates and due date, labels, linked items, previous/next task arrows, a loading skeleton, per-route page titles.

### Later (not scheduled)
- **One modal polish pass** for all modals (Add member, Add board, Create project, Delete project, Create task, sprint dialogs) so they share one look.

---

## Pending and open items

**Decisions needed from the owner**
- ~~Which rich-text editor~~ decided: TipTap (MIT), free for development and production.
- Backlog (3d) was built with these defaults: block order Active > Planned > Backlog > Completed (collapsed), confirmation dialogs on Start/Complete sprint, drag and drop for rows, Reopen disabled, real priority instead of the legacy hard-coded value, Backlog only for projects with a Scrum board. Say if any should change.
- Task page (3e) defaults: three priority levels, merged "All" activity tab, Labels and Linked items disabled ("Soon"), no sub-task creation from the Backlog row.
- Forgot/Reset password: built in 3f (decided).
- Greeting on the Dashboard uses the first name ("Good morning, Shahid"); the legacy page used the full name.

**Design polish not done yet**
- Contrast check of the muted greys and the very small text sizes, and a keyboard-only walkthrough of the shell, Dashboard and Board. (Focus ring was already made solid and visible.)
- Success messages for the global modals (Add member, Add board, Create project currently close silently) and a page title per route (every tab says the same thing).
- Login, sign-up and landing pages were built in Step 2 and have not been brought to the compact type scale or the 3px input radius used in the app.
- A designed 404 and error page (the not-found page is a placeholder), one empty-state style, tables turning into stacked rows on phones.
- Dashboard: project cards with status, due date and owner (needs real data); loading placeholders (Step 4).
- Ideas, not started: global search (Ctrl+K), show/hide Dashboard sections, dark mode, project search and favourites in the sidebar.

**Future (ideas, no backend yet)**
- **User Settings** (user-menu "Settings", "Soon"): Appearance (theme light/dark/system, density; needs a token and colour pass across the app first), Notification preferences (email and in-app), Account (change password, pairs with Forgot/Reset).
- **Notification centre**: a full page behind the bell's "View all" (unread/all tabs, mark as read, filters, links to the task). Needs a notifications API.
- **Roles and permissions** live per project, so they are "Members and roles" in Project Settings, not a global menu item.

**Content the owner must supply**
Footer address or contact email, real Privacy/Terms/Cookie pages (links are `#`), real testimonials and stats (current ones are placeholders),
a white no-tagline logo for the dark footer, and a real endpoint or mailbox for the landing contact form.

---

## Step 4 checklist (functionality)

**Step 4 progress.** Phase 0 (foundations) is built: TanStack Query (`lib/queryClient.ts`, provider in `App.tsx`), typed request helpers that unwrap the gateway's `{ data }` envelope (`api/http.ts`), error parsing that mirrors the legacy rules (`lib/apiError.ts`: 404 and 409 give one message, other failures give field errors), JWT claims (`lib/jwt.ts`), an app-wide `useToast()` (success and error) and `LoadingPanel`, `ErrorPanel`, `EmptyPanel` (`components/ui/StatePanel.tsx`). Real response shapes are checked against the live gateway endpoint by endpoint, as each one is wired (the gateway was down with "500.30 app failed to start" on the morning of 2026-11-26 and back up that afternoon; if it is down again, build from the legacy code and mark the work untested). How to check: a Node script that loads the app's own modules through Vite (`createServer({ server: { middlewareMode: true }, appType: 'custom' })` + `ssrLoadModule('/src/api/auth.ts')`) and calls the gateway with the test account from `.env.local`; never print tokens. Order after that: 1 Auth, 2 Shell and projects, 3 Work core, 4 Timesheet, 5 Cross-project views, 6 Cleanup. Each phase is reviewed before the next starts.

**Rule: no backend changes.** Everything must work with the gateway exactly as it is (JWT in the login response body, sent as `Authorization: Bearer`, no refresh endpoint, no cookies).

**Phase 1 (Auth), built one section at a time:** 1 Session plumbing (committed), 2 Sign in (committed), 3 Sign-up wizard, 4 Forgot/Reset password and 5 Invitation and 6 Wrap-up (**built, not committed**; 6 was done with Phase 6).

**API reference:** `client/docs/api-catalogue.md` lists every endpoint the legacy app calls (URL, body, response fields, status codes),
read from the legacy code and checked live where safe (GET only). Use it when wiring a page.

- **Sample data:** all removed (Phases 3-6).
- **Dev pages index.** `/dev/pages` is routed only when `import.meta.env.DEV`; checked absent from the production build. The `?state=` previews are gone.
  The only `TODO (Step 4)` left is the landing contact form (needs an endpoint or mailbox from the owner).
- **Auth: how the session works (Phase 1, section 1).**
  - **Token storage** (`lib/auth.ts`, the only code that touches the token). The app reads the token from memory; storage is a copy for reloads.
    "Remember me" ticked: `localStorage`; not ticked: `sessionStorage` (gone when the browser closes). Never both. Key `flowtick.session`
    (the legacy `accessToken` key is removed if found). Expired or unreadable stored tokens are dropped at start-up.
    Why browser storage: an httpOnly cookie would be safer but needs backend changes, which are ruled out. The defence is keeping foreign
    scripts off the page: all rich text goes through `lib/richText.ts` (`RichHtml` is the only `dangerouslySetInnerHTML`), no third-party
    scripts, and a strict Content-Security-Policy added to production builds by `vite.config.ts`.
  - **Tabs** share the session over a `BroadcastChannel` (`flowtick.auth`): a new tab asks the open tabs for it (waits up to 250 ms), and
    signing in or out in one tab updates all of them.
  - **Session state** for React: `SessionProvider` (in `App.tsx`) and `useSession()` give `ready`, `user` (id, name, email from the JWT claims),
    `expired` and the prompt state. It empties the TanStack Query cache when the session ends or a different person signs in.
  - **Expiry and 401.** There is no refresh endpoint, so a session lasts until the token's `exp`. A timer (re-checked when the tab becomes visible)
    or a 401 on a call that sent the token opens the **Session expired** prompt (`components/shell/SessionExpiredModal.tsx`, in the app shell).
    "Sign in again" goes to `/auth/login?redirect=<page>` and keeps the person's saved filters; "Not now" keeps the page open.
    A 401 on a call without a token (e.g. a wrong password) is a normal error for the page.
  - **Sign out** (`hooks/useSignOut.ts`, used by the user menu) clears the token in every tab and the person's saved `flowtick.*` filters
    (layout preferences such as the collapsed sidebar stay). If a different person signs in on the same browser, the previous person's filters are cleared.
  - **Route guards** (`routes/guards.tsx`): `RequireAuth` wraps the app shell (signed out: to Sign in with `?redirect=`); `RedirectIfSignedIn`
    wraps the login page. `lib/redirect.ts` only follows `?redirect=` to pages inside the app (never another site or the auth pages).
  - **Sign-in is always required** (the development switch was removed in Phase 6). `/dev/pages` has **Session tools**: fake tokens
    (Remember me, this session, expires in 20 s) and sign out, to try expiry and the guards without the server.
  - **Sign in (Phase 1, section 2).** `api/auth.ts` `login()` posts `{ email, password, remember }` to `flowtick/auth/login`. Live response (checked 2026-11-26):
    `{ name, access_token, expires_in, refresh_token, refresh_expires_in, token_type: "Bearer", is_admin }`, not wrapped in `{ data }`. The JWT lasts
    **4 hours** with or without `remember`; "Remember me" only decides whether it survives closing the browser. Errors: **401** `{ error }` for a wrong
    password ("Invalid email or password") and for an unknown email ("Email not found"). The page shows one message, "Incorrect email or password.",
    for both, so it does not reveal which addresses have accounts, and puts the cursor back in the password field. **422** `{ errors: { Email: ... } }`
    is shown under the field. Network and 5xx errors show a banner. On success it goes to `?redirect=` (checked by `safeRedirect`) or Home.
    Gateway CORS allows any origin. `refresh_token` is ignored and never stored: no refresh endpoint is known (the legacy app never used it).
    If the gateway already has one, it could renew sessions without any backend change; ask the backend owner.
  - **Sign-up wizard (Phase 1, section 3).** Calls in `api/signup.ts`, ported from legacy `wwwroot/js/FunctionalityJS/Auth/SignUp/*.js`. No call needs a token.
    - **Email:** `POST flowtick/email/verification { email }`. A 409 shows the server's message with a "Sign in instead?" link (the email is passed to
      Sign in in router state, not in the URL). Sending a code restarts the wizard (the name is kept if the email is the same).
    - **Verify:** `POST flowtick/email-code/verification { email, code }`. 404/409 show "That code is incorrect or has expired" (the server's own 404 text
      says whether the email is registered, so it is not shown). Resend calls the send endpoint again (30 s cooldown).
    - **Account:** `POST flowtick/auth/register { email, code, fullName, password, userWorkTypeId: null, userWorkTypeRoleId: null }` → 201, no token.
      The password must meet the four legacy rules (shared with Reset password: `lib/passwordRules.ts`, `components/auth/PasswordStrength.tsx`).
    - **Work type, then role** (one route, two screens, like legacy): cards from `GET flowtick/work/types` and `GET flowtick/work-type/roles/{id}`
      (public, `{ data: [{ id, name, description, icon }] }`, checked live 2026-11-27: 10 types, 10 roles each). Each choice is saved by calling
      **register again** with the same email, code and password plus the ids (that is how the legacy app does it). Skip is allowed on both screens.
    - **Project:** `POST flowtick/projects { name, key, email, boardTypeId }` (Kanban 3, the default, or Scrum 1; Basic 2 is hidden in legacy too). The 201 body
      carries `token.accessToken` at the top level (legacy), which signs the person in (this browser session only, no "Remember me") and opens the Dashboard.
      **`key` is required by the gateway** (422 "The Key field is required.", found by the owner 2026-11-27) although no legacy page sends it; the screen
      suggests one from the name (initials for several words, `Marketing Website` → `MW`; first 3 letters for one word, `Marketing` → `MAR`;
      2 to 10 letters or numbers, editable; the suggestion stops once the person edits the key) and shows a server `key` error under the field.
      The in-app Create project dialog will need the key too (Phase 2). Description is not collected (belongs in Project settings).
      **"I'll do this later"** signs in with `login()` using the password still in memory; if it is gone (page refreshed) or sign-in fails, it opens
      Sign in with the email filled in and "Your account is ready. Sign in to continue."
    - **Where things live:** the code sits in `sessionStorage` with the wizard progress (short-lived; cleared when the wizard ends) so a refresh keeps the step.
      The password is **memory only** (`SignUpFlow` ref). After a refresh past the account step it is gone, so the work type screen is skipped and
      the person lands on the project step (work type is optional).
    - Signed-in visitors opening `/auth/signup` are sent to the Dashboard (`RedirectIfSignedIn`).
    - **Checked live:** work types, roles, and a wrong code (404). **Not checked live yet** (they send email or create an account): sending a code, a correct
      code, register, creating the project, and the 409 text. They follow the legacy code; test them with a throwaway address.
    - Not in this section: sign-up from an invitation (legacy fills `?email=` and returns to the invitation page after register) is section 5.
  - **Forgot / Reset password (Phase 1, section 4).** `forgotPassword` and `resetPassword` in `api/auth.ts`, ported from legacy `Views/Forgot/Password.cshtml`
    and `Views/Password/Reset.cshtml`.
    - **Forgot:** `POST flowtick/auth/forgot-password { email }` → 200. An unknown address answers **409 `"Email(x) does not exist"`** (checked live
      2026-11-27); the page treats it as sent and always shows "Check your email" ("If an account exists for…"), so it cannot reveal who has an account
      (same rule as Sign in; owner approved). Network and 5xx errors are shown. "Send it again" calls the endpoint again (30 s cooldown).
    - **Reset:** `PUT flowtick/auth/reset-password { email, code, password }` → **204** shows "Password updated" (Go to sign in, email filled in);
      **404 or 409** shows "This reset link has expired" with "Request a new link"; a 422 `password` error shows under the field. A link without
      email or code shows "This reset link is not valid".
    - The text no longer promises "24 hours" (the real expiry is unknown): "The link works once and expires after a while."
    - **Legacy link:** `/Password/Reset?email=&code=` redirects to `/auth/reset-password` with the query (`routes/LegacyRedirect.tsx`), so emails that
      point at the legacy address keep working. Not yet confirmed which address the email uses (owner is testing).
    - The `?state=done|expired` previews are removed.
  - **Sign-in 401 messages (checked 2026-11-27).** Unknown email: "Email not found". Wrong password: "Invalid email or password". "Invalid User" was
    returned for a disabled account and for an unfinished sign-up (account registered, first project never created), whatever the password.
    The page shows "Incorrect email or password." for all of them. Email matching on the gateway is **case-sensitive** (capitals give "Email not found").
    The owner reports the "Invalid User" case was **resolved on the backend** (2026-11-27). A frontend fallback was planned but **not built**: a neutral
    message for "Invalid User", a dev-only line with the server's reason, and emails retried and saved in lowercase. Build it only if the owner asks.
    **Open security question for the backend developer:** the legacy code suggests `POST flowtick/projects` returns a sign-in token from just an
    email; not tested.
  - **Invitation (Phase 1, section 5, built 2026-11-27 with the assistant's recommendations).** `api/invitation.ts`.
    `/invitation?flowtick=&email=&project=` checks `GET flowtick/user/exist?email=` → Join or Create account and join. Join:
    `POST flowtick/project/member/join { email, code }` → 201 `token.accessToken`, signed in for this session, then Dashboard; 404/409 →
    "This invitation is no longer valid". New account: sign-up with the invited email locked (wizard state `invite`, "Use a different email"
    drops it; social buttons hidden), after the Account step back to the invitation ("Your account is ready") to click Join (no auto-join).
    Signed in as someone else: a note; for the new-account case a Sign out button first. Legacy `/Project/Invitation?…` redirects. Previews removed.
    A successful join is not tested live.
- **Phase 2, shell and projects (built 2026-11-27, not committed; built and linted cleanly).**
  - `api/projects.ts` (projects/me mapping, details, members, roles, create/update/delete project, invite, create board), `api/user.ts`
    (profile), `api/myTasks.ts` (`flowtick/tasks`), `hooks/queries.ts` (shared query keys and hooks; calls run only when signed in).
  - Shell: real user (profile, else JWT claims) and projects; `projectsStatus` and `reloadProjects()` in `useShell()`; sidebar loading,
    error and empty states; `components/shell/ProjectGate.tsx` for pages that look up a project.
  - User menu: avatar colour from the profile; counts Open / In review / Done from `flowtick/tasks` ("Overdue" dropped: no due dates).
  - Dialogs: Add member (real roles and members, skips existing emails, invite with `email: string[]`), Add board, Create/Update project
    (edit loads the details first), Delete project (`DELETE flowtick/projects/{id}` is a guess: no legacy call; 404/405 says "not available").
  - Profile page loads and saves (`PUT flowtick/user/profile/{id}`), updating the shell.
  - Project settings: details load and save; members and boards are real. **No endpoint** for member role change/removal or board
    rename/delete: shown as "Soon".
  - Not done in Phase 2: notifications (no endpoint; still sample), Dashboard sections.
    User name and id come from the JWT claims (`.../identity/claims/name` and `.../nameidentifier`) or `GET flowtick/user/profile`.
- **API gateway:** `https://flowtick-gateway.runasp.net/api/` (axios client in `src/lib/api.ts`, Bearer token added automatically).
  Endpoints seen in the legacy code so far:
  `auth/login`, `auth/register`, `email/verification`, `email-code/verification`, `work/types`, `work-type/roles/{id}`,
  `projects`, `projects/me`, `projects/{id}` (GET/PUT), `project/roles`, `project/{id}/members`, `project/member/invite`, `project/member/join`,
  `project/{id}/boards` (POST: name, description, type), `project/{id}/sprints`, `project/{id}/sprint/{sprintId}/tasks/{scrum|kanban}`, `project/{id}/tasks` (POST),
  `tasks`, `tasks/{id}` (GET), `tasks/{id}/status`, `/assignee`, `/reporter`, `/reviewer`, `/parent`, `/child`,
  `task/types`, `task/statuses`, `sprint/statuses`, `task/{id}/watchers`, `task/{id}/comments`, `task/{id}/attachments`,
  `user/profile` (GET) and `user/profile/{userId}` (PUT: fullName, colorCode).
- **No legacy endpoint exists for:** dashboard stats and trends, analytics, activity feed, sprints summary, "needs attention", "my tasks today",
  saved charts, notifications, user task counts, and creating/renaming/reordering board columns (columns are the shared task statuses).
  Those widgets need new backend work or should be dropped.
- **Done in Step 4:** drag-and-drop persistence, image upload and attachments, toasts. **Not done:** social login (no backend), route-level code
  splitting (main JS bundle about 832 KB after removing Chart.js; the editor is already a separate lazy chunk), an error boundary.

---

## Structure

```
src/
  api/               http.ts (helpers that unwrap { data }), auth, signup, invitation, issuedToken, projects, user, myTasks, work (tasks, sprints),
                     taskDetail (task, comments, attachments, watchers), timesheets
  assets/logo/       flowtick.svg (full), flowtick-round.svg, white logo, logo.png
  components/
    auth/            OtpInput, PasswordField, StepProgress, SocialButtons, split/center layouts,
                     SessionProvider + sessionContext (useSession: user, expiry, Session expired prompt state)
    modals/          global modals + ModalHost (mounted only while open), ModalHeader, roleMeta
    shell/           Sidebar, Header, UserMenu, NotificationsMenu, ProjectMenu, Tip, ShellProvider/shellContext, usePageContext,
                     ProjectDataProvider/projectDataContext (shared tasks and sprints store)
    task/            ActivityFeed (side panel + task page), RichEditor (TipTap) / LazyRichEditor / RichHtml, CSS
    ui/              SHARED KIT: Card, Pill/Count, ProjectKey, Avatar/AvatarStack/ProjectTile, SegTabs, StatePanel (loading/error/empty),
                     FilterDropdown, PersonPicker, SearchSelect, AnchoredMenu, AppToast, ui.css (also .ui-table, .ui-progress, .ui-select)
  hooks/             queries (shared TanStack queries and keys), useMemberOptions, useSetTaskStatus, useIsMobile, useScrollEffects, useSignOut
  layouts/           AppLayout (+ app-shell.css, mounts SessionExpiredModal), AuthLayout, PublicLayout
  lib/               env (+ feature switches), api (axios, Bearer, 401 hook), auth (token store: memory + storage + tab sync), jwt (claims),
                     redirect (safe ?redirect=), apiError, passwordRules, queryClient, format (cx, getInitials), projects (board helpers),
                     richText (sanitizer), taskMeta (gateway type/status ids), taskDates, time
  pages/             landing, auth, dashboard, board, backlog, task, timesheet, user, dev (pages index + Session tools), NotFoundPage
  routes/            router.tsx, paths.ts (route builders), guards.tsx (RequireAuth, RedirectIfSignedIn)
  styles/            tokens.css (colours, scrollbar), global.css (Bootstrap mapping, focus, tooltip, selection, reduced motion)
  types/             project, user, board, signup
```

## Conventions (keep these)

- **Use the shared kit** in `components/ui/` for any new page. Do not re-create cards, pills, avatars, project chips or tabs per page.
  A size or colour change belongs in `ui.css` so it changes everywhere.
- **Colours come from `styles/tokens.css`** (`--ft-*`). Brand: teal `#0f766e`, cyan accent `#0891b2`, font Inter (JetBrains Mono for task keys).
  One accent colour; use colour only for meaning (green good, red bad or high priority, amber medium, project and person colours as identifiers).
- **Compact type scale** (the owner likes small, business-app sizes and gives exact px values): sidebar and nav 12px, breadcrumb 10px, tables and cards 10 to 13px.
  Apply the exact value the owner gives; mention readability only briefly. Digits use tabular figures.
- **Inputs have a 3px radius** in the app shell and modals.
- **Dropdowns:** use `SearchSelect` for any single choice (add `searchable={false}` for short lists, `block` in forms). Do not add native `<select>` elements.
- **Data** comes from the gateway through `api/*` and TanStack Query (`hooks/queries.ts`). Tasks and sprints of a project are read and changed only
  through `useProjectData()`, **by numeric task id** (keys are not unique across projects). Task links use `paths.task(key, projectId)`.
- **State in the URL where it helps:** `?q=` (header search), `?task=` (open task panel). Filters and sprint choice persist per board in `localStorage`.
- **Modals** render only while open (their form state starts fresh each time). They are `react-bootstrap` modals with the shared `ModalHeader`.
- **Names.** Whenever a person's name is needed in UI copy or examples use **Shahid Ullah** (full) or **Shahid** (first). Example emails stay on `example.com`.
- **TypeScript is strict** (`erasableSyntaxOnly`, `verbatimModuleSyntax`): no enums or parameter properties, use `import type`.

### Gotchas we already hit

- **`react-bootstrap` `Dropdown`: do not pass `align`** when using `popperConfig={{ strategy: 'fixed' }}`. With `align` set it skips its positioning engine and the menu lands in a corner of the window.
- **`react-bootstrap` `Dropdown.Toggle`: props you pass replace its own `onClick`** (`{...toggleProps, ...props}`), so `onClick={stop}` on the toggle stops the menu opening. Put stop handlers on a wrapper instead.
- **Menus inside tables, panels and draggable rows use `components/ui/AnchoredMenu`** (a portal placed from the button's rectangle; it joins the enclosing `.offcanvas`/`.modal` so their focus trap leaves the search box alone). `SearchSelect` (select2-style) and `PersonPicker` are built on it. The popper-positioned Dropdown opened in the top-left corner inside the Backlog table.
- **Overflow wrappers around tables** (`.bl-tablewrap`, `.td-tablewrap`) must set `overflow-y: hidden` next to `overflow-x: auto`; `overflow-x` alone makes the wrapper scroll vertically and every card shows its own scrollbar.
- **Rich text is stored as HTML.** Always show it through `RichHtml` (it runs `sanitizeHtml`), never with raw `dangerouslySetInnerHTML`.
- **Double scrollbar.** `.ft-app` is `overflow: hidden` and `.ft-app__content` is `position: relative`, so Bootstrap's absolutely positioned `.visually-hidden` text cannot stretch the window. Toasts use `containerPosition="fixed"`.
- **The Board fills the content area with `position: absolute; inset: 0`** so the columns, not the page, scroll. Column scrollbars are 3px wide (Chrome/Edge); the rest of the app uses the global thin teal scrollbar.
- **Cards inside a draggable area:** menus and the assignee picker stop pointer events from bubbling so they do not start a drag; a drop ends with a click, which the board ignores for 250 ms.
- **Reduced motion** is handled globally (`global.css`), and charts check the setting themselves.
- **`lib/jwt.ts` must not import `lib/auth.ts`** (auth imports jwt; a cycle breaks start-up). jwt is a pure decoder: pass it the token.
- **Never read or write the token outside `lib/auth.ts`.** Pages use `useSession()`; API calls get the header from `lib/api.ts`.
- **Editing through the shell:** `node -e '...'` breaks on apostrophes, and backslashes inside heredocs or `-e` strings can be dropped
  (this silently broke a regex and a test input). Use the Edit tool, or put the script in a file and run it.
- A hard refresh (Ctrl+Shift+R) is often needed to see CSS changes; restart `npm run dev` if the owner reports "nothing changed".

## Working agreement

1. **Plan first.** For every step, read the legacy views, share a plan (what is there, what will be built, decisions needed) and wait for approval before writing code.
2. **Design before functionality.** Steps 1 to 3 are design with sample data; Step 4 adds the API.
3. **Do not drop legacy UI silently.** If something is removed or changed (the owner liked the legacy user menu), say so and ask first.
4. **Explain visual judgment calls** in the summary so they are easy to revert.
5. Verify with `npm run build`, `npm run lint` and a server-side render check, then say plainly that nothing was seen in a browser.
6. **No backend changes.** The client must work with the gateway exactly as it is. If something truly needs the backend, say so and offer a
   frontend-only option or drop the feature.
7. **Step 4 goes in small sections.** Plan the section, build it, verify against the live gateway, update this README, then stop for review.
   The owner commits between sections.
