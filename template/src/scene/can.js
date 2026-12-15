import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { SHAPE_SPECS } from '../shapeSpecs.js'

// Radius and elevation in scene units. Keep the UV seam on the back.
// Project by height rather than profile index so the narrow shoulder rings
// don't take up most of the artwork.
export function can() {
  const spec = SHAPE_SPECS.can
  const [low, high] = spec.labelY
  const turn = points => new THREE.LatheGeometry(points.map(([r,y]) => new THREE.Vector2(r,y)), 64, Math.PI)
  const paint = turn([
    [.281,low],[.308,-.563],[.324,-.55],[.33,-.535],[.332,-.51],
    [.332,.433],[.331,.45],[.328,.466],[.321,.483],[.301,.516],
    [.285,.54],[.278,.556],[.277,high],
  ])
  const {position, uv} = paint.attributes
  for (let i=0; i<uv.count; i++) uv.setY(i, (position.getY(i)-low)/(high-low))

  const base = turn([[0,-.568],[.17,-.576],[.222,-.593],[.234,-.607],[.246,-.61],
    [.255,-.608],[.265,-.599],[.271,-.582],[.281,low]])
  const lid = turn([[.277,high],[.284,.58],[.288,.584],[.289,.603],[.286,.609],
    [.278,.61],[.272,.606],[.268,.595],[.26,.58],[.254,.579],[.248,.587],
    [.235,.59],[.223,.589],[.221,.586],[0,.586]])
  // Two punched openings, with the pivot near the base of the stamped tab.
  const plate = new THREE.Shape()
  plate.moveTo(-.057, .03)
  plate.bezierCurveTo(-.052, -.025, .052, -.025, .057, .03)
  plate.lineTo(.066, .09)
  plate.bezierCurveTo(.071, .156, -.071, .156, -.066, .09)
  plate.closePath()
  for (const [y, rx, ry] of [[.09,.045,.032],[.027,.03,.013]]) {
    const hole = new THREE.Path()
    hole.absellipse(0, y, rx, ry, 0, 2 * Math.PI, true)
    plate.holes.push(hole)
  }
  const tab = new THREE.ExtrudeGeometry(plate, {
    depth: .005, curveSegments: 8, bevelThickness: .002, bevelSize: .002, bevelSegments: 1,
  })
  tab.rotateX(Math.PI / 2)
  const rivet = new THREE.CylinderGeometry(.023,.028,.013,24)
  rivet.translate(0,.593,-.011)
  const hardware = mergeGeometries([lid, base, rivet])
  return {
    height: spec.height, width: 2*spec.bandR, band: { r: spec.bandR, h: high-low },
    parts: [
      { geo: paint, mat: 'label' },
      { geo: tab, mat: 'metal', tab: true },
      { geo: hardware, mat: 'metal' },
    ],
  }
}
