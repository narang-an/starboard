const COLORS = ['text-muted', 'text-cyan', 'text-coral', 'text-orange', 'text-purple'];

/** Deterministic pseudo-random number in [0, 1). */
const noise = (n: number) => Math.abs(Math.sin(n * 127.1 + 11.7) * 43758.5453) % 1;

// Bright stars keep to the side margins so they never sit behind text; the middle only gets faint ones.
const STARS = Array.from({ length: 90 }, (_, i) => {
  const faint = i % 3 === 0;
  const edge = noise(i) * 8 + 0.5;
  return {
    left: faint ? noise(i) * 98 : i % 2 ? edge : 99 - edge,
    top: noise(i + 200) * 97,
    char: '..+*'[Math.floor(noise(i + 400) * 4)],
    className: faint ? 'text-line' : `max-lg:hidden ${COLORS[Math.floor(noise(i + 600) * COLORS.length)]}`,
    twinkle: i % 5 === 0,
  };
});

/** Fixed ASCII starfield behind every page. */
export function Starfield() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden text-xl leading-none">
      {STARS.map((s, i) => (
        <span
          key={i}
          className={`absolute ${s.className} ${s.twinkle ? 'animate-twinkle' : ''}`}
          style={{ left: `${s.left}%`, top: `${s.top}%` }}
        >
          {s.char}
        </span>
      ))}
    </div>
  );
}
