"""Poses and forward kinematics for the chrome humanoid robots.

A pose gives each limb a direction as two angles in degrees:
  a: swing in the robot's frontal plane, from straight down toward the robot's +x side
  b: swing toward the robot's front (+z)
Joint order (16): pelvis, chest, neck, head, Lsho, Lelb, Lwri, Rsho, Relb, Rwri,
                  Lhip, Lkne, Lank, Rhip, Rkne, Rank.  ("L" is the robot's -x side.)
"""
import math

import numpy as np

LEN = dict(spine=0.36, neck=0.14, head=0.17, sho=0.20, hip=0.105, ua=0.30, fa=0.28, th=0.45, sh=0.45, ank=0.065)


def d(a, b):
    a, b = math.radians(a), math.radians(b)
    return np.array([math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b)])


BASE = dict(tor_a=0.0, tor_b=0.0, head_a=0.0, head_yaw=0.0,
            lua=(-12, 0), lfa=(-8, 10), rua=(12, 0), rfa=(8, 10),
            lth=(-4, 0), lsh=(-3, 0), rth=(4, 0), rsh=(3, 0))


def pose(**kw):
    p = dict(BASE)
    p.update(kw)
    return p


def blend(p, q, k):
    out = {}
    for key in p:
        a, b = p[key], q[key]
        if isinstance(a, tuple):
            out[key] = (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)
        else:
            out[key] = a + (b - a) * k
    return out


def rot_y(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def fk(p, pos=(0.0, 0.0, 0.0), yaw=0.0, scale=1.0, ground=0.0):
    """Joint positions (16, 3) in world space. yaw turns the robot about +y
    (yaw 0: robot faces +z). The lowest ankle is put on the ground."""
    L = LEN
    J = np.zeros((16, 3))
    up = -d(p["tor_a"], -p["tor_b"])  # torso leans like a limb pointing up
    J[0] = (0, 0, 0)
    J[1] = J[0] + up * L["spine"]
    J[2] = J[1] + up * L["neck"]
    hup = -d(p["tor_a"] + p["head_a"], -p["tor_b"])
    J[3] = J[2] + hup * L["head"]
    # shoulders / hips across the torso's frontal plane
    side = np.array([math.cos(math.radians(p["tor_a"])), math.sin(math.radians(p["tor_a"])), 0.0])
    J[4] = J[1] + up * 0.10 - side * L["sho"]
    J[7] = J[1] + up * 0.10 + side * L["sho"]
    J[5] = J[4] + d(*p["lua"]) * L["ua"]
    J[6] = J[5] + d(*p["lfa"]) * L["fa"]
    J[8] = J[7] + d(*p["rua"]) * L["ua"]
    J[9] = J[8] + d(*p["rfa"]) * L["fa"]
    J[10] = J[0] - np.array([L["hip"], 0, 0])
    J[13] = J[0] + np.array([L["hip"], 0, 0])
    J[11] = J[10] + d(*p["lth"]) * L["th"]
    J[12] = J[11] + d(*p["lsh"]) * L["sh"]
    J[14] = J[13] + d(*p["rth"]) * L["th"]
    J[15] = J[14] + d(*p["rsh"]) * L["sh"]
    J[:, 1] -= min(J[12, 1], J[15, 1]) - L["ank"]
    R = rot_y(yaw)
    J = (R @ J.T).T * scale + np.array(pos) + np.array([0, ground, 0])
    return J


# ------------------------------------------------------------------ kung fu (frontal poses)
READY = pose(lua=(-18, 8), lfa=(70, 40), rua=(18, 8), rfa=(-70, 40), lth=(-10, 0), lsh=(-6, 0),
             rth=(10, 0), rsh=(6, 0))
HORSE_FIST = pose(lua=(-22, 10), lfa=(80, 30), rua=(22, 10), rfa=(-80, 30),
                  lth=(-58, 8), lsh=(-12, 0), rth=(58, 8), rsh=(12, 0))
PUNCH_R = pose(lua=(-22, 10), lfa=(80, 30), rua=(86, 6), rfa=(90, 4),
               lth=(-58, 8), lsh=(-12, 0), rth=(58, 8), rsh=(12, 0), tor_a=-4)
PUNCH_L = pose(lua=(-86, 6), lfa=(-90, 4), rua=(22, 10), rfa=(-80, 30),
               lth=(-58, 8), lsh=(-12, 0), rth=(58, 8), rsh=(12, 0), tor_a=4)
PALMS = pose(lua=(-90, 15), lfa=(-95, 30), rua=(90, 15), rfa=(95, 30),
             lth=(-60, 8), lsh=(-12, 0), rth=(60, 8), rsh=(12, 0))
KICK_R = pose(lua=(-30, 30), lfa=(-170, 30), rua=(25, 30), rfa=(160, 30),
              lth=(-6, 0), lsh=(-4, 0), rth=(104, 0), rsh=(98, 0), tor_a=-24, head_a=10)
SWEEP_L = pose(lua=(-60, 20), lfa=(-100, 10), rua=(40, 40), rfa=(150, 40),
               lth=(-86, 0), lsh=(-94, 0), rth=(28, 30), rsh=(-24, -10), tor_a=8)
CRANE = pose(lua=(-128, 0), lfa=(-150, 0), rua=(128, 0), rfa=(150, 0),
             lth=(-4, 0), lsh=(-3, 0), rth=(70, 55), rsh=(6, -10), head_a=0)
FINAL = pose(lua=(-22, 10), lfa=(80, 30), rua=(84, 30), rfa=(86, 34),
             lth=(-62, 10), lsh=(-12, 0), rth=(62, 10), rsh=(12, 0), tor_a=-3)

KUNGFU_SEQ = [READY, PUNCH_R, PUNCH_L, PUNCH_R, PALMS, KICK_R, HORSE_FIST, SWEEP_L, READY, CRANE, CRANE, FINAL]


def kungfu(t, beat=0.6, delay=0.0):
    """Pose at time t (s from the start of the routine); each move lands on a beat."""
    t = t - delay
    if t <= 0:
        return KUNGFU_SEQ[0]
    i = int(t // beat)
    if i >= len(KUNGFU_SEQ) - 1:
        return KUNGFU_SEQ[-1]
    u = (t - i * beat) / 0.20  # snap into each move in 0.2 s, then hold
    from core import ease_out_back
    k = ease_out_back(min(1.0, u), 1.2)
    p = blend(KUNGFU_SEQ[i], KUNGFU_SEQ[i + 1], k)
    # a little breath during the hold
    br = 1.5 * math.sin(math.pi * min(1.0, (t - i * beat) / beat))
    p["tor_b"] = p["tor_b"] + 0.4 * br
    return p


# ------------------------------------------------------------------ walk (sagittal)
def walk(phase, amt=1.0):
    """Walk cycle. phase in radians; amt fades the stride in or out."""
    s = math.sin(phase)
    c = math.cos(phase)
    sw = 24.0 * amt
    def leg(ph):
        th = sw * math.sin(ph)
        knee = 38.0 * amt * max(0.0, math.sin(ph + 1.25)) ** 1.5 + 4.0
        return (0.0, th), (0.0, th - knee)
    lth, lsh = leg(phase)
    rth, rsh = leg(phase + math.pi)
    arm = 20.0 * amt
    return pose(lua=(-10, -arm * s), lfa=(-8, -arm * s + 18 * amt + 6), rua=(10, arm * s), rfa=(8, arm * s + 18 * amt + 6),
                lth=lth, lsh=lsh, rth=rth, rsh=rsh, tor_b=4.0 * amt + 1.0 * c * amt, head_a=0.0)


def wave(k):
    """Standing with the right arm raised to wave; k in 0..1."""
    base = pose(lth=(-5, 0), lsh=(-3, 0), rth=(5, 0), rsh=(3, 0))
    up = pose(lth=(-5, 0), lsh=(-3, 0), rth=(5, 0), rsh=(3, 0), rua=(120, 15), rfa=(165, 20))
    return blend(base, up, k)
