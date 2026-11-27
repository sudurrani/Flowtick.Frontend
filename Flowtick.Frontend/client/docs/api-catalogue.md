# Flowtick gateway API catalogue

What the legacy MVC app calls, read from its code (2026-11-27), plus what was checked live with the test account
(GET calls only, marked **live**). Use this when wiring a page; the legacy code is a guide, not proof of the
current contract (the gateway has already drifted once: `POST flowtick/projects` now requires `key`).

All URLs are relative to `VITE_API_BASE_URL` (`https://flowtick-gateway.runasp.net/api/`). Bodies are JSON.
Most responses are wrapped as `{ data: ... }` (`api/http.ts` unwraps). Legacy success codes: GET 200, POST 201,
PUT/DELETE 204. Errors: 401 `{ error }`, 404/409 `{ error }`, 422 `{ errors: { Field: [...] } }`.

## Fixed lists (live)
| Endpoint | Values |
|---|---|
| `GET flowtick/task/statuses` | 1 ToDo, 2 In Progress, 3 Review, 4 Done (`{ id, description }`) |
| `GET flowtick/task/types` | 1 Epic, 2 Story, 3 Task, 4 Sub-task, 5 Bug (`{ id, description, icon: "bi bi-…", iconCSS: "style=\"color:…\"" }`) |
| `GET flowtick/sprint/statuses` | 1 Active, 2 Planned, 3 Completed |
| `GET flowtick/project/roles` | 1 Owner, 2 Admin, 3 Contributor, 4 Reader |
| Board types (no endpoint) | Scrum 1, Basic 2 (hidden), Kanban 3 |

## Auth and sign-up
See `client/README.md`, Step 4 checklist (login, register, email verification, forgot/reset, invitation).

## User and projects (live reads)
- `GET flowtick/user/profile` → `{ id, fullName, colorCode, email }`. `PUT flowtick/user/profile/{userId}` `{ fullName, colorCode }` → 204.
- JWT claims: `nameidentifier` (user id), `name`, `emailaddress`, `exp`, `iss`, `aud`.
- `GET flowtick/projects/me` (answers **201**) → `[{ id, name, description, color|null, key, role: { id, name }, boards: [{ id, name, description, type: "Kanban"|"scrum" }], sprints: [{ id, name, description, start, end, status: { id, description } }], users: [{ fullName, colorCode }] (no ids), totalTasks, completedTasks }]`.
- `GET flowtick/projects/{id}` → `{ id, name, description, key, color, category, endDate ("0001-01-01" when unset) }`.
- `GET flowtick/project/{id}/members` → `[{ userId, user (name), email, colorCode (hex or CSS gradient), roleId, role, status ("Pending"…) }]`.
- `GET flowtick/project/{id}/boards` → **404** (no list endpoint; boards come with `projects/me`).

## Project management (legacy modal partials under `Views/Shared/PartialViews/Modal/`)
- Create `POST flowtick/projects` → 201: `{ name, key (gateway requires it), description, color ("rgb(r, g, b)"), category ("Software development"|"Design"|"Marketing"|"Operations"|"Other"), projectLeadId|null, endDate "yyyy-MM-dd"|null }`. No board type: boards are separate.
- Update `PUT flowtick/projects/{id}` → 204, same body (the Settings page sends `{ id, name, key, description }`).
- Delete: **no legacy call** (menu item without a handler).
- Invite `POST flowtick/project/member/invite` → 201: `{ email: string[], projectId, roleId }`.
- Member role change / removal: **no endpoint**.
- Board create `POST flowtick/project/{id}/boards` → 201: `{ name, description, type: "scrum"|"kanban"|"simple" }`. Board rename/delete: **no endpoint**.
- Current user in the legacy header: JWT claims only; counts and notifications are hard-coded (no endpoint).

## Timesheet (legacy `Views/Timesheet/List.cshtml`)
- `GET ess/timesheets` (no params) → current month rows; the backend decides whose rows (one person, or the team). Times are ISO datetimes; `hours/shortHr/extraHr` are strings, "Off"/"Absent" on such days.
- Save `POST ess/timesheets` → 201 with an **array** of rows `{ id ("0" = new), name, date, timeIn, timeOut ("HH:mm:ss" UTC), hours, shortHr, extraHr, Action: "" }`. No PUT.

## Dashboard
- Legacy Dashboard/Main only calls `GET flowtick/tasks` (work items list) and reuses `projects/me`.

## Backlog (legacy `Views/Project/Backlog.cshtml`)
| Call | Notes |
|---|---|
| `GET project/{id}/backlog` | `{ sprints: [...], backlog: [...] }`. Sprint: `id, name, startDate, endDate, status.description, taskStatusCount.{all,done}, assigneeCount[].{name,workLoad,count}, tasks[]`. Sprint task: `id, code, title, type.{icon,iconCSS}, status` (**string**), `assignee.{Id (capital I),name,colorCode}`. Backlog task: same but `assignee` is a **plain name string**. A task's sprint = which list it is in. |
| `GET project/{id}/sprints` (**live**) | `[{ id, name, description, startDate, endDate, status: { id, description } }]` |
| `PUT tasks/{taskId}/sprint/{sprintId}` `{}` | move to sprint, 204 |
| `PUT tasks/{taskId}/move-to-backlog` `{}` | 204 |
| `PUT sprints/{id}/active` / `.../complete` `{}` | 204. No edit-sprint and no reopen endpoint. |
| `POST project/{id}/sprints` | `{ name, statusId, startDate, endDate, sprintGoal, storyPoint|null, sprintLeadId, description }` → 201 |
| `POST project/{id}/tasks` | `{ title, assigneeId, reporterId, reviewerId, statusId: 1, typeId, parentId|null, sprintId|null, description? }` → 201 |
| `PUT tasks/{id}/assignee` `{ assigneeId }` | 204 |

Priority, story points per task, estimate and due date are **not** in the API (legacy hard-codes "Medium").

## Board (legacy `Board/project-board.js`, `project-board-modal.js`)
| Call | Notes |
|---|---|
| `GET project/{id}/sprint/{sprintId}/tasks/{scrum|kanban}` (**live**) | Kanban sends sprintId 0 (live: all project tasks). Scrum sends the chosen sprint id (0 = none). Task: `id, code, title, codeTitle, status.{id,name}, type.{id,description,icon,iconCSS}, assignee.{id,name,colorCode}, reviewer.{…}, reporter.{…}, parent|null ({id,code,title}), child[], labels[]?, priority? (lowercase high/medium/low as a CSS class; not seen live)`. |
| Columns | one per `task/statuses`, cards matched by `status.id`. |
| `PUT tasks/{id}/status` `{ statusId }` | 204 (legacy has no drag and drop; the new app uses this for it) |
| `PUT tasks/{id}/reporter` `{ reporterId }`, `/reviewer` `{ reviewerId }`, `/parent` `{ parentId }` | 204 |
| `GET project/{id}/tasks/epic` (**live**) | `[{ id, code, title, description, status, type, assignee, reviewer, reporter }]` |

## Task detail (legacy `Task/task-detail.js`)
- Legacy URLs carry AES-encrypted numeric ids; the API always takes the **numeric** task id (the new app routes by code, so it needs a code → id lookup).
- `GET flowtick/tasks/{id}` (**live**) → `{ id, code, title, description (HTML), type, assignee.{id,name}, reviewerId, reporterId, status.{id,name}, parent|null, linking?.{items[]} (parent candidates), child[] ({ id, code, title, type, assignee, status }), comments[] ({ id, comment (HTML), date "YYYY-MM-DD", time "HH:mm" UTC, user.{id,name} }), taskLogs[] ({ user.{name,colorCode}, createdDate, description, details[].{type,from,to} }) }`.
- `PUT flowtick/project/{projectId}/tasks/{taskId}` `{ title, description, assigneeId, statusId, reviewerId, reporterId, parentId: null }` → 204 (full save).
- Single fields: `PUT tasks/{id}/status|assignee|reporter|reviewer|parent` (bodies as above) → 204. **No type-change endpoint.**
- Comments: `GET flowtick/task/{id}/comments`, `POST flowtick/task/{id}/comments` `{ comment }` → 201. No edit/delete.
- Attachments: `GET flowtick/task/{id}/attachments` → `[{ id, fileName, fileNewName, fileType, date, time }]`; upload `POST flowtick/task/{id}/attachments` multipart (`file`, `taskId`) one file at a time, response `data.url|location`; open `GET flowtick/task/{id}/attachments/{id}/{fileNewName}/{fileName}` (no auth header); `DELETE flowtick/task/{id}/attachments/{attachmentId}` → 204.
- Watchers: `GET|POST|DELETE flowtick/task/{id}/watchers` (POST/DELETE body `{}`, current user) → 200/201/204; list `[{ id, name, colorCode }]`.
- Sub-task create: `POST project/{projectId}/tasks` with `typeId: 4, parentId`.
- Work log, estimates: no endpoint.

## Cross-project
- `GET flowtick/tasks` (**live**) → the signed-in person's tasks across projects: `[{ id, code, title, description, status.{id,name}, type, assignee.{id,name}, reviewer, reporter, epic.{id,name}, project.{id,name} }]`.
- `GET ess/timesheets` (**live**) → current month, one row per person per day: `[{ id (0 = no entry), date, timeIn|null, timeOut|null, hours, shortHr, extraHr ("Off" on days off), user.{id,name,colorCode} }]`.
- Dashboard stats, analytics, activity feed, notifications, saved charts: **no endpoint**.
