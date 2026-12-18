import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { profile, projects, strengths } from './content'
import ColorBends from './ColorBends'
import SpecularFrame from './SpecularFrame'
import {SoundProvider, Volume, FilmPlayer, useBackgroundPlayback} from './Sound'
import {usePortfolioMotion} from './motion'
import './style.css'

const media = file => window.portfolioMedia?.[file] ?? './media/' + file
const number = n => String(n).padStart(2, '0')
const nav = [['home','首页'], ['about','关于我'], ['works','精选作品'], ['skills','个人优势']]
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Arrow({ angle = -45, size = 21 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" style={{transform: 'rotate('+angle+'deg)'}}>
    <path d="M3 12h18m-8-8 8 8-8 8"/>
  </svg>
}

function Logo() {
  return <a className="logo" href="#home" aria-label="返回首页">
    <img src="./mark.svg" alt="" />{profile.name}
  </a>
}

function Header() {
  const [active, setActive] = useState('home')
  const [open, setOpen] = useState(false)
  const header = useRef(null)
  useEffect(() => {
    document.title = profile.name + ' | 个人设计作品集'
    const sections = document.querySelectorAll('main section[id]')
    const home=sections[0]
    let frame=0, height=0, current='', bounds=[]
    const set=(el,key,val)=>{
      const value=val.toFixed(3)
      if(el.style.getPropertyValue(key)!==value)el.style.setProperty(key,value)
    }
    const update=()=>{
      frame=0
      const y=window.scrollY
      const remaining=height-y
      const range=Math.min(innerHeight*.30,290)
      const t=Math.min(1,Math.max(0,1-(remaining-145)/range))
      const bottom=Math.max(36,innerHeight*.061)
      const at=y+innerHeight*.42
      let id='home'
      for (const section of bounds){
        if(section.top>at)break
        id=section.id
      }
      set(header.current,'--progress',t*t*(3-2*t))
      set(home,'--watch-opacity',Math.min(1,Math.max(0,(remaining-bottom-180)/44)))
      set(home,'--controls-opacity',Math.min(1,Math.max(0,(remaining-bottom-86)/44)))
      if(current!==id){ current=id; setActive(id) }
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)}
    const measure=()=>{
      height=home.offsetHeight
      bounds=Array.from(sections,el=>({id:el.id,top:el.getBoundingClientRect().top+scrollY}))
      schedule()
    }
    const sizes=new ResizeObserver(measure)
    sections.forEach(el=>sizes.observe(el))
    const escape = e => { if (e.key === 'Escape') setOpen(false) }
    measure()
    window.addEventListener('scroll', schedule, {passive:true})
    window.addEventListener('resize', measure)
    window.addEventListener('keydown', escape)
    return () => {
      sizes.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      window.removeEventListener('keydown', escape)
    }
  }, [])
  return <header ref={header} className={open?'expanded':''}>
    <div className="wrap bar" onClick={e=>{ if(e.target.closest('a')) setOpen(false) }}>
      <Logo/>
      <nav id="menu" aria-label="主导航" className={open?'open':''}>
        {nav.map(([id,text]) => <a key={id} href={'#'+id} aria-current={active===id?'location':undefined}>{text}</a>)}
      </nav>
      <div className="nav-actions"><Volume compact/><a className="contact-btn" href="#contact">联系我 <Arrow size={18}/></a></div>
      <button className="hamburger" aria-controls="menu" aria-expanded={open} aria-label={open?'关闭菜单':'打开菜单'} onClick={()=>setOpen(!open)}><i/><i/></button>
    </div>
  </header>
}

function PlayIcon({playing=false}){
  return <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={playing?'M3.5 2h3v12h-3zm6 0h3v12h-3z':'M4 1.5v13L14 8z'}/></svg>
}

function clockTime(seconds){
  return number(Math.floor(seconds/60))+':'+number(Math.floor(seconds%60))
}

function Hero({open,blocked}){
  const film=projects[0]
  const [paused,setPaused] = useState(false)
  const [visible,setVisible] = useState(true)
  const [source]=useState(()=>media(matchMedia('(max-width: 760px)').matches || navigator.connection?.saveData ? film.mobile : film.background))
  const hero=useRef(null)
  const {video,held,setHeld,muted}=useBackgroundPlayback({paused,visible,blocked,setPaused,source,fallback:media(film.mobile)})
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting && entry.intersectionRatio>0),{threshold:[0,.001]})
    observer.observe(hero.current)
    return ()=>observer.disconnect()
  },[])
  return <section id="home" ref={hero} className="hero">
    <div className="backdrop" aria-hidden="true">
      <video ref={video} poster={media(film.hero)} autoPlay preload="auto" playsInline loop
        onPlaying={()=>setHeld(false)}/>
      {held && visible && !blocked && !paused && <img className="hero-loop" alt="" src={media('hero-loop.webp')}/>}
    </div>
    <div className="opening" aria-hidden="true">
      <div className="shutter upper"/><div className="shutter lower"/>
      <div className="opening-mark"><img src="./mark.svg" alt=""/></div>
      <div className="opening-rule"/>
    </div>
    <div className="wrap hero-inner">
      <div className="hero-copy">
        <div className="eyebrow"><span/>PORTFOLIO <b>/</b> {profile.year}</div>
        <h1 aria-label="Visual Designer">
          <span className="title-window"><span className="hero-word">Visual</span></span>
          <span className="title-window"><span className="hero-word">Designer<span className="period">.</span></span></span>
        </h1>
        <div className="roles">{profile.roles.map(role=><span key={role}>{role}</span>)}</div>
      </div>
      <button className="hero-watch" aria-label="观看《星噬》先导片" aria-haspopup="dialog" onClick={open}>
        <span className="film-name">《星噬》</span>
        <span className="watch-action"><PlayIcon/>观看先导片</span>
      </button>
      <div className="footbar">
        <a className="scroll" aria-label="向下浏览个人经历" href="#about"><span className="circle"><Arrow angle={90} size={19}/></span>SCROLL DOWN</a>
        <FilmControls {...{video,film,visible,paused,setPaused,held,setHeld,muted}}/>
      </div>
    </div>
  </section>
}

function FilmControls({video,film,visible,paused,setPaused,held,setHeld,muted}){
  const [time,setTime]=useState(0)
  useEffect(()=>{
    if(!visible)return
    const clip=video.current
    const sync=()=>setTime(clip.currentTime)
    sync()
    clip.addEventListener('timeupdate',sync)
    return ()=>clip.removeEventListener('timeupdate',sync)
  },[video,visible])
  return (
    <div className="film-controls" role="group" aria-label="首屏视频控制">
      <button className={held?'start-play':'toggle-play'} aria-label={held && !muted?'有声播放':paused||held?'播放背景视频':'暂停背景视频'}
        onClick={()=>{if(held)setHeld(false);else setPaused(!paused)}}>
        <PlayIcon playing={!paused&&!held}/>{held && (muted?'点击播放':'有声播放')}
      </button>
      {!held && <time>{clockTime(time)}</time>}
      <input type="range" className="slider timeline" min="0" max={film.seconds} step=".1" aria-label="背景视频进度" aria-valuetext={clockTime(time)}
        value={time} style={{'--fill':time/film.seconds*100+'%'}}
        onChange={e=>{video.current.currentTime=e.target.valueAsNumber;setTime(e.target.valueAsNumber)}}/>
      <time>{film.duration}</time>
      <Volume/>
    </div>
  )
}

function Heading({title, label}){
  const words=label.split(' ')
  return <div className="heading">
    <div className="eyebrow"><span/>{title}</div>
    <h2 aria-label={label}>{words.map((word,i)=><React.Fragment key={word}>
      {i>0?' ':null}<span className="title-window"><span className="section-word">{word}{i===words.length-1&&<span className="period">.</span>}</span></span>
    </React.Fragment>)}</h2>
  </div>
}

function About(){
  const portrait=useRef(null)
  useEffect(()=>{
    const el=portrait.current
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting || !entry.intersectionRatio)return
      el.src=media('portrait.webp')
      observer.disconnect()
    },{threshold:[0,.001]})
    observer.observe(el.closest('section'))
    return ()=>observer.disconnect()
  },[])
  const stats = [
    [number(projects.length), '精选项目'],
    [number(profile.dramaHits), '千万热度短剧'],
    [profile.peakHeat, '红果单剧最高热度', '万']
  ]
  return <section id="about" className="block">
    <div className="wrap about-grid">
      <Heading title="关于我" label="About Me"/>
      <figure><img ref={portrait} alt="黑白侧影" decoding="async"/></figure>
      <div className="bio">
        <p className="intro">{profile.intro}</p>
        <a className="email" href={'mailto:'+profile.email}>{profile.email} <Arrow size={18}/></a>
        <div className="experience">
          <h3>个人经历</h3>
          {profile.experience.map(item=><div key={item.time}><time>{item.time}</time><strong>{item.org}</strong><span>{item.role}</span></div>)}
        </div>
        <div className="stats">
          {stats.map(([value,label,unit])=><div key={label}><b>{value}{unit && <small>{unit}</small>}</b><span>{label}</span></div>)}
        </div>
      </div>
    </div>
  </section>
}

function PortfolioLink(){
  return <a className="email portfolio-link" href={profile.portfolio} target="_blank" rel="noopener noreferrer">飞书作品集 <Arrow size={18}/></a>
}

function ProjectInfo({project}){
  return <span>{project.type}{project.heat ? '　/　红果热度 '+project.heat+' 万' : '　/　AI 影像制作'}</span>
}

function ProjectDialog({index, setIndex, close}){
  const dialog = useRef(null)
  const project = projects[index]
  function step(n){ dialog.current.scrollTop=0; setIndex(i=>(i+n+projects.length)%projects.length) }
  useEffect(()=>{
    const el = dialog.current
    el.showModal()
    document.body.style.overflow='hidden'
    return ()=>{ el.close(); document.body.style.overflow='' }
  },[])
  return <dialog className={project.video?'cinema '+(project.format||'wide'):''} ref={dialog} onCancel={close} aria-labelledby="detail-title"
    onClick={e=>{ if(e.target===dialog.current) close() }}
    onKeyDown={e=>{ if(e.target.tagName==='VIDEO')return; if(e.key==='ArrowRight')step(1); if(e.key==='ArrowLeft')step(-1) }}>
    <article>
      <button className="circle close" aria-label="关闭详情" onClick={close}>×</button>
      {project.video ? <FilmPlayer key={project.video} project={project} media={media}/> : <img src={media(project.image)} alt={project.alt}/>}
      <div className="detail">
        <div><small>{project.video ? project.type+'　/　'+project.duration : <>{project.date}　/　<ProjectInfo project={project}/></>}</small>
        <h3 id="detail-title">{project.title}</h3></div>
        <div className="controls">
          <button className="circle" aria-label="上一个项目" onClick={()=>step(-1)}><Arrow angle={180}/></button>
          <button className="circle" aria-label="下一个项目" onClick={()=>step(1)}><Arrow angle={0}/></button>
        </div>
        <p>{project.description}</p>
        {!project.video&&<div className="detail-links"><small>AI 概念封面</small><PortfolioLink/></div>}
      </div>
    </article>
  </dialog>
}

function FeaturedFilm({film,position,open,blocked}){
  const clip = useRef(null)
  const [hover,setHover] = useState(false)
  const [ready,setReady] = useState(false)
  useEffect(()=>{
    const el=clip.current
    if(!hover || blocked || reducedMotion()) {
      el.pause()
      setReady(false)
      return
    }
    el.currentTime=0
    el.play().catch(()=>setReady(false))
    return ()=>el.pause()
  },[hover,blocked])
  return <article className={`feature ${film.format||"wide"}`} onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(true)}} onPointerLeave={()=>setHover(false)}>
    <SpecularFrame/>
    <button className="screen" onClick={open} aria-label={'播放《'+film.title+'》'} aria-haspopup="dialog">
      <img decoding="async" loading="lazy" src={media(film.image)} alt={film.alt}/>
      <video muted playsInline preload="none" aria-hidden="true" ref={clip} loop src={media(film.preview)}
        className={ready&&hover&&!blocked?'previewing':''}
        onPlaying={()=>setReady(true)}/>
      <span className="film-name" aria-hidden="true">《{film.title}》</span>
      <span className="feature-play"><PlayIcon/></span>
      <span className="duration">{film.duration}</span>
    </button>
    <div className="film-intro">
      <div className="eyebrow"><span/>{number(position)}　/　{film.type}</div>
      <h3>{film.title}<span className="period">.</span></h3>
      <p>{film.description}</p>
      <button className="watch-link" onClick={open} aria-haspopup="dialog">{film.action || "观看短片"} <Arrow size={18}/></button>
    </div>
  </article>
}

function Works({index,setIndex}){
  return <section className="block" id="works">
    <div className="wrap">
      <div className="works-heading">
        <Heading title="精选作品" label="Selected Works"/>
        <PortfolioLink/>
      </div>
      <div className="work-grid">
        {projects.map((project,i)=>project.video?
          <FeaturedFilm key={project.video} film={project} position={i+1} open={()=>setIndex(i)} blocked={index!==null}/> :
          <button key={project.title} className="project" onClick={()=>setIndex(i)} aria-haspopup="dialog">
            <div className="cover"><SpecularFrame/><img decoding="async" loading="lazy" src={media(project.image)} alt={project.alt}/><small>AI 概念封面</small></div>
            <div className="caption"><div><h3>{project.title.split(/(?<=，)/).map(part=><span key={part}>{part}</span>)}</h3><ProjectInfo project={project}/></div><span className="circle"><Arrow/></span></div>
          </button>
        )}
      </div>
    </div>
    {index!==null&&<ProjectDialog index={index} setIndex={setIndex} close={()=>setIndex(null)}/>}
  </section>
}

function Study({id}){
  return <svg viewBox="0 0 160 140" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth=".95">
    {Array.from({length:18},(_,i)=>id===0
      ? <ellipse key={i} cx="80" cy="70" rx="60" ry="25" transform={'rotate('+i*10+' 80 70)'}/>
      : id===1 ? <rect key={i} x="40" y="30" width="80" height="80" rx="12" transform={'translate(80 70) rotate('+i*6+') scale('+(1.15-i*.046)+') translate(-80 -70)'}/>
      : <path key={i} transform={'translate(0 '+(i*3.55)+')'} d="M16 40 80 10 144 40 80 70Z"/>)}
  </svg>
}

function Skills(){
  return <section id="skills" className="block"><div className="wrap">
    <Heading label="Expertise" title="个人优势"/>
    <div className="cards">{strengths.map((item,i)=><div key={item.en} className="card">
      <SpecularFrame/>
      <div className="meta"><span>/ {number(i+1)}</span>{item.en}</div>
      <div className="study"><Study id={i}/></div><h3>{item.name}</h3><p>{item.text}</p>
    </div>)}</div>
  </div></section>
}

function Mountain(){
  const film=useRef(null)
  useEffect(()=>{
    const clip=film.current
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    let inView=false
    const update=()=>{
      if (!inView || reduced.matches || document.hidden) clip.pause()
      else clip.play().catch(()=>{})
    }
    const preload=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return
      clip.poster=media('contact.webp')
      preload.disconnect()
    },{rootMargin:'400px'})
    preload.observe(clip)
    const observer=new IntersectionObserver(([entry])=>{
      inView=entry.isIntersecting && entry.intersectionRatio>0
      clip.parentElement.classList.toggle('in-view',inView)
      update()
    },{threshold:[0,.001]})
    observer.observe(clip)
    reduced.addEventListener('change',update)
    document.addEventListener('visibilitychange',update)
    return ()=>{
      observer.disconnect()
      preload.disconnect()
      reduced.removeEventListener('change',update)
      document.removeEventListener('visibilitychange',update)
      clip.pause()
    }
  },[])
  return <div className="mountain" aria-hidden="true">
    <video ref={film} src={media('contact.mp4')} preload="none" muted loop playsInline/>
    <div className="valley-fog"/>
    <div className="beam-light"/>
  </div>
}

function Contact(){
  const [status,setStatus] = useState('')
  const timeout=useRef()
  useEffect(()=>()=>clearTimeout(timeout.current),[])
  async function copy(){
    try { await navigator.clipboard.writeText(profile.email); setStatus('邮箱已复制') }
    catch { setStatus('请手动复制邮箱') }
    clearTimeout(timeout.current)
    timeout.current=setTimeout(()=>setStatus(''),2400)
  }
  return <section id="contact">
    <Mountain/>
    <div className="wrap end">
      <div className="invite">
        <span className="eyebrow"><span/>联系我</span>
        <h2 aria-label="Let’s talk"><span className="title-window"><span className="section-word">Let’s</span></span> <span className="title-window"><span className="section-word">talk<span className="period">.</span></span></span></h2>
        <div className="address">
          <a className="email" href={'mailto:'+profile.email}>{profile.email} <Arrow size={26}/></a>
          <button className="circle" aria-label="复制邮箱" onClick={copy}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4Q15 2 13 2H4Q2 2 2 4V13Q2 15 4 15H5"/></svg>
          </button>
          <div role="status">{status}</div>
        </div>
      </div>
      <footer><Logo/><small>© {profile.year} {profile.name}</small><a className="scroll" href="#home">返回顶部 <span className="circle"><Arrow angle={-90} size={19}/></span></a></footer>
    </div>
  </section>
}

const bands = ['#ff5c7a','#8a5cff','#00ffd1']
function App(){
  usePortfolioMotion()
  const [index,setIndex] = useState(null)
  return <>
    <Header/>
    <main>
      <Hero open={()=>setIndex(0)} blocked={index!==null}/>
      <div className="showcase">
        <div className="ambient" aria-hidden="true">
          <ColorBends paused={index!==null} colors={bands} rotation={90} speed={.15} scale={1.1}
            noise={.09} intensity={1.25} mouseInfluence={.8} parallax={.5}/>
        </div>
        <About/>
        <Works index={index} setIndex={setIndex}/>
        <Skills/>
      </div>
      <Contact/>
    </main>
  </>
}

createRoot(document.getElementById('root')).render(<SoundProvider><App/></SoundProvider>)

