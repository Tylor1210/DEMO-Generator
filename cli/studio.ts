// Local photographic proofs only. Never invokes a model or publishes to a Worker.
import { galleryFor, copyViews } from '../pipeline/lib/gallery.ts'
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import { FsStore, FsWorkspace } from './fs.ts'
import { createRun, runPipeline } from '../pipeline/runner.ts'
import { StageBlocked } from '../pipeline/types.ts'
import { creditLine, SHAPES } from '../pipeline/schema.ts'
import { serveDemo } from '../template/preview-server.mjs'

const root = resolve(import.meta.dirname, '..')
const baseline = resolve(root, 'docs/phase2/baseline')
const hasBaseline = existsSync(resolve(baseline, 'index.html'))
const store = new FsStore(root)
const workspace = new FsWorkspace(resolve(root, 'workspace'))

interface Item { name: string; type: string; imagePath: string | null }
async function proof(url: string, shape: string) {
  const slug = 'proof-' + randomUUID()
  await createRun(store, { url }, slug)
  await runPipeline({
    store, workspace, env: { MODEL_PROVIDER: 'manual' },
    model() { throw new Error('Model access disabled in studio') },
  }, slug, { to: '02_collect' })
  const stages = resolve(root, 'runs', slug, 'stages')
  const json = async (file: string) => JSON.parse(await readFile(resolve(stages, file), 'utf8'))
  const input = await json('01_intake/output/input.json')
  const signals = await json('02_collect/output/signals.json')
  const galleries = await json('02_collect/output/gallery.json')
  const catalog = await json('02_collect/output/products.raw.json')
  const items = (catalog.products as Item[]).filter(p => p.imagePath && p.name).slice(0,5)
  if (!items.length) throw new StageBlocked('No matching product photos found. Try a store with public product pages.', [])
  const dir = resolve(root, 'demos', slug)
  await mkdir(resolve(dir, 'assets'), { recursive: true })
  const asset = async (path: string) => {
    const file = basename(path)
    await copyFile(resolve(stages, '02_collect/output/images', file), resolve(dir, 'assets', file))
    return 'assets/' + file
  }
  const name = signals.siteName?.trim().slice(0,56) || input.domain
  const products = await Promise.all(items.map(async (p,i) => ({
    ...await copyViews(galleryFor(galleries, {name:p.name,image:p.imagePath}), asset),
    id: 'product-' + i, name: p.name, type: p.type, shape, image: await asset(p.imagePath!),
    color: signals.colors[i] || '#dadcdc', deep: '#292525', ink: '#161617',
    notes: [], tags: [], price: null,
  })))
  // Separate ephemeral view model. No generated claims, invented prices or copied example facts.
  const config = {
    brand: name, domain: input.domain, wordmark: input.domain, credit: creditLine(name),
    logo: signals.logo ? await asset(signals.logo) : null,
    checkoutUrl: input.url, siteUrl: input.url, products, featuredIndex: 0,
    fonts: { pair: 'clean' }, theme: { bg:'#faf8f4', ink:'#15151b', accent:signals.colors[0] || '#252739', accent2:'#ddddea' },
    hero: { kicker: 'Local product study', headline: name, sub: input.domain, primaryCta: 'Explore products', secondaryCta: 'Closer look' },
    beats: [
      { id:'choose', question:'Explore', title:'Choose a product', proof:'products' },
      { id:'inspect', question:'Packaging study', title:'A closer look', body:'Compare this preview with the original photography on ' + input.domain + '.' },
    ],
    offer: { big: 'Preview', title:'The collection', cta:'View products' },
    shop: { title:'Explore products', sub:'Select an item for a closer look.', bundleSize:3, bundleDiscount:0 },
  }
  await writeFile(resolve(dir,'config.json'),JSON.stringify(config),{flag:'wx'})
  return slug
}

let busy = false
if (hasBaseline) createServer((req,res)=>serveDemo(req,res,baseline)).listen(5185,'127.0.0.1')
createServer(async (req,res) => {
  try {
    if (req.headers.host !== '127.0.0.1:5183') return void res.writeHead(403).end()
    if (req.url === '/' && req.method === 'GET') {
      const page = await readFile(resolve(root,'cli/studio.html'),'utf8')
      return void res.writeHead(200, {'content-type':'text/html;charset=utf-8'}).end(
        page.replace('BASELINE_AVAILABLE',String(hasBaseline))
          .replace('HAS_FIXTURE',String(existsSync(resolve(root,'demos/studio-culture-pop/config.json')))))
    }
    if (req.url !== '/proof') return serveDemo(req,res)
    if (req.method !== 'POST' || req.headers.origin !== 'http://127.0.0.1:5183' ||
        req.headers['content-type'] !== 'application/json') return void res.writeHead(403).end()
    if (busy) return void res.writeHead(409).end('A collection is already running.')
    let body = ''
    for await (const chunk of req) {
      body += chunk
      if (body.length > 4096) return void res.writeHead(413).end()
    }
    const {url,shape} = JSON.parse(body)
    if (typeof url !== 'string' || !url.trim() || !SHAPES.includes(shape)) return void res.writeHead(400).end('Check the URL and shape.')
    if (busy) return void res.writeHead(409).end('A collection is already running.')
    busy = true
    try { res.end(await proof(url.trim(),shape)) } finally { busy = false }
  } catch (e) {
    res.writeHead(422,{'content-type':'text/plain;charset=utf-8'}).end(e instanceof StageBlocked ? e.message : 'Collection failed. Check the store address or try another site.')
  }
}).listen(5183,'127.0.0.1',()=>console.log('Local studio at http://127.0.0.1:5183/'))
