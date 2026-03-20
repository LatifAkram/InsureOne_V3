import { motion, AnimatePresence } from 'framer-motion'
import { useNotificationStore, type NotificationType } from '@/stores/notification.store.ts'
import { AlertCircle, CheckCircle2, AlertTriangle, Info, X } from 'lucide-react'

const toastConfig: Record<NotificationType, { bg: string; border: string; icon: React.ReactNode; iconColor: string }> = {
  error: {
    bg: 'bg-red-50',
    border: 'border-l-4 border-l-red-500 border border-red-200',
    icon: <AlertCircle size={18} />,
    iconColor: 'text-red-500',
  },
  success: {
    bg: 'bg-green-50',
    border: 'border-l-4 border-l-green-500 border border-green-200',
    icon: <CheckCircle2 size={18} />,
    iconColor: 'text-green-600',
  },
  warning: {
    bg: 'bg-amber-50',
    border: 'border-l-4 border-l-amber-500 border border-amber-200',
    icon: <AlertTriangle size={18} />,
    iconColor: 'text-amber-500',
  },
  info: {
    bg: 'bg-blue-50',
    border: 'border-l-4 border-l-htc-btn border border-blue-200',
    icon: <Info size={18} />,
    iconColor: 'text-htc-btn',
  },
}

export default function NotificationToast() {
  const notifications = useNotificationStore((s) => s.notifications)
  const removeNotification = useNotificationStore((s) => s.removeNotification)

  return (
    <div className="fixed top-20 right-8 z-[2000] flex flex-col gap-2 max-w-[420px]">
      <AnimatePresence>
        {notifications.map((n) => {
          const config = toastConfig[n.type]
          return (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`${config.bg} ${config.border} rounded-lg shadow-lg px-4 py-3 flex items-start gap-3`}
            >
              <span className={`${config.iconColor} mt-0.5 shrink-0`}>
                {config.icon}
              </span>
              <div className="flex-1 min-w-0">
                {n.title && (
                  <p className="text-htc-subtitle2 text-text-main">{n.title}</p>
                )}
                <p className="text-htc-body2 text-text-muted">{n.message}</p>
              </div>
              <button
                onClick={() => removeNotification(n.id)}
                className="shrink-0 text-text-light hover:text-text-main transition-colors mt-0.5"
              >
                <X size={16} />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
