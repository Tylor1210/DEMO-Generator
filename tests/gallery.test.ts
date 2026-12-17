import { expect, it, vi } from 'vitest'
import { copyViews, galleryFor, productShots } from '../pipeline/lib/gallery.ts'
import { packagingShape } from '../template/src/packaging.js'
import { run } from '../workspace/stages/02_collect/scripts/collect.ts'
import { safeFetch } from '../pipeline/lib/net.ts'

vi.mock('../pipeline/lib/net.ts', () => ({
  safeFetch: vi.fn(), checkRobots: async () => true, registrableDomain: () => 'store.test',
}))

async function collect(routes: Record<string,string>) {
  const files: Record<string,any> = {}
  const visited: string[] = []
  vi.mocked(safeFetch).mockImplementation(async (url:any):Promise<any> => {
    const path = new URL(url).pathname
    visited.push(path)
    const image = path.endsWith('.png')
    const body = image ? new Uint8Array([137,80,78,71,0,0,0,0,0,0,0,0]) : new TextEncoder().encode(routes[path])
    return {url, status:image || routes[path] ? 200 : 404, body,
      contentType:path.endsWith('.json') ? 'application/json' : 'text/html'}
  })
  await run({
    inputJson:async()=>({url:'https://store.test/',domain:'store.test',images:[]}),
    output:(path:string,data:string)=>{if(path.endsWith('.json')) files[path.split('/').pop()!]=JSON.parse(data)},
    log:vi.fn(),progress:vi.fn(),
  } as any)
  return {visited, files, gallery:files['gallery.json'][0]}
}

it('visits product pages despite a complete Shopify catalog and publishes the matched back',async()=>{
  const {gallery,files,visited}=await collect({
    '/':'<title>Store</title>',
    '/products.json':JSON.stringify({products:[{handle:'lime',title:'Lime',body_html:'Lime soda',images:[{src:'https://store.test/lime.png'}]}]}),
    '/products/lime':'<img alt="Lime - rear" src="/back.png"><img alt="Cherry - rear" src="/wrong.png">',
  })
  expect(visited).toContain('/products/lime')
  expect(visited).not.toContain('/wrong.png')
  expect(gallery.views[0].view).toBe('back')
  expect(JSON.stringify(files['signals.json'])).not.toContain('view-')
  expect(galleryFor([gallery],{name:'Cherry',image:gallery.front})).toBeUndefined()
  expect(await copyViews(galleryFor([gallery],{name:'Lime',image:gallery.front}),async p=>p)).toEqual({backImage:gallery.views[0].path})
})

it('follows a product index and finds a matching photo missing from structured data',async()=>{
  const {gallery}=await collect({
    '/':'<a href="/products/">All Products</a>',
    '/products':'<a href="/products/food/pea-soup/">Pea Soup</a>',
    '/products/food/pea-soup/':'<script type="application/ld+json">{"@type":"Product","name":"Pea Soup"}</script><img src="/pea.png" alt="Pea Soup">',
  })
  expect(gallery.name).toBe('Pea Soup')
  expect(gallery.front).toContain('p-pea-soup')
  expect(packagingShape({name:gallery.name,shape:'can'})).toBe('foodcan')
  expect(packagingShape({name:'Cherry Soda',shape:'can'})).toBe('can')
})

it('deduplicates resized shots, skips nutrition cards and keeps unknown angles unclassified',()=>{
  const shots=productShots('Berry',['front.png','front.png?width=100','nutrition-facts.png','side.png','2.png'].map(file=>({src:'https://store.test/'+file,alt:''})))
  expect(shots.map(s=>s.view)).toEqual(['side','front','alternate'])
})
