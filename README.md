# 周奉凯个人作品集 · React + Vite · HLS 分片版

## 从 Git 仓库部署

1. 在仓库的网站根目录使用本包内的文件，保留仓库的 .git 目录。确认 package.json、index.html、public 和 src 在同一级。
2. 将旧版 public/media 整个目录替换为新版。不要只合并同名文件，否则旧的超限 MP4 会留在构建结果中。保留本地离线版作为独立备份。
3. 提交解压后的文件。不要把 ZIP、node_modules 或离线版加入仓库。
4. 在平台选择 Node.js 22，安装命令为 `npm ci`，构建命令为 `npm run build`，输出目录为 `dist`。如果网站位于仓库子目录，将项目根目录设为含 package.json 的该子目录。
5. 部署后用 HTTPS 打开网站，检查首屏、第一部作品和进度条。若服务器要求手动指定 MIME 类型，.m3u8 使用 application/vnd.apple.mpegurl，.m4s 使用 video/mp4。不要将媒体请求重写到 index.html。

若选择静态文件上传，用分片部署包解压后的内容，确保 index.html 在根目录，assets、media、licenses 与它同级。无需上传源码或重新构建。分片版通过 HTTP 或 HTTPS 访问，双击本地文件请使用另附的离线网页版。

## 本地预览

```sh
npm ci
npm run build
npm run preview
```

开发模式可用 `npm run dev`。资源均在站内，无需单独的视频服务器。部署时不需要运行 FFmpeg。

## 素材和播放

- 六部正片和桌面首屏背景共 7 组 HLS 点播列表，位于 public/media/hls 下。保留 init.mp4、index.m3u8 和全部 .m4s 分片，保持原有目录结构。分片通过直接复制 H.264 和 AAC 生成，保留当前版本的画质和时长。
- 移动首屏、悬浮预览和尾页视频都低于单文件限制，仍使用 MP4。浏览器优先使用原生 HLS，其次使用打包的 hls.js。首屏保持自动循环和原有的音量记忆。
- 构建时检查 public 和 dist 的每个文件不超过 25 MiB，检查各播放列表引用的分片。将原始视频保存在项目以外。
- 更新作品时，先在有 FFmpeg 的电脑上运行 `node scripts/segment.mjs /path/to/input.mp4 film-v2`，再将 src/content.js 的播放地址改为 `hls/film-v2/index.m3u8`。输入应为 H.264 视频与 AAC 音频，建议每隔 2 至 6 秒有关键帧。新名称不能与旧目录重名。
- 个人信息、项目介绍和优势见 src/content.js。图片和视频在 public/media，版心样式在 src/style.css。首屏播放逻辑在 src/Sound.jsx 和 src/useVideoSource.js。

## 视觉效果

- src/motion.js 使用 GSAP 和 ScrollTrigger 编排开场与分区动效。首屏开场约 3.3 秒，滚动或键盘聚焦会跳过开场。英文标题先出场，图片和卡片按可见范围依次揭开。单次加载中只播放一次入场动画。首屏以下的动效延后到空闲时间初始化，直接跳转和滚动时优先准备。
- 开启系统减少动态效果时跳过入场与视差，首屏视频仍会自动播放，可用底部播放键暂停。

- 导航以首屏底部与视口顶部的距离控制磨砂层和内边距。样式在 src/style.css，滚动进度在 Header 中计算。
- src/ColorBends.jsx 根据提供的 React Bits ColorBends 调整，由三个内容模块共用一个画布。颜色与速度见 src/main.jsx 底部的 App。原生 WebGL 2 只在可见时启动，绘图缓冲区上限 64 万像素，打开作品或切到后台时暂停。
- src/SpecularFrame.jsx 将提供的 React Bits SpecularButton 边缘光效适配到作品和优势卡片上。保留圆角边缘的位置计算，用 CSS 遮罩绘制高光，指针离开并归位后停止更新。
- 联系页背景为 12 秒无声循环，叠加缓慢移动的雾气和光晕。系统开启减少动态效果时默认显示静态画面。

## 其他图片

中秋晚会概念封面由内置 imagegen 生成。

### public/media/moon.webp

A panoramic 2.4:1 ultra wide cinematic concept key art for a Chinese Mid-Autumn television gala in the coastal city of Qingdao. Blue hour. Iconic Qingdao Zhanqiao Pier Huilan Pavilion with two octagonal roof levels and warm glowing windows on the right at 68 percent across, and a long thin stone pier with many tiny lights receding to the left, seen from the water, gorgeous oversized glowing pale golden full moon above and behind the pavilion, Moon fits inside image. Distant modern city skyline and deep layered mountain silhouettes, sparkling copper orange and warm gold highlights across a deep blue sea. Low angle sea spray, hyperreal atmospheric Chinese cinematic photography and mist, rich dark tones, very finely resolved detail, ethereal. Premium film poster, edge to edge, dramatic restrained composition. No people, no titles, no logos, no typography, no watermark or borders.

