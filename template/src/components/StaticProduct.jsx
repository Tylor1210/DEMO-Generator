// CSS-only product render. Paints instantly, used for the static variant, low-end devices,
// reduced motion, and as the placeholder before 3D loads (hidden once html.has-3d is set).
// Photo-shape products show their real product photo instead.
import { useEffect, useState } from 'react'
import { asset, brand } from '../brand'
import { specFor } from '../shapeSpecs'
import { cosmeticPhoto, photoCutout } from '../photo'

// Real product photo with its background keyed out, when the photo allows it.
function useCutout(product) {
  const [src, setSrc] = useState(null)
  useEffect(() => {
    setSrc(null)
    if (!(product.photo || product.image)) return
    let live = true
    const url = asset(product.photo || product.image)
    const pack = product.profile ? cosmeticPhoto(url, product.shape) : Promise.resolve(null)
    pack.then(cut => cut?.src || photoCutout(url, specFor(product.shape), product.shape)).then(u => { if (live) setSrc(u) })
    return () => { live = false }
  }, [product])
  return src
}

export default function StaticProduct({ product, className = '' }) {
  const cut = useCutout(product)
  const [failed, setFailed] = useState(null)
  if (cut) {
    return (
      <div className={`sp sp-photo sp-cut ${className}`} aria-hidden="true">
        <img src={cut} alt="" />
      </div>
    )
  }
  const photo = asset(product.photo || product.image)
  if (photo && photo !== failed) {
    return (
      <div className={`sp sp-photo ${className}`} aria-hidden="true">
        <img src={photo} onError={() => setFailed(photo)} alt="" loading="lazy" decoding="async" />
      </div>
    )
  }
  return (
    <div
      className={`sp sp-${product.shape} ${className}`}
      style={{ '--c': product.color, '--d': product.deep, '--ink': product.ink }}
      aria-hidden="true"
    >
      <div className="sp-cap" />
      <div className="sp-body">
        <span className="sp-wm">{brand.wordmark}</span>
        <span className="sp-name">{product.name}</span>
        <span className="sp-type">{product.type}</span>
      </div>
    </div>
  )
}
