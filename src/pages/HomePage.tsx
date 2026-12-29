import { Navigate, useLocation } from 'react-router-dom';
import { Sprite } from '../components/Sprite';
import { pageClass } from '../components/ui';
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
      <p className="text-center text-muted max-md:hidden">
        {greeting()}
        {name ? `, ${name}` : ''}
      </p>
      <SubmitPanel />
    </div>
  );
}

const LOGO = 'ascii block text-green';

function TitleScreen() {
  // Two lines on phones so the letters can be big; one line when there's room.
  const half = Math.floor(APP_NAME.length / 2);
  const row = 'flex justify-center gap-5 md:gap-8';
  return (
    <div className="flex flex-col items-center gap-6 pt-6 md:gap-9 md:pt-10">
      <div aria-hidden className="flex animate-march flex-col gap-3 md:gap-4.5">
        <div className={row}>
          {[0, 1].map((i) => (
            <Sprite key={i} name="boss" className="text-[7px] text-green md:text-[9px]" />
          ))}
        </div>
        <div className={row}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Sprite key={i} name="moth" className={`text-[6px] text-coral md:text-[8px] ${i > 2 ? 'max-md:hidden' : ''}`} />
          ))}
        </div>
        <div className={row}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <Sprite key={i} name="bug" className={`text-[6px] text-cyan md:text-[8px] ${i > 3 ? 'max-md:hidden' : ''}`} />
          ))}
        </div>
      </div>
      <h1>
        <span className="sr-only">{APP_NAME}</span>
        <span aria-hidden className="flex flex-col items-center gap-3.5 md:hidden">
          <span className={`${LOGO} text-[14px]`}>{banner(APP_NAME.slice(0, half))}</span>
          <span className={`${LOGO} text-[14px]`}>{banner(APP_NAME.slice(half))}</span>
        </span>
        <span aria-hidden className={`${LOGO} hidden text-[16px] md:block lg:text-[22px]`}>
          {banner(APP_NAME)}
        </span>
      </h1>
      <p className="max-w-[280px] text-center text-balance md:max-w-none md:text-3xl">
        Daily puzzles. One high score to beat.
      </p>
      <LoginForm />
      <div aria-hidden className="flex flex-col items-center gap-2">
        <div className="h-8 w-1 animate-laser" />
        <Sprite name="ship" className="text-[9px] text-fg md:text-[12px]" />
      </div>
    </div>
  );
}
