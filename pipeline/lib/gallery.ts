import { ldNodes, type PageData } from './html.ts'

export interface Shot { src: string; alt: string }
export type View = 'front' | 'back' | 'side' | 'alternate'
export interface Gallery { name: string; url: string; front: string; views: { view: View; path: string }[] }

export function shotKey(src: string) {
  try {
    const u = new URL(src)
    for (const k of ['width','height','quality','format','v']) u.searchParams.delete(k)
    const shop = u.pathname.match(/\/(?:files|products)\/([^/]+)$/i)
    if (shop && (u.hostname === 'cdn.shopify.com' || u.pathname.includes('/cdn/shop/'))) {
      return shop[1].replace(/_\d+x\d*(?=\.)/, '')
    }
    return u.hostname + u.pathname + u.search
  } catch { return '' }
}

export function viewOf(shot: Shot): View | null {
  const text = (shot.alt + ' ' + shot.src.split('?')[0].split('/').pop()).toLowerCase().replace(/[^a-z0-9]+/g,' ')
  if (/\b(chart|facts|nutritionals?|infographic|recipe|lifestyle|swatch|instructions|comparison|logo|pour|before|after)\b/.test(text)) return null
  if (/\bback (to|in|on)\b/.test(text)) return 'alternate'
  if (/\b(back|rear|reverse|backside)\b/.test(text)) return 'back'
  if (/\b(side|angle|profile|angled)\b/.test(text)) return 'side'
  if (/\b(front|packshot|cutout)\b/.test(text)) return 'front'
  return 'alternate'
}

export function productShots(name: string, catalog: Shot[], page?: PageData) {
  const shots = [...catalog]
  if (page) {
    const key = name.trim().toLowerCase()
    for (const node of ldNodes(page.jsonLd, ['Product'])) {
      if (String(node.name).trim().toLowerCase() !== key) continue
      for (const img of [node.image].flat()) {
        const src = typeof img === 'string' ? img : img?.url
        if (typeof src === 'string' && src) shots.push({src, alt:String(img.caption ?? '')})
      }
    }
    for (const img of page.images) {
      const alt = img.alt.trim().toLowerCase()
      if (alt === key || alt.startsWith(key + ' - ') || alt.startsWith(key + ' | ') ||
          (alt.startsWith(key + ' ') && /^(front|side|back|rear|angle)( view)?$/.test(alt.slice(key.length + 1)))) shots.push(img)
    }
  }
  const unique = new Map<string, Shot & {view: View}>()
  const priority = {back:4, side:3, front:2, alternate:1}
  for (const shot of shots) {
    let src: string
    try { src = new URL(shot.src, page?.url).href } catch { continue }
    const id = shotKey(src), view = viewOf(shot)
    if (!id || !view || !/^https?:/.test(src)) continue
    const prior = unique.get(id)
    if (!prior || priority[view] > priority[prior.view]) unique.set(id, {src, alt:shot.alt, view})
  }
  return [...unique.values()].sort((a,b)=>priority[b.view]-priority[a.view])
}

// Never infer a rear match from brand or flavor alone.
export function galleryFor(list: Gallery[], product: {image: string | null; name: string; url?: string | null}) {
  const matches = list.filter(g => g.front === product.image &&
    (g.name.toLowerCase() === product.name.toLowerCase() || (g.url && g.url === product.url)))
  return matches.length === 1 ? matches[0] : undefined
}

export async function copyViews(gallery: Gallery | undefined, asset: (path:string)=>Promise<string|null>) {
  const result: {backImage?: string; sideImage?: string} = {}
  for (const {view,path} of gallery?.views ?? []) {
    if (view !== 'back' && view !== 'side') continue
    const file = await asset(path)
    if (file) result[view === 'back' ? 'backImage' : 'sideImage'] = file
  }
  return result
}
