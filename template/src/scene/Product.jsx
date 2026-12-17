import { forwardRef, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { addDemoBack } from './demoBack'
import { asset, brand } from '../brand'
import { productShape } from './shapes'
import { makeLabel, shade } from './makeLabel'
import { photoLabel } from './photoLabel'
import { packPrint } from './packPrint'
import { photoCutoutSized } from '../photo'
import { specFor } from '../shapeSpecs'

// ?labels=generated turns photo labels off (handy for comparing).
const photoLabelsOn = !/labels=generated/.test(location.search)

const loader = new THREE.TextureLoader()

function loadTexture(url, onLoad) {
  const t = loader.load(url, onLoad)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// Crop a photo like CSS object-fit: cover so it fills the slab without stretching.
function cover(tex, aspect) {
  const img = tex.image
  if (!img?.width) return
  const a = img.width / img.height
  if (a > aspect) { tex.repeat.set(aspect / a, 1); tex.offset.set((1 - aspect / a) / 2, 0) }
  else { tex.repeat.set(1, a / aspect); tex.offset.set(0, (1 - a / aspect) / 2) }
  tex.needsUpdate = true
}

// One packaged product. Real label art (product.label) replaces the generated label.
const Product = forwardRef(function Product({ product, ...props }, ref) {
  const shape = productShape(product)

  const source = product.photo || product.image
  const mats = useMemo(() => {
    const labelUrl = asset(product.label)
    const map = labelUrl ? loadTexture(labelUrl) : makeLabel(product, shape.band)
    const photoUrl = shape.aspect ? asset(product.photo || product.image) : null
    const photoMap = photoUrl ? loadTexture(photoUrl, t => cover(t, shape.aspect)) : null
    return {
      label: new THREE.MeshPhysicalMaterial({
        map, roughness: product.shape === 'can' ? 0.44 : 0.56,
        clearcoat: product.shape === 'can' ? 0.22 : 0.1, clearcoatRoughness: 0.38,
        side: THREE.DoubleSide,
      }),
      body: new THREE.MeshPhysicalMaterial({ color: product.color, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2, side: THREE.DoubleSide }),
      cap: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.3, clearcoat: 0.6 }),
      ...(product.profile === 'jelly' && {
        gel: new THREE.MeshPhysicalMaterial({
          color: '#f83a69', roughness:.16, clearcoat:1, clearcoatRoughness:.06,
          transparent:true, opacity:.85, sheen:.45, sheenColor:'#ffb6cf', side:THREE.DoubleSide,
        }),
      }),
      accent: new THREE.MeshPhysicalMaterial({ color: shade(product.deep, 0.05), roughness: 0.4, clearcoat: 0.5 }),
      metal: new THREE.MeshStandardMaterial({ color: '#d7dbe0', metalness: 0.94, roughness: 0.34, side: THREE.DoubleSide }),
      photo: photoMap
        ? new THREE.MeshPhysicalMaterial({ map: photoMap, roughness: 0.45, clearcoat: 0.3 })
        : new THREE.MeshPhysicalMaterial({ color: shade(product.color, 0.15), roughness: 0.5 }),
    }
  }, [product, shape])

  useEffect(() => () => Object.values(mats).forEach(m => { m.map?.dispose(); m.dispose() }), [mats])

  // No uploaded label art: wrap the product's own photo around the pack. If the photo doesn't fit the
  // shape's proportions (or the shape is "photo"), show the photo cut out as a floating billboard instead.
  const [billboard, setBillboard] = useState(null)
  const [raisedTab, setRaisedTab] = useState(false)
  const [stretch, setStretch] = useState(1) // the real product is this much taller (relative to width) than our shape; we slim the shape to match
  useEffect(() => {
    if (product.label) return
    const sample = product.shape === 'can' && brand.demoBack
    if (!source || !photoLabelsOn) {
      if (sample) addDemoBack(mats.label.map, sample)
      return
    }
    let live = true
    const url = asset(source)
    const wrap = product.profile ? packPrint(url,product)
      : shape.labelY && product.shape !== 'photo' ? photoLabel(url, product.shape) : Promise.resolve(null)
    wrap
      .then(async res => {
        if (res) {
          if (!live) { res.tex.dispose(); return }
          const old = mats.label.map
          mats.label.map = res.tex
          if (product.backImage && ['can','foodcan'].includes(product.shape)) {
            addDemoBack(res.tex, asset(product.backImage), product.shape, true)
              .then(ok => { if (!ok && sample && live) addDemoBack(res.tex, sample) })
          } else if (sample) addDemoBack(res.tex, sample)
          // Studio photographs already contain highlights and shading.
          mats.label.emissiveMap = res.tex
          mats.label.emissive.setScalar(product.profile ? .36 : .58)
          mats.label.color.setScalar(product.profile ? .60 : .36)
          mats.label.clearcoat = product.profile ? .38 : .08
          mats.label.toneMapped = false
          mats.label.needsUpdate = true
          old?.dispose()
          // The rest of the pack (rim, lid, shoulders) takes the photo's own color, so it matches the label.
          if (product.shape !== 'can') {
            mats.body.color.set(res.color)
            mats.cap.color.set(res.color).lerp(new THREE.Color('#ffffff'), 0.25)
          }
          setRaisedTab(res.raisedTab)
          setStretch(res.stretch)
          return
        }
        if (product.profile) return
        const cut = await photoCutoutSized(url, specFor(product.shape), product.shape)
        if (!live) return
        // If isolation fails, retain the whole photograph without cropping.
        const t = await loader.loadAsync(cut?.src || url)
        if (!live) { t.dispose(); return }
        t.colorSpace = THREE.SRGBColorSpace
        setBillboard({ map: t, aspect: cut?.aspect ?? t.image.width / t.image.height })
      })
      .catch(() => { /* keep the generated label */ })
    return () => { live = false }
  }, [mats, product, shape, source])
  useEffect(() => () => billboard?.map.dispose(), [billboard])

  return (
    <group ref={ref} {...props}>
      {billboard
        ? <Billboard map={billboard.map} aspect={billboard.aspect} height={Math.min(shape.height, shape.width * 1.35 / billboard.aspect)} />
        : <group scale={[1 / stretch, 1, 1 / stretch]}>
            {shape.parts.map((p, i) => (
              <mesh key={i} geometry={p.geo} material={mats[p.mat]}
                position-y={p.tab ? 0.599 : 0} rotation-x={p.tab && raisedTab ? -1.45 : 0} />
            ))}
          </group>}
    </group>
  )
})

// A flat cut-out that mostly faces the viewer: it undoes most of the parent's spin, keeping a gentle sway.
function Billboard({ map, aspect, height }) {
  const ref = useRef()
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, toneMapped: false }), [map])
  useEffect(() => () => mat.dispose(), [mat])
  useFrame(() => {
    const g = ref.current, parent = g?.parent
    if (!parent) return
    const turns = parent.rotation.y
    g.rotation.y = -turns + Math.sin(turns) * 0.25
  })
  return (
    <mesh ref={ref} material={mat}>
      <planeGeometry args={[height * aspect, height]} />
    </mesh>
  )
}

export default Product
