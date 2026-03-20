import { useState, useCallback, useRef, useEffect } from 'react'
import { cn } from '@/lib/cn.ts'

interface SliderProps {
  min?: number
  max?: number
  value: number
  onChange: (value: number) => void
  showLabel?: boolean
  suffix?: string
  className?: string
}

export default function Slider({ min = 0, max = 100, value, onChange, showLabel = true, suffix = '%', className }: SliderProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)

  const percent = ((value - min) / (max - min)) * 100

  const updateValue = useCallback((clientX: number) => {
    if (!trackRef.current) return
    const rect = trackRef.current.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    onChange(Math.round(min + ratio * (max - min)))
  }, [min, max, onChange])

  useEffect(() => {
    if (!dragging) return
    const handleMove = (e: MouseEvent) => updateValue(e.clientX)
    const handleUp = () => setDragging(false)
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleUp)
    return () => {
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleUp)
    }
  }, [dragging, updateValue])

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div
        ref={trackRef}
        className="relative h-2 bg-gray-200 rounded-full cursor-pointer"
        onMouseDown={(e) => { setDragging(true); updateValue(e.clientX) }}
      >
        <div
          className="absolute left-0 top-0 h-full bg-htc-primary rounded-full"
          style={{ width: `${percent}%` }}
        />
        <div
          className={cn(
            'absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-white border-2 border-htc-primary rounded-full shadow-sm cursor-grab',
            dragging && 'cursor-grabbing scale-110'
          )}
          style={{ left: `${percent}%`, transform: `translate(-50%, -50%)` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between text-htc-caption text-text-muted">
          <span>{min}{suffix}</span>
          <span className="font-semibold text-text-main">{value}{suffix}</span>
          <span>{max}{suffix}</span>
        </div>
      )}
    </div>
  )
}
