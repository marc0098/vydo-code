import { asc, desc, eq } from 'drizzle-orm'
import {
  ALL_ITEMS,
  FREE_CONTENT,
  PRO_CONTENT,
  type ItemCategory,
  type LabItem,
} from '@/data/catalog'
import { withRlsContext } from '@/db'
import { type DbLabItem, labItems } from '@/db/schema'
import { getAdminSession } from '@/lib/auth'

const CATEGORY_LABELS: Record<ItemCategory, string> = {
  sistema: 'Sistema',
  skill: 'Skill',
  prompt: 'Prompt',
}

export function formatPriceFromCents(tier: 'free' | 'pro', priceCents: number): string {
  if (tier === 'free') return 'Grátis'
  if (priceCents <= 0) return 'Sob consulta'
  const reais = priceCents / 100
  return Number.isInteger(reais)
    ? `R$ ${reais}`
    : `R$ ${reais.toFixed(2).replace('.', ',')}`
}

export function mapDbItemToLabItem(row: DbLabItem): LabItem & {
  dbId: string
  deliveryUrl: string
  published: boolean
  priceCents: number
} {
  const priceLabel = formatPriceFromCents(row.tier, row.priceCents)
  return {
    dbId: row.id,
    id: row.slug,
    launched: row.createdAt.toISOString(),
    tier: row.tier,
    category: row.category,
    categoryLabel: CATEGORY_LABELS[row.category] ?? 'Projeto',
    image: row.imageUrl,
    title: row.title,
    description: row.description,
    meta: row.meta,
    priceLabel,
    priceCents: row.priceCents,
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    deliveryUrl: row.deliveryUrl,
    published: row.published,
    ctaLabel:
      row.slug === 'vydoflow'
        ? 'Conhecer o VydoFlow'
        : row.tier === 'pro'
          ? 'Adquirir Pro'
          : 'Acessar grátis',
  }
}

export async function getPublishedCatalog() {
  try {
    const rows = await withRlsContext({ role: 'anon' }, async (tx) =>
      tx
        .select()
        .from(labItems)
        .where(eq(labItems.published, true))
        .orderBy(asc(labItems.createdAt)),
    )

    const mapped = rows.map(mapDbItemToLabItem)
    return {
      freeItems: mapped.filter((item) => item.tier === 'free'),
      proItems: mapped.filter((item) => item.tier === 'pro'),
      allItems: mapped,
    }
  } catch (err) {
    if (process.env.NODE_ENV === 'development') {
      return {
        freeItems: FREE_CONTENT,
        proItems: PRO_CONTENT,
        allItems: ALL_ITEMS,
      }
    }
    throw err
  }
}

export async function getPublishedItemBySlug(slug: string) {
  try {
    const row = await withRlsContext({ role: 'anon' }, async (tx) => {
      const [found] = await tx
        .select()
        .from(labItems)
        .where(eq(labItems.slug, slug))
        .limit(1)
      return found ?? null
    })

    if (!row || !row.published) return null
    return mapDbItemToLabItem(row)
  } catch (err) {
    if (process.env.NODE_ENV === 'development') {
      const item = ALL_ITEMS.find((entry) => entry.id === slug)
      if (!item) return null
      return {
        ...item,
        dbId: item.id,
        deliveryUrl: item.deliveryUrl ?? `/lab/${item.id}`,
        published: true,
        priceCents: 0,
      }
    }
    throw err
  }
}

export async function getAllItemsForAdmin() {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Não autorizado')
  }

  const rows = await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => tx.select().from(labItems).orderBy(desc(labItems.updatedAt)),
  )

  return rows.map(mapDbItemToLabItem)
}

export async function getItemByIdForAdmin(id: string) {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Não autorizado')
  }

  return withRlsContext({ role: 'admin', userId: session.sub }, async (tx) => {
    const [row] = await tx
      .select()
      .from(labItems)
      .where(eq(labItems.id, id))
      .limit(1)
    return row ?? null
  })
}
