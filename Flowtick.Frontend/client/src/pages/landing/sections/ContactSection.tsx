import { useState, type FormEvent } from 'react'
import { Col, Container, Form, Row } from 'react-bootstrap'
import { BK_INFOTECH_URL } from '../landingData'

interface DemoForm {
  name: string
  email: string
  company: string
  size: string
  message: string
}
const empty: DemoForm = { name: '', email: '', company: '', size: '', message: '' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ContactSection() {
  const [form, setForm] = useState<DemoForm>(empty)
  const [submitted, setSubmitted] = useState(false)
  const [tried, setTried] = useState(false)

  const set = (key: keyof DemoForm) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const nameBad = tried && !form.name.trim()
  const emailBad = tried && !EMAIL_RE.test(form.email)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!form.name.trim() || !EMAIL_RE.test(form.email)) return
    // TODO (Step 4): send the request to a real endpoint or mailbox. Nothing is sent yet.
    setSubmitted(true)
  }

  return (
    <section className="block contact" id="contact">
      <Container>
        <div className="text-center center mb-5 reveal">
          <div className="kicker">Contact</div>
          <h2 className="sec-title">Talk to our team</h2>
          <p className="sec-sub mt-3">
            Book a walkthrough, ask about the Custom plan or tell us what you need. We&rsquo;ll get back to you.
          </p>
        </div>
        <div className="contact-card reveal">
          <Row className="g-0">
            <Col lg={5}>
              <div className="contact-side">
                <h3>What happens next</h3>
                <p>A short conversation, tailored to how your team works.</p>
                <ul>
                  <li><span className="n">1</span><span>You send us a few details about your team.</span></li>
                  <li><span className="n">2</span><span>We reply to schedule a walkthrough of Flowtick.</span></li>
                  <li><span className="n">3</span><span>We help you set up your first project and board.</span></li>
                </ul>
                <div className="by">
                  Flowtick is a product of{' '}
                  <a href={BK_INFOTECH_URL} target="_blank" rel="noopener noreferrer">BK-InfoTech</a>
                </div>
              </div>
            </Col>
            <Col lg={7}>
              <div className="contact-form">
                {submitted ? (
                  <div className="form-ok" style={{ display: 'block' }} role="status">
                    <div className="big"><i className="bi bi-check2" /></div>
                    <h4 className="fw-bold">Thanks, we&rsquo;ve got your request</h4>
                    <p className="text-secondary mb-0">We&rsquo;ll be in touch shortly.</p>
                  </div>
                ) : (
                  <Form noValidate onSubmit={onSubmit}>
                    <Row className="g-3">
                      <Col md={6}>
                        <Form.Label htmlFor="cName">Full name</Form.Label>
                        <Form.Control id="cName" autoComplete="name" placeholder="Jane Smith" value={form.name} onChange={set('name')} isInvalid={nameBad} />
                      </Col>
                      <Col md={6}>
                        <Form.Label htmlFor="cEmail">Work email</Form.Label>
                        <Form.Control id="cEmail" type="email" autoComplete="email" placeholder="jane@company.com" value={form.email} onChange={set('email')} isInvalid={emailBad} />
                      </Col>
                      <Col md={6}>
                        <Form.Label htmlFor="cCompany">Company</Form.Label>
                        <Form.Control id="cCompany" autoComplete="organization" placeholder="Company name" value={form.company} onChange={set('company')} />
                      </Col>
                      <Col md={6}>
                        <Form.Label htmlFor="cSize">Team size</Form.Label>
                        <Form.Select id="cSize" value={form.size} onChange={set('size')}>
                          <option value="">Select…</option>
                          <option>1–10</option>
                          <option>11–50</option>
                          <option>51–200</option>
                          <option>200+</option>
                        </Form.Select>
                      </Col>
                      <Col xs={12}>
                        <Form.Label htmlFor="cMsg">How can we help?</Form.Label>
                        <Form.Control id="cMsg" as="textarea" rows={4} placeholder="Tell us about your team and what you want to achieve" value={form.message} onChange={set('message')} />
                      </Col>
                      <Col xs={12}>
                        <button className="btn-ft btn-ft-primary btn-ft-lg w-100" type="submit">
                          <i className="bi bi-send" /> Request a demo
                        </button>
                        <div className="hint"><i className="bi bi-lock me-1" />We&rsquo;ll only use your details to respond to this request.</div>
                      </Col>
                    </Row>
                  </Form>
                )}
              </div>
            </Col>
          </Row>
        </div>
      </Container>
    </section>
  )
}
