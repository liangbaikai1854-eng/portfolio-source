import { spawnSync } from 'node:child_process'
import { mkdirSync, existsSync, readFileSync, statSync } from 'node:fs'
import { basename, resolve, join } from 'node:path'

// Regenerate from a full MP4 kept OUTSIDE the public directory, never during CI.
const input=process.argv[2]
if(!input)throw new Error('Usage: node scripts/segment.mjs <film.mp4> [name]')
const name=process.argv[3] || basename(input,'.mp4')
if(!/^[a-zA-Z0-9_-]+$/.test(name))throw new Error('Use an alphanumeric media name')
const output=resolve('public/media/hls',name)
if(existsSync(output))throw new Error('Choose a fresh stream name to avoid overwriting existing segments')
mkdirSync(output,{recursive:true})
const result=spawnSync(process.env.FFMPEG || 'ffmpeg',[
  '-hide_banner','-loglevel','error','-nostdin','-i',resolve(input),
  '-map','0:v:0','-map','0:a:0','-c','copy','-map_metadata','-1',
  '-f','hls','-hls_time','6','-hls_playlist_type','vod','-hls_list_size','0',
  '-hls_segment_type','fmp4','-hls_fmp4_init_filename','init.mp4',
  '-hls_flags','independent_segments','-hls_segment_filename','part-%04d.m4s','index.m3u8'
],{cwd:output,stdio:'inherit'})
if(result.error)throw result.error
if(result.status!==0)throw new Error('FFmpeg failed')
const parts=readFileSync(join(output,'index.m3u8'),'utf8').split(/\r?\n/).filter(s=>s.endsWith('.m4s'))
const largest=Math.max(...parts.map(s=>statSync(join(output,s)).size))
if(!parts.length||largest>25*1024*1024)throw new Error('Check segment duration and keyframes')
console.log(name,parts.length,'segments; largest',largest,'bytes')
