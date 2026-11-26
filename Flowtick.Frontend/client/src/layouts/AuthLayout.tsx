import { Outlet } from 'react-router-dom'
import '../components/auth/auth.css'

// Route element for everything under /auth. Public pages (no session needed).
export function AuthLayout() {
  return <Outlet />
}
