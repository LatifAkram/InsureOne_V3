import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const payments = sqliteTable('payments', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  policyId: text('policy_id').notNull(),
  invoiceId: text('invoice_id'),
  amount: integer('amount').notNull(),
  dueDate: text('due_date').notNull(),
  paidDate: text('paid_date'),
  type: text('type').notNull().default('monthly'),
  status: text('status').notNull().default('pending'),
  paymentMethodId: text('payment_method_id'),
  transactionRef: text('transaction_ref'),
  payer: text('payer'),
  grossAmountPaid: integer('gross_amount_paid'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
})
