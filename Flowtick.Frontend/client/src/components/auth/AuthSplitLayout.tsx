import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import logo from '../../assets/logo/flowtick.svg'
import { BK_INFOTECH_URL } from '../../pages/landing/landingData'

export interface BrandFeature {
  icon: string
  title: string
  text: string
}

interface AuthSplitLayoutProps {
  children: ReactNode
  brandTitle: string
  brandText: string
  features?: BrandFeature[]
  /** Optional quote shown under the brand text instead of the feature list. */
  quote?: { text: string; name: string; role: string }
}

const defaultFeatures: BrandFeature[] = [
  { icon: 'check2-square', title: 'Task management', text: 'Organize and track all your tasks in one place' },
  { icon: 'people', title: 'Team collaboration', text: 'Work together seamlessly with your team' },
  { icon: 'bar-chart-line', title: 'Real-time analytics', text: 'Track progress and performance metrics' },
]

// Form on the left, brand panel on the right (hidden on small screens).
export function AuthSplitLayout({ children, brandTitle, brandText, features = defaultFeatures, quote }: AuthSplitLayoutProps) {
  return (
    <div className="auth-split">
      <div className="auth-form-side">
        <div className="auth-form-wrap">
          <Link to="/" className="auth-logo" aria-label="Flowtick home">
            <img src={logo} alt="Flowtick" />
          </Link>
          {children}
        </div>
      </div>

      <aside className="auth-brand-side" aria-hidden="false">
        <div className="auth-brand-content">
          <h2>{brandTitle}</h2>
          <p className="auth-brand-text">{brandText}</p>
          {quote ? (
            <figure className="auth-quote">
              <blockquote>&ldquo;{quote.text}&rdquo;</blockquote>
              <figcaption>
                <b>{quote.name}</b>
                <span>{quote.role}</span>
              </figcaption>
            </figure>
          ) : (
            <ul className="auth-features">
              {features.map((f) => (
                <li key={f.title}>
                  <span className="auth-feature-icon"><i className={`bi bi-${f.icon}`} /></span>
                  <span>
                    <b>{f.title}</b>
                    <small>{f.text}</small>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="auth-brand-foot">
          A product of{' '}
          <a href={BK_INFOTECH_URL} target="_blank" rel="noopener noreferrer">BK-InfoTech</a>
        </div>
      </aside>
    </div>
  )
}
