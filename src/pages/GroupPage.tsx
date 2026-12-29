import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { cardClass, secondaryButtonClass, segmentClass } from '../components/ui';
import { useAuth } from '../features/auth/AuthContext';
import { inviteUrl, useGroup, useLeaveGroup } from '../features/groups/hooks';
import { LeaderboardTable } from '../features/leaderboard/LeaderboardTable';
import { useMembersScores } from '../features/leaderboard/hooks';
import { GAMES } from '../games/registry';
import { PERIODS, periodStart, type Period } from '../lib/dates';
import { rankGroup, type RankMode } from '../lib/ranking';

export function GroupPage() {
  const { groupId = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: group, isPending, isError, error } = useGroup(groupId);
  const leave = useLeaveGroup();

  const [gameId, setGameId] = useState<string | null>(null);
  const [period, setPeriod] = useState<Period>('week');
  const [mode, setMode] = useState<RankMode>('average');
  const [copied, setCopied] = useState(false);

  const memberIds = useMemo(() => group?.members.map((m) => m.user_id) ?? [], [group]);
  const names = useMemo(
    () => new Map(group?.members.map((m) => [m.user_id, m.display_name]) ?? []),
    [group],
  );
  const scores = useMembersScores(groupId, memberIds, periodStart(period));
  const standings = useMemo(
    () => rankGroup(scores.data ?? [], memberIds, { gameId, mode }),
    [scores.data, memberIds, gameId, mode],
  );

  if (isPending) return <p className="text-zinc-500">Loading…</p>;
  if (isError) return <p className="text-red-600">Couldn't load group: {error.message}</p>;
  if (!group) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400">
        Group not found, or you're not a member.{' '}
        <Link to="/groups" className="underline">
          Back to groups
        </Link>
      </p>
    );
  }

  async function copyInvite() {
    await navigator.clipboard.writeText(inviteUrl(group!.invite_code));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function onLeave() {
    if (!confirm(`Leave ${group!.name}?`)) return;
    leave.mutate(group!.id, { onSuccess: () => navigate('/groups') });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-bold">{group.name}</h1>
        <button type="button" onClick={copyInvite} className={secondaryButtonClass}>
          {copied ? 'Copied!' : 'Copy invite link'}
        </button>
        <button type="button" onClick={onLeave} disabled={leave.isPending} className={secondaryButtonClass}>
          Leave
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Game">
          <button type="button" onClick={() => setGameId(null)} className={segmentClass(gameId === null)}>
            Overall
          </button>
          {GAMES.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGameId(g.id)}
              className={segmentClass(gameId === g.id)}
            >
              {g.icon} {g.name}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <div className="mr-auto flex flex-wrap gap-1" role="group" aria-label="Period">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={segmentClass(period === p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex gap-1" role="group" aria-label="Scoring">
            <button
              type="button"
              onClick={() => setMode('average')}
              className={segmentClass(mode === 'average')}
              title="Average 0–100 score"
            >
              Average
            </button>
            <button
              type="button"
              onClick={() => setMode('points')}
              className={segmentClass(mode === 'points')}
              title="Points for placing each day: 1st gets one point per group member, 2nd one fewer, ..."
            >
              Placement points
            </button>
          </div>
        </div>
      </div>

      <div className={cardClass}>
        {scores.isError ? (
          <p className="text-red-600">Couldn't load scores: {scores.error.message}</p>
        ) : scores.isPending && memberIds.length > 0 ? (
          <p className="text-zinc-500">Loading…</p>
        ) : (
          <LeaderboardTable standings={standings} names={names} mode={mode} currentUserId={user?.id} />
        )}
      </div>

      <p className="text-sm text-zinc-500">
        {group.members.length} member{group.members.length === 1 ? '' : 's'}.{' '}
        {mode === 'average'
          ? 'Overall is the average of each game’s average score.'
          : 'Each game and day, 1st place earns one point per group member, 2nd one fewer, and so on.'}
      </p>
    </div>
  );
}
