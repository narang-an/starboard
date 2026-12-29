import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sprite } from '../components/Sprite';
import { buttonClass, coralBox, headlineClass, inputClass, noticeClass, pageClass, panelClass } from '../components/ui';
import { useCreateGroup, useJoinGroup, useMyGroups } from '../features/groups/hooks';
import { useGroupSummaries } from '../features/leaderboard/hooks';
import type { SubmitNotice } from '../features/submit/SubmitPanel';
import { ordinal } from '../lib/ascii';

/** Accept a bare code or a full invite link. */
function extractCode(input: string): string {
  const trimmed = input.trim();
  const m = /\/join\/([^/?#\s]+)/.exec(trimmed);
  return m?.[1] ?? trimmed;
}

export function GroupsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const notice = (location.state as SubmitNotice | null)?.notice;
  const { data: groups, isPending, isError, error } = useMyGroups();
  const { data: summaries } = useGroupSummaries(groups?.map((g) => g.id) ?? []);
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

  const formClass = `${panelClass} flex flex-col gap-3 p-4 md:gap-4.5 md:p-7`;
  const titleClass = 'font-pixel text-[15px] leading-normal md:text-lg';
  const player = 'text-[10px] md:text-[13px]';

  return (
    <div className={`${pageClass} max-w-[812px]`}>
      {notice && (
        <p role="status" className={noticeClass}>
          {notice}. Create or join a group to see the leaderboard.
        </p>
      )}

      <h1 className={`${headlineClass} text-green`}>SELECT GROUP</h1>

      {isPending && <p className="text-muted">loading...</p>}
      {isError && <p className="text-coral">couldn't load groups: {error.message}</p>}
      {groups?.length === 0 && (
        <p className="text-muted">No groups yet. Create one and share the invite link with friends.</p>
      )}
      {groups && groups.length > 0 && (
        <ul aria-label="Your groups" className="border-t-2 border-dotted border-line">
          {groups.map((g) => {
            const summary = summaries?.get(g.id);
            return (
              <li key={g.id} className="border-b-2 border-dotted border-line">
                <Link
                  to={`/groups/${g.id}`}
                  className="group flex min-h-16 items-center gap-4 px-2 py-2 hover:bg-raised focus-visible:bg-raised md:min-h-18 md:px-5"
                >
                  <span
                    aria-hidden
                    className="hidden text-green md:invisible md:inline md:group-hover:visible md:group-focus-visible:visible"
                  >
                    &gt;
                  </span>
                  <span className="mr-auto min-w-0 md:flex md:flex-1 md:items-center md:gap-5">
                    <span className="block truncate text-[28px] leading-tight md:mr-auto md:text-[32px]">{g.name}</span>
                    {summary && (
                      <span className="block shrink-0 leading-tight text-muted">
                        {summary.players} player{summary.players === 1 ? '' : 's'}
                      </span>
                    )}
                  </span>
                  {summary && (
                    <span
                      title="Your rank today"
                      className={`min-w-14 text-right font-pixel text-sm ${rankColor(summary.rank)}`}
                    >
                      <span className="sr-only">your rank today: </span>
                      {summary.rank === null ? '--' : ordinal(summary.rank)}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <div className="grid gap-4 md:grid-cols-2 md:gap-7">
        <form onSubmit={onCreate} className={`${formClass} ${coralBox}`}>
          <div className="flex items-center gap-4 md:flex-col md:items-start">
            <Sprite name="player" className={`${player} text-coral`} />
            <div>
              <h2 className={`${titleClass} text-coral`}>NEW GROUP</h2>
              <label htmlFor="group-name">Name your group</label>
            </div>
          </div>
          <div className="flex gap-2.5 md:flex-col md:gap-4.5">
            <input
              id="group-name"
              required
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
            <button type="submit" disabled={create.isPending || !name.trim()} className={formButtonClass}>
              {create.isPending ? '...' : 'create'}
            </button>
          </div>
          {create.isError && <p className="text-coral">{create.error.message}</p>}
        </form>

        <form onSubmit={onJoin} className={formClass}>
          <div className="flex items-center gap-4 md:flex-col md:items-start">
            <div className="flex gap-3.5">
              <Sprite name="player" className={`${player} text-cyan`} />
              <Sprite name="player" className={`${player} hidden text-coral md:block`} />
              <Sprite name="player" className={`${player} hidden text-green md:block`} />
            </div>
            <div>
              <h2 className={`${titleClass} text-cyan`}>JOIN GROUP</h2>
              <label htmlFor="invite-code">Invite link or code</label>
            </div>
          </div>
          <div className="flex gap-2.5 md:flex-col md:gap-4.5">
            <input
              id="invite-code"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className={inputClass}
            />
            <button type="submit" disabled={join.isPending || !code.trim()} className={formButtonClass}>
              {join.isPending ? '...' : 'join'}
            </button>
          </div>
          {join.isError && <p className="text-coral">{join.error.message}</p>}
        </form>
      </div>
    </div>
  );
}

const formButtonClass = `${buttonClass} mb-1.5 min-w-24 shrink-0 px-3 max-md:min-h-12 max-md:text-xs`;

const rankColor = (rank: number | null) =>
  rank === null ? 'text-muted' : (['', 'text-green', 'text-cyan', 'text-coral'][rank] ?? 'text-fg');
