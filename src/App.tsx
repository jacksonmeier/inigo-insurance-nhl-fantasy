import { createHashRouter, Navigate, RouterProvider } from 'react-router-dom'
import Layout from './components/Layout.tsx'
import { ToastProvider } from './components/Toast.tsx'
import { useAuth } from './lib/auth.tsx'
import { LeagueProvider } from './lib/league.tsx'
import { isSupabaseConfigured } from './lib/supabase.ts'
import AccountPage from './pages/AccountPage.tsx'
import ActivityPage from './pages/ActivityPage.tsx'
import AlertsPage from './pages/AlertsPage.tsx'
import CommissionerPage from './pages/CommissionerPage.tsx'
import DayPage from './pages/DayPage.tsx'
import DraftPage from './pages/DraftPage.tsx'
import HistoryPage from './pages/HistoryPage.tsx'
import LeaderboardPage from './pages/LeaderboardPage.tsx'
import LoginPage from './pages/LoginPage.tsx'
import NotMemberPage from './pages/NotMemberPage.tsx'
import PlayersPage from './pages/PlayersPage.tsx'
import TeamPage from './pages/TeamPage.tsx'
import TonightPage from './pages/TonightPage.tsx'
import TradesPage from './pages/TradesPage.tsx'

// Hash routing (#/team/...) so deep links work on GitHub Pages without
// server-side rewrites.
const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <LeaderboardPage /> },
      { path: 'tonight', element: <TonightPage /> },
      { path: 'day/:day', element: <DayPage /> },
      { path: 'history', element: <HistoryPage /> },
      { path: 'team', element: <TeamPage /> },
      { path: 'team/:teamId', element: <TeamPage /> },
      { path: 'players', element: <PlayersPage /> },
      { path: 'draft', element: <DraftPage /> },
      { path: 'trades', element: <TradesPage /> },
      { path: 'activity', element: <ActivityPage /> },
      { path: 'alerts', element: <AlertsPage /> },
      { path: 'account', element: <AccountPage /> },
      { path: 'commissioner', element: <CommissionerPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export default function App({ authError }: { authError: string | null }) {
  const { session, team, isCommissioner } = useAuth()

  if (!isSupabaseConfigured) {
    return (
      <main className="centered">
        <h1>Not set up yet</h1>
        <div className="card">
          <p>
            To run the league on this computer, run <code>npm run setup</code> and then <code>npm start</code>.
          </p>
          <p className="muted">
            For a hosted build, set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> (see{' '}
            <code>.env.example</code>).
          </p>
        </div>
      </main>
    )
  }

  if (session === undefined || (session && team === undefined)) {
    return <main className="centered muted">Loading…</main>
  }

  if (!session) return <LoginPage initialError={authError} />
  if (!team && !isCommissioner) return <NotMemberPage />

  return (
    <ToastProvider>
      <LeagueProvider>
        <RouterProvider router={router} />
      </LeagueProvider>
    </ToastProvider>
  )
}
