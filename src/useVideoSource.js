import {useLayoutEffect, useState} from 'react'
import Hls from 'hls.js/light'

// Bind before Sound.jsx calls play(), so the original user gesture remains valid.
export function useVideoSource(ref, source, fallback) {
  const [error,setError]=useState('')
  const [attempt,retry]=useState(0)
  useLayoutEffect(()=>{
    const video=ref.current
    let hls, recovered=false, disposed=false, backup=false
    const fail=()=>{
      if(disposed)return
      hls?.destroy()
      hls=null
      if(fallback && !backup && fallback!==source){
        backup=true
        const resume=!video.paused || video.autoplay
        video.src=fallback
        if(resume)video.play().catch(()=>{})
      }else setError('视频加载失败，请检查网络后重试。')
    }
    const nativeError=()=>{ if(!hls)fail() }
    video.addEventListener('error',nativeError)
    if(!source.endsWith('.m3u8') || video.canPlayType('application/vnd.apple.mpegurl')){
      video.src=source
    }else if(Hls.isSupported()){
      hls=new Hls({
        enableWorker:true,
        maxBufferLength:12, maxMaxBufferLength:20, backBufferLength:15,
        startFragPrefetch:true
      })
      hls.on(Hls.Events.ERROR,(_,event)=>{
        if(!event.fatal || disposed)return
        if(!recovered && event.type===Hls.ErrorTypes.MEDIA_ERROR){
          recovered=true
          hls.recoverMediaError()
        }else fail()
      })
      hls.loadSource(source)
      hls.attachMedia(video)
    }else if(fallback){
      backup=true
      video.src=fallback
    }else setError('当前浏览器不支持分片播放，请使用新版浏览器。')
    if(attempt)video.play().catch(()=>{})
    return ()=>{
      disposed=true
      video.removeEventListener('error',nativeError)
      hls?.destroy()
      video.removeAttribute('src')
      video.load()
    }
  },[ref,source,fallback,attempt])
  return {error,retry:()=>{setError('');retry(n=>n+1)}}
}
