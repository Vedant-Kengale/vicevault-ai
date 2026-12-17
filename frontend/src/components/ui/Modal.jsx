import { useEffect } from 'react'
import { X } from 'lucide-react'

const MODAL_SIZES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer = null,
  size = 'md',
}) {
  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vice-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={[
          'relative z-10 w-full overflow-hidden rounded-2xl vice-glass-elevated vice-glow-border',
          'animate-[fadeIn_160ms_ease-out]',
          MODAL_SIZES[size] ?? MODAL_SIZES.md,
        ].join(' ')}
      >
        <div className="h-[2px] w-full vice-brand-gradient opacity-80" />

        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-4">
          <div>
            <h2 id="vice-modal-title" className="font-display text-lg font-semibold text-vice-text">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-xs text-vice-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-vice-muted transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-2.5 border-t border-white/[0.08] bg-vice-charcoal/60 px-6 py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
