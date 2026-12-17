import { canBounds } from './packaging.js'
// Reads the brand's own front-on product photos: finds the product, unrolls its label, cuts it out.
// No three.js here, so the static page can use it without loading the 3D chunk.
// Works when the photo shows the product alone on a plain background (most store product shots).
// Returns null when the photo doesn't look usable, and the generated label stays.

const loadImage = url => new Promise((res, rej) => {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.onload = () => res(img)
  img.onerror = rej
  img.src = url
})

const dist2 = (d, i, c) => (d[i] - c[0]) ** 2 + (d[i + 1] - c[1]) ** 2 + (d[i + 2] - c[2]) ** 2

// Background = the most common color (quantized). Patterned backgrounds still have one dominant color;
// lifestyle shots don't, and those return null.
function backgroundColor(d, w, h) {
  const bins = new Map()
  for (let i = 0; i < d.length; i += 16) {
    const k = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4)
    const b = bins.get(k) ?? [0, 0, 0, 0]
    b[0] += d[i]; b[1] += d[i + 1]; b[2] += d[i + 2]; b[3]++
    bins.set(k, b)
  }
  let best = null
  for (const b of bins.values()) if (!best || b[3] > best[3]) best = b
  const share = best[3] / (d.length / 16)
  return share > 0.2 ? [best[0] / best[3], best[1] / best[3], best[2] / best[3]] : null
}

const median = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)] }

// Finds the background color and the product's position and size in the photo.
async function analyze(url, shape, name) {
  const img = await loadImage(url)
  const scale = Math.min(1, (['can','foodcan'].includes(name) ? 1000 : 700) / Math.max(img.width, img.height))
  const w = Math.round(img.width * scale), h = Math.round(img.height * scale)
  const src = document.createElement('canvas')
  src.width = w; src.height = h
  const sg = src.getContext('2d', { willReadFrequently: true })
  sg.drawImage(img, 0, 0, w, h)
  const d = sg.getImageData(0, 0, w, h).data
  const bg = backgroundColor(d, w, h)
  if (!bg) return null

  // Two ways to find the product's width on each row; we keep whichever matches the shape best.
  //  - "center run": product pixels around the center column, stopping after 4 background pixels.
  //    Handles patterned backgrounds (shapes touching the product only affect a few rows).
  //  - "outer edges": first and last non-background pixel of the row. Handles products the same
  //    color as their background (pink can on pink), where the shaded edges still stand out.
  const T = 40 ** 2
  const isBg = (x, y) => dist2(d, (y * w + x) * 4, bg) < T
  const c0 = Math.round(w / 2)
  const centerRun = [], outer = []
  for (let y = 0; y < h; y++) {
    if (!isBg(c0, y)) {
      let x0 = c0, x1 = c0, gap = 0
      for (let x = c0; x > 0 && gap < 4; x--) { if (isBg(x, y)) gap++; else { gap = 0; x0 = x } }
      gap = 0
      for (let x = c0; x < w - 1 && gap < 4; x++) { if (isBg(x, y)) gap++; else { gap = 0; x1 = x } }
      centerRun.push({ y, x0, x1, width: x1 - x0 })
    }
    let a0 = -1, a1 = -1
    for (let x = 2; x < w - 2; x++) if (!isBg(x, y)) { a0 = x; break }
    for (let x = w - 3; x > 1; x--) if (!isBg(x, y)) { a1 = x; break }
    if (a0 >= 0 && a1 - a0 > w * 0.05) outer.push({ y, x0: a0, x1: a1, width: a1 - a0 })
  }
  const shapeRatio = (shape.bodyY[1] - shape.bodyY[0]) / (shape.bandR * 2)
  const measure = spans => {
    if (spans.length < h * 0.25) return null
    const wMed = median(spans.map(s => s.width))
    // Body rows: close to the typical width (skips pull tabs, caps, shoulders and stray shapes).
    const near = spans.filter(s => Math.abs(s.width - wMed) < wMed * 0.1)
    // The body is the longest unbroken stretch of those rows (small gaps allowed), so a cream piled above
    // a jar, a cap, or a stray shape doesn't count.
    let body = [], cur = []
    for (const s of near) {
      if (cur.length && s.y - cur[cur.length - 1].y > h * 0.03) { if (cur.length > body.length) body = cur; cur = [] }
      cur.push(s)
    }
    if (cur.length > body.length) body = cur
    if (body.length < h * 0.2) return null
    const top = body[0].y, bottom = body[body.length - 1].y
    // How much taller (or shorter) the real body is than our 3D body; the 3D shape stretches to match.
    const stretch = (bottom - top) / wMed / shapeRatio
    return { cx: median(body.map(s => (s.x0 + s.x1) / 2)), r: wMed / 2, top, bottom, stretch, fit: Math.abs(Math.log(stretch)), spans, bodyLen: body.length }
  }
  // Keep the method that finds the longest unbroken body. White print on a white-background photo
  // breaks the center run (it looks like background), but not the outer edges.
  const best = [measure(centerRun), measure(outer)].filter(Boolean).sort((p, q) => q.bodyLen - p.bodyLen || p.fit - q.fit)[0]
  if (!best) return null
  if (['can','foodcan'].includes(name)) {
    const rows = new Map(outer.map(row => [row.y, row]))
    const bounds = canBounds(best, rows)
    Object.assign(best, bounds)
    best.stretch = (best.bottom - best.top) / (2 * best.r * shapeRatio)
  }
  // Topmost product row on the center column (a can's pull tab or a bottle's cap), not stray pattern shapes.
  const first = best.spans[0]?.y ?? best.top
  const runs = new Map(best.spans.map(s => [s.y, s]))
  return { src, sg, d, w, h, bg, first, runs, ...best }
}

// Same photo analysis, shared by the 3D label and the static cut-out.
const cache = new Map()
const analyzePhoto = (url, shape, name) => {
  const k = `${url}|${name}`
  if (!cache.has(k)) cache.set(k, analyze(url, shape, name).catch(() => null))
  return cache.get(k)
}

/**
 * Wrap-around label canvas from a front-on product photo, or null.
 * @param shape  spec from shapeSpecs.js
 * @param name   shape name; cans are measured from the rim so the pull tab doesn't count
 */
export async function photoLabelCanvas(url, shape, name) {
  const a = await analyzePhoto(url, shape, name)
  // The 3D shape can stretch 0.6x to 1.8x in height to match the real product; beyond that the wrap would look wrong.
  if (!a || !shape.labelY || a.stretch < 0.6 || a.stretch > 1.8) return null
  const { src, d, w, cx, r, top, bottom, stretch } = a
  if (['can','foodcan'].includes(name) && (stretch < 0.72 || stretch > 1.55 || r < 40)) return null

  // Label band rows in the photo: the shape's label position, measured within its body.
  const [ly0, ly1] = shape.labelY
  const [by0, by1] = shape.bodyY
  const toRow = yShape => top + ((by1 - yShape) / (by1 - by0)) * (bottom - top)
  const sy0 = toRow(ly1), sy1 = toRow(ly0)

  // Output canvas: the full 360 degree wrap, front at the center.
  const W = Math.min(innerWidth, innerHeight) < 600 ? 1024 : 2048
  const H = Math.round(Math.min(W * 0.78, Math.max(W * 0.14, (W * shape.bandH * stretch) / (2 * Math.PI * shape.bandR))))
  const out = document.createElement('canvas')
  out.width = W; out.height = H
  const g = out.getContext('2d')

  // Back of the pack: the product's own color. Median of two vertical strips either side of the
  // center, so letters and artwork on the front don't skew it.
  const vals = [[], [], []]
  for (const side of [-1, 1]) {
    const x = Math.round(cx + side * r * 0.65)
    for (let y = Math.round(sy0); y < sy1; y += 2) {
      const i = (y * w + x) * 4
      vals[0].push(d[i]); vals[1].push(d[i + 1]); vals[2].push(d[i + 2])
    }
  }
  const body3 = vals.map(v => Math.round(median(v)))
  g.fillStyle = `rgb(${body3.join(',')})`
  g.fillRect(0, 0, W, H)

  // Front: unroll the visible half. A column at angle t sits at x = cx + r sin(t) in the photo.
  // Normalize tapered rows before projecting them onto the curved shoulder.
  // Otherwise a full-width crop paints strips of the backdrop onto the can.
  let projection = src
  if (['can','foodcan'].includes(name)) {
    projection = document.createElement('canvas')
    projection.width = w
    projection.height = src.height
    const ctx = projection.getContext('2d')
    ctx.drawImage(src, 0, 0)
    for (let y = Math.floor(sy0); y <= sy1; y++) {
      const row = a.runs.get(y)
      if (!row || row.width < 1.4*r || row.width >= 2*r ||
          Math.abs((row.x0 + row.x1)/2 - cx) > r*0.08) continue
      if (y < sy0 + (sy1-sy0)*0.13 || y > sy1 - (sy1-sy0)*0.05) {
        ctx.drawImage(src, row.x0+1, y, row.width-2, 1, cx-r, y, 2*r, 1)
      }
    }
  }
  const maxT = ((['can','foodcan'].includes(name) ? 78 : 70) * Math.PI) / 180 // stop short of the very edge, where the photo has background and glare
  const cols = Math.round((maxT / (2 * Math.PI)) * W)
  for (let i = -cols; i <= cols; i++) {
    const t = (i / W) * 2 * Math.PI
    const sx = cx + r * Math.sin(t)
    const sw = Math.max(1, r * Math.cos(t) * ((2 * Math.PI) / W))
    g.drawImage(projection, sx - sw / 2, sy0, sw, sy1 - sy0, W / 2 + i, 0, 1, H)
  }
  // Soften the seam where the photo meets the back color.
  for (const side of [-1, 1]) {
    const x = W / 2 + side * cols
    const grad = g.createLinearGradient(x - side * W * 0.03, 0, x, 0)
    grad.addColorStop(0, `rgba(${body3.join(',')},0)`)
    grad.addColorStop(1, `rgba(${body3.join(',')},1)`)
    g.fillStyle = grad
    g.fillRect(Math.min(x, x - side * W * 0.03), 0, W * 0.03, H)
  }

  // A narrow centered silhouette above the rim indicates a raised tab.
  const topRow = a.runs.get(Math.round(top - r * 0.23))
  const raisedTab = name === 'can' && topRow && topRow.width > r * 0.17 &&
    topRow.width < r * 0.68 && Math.abs((topRow.x0 + topRow.x1)/2 - cx) < r * 0.16
  return { canvas: out, stretch, raisedTab: !!raisedTab, color: `rgb(${body3.join(',')})` }
}

// The product cut out of its photo (background keyed out), for the static fallback. Data URL or null.
const cutouts = new Map()
export function photoCutout(url, shape, name) {
  const key = url + '|' + name
  if (!cutouts.has(key)) cutouts.set(key, createCutout(url, shape, name).catch(() => null))
  return cutouts.get(key)
}

async function createCutout(url, shape, name) {
  const a = await analyzePhoto(url, shape, name)
  if (!a) return null
  const { sg, d, w, bg, cx, r, first, bottom } = a
  const x0 = Math.max(0, Math.floor(cx - r - 3)), x1 = Math.min(w, Math.ceil(cx + r + 3))
  const y0 = Math.max(0, first - 2), y1 = Math.min(a.h, bottom + 4)
  const cw = x1 - x0, ch = y1 - y0
  // Background = pixels close to the background color that connect to the edge of the crop (flood fill).
  // White details on the product itself (a white logo) aren't connected to the edge, so they stay.
  const out = sg.createImageData(cw, ch)
  const near = 34 ** 2, far = 60 ** 2
  const bgMask = new Uint8Array(cw * ch)
  const stack = []
  const isBgAt = (x, y) => dist2(d, ((y + y0) * w + (x + x0)) * 4, bg) < near
  for (let x = 0; x < cw; x++) { stack.push(x, 0, x, ch - 1) }
  for (let y = 0; y < ch; y++) { stack.push(0, y, cw - 1, y) }
  while (stack.length) {
    const y = stack.pop(), x = stack.pop()
    if (x < 0 || y < 0 || x >= cw || y >= ch) continue
    const k = y * cw + x
    if (bgMask[k] || !isBgAt(x, y)) continue
    bgMask[k] = 1
    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1)
  }
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const k = y * cw + x, i = ((y + y0) * w + (x + x0)) * 4, o = k * 4
      out.data[o] = d[i]; out.data[o + 1] = d[i + 1]; out.data[o + 2] = d[i + 2]
      // Above the body (tab, cap, cream) keep only the product run measured on that row; pattern shapes beside it go.
      if (y + y0 < a.top) {
        const run = a.runs.get(y + y0)
        if (!run || x + x0 < run.x0 - 1 || x + x0 > run.x1 + 1 || run.x1 - run.x0 > 2.2 * r) { out.data[o + 3] = 0; continue }
      }
      if (!bgMask[k]) { out.data[o + 3] = 255; continue }
      // Soft edge: background pixels right next to the product fade by how close they are to the background color.
      const touches = (x > 0 && !bgMask[k - 1]) || (x < cw - 1 && !bgMask[k + 1]) || (y > 0 && !bgMask[k - cw]) || (y < ch - 1 && !bgMask[k + cw])
      out.data[o + 3] = touches ? Math.round(255 * Math.min(1, Math.max(0, (dist2(d, i, bg) - near * 0.4) / (far - near * 0.4)))) : 0
    }
  }
  const c = document.createElement('canvas')
  c.width = cw; c.height = ch
  c.getContext('2d').putImageData(out, 0, 0)
  return c.toDataURL('image/webp', 0.9)
}

/** Cut-out plus its width/height ratio, for the 3D billboard fallback. */
export async function photoCutoutSized(url, shape, name) {
  const src = await photoCutout(url, shape, name)
  if (!src) return null
  const a = await analyzePhoto(url, shape, name)
  const x0 = Math.max(0, Math.floor(a.cx - a.r - 3)), x1 = Math.min(a.w, Math.ceil(a.cx + a.r + 3))
  const y0 = Math.max(0, a.first - 2), y1 = Math.min(a.h, a.bottom + 4)
  return { src, aspect: (x1 - x0) / (y1 - y0) }
}

// A centered skincare pack often sits on a white sweep with a pale smear
// behind it. Measure the pack's stronger color, preserving the print inside.
const cosmeticPhotos = new Map()
export function cosmeticPhoto(url, shape) {
  const key = url + '|' + shape
  if (!cosmeticPhotos.has(key)) cosmeticPhotos.set(key, isolatePack(url, shape).catch(() => null))
  return cosmeticPhotos.get(key)
}

async function isolatePack(url, shape) {
  const img = await loadImage(url)
  const scale = Math.min(1, 900 / Math.max(img.width, img.height))
  const w = Math.round(img.width * scale), h = Math.round(img.height * scale)
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d')
  g.drawImage(img,0,0,w,h)
  const pixels = g.getImageData(0,0,w,h), d = pixels.data
  if (backgroundColor(d,w,h)?.every(v => v > 240) !== true) return null
  const chroma = i => Math.max(d[i],d[i+1],d[i+2]) - Math.min(d[i],d[i+1],d[i+2])
  const samples = []
  for(let y=Math.floor(h*.2); y<h*.8; y+=3) samples.push(chroma(4*(y*w+Math.floor(w/2))))
  const strength = median(samples)
  if(strength < (shape === 'tube' ? 15 : 28)) return null
  const rows = []
  for(let y=0; y<h; y++) {
    let left=w, right=-1
    const threshold = Math.max(16,strength * (shape === 'bottle' ? .61 : .34))
    for(let x=0; x<w; x++) {
      const i = 4*(y*w+x)
      const pink = shape === 'tube' && d[i] - d[i+1] > 10 && d[i+2] > d[i+1]
      if(!pink && (chroma(i) < threshold || (shape === 'tube' && d[i+1] >= d[i+2]))) continue
      left=Math.min(left,x); right=x
    }
    if(right-left > w*.025) rows.push({y,left,right})
  }
  if(rows.length<h*.6) return null
  if (shape === 'bottle') {
    const body=rows.slice(Math.floor(rows.length*.45))
    const l=median(body.map(r=>r.left)), r=median(body.map(r=>r.right))
    for(const row of rows.slice(Math.floor(rows.length*.28))) {
      row.left=Math.max(row.left,l-1)
      row.right=Math.min(row.right,r+1)
    }
  }
  const left=Math.min(...rows.map(r=>r.left)), right=Math.max(...rows.map(r=>r.right))
  const top=rows[0].y, height=rows.at(-1).y-top+1, width=right-left+1
  if(Math.abs(left+right-w)>w*.19 || width/height>(shape==='jar'?1.65:.62)) return null
  // Bridge neutral bands such as the white collar between a tube and cap.
  const bounds = new Map(rows.map(r=>[r.y,r]))
  for (let i=1; i<rows.length; i++) {
    const a=rows[i-1], b=rows[i], gap=b.y-a.y
    if (gap>h*.16) return null
    for (let n=1; n<gap; n++) {
      bounds.set(a.y+n, {left:Math.round(a.left+(b.left-a.left)*n/gap),
        right:Math.round(a.right+(b.right-a.right)*n/gap)})
    }
  }
  for(let y=top;y<top+height;y++) {
    const row=bounds.get(y)
    if(!row) return null
    for(let x=left;x<=right;x++) if(x<row.left || x>row.right) d[4*(y*w+x)+3]=0
  }
  g.putImageData(pixels,0,0)
  const crop=g.getImageData(left,top,width,height)
  c.width=width; c.height=height
  g.putImageData(crop,0,0)
  return {src:c.toDataURL('image/webp',.95),aspect:width/height}
}
