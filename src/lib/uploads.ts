import { resolve } from 'node:path'

export type AllowedImageExt = 'jpg' | 'png' | 'webp' | 'gif' | 'avif'

export const UPLOAD_MIME_BY_EXT: Record<AllowedImageExt, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
}

const SAFE_UPLOAD_FILENAME_RE = /^[0-9a-f-]{36}\.(jpg|png|webp|gif|avif)$/i

/**
 * Resolves the persistent directory where uploaded cover images are stored.
 */
export function resolveUploadsDir(): string {
  const raw = process.env.UPLOADS_DIR?.trim() || './data/uploads'
  return resolve(/*turbopackIgnore: true*/ process.cwd(), raw)
}

/**
 * Validates that a filename matches the UUID.ext format without path traversal.
 */
export function isSafeUploadFilename(name: string): boolean {
  return SAFE_UPLOAD_FILENAME_RE.test(name)
}

/**
 * Inspects file magic bytes to verify the real image format.
 */
export function detectImageExtension(buffer: Buffer): AllowedImageExt | null {
  if (buffer.length < 12) return null

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg'
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png'
  }

  // GIF: GIF87a or GIF89a
  const gifHeader = buffer.subarray(0, 6).toString('ascii')
  if (gifHeader === 'GIF87a' || gifHeader === 'GIF89a') {
    return 'gif'
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp'
  }

  // AVIF: ....ftyp followed by avif/avis/mif1
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buffer.subarray(8, 12).toString('ascii')
    if (brand === 'avif' || brand === 'avis' || brand === 'mif1') {
      return 'avif'
    }
  }

  return null
}
