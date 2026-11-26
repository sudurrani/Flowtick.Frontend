import { useState } from 'react'
import { Form } from 'react-bootstrap'

interface PasswordFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  autoComplete?: string
  error?: string
}

export function PasswordField({ id, label, value, onChange, placeholder, autoComplete, error }: PasswordFieldProps) {
  const [show, setShow] = useState(false)
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-pw">
        <Form.Control
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          isInvalid={!!error}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          className="auth-pw-toggle"
          aria-label={show ? 'Hide password' : 'Show password'}
          onClick={() => setShow((s) => !s)}
        >
          <i className={`bi bi-${show ? 'eye-slash' : 'eye'}`} />
        </button>
      </div>
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  )
}
