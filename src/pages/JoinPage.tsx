import { Link, useNavigate, useParams } from 'react-router-dom';
import { buttonClass, cardClass } from '../components/ui';
import { useGroupPreview, useJoinGroup } from '../features/groups/hooks';

export function JoinPage() {
  const { code = '' } = useParams();
  const navigate = useNavigate();
  const { data: preview, isPending, isError, error } = useGroupPreview(code);
  const join = useJoinGroup();

  if (isPending) return <p className="text-zinc-500">Loading…</p>;
  if (isError) return <p className="text-red-600">Couldn't load invite: {error.message}</p>;
  if (!preview) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400">
        This invite link isn't valid.{' '}
        <Link to="/groups" className="underline">
          Go to groups
        </Link>
      </p>
    );
  }

  return (
    <div className={`${cardClass} mx-auto max-w-sm space-y-4 text-center`}>
      <p className="text-zinc-600 dark:text-zinc-400">You've been invited to join</p>
      <h1 className="text-2xl font-bold">{preview.name}</h1>
      <p className="text-sm text-zinc-500">
        {preview.member_count} member{Number(preview.member_count) === 1 ? '' : 's'}
      </p>
      {join.isError && <p className="text-sm text-red-600">{join.error.message}</p>}
      <button
        type="button"
        disabled={join.isPending}
        onClick={() => join.mutate(code, { onSuccess: (id) => navigate(`/groups/${id}`) })}
        className={buttonClass}
      >
        {join.isPending ? 'Joining…' : 'Join group'}
      </button>
    </div>
  );
}
