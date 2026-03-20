import { cn } from '@/lib/cn.ts'
import { ChevronRight } from 'lucide-react'

interface BreadcrumbItem {
  label: string
  href?: string
  onClick?: () => void
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[]
  className?: string
}

export default function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center gap-1.5', className)}>
      {items.map((item, i) => {
        const isLast = i === items.length - 1
        return (
          <div key={i} className="flex items-center gap-1.5">
            {isLast ? (
              <span className="text-htc-body2 font-semibold text-text-main">{item.label}</span>
            ) : (
              <button
                onClick={item.onClick}
                className="text-htc-body2 text-text-muted hover:text-htc-primary transition-colors"
              >
                {item.label}
              </button>
            )}
            {!isLast && <ChevronRight size={14} className="text-text-light" />}
          </div>
        )
      })}
    </nav>
  )
}
