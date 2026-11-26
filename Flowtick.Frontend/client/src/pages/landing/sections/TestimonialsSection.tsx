import { Col, Container, Row } from 'react-bootstrap'
import { testimonials } from '../landingData'

export function TestimonialsSection() {
  return (
    <section className="block testimonials">
      <Container>
        <div className="text-center center mb-5 reveal">
          <div className="kicker">Testimonials</div>
          <h2 className="sec-title">Loved by teams everywhere</h2>
          <p className="sec-sub mt-3">Here&rsquo;s what Flowtick users have to say.</p>
        </div>
        <Row className="g-4">
          {testimonials.map((t) => (
            <Col md={6} lg={4} className="reveal" key={t.name}>
              <div className="tcard">
                <div className="stars" aria-label="5 out of 5 stars">★★★★★</div>
                <p>&ldquo;{t.quote}&rdquo;</p>
                <div className="person">
                  <div className="tav" style={t.color ? { background: t.color } : undefined}>{t.initials}</div>
                  <div><b>{t.name}</b><span>{t.role}</span></div>
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </Container>
    </section>
  )
}
