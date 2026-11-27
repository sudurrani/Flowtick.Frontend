import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { getWorkTypeRoles, getWorkTypes, register, type WorkOption } from '../../../api/signup'
import { AuthCenterLayout } from '../../../components/auth/AuthCenterLayout'
import { StepProgress } from '../../../components/auth/StepProgress'
import { ErrorPanel, LoadingPanel } from '../../../components/ui/StatePanel'
import { parseApiError } from '../../../lib/apiError'
import { useSignUp } from './signUpContext'

// Icons come from the server; only accept a plain Bootstrap Icons class.
const ICON_RE = /^bi-[a-z0-9-]+$/
const iconClass = (icon: string) => (ICON_RE.test(icon) ? icon : 'bi-briefcase')

// Two screens on one route, as in the legacy app: the kind of work, then the role within it.
// Each choice is saved by calling register again with the same email, code and password (legacy work-type.js).
// The password is held in memory only, so after a page refresh there is nothing to save with: the person goes
// straight on to the project step (work type and role are optional anyway).
export default function SignUpWorkTypePage() {
  const { state, advance, getPassword } = useSignUp()
  const navigate = useNavigate()
  const [workType, setWorkType] = useState<WorkOption | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const phase: 'type' | 'role' = workType ? 'role' : 'type'
  const password = getPassword()

  const types = useQuery({ queryKey: ['signup', 'work-types'], queryFn: getWorkTypes, staleTime: Infinity, enabled: !!password })
  const roles = useQuery({
    queryKey: ['signup', 'work-type-roles', workType?.id],
    queryFn: () => getWorkTypeRoles(workType!.id),
    staleTime: Infinity,
    enabled: !!workType,
  })

  const toProject = () => {
    advance(4)
    navigate('/auth/signup/project')
  }

  const save = useMutation({
    mutationFn: (ids: { workTypeId: number; roleId: number | null }) =>
      register({ email: state.email, code: state.code, fullName: state.fullName, password, userWorkTypeId: ids.workTypeId, userWorkTypeRoleId: ids.roleId }),
  })

  // Nothing to ask or nothing to save with (see above): move on to the project step.
  const skipAhead = !password || (phase === 'role' && roles.isSuccess && roles.data.length === 0)
  useEffect(() => {
    if (!skipAhead) return
    advance(4)
    navigate('/auth/signup/project', { replace: true })
  }, [skipAhead, advance, navigate])
  if (skipAhead) return null

  const list = phase === 'type' ? types : roles
  const busy = save.isPending

  const onContinue = () => {
    if (selected === null || busy) return
    if (phase === 'type') {
      const chosen = types.data?.find((t) => t.id === selected) ?? null
      save.mutate(
        { workTypeId: selected, roleId: null },
        {
          onSuccess: () => {
            setWorkType(chosen)
            setSelected(null)
          },
        },
      )
    } else {
      save.mutate({ workTypeId: workType!.id, roleId: selected }, { onSuccess: toProject })
    }
  }

  return (
    <AuthCenterLayout wide>
      <StepProgress current={3} />
      <h1 className="auth-title">{phase === 'type' ? 'What kind of work do you do?' : 'What’s your role?'}</h1>
      <p className="auth-sub">
        {phase === 'type' ? (
          'This will help us personalize your Flowtick experience.'
        ) : (
          <>
            In <strong>{workType?.name}</strong>. This helps us suggest the right setup.
          </>
        )}
      </p>

      {save.error && (
        <div className="auth-alert is-error" role="alert">
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          <span>{parseApiError(save.error).message}</span>
        </div>
      )}

      {list.isPending ? (
        <LoadingPanel label={phase === 'type' ? 'Loading work types…' : 'Loading roles…'} />
      ) : list.isError ? (
        <ErrorPanel error={list.error} onRetry={() => void list.refetch()} />
      ) : (
        <div className="auth-options" role="radiogroup" aria-label={phase === 'type' ? 'Type of work' : 'Your role'}>
          {list.data.map((o) => (
            <button
              key={o.id}
              type="button"
              role="radio"
              className="auth-option"
              aria-checked={selected === o.id}
              disabled={busy}
              onClick={() => {
                setSelected(o.id)
                if (save.isError) save.reset()
              }}
            >
              <span className="auth-option__ic">
                <i className={`bi ${iconClass(o.icon)}`} aria-hidden="true" />
              </span>
              <span className="auth-option__text">
                <b>{o.name}</b>
                <small>{o.description}</small>
              </span>
              <i className="bi bi-check-circle-fill auth-option__check" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

      <div className="auth-actions">
        <button type="button" className="auth-btn ghost" disabled={busy} onClick={toProject}>
          Skip
        </button>
        <button type="button" className="auth-btn" disabled={selected === null || busy} onClick={onContinue}>
          {busy ? (
            <>
              <span className="spinner-border spinner-border-sm" aria-hidden="true" />
              Saving…
            </>
          ) : (
            'Continue'
          )}
        </button>
      </div>
    </AuthCenterLayout>
  )
}
