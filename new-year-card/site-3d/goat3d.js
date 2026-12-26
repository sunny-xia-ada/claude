/*
 * A soft 3D baby goat modelled on Yidan's XYLab paintings:
 * pink curly wool, gold ribbed horns, big glossy eyes, orchids and ribbons.
 * Procedural model + procedural animation (wake-up, stretch, stand, walk with planted feet,
 * idle blinks and ear/tail follow-through, look up, lie down to sleep).
 * Rendered with three.js (bundled in ./vendor) into a transparent canvas over the painted ground.
 */
import * as THREE from './vendor/three.module.min.js';

// ---------- helpers ----------
const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const easeInOut = (t) => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// smooth 3D value noise
function hash3(x, y, z) { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const c = (dx, dy, dz) => hash3(xi + dx, yi + dy, zi + dz);
  const x00 = lerp(c(0, 0, 0), c(1, 0, 0), u), x10 = lerp(c(0, 1, 0), c(1, 1, 0), u);
  const x01 = lerp(c(0, 0, 1), c(1, 0, 1), u), x11 = lerp(c(0, 1, 1), c(1, 1, 1), u);
  return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w) * 2 - 1;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// merge geometries (non-indexed) keeping position, normal and color
function merge(geos) {
  const parts = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  let n = 0; parts.forEach((g) => { n += g.attributes.position.count; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  let o = 0;
  parts.forEach((g) => {
    const p = g.attributes.position, q = g.attributes.normal, c = g.attributes.color;
    for (let i = 0; i < p.count; i++) {
      pos.set([p.getX(i), p.getY(i), p.getZ(i)], (o + i) * 3);
      nor.set([q.getX(i), q.getY(i), q.getZ(i)], (o + i) * 3);
      col.set(c ? [c.getX(i), c.getY(i), c.getZ(i)] : [1, 1, 1], (o + i) * 3);
    }
    o += p.count;
  });
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  m.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  m.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return m;
}
function tint(geo, fn) {
  const p = geo.attributes.position, c = new Float32Array(p.count * 3), col = new THREE.Color();
  for (let i = 0; i < p.count; i++) { fn(col, p.getX(i), p.getY(i), p.getZ(i)); c.set([col.r, col.g, col.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return geo;
}

// ---------- materials ----------
function makeMaterials() {
  const wool = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.92, sheen: 1, sheenColor: new THREE.Color('#fff4f6'), sheenRoughness: 0.45 });
  const curl = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.8, sheen: 1, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: 0.35 });
  const skin = new THREE.MeshPhysicalMaterial({ color: '#fde8e8', roughness: 0.62, sheen: 0.7, sheenColor: new THREE.Color('#ffdfe6'), sheenRoughness: 0.5 });
  const muzzle = new THREE.MeshPhysicalMaterial({ color: '#f9d6d8', roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color('#ffd6de') });
  const earIn = new THREE.MeshPhysicalMaterial({ color: '#f3a7b4', roughness: 0.6, sheen: 0.4, sheenColor: new THREE.Color('#ffd0da') });
  const nose = new THREE.MeshPhysicalMaterial({ color: '#ec8e9d', roughness: 0.35, clearcoat: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: '#4a1f2a', roughness: 0.6 });
  const eye = new THREE.MeshPhysicalMaterial({ color: '#2b1712', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.4 });
  const iris = new THREE.MeshPhysicalMaterial({ color: '#5b3427', roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.85 });
  const spark = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const horn = new THREE.MeshPhysicalMaterial({ color: '#d8ad62', metalness: 0.45, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25, vertexColors: true });
  const hoof = new THREE.MeshPhysicalMaterial({ color: '#9a6556', roughness: 0.4, clearcoat: 0.4 });
  const leg = new THREE.MeshPhysicalMaterial({ color: '#f8dcdc', roughness: 0.65, sheen: 0.6, sheenColor: new THREE.Color('#ffe0e6') });
  const blush = new THREE.MeshBasicMaterial({ color: '#f59bb0', transparent: true, opacity: 0.32, depthWrite: false });
  const petal = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.45, sheen: 0.8, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide, clearcoat: 0.25 });
  const leaf = new THREE.MeshPhysicalMaterial({ color: '#6aa55a', roughness: 0.4, clearcoat: 0.4, side: THREE.DoubleSide });
  const ribbonA = new THREE.MeshPhysicalMaterial({ color: '#2f3f68', roughness: 0.35, sheen: 1, sheenColor: new THREE.Color('#9fb3e8'), side: THREE.DoubleSide });
  const ribbonB = new THREE.MeshPhysicalMaterial({ color: '#7d2537', roughness: 0.35, sheen: 1, sheenColor: new THREE.Color('#e89aaa'), side: THREE.DoubleSide });
  return { wool, curl, skin, muzzle, earIn, nose, dark, eye, iris, spark, horn, hoof, leg, blush, petal, leaf, ribbonA, ribbonB };
}

// ---------- model ----------
const L1 = 0.145, L2 = 0.14, HOOF = 0.036;
const HIP = { f: [0.2, -0.1], h: [-0.21, -0.09] }; // body-space x, y of hips
const SIDE = 0.105;

function ellipsoidPoints(n, a, b, c, filter, r) {
  // even-ish points on an ellipsoid surface with their normals
  const out = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2, rad = Math.sqrt(1 - y * y), th = g * i + r() * 0.3;
    const ux = Math.cos(th) * rad, uz = Math.sin(th) * rad;
    if (filter && !filter(ux, y, uz)) continue;
    const p = new THREE.Vector3(ux * a, y * b, uz * c);
    const nrm = new THREE.Vector3(ux / a, y / b, uz / c).normalize();
    out.push([p, nrm]);
  }
  return out;
}
function curlMesh(geo, mat, pts, sMin, sMax, r, colors, push) {
  const m = new THREE.InstancedMesh(geo, mat, pts.length);
  const q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1), tw = new THREE.Quaternion(), s = new THREE.Vector3(), mtx = new THREE.Matrix4(), col = new THREE.Color();
  pts.forEach(([p, n], i) => {
    q.setFromUnitVectors(z, n);
    tw.setFromAxisAngle(z, r() * TAU); q.multiply(tw);
    const k = lerp(sMin, sMax, r());
    s.set(k, k, k * 0.8);
    mtx.compose(p.clone().addScaledVector(n, push || 0), q, s);
    m.setMatrixAt(i, mtx);
    col.set(colors[(r() * colors.length) | 0]);
    m.setColorAt(i, col);
  });
  m.castShadow = true;
  return m;
}
function lumpyEllipsoid(a, b, c, amp, freq, seg, colorFn, seed) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7));
  const p = g.attributes.position, v = new THREE.Vector3();
  const o = (seed || 0) * 13.1;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + amp * (noise3(v.x * freq + o, v.y * freq, v.z * freq) * 0.7 + noise3(v.x * freq * 2.3, v.y * freq * 2.3 + o, v.z * freq * 2.3) * 0.3);
    p.setXYZ(i, v.x * a * k, v.y * b * k, v.z * c * k);
  }
  g.computeVertexNormals();
  if (colorFn) tint(g, colorFn);
  return g;
}
function taperedTube(points, r0, r1, ridges, seg) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curve, seg || 48, 1, 12, false);
  const p = g.attributes.position, uv = g.attributes.uv, v = new THREE.Vector3();
  const col = new Float32Array(p.count * 3), c = new THREE.Color();
  const frames = curve.computeFrenetFrames(seg || 48, false);
  for (let i = 0; i < p.count; i++) {
    const t = uv.getX(i);
    const idx = Math.round(t * (seg || 48));
    const center = curve.getPointAt(t);
    v.fromBufferAttribute(p, i).sub(center);
    const rib = 1 + 0.2 * Math.pow(Math.abs(Math.sin(t * Math.PI * ridges)), 2.5);
    const r = lerp(r0, r1, Math.pow(t, 0.9)) * rib;
    v.normalize().multiplyScalar(r).add(center);
    p.setXYZ(i, v.x, v.y, v.z);
    const k = 0.5 + 0.5 * Math.pow(Math.abs(Math.sin(t * Math.PI * ridges)), 2);
    c.setRGB(lerp(0.78, 1.0, k * 0.6 + t * 0.3), lerp(0.62, 0.86, k * 0.5 + t * 0.4), lerp(0.4, 0.66, k * 0.4 + t * 0.4));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
function ringletGeometry() {
  // a little ringlet: a conical spiral tube, about 1.3 turns
  const pts = [];
  for (let i = 0; i <= 18; i++) { const t = i / 18, a = t * TAU * 1.3, rr = lerp(1, 0.35, t); pts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, t * 0.7)); }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 15, 0.36, 5, false);
  g.computeVertexNormals();
  return g;
}
function orchidGeometry() {
  // five petals + a lip, white-pink with a blush toward the centre
  const petals = [];
  const petalShape = (len, wid) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.bezierCurveTo(wid, len * 0.2, wid * 0.9, len * 0.95, 0, len); s.bezierCurveTo(-wid * 0.9, len * 0.95, -wid, len * 0.2, 0, 0);
    return s;
  };
  const add = (len, wid, ang, cup) => {
    const g = new THREE.ShapeGeometry(petalShape(len, wid), 6);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setZ(i, cup * (x * x * 6 + y * y * 1.2)); }
    g.computeVertexNormals();
    tint(g, (c, x, y) => { const t = clamp(Math.hypot(x, y) / len, 0, 1); c.setRGB(lerp(0.9, 1, t), lerp(0.3, 0.8, t), lerp(0.48, 0.86, t)); });
    g.rotateZ(ang);
    petals.push(g);
  };
  add(1.0, 0.42, 0, 0.12); add(0.95, 0.4, 2.45, 0.12); add(0.95, 0.4, -2.45, 0.12);
  add(0.92, 0.9, 1.25, 0.18); add(0.92, 0.9, -1.25, 0.18);
  const lip = new THREE.SphereGeometry(0.2, 10, 8); lip.scale(1, 0.85, 0.7); lip.translate(0, -0.16, 0.08);
  tint(lip, (c) => c.set('#f07e8a'));
  const heart = new THREE.SphereGeometry(0.11, 8, 6); heart.translate(0, 0.02, 0.12);
  tint(heart, (c) => c.set('#f6cf5c'));
  petals.push(lip, heart);
  return merge(petals);
}

function buildGoat(M) {
  const r = rng(2027);
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);

  // -- body wool --
  const woolCol = (c, x, y, z) => { const t = clamp((y + 0.27) / 0.54, 0, 1); c.setRGB(lerp(0.92, 0.99, t), lerp(0.56, 0.78, t), lerp(0.64, 0.82, t)); };
  const torso = new THREE.Mesh(lumpyEllipsoid(0.32, 0.235, 0.215, 0.12, 3.4, 56, woolCol, 1), M.wool);
  torso.castShadow = true; body.add(torso);
  const curlGeo = ringletGeometry();
  const puffGeo = new THREE.IcosahedronGeometry(1, 1);
  const curlCols = ['#fde2e8', '#fbd0db', '#f8c0cf', '#f4aec1', '#fff3f5', '#f09fb5', '#fce6ec', '#f7b8c8'];
  const puffCols = ['#f6c4d0', '#f2b1c2', '#f8d1db', '#ec9fb3'];
  const torsoPts = ellipsoidPoints(430, 0.33, 0.245, 0.225, (x, y) => y > -0.75, r);
  body.add(curlMesh(curlGeo, M.curl, torsoPts, 0.042, 0.06, r, curlCols, 0.004));
  body.add(curlMesh(puffGeo, M.curl, ellipsoidPoints(220, 0.32, 0.235, 0.215, null, r), 0.04, 0.06, r, puffCols, 0.0));
  // chest wool bib and neck
  const neck = new THREE.Mesh(lumpyEllipsoid(0.15, 0.19, 0.15, 0.1, 3.5, 36, woolCol, 2), M.wool);
  neck.position.set(0.25, 0.1, 0); neck.rotation.z = -0.55; neck.castShadow = true; body.add(neck);
  const neckPts = ellipsoidPoints(170, 0.155, 0.195, 0.155, null, r).map(([p, n]) => [p.applyAxisAngle(new THREE.Vector3(0, 0, 1), -0.55).add(new THREE.Vector3(0.25, 0.1, 0)), n.applyAxisAngle(new THREE.Vector3(0, 0, 1), -0.55)]);
  body.add(curlMesh(curlGeo, M.curl, neckPts, 0.038, 0.052, r, curlCols, 0.004));

  // -- tail --
  const tail = new THREE.Group(); tail.position.set(-0.33, 0.08, 0); body.add(tail);
  const tailMesh = new THREE.Mesh(lumpyEllipsoid(0.06, 0.08, 0.055, 0.15, 5, 18, woolCol, 3), M.wool);
  tailMesh.position.set(-0.03, 0.04, 0); tailMesh.rotation.z = 0.6; tail.add(tailMesh);

  // -- head --
  const neckJoint = new THREE.Group(); neckJoint.position.set(0.3, 0.2, 0); body.add(neckJoint);
  const head = new THREE.Group(); head.position.set(0.08, 0.1, 0); neckJoint.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 30), M.skin);
  skull.scale.set(0.19, 0.18, 0.175); skull.castShadow = true; head.add(skull);
  const cheekBulge = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), M.skin);
  cheekBulge.scale.set(0.15, 0.13, 0.16); cheekBulge.position.set(0.06, -0.06, 0); head.add(cheekBulge);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), M.muzzle);
  muzzle.scale.set(0.1, 0.083, 0.1); muzzle.position.set(0.145, -0.085, 0); head.add(muzzle);
  // nose: soft pink heart with two nostrils
  [-1, 1].forEach((sd) => {
    const n = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), M.nose);
    n.scale.set(0.02, 0.022, 0.026); n.position.set(0.24, -0.058, sd * 0.016); head.add(n);
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), M.dark);
    h.scale.set(0.006, 0.008, 0.009); h.position.set(0.258, -0.066, sd * 0.017); head.add(h);
  });
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), M.nose);
  noseTip.scale.set(0.018, 0.02, 0.018); noseTip.position.set(0.244, -0.074, 0); head.add(noseTip);
  // smile
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0045, 6, 20, Math.PI * 0.85), M.dark);
  smile.position.set(0.222, -0.108, 0); smile.rotation.set(0, Math.PI / 2, Math.PI + Math.PI * 0.075); head.add(smile);
  const philtrum = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.022, 6), M.dark);
  philtrum.position.set(0.245, -0.092, 0); philtrum.rotation.z = 0.25; head.add(philtrum);
  // blush
  [-1, 1].forEach((sd) => { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), M.blush); b.scale.set(0.045, 0.03, 0.02); b.position.set(0.12, -0.05, sd * 0.13); b.rotation.y = sd * 0.9; head.add(b); });

  // eyes with lids and lashes
  const eyes = [], lids = [], sparks = [];
  [-1, 1].forEach((sd) => {
    const eg = new THREE.Group(); eg.position.set(0.122, 0.0, sd * 0.108); eg.rotation.y = -sd * 0.55; head.add(eg);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.062, 28, 20), M.eye); ball.scale.set(0.72, 1, 1); eg.add(ball);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.059, 28, 20, 0, TAU, 0, Math.PI * 0.32), M.iris);
    ir.rotation.z = -Math.PI / 2; ir.scale.set(1, 0.72, 1); eg.add(ir);
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), M.spark); s1.position.set(0.04, 0.022, -sd * 0.012); eg.add(s1);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 8, 6), M.spark); s2.position.set(0.042, -0.018, sd * 0.016); eg.add(s2);
    sparks.push(s1, s2);
    // upper lid: a skin cap that rotates down over the eye
    const lidPivot = new THREE.Group(); eg.add(lidPivot);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.063, 24, 14, 0, TAU, 0, Math.PI * 0.55), M.skin);
    lid.scale.set(0.78, 1, 1.02); lidPivot.add(lid);
    // lash line along the lid edge
    const lashG = new THREE.TorusGeometry(0.06, 0.0045, 5, 24, Math.PI * 0.95);
    const lash = new THREE.Mesh(lashG, M.dark); lash.rotation.set(Math.PI / 2, 0, Math.PI * 0.025); lash.scale.set(0.78, 1, 1); lash.position.y = 0.0;
    const lashHolder = new THREE.Group(); lashHolder.position.y = Math.cos(Math.PI * 0.55) * 0.063; lashHolder.add(lash); lidPivot.add(lashHolder);
    for (let k = 0; k < 4; k++) {
      const l = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.024, 4), M.dark);
      const a = -0.25 + k * 0.3;
      l.position.set(Math.cos(a) * 0.05, lashHolder.position.y + 0.006, Math.sin(a) * 0.055 * -sd + (-sd) * 0.0);
      l.rotation.z = -0.9; l.rotation.x = -sd * 0.3;
      lidPivot.add(l);
    }
    eyes.push(eg); lids.push(lidPivot);
  });

  // ears
  const ears = [];
  [-1, 1].forEach((sd) => {
    const pivot = new THREE.Group(); pivot.position.set(-0.02, 0.07, sd * 0.15); head.add(pivot);
    const shape = new THREE.Group(); shape.rotation.set(sd * 0.4, 0, -0.95); pivot.add(shape);
    const outer = new THREE.Mesh(lumpyEllipsoid(0.07, 0.028, 0.135, 0.06, 6, 22, (c) => c.set('#fdeef0'), 4 + sd), M.skin);
    outer.position.set(0.0, 0, sd * 0.11); shape.add(outer);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), M.earIn);
    inner.scale.set(0.048, 0.012, 0.1); inner.position.set(0.0, 0.018, sd * 0.115); shape.add(inner);
    outer.castShadow = true;
    ears.push(pivot);
  });

  // horns: short, ribbed gold, curving back
  [-1, 1].forEach((sd) => {
    const g = taperedTube([[0, 0, 0], [-0.02, 0.07, sd * 0.012], [-0.08, 0.12, sd * 0.035], [-0.16, 0.12, sd * 0.06], [-0.2, 0.07, sd * 0.075], [-0.195, 0.025, sd * 0.07]], 0.038, 0.008, 10, 56);
    const h = new THREE.Mesh(g, M.horn); h.position.set(-0.02, 0.13, sd * 0.075); h.castShadow = true; head.add(h);
  });
  // curly fringe on top of the head
  const topPts = ellipsoidPoints(190, 0.195, 0.185, 0.18, (x, y) => y > 0.25 && x < 0.72, r);
  head.add(curlMesh(curlGeo, M.curl, topPts, 0.034, 0.048, r, curlCols, 0.006));
  const backPts = ellipsoidPoints(90, 0.19, 0.18, 0.175, (x, y) => x < -0.35, r);
  head.add(curlMesh(curlGeo, M.curl, backPts, 0.03, 0.04, r, curlCols, 0.004));

  // orchid crown: across the top, more flowers tumbling down the right side
  const orchidG = orchidGeometry();
  const crown = [[0.07, 0.19, -0.11, 0.07], [0.04, 0.22, 0.0, 0.075], [0.07, 0.19, 0.11, 0.072], [0.05, 0.13, 0.19, 0.07], [0.08, 0.05, 0.21, 0.062], [0.1, -0.04, 0.2, 0.054], [0.09, 0.12, -0.19, 0.06], [-0.04, 0.18, 0.15, 0.055], [-0.05, 0.2, -0.12, 0.05]];
  crown.forEach(([x, y, z, s]) => {
    const f = new THREE.Mesh(orchidG, M.petal);
    f.position.set(x, y, z); f.scale.setScalar(s);
    const out = new THREE.Vector3(x * 0.5 + 0.4, y, z).normalize();
    f.lookAt(f.position.clone().add(out)); f.rotateZ(r() * TAU);
    head.add(f);
  });
  [[0.0, 0.16, 0.12, -0.6], [0.03, 0.04, 0.2, 0.3], [-0.02, 0.18, -0.05, 2.3]].forEach(([x, y, z, a]) => {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.03, 0.04, 0, 0.1); s.quadraticCurveTo(-0.03, 0.04, 0, 0);
    const l = new THREE.Mesh(new THREE.ShapeGeometry(s, 6), M.leaf); l.position.set(x, y, z); l.rotation.set(0.4, 0.5, a); head.add(l);
  });

  const tails = [];

  // legs (attached to the root so feet can be planted on the ground)
  const legs = [];
  [['f', -1], ['f', 1], ['h', -1], ['h', 1]].forEach(([fh, sd]) => {
    const hip = new THREE.Group(); root.add(hip);
    const upper = new THREE.Mesh(lumpyEllipsoid(0.07, L1 * 0.66, 0.07, 0.16, 6, 22, woolCol, 7 + sd), M.wool);
    upper.position.y = -L1 * 0.45; upper.castShadow = true; hip.add(upper);
    const knee = new THREE.Group(); knee.position.y = -L1; hip.add(knee);
    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, L2 - 0.04, 4, 10), M.leg);
    lower.position.y = -L2 / 2; lower.castShadow = true; knee.add(lower);
    const fetlock = new THREE.Mesh(lumpyEllipsoid(0.042, 0.03, 0.042, 0.2, 7, 14, woolCol, 9 + sd), M.wool); fetlock.position.y = -L2 + 0.01; knee.add(fetlock);
    const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.033, HOOF, 14), M.hoof);
    hf.position.y = -L2 - HOOF / 2 + 0.006; hf.castShadow = true; knee.add(hf);
    legs.push({ fh, sd, hip, knee, foot: { x: 0, y: 0 }, phase: fh === 'h' ? (sd < 0 ? 0 : 0.5) : (sd < 0 ? 0.25 : 0.75) });
  });

  return { root, body, neckJoint, head, eyes, lids, sparks, ears, tail, tails, legs };
}

// ---------- 2-bone IK in the leg's side plane ----------
function solveLeg(leg, hx, hy, fx, fy) {
  const vx = fx - hx, vy = fy - hy;
  let d = Math.hypot(vx, vy);
  const reach = L1 + L2 + HOOF * 0.5 - 0.004;
  d = clamp(d, 0.03, reach);
  const phi = Math.atan2(vx, -vy);
  const cosA = clamp((L1 * L1 + d * d - (L2 + HOOF * 0.5) ** 2) / (2 * L1 * d), -1, 1);
  const A = Math.acos(cosA);
  const th1 = leg.fh === 'f' ? phi - A : phi + A; // front joint folds back, hind hock points back
  const kx = hx + Math.sin(th1) * L1, ky = hy - Math.cos(th1) * L1;
  const th2 = Math.atan2(fx - kx, -(fy - ky));
  leg.hip.position.set(hx, hy, leg.sd * SIDE);
  leg.hip.rotation.set(0, 0, th1);
  leg.knee.rotation.set(0, 0, th2 - th1);
}

// ---------- poses ----------
const STAND_Y = 0.405;
function basePose() {
  return { y: STAND_Y, x: 0, pitch: 0, roll: 0, neck: 0, nod: 0, yaw: 0, tilt: 0, lid: 0, earL: 0, earR: 0, tail: 0, feet: { f: [0.21, 0.0], h: [-0.21, 0.0] }, squash: 0 };
}
const POSES = {
  stand: {},
  lie: { y: 0.2, pitch: 0.02, neck: 0.3, nod: -0.04, tilt: -0.26, lid: 1, earL: 0.35, earR: 0.25, feet: { f: [0.16, 0.0], h: [-0.08, 0.0] } },
  liftHead: { y: 0.2, pitch: 0.02, neck: 0.0, nod: -0.05, lid: 0, feet: { f: [0.16, 0.0], h: [-0.08, 0.0] } },
  rearUp: { y: 0.3, pitch: -0.32, neck: -0.05, nod: 0.05, feet: { f: [0.2, 0.0], h: [-0.19, 0.0] } },
  stretch: { y: 0.33, pitch: -0.24, x: -0.03, neck: -0.35, nod: -0.2, lid: 0.55, earL: -0.5, earR: -0.5, tail: 0.6, feet: { f: [0.4, 0.0], h: [-0.2, 0.0] } },
  lookUp: { neck: -0.35, nod: -0.32, tilt: 0.1 },
};
function poseOf(name) {
  const p = basePose(), o = POSES[name] || {};
  Object.keys(o).forEach((k) => { if (k === 'feet') p.feet = { f: o.feet.f.slice(), h: o.feet.h.slice() }; else p[k] = o[k]; });
  return p;
}
function mix(a, b, t) {
  const p = {};
  Object.keys(a).forEach((k) => { if (k !== 'feet') p[k] = lerp(a[k], b[k], t); });
  p.feet = { f: [lerp(a.feet.f[0], b.feet.f[0], t), lerp(a.feet.f[1], b.feet.f[1], t)], h: [lerp(a.feet.h[0], b.feet.h[0], t), lerp(a.feet.h[1], b.feet.h[1], t)] };
  return p;
}
function clonePose(p) { const c = { ...p }; c.feet = { f: p.feet.f.slice(), h: p.feet.h.slice() }; return c; }

// keyframed sequences: [time, pose name or pose object]
const SEQ = {
  wake: [[0, 'lie'], [0.7, { base: 'lie', lid: 0.15 }], [1.6, 'liftHead'], [2.5, { base: 'liftHead', yaw: 0.45 }], [3.2, { base: 'liftHead', yaw: -0.3 }], [3.9, 'rearUp'], [4.7, 'stretch'], [5.9, 'stretch'], [6.7, 'stand']],
  lieDown: [[0, 'stand'], [0.9, { base: 'stand', y: 0.31, pitch: 0.25, neck: 0.2 }], [1.8, { base: 'lie', lid: 0 }], [2.8, 'lie']],
};
function seqPose(seq, t) {
  const res = (k) => { if (typeof k === 'string') return poseOf(k); const p = poseOf(k.base); Object.keys(k).forEach((n) => { if (n !== 'base') p[n] = k[n]; }); return p; };
  if (t <= seq[0][0]) return res(seq[0][1]);
  for (let i = 0; i < seq.length - 1; i++) {
    const [t0, a] = seq[i], [t1, b] = seq[i + 1];
    if (t <= t1) return mix(res(a), res(b), easeInOut((t - t0) / (t1 - t0)));
  }
  return res(seq[seq.length - 1][1]);
}

// ---------- the stage ----------
export function createGoatStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);

  // warm environment for reflections (glossy eyes, horns, sheen)
  const env = new THREE.Scene();
  const envSphere = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: canvasTex(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff7e8'); g.addColorStop(0.45, '#f3d9a8'); g.addColorStop(1, '#8a6a42'); x.fillStyle = g; x.fillRect(0, 0, w, h); }) }));
  env.add(envSphere);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  panel.position.set(-3, 5, 5); panel.lookAt(0, 0, 0); env.add(panel);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.02).texture;
  scene.environmentIntensity = 0.55;

  const hemi = new THREE.HemisphereLight('#fff4e2', '#b98b55', 1.15); scene.add(hemi);
  const key = new THREE.DirectionalLight('#fff0d8', 2.3);
  key.position.set(-2.2, 4.2, 3.2); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -1.6; key.shadow.camera.right = 1.6; key.shadow.camera.top = 1.6; key.shadow.camera.bottom = -1.6; key.shadow.camera.near = 1; key.shadow.camera.far = 10;
  key.shadow.radius = 6; key.shadow.bias = -0.0008; key.shadow.normalBias = 0.02;
  scene.add(key); scene.add(key.target);
  const rim = new THREE.DirectionalLight('#ffc9d6', 1.3); rim.position.set(2.5, 2.2, -3); scene.add(rim);
  const fill = new THREE.DirectionalLight('#ffe8c8', 0.45); fill.position.set(3, 1, 3); scene.add(fill);

  // ground: shadow catcher + soft contact blob
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ color: '#5a3518', opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const blobTex = canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(70,40,20,.55)'); g.addColorStop(0.55, 'rgba(70,40,20,.22)'); g.addColorStop(1, 'rgba(70,40,20,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.002; scene.add(blob);

  const M = makeMaterials();
  const G = buildGoat(M);
  scene.add(G.root);

  // ---------- animation state ----------
  let mode = 'sleep', modeT = 0, clock = 0;
  let cur = poseOf('lie');
  let heading = headingToward(-0.55, 0.83);
  let pos = new THREE.Vector2(0, 0); // ground x, z
  let path = null, pathS = 0, speed = 0, gaitPhase = 0, walkW = 0;
  let roam = 1; // how wide the walk loop is (1 = full; smaller on narrow screens)
  let wantLook = false, walkAfter = true, saidStanding = false;
  let nextBlink = 2.5, blinkT = -1, earTw = [0, 0], nextEar = 1.5, tailWag = 0, react = 0, lookTarget = 0;
  const listeners = {};
  function emit(n) { (listeners[n] || []).forEach((f) => f()); }
  function headingToward(dx, dz) { return Math.atan2(-dz, dx); }
  function setMode(m) { mode = m; modeT = 0; }

  function makePath() {
    // a loop around the stage, ending in the middle facing the viewer (3/4)
    const pts = [[0, 0], [0.45, 0.25], [0.75, -0.05], [0.45, -0.45], [-0.1, -0.5], [-0.6, -0.25], [-0.65, 0.2], [-0.3, 0.32], [0.02, 0.08]];
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z], i) => new THREE.Vector3(i && i < pts.length - 1 ? x * roam : x, 0, i && i < pts.length - 1 ? z * (0.6 + roam * 0.4) : z)), false, 'catmullrom', 0.5);
    return { curve, len: curve.getLength() };
  }

  function update(dt) {
    clock += dt; modeT += dt * (mode === 'wake' && !walkAfter ? 1.8 : 1);
    let tgt;
    if (mode === 'sleep') {
      tgt = poseOf('lie');
      tgt.y += Math.sin(clock * 1.6) * 0.004; // slow breathing
      tgt.nod += Math.sin(clock * 1.6) * 0.02;
    } else if (mode === 'wake') {
      tgt = seqPose(SEQ.wake, modeT);
      if (modeT > 1.0 && modeT < 1.25) tgt.lid = 1; // a sleepy blink
      if (modeT > 6.7 && modeT < 7.4) { const k = (modeT - 6.7) / 0.7; tgt.roll = Math.sin(k * TAU * 2.5) * 0.12 * (1 - k); tgt.earL = Math.sin(k * TAU * 2.5 + 1) * 0.6 * (1 - k); tgt.earR = -tgt.earL; } // little shake
      if (modeT > 6.7 && !saidStanding) { saidStanding = true; emit('standing'); }
      if (modeT > 7.6) {
        if (walkAfter && !wantLook) { path = makePath(); pathS = 0; setMode('walk'); }
        else { setMode('idle'); emit('ready'); }
      }
    } else if (mode === 'walk') {
      tgt = poseOf('stand');
    } else if (mode === 'lieDown') {
      tgt = seqPose(SEQ.lieDown, modeT);
      if (modeT > 3.4) setMode('sleep');
    } else if (mode === 'lookUp') {
      tgt = poseOf('lookUp');
    } else {
      tgt = poseOf('stand');
      if (mode === 'idle' && wantLook) setMode('lookUp');
    }

    // walking: move along the path, gait drives the feet
    let moving = false;
    if (mode === 'walk' && path) {
      const vmax = 0.42;
      const remain = path.len - pathS;
      const targetV = remain < 0.25 ? vmax * Math.max(0.15, remain / 0.25) : vmax;
      speed = lerp(speed, pathS < 0.2 ? Math.min(targetV, 0.15 + pathS * 1.5) : targetV, 1 - Math.exp(-dt * 3));
      pathS = Math.min(path.len, pathS + speed * dt);
      const u = pathS / path.len;
      const p = path.curve.getPointAt(u), tg = path.curve.getTangentAt(Math.min(u, 0.999));
      pos.set(p.x, p.z);
      const want = headingToward(tg.x, tg.z);
      let dh = want - heading; while (dh > Math.PI) dh -= TAU; while (dh < -Math.PI) dh += TAU;
      heading += dh * (1 - Math.exp(-dt * 5));
      moving = true;
      if (pathS >= path.len - 0.002) {
        path = null; speed = 0; setMode('turnToCamera');
      }
    }
    if (mode === 'turnToCamera') {
      const want = headingToward(-0.55, 0.83);
      let dh = want - heading; while (dh > Math.PI) dh -= TAU; while (dh < -Math.PI) dh += TAU;
      heading += dh * (1 - Math.exp(-dt * 3));
      if (Math.abs(dh) > 0.05) { moving = true; speed = 0.12; } else { speed = 0; setMode('idle'); emit('ready'); }
    }
    walkW = lerp(walkW, moving ? 1 : 0, 1 - Math.exp(-dt * 6));

    // blend toward the target pose (feet handled separately while walking)
    const k = 1 - Math.exp(-dt * (mode === 'wake' || mode === 'lieDown' ? 14 : 7));
    cur = mix(cur, tgt, k);

    // idle life: blinks, ear twitches, tail, look toward the viewer
    if (mode !== 'sleep' && mode !== 'lieDown') {
      nextBlink -= dt;
      if (nextBlink < 0 && blinkT < 0) { blinkT = 0; nextBlink = 2.6 + Math.random() * 3.2; }
    }
    let blink = 0;
    if (blinkT >= 0) { blinkT += dt; blink = Math.sin(clamp(blinkT / 0.18, 0, 1) * Math.PI); if (blinkT > 0.18) blinkT = -1; }
    nextEar -= dt;
    if (nextEar < 0) { const i = Math.random() < 0.5 ? 0 : 1; earTw[i] = 1; nextEar = 1.5 + Math.random() * 3; }
    earTw = earTw.map((e) => Math.max(0, e - dt * 3));
    tailWag += dt * (mode === 'idle' || mode === 'walk' ? 9 : 3);
    react = Math.max(0, react - dt * 2.2);

    // gait
    const stepLen = 0.3;
    if (walkW > 0.01) gaitPhase = (gaitPhase + (speed * dt) / stepLen) % 1;
    const duty = 0.62, ls = stepLen * duty, lift = 0.07;
    const bob = walkW * (-Math.abs(Math.cos(gaitPhase * TAU)) * 0.018 + 0.009);

    // body transform
    const breath = Math.sin(clock * (mode === 'sleep' ? 1.6 : 2.4)) * 0.006;
    G.root.position.set(pos.x, 0, pos.y);
    G.root.rotation.y = heading;
    const by = cur.y + bob - react * 0.03;
    G.body.position.set(cur.x, by, 0);
    G.body.rotation.set(cur.roll + walkW * Math.sin(gaitPhase * TAU) * 0.03, 0, cur.pitch + walkW * Math.sin(gaitPhase * TAU * 2) * 0.015);
    G.body.scale.set(1 + react * 0.04, 1 + breath - react * 0.05, 1 + breath * 0.6 + react * 0.03);

    // head and neck (head bob counters the body a little; look-around while idle)
    const idleLook = mode === 'idle' ? Math.sin(clock * 0.45) * 0.25 + lookTarget : 0;
    G.neckJoint.rotation.set(0, 0, -cur.neck + walkW * Math.sin(gaitPhase * TAU * 2 + 0.6) * 0.05);
    G.head.rotation.set(cur.tilt + Math.sin(clock * 0.7) * 0.03 + react * 0.2, cur.yaw + idleLook + react * 0.5, -cur.nod + react * 0.15);
    const lid = Math.max(cur.lid, blink);
    G.lids.forEach((l, i) => { l.rotation.set(0, 0, lerp(1.15, -0.62, lid)); });
    G.sparks.forEach((sp) => { sp.visible = lid < 0.45; });
    // ears: pose + follow-through from head motion + twitch
    G.ears.forEach((e, i) => {
      const sd = i ? 1 : -1;
      const base = i ? cur.earR : cur.earL;
      e.rotation.set(sd * (0.15 + base * 0.6 + earTw[i] * 0.5 + walkW * Math.sin(gaitPhase * TAU * 2 - 1) * 0.12), 0, -0.1 + base * 0.3);
    });
    G.tail.rotation.set(Math.sin(tailWag) * (0.25 + cur.tail * 0.3), 0, 0.2 + cur.tail);
    // ribbon tails sway
    G.tails.forEach((m, i) => {
      const a = m.geometry.attributes.position, b = m.userData.base;
      for (let v = 0; v < a.count; v++) {
        const y = b[v * 3 + 1], t = -y / 0.3;
        a.setX(v, b[v * 3] + Math.sin(clock * 3 + t * 4 + i) * 0.02 * t);
        a.setZ(v, b[v * 3 + 2] + (Math.sin(clock * 2.2 + t * 3 + i * 2) * 0.03 + walkW * 0.06) * t * t);
      }
      a.needsUpdate = true;
    });

    // legs: hips follow the body pitch; feet from pose, or from the gait while walking
    const cp = Math.cos(G.body.rotation.z), sp = Math.sin(G.body.rotation.z);
    G.legs.forEach((leg) => {
      const [hx0, hy0] = HIP[leg.fh];
      const hx = cur.x + hx0 * cp - hy0 * sp, hy = by + hx0 * sp + hy0 * cp;
      let [fx, fy] = cur.feet[leg.fh];
      if (walkW > 0.001) {
        const p = (gaitPhase + leg.phase) % 1;
        let gx, gy;
        if (p < duty) { gx = ls / 2 - ls * (p / duty); gy = 0; }
        else { const s = (p - duty) / (1 - duty); gx = -ls / 2 + ls * easeInOut(s); gy = Math.sin(s * Math.PI) * lift; }
        fx = lerp(fx, hx0 + gx, walkW); fy = lerp(fy, gy, walkW);
      }
      solveLeg(leg, hx, hy, fx, fy + HOOF * 0.5);
    });

    // contact shadow follows the body
    blob.position.set(pos.x + Math.cos(heading) * 0.01, 0.002, pos.y - Math.sin(heading) * 0.01);
    blob.rotation.z = heading;
    const hs = clamp(1.25 - by, 0.6, 1.1);
    blob.scale.set(0.95 * hs, 0.62 * hs, 1);
    blob.material.opacity = clamp(1.3 - by * 0.9, 0.55, 1);
  }

  // ---------- framing ----------
  let W = 1, H = 1;
  const frame = { tx: 0, ty: 0, ppu: 300 };
  const target = new THREE.Vector3(0, 0.42, 0);
  function setSize(w, h, dpr) {
    W = w; H = h;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    applyCamera();
  }
  // place the goat: (tx, ty) is where the point at goat-height 0.42 above the stage centre lands, ppu = pixels per world unit there
  function setFrame(tx, ty, ppu) { frame.tx = tx; frame.ty = ty; frame.ppu = ppu; applyCamera(); }
  let camYaw = 0, camElev = 0.2;
  function setCameraAngle(yaw, elev) { camYaw = yaw; camElev = elev; applyCamera(); }
  function applyCamera() {
    const F = THREE.MathUtils.degToRad(camera.fov);
    const dist = H / (frame.ppu * Math.tan(F / 2));
    camera.aspect = W / H;
    camera.position.set(target.x + Math.sin(camYaw) * Math.cos(camElev) * dist, target.y + Math.sin(camElev) * dist, target.z + Math.cos(camYaw) * Math.cos(camElev) * dist);
    camera.lookAt(target);
    camera.setViewOffset(W * 2, H * 2, W - frame.tx, H - frame.ty, W, H);
    camera.updateProjectionMatrix();
  }
  const v3 = new THREE.Vector3();
  function project(p) {
    v3.copy(p).project(camera);
    return [(v3.x * 0.5 + 0.5) * W, (-v3.y * 0.5 + 0.5) * H];
  }
  function worldOf(local) { return G.body.localToWorld(v3.set(...local).clone()); }

  let last = 0, running = false;
  function render(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    update(dt);
    renderer.render(scene, camera);
  }

  return {
    THREE, scene, camera, renderer, goat: G,
    setSize, setFrame, setCameraAngle,
    setRoam(r) { roam = clamp(r, 0.3, 1); },
    on(n, f) { (listeners[n] = listeners[n] || []).push(f); },
    get mode() { return mode; },
    render,
    step(dt) { update(dt); renderer.render(scene, camera); },
    advance(sec) { for (let t = 0; t < sec; t += 1 / 30) update(1 / 30); renderer.render(scene, camera); },
    sleep() { wantLook = false; path = null; setMode('sleep'); cur = poseOf('lie'); pos.set(0.02, 0.08); heading = headingToward(-0.55, 0.83); },
    wake(walk = true) { if (mode === 'sleep') { walkAfter = walk; saidStanding = false; setMode('wake'); } },
    standIdle() { wantLook = false; path = null; setMode('idle'); cur = poseOf('stand'); pos.set(0.02, 0.08); heading = headingToward(-0.55, 0.83); },
    // look up at the open scroll; from sleep it gets up first, from a walk it stops and turns to the viewer first
    lookUp() {
      wantLook = true;
      if (mode === 'idle') setMode('lookUp');
      else if (mode === 'sleep') { walkAfter = false; saidStanding = false; setMode('wake'); }
      else if (mode === 'lieDown') { setMode('idle'); }
      else if (mode === 'walk') {
        // head straight back to the middle, then turn to the viewer and look up
        const a = new THREE.Vector3(pos.x, 0, pos.y), b = new THREE.Vector3(0.02, 0, 0.08);
        if (a.distanceTo(b) < 0.05) { path = null; speed = 0.12; setMode('turnToCamera'); }
        else { const c = new THREE.LineCurve3(a, b); path = { curve: c, len: c.getLength() }; pathS = 0; }
      }
    },
    idle() { wantLook = false; if (mode === 'lookUp') setMode('idle'); },
    lieDown() { wantLook = false; path = null; setMode('lieDown'); },
    react() { react = 1; },
    look(x) { lookTarget = clamp(x, -0.6, 0.6); },
    // screen helpers for the card
    screenOf(local) { return project(worldOf(local)); },
    hit(x, y) {
      const c = project(worldOf([0.05, 0.05, 0])), e = project(worldOf([0.05, 0.4, 0]));
      const rpx = Math.hypot(e[0] - c[0], e[1] - c[1]);
      return Math.hypot(x - c[0], (y - c[1]) * 1.1) < rpx * 1.25;
    },
    backPoint() { return project(worldOf([-0.05, 0.26, 0])); },
    headPoint() { return project(G.head.localToWorld(v3.set(0, 0.2, 0).clone())); },
    debug: { poseOf, setPose(name) { cur = poseOf(name); }, setTime(m, t) { setMode(m); modeT = t; }, setPos(x, z, h) { pos.set(x, z); if (h != null) heading = h; }, walkLine(x0, x1) { const c = new THREE.LineCurve3(new THREE.Vector3(x0, 0, 0.05), new THREE.Vector3(x1, 0, 0.05)); path = { curve: c, len: c.getLength() }; pathS = 0; speed = 0.42; pos.set(x0, 0.05); heading = headingToward(x1 - x0, 0); cur = poseOf('stand'); setMode('walk'); }, setGait(p, w) { gaitPhase = p; walkW = w; speed = 0.42; } },
  };
}
