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
| `VITE_REQUIRE_AUTH`        | Development only. `false` (set in `.env.development` for now) lets the sample-data pages open without signing in. Production always requires sign-in |

Personal overrides go in `.env.local` (gitignored). Only `VITE_`-prefixed variables reach the browser, so never put secrets in these files.
`.env.local` also holds a **test account** for checking the real API from scripts: `FLOWTICK_TEST_EMAIL` and `FLOWTICK_TEST_PASSWORD`
(no `VITE_` prefix, so they never reach the bundle). Use it only for safe calls (sign in, reads); ask the owner before anything that creates or changes data.
Values are read in one place, `src/lib/env.ts`, which throws if one is missing.

---

## Where we are

**Design (Steps 1 to 3) is done. Step 4 (real API) is in progress: Phase 0 foundations and Phase 1 sections 1 and 2 (session, Sign in) are built.**
Sign in calls the real API; every other page still runs on sample data.
Nothing has been visually checked by the assistant (no browser available): the checks used are `npm run build`, `npm run lint`,
logic tests run with Node, and calls to the live gateway with the test account. The owner reviews every page in the browser and sends changes.
Last commit by the owner: `3bbb773` (design complete). Phase 1 sections 1 and 2 are **not committed yet** (owner commits after review).

| Step | What | Status |
| --- | --- | --- |
| 1 | Scaffold, env, API client, route skeleton | Done |
| 2 | Landing `/`, login, 5-step sign-up wizard | Done (design only) |
| 3a | App shell: sidebar, header, global modals | Done |
| 3b | Dashboard `/dashboard` | Done |
| 3c | Board `/project/:projectId/board/:boardId` + task side panel | Done. Owner approved the side panel (keep it; improve later, see 3e) |
| 3d | Backlog `/project/:projectId/backlog` + sprint dialogs | Done (owner feedback applied: themed selects, menus, no inner scrollbars) |
| 3e | Task detail full page `/task/:taskId` | Done, **waiting for the owner's review** |
| 3f | Timesheet, Profile, My Tasks, Project Settings, Project Invitation, Forgot/Reset password | Done (committed in `3bbb773`) |
| 4 | Functionality: API, auth guards, real data | In progress: Phase 0 done; Phase 1 (Auth) sections 1 (session) and 2 (Sign in) built, section 2 **waiting for review** |

### What exists, by area

- **Landing and auth (Step 2).** Landing `/` (one component per section under `pages/landing/sections`, styles scoped under `.lp`).
  `/auth/login` and the sign-up wizard `/auth/signup` → `verify` → `account` → `work-type` → `project`
  (state in `pages/auth/signup/SignUpFlow.tsx`, kept in `sessionStorage` key `flowtick.signup`; the password is never stored).
  Forgot and reset password pages were built in 3f. Logo sizes must match the legacy app (350px on auth pages, 200px in the sidebar).
- **App shell (3a).** Collapsible sidebar (project and board tree, "Soon" items for My Tasks and Reports), mobile drawer below 820px,
  header (one-line breadcrumb, search, Board/Backlog toggle, notifications, user menu), and global modals
  (Add member, Add board, Create/Update project, Delete project). Header and the sidebar logo row are both 56px. Header controls are 28px.
  The user menu was redesigned in 3f at the owner's request: white card with avatar, role and email, a quiet stats strip (overdue turns red), then My profile and Sign out. All legacy items are kept except Permissions, and Appearance, which were removed (roles are per project and will live in Project Settings as "Members and roles"; Appearance (theme, density) will become a section of Settings) (My Tasks, Notifications and Settings show a "Soon" tag until their pages exist).
  Clicking a project opens its only board, or its first Scrum board; with several boards and none Scrum it just expands.
- **Dashboard (3b).** Order is "what needs me first": welcome card, **Needs attention**, **My tasks today** (table) and **What's next**,
  then an **Overview** bar (project and date-range filters, design only), four metric cards with sparklines, My projects, Active sprints,
  Task analytics, Recent activity, My charts (Chart Builder modal with six chart types; saving only adds a card on screen).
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
  (formatted text, **Edit** opens the editor with Save/Cancel), attachments (drop area, design only), **Child work items** (an epic's tasks, or any other task's sub-tasks, with an add row),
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
- **Forgot / Reset password (3f).** Same split layout as Login. Forgot: one email field, then a "Check your email" screen with resend; it never says whether the address has an account. Reset (from the email link `?email=&code=`): new and confirm password, the legacy's four rules (8 characters, upper, lower, number) with a strength meter, success screen, and an expired or invalid link screen that offers a new link. `?state=expired|done` is for design review only and goes in Step 4 (`POST flowtick/auth/forgot-password`, `PUT flowtick/auth/reset-password` where 204 is done and 404 or 409 is expired).
- **Modals (3f).** All dialogs moved to the compact scale (13px text, 32px fields, 28px buttons, 480px wide) in `components/modals/modals.css`.
- **Task effort fields.** `BoardTask` has optional `dueDate`, `estimateHours`, `spentHours`. The task page sidebar shows Due date and Time tracking (editable estimate, time spent read-only from the Work log, progress bar, over-estimate in amber). All three need new backend fields; Time spent should be the sum of the work log. Helpers are in `lib/taskDates.ts`.
- **Dropdowns and menus.** Every single-choice dropdown is `components/ui/SearchSelect` (select2 style: boxed trigger, teal focus ring, optional search box, icons, colour dots, avatars,
  tags; `block` makes the full-width version used in dialogs). Multi-select filters use `FilterDropdown`, people use `PersonPicker`. Both menus open through `AnchoredMenu` (see Gotchas).
  The only native `<select>` left is the landing contact form's team size.
- **Task types** (`taskTypes` in `pages/board/boardData.ts`) use the legacy icons and colours everywhere: Epic purple bolt, Story light-blue check box, Task blue boxed check,
  Sub-task linked circles, Bug red bug. Sub-tasks are never created from the Backlog or Board create menus (they need a parent).

### Finding a page

Run `npm run dev` and open **http://localhost:5173/dev/pages**. It lists every screen as a clickable link with its route, the legacy page it replaces and its status, including the preview variants (`?state=new|expired|done`) and a read-only Project settings view. It exists in development builds only. **When you add a page or a preview variant, add a row in `src/pages/dev/PagesIndexPage.tsx` and in the table below.** In Step 4, check that the production build does not serve `/dev/pages`.

### Legacy page → new route

| Legacy (MVC) | New route | Status |
| --- | --- | --- |
| `App/See` (landing) | `/` | Done |
| `Auth/Login`, `Auth/SignUp` | `/auth/login`, `/auth/signup/...` | Done |
| `Forgot/Password`, `Password/Reset` | `/auth/forgot-password`, `/auth/reset-password?email=&code=` | Done (3f) |
| `Dashboard/Main` | `/dashboard` | Done (`Dashboard/Index` is dead) |
| `Board/Project` | `/project/:projectId/board/:boardId` | Done (`Board/Index`, `Board/Index1`, `Project/Board` are dead) |
| `Project/Backlog` | `/project/:projectId/backlog` | Done (`Project/NewBacklog` is dead, confirmed by the owner) |
| `Task/Detail` | `/task/:taskId` | Done (`Task/View` is empty and dead) |
| `Timesheet/List` | `/timesheet` | Done |
| `User/Profile` | `/profile` | Done |
| (none, new) | `/my-tasks` | Done (design only) |
| `Project/Settings` | `/project/:projectId/settings` | Done (3f). The sidebar "Project settings" item links here; the Create project dialog stays a modal |
| `Project/Invitation` | `/invitation?flowtick=&email=&project=` | Done (3f), same query names as the emailed links |

---

## What's next

### Next: Step 4, Phase 1 section 3, the sign-up wizard (plan first)
1. The owner reviews Phase 1 sections 1 (session) and 2 (Sign in) and commits them.
2. **Section 3, sign-up wizard** (`pages/auth/signup/*`, each step has a `TODO (Step 4)`): share a plan and wait for approval. Legacy JS is in
   `wwwroot/js/FunctionalityJS/Auth/SignUp/`. Calls: `POST flowtick/email/verification` (send code), `POST flowtick/email-code/verification`
   `{ email, code }`, `POST flowtick/auth/register` `{ email, fullName, password }`, `GET flowtick/work/types`, `GET flowtick/work-type/roles/{id}`,
   `POST flowtick/projects` (legacy `project.js` reads the token from `token.accessToken` in that response). Check each response shape against the live
   gateway first, but **registering creates a real account and sends real email: ask the owner** for a throwaway address or permission before calling these.
3. Then section 4 (Forgot/Reset password), 5 (Invitation), 6 (wrap-up: remove `?state=` previews, README, `/dev/pages`), each reviewed separately.
4. After Phase 1: Phase 2 (shell and projects: real user in the header and user menu, `projects/me` in the sidebar), then 3 Work core, 4 Timesheet,
   5 Cross-project views, 6 Cleanup.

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

**Phase 1 (Auth), built one section at a time:** 1 Session plumbing (built), 2 Sign in (**built, waiting for review**), 3 Sign-up wizard, 4 Forgot/Reset password, 5 Invitation, 6 Wrap-up.

- **Remove the sample data** and wire real calls. Files to delete: `src/lib/mockShell.ts`, `src/pages/dashboard/dashboardData.ts`, `src/pages/board/boardData.ts`.
- **Dev pages index.** `/dev/pages` is routed only when `import.meta.env.DEV`. Confirm it is absent from the production build, and remove the `?state=` preview variants it links to (invitation and reset password).
  Every `TODO (Step 4)` comment marks a call site. Search for it.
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
  - **Development switch:** `VITE_REQUIRE_AUTH=false` in `.env.development` lets the pages still on sample data open without a session.
    Production builds always require sign-in. `/dev/pages` has **Session tools**: fake tokens (Remember me, this session, expires in 20 s), sign out,
    and "Force on in this tab" to try the guards. Remove `VITE_REQUIRE_AUTH=false` once the pages are wired.
  - **Sign in (Phase 1, section 2).** `api/auth.ts` `login()` posts `{ email, password, remember }` to `flowtick/auth/login`. Live response (checked 2026-11-26):
    `{ name, access_token, expires_in, refresh_token, refresh_expires_in, token_type: "Bearer", is_admin }`, not wrapped in `{ data }`. The JWT lasts
    **4 hours** with or without `remember`; "Remember me" only decides whether it survives closing the browser. Errors: **401** `{ error }` for a wrong
    password ("Invalid email or password") and for an unknown email ("Email not found"). The page shows one message, "Incorrect email or password.",
    for both, so it does not reveal which addresses have accounts, and puts the cursor back in the password field. **422** `{ errors: { Email: ... } }`
    is shown under the field. Network and 5xx errors show a banner. On success it goes to `?redirect=` (checked by `safeRedirect`) or Home.
    Gateway CORS allows any origin. `refresh_token` is ignored and never stored: no refresh endpoint is known (the legacy app never used it).
    If the gateway already has one, it could renew sessions without any backend change; ask the backend owner.
  - **Still to do in Phase 1:** register/verify (3), forgot/reset (4), invitation (5); see `TODO (Step 4)` in the auth pages.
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
- **Other Step 4 work:** drag-and-drop persistence (`PUT tasks/{id}/status`), image upload in `RichEditor.insertImages` and the attachments list, file uploads, toasts, social login wiring,
  route-level code splitting (the main JS bundle is about 873 KB, 272 KB gzipped, mostly Chart.js and the app itself; the editor is already a separate lazy chunk), an error boundary.

---

## Structure

```
src/
  api/               http.ts (get/post/put/patch/delete helpers that unwrap { data }), auth.ts (login); one file per area as Step 4 goes on
  assets/logo/       flowtick.svg (full), flowtick-round.svg, white logo, logo.png
  components/
    auth/            OtpInput, PasswordField, StepProgress, SocialButtons, split/center layouts,
                     SessionProvider + sessionContext (useSession: user, expiry, Session expired prompt state)
    modals/          global modals + ModalHost (mounted only while open), ModalHeader, roleMeta
    shell/           Sidebar, Header, UserMenu, NotificationsMenu, ProjectMenu, Tip, ShellProvider/shellContext, usePageContext,
                     ProjectDataProvider/projectDataContext (shared tasks and sprints store)
    task/            ActivityFeed (side panel + task page), RichEditor (TipTap) / LazyRichEditor / RichHtml, CSS
    ui/              SHARED KIT: Card, Pill/Count, ProjectKey, InertLink, Avatar/AvatarStack/ProjectTile, SegTabs,
                     FilterDropdown, PersonPicker, SearchSelect, AnchoredMenu, AppToast, ui.css (also .ui-table, .ui-progress, .ui-select)
  hooks/             useIsMobile, useScrollEffects, useSignOut
  layouts/           AppLayout (+ app-shell.css, mounts SessionExpiredModal), AuthLayout, PublicLayout
  lib/               env (+ feature switches), api (axios, Bearer, 401 hook), auth (token store: memory + storage + tab sync), jwt (claims),
                     redirect (safe ?redirect=), apiError, queryClient, chartSetup, format (cx, getInitials), projects (board helpers),
                     richText (sanitizer), time, mockShell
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
- **Sample data** lives in three files (see Step 4) and every use is marked `TODO (Step 4)`. Tasks and sprints are read and changed only through `useProjectData()`.
- **State in the URL where it helps:** `?q=` (header search), `?task=` (open task panel). Filters and sprint choice persist per board in `localStorage`.
- **Modals** render only while open (their form state starts fresh each time). They are `react-bootstrap` modals with the shared `ModalHeader`.
- **Names.** Whenever a person's name is needed in UI or sample data use **Shahid Ullah** (full) or **Shahid** (first). Mock emails stay on `example.com`.
  The sample team (`lib/mockShell.ts`) is Shahid Ullah, Muhammad Nauman, Aman Ullah, Arif Ur Rehman, M. Zeb, Samar Gul and Usman Said.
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
