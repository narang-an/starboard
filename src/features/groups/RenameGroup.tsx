import { useState, type FormEvent } from 'react';
import { inputClass, quietButtonClass, secondaryButtonClass } from '../../components/ui';
import { useRenameGroup } from './hooks';

interface Props {
  groupId: string;
  name: string;
}

/** Rename button for a wrapping flex row; its form opens on a line of its own below the row. */
export function RenameGroup({ groupId, name }: Props) {
  const rename = useRenameGroup();
  const [draft, setDraft] = useState<string | null>(null);

  function close() {
    rename.reset();
    setDraft(null);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next = draft?.trim();
    if (!next) return;
    if (next === name) return close();
    rename.mutate({ groupId, name: next }, { onSuccess: close });
  }

  if (draft === null) {
    return (
      <button type="button" onClick={() => setDraft(name)} className={quietButtonClass}>
        rename group
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} className="order-last flex w-full flex-wrap items-center justify-center gap-2.5 md:flex-nowrap md:justify-start">
      <input
        aria-label="Group name"
        autoFocus
        required
        maxLength={50}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && close()}
        className={`${inputClass} md:max-w-[480px]`}
      />
      <button type="submit" disabled={rename.isPending || !draft.trim()} className={secondaryButtonClass}>
        {rename.isPending ? 'saving...' : 'save'}
      </button>
      <button type="button" onClick={close} disabled={rename.isPending} className={quietButtonClass}>
        cancel
      </button>
      {rename.isError && (
        <p role="alert" className="w-full text-coral md:w-auto">
          couldn't rename group: {rename.error.message}
        </p>
      )}
    </form>
  );
}
