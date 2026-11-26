import { Col, Container, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { plans, type Plan } from '../landingData'

function PlanCta({ plan }: { plan: Plan }) {
  const cls = `btn-ft ${plan.popular ? 'btn-ft-primary' : 'btn-ft-ghost'} w-100`
  return plan.ctaTo.startsWith('#') ? (
    <a className={cls} href={plan.ctaTo}>{plan.cta}</a>
  ) : (
    <Link className={cls} to={plan.ctaTo}>{plan.cta}</Link>
  )
}

export function PricingSection() {
  return (
    <section className="block pricing" id="pricing">
      <Container>
        <div className="text-center center mb-5 reveal">
          <div className="kicker">Pricing</div>
          <h2 className="sec-title">Simple, honest pricing</h2>
          <p className="sec-sub mt-3">
            Every plan includes unlimited projects, boards and members. You only pay for storage and premium support.
          </p>
        </div>
        <Row className="g-4 justify-content-center">
          {plans.map((p) => (
            <Col sm={6} xl={3} className="reveal" key={p.name}>
              <div className={`pcard${p.popular ? ' pop' : ''}`}>
                {p.popular && (
                  <div className="pop-badge"><i className="bi bi-star-fill me-1" />Most popular</div>
                )}
                <div className="pname">{p.name}</div>
                {p.price !== null ? (
                  <div className="pprice"><sup>$</sup>{p.price}<small> /month</small></div>
                ) : (
                  <div className="pprice" style={{ fontSize: '2rem', marginTop: 22 }}>Let&rsquo;s talk</div>
                )}
                <div className="pdesc" style={p.price === null ? { marginTop: 12 } : undefined}>{p.description}</div>
                <hr />
                <ul>
                  {p.features.map((f) => (
                    <li className={f.off ? 'off' : ''} key={f.text}>
                      <i className={`bi ${f.off ? 'bi-dash-circle' : 'bi-check-circle-fill'}`} />
                      {f.text}
                    </li>
                  ))}
                </ul>
                <PlanCta plan={p} />
              </div>
            </Col>
          ))}
        </Row>
        <div className="all-incl">
          <span><i className="bi bi-infinity" />Unlimited projects</span>
          <span><i className="bi bi-people" />Unlimited members</span>
          <span><i className="bi bi-credit-card-2-front" />No credit card to start</span>
        </div>
      </Container>
    </section>
  )
}
