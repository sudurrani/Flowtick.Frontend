import { Col, Container, Row } from 'react-bootstrap'
import { useCases } from '../landingData'

export function UseCasesSection() {
  return (
    <section className="usecases" id="use-cases">
      <Container>
        <div className="text-center center mb-5 reveal">
          <div className="kicker">Who it&rsquo;s for</div>
          <h2 className="sec-title">Built for the way your team works</h2>
          <p className="sec-sub mt-3">
            Whether you ship software or run client projects, Flowtick adapts to your process.
          </p>
        </div>
        <Row className="g-4">
          {useCases.map((u) => (
            <Col sm={6} lg={3} className="reveal" key={u.title}>
              <div className="ucard">
                <div className="ficon"><i className={`bi bi-${u.icon}`} /></div>
                <h5>{u.title}</h5>
                <p>{u.text}</p>
                <a className="uc-link" href={u.href}>
                  {u.linkLabel} <i className="bi bi-arrow-right" />
                </a>
              </div>
            </Col>
          ))}
        </Row>
      </Container>
    </section>
  )
}
