const BADGE_VARIANTS = {
  neutral: 'bg-white/[0.06] text-vice-muted border-white/10',
  purple: 'bg-vice-purple/15 text-purple-200 border-vice-purple/35',
  blue: 'bg-vice-blue/15 text-cyan-200 border-vice-blue/35',
  pink: 'bg-vice-pink/15 text-pink-200 border-vice-pink/35',
  success: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  warning: 'bg-amber-500/15 text-amber-200 border-amber-500/30',
}

export function Badge({ children, variant = 'neutral', dot = false, className = '' }) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide',
        BADGE_VARIANTS[variant] ?? BADGE_VARIANTS.neutral,
        className,
      ].join(' ')}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  )
}
