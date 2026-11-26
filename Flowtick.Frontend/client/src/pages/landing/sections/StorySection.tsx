import { Col, Container, Row } from 'react-bootstrap'

const miniStats = [
  { value: '2023', label: 'Founded' },
  { value: '515+', label: 'Teams globally' },
  { value: '4.9★', label: 'Avg. rating' },
  { value: '99.99%', label: 'Uptime SLA' },
]

export function StorySection() {
  return (
    <section className="block" id="story">
      <Container>
        <Row className="g-5 align-items-center">
          <Col lg={6} className="order-lg-2 reveal">
            <div className="kicker">Our story</div>
            <h2 className="sec-title">Built out of frustration. Refined with purpose.</h2>
            <p className="mt-3 text-secondary" style={{ lineHeight: 1.8 }}>
              In 2023, our founders had enough. After years of switching between bloated, confusing tools just to
              keep projects on track, they decided to stop complaining and start building.
            </p>
            <p className="text-secondary" style={{ lineHeight: 1.8 }}>
              The idea was simple: a project management tool that is genuinely easy to use but doesn&rsquo;t cut
              corners on features. No fluff and no learning curve. Just a workspace that works.
            </p>
            <Row className="g-3 mt-2">
              <Col md={6}>
                <div className="vm">
                  <h5><i className="bi bi-eye" />Our vision</h5>
                  <p>A world where every team, big or small, has the tools to do their best work without fighting the software they use every day.</p>
                </div>
              </Col>
              <Col md={6}>
                <div className="vm">
                  <h5><i className="bi bi-bullseye" />Our mission</h5>
                  <p>To make powerful project management accessible to everyone by combining simplicity and flexibility in one platform.</p>
                </div>
              </Col>
            </Row>
          </Col>
          <Col lg={6} className="order-lg-1 reveal">
            <div className="quote-card">
              <blockquote>
                We were tired of tools that made simple things complicated. We built Flowtick because we needed it
                ourselves, and it turns out, so did everyone else.
              </blockquote>
              <div className="person">
                <div className="pa">SU</div>
                <div><b>Shahid Ullah</b><span>Co-founder &amp; CEO, Flowtick</span></div>
              </div>
              <Row className="g-3 mt-3">
                {miniStats.map((s) => (
                  <Col xs={6} key={s.label}>
                    <div className="mini-stat"><b>{s.value}</b><span>{s.label}</span></div>
                  </Col>
                ))}
              </Row>
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  )
}
