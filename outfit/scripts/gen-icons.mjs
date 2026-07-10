// Dependency-free PWA icon generator.
// Rasterizes a simple full-bleed mark (warm background + a light "hanger" ring
// and hook) into PNGs using Node's built-in zlib. Run: node scripts/gen-icons.mjs
import { writeFileSync, mkdirSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../public/icons')
mkdirSync(OUT, { recursive: true })

const BG = [28, 26, 23] // #1c1a17
const FG = [244, 241, 234] // #f4f1ea
const ACCENT = [201, 162, 39] // warm gold

function crc32(buf) {
  let c = ~0
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
  }
  return ~c >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, 'ascii')
  const body = Buffer.concat([typeBuf, data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body), 0)
  return Buffer.concat([len, body, crc])
}

function encodePng(size, pixels) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0 // filter: none
    for (let x = 0; x < size; x++) {
      const src = (y * size + x) * 4
      const dst = y * (size * 4 + 1) + 1 + x * 4
      raw[dst] = pixels[src]
      raw[dst + 1] = pixels[src + 1]
      raw[dst + 2] = pixels[src + 2]
      raw[dst + 3] = pixels[src + 3]
    }
  }
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function draw(size) {
  const px = Buffer.alloc(size * size * 4)
  const cx = size / 2
  const cy = size * 0.58
  const ring = size * 0.26
  const thick = size * 0.055
  const hookTop = size * 0.24
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let c = BG
      const dx = x - cx
      const dy = y - cy
      const d = Math.sqrt(dx * dx + dy * dy)
      // ring (bottom of the hanger)
      if (Math.abs(d - ring) < thick && y > cy - ring * 0.2) c = FG
      // vertical hook stem
      if (Math.abs(x - cx) < thick * 0.7 && y > hookTop && y < cy - ring * 0.1) c = FG
      // little accent hook curl at the top
      const hx = x - cx
      const hy = y - hookTop
      const hd = Math.sqrt(hx * hx + hy * hy)
      if (Math.abs(hd - size * 0.06) < thick * 0.7 && y < hookTop) c = ACCENT
      const i = (y * size + x) * 4
      px[i] = c[0]
      px[i + 1] = c[1]
      px[i + 2] = c[2]
      px[i + 3] = 255
    }
  }
  return px
}

const targets = [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['icon-512-maskable.png', 512],
  ['apple-touch-icon.png', 180],
]
for (const [name, size] of targets) {
  writeFileSync(resolve(OUT, name), encodePng(size, draw(size)))
  console.log('wrote', name)
}
