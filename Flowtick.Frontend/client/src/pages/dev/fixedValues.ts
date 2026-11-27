import { BOARD_TYPE } from '../../api/signup'
import { boardStatuses, taskTypes } from '../../lib/taskMeta'

// Values the app hard-codes because the gateway has no endpoint for them yet. Shown on /dev/pages
// ("Fixed values (to revisit)") so they are not forgotten. Add an entry whenever you hard-code another one.
// Values are read from the code itself where possible, so this list cannot drift from it.
export interface FixedValue {
  name: string
  value: string
  where: string
  why: string
  revisit: string
}

export const fixedValues: FixedValue[] = [
  {
    name: 'Project board types',
    value: `Scrum = ${BOARD_TYPE.scrum}, Basic = 2 (hidden), Kanban = ${BOARD_TYPE.kanban}`,
    where: 'BOARD_TYPE in src/api/signup.ts',
    why: 'Legacy project.js hard-codes them; no board-types endpoint found (board/types, board-types, boards/types, board/type, project/board/types all 404 on 2026-11-27).',
    revisit: 'The backend offers a board-types list, or renumbers the types.',
  },
  {
    name: 'Task types and statuses',
    value: `Types: ${taskTypes.map((t) => `${t.name} ${t.id}`).join(', ')}. Statuses: ${boardStatuses.map((s) => `${s.name} ${s.id}`).join(', ')}`,
    where: 'src/lib/taskMeta.ts',
    why: 'GET flowtick/task/types and task/statuses exist (checked live 2026-11-27) but the screens need the list synchronously; icons and colours are frontend choices.',
    revisit: 'The gateway adds, removes or renumbers a type or status (load them at start-up then).',
  },
  {
    name: 'Sprint states',
    value: 'Active 1, Planned 2, Completed 3',
    where: 'SPRINT_STATUS_ID in components/shell/ProjectDataProvider.tsx; toSprintState in api/work.ts',
    why: 'Sent when creating a sprint; read from the sprint list by name, with these ids as the fallback (legacy sprint dialog).',
    revisit: 'The gateway adds a sprint-statuses list or a Reopen call.',
  },
  {
    name: 'Priority',
    value: 'High / Medium / Low, kept on screen only',
    where: 'src/lib/taskMeta.ts (priorities, toPriority)',
    why: 'The gateway stores no priority (legacy shows "Medium" everywhere). Due date, estimate and labels are on screen only too.',
    revisit: 'The task model gets priority, due date, estimate or labels fields.',
  },
]
