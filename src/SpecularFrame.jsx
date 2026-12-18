// SpecularButton's perimeter and easing, with two masked CSS highlights.
// Each card only listens on its own surface. No WebGL context or scroll loop.
import {useEffect, useRef} from 'react'

const wrap = value => value - Math.floor(value);

const loopPosition = (x, y, halfX, halfY, r) => {
  const innerX = halfX - r;
  const innerY = halfY - r;
  const arc = (Math.PI / 2) * r;
  const quarter = innerX + innerY + arc;
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  const qx = ax - innerX;
  const qy = ay - innerY;
  let s;
  if (qx > 0 && qy > 0) s = innerY + Math.atan2(qy, qx) * r;
  else if (qx > qy) s = Math.min(ay, innerY);
  else s = innerY + arc + innerX - Math.min(ax, innerX);
  if (x < 0) s = y >= 0 ? 2 * quarter - s : 2 * quarter + s;
  else if (y < 0) s = 4 * quarter - s;
  return wrap(s / Math.max(4 * quarter, 0.0001));
};

const rimPoint = (position, halfX, halfY, r) => {
  const innerX = halfX - r;
  const innerY = halfY - r;
  const arc = (Math.PI / 2) * r;
  const quarter = innerX + innerY + arc;
  let s = wrap(position) * 4 * quarter;
  let signX = 1;
  let signY = 1;
  if (s > 3 * quarter) {
    s = 4 * quarter - s;
    signY = -1;
  } else if (s > 2 * quarter) {
    s -= 2 * quarter;
    signX = -1;
    signY = -1;
  } else if (s > quarter) {
    s = 2 * quarter - s;
    signX = -1;
  }
  let x = innerX - (s - innerY - arc);
  let y = halfY;
  if (s <= innerY) {
    x = halfX;
    y = s;
  } else if (s <= innerY + arc) {
    const angle = (s - innerY) / Math.max(r, 0.0001);
    x = innerX + Math.cos(angle) * r;
    y = innerY + Math.sin(angle) * r;
  }
  return [x * signX, y * signY];
};

export default function SpecularFrame({radius=18}){
  const ref=useRef(null)
  useEffect(()=>{
    const ring=ref.current
    const card=ring.parentElement
    const reduce=matchMedia('(prefers-reduced-motion: reduce)')
    let raf=0,last=0,aim=0,spot=0,rest=0,hw=0,hh=0,r=0
    let pos=null,dirty=false
    function frame(now){
      raf=0
      if(dirty){
        const rect=card.getBoundingClientRect()
        hw=rect.width/2
        hh=rect.height/2
        r=Math.min(radius,hw,hh)
        if(!hw || !hh)return
        rest=loopPosition(-hw,hh,hw,hh,r)
        if(!last && !ring.style.length)spot=rest
        aim=pos?loopPosition(pos.x-rect.left-hw,rect.top+hh-pos.y,hw,hh,r):rest
        dirty=false
      }
      const delta=last?Math.min(70,now-last):16
      last=now
      const diff=aim-spot-Math.round(aim-spot)
      spot=wrap(spot+diff*(1-Math.exp(-delta*.009)))
      const [x,y]=rimPoint(spot,hw,hh,r)
      ring.style.setProperty('--x',(50+x/hw*50).toFixed(2)+'%')
      ring.style.setProperty('--y',(50-y/hh*50).toFixed(2)+'%')
      if(Math.abs(diff)>.0005)raf=requestAnimationFrame(frame)
      else last=0
    }
    function move(e){
      if(reduce.matches)return
      pos=e.type==='pointerleave'?null:{x:e.clientX,y:e.clientY}
      dirty=true
      if(!raf)raf=requestAnimationFrame(frame)
    }
    card.addEventListener('pointermove',move,{passive:true})
    card.addEventListener('pointerenter',move,{passive:true})
    card.addEventListener('pointerleave',move)
    return ()=>{
      cancelAnimationFrame(raf)
      card.removeEventListener('pointermove',move)
      card.removeEventListener('pointerenter',move)
      card.removeEventListener('pointerleave',move)
    }
  },[radius])
  return <span className="specular-rim" ref={ref} aria-hidden="true"/>
}
