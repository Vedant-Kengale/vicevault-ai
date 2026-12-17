export function FormField({
  id,
  label,
  error = '',
  hint = '',
  required = false,
  className = '',
  children,
}) {
  return (
    <div className={['space-y-1.5', className].join(' ')}>
      {label && (
        <label
          htmlFor={id}
          className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-vice-muted"
        >
          <span>
            {label}
            {required && <span className="ml-1 text-vice-pink">*</span>}
          </span>
          {hint && <span className="normal-case tracking-normal text-vice-subtle">{hint}</span>}
        </label>
      )}
      {children}
      {error && (
        <p className="text-xs text-rose-400" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
