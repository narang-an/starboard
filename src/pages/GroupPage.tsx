import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Segmented } from '../components/Segmented';
import { Sprite } from '../components/Sprite';
import {
  buttonClass,
  headlineClass,
  linkClass,
  noticeClass,
  pageClass,
  panelClass,
  quietButtonClass,
  secondaryButtonClass,
} from '../components/ui';
import { useAuth } from '../features/auth/AuthContext';
import { inviteUrl, useGroup, useLeaveGroup } from '../features/groups/hooks';
import { LeaderboardTable } from '../features/leaderboard/LeaderboardTable';
import { useMembersScores } from '../features/leaderboard/hooks';
import { useMyScores } from '../features/scores/hooks';
import type { SubmitNotice } from '../features/submit/SubmitPanel';
import { GAMES } from '../games/registry';
import { ordinal } from '../lib/ascii';
import { PERIODS, periodStart, todayLocal, type Period } from '../lib/dates';
import { setLastGroupId } from '../lib/lastGroup';
import { rankGroup, type RankMode } from '../lib/ranking';

const GAME_OPTIONS = [{ id: 'overall', label: 'overall' }, ...GAMES.map((g) => ({ id: g.id, label: g.name }))];

const MODE_OPTIONS: { id: RankMode; label: string; title: string }[] = [
  { id: 'average', label: 'average', title: 'Average 0–100 score' },
  { id: 'points', label: 'points', title: 'Each game and day, 1st place earns one point per member, 2nd one fewer, ...' },
];

const isPeriod = (p: string | null): p is Period => PERIODS.some((x) => x.id === p);

export function GroupPage() {
  const { groupId = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: group, isPending, isError, error } = useGroup(groupId);
  const leave = useLeaveGroup();
  const { data: myScores } = useMyScores();

  const periodParam = searchParams.get('period');
  const period: Period = isPeriod(periodParam) ? periodParam : 'today';
  const [game, setGame] = useState('overall');
  const [mode, setMode] = useState<RankMode>('average');
  const [copied, setCopied] = useState(false);
  const notice = (location.state as SubmitNotice | null)?.notice;

  useEffect(() => {
    if (group) setLastGroupId(group.id);
  }, [group]);

  const memberIds = useMemo(() => group?.members.map((m) => m.user_id) ?? [], [group]);
  const names = useMemo(() => new Map(group?.members.map((m) => [m.user_id, m.display_name]) ?? []), [group]);
  const scores = useMembersScores(groupId, memberIds, periodStart(period));
  const standings = useMemo(
    () => rankGroup(scores.data ?? [], memberIds, { gameId: game === 'overall' ? null : game, mode }),
    [scores.data, memberIds, game, mode],
  );

  if (isPending) return <p className="text-muted">loading...</p>;
  if (isError) return <p className="text-coral">couldn't load group: {error.message}</p>;
  if (!group) {
    return (
      <p className="text-muted">
        group not found, or you're not a member.{' '}
        <Link to="/groups" className={linkClass}>
          back to groups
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

  const you = standings.find((s) => s.userId === user?.id);
  const leader = standings[0]?.rank === 1 ? standings[0] : undefined;
  const today = todayLocal();
  const playedToday = GAMES.filter((g) => myScores?.some((s) => s.game_id === g.id && s.puzzle_date === today)).length;
  const otherMode = mode === 'average' ? 'points' : 'average';

  return (
    <div className={`${pageClass} max-w-[992px]`}>
      {notice && (
        <p role="status" className={noticeClass}>
          {notice}
        </p>
      )}

      <div className="flex items-center justify-between gap-6">
        <div className="min-w-0 flex-1">
          <h1 className={`${headlineClass} text-coral md:text-4xl md:leading-normal`}>HIGH SCORES</h1>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="min-w-0 text-[26px] leading-tight break-words md:text-[28px]">
              {group.name}
              <span className="hidden md:inline">
                , {group.members.length} player{group.members.length === 1 ? '' : 's'}
              </span>
            </p>
            <div className="flex gap-2 md:hidden">
              <button type="button" onClick={copyInvite} className={`${secondaryButtonClass} px-3`}>
                {copied ? 'copied!' : 'invite'}
              </button>
              <button
                type="button"
                onClick={() => setMode(otherMode)}
                aria-label={`Scoring by ${mode}. Switch to ${otherMode}`}
                className={`${secondaryButtonClass} px-3`}
              >
                by {mode}
              </button>
            </div>
          </div>
        </div>
        <div aria-hidden className="mr-6 hidden animate-march items-end gap-7 lg:flex">
          <Sprite name="ship" className="text-[11px] text-cyan" />
          <Sprite name="trophy" className="text-[11px] text-green" />
          <Sprite name="crab" className="text-[11px] text-coral" />
        </div>
      </div>

      <dl className="hidden grid-cols-3 gap-8 md:grid">
        <Stat
          label="your score"
          value={formatScore(you?.score)}
          note={you?.rank ? `${ordinal(you.rank)} place` : 'no scores yet'}
          color="text-fg"
        />
        <Stat
          label="high score"
          value={formatScore(leader?.score)}
          note={leader ? (names.get(leader.userId) ?? 'unknown') : 'up for grabs'}
          color="text-green"
        />
        <Stat
          label="you played today"
          value={`${playedToday}/${GAMES.length}`}
          note={playedToday === GAMES.length ? 'all games cleared' : `${GAMES.length - playedToday} to go`}
          color="text-cyan"
        />
      </dl>

      <div className="flex flex-col gap-1.5 md:flex-row md:flex-wrap md:gap-x-4 md:gap-y-3">
        <Segmented label="Game" value={game} options={GAME_OPTIONS} onChange={setGame} />
        <Segmented
          label="Period"
          value={period}
          options={PERIODS}
          onChange={(p) => setSearchParams({ period: p }, { replace: true })}
        />
        <Segmented
          label="Scoring"
          value={mode}
          options={MODE_OPTIONS}
          onChange={setMode}
          className="hidden md:flex"
        />
      </div>

      <div className={`${panelClass} px-1.5 py-2.5 md:px-4 md:py-6`}>
        {scores.isError ? (
          <p className="px-3 text-coral">couldn't load scores: {scores.error.message}</p>
        ) : scores.isPending && memberIds.length > 0 ? (
          <p className="px-3 text-muted">loading...</p>
        ) : (
          <LeaderboardTable standings={standings} names={names} mode={mode} currentUserId={user?.id} />
        )}
      </div>

      {mode === 'points' && (
        <p className="text-muted">
          In each game each day, 1st place earns {group.members.length} point{group.members.length === 1 ? '' : 's'}, 2nd
          one fewer, and so on.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-center gap-4 md:justify-start md:gap-6">
        <Link to="/" className={`${buttonClass} max-md:hidden`}>
          add scores
        </Link>
        <button type="button" onClick={copyInvite} className={`${secondaryButtonClass} max-md:hidden md:min-h-13`}>
          {copied ? 'copied!' : 'copy invite link'}
        </button>
        <button type="button" onClick={onLeave} disabled={leave.isPending} className={quietButtonClass}>
          leave group
        </button>
      </div>
    </div>
  );
}

const formatScore = (score: number | null | undefined) => (score == null ? '--' : String(Math.round(score)));

function Stat({ label, value, note, color }: { label: string; value: string; note: string; color: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted">{label}</dt>
      <dd>
        <div className={`font-pixel text-2xl leading-normal ${color}`}>{value}</div>
        <div className="truncate">{note}</div>
      </dd>
    </div>
  );
}
