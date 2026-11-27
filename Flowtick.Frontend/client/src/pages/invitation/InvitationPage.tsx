import type { ReactNode } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { joinProject, userExists } from '../../api/invitation'
import { AuthCenterLayout } from '../../components/auth/AuthCenterLayout'
import { useSession } from '../../components/auth/sessionContext'
import { LoadingPanel } from '../../components/ui/StatePanel'
import { parseApiError } from '../../lib/apiError'
import { clearToken, setToken } from '../../lib/auth'
import { paths } from '../../routes/paths'
import '../../components/auth/auth.css'
import './invitation.css'

// Replaces Project/Invitation. The email link carries ?flowtick=<code>&email=<address>&project=<name> (same query
// names as the legacy page; the legacy address /Project/Invitation is redirected here).
//   1. GET flowtick/user/exist?email= decides the button: Join (has an account) or Create account and join.
//   2. Join: POST flowtick/project/member/join { email, code } -> 201 with token.accessToken: signed in for this
//      browser session, then the Dashboard. 409 (wrong code, unknown email, used or withdrawn) -> "no longer valid".
//   3. New account: sign-up with the invited email locked; after the Account step it comes back here to Join.
// Someone signed in as a different person is told that joining switches the session (owner-approved default).
export default function InvitationPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useSession()

  const code = params.get('flowtick') ?? ''
  const email = (params.get('email') ?? '').trim()
  const project = params.get('project') ?? ''
  const complete = !!code && !!email && !!project
  const accountCreated = (location.state as { accountCreated?: boolean } | null)?.accountCreated === true

  const exists = useQuery({ queryKey: ['invitation', 'user-exists', email], queryFn: () => userExists(email), enabled: complete, retry: 1 })

  const join = useMutation({
    mutationFn: () => joinProject(email, code),
    onSuccess: (token) => {
      setToken(token, false)
      navigate(paths.dashboard, { replace: true })
    },
  })

  const joinError = join.error ? parseApiError(join.error) : null
  const noLongerValid = joinError?.status === 404 || joinError?.status === 409

  if (!complete || noLongerValid) {
    return (
      <Problem
        icon={complete ? 'bi-hourglass-bottom' : 'bi-link-45deg'}
        title={complete ? 'This invitation is no longer valid' : 'This invitation link is not valid'}
        text={
          complete
            ? 'It may have been used already, withdrawn or replaced by a newer one. Ask the project owner or an admin to send you a new invitation.'
            : 'The link is incomplete or has been changed. Open it again from your invitation email, or ask for a new one.'
        }
      />
    )
  }

  if (exists.isPending) {
    return (
      <AuthCenterLayout largeLogo>
        <LoadingPanel label="Checking your invitation…" />
      </AuthCenterLayout>
    )
  }

  if (exists.isError) {
    return (
      <Problem icon="bi-wifi-off" title="We could not check this invitation" text={parseApiError(exists.error).message}>
        <button type="button" className="auth-btn inv-btn" onClick={() => void exists.refetch()}>
          Try again
        </button>
      </Problem>
    )
  }

  const isNew = !exists.data
  const otherPerson = user && user.email.toLowerCase() !== email.toLowerCase() ? user : null
  const busy = join.isPending

  const createAccount = () => {
    navigate('/auth/signup', { state: { invite: { code, email, project } } })
  }

  return (
    <AuthCenterLayout largeLogo>
      <div className="auth-icon-badge">
        <i className="bi bi-person-plus" aria-hidden="true" />
      </div>
      <p className="inv-eyebrow">You are invited to join</p>
      <h1 className="auth-title inv-project">{project}</h1>
      <p className="auth-sub inv-sub">
        Invitation for <strong>{email}</strong>
      </p>

      {accountCreated && !isNew && (
        <div className="auth-alert is-info" role="status">
          <i className="bi bi-check-circle" aria-hidden="true" />
          <span>Your account is ready. Join the project to finish.</span>
        </div>
      )}

      {joinError && !noLongerValid && (
        <div className="auth-alert is-error" role="alert">
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          <span>{joinError.message}</span>
        </div>
      )}

      {otherPerson && (
        <div className="auth-alert is-info" role="status">
          <i className="bi bi-person-exclamation" aria-hidden="true" />
          <span>
            You are signed in as <strong>{otherPerson.email || otherPerson.name}</strong>.{' '}
            {isNew ? (
              <>Sign out first to create an account for {email}.</>
            ) : (
              <>Joining will sign you in as {email} instead.</>
            )}
          </span>
        </div>
      )}

      {isNew && otherPerson ? (
        <button type="button" className="auth-btn inv-btn" onClick={() => clearToken()}>
          Sign out
        </button>
      ) : isNew ? (
        <button type="button" className="auth-btn inv-btn" onClick={createAccount}>
          Create account and join {project} <i className="bi bi-arrow-right" aria-hidden="true" />
        </button>
      ) : (
        <button type="button" className="auth-btn inv-btn" onClick={() => join.mutate()} disabled={busy}>
          {busy ? (
            <>
              <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Joining…
            </>
          ) : (
            <>Join {project}</>
          )}
        </button>
      )}

      <p className="auth-fine inv-fine">
        {isNew ? (
          <>You do not have a Flowtick account yet. We will help you create one, then you can join the project.</>
        ) : (
          <>
            Joining adds <strong>{project}</strong> to your projects.
          </>
        )}
      </p>
    </AuthCenterLayout>
  )
}

function Problem({ icon, title, text, children }: { icon: string; title: string; text: string; children?: ReactNode }) {
  return (
    <AuthCenterLayout largeLogo>
      <div className="auth-icon-badge inv-badge--warn">
        <i className={`bi ${icon}`} aria-hidden="true" />
      </div>
      <h1 className="auth-title">{title}</h1>
      <p className="auth-sub inv-sub">{text}</p>
      {children ?? (
        <Link to={paths.login} className="auth-btn inv-btn">
          Go to sign in
        </Link>
      )}
    </AuthCenterLayout>
  )
}
