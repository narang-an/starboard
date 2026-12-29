interface Props<T extends string> {
  label: string;
  value: T;
  options: { id: T; label: string; title?: string }[];
  onChange: (value: T) => void;
  className?: string;
}

/** Row of blocky toggle buttons; exactly one is on. Fills the width on phones. */
export function Segmented<T extends string>({ label, value, options, onChange, className = 'flex' }: Props<T>) {
  return (
    <div role="group" aria-label={label} className={`flex-wrap gap-1 ${className}`}>
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            title={o.title}
            aria-pressed={active}
            onClick={() => onChange(o.id)}
            className={`min-h-11 flex-auto px-1.5 text-xl md:flex-none md:px-3 md:text-2xl ${
              active ? 'bg-fg text-ink' : 'bg-chip text-fg hover:bg-raised'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
