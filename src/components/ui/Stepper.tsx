import { cn } from '@/lib/cn.ts'
import { Check } from 'lucide-react'

interface Step {
  label: string
}

interface StepperProps {
  steps: Step[]
  currentStep: number
  direction?: 'horizontal' | 'vertical'
  className?: string
}

export default function Stepper({ steps, currentStep, direction = 'horizontal', className }: StepperProps) {
  if (direction === 'vertical') {
    return (
      <div className={cn('flex flex-col', className)}>
        {steps.map((step, i) => {
          const isCompleted = i < currentStep
          const isCurrent = i === currentStep
          return (
            <div key={i} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 shrink-0',
                    isCompleted && 'bg-green-500 border-green-500 text-white',
                    isCurrent && 'bg-htc-primary border-htc-primary text-white',
                    !isCompleted && !isCurrent && 'bg-white border-gray-300 text-text-light'
                  )}
                >
                  {isCompleted ? <Check size={14} strokeWidth={3} /> : i + 1}
                </div>
                {i < steps.length - 1 && (
                  <div className={cn('w-0.5 flex-1 min-h-[32px] my-1', isCompleted ? 'bg-green-500' : 'bg-gray-200')} />
                )}
              </div>
              <div className="pt-1 pb-4">
                <p className="text-htc-caption text-text-light">Step {i + 1}</p>
                <p className={cn('text-htc-subtitle2', isCurrent || isCompleted ? 'text-text-main' : 'text-text-light')}>
                  {step.label}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className={cn('flex items-center', className)}>
      {steps.map((step, i) => {
        const isCompleted = i < currentStep
        const isCurrent = i === currentStep
        return (
          <div key={i} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 shrink-0',
                  isCompleted && 'bg-green-500 border-green-500 text-white',
                  isCurrent && 'bg-htc-primary border-htc-primary text-white',
                  !isCompleted && !isCurrent && 'bg-white border-gray-300 text-text-light'
                )}
              >
                {isCompleted ? <Check size={14} strokeWidth={3} /> : i + 1}
              </div>
              <div className="mt-1 text-center">
                <p className="text-[10px] text-text-light">Step {i + 1}</p>
                <p className={cn('text-htc-caption font-semibold', isCurrent || isCompleted ? 'text-text-main' : 'text-text-light')}>
                  {step.label}
                </p>
              </div>
            </div>
            {i < steps.length - 1 && (
              <div className={cn('w-12 h-0.5 mx-2 mb-8', isCompleted ? 'bg-green-500' : 'bg-gray-200')} />
            )}
          </div>
        )
      })}
    </div>
  )
}
