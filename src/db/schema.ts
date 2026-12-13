import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: ['admin', 'member'] }).notNull().default('member'),
  totpSecret: text('totp_secret'),
  totpEnabled: boolean('totp_enabled').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const labItems = pgTable('lab_items', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category', { enum: ['sistema', 'skill', 'prompt'] }).notNull(),
  tier: text('tier', { enum: ['free', 'pro'] }).notNull(),
  priceCents: integer('price_cents').notNull().default(0),
  meta: text('meta').notNull(),
  imageUrl: text('image_url').notNull(),
  highlights: jsonb('highlights').$type<string[]>().notNull(),
  deliveryUrl: text('delivery_url').notNull().default(''),
  published: boolean('published').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const metricsEvents = pgTable('metrics_events', {
  id: serial('id').primaryKey(),
  eventType: text('event_type', {
    enum: ['page_view', 'item_view', 'cta_click', 'download'],
  }).notNull(),
  itemId: text('item_id'),
  path: text('path').notNull(),
  referrer: text('referrer'),
  visitorHash: text('visitor_hash').notNull(),
  dedupKey: text('dedup_key'),
  deviceType: text('device_type'),
  sourceLabel: text('source_label'),
  anonIp: text('anon_ip'),
  userAgentSummary: text('user_agent_summary'),
  originHost: text('origin_host'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
  itemId: text('item_id').notNull(),
  amountCents: integer('amount_cents').notNull(),
  status: text('status', { enum: ['pending', 'paid', 'refunded'] })
    .notNull()
    .default('pending'),
  providerRef: text('provider_ref'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const siteSettings = pgTable('site_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

/**
 * Clientes do VydoFlow (CRM licenciado).
 * A chave de licença nunca é gravada em texto puro: guardamos só o SHA-256.
 */
export const crmClients = pgTable('crm_clients', {
  id: text('id').primaryKey(),
  companyName: text('company_name').notNull(),
  contactName: text('contact_name').notNull(),
  email: text('email').notNull(),
  whatsapp: text('whatsapp').notNull(),
  slug: text('slug').notNull().unique(),
  plan: text('plan', { enum: ['mensal', 'anual', 'licenca'] }).notNull(),
  setupCents: integer('setup_cents').notNull().default(0),
  monthlyCents: integer('monthly_cents').notNull().default(0),
  status: text('status', { enum: ['pending', 'active', 'suspended', 'canceled'] })
    .notNull()
    .default('pending'),
  licenseKeyHash: text('license_key_hash').unique(),
  licenseKeyPrefix: text('license_key_prefix'),
  paidUntil: timestamp('paid_until', { withTimezone: true }),
  graceDays: integer('grace_days').notNull().default(3),
  lastSeenAt: timestamp('last_seen_at', { withTimezone: true }),
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export type DbLabItem = typeof labItems.$inferSelect
export type NewDbLabItem = typeof labItems.$inferInsert
export type DbCrmClient = typeof crmClients.$inferSelect
export type NewDbCrmClient = typeof crmClients.$inferInsert
