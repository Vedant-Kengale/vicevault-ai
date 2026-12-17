import { Loader2 } from 'lucide-react'

const VARIANT_CLASSES = {
  primary:
    'bg-gradient-to-r from-vice-purple via-fuchsia-600 to-vice-pink text-white shadow-[0_6px_22px_-6px_rgba(168,85,247,0.55)] hover:brightness-110 border border-white/15',
  secondary:
    'bg-vice-elevated/90 text-vice-text border border-white/10 hover:border-vice-purple/40 hover:bg-vice-elevated',
  accent:
    'bg-vice-blue/15 text-vice-blue border border-vice-blue/35 hover:bg-vice-blue/25 hover:border-vice-blue/60',
  outline:
    'bg-transparent text-vice-text border border-white/15 hover:border-vice-purple/50 hover:bg-white/[0.04]',
  ghost:
    'bg-transparent text-vice-muted hover:text-vice-text hover:bg-white/[0.06] border border-transparent',
  danger:
    'bg-rose-500/15 text-rose-300 border border-rose-500/35 hover:bg-rose-500/25',
}

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-11 px-5 text-sm gap-2.5 rounded-xl',
  icon: 'h-9 w-9 p-0 rounded-xl justify-center',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
  type = 'button',
  ...props
}) {
  const isDisabled = disabled || loading

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center font-medium tracking-tight transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vice-blue/70 focus-visible:ring-offset-2 focus-visible:ring-offset-vice-obsidian',
        'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
        VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
        className,
      ].join(' ')}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
      )}
      {children}
      {!loading && rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
    </button>
  )
}
