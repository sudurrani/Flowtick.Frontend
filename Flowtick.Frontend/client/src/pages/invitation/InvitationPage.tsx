import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthCenterLayout } from '../../components/auth/AuthCenterLayout'
import '../../components/auth/auth.css'
import { paths } from '../../routes/paths'
import './invitation.css'

// Replaces Project/Invitation. The email link carries ?flowtick=<code>&email=<address>&project=<name>
// (same query names as the legacy page), so links already sent keep working.
//
// Design only. `?state=` lets the other screens be reviewed without a backend:
//   new      the email has no account yet (legacy: redirect to sign-up, then join)
//   expired  the invitation is no longer valid
// TODO (Step 4): remove ?state=; decide it from the API instead:
//   GET flowtick/user/exist?email=  -> isExist false => "new" (store code, email, project for sign-up)
//   POST flowtick/project/member/join { email, code } -> 201 returns token.accessToken; save it, go to /dashboard
//   a 4xx on join => "expired"
export default function InvitationPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [joining, setJoining] = useState(false)

  const code = params.get('flowtick')
  const email = params.get('email')
  const project = params.get('project')
  const preview = params.get('state')

  if (!code || !email || !project || preview === 'expired') {
    const expired = !!code && !!email && !!project
    return (
      <AuthCenterLayout largeLogo>
        <div className="auth-icon-badge inv-badge--warn">
          <i className={`bi ${expired ? 'bi-hourglass-bottom' : 'bi-link-45deg'}`} aria-hidden="true" />
        </div>
        <h1 className="auth-title">{expired ? 'This invitation has expired' : 'This invitation link is not valid'}</h1>
        <p className="auth-sub inv-sub">
          {expired
            ? 'Invitations are valid for 7 days. Ask the project owner or an admin to send you a new one.'
            : 'The link is incomplete or has been changed. Open it again from your invitation email, or ask for a new one.'}
        </p>
        <Link to={paths.login} className="auth-btn inv-btn">
          Go to sign in
        </Link>
      </AuthCenterLayout>
    )
  }

  const isNew = preview === 'new'

  function join() {
    setJoining(true)
    // Design only: pretend to join, then land on the dashboard (or sign-up for a new account).
    window.setTimeout(() => navigate(isNew ? `/auth/signup?email=${encodeURIComponent(email ?? '')}` : paths.dashboard), 900)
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

      <button type="button" className="auth-btn inv-btn" onClick={join} disabled={joining}>
        {joining ? (
          <>
            <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Joining…
          </>
        ) : isNew ? (
          <>
            Create account and join {project} <i className="bi bi-arrow-right" aria-hidden="true" />
          </>
        ) : (
          <>Join {project}</>
        )}
      </button>

      <p className="auth-fine inv-fine">
        {isNew ? (
          <>You do not have a Flowtick account yet. We will take you to create one, then add you to the project.</>
        ) : (
          <>
            Joining adds <strong>{project}</strong> to your projects. Not you? <Link to={paths.login}>Sign in with another account</Link>
          </>
        )}
      </p>
    </AuthCenterLayout>
  )
}
