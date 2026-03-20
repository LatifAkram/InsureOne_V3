import { cn } from '@/lib/cn.ts'
import { Check } from 'lucide-react'

interface CheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  disabled?: boolean
}

export default function Checkbox({ checked, onChange, label, disabled = false }: CheckboxProps) {
  return (
    <label className={cn('inline-flex items-center gap-2.5 cursor-pointer select-none', disabled && 'opacity-50 cursor-not-allowed')}>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={cn(
          'w-5 h-5 rounded flex items-center justify-center border-2 transition-all duration-200',
          'focus:outline-none focus:ring-2 focus:ring-htc-btn/30',
          checked
            ? 'bg-htc-primary border-htc-primary'
            : 'bg-white border-gray-300 hover:border-htc-primary'
        )}
      >
        {checked && <Check size={14} className="text-white" strokeWidth={3} />}
      </button>
      {label && <span className="text-htc-body2 text-text-main">{label}</span>}
    </label>
  )
}
