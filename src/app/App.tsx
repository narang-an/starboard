import { NavLink, Route, Routes } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { RequireAuth } from '../features/auth/RequireAuth';
import { supabase } from '../lib/supabase';
import { GroupPage } from '../pages/GroupPage';
import { GroupsPage } from '../pages/GroupsPage';
import { HistoryPage } from '../pages/HistoryPage';
import { HomePage } from '../pages/HomePage';
import { JoinPage } from '../pages/JoinPage';
import { LoginPage } from '../pages/LoginPage';
import { SubmitPage } from '../pages/SubmitPage';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium ${
    isActive
      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
      : 'hover:bg-zinc-200 dark:hover:bg-zinc-800'
  }`;

export function App() {
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="border-b border-zinc-200 dark:border-zinc-800">
        <nav className="mx-auto flex max-w-3xl flex-wrap items-center gap-2 px-4 py-3">
          <span className="mr-auto font-semibold">Daily Games Leaderboard</span>
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/submit" className={navClass}>
            Submit
          </NavLink>
          {!loading &&
            (user ? (
              <>
                <NavLink to="/groups" className={navClass}>
                  Groups
                </NavLink>
                <NavLink to="/history" className={navClass}>
                  History
                </NavLink>
                <button
                  type="button"
                  onClick={() => supabase.auth.signOut()}
                  className="rounded-md px-3 py-1.5 text-sm font-medium hover:bg-zinc-200 dark:hover:bg-zinc-800"
                >
                  Sign out
                </button>
              </>
            ) : (
              <NavLink to="/login" className={navClass}>
                Sign in
              </NavLink>
            ))}
        </nav>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/submit" element={<SubmitPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/history" element={<RequireAuth><HistoryPage /></RequireAuth>} />
          <Route path="/groups" element={<RequireAuth><GroupsPage /></RequireAuth>} />
          <Route path="/groups/:groupId" element={<RequireAuth><GroupPage /></RequireAuth>} />
          <Route path="/join/:code" element={<RequireAuth><JoinPage /></RequireAuth>} />
        </Routes>
      </main>
    </div>
  );
}
