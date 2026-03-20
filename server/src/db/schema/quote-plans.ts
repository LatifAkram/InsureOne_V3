import { sqliteTable, text, integer,} from 'drizzle-orm/sqlite-core'

export const quotePlans = sqliteTable('quote_plans', {
  id: text('id').primaryKey(),
  quoteId: text('quote_id').notNull(),
  planName: text('plan_name').notNull(),
  premium: integer('premium').notNull(),
  premiumFrequency: text('premium_frequency').notNull().default('yearly'),
  deductible: integer('deductible').default(0),
  coverageLimit: integer('coverage_limit').default(0),
  features: text('features'),
  recommended: integer('recommended', { mode: 'boolean' }).default(false),
})
