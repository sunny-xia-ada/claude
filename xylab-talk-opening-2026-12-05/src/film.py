"""XYLab talk opening, cinematic cut: composites the chrome plates, the graded 3D shots,
2D title cards and trailer-style captions into 3600 frames (120 s, 30 fps).
usage: film.py WORKER NWORKERS [first_frame last_frame]"""
import math
import os
import sys

import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from core import (BG, DEEP, GREY, INK, LIGHT, MID, PALE, PURPLE, WHITE, FPS, H, W, Frame, Line, Stardust,
                  cjk, num, clamp01, draw_line, ease_in_out, ease_out, ease_out_quint, lerp, reveal_chars,
                  smooth, window)

PLATES = os.path.join(ROOT, 'plates')
R3D = os.path.join(ROOT, 'r3d')
OUT = os.path.join(ROOT, 'final')
TOTAL = 3600
BAR = 103                      # 2.2:1 letterbox bars
DUST = Stardust(2600, seed=5)
DUST2 = Stardust(1400, seed=11)

# ---------------------------------------------------------------- timeline (seconds)
SHOTS3D = [('walk', 14.4, 21.6), ('kungfu', 21.6, 28.8), ('dome', 28.8, 36.0),
           ('scan', 40.8, 45.6), ('drone', 45.6, 50.4), ('house', 50.4, 55.2), ('road', 55.2, 60.0),
           ('portal', 60.0, 74.4), ('blocks', 74.4, 88.8)]
CUTS = [14.4, 21.6, 28.8, 36.0, 40.8, 45.6, 50.4, 55.2, 60.0, 74.4]


# ---------------------------------------------------------------- helpers
def load_png(path):
    return np.asarray(Image.open(path).convert('RGB'), np.float32) / 255.0


def text_alpha(segments, tracking=0.0):
    """Rasterise a line to an alpha map + colour map (for scaled titles)."""
    ln = Line(segments, tracking)
    pad = 40
    w = int(ln.width + 2 * pad)
    h = int(ln.asc + ln.desc + 2 * pad)
    a = np.zeros((h, w), np.float32)
    c = np.zeros((h, w, 3), np.float32)
    for gx, g in ln.glyphs:
        x = int(round(pad + gx - g.ox))
        y = int(round(pad + ln.asc - g.oy))
        gh, gw = g.alpha.shape
        x0, y0 = max(x, 0), max(y, 0)
        x1, y1 = min(x + gw, w), min(y + gh, h)
        sub = g.alpha[y0 - y:y1 - y, x0 - x:x1 - x]
        a[y0:y1, x0:x1] = np.maximum(a[y0:y1, x0:x1], sub)
        c[y0:y1, x0:x1] = g.color
    return a, c, pad + ln.asc, ln


def paste_scaled(img, alpha, color, cx, cy, scale, opacity, glow=0.0, glow_col=None):
    """Composite a pre-rasterised title, centred at (cx, cy), scaled."""
    if opacity <= 0.003:
        return
    h, w = alpha.shape
    nw, nh = max(2, int(w * scale)), max(2, int(h * scale))
    a = cv2.resize(alpha, (nw, nh), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC)
    c = cv2.resize(color, (nw, nh), interpolation=cv2.INTER_NEAREST)
    x0, y0 = int(cx - nw / 2), int(cy - nh / 2)
    X0, Y0, X1, Y1 = max(x0, 0), max(y0, 0), min(x0 + nw, W), min(y0 + nh, H)
    if X1 <= X0 or Y1 <= Y0:
        return
    sa = np.clip(a[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0], 0, 1)[..., None] * opacity
    sc = c[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]
    if glow > 0:
        gcol = sc if glow_col is None else glow_col
        g = cv2.GaussianBlur(sa * gcol, (0, 0), 18) * glow
        img[Y0:Y1, X0:X1] += g
    img[Y0:Y1, X0:X1] = img[Y0:Y1, X0:X1] * (1 - sa) + sc * sa


def converge(t, start, dur=0.9, spread=0.35, step=0.03):
    """Trailer reveal: characters fade in while sliding together toward the centre."""
    def f(i, n):
        p = clamp01((t - start - i * step * 0.4) / dur)
        e = ease_out_quint(p)
        off = (i - (n - 1) / 2.0) * spread * 40 * (1 - e)
        return smooth(0, 0.7, p), off, 0.0
    return f


def fade_out_chars(t, start, dur=0.45):
    def f(i, n):
        p = clamp01((t - start) / dur)
        return 1 - smooth(0, 1, p), 0.0, -10 * ease_in_out(p)
    return f


def mul(*fns):
    def f(i, n):
        o, dx, dy = 1.0, 0.0, 0.0
        for fn in fns:
            a, b, c = fn(i, n)
            o, dx, dy = o * a, dx + b, dy + c
        return o, dx, dy
    return f


def rule(fr, cx, y, half, opacity, col=LIGHT):
    """A thin horizontal light rule (drawn into the glow layer)."""
    if opacity <= 0.01 or half < 1:
        return
    c = fr.G
    fr.used_G = True
    c.set_line_width(1.6)
    c.set_source_rgba(float(col[0]), float(col[1]), float(col[2]), float(opacity))
    c.move_to(cx - half, y)
    c.line_to(cx + half, y)
    c.stroke()


# ---------------------------------------------------------------- captions
F_KICK = num(30, 600)
F_KICK_CJK = cjk(34, 'medium')
F_MAIN = cjk(74, 'bold')
F_SRC = cjk(20, 'regular')


def trailer_caption(fr, t, t_in, t_out, kicker, main, y_main=880):
    """Centred trailer caption: spaced kicker, a light rule, then the main line."""
    if t < t_in - 0.05 or t > t_out + 0.6:
        return
    out = mul(converge(t, t_in + 0.25, 1.0, 0.25), fade_out_chars(t, t_out))
    kl = Line([(kicker, F_KICK_CJK, LIGHT)], tracking=0.32)
    draw_line(fr, kl, W / 2, y_main - 104, 'c', per_char=mul(converge(t, t_in, 0.9, 0.5), fade_out_chars(t, t_out)), glow=0.25)
    p = ease_out_quint(clamp01((t - t_in - 0.1) / 1.0))
    rule(fr, W / 2, y_main - 84, 230 * p, 0.55 * (1 - smooth(t_out, t_out + 0.4, t)))
    ml = Line([(main, F_MAIN, INK)], tracking=0.06)
    draw_line(fr, ml, W / 2, y_main, 'c', per_char=out, glow=0.32)


F_BIG = cjk(210, 'black')
F_T1 = cjk(60, 'bold')
F_T2 = cjk(32, 'regular')
F_FIG = num(104, 800)
F_FIGU = cjk(40, 'bold')
F_FIG2 = cjk(30, 'medium')


def life_caption(fr, t, t_in, t_out, big, title, sub, fig, figu, line2=None, src=None):
    """衣食住行 layout: a large glyph on the left, title, sub line, and the figure."""
    if t < t_in - 0.05 or t > t_out + 0.6:
        return
    out = fade_out_chars(t, t_out)
    x0, xb = 150, 420
    gl = Line([(big, F_BIG, LIGHT)])
    pb = clamp01((t - t_in) / 0.7)
    draw_line(fr, gl, x0, 905, 'l', opacity=smooth(0, 1, pb) * (1 - smooth(t_out, t_out + 0.45, t)),
              per_char=lambda i, n: (1.0, 0.0, 30 * (1 - ease_out_quint(pb))), glow=0.55)
    tl = Line([(title, F_T1, INK)], tracking=0.04)
    draw_line(fr, tl, xb, 718, 'l', per_char=mul(reveal_chars(t, t_in + 0.25, 0.035, 0.5, 22), out), glow=0.22)
    sl = Line([(sub, F_T2, GREY)], tracking=0.03)
    draw_line(fr, sl, xb, 770, 'l', per_char=mul(reveal_chars(t, t_in + 0.45, 0.012, 0.5, 14), out))
    # figure: digits count up, unit beside
    p = ease_out_quint(clamp01((t - t_in - 0.55) / 1.1))
    shown = fig_count(fig, p)
    fl = Line([(shown, F_FIG, PALE), (figu, F_FIGU, LIGHT)], tracking=0.01)
    o = smooth(0, 0.35, clamp01((t - t_in - 0.55) / 1.0)) * (1 - smooth(t_out, t_out + 0.45, t))
    draw_line(fr, fl, xb, 888, 'l', opacity=o, glow=0.5)
    if line2:
        l2 = Line([(line2, F_FIG2, LIGHT)], tracking=0.03)
        draw_line(fr, l2, xb, 940, 'l', per_char=mul(reveal_chars(t, t_in + 0.9, 0.012, 0.5, 12), out))
    if src:
        sr = Line([(src, F_SRC, GREY)], tracking=0.05)
        draw_line(fr, sr, W - 80, 950, 'r', opacity=0.65 * window(t, t_in + 0.8, t_out + 0.4, 0.5, 0.4))


def fig_count(fig, p):
    """Count a figure up: '110' -> '0'..'110'; keeps any non-digit prefix like '$' or '+'."""
    pre = ''.join(ch for ch in fig if not ch.isdigit() and ch != '.')
    digits = fig[len(pre):]
    try:
        val = float(digits)
    except ValueError:
        return fig
    v = val * p
    if '.' in digits:
        nd = len(digits.split('.')[1])
        return pre + f'{v:.{nd}f}'
    return pre + f'{int(round(v))}'


# ---------------------------------------------------------------- 2D backgrounds
def dark_stage(fr, t, light=1.0, beam_x=0.5):
    """Deep violet void with a soft overhead glow and stardust."""
    y, x = YY, XX
    g = np.exp(-(((x - beam_x * W) / (W * 0.45)) ** 2 + ((y - H * 0.42) / (H * 0.55)) ** 2))
    fr.img += (g[..., None] * (DEEP * 0.16) * light).astype(np.float32)
    DUST.draw(fr, t, density=0.55, gain=0.9)


YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)


# ---------------------------------------------------------------- sections
_big2026 = None


def big2026():
    global _big2026
    if _big2026 is None:
        _big2026 = text_alpha([('2026', num(300, 800), WHITE)], tracking=0.06)
    return _big2026


F_TITLE = cjk(108, 'black')
F_TKICK = num(46, 700)


def sec_intro(f, t):
    """0-9.6 s: chrome macro plate; then 2026 lands; it becomes the title kicker."""
    base = load_png(f'{PLATES}/p{f:05d}.png')
    fade_in = smooth(0.0, 1.6, t)
    dim = 1.0 - 0.55 * smooth(4.2, 5.2, t)
    band = 1.0 - 0.78 * window(t, 1.4, 4.6, 0.6, 0.5) * np.exp(-((YY - 548) / 120.0) ** 2)[..., None]
    fr = Frame(base * fade_in * dim * band)
    fr.glow = 0.8
    k = Line([('XYLAB · AI 实践分享', cjk(38, 'bold'), PALE)], tracking=0.42)
    draw_line(fr, k, W / 2, 560, 'c', per_char=mul(converge(t, 1.6, 1.2, 0.5), fade_out_chars(t, 4.0, 0.5)), glow=0.3)
    # 2026 lands at 4.8 on the downbeat
    a, c, _, _ = big2026()
    p = clamp01((t - 4.8) / 1.4)
    if t >= 4.6:
        img = fr.img
        sc = lerp(1.35, 1.0, ease_out_quint(p))
        op = smooth(4.6, 5.0, t)
        paste_scaled(img, a, c * np.array([0.92, 0.9, 1.0], np.float32), W / 2, H / 2 + 10, sc, op, glow=0.9, glow_col=PURPLE)
        fr.flash = 0.35 * max(0.0, 1 - (t - 4.8) / 0.35) if t >= 4.8 else 0.0
    return fr


def sec_title(f, t):
    """9.6-14.4 s: 2026 shrinks into the kicker; 科技正在走进日常 reveals."""
    fr = Frame(BG.copy())
    lt = t - 9.6
    dark_stage(fr, t, light=smooth(0, 1.2, lt), beam_x=0.5)
    fr.glow = 0.9
    a, c, _, _ = big2026()
    p = ease_in_out(clamp01(lt / 0.9))
    sc = lerp(1.0, 0.24, p)
    cy = lerp(H / 2 + 10, 400, p)
    col = c * np.array([0.92, 0.9, 1.0], np.float32)
    col = col * (1 - p) + LIGHT * p
    op = 1 - smooth(13.9, 14.35, t)
    paste_scaled(fr.img, a, col, W / 2, cy, sc, op, glow=0.9 * (1 - p) + 0.3, glow_col=PURPLE)
    tl = Line([('科技正在走进日常', F_TITLE, INK)], tracking=0.1)
    draw_line(fr, tl, W / 2, 600, 'c', per_char=mul(converge(t, 10.25, 1.3, 0.55, 0.04), fade_out_chars(t, 13.85, 0.5)), glow=0.45)
    pr = ease_out_quint(clamp01((t - 10.6) / 1.2))
    rule(fr, W / 2, 660, 360 * pr, 0.5 * (1 - smooth(13.8, 14.3, t)))
    sub = Line([('这些事，正在发生', cjk(32, 'regular'), GREY)], tracking=0.3)
    draw_line(fr, sub, W / 2, 720, 'c', per_char=mul(converge(t, 11.2, 1.0, 0.4), fade_out_chars(t, 13.85, 0.45)))
    fr.flash = 0.3 * max(0.0, 1 - lt / 0.3)
    return fr


def sec_header(f, t):
    """36-40.8 s: 衣 食 住 行, one per beat."""
    fr = Frame(BG.copy())
    lt = t - 36.0
    dark_stage(fr, t, light=0.8, beam_x=0.5)
    fr.glow = 1.0
    chars = '衣食住行'
    beats = [36.6, 37.2, 37.8, 38.4]
    xs = [W / 2 + (i - 1.5) * 300 for i in range(4)]
    fnt = cjk(220, 'black')
    for i, ch in enumerate(chars):
        tb = beats[i]
        if t < tb - 0.02:
            continue
        p = clamp01((t - tb) / 0.5)
        ln = Line([(ch, fnt, INK if i else INK)])
        o = smooth(0, 0.4, p) * (1 - smooth(40.25, 40.7, t))
        hit = max(0.0, 1 - (t - tb) / 0.4)
        draw_line(fr, ln, xs[i], 580, 'c', opacity=o, per_char=lambda a, b, p=p: (1.0, 0.0, 24 * (1 - ease_out_quint(p))),
                  glow=0.45 + 0.9 * hit)
    pr = ease_out_quint(clamp01((t - 38.9) / 1.0))
    rule(fr, W / 2, 650, 560 * pr, 0.5 * (1 - smooth(40.2, 40.6, t)))
    sub = Line([('已经发生的 4 件事', cjk(36, 'medium'), LIGHT)], tracking=0.3)
    draw_line(fr, sub, W / 2, 728, 'c', per_char=mul(converge(t, 39.0, 0.9, 0.4), fade_out_chars(t, 40.2, 0.4)), glow=0.25)
    fr.flash = 0.25 * max(0.0, 1 - lt / 0.25)
    for tb in beats:
        if tb <= t < tb + 0.2:
            fr.flash = max(fr.flash, 0.12 * (1 - (t - tb) / 0.2))
    return fr


CAPS = {
    'walk': dict(kind='trailer', t_in=15.6, t_out=20.6, kicker='CES 2026', main='人形机器人，走上舞台'),
    'kungfu': dict(kind='trailer', t_in=22.4, t_out=27.9, kicker='春晚《武BOT》', main='机器人，打起了功夫'),
    'dome': dict(kind='trailer', t_in=30.6, t_out=35.2, kicker='16K 球幕', main='AI 重做《绿野仙踪》'),
    'scan': dict(kind='life', t_in=41.2, t_out=45.0, big='衣', title='AI 试衣', sub='上传全身照，AI 生成上身效果',
                 fig='18', figu=' 个国家和地区上线', src='来源：Google'),
    'drone': dict(kind='life', t_in=46.0, t_out=49.8, big='食', title='无人机送外卖', sub='深圳、上海、广州、香港已落地',
                  fig='110', figu=' 万+ 单', src='来源：美团'),
    'house': dict(kind='life', t_in=50.8, t_out=54.6, big='住', title='家用人形机器人', sub='1X NEO · 可订阅 $499/月',
                  fig='$2', figu=' 万买断', src='来源：1X'),
    'road': dict(kind='life', t_in=55.6, t_out=59.4, big='行', title='无人驾驶', sub='Waymo · 美国 10 城（2026.03）',
                 fig='50', figu=' 万单 / 周', line2='萝卜快跑：每周 25 万+ 单（2025.10 底）', src='来源：TechCrunch · CNBC'),
}


def stat_block(fr, t, x, t_in, t_out, fig, unit, label, col=PALE, y=860):
    p = ease_out_quint(clamp01((t - t_in) / 1.2))
    o = smooth(0, 0.3, clamp01((t - t_in) / 1.0)) * (1 - smooth(t_out, t_out + 0.45, t))
    if o <= 0.003:
        return
    fl = Line([(fig_count(fig, p), num(96, 800), col), (unit, num(56, 700) if unit.isascii() else cjk(48, 'bold'), col)], tracking=0.0)
    draw_line(fr, fl, x, y, 'c', opacity=o, per_char=lambda i, n: (1.0, 0.0, 18 * (1 - p)), glow=0.55)
    ll = Line([(label, cjk(28, 'medium'), INK)], tracking=0.05)
    draw_line(fr, ll, x, y + 52, 'c', opacity=o * 0.9)


def caption_portal(fr, t):
    hl = Line([('顾客先问 AI，再去商店。', cjk(64, 'bold'), INK)], tracking=0.06)
    draw_line(fr, hl, W / 2, 250, 'c', per_char=mul(converge(t, 60.8, 1.2, 0.35), fade_out_chars(t, 73.5)), glow=0.35)
    xs = [W / 2 - 520, W / 2, W / 2 + 520]
    stat_block(fr, t, xs[0], 63.6, 73.5, '+91', '%', 'AI 带来的零售网站流量')
    stat_block(fr, t, xs[1], 64.8, 73.5, '+72', '%', 'AI 来的顾客转化率更高')
    stat_block(fr, t, xs[2], 66.0, 73.5, '70', '%', '奢侈品 AI 提问不带品牌名')
    sr = Line([('来源：Adobe（2026 网络星期一）· 贝恩', F_SRC, GREY)], tracking=0.05)
    draw_line(fr, sr, W - 80, 960, 'r', opacity=0.65 * window(t, 66.5, 73.9, 0.5, 0.4))
    tag = Line([('品牌如果不出现在 AI 的回答里，就等于不存在。', cjk(34, 'medium'), LIGHT)], tracking=0.06)
    draw_line(fr, tag, W / 2, 330, 'c', per_char=mul(reveal_chars(t, 68.4, 0.03, 0.6, 14), fade_out_chars(t, 73.5)), glow=0.2)


def caption_blocks(fr, t):
    hl = Line([('工作，换了样子', cjk(72, 'bold'), INK)], tracking=0.12)
    draw_line(fr, hl, W / 2, 250, 'c', per_char=mul(converge(t, 75.0, 1.2, 0.45), fade_out_chars(t, 87.9)), glow=0.35)
    xs = [W / 2 - 520, W / 2, W / 2 + 520]
    stat_block(fr, t, xs[0], 77.4, 87.9, '1.7', ' 亿', '新增岗位', col=PALE)
    stat_block(fr, t, xs[1], 78.6, 87.9, '9200', ' 万', '消失岗位', col=GREY)
    stat_block(fr, t, xs[2], 79.8, 87.9, '7800', ' 万', '净增岗位', col=LIGHT)
    line = Line([('不是“没工作了”，是“工作换了样子”。', cjk(36, 'medium'), LIGHT)], tracking=0.06)
    draw_line(fr, line, W / 2, 330, 'c', per_char=mul(reveal_chars(t, 82.2, 0.03, 0.6, 14), fade_out_chars(t, 87.9)), glow=0.2)
    sr = Line([('世界经济论坛《2025 未来就业报告》· 2025–2030 年预测', F_SRC, GREY)], tracking=0.05)
    draw_line(fr, sr, W - 80, 960, 'r', opacity=0.65 * window(t, 78.0, 88.3, 0.5, 0.4))


def _ss(a, b, x):
    k = np.clip((x - a) / (b - a), 0, 1)
    return k * k * (3 - 2 * k)


SCRIM = {
    'trailer': _ss(620, 940, YY),
    'life': _ss(430, 740, YY) * (1 - _ss(1000, 1700, XX)),
    'stats': np.maximum(1 - _ss(140, 430, YY), _ss(680, 960, YY)),
    'stats_b': np.maximum(1 - _ss(250, 520, YY), _ss(680, 960, YY)),
}


SHIFT = {'scan': 170}


def scrim_for(name, t):
    c = CAPS.get(name)
    if c:
        return SCRIM[c['kind']], window(t, c['t_in'] - 0.3, c['t_out'] + 0.5, 0.6, 0.6)
    if name == 'portal':
        return SCRIM['stats'], window(t, 60.4, 74.0, 0.8, 0.5)
    if name == 'blocks':
        return SCRIM['stats_b'], window(t, 74.6, 88.4, 0.8, 0.5)
    return None, 0.0


def sec_3d(f, t, name, t0, t1):
    path = f'{R3D}/f{f:05d}.png'
    base = load_png(path) if os.path.exists(path) else np.zeros((H, W, 3), np.float32)
    dx = SHIFT.get(name, 0)
    if dx:
        # slide the set right so the caption block on the left stays clear of the subject
        M = np.float32([[1, 0, dx], [0, 1, 0]])
        base = cv2.warpAffine(base, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    m, v = scrim_for(name, t)
    if m is not None and v > 0:
        s = 0.6
        if name in ('portal', 'blocks', 'dome', 'house', 'scan', 'drone', 'road'):
            # bright sets (the lit blocks, the LED sphere) need a deeper scrim to keep the text readable
            means = [float(base[sl][m[sl] > 0.5].mean()) for sl in (slice(0, 540), slice(540, H))
                     if (m[sl] > 0.5).any()]
            mean = max(means) if means else 0.0
            s = float(np.clip(1.0 - 0.12 / max(mean, 1e-3), 0.6, 0.92))
        base = base * (1 - s * v * m)[..., None]
    fr = Frame(base)
    fr.glow = 0.75
    c = CAPS.get(name)
    if c and c['kind'] == 'trailer':
        trailer_caption(fr, t, c['t_in'], c['t_out'], c['kicker'], c['main'])
    elif c and c['kind'] == 'life':
        life_caption(fr, t, c['t_in'], c['t_out'], c['big'], c['title'], c['sub'], c['fig'], c['figu'],
                     c.get('line2'), c.get('src'))
    elif name == 'portal':
        caption_portal(fr, t)
    elif name == 'blocks':
        caption_blocks(fr, t)
    # small honesty tag in the lower bar while the real-world events are shown
    # (the tag itself is drawn into the bar after the letterbox, see tag_layer)
    # dip from black at the head of the first shot, flash on the other cuts
    if name == 'walk':
        fr.fade = smooth(14.4, 15.1, t)
    if name == 'blocks':
        fr.fade = 1 - smooth(88.25, 88.8, t)
    for ct in CUTS[1:]:
        if ct <= t < ct + 0.25 and ct != 40.8:
            fr.flash = max(fr.flash, 0.18 * (1 - (t - ct) / 0.25))
    return fr


F_CL1 = cjk(68, 'bold')
F_CL2 = cjk(92, 'black')


def sec_climax(f, t):
    """88.8-108.8 s: plate B (loops become wings) with the thesis and the talk title."""
    base = load_png(f'{PLATES}/p{f:05d}.png')
    e = ease_in_out(clamp01((t - 96.0) / 3.5))
    if e > 0:   # ease the wings down and smaller to make room for the title
        sc, dy = lerp(1.0, 0.7, e), lerp(0.0, 200.0, e)
        M = np.array([[sc, 0, (1 - sc) * W / 2], [0, sc, (1 - sc) * H / 2 + dy]], np.float32)
        base = cv2.warpAffine(base, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    fr = Frame(base * smooth(88.8, 89.8, t))
    fr.glow = 0.9
    # the deck's one-line mindset, left of the travelling loops
    l1 = Line([('从“做事的人”', cjk(62, 'bold'), INK)], tracking=0.08)
    l2 = Line([('升级成“带着 AI 团队做事的人”', cjk(62, 'bold'), LIGHT)], tracking=0.06)
    draw_line(fr, l1, 160, 470, 'l', per_char=mul(reveal_chars(t, 90.6, 0.05, 0.7, 24), fade_out_chars(t, 96.9)), glow=0.3)
    draw_line(fr, l2, 160, 575, 'l', per_char=mul(reveal_chars(t, 92.4, 0.05, 0.7, 24), fade_out_chars(t, 96.9)), glow=0.45)
    # talk title as the wings open
    t1 = Line([('AI 不是来抢你饭碗的，', F_CL1, INK)], tracking=0.06)
    t2 = Line([('是来给你配团队的', F_CL2, PALE)], tracking=0.1)
    draw_line(fr, t1, W / 2, 238, 'c', per_char=mul(converge(t, 98.6, 1.3, 0.35), fade_out_chars(t, 107.7, 0.7)), glow=0.3)
    draw_line(fr, t2, W / 2, 362, 'c', per_char=mul(converge(t, 100.2, 1.4, 0.45, 0.04), fade_out_chars(t, 107.7, 0.7)), glow=0.6)
    pr = ease_out_quint(clamp01((t - 101.4) / 1.2))
    rule(fr, W / 2, 400, 300 * pr, 0.5 * (1 - smooth(107.6, 108.3, t)))
    sp = Line([('一丹 · XYLab 创始人', cjk(34, 'medium'), INK), ('    线上分享 · ', cjk(30, 'regular'), GREY),
               ('2026-12-05', num(30, 600), GREY)], tracking=0.08)
    draw_line(fr, sp, W / 2, 452, 'c', per_char=mul(converge(t, 102.4, 1.0, 0.25), fade_out_chars(t, 107.7, 0.7)), glow=0.15)
    hit = 100.2
    if hit <= t < hit + 0.35:
        fr.flash = 0.22 * (1 - (t - hit) / 0.35)
    fr.fade = 1 - smooth(108.0, 108.8, t)
    return fr


def sec_end(f, t):
    """108.8-120 s: black card with the line from the deck."""
    fr = Frame(np.zeros((H, W, 3), np.float32))
    fr.glow = 0.6
    ln = Line([('这些不是未来，是 2026 年。', cjk(64, 'medium'), INK)], tracking=0.1)
    o = smooth(110.0, 111.4, t) * (1 - smooth(118.2, 119.5, t))
    draw_line(fr, ln, W / 2, H / 2 + 22, 'c', opacity=o, glow=0.25)
    return fr


def render(f):
    t = f / FPS
    if t < 9.6:
        fr = sec_intro(f, t)
    elif t < 14.4:
        fr = sec_title(f, t)
    elif 36.0 <= t < 40.8:
        fr = sec_header(f, t)
    elif t < 88.8:
        for name, a, b in SHOTS3D:
            if a <= t < b:
                fr = sec_3d(f, t, name, a, b)
                break
    elif t < 108.8:
        fr = sec_climax(f, t)
    else:
        fr = sec_end(f, t)
    img = fr.finish(grain=False).astype(np.float32)
    # film grain, a touch stronger in the mids
    rng = np.random.default_rng(f * 7919 + 13)
    n = rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32)
    n = cv2.resize(n, (W, H), interpolation=cv2.INTER_LINEAR)
    lum = img.mean(-1, keepdims=True) / 255.0
    img += n[..., None] * (1.5 + 3.2 * lum * (1 - lum) * 4) * (lum > 0.004)
    # letterbox
    img[:BAR] = 0
    img[H - BAR:] = 0
    # small honesty tag in the lower bar while the real-world events are shown
    if 14.9 <= t < 60.0:
        img += tag_layer() * (0.55 * window(t, 15.0, 59.6, 0.6, 0.4))
    if t >= 108.8:
        img[:] = np.where(img > 0, img, 0)
    return np.clip(img + 0.5, 0, 255).astype(np.uint8)


_TAG = None


def tag_layer():
    """The CG honesty tag on black, rendered once and added into the lower bar."""
    global _TAG
    if _TAG is None:
        fr = Frame(base=np.zeros(3, np.float32))
        tag = Line([('画面为原创 CG 演绎，非活动实拍', cjk(18, 'regular'), GREY)], tracking=0.08)
        draw_line(fr, tag, W - 60, H - 46, 'r', opacity=1.0)
        lay = fr.finish(grain=False).astype(np.float32)
        lay[:H - BAR] = 0
        _TAG = lay
    return _TAG


def main():
    w, n = int(sys.argv[1]), int(sys.argv[2])
    a, b = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, TOTAL - 1)
    os.makedirs(OUT, exist_ok=True)
    for f in range(a, b + 1):
        if f % n != w:
            continue
        dst = f'{OUT}/f{f:05d}.png'
        if os.path.exists(dst):
            continue
        img = render(f)
        tmp = f'{OUT}/.f{f:05d}.png'
        Image.fromarray(img).save(tmp, compress_level=1)
        os.replace(tmp, dst)
        if f % 30 == 0:
            print('frame', f, flush=True)


if __name__ == '__main__':
    main()
