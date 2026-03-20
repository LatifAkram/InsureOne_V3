import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn.ts'
import { ChevronDown, Plus, X } from 'lucide-react'

interface AccordionItem {
  title: string
  content: ReactNode
}

interface AccordionProps {
  items: AccordionItem[]
  variant?: 'chevron' | 'plus'
  className?: string
}

export default function Accordion({ items, variant = 'chevron', className }: AccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {items.map((item, i) => {
        const isOpen = openIndex === i
        return (
          <div key={i} className="border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => toggle(i)}
              className={cn(
                'w-full flex items-center justify-between px-4 py-3 text-left text-htc-subtitle2 font-semibold transition-colors',
                isOpen ? 'bg-bg-4 text-htc-primary' : 'bg-white text-text-main hover:bg-gray-50'
              )}
            >
              {item.title}
              {variant === 'chevron' ? (
                <ChevronDown size={18} className={cn('transition-transform duration-200', isOpen && 'rotate-180')} />
              ) : isOpen ? (
                <X size={18} />
              ) : (
                <Plus size={18} />
              )}
            </button>
            {isOpen && (
              <div className="px-4 py-3 text-htc-body2 text-text-muted bg-white border-t border-gray-100">
                {item.content}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
