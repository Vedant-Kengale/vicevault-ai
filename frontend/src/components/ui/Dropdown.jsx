import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export function Dropdown({
  options = [],
  value,
  onChange,
  placeholder = 'Select option',
  label = null,
  align = 'left',
  className = '',
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  const selectedOption = options.find((opt) => opt.value === value)

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    window.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      window.removeEventListener('keydown', handleEscape)
    }
  }, [])

  return (
    <div ref={containerRef} className={['relative inline-block text-left', className].join(' ')}>
      {label && (
        <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-vice-muted">
          {label}
        </span>
      )}

      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={[
          'flex h-10 w-full min-w-[180px] items-center justify-between gap-2.5 rounded-xl px-3.5 text-sm transition-all duration-200 cursor-pointer',
          'bg-vice-surface/90 border text-vice-text',
          open
            ? 'border-vice-purple/50 ring-2 ring-vice-purple/20'
            : 'border-white/10 hover:border-white/20',
        ].join(' ')}
      >
        <span className="flex items-center gap-2 truncate">
          {selectedOption?.icon && (
            <span className="text-vice-blue shrink-0">{selectedOption.icon}</span>
          )}
          <span className={selectedOption ? 'text-vice-text' : 'text-vice-muted'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={[
            'h-4 w-4 shrink-0 text-vice-muted transition-transform duration-200',
            open ? 'rotate-180 text-vice-purple' : '',
          ].join(' ')}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className={[
            'absolute z-40 mt-2 w-full min-w-[210px] overflow-hidden rounded-xl p-1.5 vice-glass-elevated',
            align === 'right' ? 'right-0' : 'left-0',
          ].join(' ')}
        >
          {options.map((option) => {
            const isSelected = option.value === value
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange?.(option.value)
                    setOpen(false)
                  }}
                  className={[
                    'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer',
                    isSelected
                      ? 'bg-vice-purple/20 text-white'
                      : 'text-vice-muted hover:bg-white/[0.06] hover:text-vice-text',
                  ].join(' ')}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {option.icon && <span className="shrink-0">{option.icon}</span>}
                    <span className="flex flex-col">
                      <span className="font-medium leading-tight">{option.label}</span>
                      {option.description && (
                        <span className="text-[11px] text-vice-subtle">{option.description}</span>
                      )}
                    </span>
                  </span>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-vice-blue" />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
