import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ignoreMobileResize:true})

const closed = 'inset(0% 0% 100% 0%)'
const ease = 'power3.out'
const clear = 'transform,transformOrigin,clipPath,willChange'

function opening(){
  const curtain=document.querySelector('.opening')
  if(scrollY>20 || (location.hash && location.hash!=='#home'))return ()=>{}
  const tl=gsap.timeline({defaults:{ease},onComplete:()=>{
    gsap.set(curtain,{display:'none'})
    removeListeners()
  }})
  function finish(){ if(tl.progress()<1)tl.progress(1) }
  function onScroll(){if(scrollY>40)finish()}
  function removeListeners(){
    window.removeEventListener('scroll',onScroll)
    document.removeEventListener('focusin',finish)
  }
  window.addEventListener('scroll',onScroll,{passive:true})
  document.addEventListener('focusin',finish)
  // The two shutters meet at the orange line. There is no loading delay or scroll lock.
  tl.set(curtain,{display:'block'},0)
    .from('.opening-mark img',{yPercent:110,scaleY:.35,transformOrigin:'50% 100%',duration:.68},0)
    .fromTo('.opening-rule',{scaleX:0},{scaleX:1,duration:.88,ease:'power3.inOut'},.06)
    .to('.opening-mark img',{yPercent:-115,scaleY:.55,duration:.45,ease:'power3.in'},.5)
    .to('.opening-rule',{scaleY:0,duration:.24},.89)
    .to('.shutter.upper',{yPercent:-101,duration:1.34,ease:'power3.inOut'},.64)
    .to('.shutter.lower',{yPercent:101,duration:1.34,ease:'power3.inOut'},.64)
    .from('.backdrop',{scale:1.23,transformOrigin:'65% 50%',duration:2.36,clearProps:clear},.71)
    .from('.hero-copy .eyebrow',{x:-52,clipPath:'inset(0% 100% 0% 0%)',duration:1.18,clearProps:clear},1.05)
    .from('.hero-word',{yPercent:137,xPercent:-6,skewY:6,scaleY:.38,scaleX:1.17,
      transformOrigin:'left bottom',stagger:.24,duration:1.7,clearProps:clear},1.16)
    .from('.hero-word .period',{scale:0,yPercent:45,rotation:-75,duration:.9,clearProps:clear},1.86)
    .from('.roles span',{yPercent:125,skewY:7,stagger:.12,duration:1.2,clearProps:clear},1.87)
    .from('header .bar',{yPercent:-124,duration:1.35,clearProps:clear},1.36)
    .from('.hero-watch, .footbar .scroll, .film-controls',{clipPath:'inset(100% 0% 0% 0%)',
      y:34,duration:1.22,stagger:.09,clearProps:clear},1.72)
  return removeListeners
}

function titleSequence(el) {
  const words=el.querySelectorAll('.section-word')
  return gsap.timeline({paused:true,defaults:{ease,clearProps:clear}})
    .from(words,{xPercent:-12,yPercent:146,scaleX:1.28,scaleY:.48,skewY:7,
      transformOrigin:'left bottom',duration:1.46,stagger:.16},0)
    .from(el.querySelector('.eyebrow'),{x:-44,clipPath:'inset(0% 100% 0% 0%)',duration:1.12},.18)
    .from(el.querySelector('.period'),{scale:0,rotation:-70,duration:.78},.69)
}

function enter(target,animation,start='top 87%',lead){
  // Let a simultaneous title take the lead on large screens and anchor jumps.
  const play=()=>{
    if(lead && !lead.progress())lead.play()
    if(lead)animation.shiftChildren(Math.max(0,.65-lead.time()))
    animation.play(0)
  }
  ScrollTrigger.create({trigger:target,start,once:true,onEnter:play,
    onLeave:()=>{if(animation.progress()<1)animation.progress(1)}})
}

function filmEntrance(card,offset) {
  const media=card.querySelector('.screen, .cover')
  const title=card.querySelector('.film-intro, .caption')
  return gsap.timeline({paused:true,defaults:{ease,clearProps:clear}})
    .from(card,{y:94,scale:.947,transformOrigin:'50% 100%',clipPath:closed,duration:1.36},offset)
    .from(media,{clipPath:'inset(0% 100% 0% 0%)',ease:'power2.inOut',duration:1.26},offset+.04)
    .from(title,{y:45,clipPath:closed,duration:1.14},offset+.34)
}

export function usePortfolioMotion(){
  useLayoutEffect(()=>{
    // The browser may look up a fragment before React has mounted its section.
    const target=document.getElementById(location.hash.slice(1))
    const jump=target && requestAnimationFrame(()=>{
      if (location.hash==='#'+target.id) {
        target.scrollIntoView({behavior:'instant'})
        ScrollTrigger.update()
      }
    })
    const mm=gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)',ctx=>{
      const cleanup=opening()
      // Let the hero paint first. Scroll or fragment navigation takes priority over idling.
      let ticket,ready=false
      const idle=typeof window.requestIdleCallback==='function'
      ctx.add('prepare',()=>{
        if(ready)return
        ready=true
        cancel()
        setupSections()
      })
      function cancel(){
        window.removeEventListener('scroll',ctx.prepare)
        if(ticket!=null){
          if(idle)cancelIdleCallback(ticket)
          else clearTimeout(ticket)
        }
      }
      if(target || scrollY>0)ctx.prepare()
      else {
        window.addEventListener('scroll',ctx.prepare,{once:true,passive:true})
        ticket=idle?requestIdleCallback(ctx.prepare,{timeout:650}):setTimeout(ctx.prepare,160)
      }
      return ()=>{cancel();cleanup()}
    })
    return ()=>{
      if(jump)cancelAnimationFrame(jump)
      mm.revert()
    }
  },[])
}

function setupSections(){
  const q=gsap.utils.selector(document.body)
  const makeTitle=selector=>{
    const el=document.querySelector(selector)
    const timeline=titleSequence(el)
    enter(el,timeline,'top 89%')
    return timeline
  }
  const about=makeTitle('#about .heading')
  const reveal=gsap.timeline({paused:true,defaults:{ease,clearProps:clear}})
    .from('.about-grid figure',{clipPath:'inset(0% 0% 100% 0%)',duration:1.65})
  enter('.about-grid figure',reveal,'top 84%',about)
  gsap.fromTo('.about-grid figure img',{scale:1.15,yPercent:-6},{
    scale:1.15,yPercent:6,ease:'none',scrollTrigger:{trigger:'.about-grid figure',start:'top bottom',end:'bottom top',scrub:.72}
  })
  const bio=gsap.timeline({paused:true,defaults:{ease,clearProps:clear}})
    .from('.bio .intro, .bio .email',{y:40,clipPath:closed,duration:1.05,stagger:.13})
    .from('.experience h3, .experience div',{x:70,clipPath:'inset(0% 100% 0% 0%)',stagger:.12,duration:1.1},.22)
    .from('.stats > div',{y:42,clipPath:closed,scaleY:.72,transformOrigin:'bottom',duration:1,stagger:.13},.55)
  enter('.bio',bio,'top 91%',about)

  const works=makeTitle('#works .heading')
  works.from('.works-heading .portfolio-link',{y:24,clipPath:closed,duration:.95,ease,clearProps:clear},.55)
  const cards=q('.work-grid > *')
  const tops=cards.map(card=>card.offsetTop)
  cards.forEach((card,i)=>{
    const pair=i>0 && tops[i]===tops[i-1]
    enter(card,filmEntrance(card,pair ? .23 : 0),'top 93%',works)
  })

  const skills=makeTitle('#skills .heading')
  q('.cards .card').forEach((card,i)=>{
    const offset=innerWidth<=800 ? 0 : i*.23
    const timeline=gsap.timeline({paused:true,defaults:{ease,clearProps:clear}})
      .from(card,{y:110,scaleY:.72,transformOrigin:'bottom',clipPath:closed,duration:1.36},offset)
      .from(card.querySelector('.study'),{rotation:-58,scale:.54,duration:1.6},offset+.08)
      .from(card.querySelectorAll('h3,p'),{y:34,clipPath:closed,stagger:.13,duration:1.15},offset+.32)
    enter(card,timeline,'top 92%',skills)
  })

  const end=makeTitle('.invite')
  end.from('.address',{y:40,clipPath:closed,duration:1.15,clearProps:clear,ease},.56)
    .from('footer',{clipPath:'inset(0% 100% 0% 0%)',duration:1.56,clearProps:clear,ease},.69)
  gsap.fromTo('.mountain',{scale:1.115},{scale:1,ease:'none',
    scrollTrigger:{trigger:'#contact',start:'top bottom',end:'top top',scrub:.8}})
}
