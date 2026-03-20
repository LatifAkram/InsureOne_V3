import { sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const quotes = sqliteTable('quotes', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  type: text('type').notNull(),
  status: text('status').notNull().default('draft'),
  profileData: text('profile_data'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
  expiresAt: text('expires_at'),
})
