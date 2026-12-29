import { Navigate, useLocation } from 'react-router-dom';
import { Sprite } from '../components/Sprite';
import { headlineClass, pageClass } from '../components/ui';
import { APP_NAME } from '../config';
import { useAuth } from '../features/auth/AuthContext';
import { LoginForm } from '../features/auth/LoginForm';
import { SubmitPanel } from '../features/submit/SubmitPanel';
import { banner } from '../lib/ascii';

function greeting(now = new Date()): string {
  const h = now.getHours();
  return h < 5 ? 'up late' : h < 12 ? 'good morning' : h < 18 ? 'good afternoon' : 'good evening';
}

/** Signed out: title screen with login. Signed in: paste scores. */
export function HomePage() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  // Came here from a protected page (e.g. an invite link) and just signed in: go back.
  if (user && from && from !== '/') return <Navigate to={from} replace />;

  if (loading) return <p className="text-muted">loading...</p>;
  if (!user) return <TitleScreen />;

  const name = (user.user_metadata as { display_name?: string } | undefined)?.display_name;

  return (
    <div className={`${pageClass} max-w-[712px]`}>
      <div className="text-center">
        <p className="text-muted">
          {greeting()}
          {name ? `, ${name}` : ''}
        </p>
        <h1 className={`${headlineClass} text-green max-md:text-base`}>HOW'D YOU DO TODAY?</h1>
      </div>
      <SubmitPanel />
    </div>
  );
}

const LOGO = 'ascii block text-green';

function TitleScreen() {
  // Two lines on phones so the letters can be big; one line when there's room.
  const half = Math.ceil(APP_NAME.length / 2);
  const sprite = 'text-[10px] md:text-[14px]';
  return (
    <div className="flex flex-col items-center gap-6 pt-6 md:gap-10 md:pt-14">
      <div aria-hidden className="flex animate-march items-end gap-5 md:gap-14">
        <Sprite name="ship" className={`${sprite} text-cyan`} />
        <Sprite name="crab" className={`${sprite} hidden text-coral md:block`} />
        <Sprite name="trophy" className={`${sprite} text-green`} />
        <Sprite name="crab" className={`${sprite} text-coral`} />
        <Sprite name="ship" className={`${sprite} hidden text-cyan md:block`} />
      </div>
      <h1>
        <span className="sr-only">{APP_NAME}</span>
        <span aria-hidden className="flex flex-col items-center gap-3.5 md:hidden">
          <span className={`${LOGO} text-lg`}>{banner(APP_NAME.slice(0, half))}</span>
          <span className={`${LOGO} text-lg`}>{banner(APP_NAME.slice(half))}</span>
        </span>
        <span aria-hidden className={`${LOGO} hidden text-[20px] md:block lg:text-2xl`}>
          {banner(APP_NAME)}
        </span>
      </h1>
      <p className="max-w-[280px] text-center text-balance md:max-w-none md:text-3xl">
        Daily puzzles, ranked against your friends.
      </p>
      <LoginForm />
    </div>
  );
}
