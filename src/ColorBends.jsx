// React Bits ColorBends, specialized for this page's 3 bands, frequency/warp=1.
// A fullscreen triangle is sufficient here. No scene graph or depth buffer.
import {useEffect, useRef} from 'react'

const vertex=`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2(gl_VertexID==1 ? 2.0 : 0.0,gl_VertexID==2 ? 2.0 : 0.0);
  uv=p;
  gl_Position=vec4(p*2.0-1.0,0.0,1.0);
}`
const fragment=`#version 300 es
precision highp float;
in vec2 uv;
uniform float aspect,time,speed,scale,noise,intensity,mouseInfluence,parallax;
uniform vec2 pointer,rot;
uniform vec3 colors[3];
out vec4 color;
void main(){
  float t=time*speed;
  vec2 p=uv*2.0-1.0+pointer*parallax*0.1;
  vec2 rp=vec2(p.x*rot.x-p.y*rot.y,p.x*rot.y+p.y*rot.x);
  vec2 q=rp*vec2(aspect,1.0)/scale;
  q/=0.5+0.2*dot(q,q);
  q+=0.2*cos(t)-7.56;
  q+=(pointer-rp)*mouseInfluence*0.2;
  vec3 col=vec3(0.0);
  float cover=0.0;
  for(int i=0;i<3;i++){
    q-=0.01;
    vec2 r=sin(1.5*q.yx+2.0*cos(q));
    float m=length(r+sin(5.0*r.y-3.0*t+float(i))/4.0);
    float w=1.0-exp(-6.0*exp(-6.0*m));
    col+=colors[i]*w;
    cover=max(cover,w);
  }
  float n=fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453123);
  color=vec4(clamp(col*intensity+(n-0.5)*noise,0.0,1.0)*cover,cover);
}`

function init(canvas,colors,rotation,settings){
  const gl=canvas.getContext('webgl2',{antialias:false,depth:false,stencil:false,powerPreference:'low-power'})
  if(!gl)return null
  const program=gl.createProgram()
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const loc=name=>gl.getUniformLocation(program,name)
  for(const [key,value] of Object.entries(settings))gl.uniform1f(loc(key),value)
  gl.uniform2f(loc('rot'),Math.cos(rotation*Math.PI/180),Math.sin(rotation*Math.PI/180))
  gl.uniform3fv(loc('colors[0]'),colors.flatMap(hex=>hex.slice(1).match(/../g).map(part=>parseInt(part,16)/255)))
  const time=loc('time'), pointer=loc('pointer'), aspect=loc('aspect')
  return {
    resize(w,h){
      const ratio=Math.min(1,1080/Math.max(w,h),Math.sqrt(640000/(w*h)))
      canvas.width=Math.max(1,Math.round(w*ratio))
      canvas.height=Math.max(1,Math.round(h*ratio))
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform1f(aspect,w/h)
    },
    render(t,x,y){
      gl.uniform1f(time,t)
      gl.uniform2f(pointer,x,y)
      gl.drawArrays(gl.TRIANGLES,0,3)
    },
    dispose(){ gl.deleteProgram(program) }
  }
}

export default function ColorBends({paused,colors,rotation,speed,scale,noise,intensity,mouseInfluence,parallax}){
  const host=useRef(null)
  const suspended=useRef(paused)
  const refresh=useRef(null)
  useEffect(()=>{
    suspended.current=paused
    refresh.current?.()
  },[paused])
  useEffect(()=>{
    const el=host.current
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    const canvas=document.createElement('canvas')
    let gfx,frame=0,last=0,elapsed=0,visible=false,dirty=true,failed=false
    let px=0,py=0,x=0,y=0,cx=0,cy=0,moved=false
    function move(e){px=e.clientX;py=e.clientY;moved=true}
    function render(now){
      frame=0
      if(!visible || suspended.current || document.hidden)return
      if(!gfx){
        gfx=init(canvas,colors,rotation,{speed,scale,noise,intensity,mouseInfluence,parallax})
        if(!gfx){
          failed=true
          el.classList.add('bends-fallback')
          update()
          return
        }
        el.appendChild(canvas)
      }
      if(!reduced.matches)frame=requestAnimationFrame(render)
      if(last && now-last<32 && !dirty)return
      if(dirty){
        gfx.resize(el.clientWidth||1,el.clientHeight||1)
        dirty=false
      }
      const dt=last?Math.min(.1,(now-last)/1000):0
      last=now
      elapsed+=dt
      if(moved){
        const box=el.getBoundingClientRect()
        x=(px-box.left)/box.width*2-1
        y=1-(py-box.top)/box.height*2
        moved=false
      }
      const k=1-Math.exp(-8*dt)
      cx+=(x-cx)*k
      cy+=(y-cy)*k
      gfx.render(elapsed,cx,cy)
    }
    function update(){
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove',move)
      last=0
      const active=visible && !suspended.current && !document.hidden
      el.classList.toggle('running',active)
      if(!active || failed)return
      if(!reduced.matches)window.addEventListener('pointermove',move,{passive:true})
      frame=requestAnimationFrame(render)
    }
    refresh.current=update
    const viewport=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting && entry.intersectionRatio>0
      update()
    },{threshold:[0,.001]})
    viewport.observe(el)
    const resize=new ResizeObserver(()=>{dirty=true;update()})
    resize.observe(el)
    reduced.addEventListener('change',update)
    document.addEventListener('visibilitychange',update)
    return ()=>{
      refresh.current=null
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove',move)
      reduced.removeEventListener('change',update)
      document.removeEventListener('visibilitychange',update)
      viewport.disconnect()
      resize.disconnect()
      gfx?.dispose()
      canvas.remove()
    }
  },[colors,rotation,speed,scale,noise,intensity,mouseInfluence,parallax])
  return <div ref={host} className="color-bends-container" aria-hidden="true"/>
}
