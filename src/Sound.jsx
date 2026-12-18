import {useVideoSource} from './useVideoSource'
import {createContext, useCallback, useContext, useLayoutEffect, useRef, useState} from 'react'

const AudioSettings = createContext(null)
const preference = 'zfk-playback-v1'

function readVolume() {
  try {
    const saved=JSON.parse(localStorage.getItem(preference))
    if (saved && saved.volume>0 && saved.volume<=1 && typeof saved.muted==='boolean') return saved
  } catch { /* Private browsing may disallow storage. */ }
  return {volume:.45, muted:false}
}

export const useSound=()=>useContext(AudioSettings)

export function SoundProvider({children}){
  const [choice,setChoice]=useState(readVolume)
  const [held,setHeld]=useState(false)
  // A browser-imposed mute applies only to the background and is never saved.
  const [locked,setLocked]=useState(false)
  const background=useRef(null)
  const select=useCallback((volume,muted=volume===0)=>{
    const value={volume:volume || choice.volume, muted}
    setChoice(value)
    setLocked(false)
    setHeld(false)
    try {localStorage.setItem(preference,JSON.stringify(value))} catch { /* Keep the in-memory choice. */ }
  },[choice.volume])

  return <AudioSettings.Provider value={{background,...choice,select,held,setHeld,locked,setLocked}}>
    {children}
  </AudioSettings.Provider>
}

export function Volume({compact=false}){
  const {volume,muted,locked,select}=useSound()
  const level=muted?0:volume
  const silent=muted || locked
  const label=silent?'开启原声':'静音'
  return <div className={compact?'sound nav-sound':'sound'}>
    <button aria-label={compact?'背景音乐'+label:label} title={label} onClick={()=>select(volume,!silent)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9h4l5-4v14l-5-4H3z"/>
        {!silent ? <><path d="M15.5 8.5q3 3.5 0 7"/>{level>.5&&<path d="M18.5 5.5q6 6.5 0 13"/>}</>:<path d="m16 9 6 6m0-6-6 6"/>}
      </svg>
    </button>
    {!compact&&<input className="slider" aria-label="背景音量" type="range" min="0" max="100" value={Math.round(level*100)}
      style={{'--fill':level*100+'%'}} onChange={e=>select(e.target.valueAsNumber/100)}/>}
  </div>
}

export function useBackgroundPlayback({paused,visible,blocked,setPaused,source,fallback}){
  const {background,volume,muted,held,setHeld,locked,setLocked}=useSound()
  const silent=muted || locked
  useVideoSource(background,source,fallback)
  const playing=!paused && !blocked && (visible || !silent)
  useLayoutEffect(()=>{
    const clip=background.current
    clip.volume=volume
    clip.muted=silent
  },[background,volume,silent])

  useLayoutEffect(()=>{
    const clip=background.current
    let active=true
    clip.autoplay=playing
    if(!playing){clip.pause();return}
    if(held)return
    const start=async()=>{
      try {
        await clip.play()
        if(active && !silent && clip.muted)setLocked(true)
      } catch(e) {
        if(!active || e.name==='AbortError')return
        if(e.name!=='NotAllowedError'){setPaused(true);return}
        // Retry the very same clip without audio. No seek or reload when unmuting.
        if(!silent){
          clip.muted=true
          setLocked(true)
        }else {
          // If even muted playback is unavailable, the next gesture should
          // start playback with the user's actual saved audio settings.
          setHeld(true)
          setLocked(false)
        }
      }
    }
    const resume=()=>{if(!document.hidden && clip.paused)start()}
    start()
    window.addEventListener('pageshow',resume)
    document.addEventListener('visibilitychange',resume)
    return ()=>{
      active=false
      window.removeEventListener('pageshow',resume)
      document.removeEventListener('visibilitychange',resume)
    }
  },[background,playing,silent,setLocked,setPaused,held,setHeld])

  useLayoutEffect(()=>{
    if((!held && !locked) || blocked || paused)return
    const unlock=e=>{
      if(e.target.closest?.('.sound,.start-play,.toggle-play,dialog,[aria-haspopup="dialog"]') || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key==='Escape')return
      // Invoke play directly in the trusted gesture, including mobile Safari.
      const clip=background.current
      clip.muted=muted
      if(clip.paused && (visible || !muted))clip.play().catch(()=>{})
      setLocked(false)
      setHeld(false)
    }
    window.addEventListener('click',unlock,true)
    window.addEventListener('keydown',unlock,true)
    return ()=>{
      window.removeEventListener('click',unlock,true)
      window.removeEventListener('keydown',unlock,true)
    }
  },[background,blocked,paused,visible,held,locked,muted,setHeld,setLocked])
  return {video:background,held,setHeld,muted}
}

export function FilmPlayer({project,media}){
  const ref=useRef(null)
  const {error,retry}=useVideoSource(ref,media(project.video))
  const {volume,muted,select,setHeld,setLocked}=useSound()
  useLayoutEffect(()=>{
    const clip=ref.current
    clip.volume=volume
    clip.muted=muted
    const update=()=>{
      const off=clip.muted || clip.volume===0
      if(off!==muted || (clip.volume>0 && clip.volume!==volume))select(clip.volume,off)
    }
    clip.addEventListener('volumechange',update)
    return ()=>clip.removeEventListener('volumechange',update)
  },[volume,muted,select])
  useLayoutEffect(()=>{
    const clip=ref.current
    setHeld(false)
    setLocked(false)
    clip.play().catch(()=>{}) // The native Play control remains available.
    return ()=>clip.pause()
  },[setHeld,setLocked])
  return <>
    <video ref={ref} controls playsInline hidden={!!error} poster={media(project.image)} aria-label={project.title}/>
    {error && <div className="film-error" role="alert">{error}<button onClick={retry}>重新加载</button></div>}
  </>
}
