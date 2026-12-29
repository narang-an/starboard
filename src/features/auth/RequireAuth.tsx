import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

/** Sends signed-out visitors to the home page (which shows the login form), then back here after login. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="text-muted">loading...</p>;
  if (!user) return <Navigate to="/" replace state={{ from: location.pathname }} />;
  return children;
}
