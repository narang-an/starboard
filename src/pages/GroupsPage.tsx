import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { buttonClass, cardClass, inputClass } from '../components/ui';
import { useCreateGroup, useJoinGroup, useMyGroups } from '../features/groups/hooks';

/** Accept a bare code or a full invite link. */
function extractCode(input: string): string {
  const trimmed = input.trim();
  const m = /\/join\/([^/?#\s]+)/.exec(trimmed);
  return m?.[1] ?? trimmed;
}

export function GroupsPage() {
  const navigate = useNavigate();
  const { data: groups, isPending, isError, error } = useMyGroups();
  const create = useCreateGroup();
  const join = useJoinGroup();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  function onCreate(e: FormEvent) {
    e.preventDefault();
    create.mutate(name, { onSuccess: (id) => navigate(`/groups/${id}`) });
  }

  function onJoin(e: FormEvent) {
    e.preventDefault();
    join.mutate(extractCode(code), { onSuccess: (id) => navigate(`/groups/${id}`) });
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-2xl font-bold">My groups</h1>
        {isPending && <p className="text-zinc-500">Loading…</p>}
        {isError && <p className="text-red-600">Couldn't load groups: {error.message}</p>}
        {groups?.length === 0 && (
          <p className="text-zinc-600 dark:text-zinc-400">
            You're not in any groups yet. Create one and share the invite link with friends.
          </p>
        )}
        {groups && groups.length > 0 && (
          <ul className="grid gap-3 sm:grid-cols-2">
            {groups.map((g) => (
              <li key={g.id}>
                <Link to={`/groups/${g.id}`} className={`${cardClass} block font-medium hover:border-zinc-400`}>
                  {g.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-6 sm:grid-cols-2">
        <form onSubmit={onCreate} className={`${cardClass} space-y-3`}>
          <h2 className="font-semibold">Create a group</h2>
          <input
            required
            maxLength={50}
            placeholder="Group name"
            aria-label="Group name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
          {create.isError && <p className="text-sm text-red-600">{create.error.message}</p>}
          <button type="submit" disabled={create.isPending || !name.trim()} className={buttonClass}>
            {create.isPending ? 'Creating…' : 'Create'}
          </button>
        </form>

        <form onSubmit={onJoin} className={`${cardClass} space-y-3`}>
          <h2 className="font-semibold">Join a group</h2>
          <input
            required
            placeholder="Invite link or code"
            aria-label="Invite link or code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className={inputClass}
          />
          {join.isError && <p className="text-sm text-red-600">{join.error.message}</p>}
          <button type="submit" disabled={join.isPending || !code.trim()} className={buttonClass}>
            {join.isPending ? 'Joining…' : 'Join'}
          </button>
        </form>
      </div>
    </div>
  );
}
