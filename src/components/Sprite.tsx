import { SPRITES, type SpriteName } from '../lib/ascii';

/** Decorative ASCII sprite. Set its color and font size with className. */
export function Sprite({ name, className = '' }: { name: SpriteName; className?: string }) {
  return (
    <div aria-hidden className={`ascii ${className}`}>
      {SPRITES[name]}
    </div>
  );
}
