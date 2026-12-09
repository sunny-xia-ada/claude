# Gesture Christmas Tree

A particle Christmas tree you control with your hands through the webcam. It opens on a gift box: open your hand (or tap) and the box opens to reveal the tree and a sky full of stars. Open your palm and the tree bursts into a galaxy of light with photo cards floating in it; make a fist and it rebuilds; pinch thumb and index finger to grab a photo and enlarge it, then let go to put it back.

## Features

- Opening gift box that releases the tree when you open your hand
- 3D particle tree (Three.js) with garlands, ornaments, a glowing star, falling snow and 20 cards
- By default the cards carry short encouraging wishes (Chinese or English, following the UI language)
- Hand tracking in the browser with MediaPipe Hand Landmarker (nothing leaves the device)
  - Open palm: scatter into a galaxy
  - Fist: gather back into a tree
  - Pinch: grab the nearest photo; release: put it back
  - Peace sign (index and middle finger up): switch to the next tree colour
- 10 tree colours: classic green, white, pink, purple, blue and five neon colours
- Hand-painted watercolour look: warm cream paper, a soft sage tree wrapped in a sheer pink ribbon with pink bows, a gold glitter star, gold flecks and snow, and a pink trunk and wash at the base
- An original hand-drawn bunny and bear sit by the tree and hop when the tree bursts, changes colour or a card is grabbed; a candy cane, a present and hanging ornaments in the top corners join them (all painted in code, also in recordings)
- Add your own photos: they take the first cards and the wishes fill the rest (stored only in your browser's localStorage, never uploaded)
- Record button: saves a short video, up to 60 seconds. The default is a split view: your mirrored selfie camera with the hand skeleton, next to the tree reacting (stacked top and bottom on portrait screens, side by side on wide screens). A tree-only option is also there. An optional beauty filter (on by default) smooths skin while keeping eyes and edges sharp, brightens skin and slims the face (from on-device face landmarks) on the selfie half; hand tracking still uses the raw camera. Background music is recorded too when it is on. It records MP4 where the browser supports it (recent desktop Chrome, Safari) and WebM otherwise. After stopping you choose: Save to Photos (the phone's share sheet, then Save Video), Record again, or Discard.
- Music: a Christmas tune ("Jingle Bells", James Lord Pierpont, 1857, public domain) arranged for celesta, harp, warm strings, bass and sleigh bells with hall reverb, all synthesized live in the browser with Web Audio, so no audio file or recording is used. It starts on your first tap or key press (browsers block sound before that); the Music / Mute button turns it off and remembers the choice.
- Share button: uses the phone's share sheet where available, otherwise copies the link. The chosen colour travels in the link (for example `#neonPink`). Photos are not shared.
- Chinese UI by default, English toggle
- Works without a camera: Space or double-click to scatter/gather, click a photo to enlarge, Esc to put it back, drag to rotate

## Deploy

The folder is fully self-contained (all libraries, the hand model and the font are in `vendor/` and `fonts/`), so it also works where public CDNs are slow or blocked.

1. Go to Netlify and create a new site by dragging this folder onto the deploy area.
2. Open the site over HTTPS and allow camera access.

Any static host works. The camera needs HTTPS (or `localhost`). For local testing: `python3 -m http.server` in this folder, then open `http://localhost:8000`.

## Files

- `index.html`, `app.js`: the app
- `music.js`: synthesized background music
- `vendor/three.min.js`: Three.js r149 (MIT)
- `vendor/mediapipe/`: MediaPipe Tasks Vision 0.10.14 (Apache-2.0)
- `vendor/hand_landmarker.task`: MediaPipe hand landmark model (Apache-2.0)
- `vendor/face_landmarker.task`: MediaPipe face landmark model for the beauty filter (Apache-2.0)
- `fonts/great-vibes.woff2`: Great Vibes (SIL OFL)
- `_headers`: content types for Netlify

The wish cards are drawn in code; there are no bundled photos.

<details>
<summary>中文说明</summary>

用摄像头手势控制的粒子圣诞树。开场是一个礼物盒，张开手（或点一下）打开礼物，出现圣诞树和星河。张开手掌，圣诞树炸成带照片的星河；握拳，聚回圣诞树；比耶，换一种颜色；捏合拇指和食指，抓起一张照片放大；松开手指，放回去。

- 10 种颜色：经典绿、白、粉、紫、蓝和 5 种荧光色
- 卡片默认是暖心祝福语，比如“你今年真的很棒啊”
- 树旁有一只原创的毛茸茸小兔子（戴圣诞帽），树炸开、换颜色、抓卡片时会开心地跳；还有拐杖糖、礼物和顶角挂着的小彩球，都是代码画的，录视频里也有
- 可以加入自己的照片，照片放在前面的卡片上，其余仍是祝福语；照片只存在本机浏览器里，不会上传
- 录视频：最长 60 秒。默认是分镜：镜像的自拍画面（带手势骨架）加上圣诞树的反应，竖屏上下分、横屏左右分；也可以选只录圣诞树。自拍美颜默认打开（磨皮、美白、瘦脸），可以关掉；手势识别仍用原始画面。背景音乐开着时会一起录进去。录完可以选：保存到相册、重新录制、或者不要了。浏览器支持时录成 MP4（新版电脑 Chrome、Safari），否则是 WebM
- 背景音乐：浏览器里用 Web Audio 实时合成的《Jingle Bells》，编配了钢片琴、竖琴、弦乐铺底、贝斯和雪橇铃，带混响（James Lord Pierpont 1857 年作，已是公版），没有用任何音频文件。第一次点屏幕或按键后开始播放（浏览器规定），「关音乐」按钮可以关掉，会记住你的选择。
- 分享按钮：手机上弹出系统分享，电脑上复制链接；链接会带上当前颜色，照片不会被分享
- 没有摄像头也能玩：空格或双击散开/聚拢，点照片放大，Esc 放回，拖动旋转

部署：把整个文件夹拖到 Netlify 即可。摄像头需要 HTTPS。所有依赖都在文件夹里，国内访问不依赖外部 CDN。

</details>
