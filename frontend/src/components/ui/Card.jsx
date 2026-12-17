const CARD_VARIANTS = {
  default: 'bg-vice-surface border border-white/[0.08]',
  glass: 'vice-glass',
  glow: 'vice-glass vice-glow-border',
  interactive:
    'vice-glass transition-all duration-200 hover:border-vice-purple/35 hover:bg-vice-surface/90 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-14px_rgba(168,85,247,0.28)]',
}

export function Card({ children, variant = 'glass', className = '', ...props }) {
  return (
    <div
      className={[
        'rounded-2xl',
        CARD_VARIANTS[variant] ?? CARD_VARIANTS.glass,
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className = '' }) {
  return <div className={['flex flex-col gap-1 p-5 pb-3', className].join(' ')}>{children}</div>
}

export function CardTitle({ children, className = '' }) {
  return (
    <h3 className={['font-display text-base font-semibold text-vice-text', className].join(' ')}>
      {children}
    </h3>
  )
}

export function CardDescription({ children, className = '' }) {
  return <p className={['text-xs leading-relaxed text-vice-muted', className].join(' ')}>{children}</p>
}

export function CardContent({ children, className = '' }) {
  return <div className={['p-5 pt-2', className].join(' ')}>{children}</div>
}

export function CardFooter({ children, className = '' }) {
  return (
    <div
      className={[
        'flex items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-3.5',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  )
}
