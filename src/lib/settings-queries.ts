import { eq } from 'drizzle-orm'
import { withRlsContext } from '@/db'
import { siteSettings } from '@/db/schema'
import { getAdminSession } from '@/lib/auth'

export const MAINTENANCE_SETTING_KEY = 'maintenance_mode'
export const CONSTRUCTION_SETTING_KEY = 'construction_mode'

async function isSettingEnabled(key: string): Promise<boolean> {
  try {
    const row = await withRlsContext({ role: 'anon' }, async (tx) => {
      const [found] = await tx
        .select({ value: siteSettings.value })
        .from(siteSettings)
        .where(eq(siteSettings.key, key))
        .limit(1)
      return found ?? null
    })

    return row?.value === 'true'
  } catch (err) {
    if (process.env.NODE_ENV === 'development') {
      return false
    }
    throw err
  }
}

async function getSettingStatusForAdmin(key: string): Promise<{
  enabled: boolean
  updatedAt: Date | null
}> {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Não autorizado')
  }

  const row = await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => {
      const [found] = await tx
        .select({
          value: siteSettings.value,
          updatedAt: siteSettings.updatedAt,
        })
        .from(siteSettings)
        .where(eq(siteSettings.key, key))
        .limit(1)
      return found ?? null
    },
  )

  return {
    enabled: row?.value === 'true',
    updatedAt: row?.updatedAt ?? null,
  }
}

export async function isMaintenanceModeEnabled(): Promise<boolean> {
  return isSettingEnabled(MAINTENANCE_SETTING_KEY)
}

export async function isConstructionModeEnabled(): Promise<boolean> {
  return isSettingEnabled(CONSTRUCTION_SETTING_KEY)
}

export async function getMaintenanceStatusForAdmin(): Promise<{
  enabled: boolean
  updatedAt: Date | null
}> {
  return getSettingStatusForAdmin(MAINTENANCE_SETTING_KEY)
}

export async function getConstructionStatusForAdmin(): Promise<{
  enabled: boolean
  updatedAt: Date | null
}> {
  return getSettingStatusForAdmin(CONSTRUCTION_SETTING_KEY)
}
