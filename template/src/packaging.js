// Only extend the straight wall through contiguous, centered rim rows.
// Exclude narrow tabs, props and wide cast shadows.
export function canBounds({top,bottom,cx,r}, rows) {
  const extend = (y, step) => {
    for (let i=1; i<=r*0.45; i++) {
      const row = rows.get(y+step*i)
      if (!row || row.width < r*1.32 || row.width > r*2.14 ||
          Math.abs((row.x0+row.x1)/2-cx) > r*0.13) return y+step*(i-1)
    }
    return y+step*Math.floor(r*0.45)
  }
  return {top:extend(top,-1),bottom:extend(bottom,1)}
}

// Hold the artwork at each story beat and spend less scroll travel on
// the unprinted back. The accumulated turns carry into the offer and shop.
export function canTurn(progress, mobile = false) {
  const beat = Math.floor(progress)
  const start = mobile ? 0.08 : 0.16
  const duration = mobile ? 0.54 : 0.68
  const t = Math.min(1, Math.max(0, (progress - beat - start) / duration))
  return (beat + t * t * (3 - 2 * t)) * Math.PI * 2
}

export function storyYaw(progress, fullWrap) {
  return fullWrap ? progress*Math.PI*2 : Math.sin(progress*Math.PI)*0.17
}

export function packagingShape({ shape, name, type = '' }) {
  const text = name + ' ' + (type || '')
  if (shape === 'can' && /\b(soups?|canned (beans|chili|vegetables|tomatoes)|food tin)\b/i.test(text)
    && !/\b(drink|beverage|soda|carton|pouch|boxed)\b/i.test(text)) return 'foodcan'
  return shape
}

export function packProfile(product, category) {
  if (!/skin ?care|beauty|cosmetic/i.test(category) || product.label) return null
  const text = product.name + ' ' + product.type
  if (product.shape === 'jar' && /jelly cream/i.test(text)) return 'jelly'
  if (product.shape === 'bottle' && /pump|gel cleanser/i.test(text)) return 'pump'
  if (product.shape === 'tube') return 'squeeze'
  return null
}
