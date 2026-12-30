// One half-cycle per direction. Both hands share the target during transfer.
export const duration = 12
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t-a)/(b-a)))
  return u*u*(3-2*u)
}
export function sample(seconds) {
  const t = (seconds % duration + duration) % duration / duration
  const u = (2*t)%1
  const direction = t < .5 ? 1 : -1
  const approach = ease(u, .05, .34)
  const depart = ease(u, .66, .95)
  const receive = ease(u, .34, .48)
  const release = ease(u, .52, .66)
  const y = .52*(approach-depart)
  const giver = {x: direction*1.45*(approach-1-depart), y, grip:1-release}
  const taker = {x: -giver.x, y, grip:receive}
  return {x:u<.5?giver.x:taker.x,y,direction,left:direction===1?giver:taker,right:direction===1?taker:giver,
    phase:u<.34?'Đưa vật':u<.48?'Khép ngón':u<.52?'Cùng giữ':u<.66?'Nhả vật':'Thu tay'}
}
