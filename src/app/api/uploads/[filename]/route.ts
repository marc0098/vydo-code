import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { NextResponse } from 'next/server'
import {
  type AllowedImageExt,
  isSafeUploadFilename,
  resolveUploadsDir,
  UPLOAD_MIME_BY_EXT,
} from '@/lib/uploads'

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params

  if (!isSafeUploadFilename(filename)) {
    return NextResponse.json({ error: 'Arquivo inválido.' }, { status: 400 })
  }

  const ext = extname(filename).slice(1).toLowerCase() as AllowedImageExt
  const contentType = UPLOAD_MIME_BY_EXT[ext]
  if (!contentType) {
    return NextResponse.json({ error: 'Formato inválido.' }, { status: 400 })
  }

  try {
    const filePath = join(/*turbopackIgnore: true*/ resolveUploadsDir(), filename)
    const buffer = await readFile(filePath)

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return NextResponse.json({ error: 'Imagem não encontrada.' }, { status: 404 })
  }
}
