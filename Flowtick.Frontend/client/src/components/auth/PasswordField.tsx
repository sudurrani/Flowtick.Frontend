import { useState, type Ref } from 'react'
import { Form } from 'react-bootstrap'

interface PasswordFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  autoComplete?: string
  error?: string
  disabled?: boolean
  inputRef?: Ref<HTMLInputElement>
  autoFocus?: boolean
}

export function PasswordField({ id, label, value, onChange, placeholder, autoComplete, error, disabled, inputRef, autoFocus }: PasswordFieldProps) {
  const [show, setShow] = useState(false)
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-pw">
        <Form.Control
          ref={inputRef}
          id={id}
          autoFocus={autoFocus}
          type={show ? 'text' : 'password'}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          isInvalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          disabled={disabled}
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
      {error && (
        <div id={`${id}-error`} className="invalid-feedback d-block">
          {error}
        </div>
      )}
    </div>
  )
}
