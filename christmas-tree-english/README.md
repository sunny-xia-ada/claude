# Gesture Christmas Tree

A particle Christmas tree you control with your hands through the webcam. It opens on a gift box: open your hand (or tap) and the box opens to reveal the tree and a sky full of stars. Open your palm and the tree bursts into a galaxy of light with photo cards floating in it; make a fist and it rebuilds; pinch thumb and index finger to grab a photo and enlarge it, then let go to put it back.

## Three looks

- `index.html`: the hand-painted watercolour tree
- `dreamy.html`: a dreamy pastel tree with feathery drooping tiers, snowy tips, warm gold lights, crystal drops, bows, stars, snowflakes and pearls, sheer rainbow ribbons swirling round it, a visible trunk on a glittery snow mound and a hazy bokeh background. Five palettes: peach & blue, lavender, frosty lilac, classic green with red bows, and pastel rainbow. Santa's sleigh turns pearly and rose-pink under a rose-violet night sky. Everything else (gestures, letter, cards, presents, recording) works the same.
- `chinese.html`: a Chinese gongbi-style tree on old brown silk, with a brush-calligraphy 圣诞快乐 title, faint ink mountains and ruyi clouds behind, and red seal-style buttons. The pine is drawn as fans of ink-outlined needles, a red palace lantern with gold ruyi clouds sits on top instead of a star, and the presents are brocade boxes tied with red cord and tassels. It also has warm white fairy lights, red Chinese knots with tassels, red lanterns and drops, gold bells, 福 balls, pearls and old coins. Plum-blossom branches with little birds reach in from the top corners, a red seal sits in the corner, red and pink-white presents pile up on the left and spotted sika deer stand by a carved golden-wood sleigh on the right. Four palettes: ink pine, jade green, snowy pine and peach blossom. Santa rides a carved wooden sleigh pulled by sika deer, and the opening envelope is a red one. Everything else works the same.
- `chinese2.html`: a second Chinese page painted closer to its gongbi reference: warm, mottled old silk with no mountains or clouds, a silvery sage pine drawn as fine radiating needles and full of warm white fairy lights, a burst of light on top, only a few red Chinese knots and small drops, pale pink plum branches with birds, mostly pink and white presents with cream satin bows (a few red brocade ones), pale spotted sika deer and a carved wooden sleigh. The silk stays as it is while Santa flies (no night sky). Four palettes: silver pine, jade green, snowy pine and peach blossom. Everything else works the same.
- `english.html`: the English edition of `chinese.html`, with the same painting, gestures and features. It has its own scripts, which `chinese.html` never loads: `english.js` (all its words), `english-app.js` and `english-gongbi.js` (copies of `app.js` and `gongbi.js` that use those words), `english-share.js` (sharing) and `english.css` (EB Garamond, Great Vibes, spacing). A fix made in `app.js` or `gongbi.js` has to be repeated in the copies. Sharing is by link only: `tree.xylabai.com/e?to=&from=&msg=` shows an English preview card with both names and opens `english.html` on a letter to the friend (message up to 240 characters). It shares the guestbook with the Chinese page.

## Features

- Opening letter addressed to the person who gets the link (`?to=Name&from=Name`, set in the Share sheet); wave or tap to open it, then the gift box opens and the lit tree grows up from the ground
- Fairy lights wound round the tree that switch on from the bottom up
- Wave: spins the tree; in galaxy mode or while Santa flies past, it stops a photo and brings it to the front
- Right after the letter opens, the sky turns to a starry night and Santa flies out on the reindeer sleigh
- Bunch your fingertips, then open your hand: fireworks and confetti; do it again and the sky turns to a starry night with shooting stars while a particle Santa on a reindeer sleigh flies out of the stars, swoops past the tree trailing stardust, with a photo, a wish card and a present hanging from it, dropping colourful presents (without a camera, tap empty space; keys F and S)
- Tap or pinch a present on the ground: the bunny, the bear or an original lamb pops out
- Cards show who the tree is from and to when names are in the link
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
- Record button: saves a short video, up to 60 seconds. The default is a split view: your mirrored selfie camera with the hand skeleton, next to the tree reacting (stacked top and bottom on portrait screens, side by side on wide screens). A tree-only option is also there. A beauty filter (on by default) smooths skin and fades small spots while keeping eyes and edges sharp, brightens and warms the skin with a soft glow, and slims the jaw (from on-device face landmarks) on the selfie half; hand tracking still uses the raw camera. When you tap Record and pick the split view, the beauty filter can be turned on or off there, with sliders for how much smoothing and brightening, saved on the device. Background music is recorded too when it is on. It records MP4 where the browser supports it (recent desktop Chrome, Safari) and WebM otherwise. After stopping you choose: Save to Photos (the phone's share sheet, then Save Video), Download file, Record again, or Discard. After a download the page says where the file went (on iPhone it is in the Files app, not Photos), and inside WeChat, QQ and similar in-app browsers it asks you to open the page in a real browser, since those block saving.
- Music: a Christmas tune ("Jingle Bells", James Lord Pierpont, 1857, public domain) arranged for celesta, harp, warm strings, bass and sleigh bells with hall reverb, all synthesized live in the browser with Web Audio, so no audio file or recording is used. It starts on your first tap or key press (browsers block sound before that); the Music / Mute button turns it off and remembers the choice.
- Share button: uses the phone's share sheet where available, otherwise copies the link. The chosen colour travels in the link (for example `#neonPink`). Photos are not shared.
- Chinese UI by default, English toggle
- Smooth on phones: tracks one hand, and lowers the drawing resolution by itself when a device can't keep up
- Works without a camera: tap the letter to open, tap empty space for fireworks and Santa, tap a present to open it, Space or double-click to scatter/gather, click a photo to enlarge, Esc to put it back, drag to rotate
- Sharing on `chinese.html` (`share-card.js`): the share address is `tree.xylabai.com/s`, whose WeChat card reads <sender>送<recipient>一个圣诞🎄祝福 and which opens this page with the names and an optional blessing (up to 120 characters). Phone browsers share it through the share sheet (address only). Inside WeChat the panel is a short form: the friend's name, the sender's own name (typed once, then remembered on the phone), a ready blessing (the page's own dedication unless changed), and one button. It opens the share address as a real page with an arrow to WeChat's ⋯ menu, from where forwarding sends a card with both names (`card-thumb.jpg` is its picture); the friend taps the card and lands on the tree. WeChat only sends a card when the page was itself opened from a card, Favorites, a QR code or an official account, not from a plain link in a chat. Elsewhere the link can be copied, and a greeting picture with a QR code (made on the page with `vendor/qrcode.js`, qrcode-generator 2.0.4, MIT) is offered as a second way there and in phone browsers.
- Guestbook, feedback and tip (on `chinese.html`, under More): visitors can leave messages and reply to each other; feedback goes privately to the creator, who reads it (and removes messages) on `guestbook-admin.html`; the Tip panel shows the creator's own WeChat Pay / Alipay QR codes (`tip-wechat.webp`, `tip-alipay.webp`) and the Tip button stays hidden until those images are added. Messages and feedback are stored by a Cloudflare Pages project at `tree.xylabai.com` (code in the `claude` repo, `xtree-api/`), which keeps them in a D1 database and reads the admin password from its `ADMIN_PASSWORD` secret.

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
- `fonts/eb-garamond-*.woff2`: EB Garamond, Latin subset (SIL OFL, `fonts/OFL-EBGaramond.txt`), used by `english.html`
- `_headers`: content types for Netlify
- `edgeone.json`: content types for EdgeOne Pages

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
- 开场有一封信，写着收网页的人的名字（分享时填名字，名字放在链接里）；挥手或点一下打开，亮着灯的圣诞树从地上长出来
- 挥手转圣诞树；星河模式或圣诞老人飞过时，挥手停住一张照片放大
- 打开信封后，天空马上变成满天星辰，圣诞老人坐麋鹿雪橇飞出来
- 五指合拢再张开放礼花；再来一次，天空变成满天星辰的夜空，还有流星，粒子拼成的圣诞老人坐麋鹿雪橇从星空飞出来，拖着星尘从树前掠过，挂着照片、贺卡和礼物，并丢下彩色礼物盒
- 点或捏礼物盒，会跳出小兔子、小熊或原创小羊
- 没有摄像头也能玩：点信封打开，点空白处放礼花和圣诞老人，点礼物盒拆礼物，空格或双击散开/聚拢，点照片放大，Esc 放回，拖动旋转

部署：把整个文件夹拖到 Netlify 即可。摄像头需要 HTTPS。所有依赖都在文件夹里，国内访问不依赖外部 CDN。

</details>

## Font credit

`fonts/ma-shan-zheng-title.woff2` is a four-character subset (圣诞快乐) of Ma Shan Zheng by Ma Shan Zheng, from Google Fonts, under the SIL Open Font License 1.1.
