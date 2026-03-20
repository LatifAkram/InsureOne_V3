import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn.ts'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'text' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-300 ease-smooth rounded-lg',
          {
            'bg-htc-btn text-white hover:bg-htc-btn-hover hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0': variant === 'primary',
            'bg-transparent text-htc-btn border-2 border-htc-btn hover:bg-htc-btn-secondary-hover hover:-translate-y-0.5': variant === 'secondary',
            'text-htc-btn hover:text-htc-btn-hover bg-transparent': variant === 'text',
            'bg-transparent hover:bg-htc-grey-1 text-text-muted': variant === 'ghost',
          },
          {
            'px-4 py-2 text-sm': size === 'sm',
            'px-5 py-2.5 text-sm': size === 'md',
            'px-6 py-3 text-base': size === 'lg',
          },
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-htc-btn-disabled disabled:text-text-muted',
          className
        )}
        {...props}
      >
        {loading && (
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        )}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
export default Button
