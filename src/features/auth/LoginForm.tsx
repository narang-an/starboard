import { useState, type FormEvent } from 'react';
import { buttonClass, inputClass, linkClass } from '../../components/ui';
import { supabase } from '../../lib/supabase';

type Mode = 'signin' | 'signup';

export function LoginForm() {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setError(error.message);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { display_name: displayName.trim() } },
        });
        if (error) setError(error.message);
        else if (!data.session) setMessage('Check your email to confirm your account, then sign in.');
      }
    } finally {
      setBusy(false);
    }
  }

  const label = 'mb-1.5 block';

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-[640px] flex-col items-center gap-5">
      <div className="flex w-full flex-col gap-4 md:flex-row md:gap-5">
        {mode === 'signup' && (
          <label className="block flex-1">
            <span className={label}>display name</span>
            <input
              required
              maxLength={40}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={inputClass}
            />
          </label>
        )}
        <label className="block flex-1">
          <span className={label}>email</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block flex-1">
          <span className={label}>password</span>
          <input
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      {error && <p className="text-coral">{error}</p>}
      {message && <p className="text-green">{message}</p>}

      <button type="submit" disabled={busy} className={`${buttonClass} w-full md:w-auto`}>
        {busy ? 'loading...' : mode === 'signin' ? 'press start' : 'create account'}
      </button>

      <p className="pt-1 text-center text-muted">
        {mode === 'signin' ? 'new pilot? ' : 'have an account? '}
        <button
          type="button"
          onClick={() => {
            setMode(mode === 'signin' ? 'signup' : 'signin');
            setError(null);
            setMessage(null);
          }}
          className={`${linkClass} min-h-11`}
        >
          {mode === 'signin' ? 'create an account' : 'sign in instead'}
        </button>
      </p>
    </form>
  );
}
