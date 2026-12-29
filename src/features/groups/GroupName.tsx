import { useState, type FormEvent } from 'react';
import { inputClass, quietButtonClass, secondaryButtonClass } from '../../components/ui';
import { useRenameGroup } from './hooks';

interface Props {
  groupId: string;
  name: string;
  canRename: boolean;
}

/** The group's name, with a rename form for its owner. */
export function GroupName({ groupId, name, canRename }: Props) {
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
      <div className="flex flex-wrap items-center justify-center">
        <p className="min-w-0 text-[26px] leading-tight break-words md:text-[28px]">{name}</p>
        {canRename && (
          <button type="button" onClick={() => setDraft(name)} className={quietButtonClass}>
            rename
          </button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto mt-2 flex max-w-[480px] flex-wrap items-center justify-center gap-2.5">
      <input
        aria-label="Group name"
        autoFocus
        required
        maxLength={50}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && close()}
        className={inputClass}
      />
      <button type="submit" disabled={rename.isPending || !draft.trim()} className={secondaryButtonClass}>
        {rename.isPending ? 'saving...' : 'save'}
      </button>
      <button type="button" onClick={close} disabled={rename.isPending} className={quietButtonClass}>
        cancel
      </button>
      {rename.isError && (
        <p role="alert" className="w-full text-coral">
          couldn't rename group: {rename.error.message}
        </p>
      )}
    </form>
  );
}
