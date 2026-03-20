import { cn } from '@/lib/cn.ts'

interface AvatarProps {
  src?: string
  name: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
}

function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

export function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  return src ? (
    <img
      src={src}
      alt={name}
      className={cn('rounded-full object-cover shrink-0', sizeClasses[size], className)}
    />
  ) : (
    <div
      className={cn(
        'rounded-full bg-htc-primary text-white font-bold flex items-center justify-center shrink-0',
        sizeClasses[size],
        className
      )}
    >
      {getInitials(name)}
    </div>
  )
}

interface AvatarGroupProps {
  users: { src?: string; name: string }[]
  max?: number
  size?: 'sm' | 'md' | 'lg'
}

export function AvatarGroup({ users, max = 4, size = 'sm' }: AvatarGroupProps) {
  const visible = users.slice(0, max)
  const overflow = users.length - max

  return (
    <div className="flex -space-x-2">
      {visible.map((user, i) => (
        <Avatar key={i} {...user} size={size} className="ring-2 ring-white" />
      ))}
      {overflow > 0 && (
        <div
          className={cn(
            'rounded-full bg-htc-grey-1 text-htc-grey-2 font-bold flex items-center justify-center ring-2 ring-white shrink-0',
            sizeClasses[size]
          )}
        >
          +{overflow}
        </div>
      )}
    </div>
  )
}
