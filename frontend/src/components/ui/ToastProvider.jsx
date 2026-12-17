import { useCallback, useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, Sparkles, X } from 'lucide-react'
import { ToastContext } from './toastContext'

const TOAST_STYLES = {
  success: {
    border: 'border-emerald-500/35',
    iconColor: 'text-emerald-400',
    Icon: CheckCircle2,
  },
  error: {
    border: 'border-rose-500/40',
    iconColor: 'text-rose-400',
    Icon: AlertTriangle,
  },
  info: {
    border: 'border-vice-blue/40',
    iconColor: 'text-vice-blue',
    Icon: Info,
  },
  vice: {
    border: 'border-vice-purple/45',
    iconColor: 'text-vice-pink',
    Icon: Sparkles,
  },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const showToast = useCallback(
    ({ title, description = '', variant = 'vice', duration = 4000 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }])

      if (duration > 0) {
        window.setTimeout(() => {
          dismissToast(id)
        }, duration)
      }
      return id
    },
    [dismissToast],
  )

  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      >
        {toasts.map((toast) => {
          const config = TOAST_STYLES[toast.variant] ?? TOAST_STYLES.vice
          const { Icon } = config
          return (
            <div
              key={toast.id}
              role="status"
              className={[
                'pointer-events-auto flex items-start gap-3 rounded-xl p-3.5 vice-glass-elevated border transition-all duration-200',
                config.border,
              ].join(' ')}
            >
              <Icon className={['mt-0.5 h-4 w-4 shrink-0', config.iconColor].join(' ')} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-vice-text">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs leading-relaxed text-vice-muted">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-vice-subtle transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
