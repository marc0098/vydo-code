import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
const REPLAY_TTL_MS = 90_000

const globalForTotp = globalThis as unknown as {
  usedTotpSteps?: Map<string, number>
}

function getUsedStore(): Map<string, number> {
  if (!globalForTotp.usedTotpSteps) {
    globalForTotp.usedTotpSteps = new Map<string, number>()
  }
  return globalForTotp.usedTotpSteps
}

export function generateTotpSecret(): string {
  const bytes = randomBytes(20)
  let bits = 0
  let value = 0
  let output = ''

  for (const byte of bytes) {
    value = (value << 8) | byte
    bits += 8
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31]
  }

  return output
}

function decodeBase32(input: string): Buffer {
  const normalized = input.toUpperCase().replace(/[^A-Z2-7]/g, '')
  let bits = 0
  let value = 0
  const out: number[] = []

  for (const ch of normalized) {
    const idx = BASE32_ALPHABET.indexOf(ch)
    if (idx === -1) continue
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
    }
  }

  return Buffer.from(out)
}

function generateHotp(secretBuffer: Buffer, counter: number): string {
  const counterBuf = Buffer.alloc(8)
  counterBuf.writeBigUInt64BE(BigInt(counter), 0)

  const digest = createHmac('sha1', secretBuffer).update(counterBuf).digest()
  const offset = digest[digest.length - 1] & 0x0f
  const binary =
    ((digest[offset] & 0x7f) << 24) |
    ((digest[offset + 1] & 0xff) << 16) |
    ((digest[offset + 2] & 0xff) << 8) |
    (digest[offset + 3] & 0xff)

  return String(binary % 1_000_000).padStart(6, '0')
}

export function buildOtpAuthUri(email: string, secret: string): string {
  const label = encodeURIComponent(`Vydo Code Lab:${email}`)
  const issuer = encodeURIComponent('Vydo Code Lab')
  return `otpauth://totp/${label}?secret=${encodeURIComponent(secret)}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`
}

export function verifyTotpCode(secret: string, rawCode: string): boolean {
  const code = rawCode.replace(/\s+/g, '')
  if (!/^\d{6}$/.test(code)) return false

  const secretBuffer = decodeBase32(secret)
  if (secretBuffer.length < 10) return false

  const currentCounter = Math.floor(Date.now() / 30_000)
  const store = getUsedStore()
  const now = Date.now()
  for (const [k, exp] of store.entries()) {
    if (exp <= now) store.delete(k)
  }

  const codeBuf = Buffer.from(code, 'utf8')
  for (let delta = -1; delta <= 1; delta++) {
    const step = currentCounter + delta
    const expected = generateHotp(secretBuffer, step)
    const expectedBuf = Buffer.from(expected, 'utf8')
    if (timingSafeEqual(codeBuf, expectedBuf)) {
      const replayKey = `${secret.slice(0, 10)}:${step}:${code}`
      if (store.has(replayKey)) {
        return false
      }
      store.set(replayKey, now + REPLAY_TTL_MS)
      return true
    }
  }

  return false
}
