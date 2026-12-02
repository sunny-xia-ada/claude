"""OpenGL (moderngl) raymarcher host: compiles a scene shader and renders HDR frames
with several jittered subsamples per frame (anti-aliasing and motion blur)."""
import os

import moderngl
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
RM = os.path.join(HERE, "rm")

VS = """#version 330
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }"""


def _read(name):
    with open(os.path.join(RM, name)) as f:
        return f.read()


class Raymarcher:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.ctx = moderngl.create_standalone_context()
        self.tex = self.ctx.texture((w, h), 4, dtype="f4")
        self.fbo = self.ctx.framebuffer(color_attachments=[self.tex])
        self.vbo = self.ctx.buffer(np.array([-1, -1, 1, -1, -1, 1, 1, 1], "f4").tobytes())
        self.progs = {}

    def program(self, scene):
        if scene not in self.progs:
            src = _read("common_head.glsl") + "\n" + _read(f"scene_{scene}.glsl") + "\n" + _read("common_tail.glsl")
            prog = self.ctx.program(vertex_shader=VS, fragment_shader=src)
            vao = self.ctx.simple_vertex_array(prog, self.vbo, "p")
            self.progs[scene] = (prog, vao)
        return self.progs[scene]

    @staticmethod
    def _set(prog, name, val):
        if name not in prog:
            return
        u = prog[name]
        if isinstance(val, np.ndarray):
            arr = val.astype("f4")
            # arrays of vectors / scalars: write raw bytes, padded to the uniform's length
            need = u.array_length * u.dimension
            flat = arr.reshape(-1)
            if flat.size < need:
                flat = np.concatenate([flat, np.zeros(need - flat.size, "f4")])
            u.write(flat[:need].astype("f4").tobytes())
        elif isinstance(val, (list, tuple)):
            u.value = tuple(float(v) for v in val)
        elif isinstance(val, (int, np.integer)) and u.fmt.endswith("i"):
            u.value = int(val)
        else:
            u.value = val

    def render(self, scene, uniforms_at, t, samples=4, shutter=0.5, fps=30.0, seed=0):
        """uniforms_at(time) -> dict of uniforms. Returns float32 (h, w, 4): rgb + depth."""
        prog, vao = self.program(scene)
        self.fbo.use()
        acc = None
        # 4-rook subpixel pattern, spread across the shutter
        offs = [(0.375, 0.125), (0.875, 0.375), (0.125, 0.625), (0.625, 0.875),
                (0.25, 0.25), (0.75, 0.75), (0.25, 0.75), (0.75, 0.25)]
        for s in range(samples):
            ts = t + (s / max(1, samples - 1) - 0.5) * shutter / fps if samples > 1 else t
            uni = uniforms_at(ts)
            uni["R"] = (float(self.w), float(self.h))
            ox, oy = offs[s % len(offs)]
            uni["jit"] = (ox - 0.5, oy - 0.5)
            uni["seed"] = float(seed * 17 + s * 3.1)
            for k, v in uni.items():
                self._set(prog, k, v)
            vao.render(moderngl.TRIANGLE_STRIP)
            img = np.frombuffer(self.fbo.read(components=4, dtype="f4"), "f4").reshape(self.h, self.w, 4)
            if acc is None:
                acc = img.astype(np.float32).copy()
                depth = img[..., 3].copy()
            else:
                acc += img
                depth = np.minimum(depth, img[..., 3])
        acc /= samples
        acc[..., 3] = depth
        return acc[::-1].copy()  # GL origin is bottom-left
