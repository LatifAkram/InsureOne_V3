import { forwardRef, type SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/cn.ts'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: { value: string; label: string }[]
  error?: string
  helperText?: string
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, id, options, error, helperText, disabled, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-htc-caption font-semibold text-text-muted uppercase tracking-wide">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={id}
          disabled={disabled}
          className={cn(
            'w-full px-4 py-3 bg-white border rounded-xl text-htc-body2 appearance-none',
            'focus:outline-none focus:ring-2 transition-all duration-200',
            error
              ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500'
              : 'border-gray-200 focus:ring-htc-primary/20 focus:border-htc-primary',
            disabled && 'bg-htc-grey-1 text-text-light cursor-not-allowed opacity-60',
            className
          )}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && (
          <p className="text-htc-caption text-red-500">{error}</p>
        )}
        {!error && helperText && (
          <p className="text-htc-caption text-text-light">{helperText}</p>
        )}
      </div>
    )
  }
)

Select.displayName = 'Select'
export default Select
