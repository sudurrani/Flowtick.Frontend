import { Link } from 'react-router-dom'
import { Container } from 'react-bootstrap'

export default function NotFoundPage() {
  return (
    <Container className="py-5 text-center">
      <h1 className="h3">Page not found</h1>
      <Link to="/">Back to home</Link>
    </Container>
  )
}
