import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Starfield } from '../components/Starfield';
import { APP_NAME } from '../config';
import { useAuth } from '../features/auth/AuthContext';
import { RequireAuth } from '../features/auth/RequireAuth';
import { useMyGroups } from '../features/groups/hooks';
import { getLastGroupId } from '../lib/lastGroup';
import { supabase } from '../lib/supabase';
import { GroupPage } from '../pages/GroupPage';
import { GroupsPage } from '../pages/GroupsPage';
import { HistoryPage } from '../pages/HistoryPage';
import { HomePage } from '../pages/HomePage';
import { JoinPage } from '../pages/JoinPage';

const NAV = [
  { to: '/', label: 'add scores', short: 'add', active: (path: string) => path === '/' },
  { to: '/board', label: 'leaderboard', short: 'board', active: (path: string) => /^\/groups\/./.test(path) },
  { to: '/groups', label: 'groups', short: 'groups', active: (path: string) => path === '/groups' },
  { to: '/history', label: 'history', short: 'history', active: (path: string) => path === '/history' },
];

/** The leaderboard you last looked at, or your first group's. */
function ToBoard() {
  const { data: groups, isPending } = useMyGroups();
  if (isPending) return <p className="text-muted">loading...</p>;
  const last = getLastGroupId();
  const target = groups?.find((g) => g.id === last) ?? groups?.[0];
  return <Navigate to={target ? `/groups/${target.id}` : '/groups'} replace />;
}

/** Old routes now live on the home page; keep any redirect state. */
function ToHome() {
  const location = useLocation();
  return <Navigate to="/" replace state={location.state} />;
}

export function App() {
  const { user } = useAuth();
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen">
      <Starfield />
      <div aria-hidden className="scanlines" />
      {user && (
        <header className="mx-auto flex max-w-[1040px] items-center gap-7 px-4 pt-[env(safe-area-inset-top)] md:px-6 md:py-5">
          <Link to="/" className="mr-auto flex min-h-11 items-center font-pixel text-sm text-green uppercase md:text-base">
            {APP_NAME}
          </Link>
          <nav aria-label="Main" className="hidden gap-7 md:flex">
            {NAV.map((n) => {
              const active = n.active(pathname);
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-11 items-center ${active ? 'text-green' : 'hover:text-green'}`}
                >
                  {active && <span aria-hidden>&gt;&nbsp;</span>}
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <button type="button" onClick={() => supabase.auth.signOut()} className="min-h-11 text-muted hover:text-fg">
            log out
          </button>
        </header>
      )}
      <main className={`px-4 md:px-6 md:pb-16 ${user ? 'pb-[calc(6rem+env(safe-area-inset-bottom))]' : 'pb-10'}`}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<ToHome />} />
          <Route path="/submit" element={<ToHome />} />
          <Route path="/board" element={<RequireAuth><ToBoard /></RequireAuth>} />
          <Route path="/history" element={<RequireAuth><HistoryPage /></RequireAuth>} />
          <Route path="/groups" element={<RequireAuth><GroupsPage /></RequireAuth>} />
          <Route path="/groups/:groupId" element={<RequireAuth><GroupPage /></RequireAuth>} />
          <Route path="/join/:code" element={<RequireAuth><JoinPage /></RequireAuth>} />
          <Route path="*" element={<ToHome />} />
        </Routes>
      </main>
      {user && (
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-10 flex bg-panel pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          {NAV.map((n) => {
            const active = n.active(pathname);
            return (
              <Link
                key={n.to}
                to={n.to}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-14 flex-1 items-center justify-center border-t-4 ${
                  active ? 'border-green text-green' : 'border-line'
                }`}
              >
                {n.short}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
