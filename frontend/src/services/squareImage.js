const SIDE = 960
const MARGIN = 0.04
const NEAR = 10 // how far a pixel may be from the background and still count as background

/**
 * Shop cards are square. This puts the whole product, uncut, in the middle of a square photo:
 * empty background around it is trimmed and the rest is filled with the same background color.
 * Files it cannot read, or that are too small, are returned as they are, so the server explains the problem.
 */
export async function squareImage(file) {
  let photo
  try { photo = await createImageBitmap(file) } catch { return file }
  const { width: w, height: h } = photo
  if (Math.min(w, h) < 200) return file

  // Look for the product on a small copy; that is quick even for a large photo.
  const scale = Math.min(1, 500 / Math.max(w, h))
  const sw = Math.round(w * scale)
  const sh = Math.round(h * scale)
  const small = new OffscreenCanvas(sw, sh).getContext('2d', { willReadFrequently: true })
  small.fillStyle = '#fff'
  small.fillRect(0, 0, sw, sh)
  small.drawImage(photo, 0, 0, sw, sh)
  const px = small.getImageData(0, 0, sw, sh).data
  const at = (x, y) => { const i = (y * sw + x) * 4; return [px[i], px[i + 1], px[i + 2]] }
  const near = (a, b) => a.every((c, i) => Math.abs(c - b[i]) <= NEAR)
  const corners = [at(1, 1), at(sw - 2, 1), at(1, sh - 2), at(sw - 2, sh - 2)]
  const plain = corners.every((c) => near(c, corners[0]))
  const background = plain ? corners[0] : [255, 255, 255]

  let box = [0, 0, w, h]
  if (plain) {
    let [left, top, right, bottom] = [sw, sh, -1, -1]
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
      if (near(at(x, y), background)) continue
      left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y)
    }
    if (right > left && bottom > top) {
      const x = Math.max(0, (left - 1) / scale)
      const y = Math.max(0, (top - 1) / scale)
      box = [x, y, Math.min(w, (right + 2) / scale) - x, Math.min(h, (bottom + 2) / scale) - y]
    }
  }

  const [x, y, bw, bh] = box
  const fit = (SIDE * (1 - 2 * MARGIN)) / Math.max(bw, bh)
  const canvas = new OffscreenCanvas(SIDE, SIDE)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = `rgb(${background.join()})`
  ctx.fillRect(0, 0, SIDE, SIDE)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(photo, x, y, bw, bh, (SIDE - bw * fit) / 2, (SIDE - bh * fit) / 2, bw * fit, bh * fit)
  const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.9 })
  return new File([blob], 'photo', { type: blob.type })
}
