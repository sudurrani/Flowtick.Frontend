import { useState } from 'react'
import { Col, Container, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import whiteLogo from '../../../assets/logo/flowtick-flow-white-with-round.svg'
import { useScrolledPast } from '../../../hooks/useScrollEffects'
import { BK_INFOTECH_URL, footerColumns } from '../landingData'

export function CtaSection() {
  return (
    <section className="cta">
      <Container>
        <h2>Ready to take control of your projects?</h2>
        <p>Join 515+ teams already using Flowtick to work smarter. Start free, no credit card required.</p>
        <div className="d-flex gap-3 justify-content-center flex-wrap">
          <Link className="btn-ft btn-ft-white btn-ft-lg" to="/auth/signup">
            Start for free <i className="bi bi-arrow-right" />
          </Link>
          <a className="btn-ft btn-ft-outline-white btn-ft-lg" href="#pricing">View pricing</a>
        </div>
      </Container>
    </section>
  )
}

const social = [
  { icon: 'twitter-x', label: 'X' },
  { icon: 'linkedin', label: 'LinkedIn' },
  { icon: 'github', label: 'GitHub' },
  { icon: 'youtube', label: 'YouTube' },
]

export function LandingFooter() {
  const [year] = useState(() => new Date().getFullYear())
  return (
    <footer>
      <Container>
        <Row className="g-4">
          <Col lg={4}>
            <img src={whiteLogo} width={220} alt="Flowtick" />
            <p className="f-desc mt-3">
              The project management platform that combines power with simplicity. Built for teams who want to move
              fast without breaking things.
            </p>
            <p className="f-product mt-3">
              A product of{' '}
              <a href={BK_INFOTECH_URL} target="_blank" rel="noopener noreferrer">
                BK-InfoTech <i className="bi bi-box-arrow-up-right" />
              </a>
            </p>
            <div className="social mt-3">
              {social.map((s) => (
                <a href="#" aria-label={s.label} key={s.label}><i className={`bi bi-${s.icon}`} /></a>
              ))}
            </div>
          </Col>
          {footerColumns.map((col) => (
            <Col xs={6} md={3} lg={2} key={col.heading}>
              <div className="f-head">{col.heading}</div>
              {col.links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  className="f-link"
                  {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {l.label}
                  {l.external && <> <i className="bi bi-box-arrow-up-right" style={{ fontSize: '.7rem' }} /></>}
                </a>
              ))}
            </Col>
          ))}
        </Row>
        <div className="f-bottom">
          <span>
            &copy; {year} Flowtick, a product of{' '}
            <a href={BK_INFOTECH_URL} target="_blank" rel="noopener noreferrer" className="f-link-inline">BK-InfoTech</a>.
            All rights reserved.
          </span>
          <span>Made with <span style={{ color: 'var(--primary)' }}>&hearts;</span> for productive teams</span>
        </div>
      </Container>
    </footer>
  )
}

export function BackToTop() {
  const show = useScrolledPast(600)
  return (
    <button
      type="button"
      className={`to-top${show ? ' show' : ''}`}
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <i className="bi bi-arrow-up" />
    </button>
  )
}
