interface Props {
  /** Three readings: left, center, right. */
  items: { label: string; value: string }[];
}

const ALIGN = ['text-left', 'text-center', 'text-right'];

/** Arcade score readout across the top of a page. */
export function Hud({ items }: Props) {
  return (
    <dl className="flex justify-between gap-4 font-pixel">
      {items.map((item, i) => (
        <div key={item.label} className={ALIGN[i]}>
          <dt className="text-[10px] leading-relaxed text-coral uppercase md:text-base">{item.label}</dt>
          <dd className="text-base leading-relaxed md:text-[22px]">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
