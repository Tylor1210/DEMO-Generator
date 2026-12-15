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

export function storyYaw(progress, fullWrap) {
  return fullWrap ? progress*Math.PI*2 : Math.sin(progress*Math.PI)*0.17
}
