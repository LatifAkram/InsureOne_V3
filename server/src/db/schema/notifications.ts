import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  agentId: text('agent_id'),
  title: text('title').notNull(),
  message: text('message').notNull(),
  type: text('type').notNull().default('info'),
  category: text('category').default('system'),
  read: integer('read', { mode: 'boolean' }).default(false),
  actionUrl: text('action_url'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
})
