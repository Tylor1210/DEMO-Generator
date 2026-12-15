import { expect, it } from 'vitest'
import { canBounds, storyYaw } from '../template/src/packaging.js'
import { can } from '../template/src/scene/can.js'
import { matchedPhoto } from '../workspace/stages/05_verify/scripts/verify.ts'

it('keeps single views facing forward throughout all four story beats', () => {
  for (let i = 0; i <= 300; i++) expect(Math.abs(storyYaw(i/100, false))).toBeLessThan(0.18)
  expect(storyYaw(1, true)).toBeCloseTo(2*Math.PI)
})

it('measures shoulders and rims without counting a narrow raised tab or shadow', () => {
  const rows = new Map([20,82,94,100,100,100,96,80,170].map((width,y) =>
    [y,{width,x0:100-width/2,x1:100+width/2}]))
  expect(canBounds({top:3,bottom:5,cx:100,r:50},rows)).toEqual({top:1,bottom:7})
})

it('keeps label UVs aligned with height and places the center on the front', () => {
  const shape = can()
  const { position, uv } = shape.parts[0].geo.attributes
  let maxError = 0, front = false
  for (let i=0; i<uv.count; i++) {
    maxError = Math.max(maxError, Math.abs((uv.getY(i)-0.5)*shape.band.h-position.getY(i)))
    if (uv.getX(i) === 0.5 && position.getZ(i) > 0.33) front = true
  }
  expect(maxError).toBeLessThan(1e-6)
  expect(front).toBe(true)
})

it('restores only an unambiguous matching product photo', () => {
  const photo = { role:'product', product:'Orange Mango', path:'02_collect/output/images/fruit.avif' }
  expect(matchedPhoto('orange  MANGO', [photo])).toBe(photo.path)
  expect(matchedPhoto('Orange', [photo])).toBeNull()
  expect(matchedPhoto('Orange Mango', [photo,{...photo,product:'Grape'}])).toBeNull()
  expect(matchedPhoto('Orange Mango', [{...photo,role:'logo'}])).toBeNull()
  expect(matchedPhoto('Orange Mango', [{...photo,path:'https://example.com/a.png'}])).toBeNull()
})
