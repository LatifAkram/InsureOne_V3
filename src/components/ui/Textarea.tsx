import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn.ts'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, id, error, helperText, disabled, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-htc-caption font-semibold text-text-muted uppercase tracking-wide">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          disabled={disabled}
          className={cn(
            'w-full px-4 py-3 bg-white border rounded-xl text-htc-body2 resize-y min-h-[100px]',
            'focus:outline-none focus:ring-2 transition-all duration-200 placeholder:text-text-light',
            error
              ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500'
              : 'border-gray-200 focus:ring-htc-primary/20 focus:border-htc-primary',
            disabled && 'bg-htc-grey-1 text-text-light cursor-not-allowed opacity-60',
            className
          )}
          {...props}
        />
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

Textarea.displayName = 'Textarea'
export default Textarea
