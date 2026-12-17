import { Search, X } from 'lucide-react'

export function SearchBar({
  value = '',
  onChange,
  placeholder = 'Search clips, tags, or timecodes...',
  shortcutHint = '⌘K',
  className = '',
  ...props
}) {
  return (
    <div className={['relative flex items-center', className].join(' ')}>
      <Search
        className="pointer-events-none absolute left-3.5 h-4 w-4 text-vice-subtle"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        className={[
          'h-10 w-full rounded-xl bg-vice-surface/85 pl-10 pr-16 text-sm text-vice-text',
          'border border-white/10 placeholder:text-vice-subtle',
          'transition-all duration-200',
          'focus:border-vice-blue/50 focus:bg-vice-surface focus:outline-none focus:ring-2 focus:ring-vice-blue/20',
          '[&::-webkit-search-cancel-button]:hidden',
        ].join(' ')}
        {...props}
      />

      {value ? (
        <button
          type="button"
          onClick={() => onChange?.('')}
          aria-label="Clear search"
          className="absolute right-2.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-vice-muted transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : (
        shortcutHint && (
          <kbd className="pointer-events-none absolute right-2.5 hidden rounded-md border border-white/10 bg-vice-charcoal px-1.5 py-0.5 font-mono text-[10px] text-vice-subtle sm:inline-block">
            {shortcutHint}
          </kbd>
        )
      )}
    </div>
  )
}
