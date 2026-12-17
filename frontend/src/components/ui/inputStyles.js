const INPUT_BASE_CLASS =
  'h-10 w-full rounded-xl border bg-vice-charcoal/90 px-3.5 text-sm text-white placeholder:text-vice-subtle transition-all focus:outline-none focus:ring-2'

export function getInputClass(hasError = false, extra = '') {
  return [
    INPUT_BASE_CLASS,
    hasError
      ? 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20'
      : 'border-white/12 focus:border-vice-blue/60 focus:ring-vice-blue/20',
    extra,
  ].join(' ')
}
