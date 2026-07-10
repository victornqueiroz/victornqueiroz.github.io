// Client-side photo normalization. This mirrors what the Supabase Edge
// Function will eventually do server-side (decode HEIC/anything -> resize ->
// re-encode JPEG). When you move to Supabase you can delete this and upload
// the original file instead; see src/data/README.md.

const MAX_EDGE = 1000
const QUALITY = 0.75

function isHeic(file) {
  const t = (file.type || '').toLowerCase()
  const n = (file.name || '').toLowerCase()
  return t.includes('heic') || t.includes('heif') || n.endsWith('.heic') || n.endsWith('.heif')
}

function loadImage(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not decode image'))
    }
    img.src = url
  })
}

// Takes a File (HEIC, JPEG, PNG, WebP...) and returns a normalized JPEG Blob,
// resized so its long edge is at most MAX_EDGE.
export async function processImage(file) {
  let blob = file
  if (isHeic(file)) {
    // Lazy-loaded: the ~1.4MB HEIC decoder only downloads when a HEIC/HEIF
    // file is actually chosen, keeping the initial app bundle small.
    const { default: heic2any } = await import('heic2any')
    const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: QUALITY })
    blob = Array.isArray(converted) ? converted[0] : converted
  }

  const img = await loadImage(blob)
  const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height))
  const w = Math.round(img.width * scale)
  const h = Math.round(img.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0, w, h)

  return await new Promise((resolve, reject) => {
    canvas.toBlob(
      (out) => (out ? resolve(out) : reject(new Error('Encode failed'))),
      'image/jpeg',
      QUALITY,
    )
  })
}
