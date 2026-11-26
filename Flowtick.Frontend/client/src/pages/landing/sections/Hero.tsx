import { Col, Container, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import roundLogo from '../../../assets/logo/flowtick-round.svg'
import { heroColumns } from '../landingData'
import { Kanban } from './Kanban'

export function Hero() {
  return (
    <header className="hero" id="top">
      <Container>
        <Row className="align-items-center g-5">
          <Col lg={6}>
            <span className="eyebrow">
              <span className="pill">New</span> Scrum sprints &amp; timesheets are here
            </span>
            <h1>
              Plan, track and ship work <span className="grad-text">without the chaos.</span>
            </h1>
            <p className="lead">
              Flowtick brings Kanban and Scrum boards, backlogs, sprints and timesheets into one simple
              workspace, so your whole team always knows what&rsquo;s next.
            </p>
            <div className="d-flex flex-wrap gap-3 mt-4">
              <Link className="btn-ft btn-ft-primary btn-ft-lg" to="/auth/signup">
                Start for free <i className="bi bi-arrow-right" />
              </Link>
              <a className="btn-ft btn-ft-ghost btn-ft-lg" href="#contact">
                <i className="bi bi-calendar-check" /> Book a demo
              </a>
            </div>
            <div className="hero-note">
              <span><i className="bi bi-check-circle-fill" />No credit card required</span>
              <span><i className="bi bi-check-circle-fill" />Set up in minutes</span>
              <span><i className="bi bi-check-circle-fill" />Unlimited members</span>
            </div>
          </Col>

          <Col lg={6}>
            <div className="mock-wrap">
              <div className="float-chip chip-b">
                <div className="ic"><i className="bi bi-check2-circle" /></div>
                <div><b>Sprint 12 on track</b><span>68% complete</span></div>
              </div>

              <div className="mock" role="img" aria-label="Flowtick sprint board preview">
                <div className="mock-side">
                  <img src={roundLogo} alt="" />
                  <i className="bi bi-house on" />
                  <i className="bi bi-kanban" />
                  <i className="bi bi-list-task" />
                  <i className="bi bi-clock-history" />
                  <i className="bi bi-people" />
                </div>
                <div className="mock-main">
                  <div className="mock-top">
                    <div className="mock-crumb">Projects / <b>Marketing Website</b> / Board</div>
                    <span className="mock-tag"><i className="bi bi-kanban" /> Sprint Board</span>
                  </div>
                  <div className="mock-sprint">
                    <span>Sprint 12</span>
                    <div className="bar"><i /></div>
                    <span>17 / 25 tasks</span>
                  </div>
                  <Kanban columns={heroColumns} />
                </div>
              </div>

              <div className="float-chip chip-a">
                <div className="ic"><i className="bi bi-person-plus" /></div>
                <div><b>New member joined</b><span>Invited by email</span></div>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </header>
  )
}
