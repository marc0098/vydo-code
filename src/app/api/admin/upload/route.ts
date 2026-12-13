import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/auth'
import { detectImageExtension, resolveUploadsDir } from '@/lib/uploads'

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
}

const MAX_BYTES = 8 * 1024 * 1024 // 8 MB

export async function POST(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Nenhum arquivo enviado.' }, { status: 400 })
    }

    const declaredExt = ALLOWED_TYPES[file.type]
    if (!declaredExt) {
      return NextResponse.json(
        { error: 'Formato inválido. Use JPG, PNG, WebP, GIF ou AVIF.' },
        { status: 400 },
      )
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'Imagem muito grande (máximo 8 MB).' },
        { status: 400 },
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const detectedExt = detectImageExtension(buffer)
    if (!detectedExt || detectedExt !== declaredExt) {
      return NextResponse.json(
        { error: 'O conteúdo do arquivo não corresponde a uma imagem válida.' },
        { status: 400 },
      )
    }

    const uploadsDir = resolveUploadsDir()
    await mkdir(uploadsDir, { recursive: true })

    const fileName = `${randomUUID()}.${detectedExt}`
    await writeFile(join(/*turbopackIgnore: true*/ uploadsDir, fileName), buffer)

    return NextResponse.json({ url: `/api/uploads/${fileName}` })
  } catch {
    return NextResponse.json(
      { error: 'Falha ao salvar a imagem.' },
      { status: 500 },
    )
  }
}
