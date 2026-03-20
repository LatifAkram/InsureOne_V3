import { cn } from '@/lib/cn.ts'

interface Tab {
  id: string
  label: string
  disabled?: boolean
}

interface TabsProps {
  tabs: Tab[]
  activeTab: string
  onChange: (tabId: string) => void
  className?: string
}

export default function Tabs({ tabs, activeTab, onChange, className }: TabsProps) {
  return (
    <div className={cn('flex border-b border-gray-200', className)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => !tab.disabled && onChange(tab.id)}
          disabled={tab.disabled}
          className={cn(
            'px-4 py-2.5 text-htc-body2 font-semibold transition-all duration-200 relative whitespace-nowrap',
            activeTab === tab.id
              ? 'text-htc-primary after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-htc-primary'
              : 'text-text-muted hover:text-text-main',
            tab.disabled && 'opacity-40 cursor-not-allowed'
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
