import { createBrowserRouter } from 'react-router-dom'
import { PublicLayout } from '../layouts/PublicLayout'
import { AuthLayout } from '../layouts/AuthLayout'
import { AppLayout } from '../layouts/AppLayout'
import { RedirectIfSignedIn, RequireAuth } from './guards'
import { LegacyRedirect } from './LegacyRedirect'
import { paths } from './paths'
import LandingPage from '../pages/landing/LandingPage'
import LoginPage from '../pages/auth/LoginPage'
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage'
import ResetPasswordPage from '../pages/auth/ResetPasswordPage'
import { SignUpFlow } from '../pages/auth/signup/SignUpFlow'
import SignUpEmailPage from '../pages/auth/signup/SignUpEmailPage'
import SignUpVerifyPage from '../pages/auth/signup/SignUpVerifyPage'
import SignUpAccountPage from '../pages/auth/signup/SignUpAccountPage'
import SignUpWorkTypePage from '../pages/auth/signup/SignUpWorkTypePage'
import SignUpProjectPage from '../pages/auth/signup/SignUpProjectPage'
import DashboardPage from '../pages/dashboard/DashboardPage'
import BoardPage from '../pages/board/BoardPage'
import BacklogPage from '../pages/backlog/BacklogPage'
import TaskDetailPage from '../pages/task/TaskDetailPage'
import MyTasksPage from '../pages/mytasks/MyTasksPage'
import TimesheetPage from '../pages/timesheet/TimesheetPage'
import ProfilePage from '../pages/user/ProfilePage'
import ProjectSettingsPage from '../pages/project/ProjectSettingsPage'
import InvitationPage from '../pages/invitation/InvitationPage'
import PagesIndexPage from '../pages/dev/PagesIndexPage'
import NotFoundPage from '../pages/NotFoundPage'

// Plain route params replace the old AES-encrypted ids (redirectToAction).
export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [{ path: '/', element: <LandingPage /> }],
  },
  // Public: opened from the invitation email (?flowtick=&email=&project=), outside the app shell.
  { path: '/invitation', element: <InvitationPage /> },
  {
    path: '/auth',
    element: <AuthLayout />,
    children: [
      {
        path: 'login',
        element: (
          <RedirectIfSignedIn>
            <LoginPage />
          </RedirectIfSignedIn>
        ),
      },
      {
        path: 'signup',
        element: (
          <RedirectIfSignedIn>
            <SignUpFlow />
          </RedirectIfSignedIn>
        ),
        children: [
          { index: true, element: <SignUpEmailPage /> },
          { path: 'verify', element: <SignUpVerifyPage /> },
          { path: 'account', element: <SignUpAccountPage /> },
          { path: 'work-type', element: <SignUpWorkTypePage /> },
          { path: 'project', element: <SignUpProjectPage /> },
        ],
      },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      // Opened from the reset email: ?email=&code=
      { path: 'reset-password', element: <ResetPasswordPage /> },
    ],
  },
  {
    // Everything in the app shell needs a session (routes/guards.tsx).
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/project/:projectId/backlog', element: <BacklogPage /> },
          { path: '/project/:projectId/board/:boardId', element: <BoardPage /> },
          { path: '/project/:projectId/settings', element: <ProjectSettingsPage /> },
          { path: '/task/:taskId', element: <TaskDetailPage /> },
          { path: '/my-tasks', element: <MyTasksPage /> },
          { path: '/timesheet', element: <TimesheetPage /> },
          { path: '/profile', element: <ProfilePage /> },
        ],
      },
    ],
  },
  // Legacy addresses that appear in emails the gateway sends (see LegacyRedirect).
  { path: '/Password/Reset', element: <LegacyRedirect to={paths.resetPassword} /> },
  { path: '/Project/Invitation', element: <LegacyRedirect to={paths.invitation} /> },
  // Developer index of every screen. Development builds only, never shipped.
  ...(import.meta.env.DEV ? [{ path: '/dev/pages', element: <PagesIndexPage /> }] : []),
  { path: '*', element: <NotFoundPage /> },
])
