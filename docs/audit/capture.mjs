// Run from repo root with the two local servers running. Playwright stays outside the app.
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:'chrome'})
console.log(browser.version())
for(const [slug,width,height,mode='3d'] of [
 ['culture-pop',1440,900],['bubble',1440,900],['culture-pop',768,1024],
 ['culture-pop',390,844],['bubble',390,844],['culture-pop',390,844,'reduce'],
 ['bubble',1440,900,'static'],['missing',390,844],['home',1440,900]
]){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,reducedMotion:mode==='reduce'?'reduce':'no-preference'})
 const key=slug+'-'+width+'-'+mode
 p.on('pageerror',e=>console.log(e.message))
 await p.addInitScript(()=>{
  const proto=WebGL2RenderingContext.prototype
  let calls=0,tris=0,last=0
  window.stats={samples:[],textures:0}
  for(const name of ['drawElements','drawArrays','createTexture','deleteTexture']){
   const orig=proto[name]
   proto[name]=function(...a){
    if(this.canvas.isConnected){
     if(name.includes('Texture')) stats.textures+=name==='createTexture'?1:-1
     else{
      stats.first??=Math.round(performance.now())
      calls++
      if(a[0]===4)tris+=a[name==='drawElements'?1:2]/3
     }
    }
    return orig.apply(this,a)
   }
  }
  requestAnimationFrame(function frame(t){
   if(calls){
    if(last)stats.samples.push([t-last,calls,tris])
    last=t
   }
   calls=tris=0
   requestAnimationFrame(frame)
  })
 })
 await p.goto(slug==='home'?'http://localhost:5184':'http://localhost:5182/d/example-'+slug+'?variant='+(mode==='static'?mode:'3d'),{waitUntil:'domcontentloaded'})
 const shot=part=>p.screenshot({path:'docs/audit/'+key+'-'+part+'.jpg',quality:88})
 const measure=()=>p.evaluate(()=>{
  const {first,textures,samples}=stats
  const a=samples.slice(4).map(x=>x[0]).sort((x,y)=>x-y)
  const resources=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].filter(x=>x.name.startsWith(location.origin))
  const gl=document.querySelector('canvas')?.getContext('webgl2')
  return {first,textures,n:a.length,median:a[Math.floor(a.length*.5)],p95:a[Math.floor(a.length*.95)],last:samples.at(-1),bytes:resources.reduce((s,x)=>s+x.transferSize,0),chunk:resources.find(x=>x.name.includes('Stage3D'))?.duration,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,gpu:gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),overflow:document.documentElement.scrollWidth-innerWidth}
 })
 await p.waitForTimeout(3200)
 console.log(key,JSON.stringify(await measure()))
 await shot('hero')
 if(mode==='3d'&&!['missing','home'].includes(slug)){
  for(const fraction of [.32,.78,1]){
   await p.evaluate(f=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*f),fraction)
   await p.waitForTimeout(1050)
   await shot(Math.round(fraction*100))
  }
  if(width===1440){
   await p.reload({waitUntil:'domcontentloaded'})
   await p.waitForTimeout(2600)
   console.log('reload',JSON.stringify(await measure()))
  }
 }
 await p.close()
}
await browser.close()
