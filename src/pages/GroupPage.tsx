import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Hud } from '../components/Hud';
import { Segmented } from '../components/Segmented';
import { Sprite } from '../components/Sprite';
import {
  buttonClass,
  headlineClass,
  linkClass,
  noticeClass,
  pageClass,
  quietButtonClass,
  secondaryButtonClass,
} from '../components/ui';
import { useAuth } from '../features/auth/AuthContext';
import { inviteUrl, useGroup, useLeaveGroup } from '../features/groups/hooks';
import { RenameGroup } from '../features/groups/RenameGroup';
import { BattleView } from '../features/leaderboard/BattleView';
import { LeaderboardTable } from '../features/leaderboard/LeaderboardTable';
import { useMembersScores } from '../features/leaderboard/hooks';
import { useMyScores } from '../features/scores/hooks';
import type { SubmitNotice } from '../features/submit/SubmitPanel';
import { GAMES } from '../games/registry';
import { ordinal } from '../lib/ascii';
import { PERIODS, periodStart, todayLocal, type Period } from '../lib/dates';
import { setLastGroupId } from '../lib/lastGroup';
import { rankGroup } from '../lib/ranking';

const GAME_OPTIONS = [{ id: 'overall', label: 'overall' }, ...GAMES.map((g) => ({ id: g.id, label: g.name }))];

type View = 'race' | 'battle';

const VIEW_OPTIONS: { id: View; label: string }[] = [
  { id: 'race', label: 'race' },
  { id: 'battle', label: 'battle' },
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
  const view: View = searchParams.get('view') === 'battle' ? 'battle' : 'race';
  const [game, setGame] = useState('overall');
  const [copied, setCopied] = useState(false);
  const notice = (location.state as SubmitNotice | null)?.notice;

  useEffect(() => {
    if (group) setLastGroupId(group.id);
  }, [group]);

  const memberIds = useMemo(() => group?.members.map((m) => m.user_id) ?? [], [group]);
  const names = useMemo(() => new Map(group?.members.map((m) => [m.user_id, m.display_name]) ?? []), [group]);
  const scores = useMembersScores(groupId, memberIds, periodStart(period));
  const standings = useMemo(
    () => rankGroup(scores.data ?? [], memberIds, game === 'overall' ? null : game),
    [scores.data, memberIds, game],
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

  function setParam(key: string, value: string) {
    setSearchParams(
      (prev) => {
        prev.set(key, value);
        return prev;
      },
      { replace: true },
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

  const isOwner = group.members.some((m) => m.user_id === user?.id && m.role === 'owner');
  const you = standings.find((s) => s.userId === user?.id);
  const leader = standings[0]?.rank === 1 ? standings[0] : undefined;
  const today = todayLocal();
  const playedToday = GAMES.filter((g) => myScores?.some((s) => s.game_id === g.id && s.puzzle_date === today)).length;

  return (
    <div className={`${pageClass} max-w-[992px]`}>
      {notice && (
        <p role="status" className={noticeClass}>
          {notice}
        </p>
      )}

      <Hud
        items={[
          { label: 'you', value: formatScore(you?.score) },
          { label: 'high score', value: formatScore(leader?.score) },
          { label: 'rank', value: you?.rank ? ordinal(you.rank) : '--' },
        ]}
      />

      <div aria-hidden className="flex animate-march items-center justify-center gap-6 md:gap-9">
        <Sprite name="bug" className="hidden text-[8px] text-cyan md:block" />
        <Sprite name="moth" className="text-[6px] text-coral md:text-[8px]" />
        <Sprite name="boss" className="text-[7px] text-green md:text-[10px]" />
        <Sprite name="moth" className="text-[6px] text-coral md:text-[8px]" />
        <Sprite name="bug" className="hidden text-[8px] text-cyan md:block" />
      </div>

      <div className="text-center">
        <h1 className={`${headlineClass} text-coral`}>TOP PILOTS</h1>
        <p className="text-[26px] leading-tight break-words md:text-[28px]">{group.name}</p>
      </div>

      <div className="flex flex-col gap-1.5 md:flex-row md:flex-wrap md:justify-center md:gap-x-4 md:gap-y-3">
        <Segmented label="Game" value={game} options={GAME_OPTIONS} onChange={setGame} />
        <Segmented label="Period" value={period} options={PERIODS} onChange={(p) => setParam('period', p)} />
        <Segmented
          label="View"
          value={view}
          options={VIEW_OPTIONS}
          onChange={(v) => setParam('view', v)}
          className="hidden md:flex"
        />
      </div>

      {scores.isError ? (
        <p className="text-coral">couldn't load scores: {scores.error.message}</p>
      ) : scores.isPending && memberIds.length > 0 ? (
        <p className="text-muted">loading...</p>
      ) : (
        <>
          {/* Battle view needs the width, so phones always get the race. */}
          <div className={view === 'battle' ? 'md:hidden' : ''}>
            <LeaderboardTable standings={standings} names={names} currentUserId={user?.id} />
          </div>
          {view === 'battle' && (
            <div className="hidden md:block">
              <BattleView standings={standings} names={names} currentUserId={user?.id} />
            </div>
          )}
        </>
      )}

      <div className="flex items-end gap-3.5">
        {GAMES.map((g, i) => (
          <Sprite key={g.id} name="ship" className={`text-[5px] ${i < playedToday ? 'text-fg' : 'text-line'}`} />
        ))}
        <span className="leading-none">
          {playedToday} of {GAMES.length} games played today
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 md:justify-start md:gap-6">
        <Link to="/" className={`${buttonClass} max-md:hidden`}>
          add scores
        </Link>
        <button type="button" onClick={copyInvite} className={`${secondaryButtonClass} min-h-13 max-md:w-full`}>
          {copied ? 'copied!' : 'copy invite link'}
        </button>
        {isOwner && <RenameGroup key={group.id} groupId={group.id} name={group.name} />}
        <button type="button" onClick={onLeave} disabled={leave.isPending} className={quietButtonClass}>
          leave group
        </button>
      </div>
    </div>
  );
}

const formatScore = (score: number | null | undefined) => (score == null ? '--' : String(Math.round(score)));
