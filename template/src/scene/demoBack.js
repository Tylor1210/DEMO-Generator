import { photoLabelCanvas } from '../photo'
import { specFor } from '../shapeSpecs'

// Project the supplied photograph once, then use its ink as a shared
// demonstration print. Keep the flavor's own base color under the lettering.
const prints = new Map()
async function preparePrint(url, shape, full) {
  const rear = await photoLabelCanvas(url, specFor(shape), shape)
  if (!rear) return null
  const { canvas } = rear
  const g = canvas.getContext('2d')
  const pixels = g.getImageData(0, 0, canvas.width, canvas.height)
  const d = pixels.data
  for (let x = 0; x < canvas.width; x++) {
    const angle = Math.abs(x / canvas.width - 0.5) * 360
    const fade = Math.min(1, Math.max(0, (69 - angle) / 10))
    for (let y = 0; y < canvas.height; y++) {
      const i = 4 * (y * canvas.width + x)
      // Separate dark type and light barcode stock from the colored substrate.
      const value = (d[i] + 2 * d[i + 1] + d[i + 2]) / 4
      const ink = Math.max((147 - value) / 65, (value - 207) / 30)
      d[i + 3] = 255 * fade * (full ? 1 : Math.min(1, Math.max(0, ink)))
    }
  }
  g.putImageData(pixels, 0, 0)
  return canvas
}

export async function addDemoBack(texture, url, shape = 'can', full = false) {
  const key = shape + full + url
  if (!prints.has(key)) prints.set(key, preparePrint(url, shape, full).catch(() => null))
  const print = await prints.get(key)
  if (!print) return false
  const { width, height } = texture.image
  const g = texture.image.getContext('2d')
  // The back faces the camera at the UV seam. Split without mirroring.
  for (const side of [-1, 1]) g.drawImage(print, side * width / 2, 0, width, height)
  texture.needsUpdate = true
  return true
}
