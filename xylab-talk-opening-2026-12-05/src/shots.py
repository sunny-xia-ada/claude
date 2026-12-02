"""Per-shot uniforms for the raymarched shots. Each function takes the shot's local
time in seconds and returns the shader uniforms."""
import math

import numpy as np

import robot3d as rb
from core import clamp01, ease_in_out, ease_out, lerp, smooth


def robots_uni(robs):
    J = np.zeros((48, 3)); B = np.zeros((3, 4)); F = np.zeros((3, 3)); S = np.zeros(3)
    for k, (j, fwd, s) in enumerate(robs):
        J[k * 16:(k + 1) * 16] = j
        c = j.mean(0)
        B[k, :3] = c
        B[k, 3] = np.max(np.linalg.norm(j - c, axis=1)) + 0.3 * s
        F[k] = fwd
        S[k] = s
    return dict(nRob=len(robs), J=J, robB=B, robFwd=F, robS=S)


def lights(Ls):
    pos = np.zeros((4, 3)); d = np.zeros((4, 3)); col = np.zeros((4, 3)); cone = np.zeros((4, 2)); vol = np.zeros(4)
    for i, (p, tg, c, ang_o, ang_i, v) in enumerate(Ls):
        pos[i] = p
        dd = np.array(tg, float) - np.array(p, float)
        d[i] = dd / np.linalg.norm(dd)
        col[i] = c
        cone[i] = (math.cos(math.radians(ang_o)), math.cos(math.radians(ang_i)))
        vol[i] = v
    return dict(nL=len(Ls), Lpos=pos, Ldir=d, Lcol=col, Lcone=cone, Lvol=vol)


def params(*vals):
    a = np.zeros(16, "f4")
    a[:len(vals)] = vals
    return a


def cam(pos, ta, f=2.0, roll=0.0):
    return dict(camPos=tuple(pos), camTa=tuple(ta), camF=f, camRoll=roll)


def l3(a, b, k):
    return tuple(a[i] + (b[i] - a[i]) * k for i in range(3))


def fwd_of(yaw):
    return np.array([math.sin(yaw), 0.0, math.cos(yaw)])


# ------------------------------------------------------------------ shots
# Each entry: scene name, uniform function, focus distance function (for depth of field), exposure
def walk(t):
    """Humanoid robot walks onto a dark stage into the spotlight, stops and waves."""
    stop = 4.3
    T = 1.1
    x0 = -4.0
    v = 4 * (rb.LEN["th"] + rb.LEN["sh"]) * math.sin(math.radians(24)) / T * 0.92

    def x_at(tt):
        tt = min(tt, stop)
        over = max(0.0, tt - (stop - 0.7))
        return x0 + v * (tt - 0.5 * over * over / 0.7)

    x = x_at(t)
    if t < stop:
        amt = 1.0 - smooth(stop - 0.7, stop, t)
        p = rb.walk(t * 2 * math.pi / T, amt)
        yaw = math.pi / 2
    else:
        k = smooth(stop, stop + 0.8, t)
        p = rb.blend(rb.walk(stop * 2 * math.pi / T, 0.0), rb.wave(smooth(stop + 0.5, stop + 1.3, t)), smooth(stop, stop + 0.5, t))
        p["rfa"] = (p["rfa"][0] + 12 * math.sin((t - stop) * 9.0) * smooth(stop + 1.0, stop + 1.4, t), p["rfa"][1])
        yaw = lerp(math.pi / 2, 0.25, ease_in_out(k))
    J = rb.fk(p, pos=(x, 0, 0), yaw=yaw)
    u = robots_uni([(J, fwd_of(yaw), 1.0)])
    u.update(lights([((0.6, 7, 1.0), (0.6, 0, 0), (4.4, 3.8, 6.5), 14, 7, 0.02),
                     ((-4.0, 7, -6), (1.0, 0.0, 0.5), (6, 3.8, 12), 9, 4, 0.05),
                     ((4.5, 7, -6), (-0.5, 0.0, 0.5), (6.5, 5.5, 9), 9, 4, 0.045),
                     ((4, 1.6, 4), (0, 1.2, 0), (0.25, 0.22, 0.35), 40, 20, 0.0)]))
    k = ease_in_out(t / 7.2)
    u.update(cam(l3((2.6, 0.55, 5.4), (2.0, 0.95, 4.9), k), l3((-0.6, 1.0, 0), (0.7, 1.12, 0), k), 2.3))
    u.update(dict(fogD=0.03, fogC=(0.006, 0.005, 0.012), volShadow=1.0, T=t, P=params(-9.0, 0.05, 0, 1.0, 0, 1.2)))
    return u


def walk_focus(t):
    return 5.0


def kungfu(t):
    """Three chrome robots run a kung-fu routine, every move on the beat."""
    robs = []
    for k, (x, z, s, dl) in enumerate(((0.0, 0.0, 1.0, 0.0), (-1.9, -1.6, 0.95, 0.06), (1.9, -1.6, 0.95, 0.06))):
        p = rb.kungfu(t, 0.6, dl)
        yaw = 0.0
        J = rb.fk(p, pos=(x, 0, z), yaw=yaw, scale=s)
        robs.append((J, fwd_of(yaw), s))
    u = robots_uni(robs)
    hit = max(0.0, 1.0 - ((t % 0.6) / 0.25)) if 0.6 <= t < 6.6 else 0.0
    u.update(lights([((0, 7.5, 2.0), (0, 0, -0.5), (3.6, 3.0, 5.6), 24, 14, 0.015),
                     ((-5, 6, -6), (0.0, 0.5, -0.5), (7, 3.5, 13), 10, 4, 0.05),
                     ((5, 6, -6), (0.0, 0.5, -0.5), (7, 5.5, 10), 10, 4, 0.05),
                     ((0, 2.5, 6), (0, 1.0, 0), (0.6 + 1.2 * hit, 0.5 + 1.0 * hit, 0.9 + 1.6 * hit), 35, 15, 0.0)]))
    a = lerp(-0.42, 0.30, ease_in_out(t / 7.2))
    r = lerp(6.4, 5.6, t / 7.2)
    pos = (math.sin(a) * r, lerp(0.9, 1.25, t / 7.2), math.cos(a) * r)
    u.update(cam(pos, (0.0, 0.95, -0.6), 2.0, roll=0.02 * math.sin(t * 0.7)))
    u.update(dict(fogD=0.03, fogC=(0.006, 0.005, 0.012), volShadow=1.0, T=t,
                  P=params(-10.0, 0.04, 2.0, 1.0, 0.6 + 0.5 * hit, 1.0)))
    return u


def kungfu_focus(t):
    return 5.8


def dome(t):
    """The giant LED sphere at night; its picture fills in from the top."""
    k = ease_in_out(t / 7.2)
    pos = l3((-9.0, 0.55, 27.0), (-4.0, 1.3, 17.5), k)
    ta = l3((0.0, 5.2, 0.0), (0.3, 6.6, 0.0), k)
    u = cam(pos, ta, 1.55, lerp(-0.03, 0.01, k))
    u.update(lights([]))
    u.update(dict(nRob=0, fogD=0.02, fogC=(0.012, 0.008, 0.026), volShadow=0.0, T=t,
                  P=params(smooth(0.8, 5.6, t), 1.4, 0.3 * t)))
    return u


def dome_focus(t):
    return 26.0


def drone(t):
    """A delivery drone flies the corridor between towers, parcel hanging on its line."""
    z = lerp(-20.0, 30.0, t / 4.8)
    y = 21.0 + 0.4 * math.sin(t * 1.3)
    x = 0.6 * math.sin(t * 0.7)
    u = dict(P=params(x, y, z, 0.0, 0.10, t * 40.0, 1.6), T=t)
    k = t / 4.8
    cp = (x + lerp(3.2, 2.0, k), y + lerp(1.4, 0.4, k), z - lerp(6.0, 4.2, k))
    u.update(cam(cp, (x, y - 0.6, z + 1.5), 1.9, roll=-0.06))
    u.update(lights([((x, y - 0.2, z), (x, 0.0, z + 2.0), (3.0, 2.6, 4.5), 16, 6, 0.06)]))
    u.update(dict(nRob=0, fogD=0.02, fogC=(0.016, 0.010, 0.034), volShadow=0.0))
    return u


def drone_focus(t):
    return 6.5


def scan(t):
    """A figure turns on a turntable; a laser plane sweeps down and a garment forms."""
    yaw = 0.35 * t - 0.4
    p = rb.pose(lua=(-14, 0), lfa=(-8, 6), rua=(14, 0), rfa=(8, 6), lth=(-4, 0), lsh=(-2, 0), rth=(4, 0), rsh=(2, 0))
    J = rb.fk(p, pos=(0, 0.1, 0), yaw=yaw)
    u = robots_uni([(J, fwd_of(yaw), 1.0)])
    sy = lerp(1.95, 0.25, ease_in_out((t - 0.4) / 3.6))
    u.update(dict(P=params(sy, 1.0 * (1 - smooth(4.2, 4.7, t)), 1.0, yaw), T=t))
    k = ease_in_out(t / 4.8)
    a = lerp(0.35, 0.05, k)
    u.update(cam((math.sin(a) * 4.3, lerp(1.45, 1.15, k), math.cos(a) * 4.3), (0.0, 1.0, 0.0), 1.8))
    u.update(lights([((2.5, 4.5, 3.0), (0, 1.0, 0), (3.2, 3.0, 3.6), 22, 10, 0.01),
                     ((-3.0, 3.5, -3.0), (0, 1.2, 0), (4.0, 2.8, 7.0), 18, 8, 0.02),
                     ((3.0, 2.0, -3.0), (0, 1.0, 0), (2.0, 2.0, 2.4), 20, 8, 0.0)]))
    u.update(dict(fogD=0.03, fogC=(0.006, 0.005, 0.012), volShadow=0.0))
    return u


def scan_focus(t):
    return 4.0


def house(t):
    """A house at night; through the window the home robot folds a cloth."""
    fold = 0.5 + 0.5 * math.sin(t * 1.6)
    p = rb.pose(lua=(-20, 40), lfa=(10 + 25 * fold, 70), rua=(20, 40), rfa=(-10 - 25 * fold, 70),
                lth=(-6, 0), lsh=(-4, 0), rth=(6, 0), rsh=(4, 0), tor_b=8 + 4 * fold, head_a=0)
    yaw = 0.35
    J = rb.fk(p, pos=(-0.4, 0.3, 0.6), yaw=yaw)
    u = robots_uni([(J, fwd_of(yaw), 1.0)])
    k = ease_in_out(t / 4.8)
    u.update(cam(l3((4.2, 1.2, 14.0), (0.9, 1.45, 7.6), k), l3((-0.6, 1.7, 0.0), (-0.5, 1.4, 0.4), k), 1.9))
    u.update(lights([((-0.2, 2.28, -0.6), (-0.2, 0.0, 0.3), (6.0, 5.0, 5.6), 70, 40, 0.0),
                     ((1.6, 2.2, 1.9), (-0.5, 0.8, 0.6), (2.0, 1.7, 2.0), 50, 25, 0.0),
                     ((8, 9, 12), (0, 0, 0), (0.25, 0.25, 0.5), 25, 15, 0.0)]))
    u.update(dict(fogD=0.02, fogC=(0.012, 0.009, 0.025), volShadow=0.0, T=t, P=params(1.0, 1.0, 1.0)))
    return u


def house_focus(t):
    return lerp(14.0, 7.6, ease_in_out(t / 4.8))


def road(t):
    """A driverless car on a wet street at night; lidar rings sweep out over the road."""
    k = t / 4.8
    z = lerp(0.0, 26.0, k)
    u = dict(P=params(z, t * 2.0, 1.0, 1.8), T=t)
    e = ease_in_out(k)
    cp = (1.8 + lerp(5.2, 3.2, e), lerp(3.4, 1.5, e), z + lerp(10.0, 6.2, e))
    ta = np.array((1.8, lerp(0.3, 0.75, e), z + lerp(0.5, 0.0, e)))
    # pan left so the car sits right of centre, clear of the caption block on the left
    fw = ta - np.array(cp)
    rt = np.array((-fw[2], 0.0, fw[0]))
    rt /= np.linalg.norm(rt)
    ta = ta - rt * (lerp(0.27, 0.55, e) / 1.75) * np.linalg.norm(fw)
    u.update(cam(cp, tuple(ta), 1.75, roll=lerp(0.04, 0.0, e)))
    u.update(lights([((1.8 - 0.55, 0.65, z + 2.3), (1.8 - 0.8, 0.0, z + 16.0), (2.4, 2.3, 2.7), 20, 9, 0.012),
                     ((1.8 + 0.55, 0.65, z + 2.3), (1.8 + 0.8, 0.0, z + 16.0), (2.4, 2.3, 2.7), 20, 9, 0.012),
                     ((1.8, 7.0, z - 3.0), (1.8, 0.0, z), (0.7, 0.55, 1.2), 32, 14, 0.0)]))
    u.update(dict(nRob=0, fogD=0.022, fogC=(0.014, 0.009, 0.03), volShadow=0.0))
    return u


def road_focus(t):
    return lerp(11.0, 7.0, ease_in_out(t / 4.8))


def portal(t):
    """A floating AI chat bubble; light streams from it into a doorway."""
    a = lerp(-0.20, 0.18, ease_in_out(t / 14.4))
    r = lerp(11.5, 10.0, t / 14.4)
    pos = (0.6 + math.sin(a) * r, lerp(2.1, 2.5, t / 14.4), 3.0 + math.cos(a) * r)
    u = cam(pos, (1.0, 1.7, -3.0), 1.9)
    u.update(lights([((-2.2, 6.0, 2.5), (-2.2, 2.0, 0.0), (3.0, 2.6, 4.4), 20, 10, 0.02),
                     ((5.2, 5.0, -6.0), (5.2, 0.0, -9.0), (2.0, 1.6, 3.6), 25, 12, 0.03)]))
    u.update(dict(nRob=0, fogD=0.03, fogC=(0.006, 0.005, 0.012), volShadow=0.0, T=t,
                  P=params(t * 0.9, smooth(1.0, 3.0, t), smooth(0.5, 2.5, t), 1.0)))
    return u


def portal_focus(t):
    return 10.5


def blocks(t):
    """A field of blocks, one per job; some sink away, more rise up and light."""
    k = ease_in_out(t / 14.4)
    pos = l3((-8.0, 4.2, 11.0), (-3.5, 2.4, 6.5), k)
    u = cam(pos, l3((2.0, 0.4, -3.0), (2.5, 1.1, -4.0), k), 2.2, lerp(0.03, -0.02, k))
    u.update(lights([((-6, 14, 6), (2, 0, -3), (2.4, 2.2, 3.0), 35, 20, 0.0),
                     ((10, 6, -12), (2, 0, -3), (2.6, 1.8, 5.2), 30, 15, 0.02)]))
    u.update(dict(nRob=0, fogD=0.05, fogC=(0.008, 0.006, 0.016), volShadow=0.0, T=t,
                  P=params(smooth(1.0, 7.5, t), 1.0)))
    return u


def blocks_focus(t):
    return lerp(13.0, 9.0, ease_in_out(t / 14.4))


SHOTS = {
    "walk": ("stage", walk, walk_focus),
    "kungfu": ("stage", kungfu, kungfu_focus),
    "dome": ("dome", dome, dome_focus),
    "drone": ("city", drone, drone_focus),
    "scan": ("scan", scan, scan_focus),
    "house": ("house", house, house_focus),
    "road": ("road", road, road_focus),
    "portal": ("portal", portal, portal_focus),
    "blocks": ("blocks", blocks, blocks_focus),
}


for _k, (_sc, _fn, _fo) in SHOTS.items():
    globals()["SCENE_" + _k] = _sc
