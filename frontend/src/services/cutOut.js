const WORK = 1120 // longest side while cutting
const SIDE = 1200 // finished slide picture
const STEPS = [5, 7, 9, 12, 15, 19, 24, 30, 38]
const GAP = 4 // openings narrower than this do not let the cut into the product

/** How far every pixel is from the background color. */
function distances(px, n, bg) {
  const far = new Uint8Array(n)
  for (let i = 0; i < n; i++) far[i] = Math.max(Math.abs(px[i * 4] - bg[0]), Math.abs(px[i * 4 + 1] - bg[1]), Math.abs(px[i * 4 + 2] - bg[2]))
  return far
}

/** Background pixels that can be reached from the edge of the photo. White inside the shirt is not reached, so it stays. */
function flood(far, w, h, limit) {
  const out = new Uint8Array(w * h)
  const queue = new Int32Array(w * h)
  let end = 0
  const add = (p) => { if (!out[p] && far[p] <= limit) { out[p] = 1; queue[end++] = p } }
  for (let x = 0; x < w; x++) { add(x); add((h - 1) * w + x) }
  for (let y = 0; y < h; y++) { add(y * w); add(y * w + w - 1) }
  for (let i = 0; i < end; i++) {
    const p = queue[i]
    const x = p % w
    if (x) add(p - 1)
    if (x < w - 1) add(p + 1)
    if (p >= w) add(p - w)
    if (p < w * (h - 1)) add(p + w)
  }
  return { out, kept: w * h - end }
}

/** Drops specks: only shapes of at least a tenth of the largest one stay. Returns the box around them. */
function keepProduct(out, w, h) {
  const label = new Int32Array(w * h)
  const stack = new Int32Array(w * h)
  const sizes = [0]
  for (let i = 0; i < w * h; i++) {
    if (out[i] || label[i]) continue
    const id = sizes.length
    let top = 0
    let size = 0
    stack[top++] = i
    label[i] = id
    const add = (p) => { if (!out[p] && !label[p]) { label[p] = id; stack[top++] = p } }
    while (top) {
      const p = stack[--top]
      const x = p % w
      size++
      if (x) add(p - 1)
      if (x < w - 1) add(p + 1)
      if (p >= w) add(p - w)
      if (p < w * (h - 1)) add(p + w)
    }
    sizes.push(size)
  }
  const least = Math.max(...sizes) / 10
  let [left, top, right, bottom] = [w, h, -1, -1]
  for (let i = 0; i < w * h; i++) {
    if (sizes[label[i]] < least || !label[i]) { out[i] = 1; continue }
    const x = i % w
    const y = (i / w) | 0
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y)
  }
  return [left, top, right - left + 1, bottom - top + 1]
}

/** The background without the thin leaks that run from it into a white sleeve or stripe. */
function closeLeaks(out, w, h) {
  const one = 1 / (2 * GAP + 1) ** 2
  const wide = soften(out, w, h, GAP)
  const { out: reached } = flood(Uint8Array.from(wide, (v) => (v > 1 - one / 2 ? 0 : 255)), w, h, 0)
  const grown = soften(reached, w, h, GAP)
  return out.map((o, i) => (o && grown[i] > one / 2 ? 1 : 0))
}

/** Average of the mask around each pixel, so the edge is smooth instead of jagged. */
function soften(mask, w, h, r) {
  const pass = (src, step, count, lineStep, lines) => {
    const dst = new Float32Array(w * h)
    for (let l = 0; l < lines; l++) {
      let sum = 0
      const at = (i) => src[l * lineStep + Math.min(count - 1, Math.max(0, i)) * step]
      for (let i = -r; i <= r; i++) sum += at(i)
      for (let i = 0; i < count; i++) { dst[l * lineStep + i * step] = sum / (2 * r + 1); sum += at(i + r + 1) - at(i - r) }
    }
    return dst
  }
  return pass(pass(mask, 1, w, w, h), w, h, 1, w)
}

/**
 * Removes a plain background, so a jersey stands freely in the homepage slider in dark and in light mode.
 * Runs in the admin's own browser; the photo is not sent to any outside service.
 * `strength` (0 to MAX_STRENGTH) says how much to remove; without it a safe value is found.
 */
export const MAX_STRENGTH = STEPS.length - 1
export async function cutOut(file, strength = null) {
  let photo
  try { photo = await createImageBitmap(file) } catch { throw new Error('This photo cannot be read. Use a JPG, PNG or WebP image.') }
  const scale = WORK / Math.max(photo.width, photo.height)
  const w = Math.round(photo.width * scale)
  const h = Math.round(photo.height * scale)
  const canvas = new OffscreenCanvas(w, h)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(photo, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h)
  const px = data.data

  const edge = []
  for (let x = 0; x < w; x += 4) edge.push(x)
  for (let y = 0; y < h * 0.8; y += 4) edge.push(y * w, y * w + w - 1)
  let out
  const clear = edge.filter((p) => px[p * 4 + 3] < 20).length > edge.length / 2
  if (clear) out = Uint8Array.from({ length: w * h }, (_, i) => (px[i * 4 + 3] < 128 ? 1 : 0))
  else {
    const middle = (k) => edge.map((p) => px[p * 4 + k]).sort((a, b) => a - b)[edge.length >> 1]
    const far = distances(px, w * h, [middle(0), middle(1), middle(2)])
    if (edge.filter((p) => far[p] <= 24).length < edge.length * 0.7) throw new Error('The background of this photo is not one plain color, so it cannot be removed. Choose a photo on a plain background.')
    // Take away as much shadow as possible, but stop before the cut suddenly eats into the product.
    let best = flood(far, w, h, STEPS[strength ?? 0])
    if (strength === null) {
      strength = 0
      for (let i = 1; i < STEPS.length; i++) {
        const next = flood(far, w, h, STEPS[i])
        if (next.kept < best.kept * 0.975) break
        best = next
        strength = i
      }
    }
    out = closeLeaks(best.out, w, h)
  }

  const box = keepProduct(out, w, h)
  if (box[2] < w * 0.1 || box[3] < h * 0.1) throw new Error('No product was found in this photo. Choose a photo with a clearer background.')
  if (!clear) {
    const soft = soften(Float32Array.from(out, (o) => 1 - o), w, h, 3)
    // Above one half: the edge moves a little inwards and leaves the rim of old background behind.
    for (let i = 0; i < w * h; i++) px[i * 4 + 3] = Math.min(1, Math.max(0, (soft[i] - 0.58) * 3.2)) * 255
    ctx.putImageData(data, 0, 0)
  }

  const fit = Math.min(1000 / box[2], WORK / box[3])
  const slide = new OffscreenCanvas(SIDE, SIDE)
  const pen = slide.getContext('2d')
  pen.imageSmoothingQuality = 'high'
  pen.drawImage(canvas, ...box, (SIDE - box[2] * fit) / 2, 50, box[2] * fit, box[3] * fit)
  const blob = await slide.convertToBlob({ type: 'image/webp', quality: 0.9 })
  // A browser that cannot write WebP gives a PNG, which is transparent as well.
  return { file: new File([blob], 'slide', { type: blob.type }), strength: clear ? null : strength }
}
