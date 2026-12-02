"""Film look for the raymarched shots: depth of field, bloom, anamorphic streak,
tonemap, violet grade, chromatic aberration and vignette. Input is the renderer's
float output (h, w, 4) with linear HDR colour in rgb and distance in alpha."""
import cv2
import numpy as np

OUT_W, OUT_H = 1920, 1080


def tonemap_basic(x, exposure=1.0):
    x = np.maximum(np.nan_to_num(x) * exposure, 0)
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14
    y = np.clip((x * (a * x + b)) / (x * (c * x + d) + e), 0, 1)
    y = np.where(y <= 0.0031308, 12.92 * y, 1.055 * np.power(y, 1 / 2.4) - 0.055)
    return (y * 255 + 0.5).astype(np.uint8)


def aces(x):
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14
    return np.clip((x * (a * x + b)) / (x * (c * x + d) + e), 0, 1)


def srgb(y):
    y = np.clip(y, 0, 1)
    return np.where(y <= 0.0031308, 12.92 * y, 1.055 * np.power(y, 1 / 2.4) - 0.055)


def _blur(img, sigma):
    k = int(sigma * 3) * 2 + 1
    return cv2.GaussianBlur(img, (k, k), sigma)


def depth_of_field(rgb, depth, focus, strength):
    """Blend toward blurred copies by circle of confusion (thin-lens style, in pixels)."""
    if strength <= 0:
        return rgb
    z = np.clip(depth, 0.05, 1000.0)
    coc = np.abs(1.0 / z - 1.0 / focus) * focus * strength      # 0 at focus, grows away from it
    coc = np.clip(coc, 0, 1.0)
    coc = _blur(coc.astype(np.float32), 2.0)
    b1 = _blur(rgb, 2.2)
    b2 = _blur(rgb, 6.0)
    w1 = np.clip(coc * 2.0, 0, 1)[..., None]
    w2 = np.clip(coc * 2.0 - 1.0, 0, 1)[..., None]
    out = rgb * (1 - w1) + b1 * w1
    return out * (1 - w2) + b2 * w2


def bloom(rgb, gain=0.12, thresh=0.9):
    lum = rgb.mean(-1, keepdims=True)
    bright = rgb * np.clip((lum - thresh) / (lum + 1e-4), 0, None)
    acc = np.zeros_like(rgb)
    cur = bright
    h, w = rgb.shape[:2]
    weights = (0.35, 0.3, 0.22, 0.18, 0.14)
    for i, wgt in enumerate(weights):
        cur = cv2.resize(cur, (max(cur.shape[1] // 2, 1), max(cur.shape[0] // 2, 1)), interpolation=cv2.INTER_AREA)
        bl = _blur(cur, 1.6)
        acc += cv2.resize(bl, (w, h), interpolation=cv2.INTER_LINEAR) * wgt
    return rgb + acc * gain


def streak(rgb, gain=0.05, thresh=2.5, tint=(0.62, 0.5, 1.0)):
    lum = rgb.max(-1)
    bright = np.clip(lum - thresh, 0, 40)[..., None] * np.array(tint, np.float32)
    small = cv2.resize(bright, (rgb.shape[1] // 4, rgb.shape[0] // 4), interpolation=cv2.INTER_AREA)
    k = 151
    kern = np.exp(-np.abs(np.arange(k) - k // 2) / 18.0).astype(np.float32)
    kern /= kern.sum()
    s = cv2.filter2D(small, -1, kern[None, :], borderType=cv2.BORDER_CONSTANT)
    s = cv2.resize(s, (rgb.shape[1], rgb.shape[0]), interpolation=cv2.INTER_LINEAR)
    return rgb + s * gain * 6.0


_VIG = {}


def vignette(h, w, amt=0.32):
    key = (h, w, amt)
    if key not in _VIG:
        y, x = np.mgrid[0:h, 0:w].astype(np.float32)
        r = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2 * 0.75)
        _VIG[key] = (1.0 - amt * np.clip(r - 0.35, 0, None) ** 1.6)[..., None].astype(np.float32)
    return _VIG[key]


def chroma(img, px=1.6):
    h, w = img.shape[:2]
    out = img.copy()
    for ch, s in ((0, 1.0 + px / w * 2), (2, 1.0 - px / w * 2)):
        M = np.array([[s, 0, (1 - s) * w / 2], [0, s, (1 - s) * h / 2]], np.float32)
        out[..., ch] = cv2.warpAffine(img[..., ch], M, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return out


def grade(y):
    """Display-referred grade: violet shadows, a touch of contrast, gentle highlight rolloff."""
    lum = (y * np.array([0.2126, 0.7152, 0.0722], np.float32)).sum(-1, keepdims=True)
    sh = np.clip(1.0 - lum * 3.0, 0, 1)
    y = y + sh * np.array([0.010, 0.004, 0.022], np.float32)          # lifted violet blacks
    y = np.clip(y, 0, 1)
    y = y * y * (3 - 2 * y) * 0.25 + y * 0.75                           # mild S-curve
    sat = 1.06
    lum = (y * np.array([0.2126, 0.7152, 0.0722], np.float32)).sum(-1, keepdims=True)
    return np.clip(lum + (y - lum) * sat, 0, 1)


def film_look(img, focus, dof=1.0, exposure=1.0, bloom_gain=0.12, streak_gain=0.05, out_size=(OUT_W, OUT_H)):
    """img: (h, w, 4) float renderer output. Returns uint8 sRGB (OUT_H, OUT_W, 3)."""
    rgb = np.nan_to_num(img[..., :3].astype(np.float32), nan=0.0, posinf=40.0, neginf=0.0)
    rgb = np.clip(rgb, 0, 48.0)
    depth = np.nan_to_num(img[..., 3].astype(np.float32), nan=1000.0, posinf=1000.0)
    rgb = depth_of_field(rgb, depth, focus, dof * 0.9)
    rgb = cv2.resize(rgb, out_size, interpolation=cv2.INTER_CUBIC)
    rgb = np.clip(rgb, 0, 48.0)
    rgb = bloom(rgb, bloom_gain)
    rgb = streak(rgb, streak_gain)
    rgb = rgb * exposure * vignette(out_size[1], out_size[0])
    y = srgb(aces(rgb))
    y = grade(y.astype(np.float32))
    y = chroma(y)
    return (np.clip(y, 0, 1) * 255 + 0.5).astype(np.uint8)
