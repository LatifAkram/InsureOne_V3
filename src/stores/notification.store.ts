import { create } from 'zustand'
import { nanoid } from 'nanoid'

export type NotificationType = 'success' | 'error' | 'warning' | 'info'

export interface Notification {
  id: string
  message: string
  title?: string
  type: NotificationType
}

interface NotificationStore {
  notifications: Notification[]
  addNotification: (message: string, type?: NotificationType, title?: string) => void
  removeNotification: (id: string) => void
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],

  addNotification: (message, type = 'success', title) => {
    const id = nanoid()
    set((s) => ({
      notifications: [...s.notifications, { id, message, type, title }],
    }))
    setTimeout(() => {
      set((s) => ({
        notifications: s.notifications.filter((n) => n.id !== id),
      }))
    }, 4000)
  },

  removeNotification: (id) => {
    set((s) => ({
      notifications: s.notifications.filter((n) => n.id !== id),
    }))
  },
}))
