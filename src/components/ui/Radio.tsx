import { cn } from '@/lib/cn.ts'

interface RadioProps {
  checked: boolean
  onChange: () => void
  label?: string
  disabled?: boolean
  name?: string
}

export default function Radio({ checked, onChange, label, disabled = false, name }: RadioProps) {
  return (
    <label className={cn('inline-flex items-center gap-2.5 cursor-pointer select-none', disabled && 'opacity-50 cursor-not-allowed')}>
      <button
        type="button"
        role="radio"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange()}
        className={cn(
          'w-5 h-5 rounded-full flex items-center justify-center border-2 transition-all duration-200',
          'focus:outline-none focus:ring-2 focus:ring-htc-btn/30',
          checked
            ? 'border-htc-primary'
            : 'border-gray-300 hover:border-htc-primary'
        )}
      >
        {checked && <span className="w-2.5 h-2.5 rounded-full bg-htc-primary" />}
      </button>
      {label && <span className="text-htc-body2 text-text-main">{label}</span>}
    </label>
  )
}
