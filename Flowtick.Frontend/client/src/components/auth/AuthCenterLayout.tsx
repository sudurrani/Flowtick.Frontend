import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import logo from '../../assets/logo/flowtick.svg'

interface AuthCenterLayoutProps {
  children: ReactNode
  wide?: boolean
  /** 350px logo without widening the card (the invitation page). */
  largeLogo?: boolean
}

// Centered card on a soft background: used for the verify-code and work-type steps.
export function AuthCenterLayout({ children, wide, largeLogo }: AuthCenterLayoutProps) {
  return (
    <div className="auth-center">
      <Link to="/" className={`auth-logo${wide || largeLogo ? ' lg' : ''}`} aria-label="Flowtick home">
        <img src={logo} alt="Flowtick" />
      </Link>
      <div className={`auth-card${wide ? ' wide' : ''}`}>{children}</div>
    </div>
  )
}
