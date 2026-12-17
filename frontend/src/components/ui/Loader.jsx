export function Spinner({ size = 'md', label = 'Loading', className = '' }) {
  const sizeMap = {
    sm: 'h-4 w-4 border-2',
    md: 'h-6 w-6 border-2',
    lg: 'h-10 w-10 border-[3px]',
  }

  return (
    <span
      role="status"
      aria-label={label}
      className={[
        'inline-block animate-spin rounded-full border-vice-purple/25 border-t-vice-blue border-r-vice-purple',
        sizeMap[size] ?? sizeMap.md,
        className,
      ].join(' ')}
    />
  )
}

export function PulseBar({ progress = 68, label = 'Analyzing GTA VI highlights...', className = '' }) {
  const clamped = Math.max(0, Math.min(100, progress))
  return (
    <div className={['space-y-2', className].join(' ')}>
      <div className="flex items-center justify-between text-xs">
        <span className="text-vice-muted">{label}</span>
        <span className="font-mono text-vice-blue">{clamped}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full vice-brand-gradient transition-all duration-500"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}

export function SkeletonCard({ className = '' }) {
  return (
    <div
      className={[
        'overflow-hidden rounded-2xl vice-glass p-4 animate-pulse',
        className,
      ].join(' ')}
    >
      <div className="aspect-[16/10] w-full rounded-xl bg-white/[0.06]" />
      <div className="mt-4 space-y-2.5">
        <div className="h-4 w-3/4 rounded-md bg-white/[0.08]" />
        <div className="h-3 w-1/2 rounded-md bg-white/[0.05]" />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="h-6 w-20 rounded-full bg-white/[0.06]" />
        <div className="h-8 w-24 rounded-lg bg-white/[0.06]" />
      </div>
    </div>
  )
}
