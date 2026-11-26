import { useState } from 'react'
import { Container, Nav, Navbar } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import logo from '../../../assets/logo/flowtick.svg'
import { useScrollSpy, useScrolledPast } from '../../../hooks/useScrollEffects'
import { navLinks } from '../landingData'

export function AnnouncementBar() {
  return (
    <div className="announce">
      Free forever for individuals &middot; Unlimited projects, boards and members on every plan.{' '}
      <a href="#pricing">
        See pricing <i className="bi bi-arrow-right" />
      </a>
    </div>
  )
}

export function LandingNavbar() {
  const [open, setOpen] = useState(false)
  const scrolled = useScrolledPast(10)
  const active = useScrollSpy(navLinks.map((l) => l.id))

  return (
    <Navbar
      as="nav"
      expand="lg"
      aria-label="Main"
      className={scrolled ? 'scrolled' : ''}
      expanded={open}
      onToggle={setOpen}
    >
      <Container>
        <Navbar.Brand href="#top" className="p-0">
          <img src={logo} width={150} alt="Flowtick" />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="landing-nav" className="border-0" />
        <Navbar.Collapse id="landing-nav">
          <Nav className="mx-auto gap-lg-1 py-3 py-lg-0">
            {navLinks.map((l) => (
              <Nav.Link
                key={l.id}
                href={`#${l.id}`}
                className={active === l.id ? 'active' : ''}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Nav.Link>
            ))}
          </Nav>
          <div className="d-flex gap-2 pb-3 pb-lg-0">
            <Link className="btn-ft btn-ft-ghost" to="/auth/login">
              Log in
            </Link>
            <Link className="btn-ft btn-ft-primary" to="/auth/signup">
              Get started free
            </Link>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}
