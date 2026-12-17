import { can } from './can.js'
import * as THREE from 'three'
import { SHAPE_SPECS } from '../shapeSpecs'

// Parametric packaging shapes. Every shape is centered on y = 0 and reports its height,
// so the scene can size any product the same way. Label "band" dims are used to give the
// label canvas the right aspect ratio (no stretched text).
//
// labelY comes from shapeSpecs.js (the label band's [bottom, top], used to unroll product photos).
// Parts: { geo, mat: 'label' | 'body' | 'cap' | 'accent' | 'metal' | 'photo' }
// thetaStart / phiStart = PI puts u = 0.5 (center of the label art) facing the camera.
// workspace/_config/shape-catalog.md lists these names for the pipeline. Keep them in sync.

const V = (x, y) => new THREE.Vector2(x, y)
const cache = new Map()

function lathe(points, seg = 72) {
  return new THREE.LatheGeometry(points.map(([x, y]) => V(x, y)), seg, Math.PI)
}
function band(r, y0, y1, seg = 96) {
  const g = new THREE.CylinderGeometry(r, r, y1 - y0, seg, 1, true, Math.PI, Math.PI * 2)
  g.translate(0, (y0 + y1) / 2, 0)
  return g
}
function roundedCap(r, y0, y1, bevel = 0.025) {
  return lathe([[0, y0], [r - bevel, y0], [r, y0 + bevel], [r, y1 - bevel], [r - bevel, y1], [0, y1]], 48)
}

function bottle() {
  const r = 0.32
  return {
    height: 1.3, width: 0.66,
    band: { r: r + 0.003, h: 0.78 },
    parts: [
      { geo: lathe([[0, -0.65], [r - 0.06, -0.65], [r, -0.6], [r, 0.28], [r - 0.05, 0.36], [0.14, 0.42], [0.13, 0.45], [0, 0.45]]), mat: 'body' },
      { geo: band(r + 0.003, -0.52, 0.26), mat: 'label' },
      { geo: roundedCap(0.165, 0.43, 0.65), mat: 'cap' },
    ],
  }
}

function dropper() {
  const r = 0.27
  return {
    height: 1.2, width: 0.56,
    band: { r: r + 0.003, h: 0.56 },
    parts: [
      { geo: lathe([[0, -0.6], [r - 0.05, -0.6], [r, -0.55], [r, 0.08], [r - 0.07, 0.17], [0.1, 0.22], [0.1, 0.27], [0, 0.27]]), mat: 'body' },
      { geo: band(r + 0.003, -0.5, 0.06), mat: 'label' },
      { geo: roundedCap(0.13, 0.24, 0.38, 0.02), mat: 'cap' },
      { geo: lathe([[0, 0.37], [0.085, 0.37], [0.095, 0.45], [0.09, 0.53], [0.06, 0.59], [0, 0.6]], 40), mat: 'accent' },
    ],
  }
}

function jar() {
  const r = 0.46
  return {
    height: 0.8, width: 0.95,
    band: { r: r + 0.003, h: 0.36 },
    parts: [
      { geo: lathe([[0, -0.4], [r - 0.06, -0.4], [r, -0.35], [r, 0.14], [r - 0.03, 0.17], [0, 0.17]]), mat: 'body' },
      { geo: band(r + 0.003, -0.32, 0.09), mat: 'label' },
      { geo: roundedCap(r + 0.015, 0.15, 0.4, 0.05), mat: 'cap' },
    ],
  }
}

function tube() {
  const r = 0.27, y0 = -0.5, y1 = 0.62
  const g = new THREE.CylinderGeometry(r, r, y1 - y0, 96, 40, true, Math.PI, Math.PI * 2)
  g.translate(0, (y0 + y1) / 2, 0)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) - y0) / (y1 - y0)
    const e = THREE.MathUtils.smoothstep(t, 0.2, 1)
    p.setX(i, p.getX(i) * (1 + 0.42 * e))
    p.setZ(i, p.getZ(i) * (1 - 0.93 * e))
  }
  g.computeVertexNormals()
  const crimp = new THREE.BoxGeometry(r * 2 * 1.44, 0.09, 0.035)
  crimp.translate(0, y1 + 0.035, 0)
  return {
    height: 1.4, width: 0.8,
    band: { r, h: (y1 - y0) * 0.9 },
    parts: [
      { geo: g, mat: 'label' },
      { geo: crimp, mat: 'body' },
      { geo: roundedCap(0.2, -0.7, y0 + 0.01, 0.03), mat: 'cap' },
    ],
  }
}

// Wide supplement tub with a screw lid.
function tub() {
  const r = 0.44
  return {
    height: 0.95, width: 0.92,
    band: { r: r + 0.003, h: 0.5 },
    parts: [
      { geo: lathe([[0, -0.47], [r - 0.07, -0.47], [r - 0.02, -0.44], [r, -0.38], [r, 0.2], [r - 0.02, 0.22], [0, 0.22]]), mat: 'body' },
      { geo: band(r + 0.003, -0.36, 0.14), mat: 'label' },
      { geo: roundedCap(r + 0.02, 0.2, 0.48, 0.04), mat: 'cap' },
    ],
  }
}

// Anything that isn't a standard package: the product photo on a rounded slab with a little thickness.
function photo() {
  const w = 0.9, h = 1.2, rad = 0.08, depth = 0.06
  const s = new THREE.Shape()
  s.moveTo(-w / 2 + rad, -h / 2)
  s.lineTo(w / 2 - rad, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + rad)
  s.lineTo(w / 2, h / 2 - rad); s.quadraticCurveTo(w / 2, h / 2, w / 2 - rad, h / 2)
  s.lineTo(-w / 2 + rad, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rad)
  s.lineTo(-w / 2, -h / 2 + rad); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + rad, -h / 2)
  const slab = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 12 })
  slab.translate(0, 0, -depth / 2)
  const face = new THREE.ShapeGeometry(s, 12)
  const uv = face.attributes.uv, pos = face.attributes.position
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h)
  face.translate(0, 0, depth / 2 + 0.014)
  return {
    height: h, width: w, aspect: w / h,
    band: { r: 0.3, h: 0.6 },
    parts: [
      { geo: slab, mat: 'body' },
      { geo: face, mat: 'photo' },
    ],
  }
}

function foodcan() {
  const rim = [[0,0.478],[0.335,0.478],[0.345,0.47],[0.36,0.47],[0.367,0.494],
    [0.375,0.5],[0.386,0.5],[0.391,0.494],[0.391,0.476],[0.38,0.467]]
  return {
    height: 1, width: 0.782, band: { r: 0.38, h: 0.94 },
    parts: [
      { geo: band(0.38,-0.47,0.47), mat: 'label' },
      { geo: lathe([...rim].reverse()), mat: 'metal' },
      { geo: lathe(rim.map(([r,y]) => [r,-y])), mat: 'metal' },
    ],
  }
}

const builders = { foodcan, bottle, dropper, jar, tube, can, tub, photo }
export const SHAPES = Object.keys(builders)

// Visual size used to make different shapes read as similar sizes
export const visualSize = sh => Math.max(sh.height, sh.width * 1.45)

export function getShape(name) {
  if (!cache.has(name)) {
    const key = builders[name] ? name : 'bottle'
    cache.set(name, { ...builders[key](), labelY: SHAPE_SPECS[key].labelY })
  }
  return cache.get(name)
}

// A continuous surface with spiral ridges and a slightly off-centre peak.
function jelly() {
  const gel = new THREE.CylinderGeometry(1,1,1,128,80,true)
  const pos = gel.attributes.position
  for (let i=0; i<pos.count; i++) {
    const t = pos.getY(i) + .5
    const a = Math.atan2(pos.getZ(i),pos.getX(i))
    const phase = 3*a - 14*t + .8*Math.sin(a+6*t)
    const ripple = Math.sin(phase) + .34*Math.cos(7*a-19*t)
    const lift = Math.sin(Math.PI*t)
    const r = .387 * Math.pow(1-t, .87) * (1 + lift*(.12*ripple + .034*Math.sin(9*a+15*t)))
    pos.setXYZ(i, r*Math.cos(a)-.106*t*t, .206+.343*t+lift*(.032*ripple+.028*Math.cos(a)), r*Math.sin(a)+.054*t*t)
  }
  gel.computeVertexNormals()
  return {
    height:1.15, width:.92, band:{r:.46,h:.60},
    parts:[
      {geo:band(.46,-.52,.08),mat:'label'},
      {geo:lathe([[0,-.57],[.39,-.57],[.435,-.566],[.455,-.551],[.46,-.52]]),mat:'body'},
      {geo:lathe([[.46,.08],[.457,.1],[.42,.12],[.42,.225],[.405,.232],[.38,.225],[.38,.20],[0,.20]]),mat:'body'},
      ...[.145,.185,.22].map(y=>({geo:roundedCap(.429,y,y+.014,.006),mat:'cap'})),
      {geo:gel,mat:'gel'},
    ],
  }
}

function pump() {
  const spout = new THREE.ExtrudeGeometry(new THREE.Shape([
    [-.29,.61],[-.27,.653],[-.12,.69],[.065,.69],[.085,.635],[-.12,.65],[-.25,.624],[-.26,.6]
  ].map(([x,y])=>V(x,y))), {depth:.07,bevelThickness:.008,bevelSize:.006,bevelSegments:4})
  spout.translate(0,0,-.035)
  return {
    height:1.4,width:.43,band:{r:.211,h:.96},
    parts:[
      {geo:band(.211,-.67,.29),mat:'label'},
      {geo:roundedCap(.211,-.7,-.67,.013),mat:'body'},
      {geo:lathe([[.211,.29],[.209,.31],[.19,.328],[.11,.336],[0,.336]]),mat:'body'},
      {geo:roundedCap(.117,.33,.49,.009),mat:'cap'},
      {geo:roundedCap(.082,.49,.515,.005),mat:'body'},
      {geo:roundedCap(.046,.515,.61,.005),mat:'cap'},
      {geo:roundedCap(.078,.59,.694,.012),mat:'body'},
      {geo:spout,mat:'cap'},
    ],
  }
}

function squeeze() {
  const wall = new THREE.CylinderGeometry(1,1,1,96,40,true,Math.PI)
  const p = wall.attributes.position
  for(let i=0;i<p.count;i++) {
    const t = p.getY(i)+.5
    const a = (wall.attributes.uv.getX(i)-.5)*2*Math.PI
    p.setXYZ(i, Math.sin(a)*(.13+.113*t), -.415+t*1.07, Math.cos(a)*.13*(1-.94*t**2))
  }
  wall.computeVertexNormals()
  return {
    width:.49, height:1.4, band:{r:.19,h:1.07},
    parts:[
      {geo:wall,mat:'label'},
      {geo:new THREE.BoxGeometry(.489,.046,.019).translate(0,.677,0),mat:'body'},
      {geo:roundedCap(.125,-.70,-.416,.01),mat:'cap'},
      {geo:roundedCap(.132,-.425,-.407,.005),mat:'body'},
    ],
  }
}

const profiles = {jelly,pump,squeeze}
export function productShape(product) {
  const key = product.profile
  if (!key) return getShape(product.shape)
  if (!cache.has(key)) cache.set(key,profiles[key]())
  return cache.get(key)
}
