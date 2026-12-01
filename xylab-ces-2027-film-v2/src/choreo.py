"""Poses of the sculpture: the two loops of the XYLab mark, and the pair
of wings they open into (each wing a fan of Möbius blades)."""
import math
import numpy as np
from twin import (WING_A, WING_B, WING_OPEN, rot_x, rot_y, rot_z, euler_xyz, translate,
                  scale, quat_from_mat, mat_from_quat, slerp)

# the mark, as arranged on the XYLab site (logo pose)
MA_LOGO = translate(0.44, 0.32, 0.03) @ euler_xyz(-0.32, 0.28, 0.72)
MB_LOGO = rot_z(math.pi) @ translate(0.44, 0.32, 0.03) @ euler_xyz(-0.32, 0.28, 0.72)

# each wing: (angle above horizontal, length, depth offset, blade width)
FAN = [(1.06, 1.62, 0.000, 0.30), (0.64, 1.34, -0.045, 0.27), (0.22, 1.06, -0.090, 0.24)]
ROOT = (0.04, -0.30, 0.0)
DIH = 0.22


def blade_params(L, wid, side):
    w = dict(WING_OPEN)
    w["L"], w["wid"] = L, wid
    if side < 0:
        w["bendW"] = -w["bendW"]
    return w


def blade_mat(theta, L, dz, side, dih=DIH, flap=0.0):
    """Model matrix of one blade: its root at ROOT (mirrored for side -1)."""
    root_local = np.array([-0.45 * L, 0.0, 0.0])
    if side > 0:
        R = rot_y(-(dih + flap)) @ rot_z(theta)
        root = np.array([ROOT[0], ROOT[1], ROOT[2] + dz])
    else:
        R = rot_y(math.pi + dih + flap) @ rot_z(theta)
        root = np.array([-ROOT[0], ROOT[1], ROOT[2] + dz])
    T = root - R[:3, :3] @ root_local
    return translate(*T) @ R


def interp(Ma, Mb, k, sa=1.0, sb=1.0):
    R = mat_from_quat(slerp(quat_from_mat(Ma), quat_from_mat(Mb), k))
    T = Ma[:3, 3] + (Mb[:3, 3] - Ma[:3, 3]) * k
    return translate(*T) @ R @ scale(sa + (sb - sa) * k)


def sculpture(k, fan, t=0.0, flow=0.0, flap=0.0, rig=None, thick=0.045):
    """k: 0 = the two loops of the mark .. 1 = two open wings.
    fan: 0 = one blade per wing .. 1 = the fan fully open.
    rig: optional matrix applied to the whole sculpture."""
    rig = np.eye(4) if rig is None else rig
    out = []
    th0, L0, _, w0 = FAN[0]
    for side, o, M0, s0 in ((1, WING_A, MA_LOGO, 1.0), (-1, WING_B, MB_LOGO, 0.92)):
        Mw = blade_mat(th0, L0, 0.0, side, flap=flap)
        out.append((o, rig @ interp(M0, Mw, k, s0, 1.0), flow, thick, blade_params(L0, w0, side), k))
    if fan > 0.0:
        for i, (th, L, dz, wd) in enumerate(FAN[1:], start=1):
            f = min(1.0, max(0.0, (fan - 0.12 * (i - 1)) / (1.0 - 0.12)))
            f = f * f * (3 - 2 * f)
            ang = th0 + (th - th0) * f
            for side, o in ((1, WING_A), (-1, WING_B)):
                Mw = blade_mat(ang, L0 + (L - L0) * f, dz, side, flap=flap * (1.0 - 0.25 * i))
                out.append((o, rig @ Mw, flow, thick * 0.9, blade_params(L0 + (L - L0) * f, wd, side), 1.0))
    return out
