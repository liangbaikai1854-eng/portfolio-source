import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {readdirSync, statSync, readFileSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'

function checkFiles(root) {
  const files=readdirSync(root,{recursive:true,withFileTypes:true}).filter(f=>f.isFile())
  let largest=0
  for(const file of files){
    const path=join(file.parentPath || file.path, file.name)
    const {size}=statSync(path)
    if(size>25*1024*1024)throw new Error(path+' 超出部署平台单文件 25 MiB 上限')
    largest=Math.max(largest,size)
    if(!path.endsWith('.m3u8'))continue
    const playlist=readFileSync(path,'utf8')
    if(!playlist.includes('#EXT-X-ENDLIST') || !playlist.includes('#EXTINF:'))throw new Error('播放列表不完整 '+path)
    for(const line of playlist.split(/\r?\n/)){
      const name=line.match(/^#EXT-X-MAP:URI="([^"]+)"/)?.[1] || (!line.startsWith('#') && line)
      if(name && !statSync(join(dirname(path),name)).size)throw new Error('空分片 '+name)
    }
  }
  console.log('Checked '+files.length+' files. Largest: '+largest+' bytes.')
}

export default defineConfig({
  plugins: [react(),{
    name:'check-deployment',
    apply:'build',
    configResolved({publicDir}){checkFiles(publicDir)},
    writeBundle({dir}){checkFiles(resolve(dir))}
  }],
  base:'./',
  build:{rollupOptions:{output:{manualChunks:{hls:['hls.js/light']}}}},
  server:{watch:{usePolling:true,interval:500}}
})
