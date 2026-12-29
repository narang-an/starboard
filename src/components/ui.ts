// Shared Tailwind class strings.

/** Box with a notched pixel frame. Cyan by default; add coralBox for coral. */
export const panelClass = 'pixel-box bg-panel';
export const coralBox = '[--box:var(--color-coral)]';

export const inputClass =
  'block min-h-12 w-full min-w-0 bg-ink px-3.5 text-fg shadow-[inset_0_0_0_2px_var(--color-edge)] outline-none placeholder:text-muted focus:shadow-[inset_0_0_0_3px_var(--color-green)]';

export const buttonClass =
  'inline-flex min-h-13 items-center justify-center bg-green px-6 font-pixel text-sm text-ink uppercase shadow-[0_6px_0_var(--color-green-dark)] hover:brightness-110 active:translate-y-1 active:shadow-[0_2px_0_var(--color-green-dark)] disabled:cursor-not-allowed disabled:opacity-40';

export const secondaryButtonClass =
  'inline-flex min-h-11 items-center justify-center bg-raised px-4 text-fg hover:bg-line disabled:opacity-40';

export const quietButtonClass =
  'inline-flex min-h-11 items-center justify-center px-3 text-muted hover:text-fg disabled:opacity-40';

export const linkClass = 'text-cyan underline underline-offset-4 hover:text-fg';

export const headlineClass = 'font-pixel text-[22px] leading-normal md:text-3xl md:leading-normal';

export const noticeClass = 'pixel-box bg-panel px-4 py-2 text-green [--box:var(--color-green)]';

/** Page column; pages choose their own max width. */
export const pageClass = 'mx-auto flex flex-col gap-5 pt-2 md:gap-8 md:pt-6';
