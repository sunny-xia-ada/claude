# Year of the Goat card · 3D version

A separate version of the New Year card in the parent folder. The painted goat is replaced by a 3D plush-style goat
modelled on Yidan's XYLab paintings (pink curly wool, gold horns, an orchid crown, big glossy eyes). It starts asleep,
wakes up, stretches, stands, shakes itself and walks a loop around the gold ground before turning to face you.

Everything else is the same card: the name-woven couplet, tap blessings, the seal, the friend and client versions by
link, 薅羊毛 (pull three tufts of wool off the goat, friend version), the 数羊 counting-sheep whisper at the end
(friend version), the guestbook and the link maker. The original card in `../` is untouched.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Page. Loads `goat3d.js`, then `card3d.js`. Uses `../card.css`, `../art.js`, `../fonts/` and `../art/`. |
| `goat3d.js` | The 3D goat: procedural model, lighting, wake / walk / lie-down animation, screen helpers. |
| `card3d.js` | A copy of `../card.js` with small hooks for the 3D goat (marked `if (G)`). |
| `vendor/three.module.min.js` | three.js r170 (MIT, see `vendor/three-LICENSE.txt`), bundled so nothing loads from a CDN. |
| `lab.html` | Dev viewer for the goat alone (`window.st` is the stage API). |

## How it behaves

- Opening: the goat sleeps; a tap (or a short wait) wakes it. The card unlocks once it stands, and it keeps walking
  while you play. Opening the scroll sends it back to the middle to look up at the couplet.
- Rolling the scroll up makes it lie down and sleep, which starts the counting-sheep egg in the friend version.
- The walk uses two-bone leg IK with planted feet, a four-beat gait, head bob, ear follow-through and blinking.
- Phones: the 3D canvas is drawn at up to 1.75x pixel ratio and drops to 1.3x, then 1x if frames are slow.
- No WebGL (or any error loading the 3D code): the page falls back to the painted scenes, exactly like the original.

## Link parameters

Same as the original: `to` (name), `type` (`friend` / `client`), `from` (seal name), `k` (two characters woven into the
couplet), `c` (couplet index), `w` (counting-sheep whisper).

Artwork © XYLab. Code in this folder is part of the card project.

<details>
<summary>中文说明</summary>

这是贺卡的 3D 单独版本：小羊照 XYLab 的画做成立体毛绒样子，先趴着睡，醒来伸懒腰、站起来、抖一抖，绕着金色背景走一圈再转向你。
春联、祝福、印章、朋友版和客户版、薅羊毛、数羊悄悄话、留言和做贺卡都和原版一样。上一层的原版贺卡没有改动。
手机上画面慢时会自动降低清晰度；不支持 WebGL 时自动换回原来的画作版本。画作版权归 XYLab。
</details>
