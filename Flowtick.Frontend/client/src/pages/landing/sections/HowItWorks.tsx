import { Col, Container, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { steps } from '../landingData'

export function HowItWorks() {
  return (
    <section className="block" id="how-it-works">
      <Container>
        <Row className="g-5 align-items-center">
          <Col lg={5} className="reveal">
            <div className="kicker">How it works</div>
            <h2 className="sec-title">Up and running in minutes</h2>
            <p className="sec-sub mt-3">
              No onboarding calls and no lengthy setup. Sign up and start managing your first project right away.
            </p>
            <Link className="btn-ft btn-ft-primary btn-ft-lg mt-4" to="/auth/signup">
              Try it free <i className="bi bi-arrow-right" />
            </Link>
          </Col>
          <Col lg={7}>
            <div className="steps">
              {steps.map((s, i) => (
                <div className="step reveal" key={s.title}>
                  <div className="step-n">{i + 1}</div>
                  <div>
                    <h5>{s.title}</h5>
                    <p>{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  )
}
