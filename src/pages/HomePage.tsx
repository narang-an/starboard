import { Link } from 'react-router-dom';
import { GAMES } from '../games/registry';

export function HomePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Compare your daily game scores with friends</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Paste the share text from any supported game and we'll score it.
      </p>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {GAMES.map((g) => (
          <li
            key={g.id}
            className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <span className="mr-2 text-xl">{g.icon}</span>
            <span className="font-medium">{g.name}</span>
          </li>
        ))}
      </ul>
      <Link
        to="/submit"
        className="inline-block rounded-md bg-zinc-900 px-4 py-2 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
      >
        Paste scores
      </Link>
    </div>
  );
}
