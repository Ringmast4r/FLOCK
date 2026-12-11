// The README's moving picture: the Ringmast4r top hat turns under a ring of truss, rigged like the lights over a circus ring,
// and eight surveillance cameras hang from it, every one looking at the hat: four licence plate readers, each with its solar
// panel, and four domes. Packets run through the truss from camera to camera. The hat is the one from the Ringmast4r profile
// page (same proportions, measured from the brand photo of the hat). The cameras are modelled here, in code; they are the
// two common shapes, not a copy of any maker's product.
//
// Everything repeats after exactly one loop, so the last frame meets the first: the hat turns once, the rig a quarter turn
// (which brings every camera to the place of the next of its kind), every packet moves on four places.
//
// The canvas is TRANSPARENT; render_hero.py adds the ground, the reflection, the glow and the type.
// window.renderFrame(phase, layer): 'solid' = hat, rig and cameras; 'mirror' = the same, upside down under the floor; 'fx' = rings
// on the floor and sparks (hidden where something solid is in front of them).

import * as THREE from 'three';

const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 1200), H = +(q.get('h') || 630);
const TAU = Math.PI * 2;
const ACCENT = 0x731B56, LIGHT = 0xE860B8;                    // the colour of this repository, and the same magenta with the lamp on
const FLOOR = -1.22;
const canvas = document.getElementById('hero');
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.setClearColor(0x000000, 0);
renderer.autoClear = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, W / H, 0.1, 100);
camera.position.set(0, 2.45, 9.9);
camera.lookAt(0, -0.06, 0);
camera.updateMatrixWorld();
const world = new THREE.Group(); scene.add(world);            // everything solid; mirrored for the reflection

// ---------- light: a dark room, a warm box above, magenta strips left and right, a cold light from behind ----------
function stageEnv() {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.011, 0.014, 0.018), side: THREE.BackSide })));
  const card = (w, h, x, y, z, rgb, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  card(7, 7, 0, 11, 1, [1, 0.96, 0.90], 3.4);
  card(9, 2.2, 0, 3.2, 12, [1, 0.94, 0.86], 2.0);
  card(3, 6, -8, 2, 7, [0.94, 0.97, 1], 1.9);
  card(1.4, 12, 9, 1, 2, [0.95, 0.22, 0.66], 4.2);
  card(1.4, 12, -9, 1, -2, [0.80, 0.16, 0.58], 3.4);
  card(4, 8, 3, 3, -10, [0.75, 0.86, 1], 2.0);
  card(20, 6, 0, -9, 0, [0.09, 0.02, 0.07], 1);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.02).texture;
  pm.dispose();
  return tex;
}
scene.environment = stageEnv();
const key = new THREE.SpotLight(0xfff1dc, 80, 30, 0.5, 0.6, 1.2); key.position.set(0.5, 9, 3.5); key.target.position.set(0, 0, 0);
const rimB = new THREE.DirectionalLight(0xe24fb0, 1.8); rimB.position.set(5, 2, -4);
const rimW = new THREE.DirectionalLight(0xdfe9ff, 1.4); rimW.position.set(-4, 4, -5);
scene.add(key, key.target, rimB, rimW);

const M = o => new THREE.MeshPhysicalMaterial(o);
const gold = M({ color: 0xd9a64e, metalness: 1, roughness: 0.28, envMapIntensity: 1.25 });
const glow = (c, k = 1) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) }); m.toneMapped = false; return m; };
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- the hat (from the Ringmast4r profile page; crown base radius 1, brim at y = 0) ----------
const HAT_SCALE = 0.66, HAT_Y = -0.58;
const CH = 1.62, TOP = 1.245, BRIM = 1.5;
const rc = y => 1 + (TOP - 1) * Math.pow(Math.max(0, y) / CH, 1.35);
const spin = new THREE.Group(); world.add(spin);
const hat = new THREE.Group(); hat.scale.setScalar(HAT_SCALE); spin.add(hat);
const feltTop = M({ color: 0x070709, roughness: 0.85, sheen: 0.5, sheenColor: 0x24222a, sheenRoughness: 0.6, envMapIntensity: 0.6, side: THREE.DoubleSide });
const felt = M({ color: 0x0b0b0e, roughness: 0.78, sheen: 1, sheenColor: 0x4a4650, sheenRoughness: 0.45, envMapIntensity: 0.9, side: THREE.DoubleSide });
const satin = M({ color: 0xa00c14, roughness: 0.32, sheen: 0.5, sheenColor: 0xd83a3a, sheenRoughness: 0.35, clearcoat: 0.2, clearcoatRoughness: 0.3,
  anisotropy: 0.75, anisotropyRotation: Math.PI / 2, envMapIntensity: 0.75 });
const goldCord = M({ color: 0xc89a4c, metalness: 0.85, roughness: 0.45, envMapIntensity: 1.1 });
const socket = M({ color: 0x050403, roughness: 0.6 });

function crown() {
  const pts = [];
  for (let i = 0; i <= 60; i++) { const y = -0.02 + (CH - 0.05 + 0.02) * i / 60; pts.push(new THREE.Vector2(rc(y), y)); }
  const f = 0.05, cx = rc(CH) - f, cy = CH - f;
  for (let i = 1; i <= 10; i++) { const a = i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(cx + f * Math.cos(a), cy + f * Math.sin(a))); }
  const lid = [new THREE.Vector2(cx, CH)];
  for (let i = 1; i <= 12; i++) { const r = cx * (1 - i / 12); lid.push(new THREE.Vector2(r, CH + 0.012 * Math.sin(i / 12 * Math.PI / 2))); }
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 192), felt), new THREE.Mesh(new THREE.LatheGeometry(lid, 192), feltTop));
  return g;
}
const brimTop = r => 0.16 * Math.pow((r - 0.96) / (BRIM - 0.96), 2.6);
function brim() {
  const pts = [];
  for (let i = 0; i <= 40; i++) { const r = 0.96 + (BRIM - 0.96) * i / 40; pts.push(new THREE.Vector2(r, brimTop(r))); }
  const lip = 0.024, ly = brimTop(BRIM) - lip;
  for (let i = 1; i < 12; i++) { const a = Math.PI / 2 - i / 12 * Math.PI; pts.push(new THREE.Vector2(BRIM + lip * Math.cos(a), ly + lip * Math.sin(a))); }
  for (let i = 0; i <= 40; i++) { const r = BRIM - (BRIM - 0.96) * i / 40; pts.push(new THREE.Vector2(r, brimTop(r) - 2 * lip)); }
  pts.push(pts[0].clone());
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 192), felt);
}
const PHI = 60 * Math.PI / 180;
function bandShape(y0, y1) {
  const rr = rc((y0 + y1) / 2), Sx = PHI * rr, rcorner = Math.min(0.11, (y1 - y0) / 2);
  const clip = s => {
    const e = Math.abs(s) - (Sx - rcorner);
    if (e <= 0) return [y0, y1];
    const dy = rcorner - Math.sqrt(Math.max(0, rcorner * rcorner - e * e));
    return [y0 + dy, y1 - dy];
  };
  return { rr, Sx, rcorner, clip };
}
function band(y0, y1) {
  const { rr, Sx, clip } = bandShape(y0, y1);
  const NU = 160, NV = 20, P = [], UV = [], I = [];
  for (let i = 0; i <= NU; i++) {
    const s = -Sx + 2 * Sx * i / NU, phi = s / rr;
    const [a, b] = clip(s * 0.999);
    const end = Math.min(1, (Sx - Math.abs(s)) / 0.12);
    for (let j = 0; j <= NV; j++) {
      const v = j / NV, y = a + (b - a) * v;
      const r = rc(y) + 0.008 + 0.022 * Math.sin(Math.PI * v) * Math.sqrt(end);
      P.push(r * Math.sin(phi), y, r * Math.cos(phi)); UV.push(i / NU, v);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setIndex(I); g.computeVertexNormals();
  return new THREE.Mesh(g, satin);
}
function rope(y0, y1) {
  const { rr, Sx, rcorner } = bandShape(y0, y1);
  const pad = 0.02, outline = [];
  const X = Sx + pad, Y0 = y0 - pad, Y1 = y1 + pad, R = rcorner + pad;
  const seg = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) outline.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n]); };
  const arc = (cx, cy, a0, n) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI / 2; outline.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } };
  seg(-X + R, Y0, X - R, Y0, 300); arc(X - R, Y0 + R, -Math.PI / 2, 30);
  seg(X, Y0 + R, X, Y1 - R, 30); arc(X - R, Y1 - R, 0, 30);
  seg(X - R, Y1, -X + R, Y1, 300); arc(-X + R, Y1 - R, Math.PI / 2, 30);
  seg(-X, Y1 - R, -X, Y0 + R, 30); arc(-X + R, Y0 + R, Math.PI, 30);
  const rho = 0.013, lift = 0.02;
  const pos = outline.map(([s, y]) => { const phi = s / rr, r = rc(y) + lift; return V(r * Math.sin(phi), y, r * Math.cos(phi)); });
  const n = pos.length, group = new THREE.Group();
  let len = 0; for (let i = 0; i < n; i++) len += pos[i].distanceTo(pos[(i + 1) % n]);
  const twists = Math.round(len / 0.055);
  for (let k = 0; k < 3; k++) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const p = pos[i], t = pos[(i + 1) % n].clone().sub(pos[(i - 1 + n) % n]).normalize();
      const out = V(p.x, 0, p.z).normalize();
      const nrm = out.clone().sub(t.clone().multiplyScalar(out.dot(t))).normalize();
      const bin = V().crossVectors(t, nrm);
      const th = i / n * twists * TAU + k * TAU / 3;
      pts.push(p.clone().addScaledVector(nrm, rho * Math.cos(th)).addScaledVector(bin, rho * Math.sin(th)));
    }
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), Math.round(n * 1.6), rho * 0.95, 6, true), gold));
  }
  return group;
}
function skull() {
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); };
  const ball = new THREE.SphereGeometry(1, 24, 16), box = new THREE.BoxGeometry(1, 1, 1);
  add(ball, gold, 0, 0.012, 0, 0.05, 0.054, 0.028);
  add(ball, gold, -0.024, -0.012, 0.01, 0.02, 0.018, 0.018); add(ball, gold, 0.024, -0.012, 0.01, 0.02, 0.018, 0.018);
  add(box, gold, 0, -0.034, 0.006, 0.034, 0.02, 0.022);
  add(ball, socket, -0.019, 0.002, 0.024, 0.017, 0.019, 0.01); add(ball, socket, 0.019, 0.002, 0.024, 0.017, 0.019, 0.01);
  add(ball, socket, 0, -0.018, 0.026, 0.007, 0.01, 0.006);
  add(box, socket, 0, -0.033, 0.0175, 0.03, 0.0028, 0.002);
  for (let i = -2; i <= 2; i++) add(box, socket, i * 0.0066, -0.033, 0.0175, 0.0016, 0.015, 0.002);
  return g;
}
function fringe() {
  const rng = mulberry32(5), P = [], N = [], I = [];
  for (let k = 0; k < 300; k++) {
    const phi = rng() * TAU, r = 0.99 + rng() * 0.02, L = 0.2 + rng() * 0.34, dphi = (rng() - 0.5) * 0.6, pts = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6, rr = r + L * t, ph = phi + dphi * t * t + (rng() - 0.5) * 0.03;
      pts.push(V(rr * Math.sin(ph), brimTop(Math.min(rr, BRIM)) + 0.012 + 0.03 * Math.sin(t * Math.PI) * rng() + (i === 0 ? 0.03 : 0), rr * Math.cos(ph)));
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0055 + rng() * 0.003, 5, false);
    const base = P.length / 3;
    P.push(...geo.attributes.position.array); N.push(...geo.attributes.normal.array);
    for (const x of geo.index.array) I.push(base + x);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setIndex(I);
  return new THREE.Mesh(g, goldCord);
}
function buildHat() {
  hat.add(crown(), brim());
  for (const [y0, y1] of [[1.14, 1.4], [0.7, 0.96], [0.26, 0.52]]) {
    hat.add(band(y0, y1), rope(y0, y1));
    const { rr, Sx } = bandShape(y0, y1), ym = (y0 + y1) / 2;
    for (const side of [-1, 1]) {
      const phi = side * (Sx - 0.15) / rr, r = rc(ym) + 0.055;
      const s = skull(); s.position.set(r * Math.sin(phi), ym, r * Math.cos(phi)); s.rotation.y = phi * 0.35; s.scale.setScalar(2.0);
      hat.add(s);
    }
  }
  hat.add(fringe());
}

// ---------- the rig: a ring of truss above the hat, as over a circus ring, and eight cameras hanging from it ----------
// Four are licence plate readers with a small solar panel (the kind this map is named after), four are domes. All eight
// look at the hat. Packets run through the truss from camera to camera: what one camera reads, the others can ask for.
const RIG_R = 1.92, RIG_Y = 1.40, CAGE = 0.10, CAMERAS = 8, BIG = 1.9;      // BIG: the cameras are drawn larger than life, to be seen
const AIM = V(0, HAT_Y + 0.52, 0);                               // the middle of the hat
const rig = new THREE.Group(); rig.position.y = RIG_Y; world.add(rig);
const ghosts = [];                                               // glass and light: they hide nothing behind them
const beams = [];
let hoops, packets;
const HOOPS = 72, PACKETS = 20;                                  // both divide by four, so a quarter turn of the rig brings every one to the place of another

const black = M({ color: 0x0b0b0e, roughness: 0.46, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.9 });
const steel = M({ color: 0x2f3138, metalness: 0.95, roughness: 0.30, envMapIntensity: 1.7 });
const shell = M({ color: 0x7d8088, roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 0.55 });
const glass = M({ color: 0x1a0714, roughness: 0.05, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 2.2 });
const smoked = new THREE.MeshPhysicalMaterial({ color: 0x120810, transparent: true, opacity: 0.62, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 2.0, depthWrite: false });

function solarPicture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 192; const x = c.getContext('2d');
  x.fillStyle = '#070b1c'; x.fillRect(0, 0, 256, 192);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#0c1432' : '#0a1029'; x.fillRect(4 + i * 42, 4 + j * 47, 38, 43); }
  x.strokeStyle = 'rgba(190,200,230,.55)'; x.lineWidth = 1;
  for (let i = 0; i <= 6; i++) { x.beginPath(); x.moveTo(2 + i * 42, 0); x.lineTo(2 + i * 42, 192); x.stroke(); }
  for (let j = 0; j <= 4; j++) { x.beginPath(); x.moveTo(0, 2 + j * 47); x.lineTo(256, 2 + j * 47); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// A camera is built looking along +Z, hanging from the point (0, 0, 0).
function reader() {                                              // the licence plate reader: a black tube under a sun shield, a ring of infrared lamps
  const g = new THREE.Group(), body = new THREE.Group(); body.position.y = -0.15; g.add(body);    // the tube turns at the joint; the hanger stays upright
  const OY = -0.088, OZ = 0.03;
  const add = (geo, mat, x, y, z, to = body) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y + (to === body ? OY : 0), z + (to === body ? OZ : 0)); to.add(m); return m; };
  add(new THREE.CylinderGeometry(0.014, 0.014, 0.14, 12), steel, 0, -0.07, 0, g);
  add(new THREE.SphereGeometry(0.034, 20, 12), steel, 0, -0.15, 0, g);
  add(new THREE.CylinderGeometry(0.072, 0.072, 0.30, 40).rotateX(Math.PI / 2), black, 0, 0, 0);
  add(new THREE.CylinderGeometry(0.078, 0.078, 0.035, 40).rotateX(Math.PI / 2), steel, 0, 0, 0.155);
  add(new THREE.CylinderGeometry(0.072, 0.066, 0.03, 40).rotateX(Math.PI / 2), black, 0, 0, -0.163);
  add(new THREE.CylinderGeometry(0.090, 0.090, 0.40, 40, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), M({ color: 0x0b0b0e, roughness: 0.46, side: THREE.DoubleSide }), 0, 0.004, 0.045);
  add(new THREE.CircleGeometry(0.060, 40), glass, 0, 0, 0.1735);
  add(new THREE.TorusGeometry(0.026, 0.006, 8, 32), steel, 0, 0, 0.175);
  add(new THREE.SphereGeometry(0.016, 20, 12), glow(LIGHT, 1.5), 0, 0, 0.170);            // the eye
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; add(new THREE.SphereGeometry(0.0058, 10, 8), glow(0xff2a3c, 1.5), 0.046 * Math.cos(a), 0.046 * Math.sin(a), 0.1745); }
  g.userData.body = body; g.userData.eye = V(0, OY, OZ + 0.18);
  return g;
}
function dome() {                                                // the dome: a grey base, smoked glass, a ball that turns inside it
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const add = (geo, mat, y, to = g) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; to.add(m); return m; };
  add(new THREE.CylinderGeometry(0.014, 0.014, 0.10, 12), steel, -0.05);
  add(new THREE.CylinderGeometry(0.105, 0.118, 0.085, 48), shell, -0.14);
  add(new THREE.CylinderGeometry(0.120, 0.120, 0.016, 48), steel, -0.188);
  const bowl = add(new THREE.SphereGeometry(0.108, 48, 24, 0, TAU, Math.PI / 2, Math.PI / 2), smoked, -0.192); ghosts.push(bowl);
  body.position.y = -0.215;                                      // the ball inside: this part looks at the hat
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.066, 32, 20), black); body.add(ball);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 0.05, 28).rotateX(Math.PI / 2), steel); lens.position.z = 0.055; body.add(lens);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 16, 10), glow(LIGHT, 1.5)); eye.position.z = 0.078; body.add(eye);
  g.userData.body = body; g.userData.eye = V(0, 0, 0.08);
  return g;
}
const beamMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  uniforms: { tint: { value: new THREE.Color(LIGHT) }, phase: { value: 0 } },
  vertexShader: 'varying vec2 u; varying vec3 n; varying vec3 e; void main() { u = uv; vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); e = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
  // brightest at the camera, gone at the far end; stronger where we look along the skin of the cone; bands run down it
  fragmentShader: `uniform vec3 tint; uniform float phase; varying vec2 u; varying vec3 n; varying vec3 e;
    void main() { float side = pow(1.0 - abs(dot(normalize(n), normalize(e))), 1.6);
      float band = 0.80 + 0.20 * sin(6.2831853 * (u.y * 7.0 + phase * 3.0));
      float a = (0.05 + 0.26 * side) * pow(u.y, 1.15) * smoothstep(0.0, 0.10, u.y) * band;
      gl_FragColor = vec4(tint * 1.15, a); }`,
});
function buildRig() {
  // the truss: hoops on four rails, a thin skin of glass, packets inside
  hoops = new THREE.InstancedMesh(new THREE.TorusGeometry(CAGE, 0.0078, 6, 28), steel, HOOPS); hoops.frustumCulled = false; rig.add(hoops);
  for (const [dr, dy] of [[CAGE, 0], [-CAGE, 0], [0, CAGE], [0, -CAGE]]) {
    const rail = new THREE.Mesh(new THREE.TorusGeometry(RIG_R + dr, 0.0066, 6, 280), steel); rail.rotation.x = Math.PI / 2; rail.position.y = dy; rig.add(rail);
  }
  const skin = new THREE.Mesh(new THREE.TorusGeometry(RIG_R, CAGE * 0.95, 18, 280),
    new THREE.MeshPhysicalMaterial({ color: LIGHT, transparent: true, opacity: 0.07, roughness: 0.12, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.3 }));
  skin.rotation.x = Math.PI / 2; rig.add(skin); ghosts.push(skin);
  packets = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.030, 0.11, 4, 10).rotateX(Math.PI / 2), glow(0xffffff, 1), PACKETS); packets.frustumCulled = false; rig.add(packets);
  const white = new THREE.Color(0xffffff).multiplyScalar(1.4), pink = new THREE.Color(LIGHT).multiplyScalar(1.5);
  for (let j = 0; j < PACKETS; j++) packets.setColorAt(j, j % 2 ? white : pink);

  // the cameras, and the light each one throws on the hat
  const panel = M({ map: solarPicture(), roughness: 0.18, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.6 });
  rig.updateMatrixWorld(true);
  const aim = rig.worldToLocal(AIM.clone());
  for (let k = 0; k < CAMERAS; k++) {
    const a = (k + 0.5) / CAMERAS * TAU, at = V(RIG_R * Math.cos(a), -CAGE, RIG_R * Math.sin(a));
    const cam = k % 2 ? dome() : reader(); cam.position.copy(at); cam.scale.setScalar(BIG); rig.add(cam);
    cam.updateMatrixWorld(true); cam.userData.body.lookAt(AIM); cam.updateMatrixWorld(true);    // the hanger stays upright, the camera looks at the hat
    const eye = rig.worldToLocal(cam.userData.body.localToWorld(cam.userData.eye.clone()));
    if (k % 2 === 0) {                                           // a reader has its solar panel on top of the truss
      const sun = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.016, 0.36), panel); sun.position.set(at.x * 1.06, CAGE + 0.15, at.z * 1.06);
      sun.rotation.set(0, -a + Math.PI / 2, 0); sun.rotateX(-0.42); rig.add(sun);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.16, 10), steel); post.position.set(at.x * 1.03, CAGE + 0.07, at.z * 1.03); rig.add(post);
    }
    const to = aim.clone().sub(eye), far = to.length();
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.46, far, 40, 1, true).translate(0, -far / 2, 0), beamMat());
    beam.position.copy(eye); beam.quaternion.setFromUnitVectors(V(0, -1, 0), to.normalize());
    rig.add(beam); ghosts.push(beam); beams.push({ m: beam, off: k / CAMERAS });
  }
}
const place = new THREE.Matrix4();
const onRing = (R, a) => place.makeRotationY(-a).setPosition(R * Math.cos(a), 0, R * Math.sin(a));   // at that angle, looking along the truss
function setRig(p) {
  rig.rotation.y = -p * TAU / 4;                                 // a quarter turn: every camera moves on to the place of the next of its kind
  for (let i = 0; i < HOOPS; i++) hoops.setMatrixAt(i, onRing(RIG_R, i / HOOPS * TAU));
  for (let j = 0; j < PACKETS; j++) packets.setMatrixAt(j, onRing(RIG_R, (j + 4 * p) / PACKETS * TAU));
  hoops.instanceMatrix.needsUpdate = true; packets.instanceMatrix.needsUpdate = true;
  for (const b of beams) b.m.material.uniforms.phase.value = p + b.off;
}

// ---------- fx: rings on the floor, sparks rising from it ----------
const fx = new THREE.Group(); scene.add(fx);
const ringMat = (c, o) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }); m.toneMapped = false; return m; };
const flat = (r0, r1, mat, y) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 200), mat); m.rotation.x = -Math.PI / 2; m.position.y = FLOOR + y; fx.add(m); return m; };
flat(2.96, 3.005, ringMat(LIGHT, 0.85), 0.002); flat(3.12, 3.133, ringMat(0xffffff, 0.22), 0.002);
const rings = [0, 1 / 3, 2 / 3].map(off => ({ m: flat(0.986, 1, ringMat(LIGHT, 0), 0.003), off }));
function sprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.30, 'rgba(255,255,255,.85)'); r.addColorStop(0.6, 'rgba(255,255,255,.20)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
const SPARKS = 300, hot = new THREE.Color(0xffeaf6), mid = new THREE.Color(LIGHT), cold = new THREE.Color(ACCENT), tint = new THREE.Color();
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3)); sparkGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SPARKS * 4), 4));
const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ size: 0.16, map: sprite(), transparent: true, depthWrite: false, toneMapped: false, vertexColors: true }));   // three.js counts point sizes as if the lens were 90 degrees wide
sparks.frustumCulled = false; fx.add(sparks);
const rnd = mulberry32(41), seeds = Array.from({ length: SPARKS }, () => [rnd(), rnd(), rnd(), rnd(), rnd()]);
function setSparks(p) {
  const v = V();
  seeds.forEach((s, i) => {                                      // born and gone within the loop, once or twice
    const t = (p * (1 + Math.floor(s[4] * 2)) + s[0]) % 1, a = s[1] * TAU, r = 1.2 + 2.3 * s[2];
    v.set(Math.sin(a) * r + 0.10 * Math.sin(TAU * (t * 2 + s[0])), FLOOR + t * (0.7 + 1.9 * s[3]), Math.cos(a) * r * 0.8);
    const age = 0.2 + 0.8 * t, alpha = 0.85 * Math.min(1, t * 8) * (1 - t) ** 1.1;
    tint.copy(hot).lerp(mid, Math.min(1, age * 2.2)).lerp(cold, Math.max(0, age * 1.6 - 0.6));
    sparkGeo.attributes.position.setXYZ(i, v.x, v.y, v.z); sparkGeo.attributes.color.setXYZW(i, tint.r, tint.g, tint.b, alpha);
  });
  sparkGeo.attributes.position.needsUpdate = true; sparkGeo.attributes.color.needsUpdate = true;
}

function setPhase(p) {
  spin.position.set(0, HAT_Y + 0.022 * Math.sin(p * TAU * 2), 0);
  spin.rotation.set(0, TAU * p - 0.62 * Math.sin(TAU * p), 0);      // one turn, slow while face-on
  setRig(p);
  for (const r of rings) { const t = (p + r.off) % 1; r.m.scale.setScalar(1.9 + t * 1.6); r.m.material.opacity = Math.pow(1 - t, 1.5) * 0.7 * Math.min(1, t * 8); }
  setSparks(p);
}

const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
window.renderFrame = (p, layer = 'solid') => {
  setPhase(p); renderer.clear();
  if (layer === 'fx') {
    for (const s of ghosts) s.visible = false;                   // glass and light hide nothing
    fx.visible = false; world.visible = true; scene.overrideMaterial = depthOnly; renderer.render(scene, camera); scene.overrideMaterial = null;
    fx.visible = true; world.visible = false; renderer.render(scene, camera); world.visible = true;
    for (const s of ghosts) s.visible = true;
  } else {
    const upside = layer === 'mirror'; fx.visible = false;
    world.scale.y = upside ? -1 : 1; world.position.y = upside ? 2 * FLOOR : 0; world.updateMatrixWorld(true);
    renderer.render(scene, camera);
    world.scale.y = 1; world.position.y = 0; world.updateMatrixWorld(true);
  }
  return canvas.toDataURL('image/png');
};
window.floorY = () => { const v = V(0, FLOOR, 0).project(camera); return (1 - v.y) / 2 * H; };
window.glInfo = () => { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); };

try { buildHat(); buildRig(); setPhase(0); document.body.dataset.ready = '1'; }
catch (e) { document.body.dataset.error = String(e && e.stack || e); }
