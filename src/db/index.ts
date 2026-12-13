import { createHash, randomUUID } from 'node:crypto'
import { count, sql } from 'drizzle-orm'
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { ALL_ITEMS } from '@/data/catalog'
import { hashPassword } from '@/lib/password'
import * as schema from './schema'

export type PgDb = NodePgDatabase<typeof schema>
export type AppDbTx = Parameters<Parameters<PgDb['transaction']>[0]>[0]

export interface RlsContext {
  role: 'anon' | 'member' | 'admin'
  userId?: string
  authLookupEmail?: string
  licenseHash?: string
}

const globalForDb = globalThis as unknown as {
  adminPool?: Pool
  appPool?: Pool
  initPromise?: Promise<void>
  lastMetricsPruneAt?: number
}

function getAdminConnectionString(): string {
  const url =
    process.env.DATABASE_ADMIN_URL?.trim() || process.env.DATABASE_URL?.trim()
  if (!url) {
    throw new Error('DATABASE_ADMIN_URL or DATABASE_URL must be configured.')
  }
  return url
}

function getAppConnectionString(): string {
  const url =
    process.env.DATABASE_URL?.trim() || process.env.DATABASE_ADMIN_URL?.trim()
  if (!url) {
    throw new Error('DATABASE_URL must be configured.')
  }
  return url
}

function getAdminPool(): Pool {
  if (!globalForDb.adminPool) {
    globalForDb.adminPool = new Pool({
      connectionString: getAdminConnectionString(),
      max: 3,
      idleTimeoutMillis: 10_000,
    })
  }
  return globalForDb.adminPool
}

function getAppPool(): Pool {
  if (!globalForDb.appPool) {
    globalForDb.appPool = new Pool({
      connectionString: getAppConnectionString(),
      max: 10,
      idleTimeoutMillis: 30_000,
    })
  }
  return globalForDb.appPool
}

function getAppDb(): PgDb {
  return drizzle(getAppPool(), { schema })
}

async function bootstrapDatabase(): Promise<void> {
  const adminPool = getAdminPool()
  const adminDb = drizzle(adminPool, { schema })

  await adminPool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member',
      totp_secret TEXT,
      totp_enabled BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE users ADD COLUMN IF NOT EXISTS totp_secret TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS totp_enabled BOOLEAN NOT NULL DEFAULT FALSE;

    CREATE TABLE IF NOT EXISTS lab_items (
      id TEXT PRIMARY KEY NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      tier TEXT NOT NULL,
      price_cents INTEGER NOT NULL DEFAULT 0,
      meta TEXT NOT NULL,
      image_url TEXT NOT NULL,
      highlights JSONB NOT NULL,
      delivery_url TEXT NOT NULL DEFAULT '',
      published BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS metrics_events (
      id SERIAL PRIMARY KEY NOT NULL,
      event_type TEXT NOT NULL,
      item_id TEXT,
      path TEXT NOT NULL,
      referrer TEXT,
      visitor_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_metrics_created_at ON metrics_events(created_at);
    CREATE INDEX IF NOT EXISTS idx_metrics_item_id ON metrics_events(item_id);
    ALTER TABLE metrics_events ADD COLUMN IF NOT EXISTS dedup_key TEXT;
    ALTER TABLE metrics_events ADD COLUMN IF NOT EXISTS device_type TEXT;
    ALTER TABLE metrics_events ADD COLUMN IF NOT EXISTS source_label TEXT;
    ALTER TABLE metrics_events ADD COLUMN IF NOT EXISTS anon_ip TEXT;
    ALTER TABLE metrics_events ADD COLUMN IF NOT EXISTS user_agent_summary TEXT;
    ALTER TABLE metrics_events ADD COLUMN IF NOT EXISTS origin_host TEXT;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_metrics_dedup_key ON metrics_events(dedup_key);
    CREATE INDEX IF NOT EXISTS idx_lab_items_published ON lab_items(published);

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      item_id TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      provider_ref TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS crm_clients (
      id TEXT PRIMARY KEY NOT NULL,
      company_name TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      email TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      plan TEXT NOT NULL,
      setup_cents INTEGER NOT NULL DEFAULT 0,
      monthly_cents INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending',
      license_key_hash TEXT UNIQUE,
      license_key_prefix TEXT,
      paid_until TIMESTAMPTZ,
      grace_days INTEGER NOT NULL DEFAULT 3,
      last_seen_at TIMESTAMPTZ,
      notes TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE crm_clients ADD COLUMN IF NOT EXISTS setup_cents INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE crm_clients ADD COLUMN IF NOT EXISTS monthly_cents INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE crm_clients ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending';
    ALTER TABLE crm_clients ADD COLUMN IF NOT EXISTS license_key_hash TEXT;
    ALTER TABLE crm_clients ADD COLUMN IF NOT EXISTS license_key_prefix TEXT;
    ALTER TABLE crm_clients ADD COLUMN IF NOT EXISTS paid_until TIMESTAMPTZ;
    ALTER TABLE crm_clients ADD COLUMN IF NOT EXISTS grace_days INTEGER NOT NULL DEFAULT 3;
    ALTER TABLE crm_clients ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ;
    ALTER TABLE crm_clients ADD COLUMN IF NOT EXISTS notes TEXT NOT NULL DEFAULT '';
    ALTER TABLE crm_clients ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
    CREATE INDEX IF NOT EXISTS idx_crm_clients_status ON crm_clients(status);
    CREATE INDEX IF NOT EXISTS idx_crm_clients_paid_until ON crm_clients(paid_until);
  `)

  const appPassword = process.env.POSTGRES_APP_PASSWORD?.trim()
  if (appPassword) {
    const escapedPassword = appPassword.replace(/'/g, "''")
    await adminPool.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'vydo_app') THEN
          CREATE ROLE vydo_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS PASSWORD '${escapedPassword}';
        ELSE
          ALTER ROLE vydo_app WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS PASSWORD '${escapedPassword}';
        END IF;
      END $$;

      REVOKE CREATE ON SCHEMA public FROM PUBLIC;
      GRANT USAGE ON SCHEMA public TO vydo_app;
      GRANT SELECT, INSERT, UPDATE, DELETE ON users, lab_items, metrics_events, orders, site_settings, crm_clients TO vydo_app;
      GRANT USAGE, SELECT ON SEQUENCE metrics_events_id_seq TO vydo_app;
    `)
  }

  await adminPool.query(`
    ALTER TABLE users ENABLE ROW LEVEL SECURITY;
    ALTER TABLE users FORCE ROW LEVEL SECURITY;
    ALTER TABLE lab_items ENABLE ROW LEVEL SECURITY;
    ALTER TABLE lab_items FORCE ROW LEVEL SECURITY;
    ALTER TABLE metrics_events ENABLE ROW LEVEL SECURITY;
    ALTER TABLE metrics_events FORCE ROW LEVEL SECURITY;
    ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
    ALTER TABLE orders FORCE ROW LEVEL SECURITY;
    ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
    ALTER TABLE site_settings FORCE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS lab_items_select_public ON lab_items;
    CREATE POLICY lab_items_select_public ON lab_items
      FOR SELECT
      USING (published = TRUE OR current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS lab_items_insert_admin ON lab_items;
    CREATE POLICY lab_items_insert_admin ON lab_items
      FOR INSERT
      WITH CHECK (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS lab_items_update_admin ON lab_items;
    CREATE POLICY lab_items_update_admin ON lab_items
      FOR UPDATE
      USING (current_setting('app.role', TRUE) = 'admin')
      WITH CHECK (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS lab_items_delete_admin ON lab_items;
    CREATE POLICY lab_items_delete_admin ON lab_items
      FOR DELETE
      USING (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS users_select_policy ON users;
    CREATE POLICY users_select_policy ON users
      FOR SELECT
      USING (
        current_setting('app.role', TRUE) = 'admin'
        OR (
          COALESCE(current_setting('app.user_id', TRUE), '') <> ''
          AND id = current_setting('app.user_id', TRUE)
        )
        OR (
          COALESCE(current_setting('app.auth_lookup_email', TRUE), '') <> ''
          AND lower(email) = lower(current_setting('app.auth_lookup_email', TRUE))
        )
      );

    DROP POLICY IF EXISTS users_insert_admin ON users;
    CREATE POLICY users_insert_admin ON users
      FOR INSERT
      WITH CHECK (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS users_update_admin ON users;
    CREATE POLICY users_update_admin ON users
      FOR UPDATE
      USING (current_setting('app.role', TRUE) = 'admin')
      WITH CHECK (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS users_delete_admin ON users;
    CREATE POLICY users_delete_admin ON users
      FOR DELETE
      USING (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS metrics_insert_public ON metrics_events;
    CREATE POLICY metrics_insert_public ON metrics_events
      FOR INSERT
      WITH CHECK (event_type IN ('page_view', 'item_view', 'cta_click', 'download'));

    DROP POLICY IF EXISTS metrics_select_admin ON metrics_events;
    CREATE POLICY metrics_select_admin ON metrics_events
      FOR SELECT
      USING (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS metrics_delete_admin ON metrics_events;
    CREATE POLICY metrics_delete_admin ON metrics_events
      FOR DELETE
      USING (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS orders_select_policy ON orders;
    CREATE POLICY orders_select_policy ON orders
      FOR SELECT
      USING (
        current_setting('app.role', TRUE) = 'admin'
        OR (
          COALESCE(current_setting('app.user_id', TRUE), '') <> ''
          AND user_id = current_setting('app.user_id', TRUE)
        )
      );

    DROP POLICY IF EXISTS orders_insert_admin ON orders;
    CREATE POLICY orders_insert_admin ON orders
      FOR INSERT
      WITH CHECK (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS orders_update_admin ON orders;
    CREATE POLICY orders_update_admin ON orders
      FOR UPDATE
      USING (current_setting('app.role', TRUE) = 'admin')
      WITH CHECK (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS orders_delete_admin ON orders;
    CREATE POLICY orders_delete_admin ON orders
      FOR DELETE
      USING (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS site_settings_select_public ON site_settings;
    CREATE POLICY site_settings_select_public ON site_settings
      FOR SELECT
      USING (TRUE);

    DROP POLICY IF EXISTS site_settings_insert_admin ON site_settings;
    CREATE POLICY site_settings_insert_admin ON site_settings
      FOR INSERT
      WITH CHECK (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS site_settings_update_admin ON site_settings;
    CREATE POLICY site_settings_update_admin ON site_settings
      FOR UPDATE
      USING (current_setting('app.role', TRUE) = 'admin')
      WITH CHECK (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS site_settings_delete_admin ON site_settings;
    CREATE POLICY site_settings_delete_admin ON site_settings
      FOR DELETE
      USING (current_setting('app.role', TRUE) = 'admin');

    ALTER TABLE crm_clients ENABLE ROW LEVEL SECURITY;
    ALTER TABLE crm_clients FORCE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS crm_clients_insert_public ON crm_clients;
    CREATE POLICY crm_clients_insert_public ON crm_clients
      FOR INSERT
      WITH CHECK (status = 'pending' AND license_key_hash IS NULL);

    DROP POLICY IF EXISTS crm_clients_insert_admin ON crm_clients;
    CREATE POLICY crm_clients_insert_admin ON crm_clients
      FOR INSERT
      WITH CHECK (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS crm_clients_select_admin ON crm_clients;
    CREATE POLICY crm_clients_select_admin ON crm_clients
      FOR SELECT
      USING (current_setting('app.role', TRUE) = 'admin');

    -- A instância do cliente só enxerga a própria linha, pelo hash da licença.
    -- Não existe listagem pública de clientes.
    DROP POLICY IF EXISTS crm_clients_select_license ON crm_clients;
    CREATE POLICY crm_clients_select_license ON crm_clients
      FOR SELECT
      USING (
        COALESCE(current_setting('app.license_hash', TRUE), '') <> ''
        AND license_key_hash = current_setting('app.license_hash', TRUE)
      );

    DROP POLICY IF EXISTS crm_clients_update_admin ON crm_clients;
    CREATE POLICY crm_clients_update_admin ON crm_clients
      FOR UPDATE
      USING (current_setting('app.role', TRUE) = 'admin')
      WITH CHECK (current_setting('app.role', TRUE) = 'admin');

    DROP POLICY IF EXISTS crm_clients_delete_admin ON crm_clients;
    CREATE POLICY crm_clients_delete_admin ON crm_clients
      FOR DELETE
      USING (current_setting('app.role', TRUE) = 'admin');
  `)

  await adminDb.transaction(async (tx) => {
    await tx.execute(sql`SELECT set_config('app.role', 'admin', true)`)

    const [{ totalUsers }] = await tx
      .select({ totalUsers: count() })
      .from(schema.users)

    if (Number(totalUsers) === 0) {
      const adminEmail = (process.env.ADMIN_EMAIL ?? 'admin@vydocode.com')
        .toLowerCase()
        .trim()
      const envAdminPass = process.env.ADMIN_PASSWORD?.trim()

      if (process.env.NODE_ENV === 'production') {
        if (
          !envAdminPass ||
          envAdminPass.length < 8 ||
          envAdminPass === 'change-me-strong-password' ||
          // Reject the legacy development default.
          createHash('sha256').update(envAdminPass).digest('hex') ===
            'c7678b0c2323c40792c20d0904ca11d92bea2e1ada5cd4c0da64c68b793c489c'
        ) {
          throw new Error(
            'ADMIN_PASSWORD must be set to a strong password (min 8 chars) in production.',
          )
        }
      }

      if (!envAdminPass) throw new Error('Set ADMIN_PASSWORD before creating the first admin.')

      await tx.insert(schema.users).values({
        id: randomUUID(),
        email: adminEmail,
        name: 'Admin Vydo Code',
        passwordHash: hashPassword(envAdminPass),
        role: 'admin',
        createdAt: new Date(),
      })
    }

    const [{ totalItems }] = await tx
      .select({ totalItems: count() })
      .from(schema.labItems)

    if (Number(totalItems) === 0 && ALL_ITEMS.length > 0) {
      const now = Date.now()
      const seedRows = ALL_ITEMS.map((item, idx) => {
        const numericMatch = item.priceLabel.replace(/[^\d]/g, '')
        const priceCents =
          item.tier === 'pro' && numericMatch ? Number(numericMatch) * 100 : 0

        return {
          id: randomUUID(),
          slug: item.id,
          title: item.title,
          description: item.description,
          category: item.category,
          tier: item.tier,
          priceCents,
          meta: item.meta,
          imageUrl: item.image,
          highlights: item.highlights,
          deliveryUrl: item.deliveryUrl ?? '',
          published: true,
          createdAt: new Date(now - (ALL_ITEMS.length - idx) * 60_000),
          updatedAt: new Date(now - (ALL_ITEMS.length - idx) * 60_000),
        }
      })

      await tx.insert(schema.labItems).values(seedRows)
    }

    // Itens essenciais do catálogo: entram mesmo em bancos que já tinham catálogo,
    // sem sobrescrever alterações feitas pelo admin (ON CONFLICT DO NOTHING).
    const ensuredSlugs = [
      'criador-de-sites',
      'planilhas-google-sheets',
      'vydoflow',
    ]
    for (const slug of ensuredSlugs) {
      const catalogItem = ALL_ITEMS.find((item) => item.id === slug)
      if (!catalogItem) continue
      const seededAt = new Date()
      await tx
        .insert(schema.labItems)
        .values({
          id: randomUUID(),
          slug: catalogItem.id,
          title: catalogItem.title,
          description: catalogItem.description,
          category: catalogItem.category,
          tier: catalogItem.tier,
          priceCents: 0,
          meta: catalogItem.meta,
          imageUrl: catalogItem.image,
          highlights: catalogItem.highlights,
          deliveryUrl: catalogItem.deliveryUrl ?? '',
          published: true,
          createdAt: seededAt,
          updatedAt: seededAt,
        })
        .onConflictDoNothing({ target: schema.labItems.slug })
    }

    // Atualiza imagem legada do VydoFlow para a captura real em modo claro
    await tx.execute(
      sql`UPDATE lab_items
          SET image_url = '/cards/vydoflow-real.jpg', updated_at = NOW()
          WHERE slug = 'vydoflow'
            AND image_url IN ('/cards/vydoflow.png', '/cards/vydoflow.svg')`,
    )

    await tx.execute(
      sql`INSERT INTO site_settings (key, value, updated_at)
          VALUES ('maintenance_mode', 'false', NOW()),
                 ('construction_mode', 'true', NOW())
          ON CONFLICT (key) DO NOTHING`,
    )
  })

  await adminPool.query(
    "DELETE FROM metrics_events WHERE created_at < NOW() - INTERVAL '90 days'",
  )
  globalForDb.lastMetricsPruneAt = Date.now()
}

export async function ensureDbReady(): Promise<void> {
  if (!globalForDb.initPromise) {
    globalForDb.initPromise = bootstrapDatabase().catch((err) => {
      globalForDb.initPromise = undefined
      throw err
    })
  }
  await globalForDb.initPromise
}

/** Runs database queries inside a transaction scoped with PostgreSQL RLS session variables. */
export async function withRlsContext<T>(
  ctx: RlsContext,
  fn: (tx: AppDbTx) => Promise<T>,
): Promise<T> {
  await ensureDbReady()
  return getAppDb().transaction(async (tx) => {
    await tx.execute(
      sql`SELECT
        set_config('app.role', ${ctx.role}, true),
        set_config('app.user_id', ${ctx.userId ?? ''}, true),
        set_config('app.auth_lookup_email', ${ctx.authLookupEmail ?? ''}, true),
        set_config('app.license_hash', ${ctx.licenseHash ?? ''}, true)`,
    )
    return fn(tx)
  })
}

export async function checkDbHealth(): Promise<void> {
  await ensureDbReady()
  await getAppPool().query('SELECT 1')
}

const METRICS_PRUNE_INTERVAL_MS = 6 * 60 * 60 * 1000

export async function pruneOldMetricsIfNeeded(): Promise<void> {
  const now = Date.now()
  if (
    globalForDb.lastMetricsPruneAt &&
    now - globalForDb.lastMetricsPruneAt < METRICS_PRUNE_INTERVAL_MS
  ) {
    return
  }
  globalForDb.lastMetricsPruneAt = now
  await ensureDbReady()
  await getAdminPool().query(
    "DELETE FROM metrics_events WHERE created_at < NOW() - INTERVAL '90 days'",
  )
}
