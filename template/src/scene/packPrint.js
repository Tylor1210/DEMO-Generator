import * as THREE from 'three'
import { cosmeticPhoto } from '../photo'

// Vertical extent of each printed wall in the isolated photograph.
const ranges = { jelly:[.44,.96], pump:[.30,.971], squeeze:[.033,.79] }

export async function packPrint(url, product) {
  const cut = await cosmeticPhoto(url,product.shape)
  if (!cut) return null
  const image = new Image()
  image.src = cut.src
  await image.decode()
  const source = document.createElement('canvas')
  const w = source.width = image.width, h = source.height = image.height
  const ctx = source.getContext('2d')
  ctx.drawImage(image,0,0)
  const pixels = ctx.getImageData(0,0,w,h).data
  const canvas = document.createElement('canvas')
  const W = canvas.width = 1536, H = canvas.height = 768
  const g = canvas.getContext('2d')
  const result = g.createImageData(W,H)
  const [start,end] = ranges[product.profile]
  const total = [0,0,0]
  let count = 0
  // Sample the unprinted substrate near both edges, away from the silhouette.
  for (let y=Math.floor(h*start); y<h*end; y+=3) {
    const radius = w*.5*(product.profile==='squeeze' ? 1-.58*y/h : 1)
    for (const side of [-.74,.74]) {
      const k = (w*y+Math.round(w/2+side*radius))*4
      if (pixels[k+3]<240) continue
      for (let c=0;c<3;c++) total[c]+=pixels[k+c]
      count++
    }
  }
  if (!count) return null
  const base = total.map(v=>Math.round(v/count))
  for (let x=0;x<W;x++) {
    const angle = (x/W-.5)*2*Math.PI
    const fade = THREE.MathUtils.smoothstep(Math.abs(angle),.88,1.38)
    const offset = Math.sin(angle)*.5
    for (let y=0;y<H;y++) {
      const t = y/H
      const width = product.profile==='squeeze' ? 1-.46*t : 1
      const sx = Math.round((w-1)*(.5+offset*width))
      const sy = Math.floor(h*(start+(end-start)*t))
      const k = (sy*w+sx)*4, j = (y*W+x)*4
      const mix = (1-fade)*pixels[k+3]/255
      for (let c=0;c<3;c++) result.data[j+c] = base[c]+mix*(pixels[k+c]-base[c])
      result.data[j+3]=255
    }
  }
  g.putImageData(result,0,0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return {tex,color:'rgb('+base.join(',')+')',stretch:1,raisedTab:false}
}
