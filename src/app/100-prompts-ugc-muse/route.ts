import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { NextResponse } from 'next/server'
import { isMaintenanceModeEnabled } from '@/lib/settings-queries'

export const dynamic = 'force-dynamic'

export async function GET() {
  if (await isMaintenanceModeEnabled()) {
    return new NextResponse(null, {
      status: 307,
      headers: {
        Location: '/manutencao',
        'Cache-Control': 'no-store',
      },
    })
  }

  const filePath = join(
    /*turbopackIgnore: true*/ process.cwd(),
    'public',
    'produtos',
    '100-prompts-ugc-muse.html',
  )
  const html = await readFile(filePath, 'utf8')

  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  })
}
