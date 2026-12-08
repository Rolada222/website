// R.G.FORGE | discord channel 1554904443055509504
// Excavator teardown 0.0.1 - a 20 t class excavator drawn in pen on blueprint paper, then washed in colour, running a
// full dig cycle. Built with the teardown skill's build tool (elvarofficial/teardown, MIT) and three.js (MIT).
// One source of truth: kin(a1, a2, a3) gives every pin, cylinder length and the bucket tip; the 3D parts, the panels
// and the labels all read from it. Proportions are typical for a 20 t machine (illustrative, not one maker's model).
import * as THREE from 'three';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';

const VERSION = '0.0.2';
let W = 1600, H = 900;
const IDLE = 25;
const D = Math.PI / 180;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (x) => { const k = clamp(x, 0, 1); return k * k * k * (k * (k * 6 - 15) + 10); };
const Q = new URLSearchParams(location.search);
// ?embed: for a website section - fills its frame at any size, no side panels, no wheel zoom, vertical page scroll kept
const EMBED = Q.has('embed');
if (EMBED) document.documentElement.classList.add('embed');

// ------------------------------------------------------------------ kinematics (metres, degrees; arm plane x fwd, y up)
const FOOT = [1.0, 1.75], BOOM_L = 5.7, STICK_L = 2.9;
const BCYL_BASE = [1.45, 1.05], BCYL_ROD = [2.35, 0.28];          // upper frame / boom local
const SCYL_BASE = [2.65, 1.28], STICK_TAIL = [-0.72, -0.28];      // boom local / stick local
const KCYL_BASE = [0.05, 0.42], GUIDE_A = [2.42, 0.3];            // stick local
const C_B = [0.02, 0.42], TIP = [1.72, -0.02], LG = 0.55, LB = 0.62; // bucket local, link lengths
const ARMZ = -0.05;
const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (v) => Math.hypot(v[0], v[1]);

function kin(a1, a2, a3) {
  const ab = a1 * D, as = (a1 - a2) * D, ak = (a1 - a2 - a3) * D;
  const T = add(FOOT, rot([BOOM_L, 0], ab));
  const bp = (p) => add(FOOT, rot(p, ab)), sp = (p) => add(T, rot(p, as));
  const P = sp([STICK_L, 0]);
  const kp = (p) => add(P, rot(p, ak));
  const A = sp(GUIDE_A), C = kp(C_B);
  // J: where the guide link (from A) and the bucket link (from C) meet - two-circle intersection, outer solution
  const dv = sub(C, A), d = clamp(len(dv), Math.abs(LG - LB) + 1e-4, LG + LB - 1e-4);
  const x = (LG * LG - LB * LB + d * d) / (2 * d), h = Math.sqrt(Math.max(0, LG * LG - x * x));
  const u = [dv[0] / len(dv), dv[1] / len(dv)], n = [-u[1], u[0]];
  const J1 = [A[0] + u[0] * x + n[0] * h, A[1] + u[1] * x + n[1] * h];
  const J2 = [A[0] + u[0] * x - n[0] * h, A[1] + u[1] * x - n[1] * h];
  const out = rot([0, 1], as);
  const J = (J1[0] - A[0]) * out[0] + (J1[1] - A[1]) * out[1] > (J2[0] - A[0]) * out[0] + (J2[1] - A[1]) * out[1] ? J1 : J2;
  const cyl = {
    boom: [BCYL_BASE, bp(BCYL_ROD)],
    stick: [bp(SCYL_BASE), sp(STICK_TAIL)],
    bucket: [sp(KCYL_BASE), J],
  };
  return {ab, as, ak, T, P, A, C, J, cyl, tip: kp(TIP), L: {boom: len(sub(cyl.boom[1], cyl.boom[0])), stick: len(sub(cyl.stick[1], cyl.stick[0])), bucket: len(sub(cyl.bucket[1], cyl.bucket[0]))}};
}

// slider ranges; each cylinder depends on one joint only, so its stroke is found by sweeping that joint
const RANGE = {a1: [-15, 55], a2: [35, 155], a3: [-45, 145], sw: [-180, 180]};
const SPAN = {boom: [9, 0], stick: [9, 0], bucket: [9, 0]};
for (let i = 0; i <= 200; i++) {
  const k = i / 200;
  const L1 = kin(lerp(...RANGE.a1, k), 90, 40).L.boom, L2 = kin(10, lerp(...RANGE.a2, k), 40).L.stick, L3 = kin(10, 90, lerp(...RANGE.a3, k)).L.bucket;
  SPAN.boom = [Math.min(SPAN.boom[0], L1), Math.max(SPAN.boom[1], L1)];
  SPAN.stick = [Math.min(SPAN.stick[0], L2), Math.max(SPAN.stick[1], L2)];
  SPAN.bucket = [Math.min(SPAN.bucket[0], L3), Math.max(SPAN.bucket[1], L3)];
}
// 343 bar working pressure on the cap side: F = p * A
const BAR = 343, BORE = {boom: 140, stick: 150, bucket: 130}, COUNT = {boom: 2, stick: 1, bucket: 1};
const force = (k) => (BAR * 1e5 * Math.PI * (BORE[k] / 2000) ** 2 * COUNT[k]) / 1000;

// ------------------------------------------------------------------ the dig cycle: one input (time) drives the pose
const CYCLE = 14;
const KEYS = [ // t, boom, stick, bucket, swing
  [0.0, 15, 55, -20, 0], [1.8, 2, 60, -10, 0], [3.0, 9, 88, 8, 0], [4.2, -3, 115, 40, 0], [5.8, -2, 120, 125, 0],
  [7.4, 38, 105, 130, 0], [9.4, 38, 105, 130, 90], [10.9, 38, 70, -25, 90], [14.0, 15, 55, -20, 0],
];
const PHASES = [['DIG', 0], ['CURL', 4.2], ['LIFT', 5.8], ['SWING', 7.4], ['DUMP', 9.4], ['RETURN', 10.9]];
const PHASE_TXT = [
  'Boom lowers, teeth go in, the stick cylinder pulls the stick through the ground.',
  'The bucket cylinder curls the bucket shut around the load.',
  'Both boom cylinders extend and lift the full bucket out of the trench.',
  'The slew motor turns the whole upper 90° on the slew ring.',
  'Stick out, bucket open: the load drops on the spoil heap.',
  'Swing back and reach out for the next bite.',
];
function poseAt(tc) {
  const t = ((tc % CYCLE) + CYCLE) % CYCLE;
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const [t0, ...v0] = KEYS[i], [t1, ...v1] = KEYS[i + 1];
  const k = ease((t - t0) / (t1 - t0));
  return v0.map((v, j) => lerp(v, v1[j], k));
}
const phaseAt = (tc) => { const t = ((tc % CYCLE) + CYCLE) % CYCLE; let p = 0; PHASES.forEach(([, s], i) => { if (t >= s) p = i; }); return p; };
const loadAt = (tc) => { const t = ((tc % CYCLE) + CYCLE) % CYCLE; return t < 4.6 ? 0 : t < 5.8 ? ease((t - 4.6) / 1.2) : t < 9.9 ? 1 : t < 10.9 ? 1 - ease((t - 9.9) / 1) : 0; };

// ------------------------------------------------------------------ scene
const app = document.getElementById('app');
const canvas = document.createElement('canvas');
canvas.id = 'gl';
app.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, preserveDrawingBuffer: true});
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 400);
scene.add(new THREE.HemisphereLight(0xffffff, 0x2c4560, 1.7));
const sun = new THREE.DirectionalLight(0xffffff, 1.9);
sun.position.set(6, 12, 9);
scene.add(sun);

const INK = '#F8F5EF', INK2 = '#B8C6D3', ACC = '#F0A66A';
const PARTS = {}; // name -> {fills:[], lines:[], ink, dim, acc}
const part = (name, ink = INK) => (PARTS[name] ||= {name, fills: [], lines: [], ink: new THREE.Color(ink), dim: 1, acc: 0, reveal: 1});
const resolution = new THREE.Vector2(W, H);

function inkFor(mesh, p, thresh = 28, over = 0.04) {
  const e = new THREE.EdgesGeometry(mesh.geometry, thresh).attributes.position.array;
  const pos = new Float32Array(e.length);
  for (let i = 0; i < e.length; i += 6) { // overshoot each stroke a little, like an architect's line
    const a = new THREE.Vector3(e[i], e[i + 1], e[i + 2]), b = new THREE.Vector3(e[i + 3], e[i + 4], e[i + 5]);
    const dlt = b.clone().sub(a), L = dlt.length();
    if (L > 1e-6) dlt.multiplyScalar(Math.min(over, L * 0.12) / L);
    a.sub(dlt); b.add(dlt);
    pos.set([a.x, a.y, a.z, b.x, b.y, b.z], i);
  }
  return addLines(mesh, p, pos);
}
function addLines(host, p, pos) {
  const g = new LineSegmentsGeometry();
  g.setPositions(pos);
  const m = new LineMaterial({color: p.ink.clone(), linewidth: 1.5, transparent: true, depthTest: true, resolution});
  const l = new LineSegments2(g, m);
  l.renderOrder = 2;
  l.userData.count = pos.length / 6;
  l.userData.pos = pos;
  host.add(l);
  p.lines.push(l);
  return l;
}
function fill(geom, color, p, {thresh = 28, ink = true, map = null} = {}) {
  const mats = (Array.isArray(color) ? color : [color]).map((c) => new THREE.MeshLambertMaterial({
    color: c === 'hatch' ? '#ffffff' : c, map: c === 'hatch' ? map : null, transparent: true, opacity: 1, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  }));
  const mesh = new THREE.Mesh(geom, mats.length > 1 ? mats : mats[0]);
  mesh.renderOrder = 1;
  p.fills.push(mesh);
  if (ink) inkFor(mesh, p, thresh);
  return mesh;
}
const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const prism = (pts, depth, z = 0) => {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: false, curveSegments: 6}).translate(0, 0, z - depth / 2);
};
const pinGeo = (r, w) => new THREE.CylinderGeometry(r, r, w, 18).rotateX(Math.PI / 2);

// hatch for cut earth (the section symbol on construction drawings)
const hatch = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#1a3550'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(184,198,211,.42)'; g.lineWidth = 2;
  for (let i = -128; i < 256; i += 22) { g.beginPath(); g.moveTo(i, 128); g.lineTo(i + 128, 0); g.stroke(); }
  g.fillStyle = 'rgba(184,198,211,.35)';
  for (let i = 0; i < 40; i++) { const x = (i * 53) % 128, y = (i * 97) % 128; g.fillRect(x, y, 2.4, 2.4); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1); t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
const ORANGE = '#D87532', NAVY2 = '#2C4560', NAVY3 = '#3B5A7A', STEEL = '#B8C6D3', CHROME = '#EEF2F6', PAPER = '#F8F5EF';

// ground: earth blocks around an open trench, cut toward the viewer so the bucket can be seen digging
const world = new THREE.Group(); scene.add(world);
{
  const p = part('ground', INK2);
  const earth = (x0, x1, y0, y1, z0, z1) => {
    const g = box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const uv = g.attributes.uv; // tile the hatch at ~1 m
    const n = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) {
      const pz = Math.abs(n.getZ(i)) > 0.5, px = Math.abs(n.getX(i)) > 0.5;
      uv.setXY(i, uv.getX(i) * (pz ? x1 - x0 : px ? z1 - z0 : x1 - x0) / 1.4, uv.getY(i) * (pz || px ? y1 - y0 : z1 - z0) / 1.4);
    }
    world.add(fill(g, ['hatch', 'hatch', '#1E3A52', 'hatch', 'hatch', 'hatch'], p, {map: hatch}));
  };
  earth(-8, 16, -3, 0, -13, -0.8);
  earth(-8, 3.3, -3, 0, -0.8, 4.5);
  earth(9.9, 16, -3, 0, -0.8, 4.5);
  earth(3.3, 9.9, -3, -2.45, -0.8, 4.5);
}
// spoil heap where the dump pose drops its load (slew +90 turns the arm to -z)
const dumpR = (() => { const k = kin(38, 70, -25); return (k.P[0] + k.tip[0]) / 2; })();
{
  const p = part('ground', INK2);
  const g = new THREE.ConeGeometry(2.1, 1.35, 16, 1).translate(0, 0.675, 0).rotateY(0.3);
  const m = fill(g, 'hatch', p, {thresh: 50, map: hatch});
  m.position.set(0, 0, -dumpR);
  world.add(m);
}

// lower: tracks + carbody
const lower = new THREE.Group(); scene.add(lower);
{
  const p = part('tracks');
  for (const z of [-1.19, 1.19]) {
    const s = 1;
    const pts = [[-2.25, 0.1], [-1.75, 0], [1.75, 0], [2.25, 0.1], [2.45, 0.5], [2.15, 0.92], [-2.15, 0.92], [-2.45, 0.5]];
    const tr = fill(prism(pts.map(([x, y]) => [x * s, y]), 0.6, z), '#1E3A52', p);
    lower.add(tr);
    const fr = fill(box(3.6, 0.42, 0.46, 0, 0.5, z), NAVY3, p);
    lower.add(fr);
    for (const x of [-1.95, 1.95]) lower.add(fill(pinGeo(0.36, 0.62).translate(x, 0.5, z), NAVY3, p, {thresh: 40}));
    // track shoe lines on the outer face
    const shoe = [];
    for (let x = -1.7; x <= 1.71; x += 0.22) shoe.push(x, 0.0, z + Math.sign(z) * 0.301, x, 0.16, z + Math.sign(z) * 0.301);
    addLines(lower, p, new Float32Array(shoe));
  }
  lower.add(fill(box(1.6, 0.4, 1.9, 0, 0.75, 0), NAVY2, p));
  const ps = part('slew');
  lower.add(fill(new THREE.CylinderGeometry(0.98, 0.98, 0.16, 32).translate(0, 1.0, 0), STEEL, ps, {thresh: 40}));
  const teeth = [];
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; teeth.push(Math.cos(a) * 0.98, 0.92, Math.sin(a) * 0.98, Math.cos(a) * 0.98, 1.08, Math.sin(a) * 0.98); }
  addLines(lower, ps, new Float32Array(teeth));
}

// upper: deck, hood, tank, counterweight, cab - turns on the slew ring
const upper = new THREE.Group(); scene.add(upper);
const upperBody = new THREE.Group(); upper.add(upperBody);
const cabG = new THREE.Group(); upper.add(cabG);
const cwG = new THREE.Group(); upper.add(cwG);
{
  const p = part('upper');
  upperBody.add(fill(box(3.3, 0.3, 2.7, -0.55, 1.23, 0), ORANGE, p));
  upperBody.add(fill(box(1.65, 1.0, 2.7, -1.38, 1.88, 0), ORANGE, p));
  upperBody.add(fill(box(1.5, 0.85, 0.85, 0.25, 1.8, -0.92), ORANGE, p));
  upperBody.add(fill(box(0.28, 0.7, 0.28, -0.9, 2.62, -0.6), NAVY2, p)); // exhaust stack
  // hood louvres
  const lv = [];
  for (let x = -2.05; x <= -0.8; x += 0.14) lv.push(x, 2.385, -1.1, x, 2.385, -0.2);
  addLines(upperBody, p, new Float32Array(lv));
  const pc = part('cab');
  const cab = [[-0.65, 0], [0.95, 0], [0.95, 1.25], [0.55, 1.65], [-0.65, 1.65]];
  const cg = prism(cab, 0.95, 0.85); cg.translate(0, 1.38, 0);
  cabG.add(fill(cg, ORANGE, pc));
  // windows: glass panes as faint fills with their own frames
  const glass = (geo) => cabG.add(fill(geo, '#F7CEAD', pc, {thresh: 30}));
  glass(prism([[-0.45, 0.45], [0.82, 0.45], [0.82, 1.18], [0.48, 1.5], [-0.45, 1.5]], 0.02, 1.335).translate(0, 1.38, 0));
  glass(prism([[0, 0.42], [0.6, 0.42], [0.6, 1.25], [0, 1.25]], 0.02, 0).rotateY(-Math.PI / 2).translate(0.965, 1.38, 0.85 - 0.3));
  const pw = part('counterweight');
  const cw = [[-2.2, 0], [-2.62, 0.05], [-2.78, 0.45], [-2.7, 1.0], [-2.2, 1.12]];
  cwG.add(fill(prism(cw, 2.7, 0).translate(0, 1.1, 0), ORANGE, pw));
  const cwl = [];
  for (let z = -1.2; z <= 1.21; z += 0.3) cwl.push(-2.77, 1.55, z, -2.77, 1.75, z);
  addLines(cwG, pw, new Float32Array(cwl));
}

// arm groups live in the upper's frame
const armRoot = new THREE.Group(); upper.add(armRoot);
const boomG = new THREE.Group(), stickG = new THREE.Group(), bucketG = new THREE.Group(), guideG = new THREE.Group(), blinkG = new THREE.Group();
armRoot.add(boomG, stickG, bucketG, guideG, blinkG);
const loadM = (() => {
  const pb = part('bucket');
  boomG.add(fill(prism([[-0.4, 0.15], [-0.35, -0.2], [0.2, -0.38], [2.5, 0.2], [5.7, -0.22], [5.92, 0.0], [5.75, 0.25], [2.95, 1.45], [2.35, 1.45], [0.0, 0.4]], 0.5, ARMZ), ORANGE, part('boom')));
  for (const [x, y, w] of [[0, 0, 0.7], [BOOM_L, 0, 0.62], [BCYL_ROD[0], BCYL_ROD[1], 0.82], [SCYL_BASE[0], SCYL_BASE[1], 0.36]]) boomG.add(fill(pinGeo(0.09, w).translate(x, y, ARMZ), PAPER, part('boom'), {thresh: 40}));
  stickG.add(fill(prism([[-0.9, -0.28], [-0.6, -0.45], [0.4, -0.31], [2.25, -0.16], [3.02, -0.13], [3.07, 0.12], [2.6, 0.15], [2.42, 0.37], [2.25, 0.17], [0.25, 0.33], [0.05, 0.52], [-0.15, 0.32], [-0.5, 0.3]], 0.42, ARMZ), ORANGE, part('stick')));
  for (const [x, y] of [[0, 0], [STICK_L, 0], STICK_TAIL, KCYL_BASE, GUIDE_A]) stickG.add(fill(pinGeo(0.075, 0.52).translate(x, y, ARMZ), PAPER, part('stick'), {thresh: 40}));
  bucketG.add(fill(prism([[-0.18, 0.05], [0.0, -0.22], [1.45, -0.12], [1.6, 0.03], [1.4, 0.45], [0.95, 0.72], [0.4, 0.7], [-0.04, 0.52]], 1.0, ARMZ), ORANGE, pb));
  for (let i = 0; i < 5; i++) bucketG.add(fill(box(0.24, 0.08, 0.1, 1.66, -0.02, ARMZ - 0.4 + i * 0.2), CHROME, pb, {thresh: 30}));
  const ld = fill(new THREE.SphereGeometry(0.55, 10, 6).scale(1.2, 0.55, 0.85).translate(0.8, -0.18, ARMZ), '#6b4a33', part('load', INK2), {thresh: 35});
  bucketG.add(ld);
  const pl = part('linkage');
  guideG.add(fill(box(1, 0.12, 0.5, 0.5, 0, ARMZ), STEEL, pl));
  blinkG.add(fill(box(1, 0.14, 0.62, 0.5, 0, ARMZ), STEEL, pl));
  blinkG.add(fill(pinGeo(0.07, 0.7).translate(0, 0, ARMZ), PAPER, pl, {thresh: 40}));
  return ld;
})();

// hydraulic cylinders: barrel fixed at the base pin, rod slides out to the rod pin
function makeCyl(name, key, r, zs) {
  const p = part(name);
  const [lmin, lmax] = SPAN[key];
  const lbar = lmin - 0.12, lrod = lmax - lbar + 0.18;
  const units = zs.map((z) => {
    const g = new THREE.Group();
    const barrel = fill(new THREE.CylinderGeometry(r, r, lbar, 20, 1).translate(0, lbar / 2, 0), STEEL, p, {ink: false});
    const rod = fill(new THREE.CylinderGeometry(r * 0.55, r * 0.55, lrod, 14, 1).translate(0, lrod / 2, 0), CHROME, p, {ink: false});
    // pen lines for round parts: two side lines + end rings (what a draughtsman would draw)
    const sideLines = (rr, l) => {
      const a = [rr, 0, 0, rr, l, 0, -rr, 0, 0, -rr, l, 0, 0, 0, rr, 0, l, rr, 0, 0, -rr, 0, l, -rr];
      for (const y of [0, l]) for (let i = 0; i < 16; i++) { const t0 = (i / 16) * Math.PI * 2, t1 = ((i + 1) / 16) * Math.PI * 2; a.push(Math.cos(t0) * rr, y, Math.sin(t0) * rr, Math.cos(t1) * rr, y, Math.sin(t1) * rr); }
      return new Float32Array(a);
    };
    addLines(barrel, p, sideLines(r, lbar));
    addLines(rod, p, sideLines(r * 0.55, lrod));
    g.add(barrel, rod);
    g.position.z = z;
    armRoot.add(g);
    return {g, barrel, rod, z0: z};
  });
  return {p, key, units, lrod};
}
const CYLS = [makeCyl('boomCyl', 'boom', 0.11, [ARMZ - 0.38, ARMZ + 0.38]), makeCyl('stickCyl', 'stick', 0.12, [ARMZ]), makeCyl('bucketCyl', 'bucket', 0.1, [ARMZ])];
const BARREL_COL = new THREE.Color(STEEL), HOT = new THREE.Color(ACC);

// ------------------------------------------------------------------ parts, info, focus
const INFO = {
  boom: ['Boom', 'The main lifting arm. It pivots on the upper frame; the two cylinders underneath raise and lower it.', () => `5.7 m long · 2 cylinders below`],
  boomCyl: ['Boom cylinders', 'Two cylinders, one each side of the boom. Extend = boom goes up.', () => `2 × Ø${BORE.boom} mm · stroke ${mm(SPAN.boom[1] - SPAN.boom[0])} · ${fmt(force('boom'))} kN push at ${BAR} bar`],
  stick: ['Stick (dipper arm)', 'Hangs from the boom tip and swings in and out. Pulling it in is the main digging stroke.', () => `2.9 m long`],
  stickCyl: ['Stick cylinder', 'Sits on top of the boom. Extend = stick pulls in towards the machine and drags the teeth through the ground.', () => `Ø${BORE.stick} mm · stroke ${mm(SPAN.stick[1] - SPAN.stick[0])} · ${fmt(force('stick'))} kN push`],
  linkage: ['Bucket linkage', 'A guide link and a bucket link (a four-bar linkage) turn a short straight push into a big turn of the bucket.', () => `${Math.round(RANGE.a3[1] - RANGE.a3[0])}° of bucket turn from ${mm(SPAN.bucket[1] - SPAN.bucket[0])} of stroke`],
  bucketCyl: ['Bucket cylinder', 'Runs along the stick to the linkage. Extend = bucket curls shut; retract = bucket opens and dumps.', () => `Ø${BORE.bucket} mm · ${fmt(force('bucket'))} kN push`],
  bucket: ['Bucket', 'Five teeth break the ground; the curved back holds the load while it is lifted and swung.', () => `≈1.0 m³ · ≈1.8 t of wet clay`],
  slew: ['Slew ring', 'A large bearing with a gear ring. A hydraulic motor walks a pinion round it and turns the whole upper 360°.', () => `Ø2.0 m bearing · endless turn`],
  tracks: ['Tracks', 'Steel shoes spread the machine\'s weight so it does not sink, and the drive motors at the back push it along.', () => `600 mm shoes · ≈0.45 kg/cm² ground pressure at 20 t`],
  counterweight: ['Counterweight', 'Cast iron at the back balances a full bucket at full reach so the machine does not tip forward.', () => `≈3.7 t`],
  cab: ['Cab', 'The operator drives the four motions with two joysticks: left = swing + stick, right = boom + bucket.', () => `ISO control pattern`],
};
const FOCUS_PARTS = {boomCyl: ['boomCyl'], stickCyl: ['stickCyl'], linkage: ['linkage', 'bucketCyl'], bucketCyl: ['bucketCyl', 'linkage'], slew: ['slew'], tracks: ['tracks'], boom: ['boom'], stick: ['stick'], bucket: ['bucket', 'load'], counterweight: ['counterweight'], cab: ['cab']};
const mm = (m) => `${Math.round(m * 1000)} mm`;
const fmt = (n) => Math.round(n).toLocaleString('en-US');

// ------------------------------------------------------------------ UI
const ui = document.createElement('div');
ui.className = 'ui off';
const BTN = ['boom', 'boomCyl', 'stick', 'stickCyl', 'bucket', 'linkage', 'slew', 'tracks', 'counterweight', 'cab'];
ui.innerHTML = `
<div class="ttl"><h1>How an excavator digs</h1><p>A 20-tonne digger moves its bucket with three hydraulic cylinders, one linkage and a turning ring. Every number below comes from the same model that moves the parts.</p></div>
<div class="card lcol">
  <div class="hd">BUCKET TIP · LIVE</div>
  <div class="kv"><div><b id="vReach">0.0</b><span>reach, m</span></div><div><b id="vDepth">0.0</b><span id="vDepthL">height, m</span></div><div><b id="vSwing">0°</b><span>swing</span></div></div>
  <div class="hd">CYLINDERS</div>
  ${[['boom', 'Boom ×2'], ['stick', 'Stick'], ['bucket', 'Bucket']].map(([k, n]) => `<div class="cyl" id="c_${k}"><div class="crow"><span class="nm">${n}</span><span class="st" id="s_${k}">HOLD</span></div><div class="bar"><i id="b_${k}"></i></div><div class="meta"><span id="l_${k}"></span><span>${fmt(force(k))} kN</span></div></div>`).join('')}
  <div class="drive"><div class="hd">DRIVE IT YOURSELF</div>
  ${[['a1', 'Boom'], ['a2', 'Stick'], ['a3', 'Bucket'], ['sw', 'Swing']].map(([k, n]) => `<label class="sl"><span>${n}</span><input type="range" id="r_${k}" min="${RANGE[k][0]}" max="${RANGE[k][1]}" step="0.5"><em id="e_${k}"></em></label>`).join('')}
  </div>
</div>
<div class="card rcol">
  <div class="hd">TAKE IT APART</div>
  <div class="grid2">${BTN.map((k) => `<button data-f="${k}">${INFO[k][0]}</button>`).join('')}</div>
  <div class="pinfo" id="info"></div>
  <div class="hd">VIEW</div>
  <div class="grid3"><button data-v="three">3/4</button><button data-v="side">Side</button><button data-v="top">Top</button></div>
  <div class="grid3 sec"><button id="bExp">Exploded</button><button id="bSk">Pen only</button><button id="bRe">Redraw</button></div>
</div>
<div class="card cycle">
  <div class="top"><button class="play" id="bPlay">Pause</button><button class="apart" id="bExp2">Take apart</button><div class="ph">${PHASES.map(([n], i) => `<button data-p="${i}">${n}</button>`).join('')}</div></div>
  <div class="tape"><i id="tape"></i></div>
  <div class="note"><span id="phTxt"></span><span>cycle ${CYCLE} s · ≈${Math.round(0.9 * 3600 / CYCLE)} m³/h in theory</span></div>
</div>
<div class="tblock"><div><small>DRAWING</small><b>EXCAVATOR · ARM TEARDOWN</b></div><div><small>DRG NO.</small><b>EXC-01 REV A</b></div><div><small>DRAWN</small><b>R.G.FORGE</b></div><div><small>SCALE</small><b>NTS · v${VERSION}</b></div></div>
<div class="chip tour" id="chip"><i></i><span id="chipT"></span></div>
`;
app.appendChild(ui);
const lead = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
lead.setAttribute('class', 'lead');
lead.innerHTML = '<path id="ldp" fill="none" stroke="#F8F5EF" stroke-width="1.5"/><circle id="ldc" r="4" fill="none" stroke="#F8F5EF" stroke-width="1.5"/>';
app.appendChild(lead);
const lbl = document.createElement('div'); lbl.className = 'lbl'; lbl.style.opacity = 0; app.appendChild(lbl);
const wlbl = document.createElement('div'); wlbl.className = 'lbl acc'; wlbl.style.opacity = 0; app.appendChild(wlbl);
const pen = document.createElement('div'); pen.className = 'pen';
pen.innerHTML = '<svg viewBox="0 0 46 46"><g transform="rotate(-38 0 46)"><path d="M0 46 l6 -4 v8z" fill="#F8F5EF"/><rect x="6" y="41" width="30" height="10" fill="#D87532" stroke="#F8F5EF" stroke-width="1.2"/><rect x="36" y="41" width="6" height="10" fill="#B8C6D3" stroke="#F8F5EF" stroke-width="1.2"/></g></svg>';
app.appendChild(pen);
const note = document.createElement('div'); note.className = 'sketchnote'; note.textContent = 'DRAWING THE MACHINE…'; app.appendChild(note);
const turn = document.createElement('div'); turn.className = 'turn'; turn.textContent = 'Turn your phone sideways for the full drawing'; document.body.appendChild(turn);
const $ = (id) => document.getElementById(id);

// ------------------------------------------------------------------ state
const S = {
  tc: Number(Q.get('t') || 0), playing: !Q.has('still'), speed: 1,
  mode: Q.has('still') ? 'manual' : 'tour', idle: 0, manualPose: null,
  focus: Q.get('focus') || null, explode: Q.has('explode') ? 1 : 0, explodeT: Q.has('explode') ? 1 : 0, sketchOnly: false,
  intro: Q.has('nointro') || Q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches ? 99 : Number(Q.get('intro') ?? 0), introFrozen: Q.has('intro'),
  view: Q.get('view') || 'three', tourStep: -1, tourT: 0,
};
const VIEWS = {
  three: {target: [3.2, 0.6, -0.6], az: 34, el: 22, dist: 21},
  side: {target: [4.4, 1.2, 0], az: 2, el: 6, dist: 24},
  top: {target: [0.8, 0, -3.6], az: 0, el: 80, dist: 27},
  bucket: {target: null, az: -22, el: 20, dist: 7.5},
  exploded: {target: [4.2, 1.6, 0], az: 38, el: 20, dist: 26},
};
const cam = {...VIEWS[S.view], target: [...(VIEWS[S.view].target || [5, 0, 0])]};
const camGoal = {...VIEWS[S.view], target: VIEWS[S.view].target && [...VIEWS[S.view].target]};
const TOUR = [
  {d: 9, view: 'three', focus: null},
  {d: 8, view: 'side', focus: 'boomCyl'},
  {d: 8, view: 'side', focus: 'stickCyl'},
  {d: 8, view: 'bucket', focus: 'linkage'},
  {d: 7, view: 'three', focus: 'slew'},
  {d: 8, view: 'exploded', focus: null, explode: 1},
  {d: 7, view: 'three', focus: 'tracks'},
];

function setView(v) { S.view = v; const g = VIEWS[v]; Object.assign(camGoal, g, {target: g.target && [...g.target]}); syncButtons(); }
function setFocus(f) { S.focus = f; syncButtons(); }
function takeOver() { if (S.mode === 'tour') { S.mode = 'manual'; } S.idle = 0; syncButtons(); }
function syncButtons() {
  ui.querySelectorAll('[data-f]').forEach((b) => b.classList.toggle('on', b.dataset.f === S.focus));
  ui.querySelectorAll('[data-v]').forEach((b) => b.classList.toggle('on', b.dataset.v === S.view));
  $('bExp').classList.toggle('on', S.explode > 0.5);
  $('bExp2').classList.toggle('on', S.explode > 0.5);
  $('bSk').classList.toggle('on', S.sketchOnly);
  $('bPlay').textContent = S.playing ? 'Pause' : 'Play';
  $('chip').classList.toggle('tour', S.mode === 'tour');
  $('chipT').textContent = S.mode === 'tour' ? 'AUTO TOUR · click or drag to take control' : `YOU ARE DRIVING · tour resumes after ${IDLE} s idle`;
  const f = S.focus && INFO[S.focus];
  $('info').innerHTML = f ? `<b>${f[0]}</b>${f[1]}<span class="sp">${f[2]()}</span>` : `<b>${PHASES[phaseAt(S.tc)][0][0] + PHASES[phaseAt(S.tc)][0].slice(1).toLowerCase()}</b>${PHASE_TXT[phaseAt(S.tc)]}<span class="sp">Pick a part to isolate it.</span>`;
}
ui.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  takeOver();
  if (b.dataset.f) setFocus(S.focus === b.dataset.f ? null : b.dataset.f);
  else if (b.dataset.v) setView(b.dataset.v);
  else if (b.dataset.p) { S.tc = PHASES[+b.dataset.p][1] + 0.01; S.manualPose = null; S.playing = false; syncButtons(); }
  else if (b.id === 'bPlay') { S.playing = !S.playing; if (S.playing) S.manualPose = null; syncButtons(); }
  else if (b.id === 'bExp' || b.id === 'bExp2') { S.explode = S.explode > 0.5 ? 0 : 1; syncButtons(); }
  else if (b.id === 'bSk') { S.sketchOnly = !S.sketchOnly; syncButtons(); }
  else if (b.id === 'bRe') { S.intro = 0; S.introFrozen = false; }
});
$('chip').addEventListener('click', () => { if (S.mode === 'tour') takeOver(); else { S.mode = 'tour'; S.tourStep = -1; S.playing = true; S.manualPose = null; syncButtons(); } });
for (const k of ['a1', 'a2', 'a3', 'sw']) {
  $(`r_${k}`).addEventListener('input', (e) => {
    takeOver();
    if (!S.manualPose) S.manualPose = poseAt(S.tc);
    S.manualPose[['a1', 'a2', 'a3', 'sw'].indexOf(k)] = +e.target.value;
    S.playing = false; syncButtons();
  });
}
// orbit + zoom on the canvas
let drag = null;
canvas.addEventListener('pointerdown', (e) => { takeOver(); drag = {x: e.clientX, y: e.clientY, az: camGoal.az, el: camGoal.el}; canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag'); });
canvas.addEventListener('pointermove', (e) => { if (!drag) return; camGoal.az = drag.az - (e.clientX - drag.x) * 0.3 / scale; camGoal.el = clamp(drag.el + (e.clientY - drag.y) * 0.2 / scale, 2, 85); });
addEventListener('pointerup', () => { drag = null; canvas.classList.remove('drag'); });
canvas.addEventListener('wheel', (e) => { if (EMBED) return; e.preventDefault(); takeOver(); camGoal.dist = clamp(camGoal.dist * Math.exp(e.deltaY * 0.001), 6, 45); }, {passive: false});
addEventListener('keydown', (e) => { if (e.key === ' ' && e.target === document.body) { e.preventDefault(); takeOver(); S.playing = !S.playing; syncButtons(); } });

let scale = 1;
function fit() {
  if (EMBED) {
    W = Math.max(200, innerWidth); H = Math.max(200, innerHeight); scale = 1;
    app.style.width = canvas.style.width = `${W}px`; app.style.height = canvas.style.height = `${H}px`; app.style.transform = 'none';
  } else {
    scale = Math.min(innerWidth / W, innerHeight / H);
    app.style.transform = `translate(${(innerWidth - W * scale) / 2}px, ${(innerHeight - H * scale) / 2}px) scale(${scale})`;
  }
  camera.aspect = W / H;
  // embed: keep the machine centred in the space above the control bar
  const bar = EMBED ? (ui.querySelector('.cycle')?.offsetHeight || 100) + 10 : 0;
  if (bar) camera.setViewOffset(W, H, 0, bar / 2, W, H); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  lead.setAttribute('width', W); lead.setAttribute('height', H);
  const pr = clamp((devicePixelRatio || 1) * scale, 0.75, 2);
  renderer.setPixelRatio(pr);
  renderer.setSize(W, H, false);
  resolution.set(W * pr, H * pr);
  for (const p of Object.values(PARTS)) for (const l of p.lines) { l.material.resolution.copy(resolution); l.material.linewidth = 1.5 * pr; }
}
addEventListener('resize', fit);
fit();
document.fonts?.ready.then(fit);

// ------------------------------------------------------------------ the sketch order: which part the pen draws when
const DRAW = [['ground', 0, 0.9], ['tracks', 0.6, 1.7], ['slew', 1.5, 1.9], ['upper', 1.8, 2.9], ['counterweight', 2.6, 3.0], ['cab', 2.8, 3.4], ['boom', 3.3, 4.0], ['stick', 3.9, 4.4], ['bucket', 4.3, 4.9], ['load', 4.8, 4.85], ['linkage', 4.8, 5.1], ['boomCyl', 5.0, 5.5], ['stickCyl', 5.3, 5.7], ['bucketCyl', 5.5, 5.9]];
const WASH0 = 6.0, WASH1 = 7.2, INTRO_END = 7.6;

// ------------------------------------------------------------------ per frame
const tmpV = new THREE.Vector3();
const project = (v) => { tmpV.copy(v).project(camera); return {x: (tmpV.x * 0.5 + 0.5) * W, y: (-tmpV.y * 0.5 + 0.5) * H, ok: tmpV.z < 1}; };
const armWorld = (pt2, z = ARMZ) => { const v = new THREE.Vector3(pt2[0], pt2[1], z); return armRoot.localToWorld(v); };
let prevL = null, last = performance.now(), hold = {boom: 0, stick: 0, bucket: 0};

let hidden = false;
addEventListener('message', (e) => { if (e.data === 'td:pause') hidden = true; else if (e.data === 'td:play') { hidden = false; last = performance.now(); } });
function frame(now) {
  if (hidden) { requestAnimationFrame(frame); return; }
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  // intro clock
  if (!S.introFrozen && S.intro < 99) S.intro += dt;
  const intro = S.intro;
  const introDone = intro >= INTRO_END;
  // tour
  if (introDone) {
    if (S.mode === 'manual') { S.idle += dt; if (S.idle > IDLE && !drag) { S.mode = 'tour'; S.tourStep = -1; S.playing = true; S.manualPose = null; syncButtons(); } }
    if (S.mode === 'tour' && !Q.has('still')) {
      S.tourT -= dt;
      if (S.tourStep < 0 || S.tourT <= 0) {
        S.tourStep = (S.tourStep + 1) % TOUR.length;
        const st = TOUR[S.tourStep];
        S.tourT = st.d; S.explode = st.explode || 0; setView(st.view); setFocus(st.focus);
      }
    }
    if (S.playing) S.tc = (S.tc + dt * S.speed) % CYCLE;
  }
  const pose = S.manualPose || poseAt(S.tc);
  const [a1, a2, a3, sw] = pose;
  const k = kin(a1, a2, a3);

  // explode, ease toward goal
  S.explodeT = lerp(S.explodeT, S.explode, 1 - Math.exp(-dt * 4));
  const e = S.explodeT;

  // transforms
  upper.rotation.y = sw * D;
  upper.position.y = e * 1.5;
  cabG.position.set(0, e * 1.1, e * 0.9);
  cwG.position.set(-e * 1.1, 0, 0);
  armRoot.position.set(0, e * 0.4, 0);
  boomG.position.set(FOOT[0], FOOT[1], 0); boomG.rotation.z = k.ab;
  stickG.position.set(k.T[0] + Math.cos(k.as) * e * 0.8, k.T[1] + Math.sin(k.as) * e * 0.8, 0); stickG.rotation.z = k.as;
  const off = [Math.cos(k.as) * e * 1.7, Math.sin(k.as) * e * 1.7];
  bucketG.position.set(k.P[0] + off[0], k.P[1] + off[1], 0); bucketG.rotation.z = k.ak;
  const link = (g, a, b, oz) => { g.position.set(a[0] + off[0] * 0.75, a[1] + off[1] * 0.75, oz); g.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); g.scale.x = len(sub(b, a)); };
  link(guideG, k.A, k.J, e * 0.9); link(blinkG, k.J, k.C, e * 0.9);
  loadM.scale.setScalar(Math.max(0.001, S.manualPose ? 0.001 : loadAt(S.tc)));
  const vel = {};
  for (const c of CYLS) {
    const [a, b] = k.cyl[c.key];
    const L = len(sub(b, a)), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2;
    for (const u of c.units) {
      u.g.position.set(a[0], a[1], u.z0 + e * 1.6);
      u.g.rotation.z = ang;
      u.rod.position.y = L - c.lrod;
    }
    // speed of the stroke: from the analytic pose a moment ahead (cycle) or from the last frame (sliders)
    let v;
    if (!S.manualPose && (S.playing || Q.has('still'))) { const k2 = poseAt(S.tc + 0.06); v = (kin(k2[0], k2[1], k2[2]).L[c.key] - L) / 0.06; }
    else v = prevL ? (L - prevL[c.key]) / Math.max(dt, 1e-3) : 0;
    hold[c.key] = lerp(hold[c.key], v, 0.35);
    vel[c.key] = hold[c.key];
  }
  prevL = k.L;

  // camera
  if (camGoal.target === null || S.view === 'bucket') { const p = armWorld(k.P); camGoal.target = [p.x, p.y - 0.3, p.z]; }
  const kc = 1 - Math.exp(-dt * 2.2);
  cam.az = lerp(cam.az, camGoal.az, kc); cam.el = lerp(cam.el, camGoal.el, kc); cam.dist = lerp(cam.dist, camGoal.dist, kc);
  cam.target = cam.target.map((v, i) => lerp(v, camGoal.target[i], kc));
  if (S.intro < INTRO_END && !introDone) { Object.assign(cam, {az: camGoal.az, el: camGoal.el, dist: camGoal.dist}); cam.target = [...camGoal.target]; }
  const ca = cam.az * D, ce = cam.el * D;
  // embed: no side panels, so come closer on wide frames and back off on tall (phone) frames
  const dist = cam.dist * (EMBED ? Math.max(0.8, 1.3 / (W / H)) : 1);
  camera.position.set(cam.target[0] + Math.sin(ca) * Math.cos(ce) * dist, cam.target[1] + Math.sin(ce) * dist, cam.target[2] + Math.cos(ca) * Math.cos(ce) * dist);
  camera.lookAt(...cam.target);
  camera.updateMatrixWorld();
  scene.updateMatrixWorld();

  // focus + working accent + sketch reveal + wash
  const focusSet = S.focus ? FOCUS_PARTS[S.focus] : null;
  const wash = S.sketchOnly ? 0 : ease((intro - WASH0) / (WASH1 - WASH0));
  let penAt = null;
  for (const p of Object.values(PARTS)) {
    const dimGoal = focusSet && introDone ? (focusSet.includes(p.name) ? 1 : p.name === 'ground' ? 0.3 : 0.2) : 1;
    p.dim = lerp(p.dim, dimGoal, 1 - Math.exp(-dt * 6));
    const dr = DRAW.find((x) => x[0] === p.name);
    const rev = dr ? clamp((intro - dr[1]) / (dr[2] - dr[1]), 0, 1) : 1;
    const total = p.lines.reduce((s, l) => s + l.userData.count, 0);
    let shown = Math.floor(total * rev);
    for (const l of p.lines) {
      const n = Math.min(l.userData.count, shown);
      shown -= n;
      l.geometry.instanceCount = n;
      l.visible = n > 0;
      if (rev > 0 && rev < 1 && n > 0 && n < l.userData.count) {
        const q = l.userData.pos, i = (n - 1) * 6;
        penAt = l.localToWorld(new THREE.Vector3(q[i + 3], q[i + 4], q[i + 5]));
      }
      l.material.opacity = (p.name === 'ground' ? 0.55 : 1) * (0.25 + 0.75 * p.dim);
    }
    for (const f of p.fills) {
      for (const m of Array.isArray(f.material) ? f.material : [f.material]) m.opacity = wash * (0.1 + 0.9 * p.dim);
    }
  }
  // working cylinder: barrel washes to the accent and its lines turn orange
  let work = null, workV = 0.08;
  for (const c of CYLS) {
    const v = Math.abs(vel[c.key]);
    const hot = clamp((v - 0.05) / 0.15, 0, 1) * (introDone ? 1 : 0);
    for (const u of c.units) { u.barrel.material.color.copy(BARREL_COL).lerp(HOT, hot); }
    for (const l of c.p.lines) l.material.color.copy(c.p.ink).lerp(HOT, hot);
    if (v > workV) { workV = v; work = c; }
  }

  // panels
  $('vReach').textContent = Math.hypot(k.tip[0], ARMZ).toFixed(1);
  $('vDepth').textContent = Math.abs(k.tip[1]).toFixed(1);
  $('vDepthL').textContent = k.tip[1] < 0 ? 'depth, m' : 'height, m';
  $('vSwing').textContent = `${Math.round(sw)}°`;
  for (const c of CYLS) {
    const L = k.L[c.key], [l0, l1] = SPAN[c.key], v = vel[c.key];
    const st = v > 0.05 ? 'ext' : v < -0.05 ? 'ret' : '';
    $(`c_${c.key}`).className = `cyl ${st}`;
    $(`s_${c.key}`).textContent = st === 'ext' ? 'EXTENDING ▲' : st === 'ret' ? 'RETRACTING ▼' : 'HOLD';
    $(`b_${c.key}`).style.width = `${(100 * (L - l0)) / (l1 - l0)}%`;
    $(`l_${c.key}`).textContent = `${fmt(L * 1000)} mm long · ${Math.round((100 * (L - l0)) / (l1 - l0))}% out`;
  }
  ['a1', 'a2', 'a3', 'sw'].forEach((key, i) => { const r = $(`r_${key}`); if (document.activeElement !== r) r.value = pose[i]; $(`e_${key}`).textContent = `${Math.round(pose[i])}°`; });
  const ph = phaseAt(S.tc);
  ui.querySelectorAll('[data-p]').forEach((b, i) => b.classList.toggle('on', i === ph && !S.manualPose));
  $('tape').style.width = `${(100 * S.tc) / CYCLE}%`;
  $('phTxt').textContent = S.manualPose ? 'Driving with the sliders · press Play to run the cycle' : PHASE_TXT[ph];
  if (!S.focus && frame.ph !== ph) { frame.ph = ph; syncButtons(); }
  ui.classList.toggle('off', intro < WASH1 - 0.4);
  note.style.opacity = intro < WASH0 ? 1 : 0;

  // pen
  if (penAt && intro < WASH0) { const s = project(penAt); pen.style.opacity = 1; pen.style.transform = `translate(${s.x}px, ${s.y - 46}px)`; } else pen.style.opacity = 0;

  // labels: focused part (white) and the cylinder doing the work (orange)
  const anchor = {
    boom: () => armWorld(rot([2.9, 1.4], k.ab).map((v, i) => v + FOOT[i])), boomCyl: () => armWorld([(k.cyl.boom[0][0] + k.cyl.boom[1][0]) / 2, (k.cyl.boom[0][1] + k.cyl.boom[1][1]) / 2], ARMZ + 0.38 + e * 1.6),
    stick: () => armWorld(add(k.T, rot([1.4, 0.3], k.as))), stickCyl: () => armWorld([(k.cyl.stick[0][0] + k.cyl.stick[1][0]) / 2, (k.cyl.stick[0][1] + k.cyl.stick[1][1]) / 2], ARMZ + e * 1.6),
    bucketCyl: () => armWorld([(k.cyl.bucket[0][0] + k.cyl.bucket[1][0]) / 2, (k.cyl.bucket[0][1] + k.cyl.bucket[1][1]) / 2], ARMZ + e * 1.6), linkage: () => armWorld(k.J, ARMZ + e * 0.9),
    bucket: () => bucketG.localToWorld(new THREE.Vector3(0.9, 0.7, ARMZ)), slew: () => new THREE.Vector3(0.9, 1.05, 0.5), tracks: () => new THREE.Vector3(1.2, 0.95, 1.5),
    counterweight: () => cwG.localToWorld(new THREE.Vector3(-2.6, 2.2, 0)), cab: () => cabG.localToWorld(new THREE.Vector3(0.2, 3.05, 1.3)),
  };
  const place = (el, key, text, dy) => {
    if (!key || !introDone) { el.style.opacity = 0; return null; }
    const s = project(anchor[key]());
    const lx = EMBED ? clamp(s.x, 90, W - 90) : clamp(s.x, 420, 1180), ly = EMBED ? clamp(s.y - dy, 40, H - 110) : clamp(s.y - dy, 150, 760);
    el.textContent = text; el.style.opacity = s.ok ? 1 : 0;
    el.style.transform = `translate(${lx}px, ${ly}px) translate(-50%, -100%)`;
    return [s, lx, ly];
  };
  const fl = place(lbl, S.focus, S.focus && INFO[S.focus][0], 90);
  const wkey = work ? {boom: 'boomCyl', stick: 'stickCyl', bucket: 'bucketCyl'}[work.key] : null;
  const wl = place(wlbl, wkey !== S.focus ? wkey : null, work ? `${INFO[wkey][0]} · ${vel[work.key] > 0 ? 'extending' : 'retracting'}` : '', 60);
  const ldp = $('ldp'), ldc = $('ldc');
  const tgt = fl || wl;
  if (tgt) { const [s, lx, ly] = tgt; ldp.setAttribute('d', `M${lx} ${ly}L${s.x} ${s.y}`); ldc.setAttribute('cx', s.x); ldc.setAttribute('cy', s.y); lead.style.opacity = 1; } else lead.style.opacity = 0;

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
syncButtons();
// lowest point of the bucket at cycle time tc (for the trench check)
const BUCKET_PTS = [[-0.18, 0.05], [0.0, -0.22], [1.45, -0.12], [1.6, 0.03], [1.4, 0.45], [0.95, 0.72], [0.4, 0.7], TIP];
const bucketLow = (tc) => { const [a1, a2, a3] = poseAt(tc); const k = kin(a1, a2, a3); return Math.min(...BUCKET_PTS.map((p) => add(k.P, rot(p, k.ak))[1])); };
window.SIM = {ready: true, version: VERSION, kin, SPAN, state: S, poseAt, bucketLow};
requestAnimationFrame(frame);
console.log(`[excavator-teardown] ${VERSION} ready`);
