import { Container } from 'react-bootstrap'
import { useLocation, useParams } from 'react-router-dom'

interface PagePlaceholderProps {
  title: string
  legacyPath?: string
}

// Temporary stand-in used until each page is built in Steps 2 to 4.
export function PagePlaceholder({ title, legacyPath }: PagePlaceholderProps) {
  const { pathname } = useLocation()
  const params = useParams()
  const paramEntries = Object.entries(params)

  return (
    <Container className="py-5">
      <h1 className="h3">{title}</h1>
      <p className="text-secondary mb-1">
        Route: <code>{pathname}</code>
      </p>
      {paramEntries.length > 0 && (
        <p className="text-secondary mb-1">
          Params: <code>{JSON.stringify(params)}</code>
        </p>
      )}
      {legacyPath && (
        <p className="text-secondary mb-0">
          Replaces: <code>{legacyPath}</code>
        </p>
      )}
    </Container>
  )
}
