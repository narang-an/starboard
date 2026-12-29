import { Link, useNavigate, useParams } from 'react-router-dom';
import { Sprite } from '../components/Sprite';
import { buttonClass, linkClass, quietButtonClass } from '../components/ui';
import { useGroupPreview, useJoinGroup, useMyGroups } from '../features/groups/hooks';

const COLORS = ['text-cyan', 'text-coral', 'text-green'];
/** Most existing players to draw; bigger groups just show the count. */
const MAX_DRAWN = 5;

export function JoinPage() {
  const { code = '' } = useParams();
  const navigate = useNavigate();
  const { data: preview, isPending, isError, error } = useGroupPreview(code);
  const { data: myGroups, isPending: groupsPending } = useMyGroups();
  const join = useJoinGroup();

  if (isPending || groupsPending) return <p className="text-muted">loading...</p>;
  if (isError) return <p className="text-coral">couldn't load invite: {error.message}</p>;
  if (!preview) {
    return (
      <p className="text-muted">
        this invite link isn't valid.{' '}
        <Link to="/groups" className={linkClass}>
          go to groups
        </Link>
      </p>
    );
  }

  const count = Number(preview.member_count);
  const isMember = myGroups?.some((g) => g.id === preview.id) ?? false;
  const others = isMember ? count - 1 : count;
  const drawn = Math.min(others, MAX_DRAWN);

  return (
    <div className="mx-auto flex max-w-[812px] flex-col items-center gap-10 pt-6 text-center md:gap-11 md:pt-14">
      <div className="w-full">
        <p className="mb-3 text-[26px] md:text-[28px]">{isMember ? "You're already in" : "You've been invited to"}</p>
        <h1 className="font-pixel text-[28px] leading-snug break-words text-green uppercase md:text-5xl md:leading-snug">
          {preview.name}
        </h1>
      </div>

      <div aria-hidden className="flex max-w-[340px] flex-wrap justify-center gap-x-6 gap-y-8 md:max-w-none">
        {Array.from({ length: drawn }, (_, i) => (
          <Player key={i} color={COLORS[i % COLORS.length]!} label={`${i + 1}P`} />
        ))}
        <Player color="text-fg" label="YOU" blink={!isMember} />
      </div>

      <p className="text-[28px] md:text-3xl">
        {count} player{count === 1 ? ' is' : 's are'} in{isMember ? ', including you.' : '. '}
        {!isMember && <span className="inline-block">Ready, player {count + 1}?</span>}
      </p>

      {join.isError && <p className="text-coral">{join.error.message}</p>}
      <div className="flex w-full flex-col items-center gap-5">
        {isMember ? (
          <Link to={`/groups/${preview.id}`} className={`${buttonClass} w-full md:w-auto`}>
            go to leaderboard
          </Link>
        ) : (
          <>
            <button
              type="button"
              disabled={join.isPending}
              onClick={() => join.mutate(code, { onSuccess: (id) => navigate(`/groups/${id}`) })}
              className={`${buttonClass} w-full md:w-auto`}
            >
              {join.isPending ? 'joining...' : 'join group'}
            </button>
            <Link to="/groups" className={quietButtonClass}>
              not now
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

function Player({ color, label, blink = false }: { color: string; label: string; blink?: boolean }) {
  return (
    <div className={`flex w-22 flex-col items-center gap-2.5 md:w-28 ${color} ${blink ? 'animate-blink' : ''}`}>
      <Sprite name="ship" className="text-[10px] md:text-[12px]" />
      <span className="font-pixel text-xs md:text-sm">{label}</span>
    </div>
  );
}
