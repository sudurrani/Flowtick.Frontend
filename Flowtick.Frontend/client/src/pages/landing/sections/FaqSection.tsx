import { Accordion, Col, Container, Row } from 'react-bootstrap'
import { faqs } from '../landingData'

export function FaqSection() {
  return (
    <section className="block" id="faq">
      <Container>
        <Row className="g-5">
          <Col lg={4} className="reveal">
            <div className="kicker">FAQ</div>
            <h2 className="sec-title">Questions, answered</h2>
            <p className="sec-sub mt-3">Can&rsquo;t find what you&rsquo;re looking for? Reach out and we&rsquo;ll help.</p>
            <a className="btn-ft btn-ft-ghost mt-3" href="#contact">
              <i className="bi bi-chat-dots" />Contact us
            </a>
          </Col>
          <Col lg={8} className="reveal">
            <Accordion defaultActiveKey="0">
              {faqs.map((f, i) => (
                <Accordion.Item eventKey={String(i)} key={f.q}>
                  <Accordion.Header as="h3">{f.q}</Accordion.Header>
                  <Accordion.Body>{f.a}</Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          </Col>
        </Row>
      </Container>
    </section>
  )
}
