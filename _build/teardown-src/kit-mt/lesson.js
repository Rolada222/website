// R.G.FORGE | discord channel 1554904443055509504
// MT lesson engine 0.0.1 - shared runtime for the mtarise.com "See how it works" drawings (pen sketch on blueprint
// paper, colour wash, cycle with phases, isolate parts, exploded view, sliders, auto tour, ?embed website mode).
// Grew out of the excavator teardown 0.0.2; built with the teardown skill's build tool (MIT) and three.js (MIT).
// A lesson is a plain object (see LESSON API at the bottom of this file) passed to runLesson(def).
import * as THREE from 'three';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';
import {CSS} from './style.js';

export const ENGINE_VERSION = '0.0.3';
export const D = Math.PI / 180;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (x) => { const k = clamp(x, 0, 1); return k * k * k * (k * (k * 6 - 15) + 10); };
export const COLORS = {
  INK: '#F8F5EF', INK2: '#B8C6D3', ACC: '#F0A66A', ORANGE: '#D87532', NAVY: '#14283B', NAVY2: '#2C4560', NAVY3: '#3B5A7A',
  NAVY_DARK: '#1E3A52', STEEL: '#B8C6D3', CHROME: '#EEF2F6', PAPER: '#F8F5EF', WATER: '#6FB7E0', HOTWATER: '#E0574A',
  COPPER: '#C77B4A', TIMBER: '#C9A26B', BRICK: '#A8553A', CONCRETE: '#8D99A6', PLASTER: '#E9E2D3', GLASS: '#F7CEAD',
};
/** keyframes [[t, v0, v1, ...], ...] -> pose array at time t (eased), wrapping at `cycle` */
export function keyed(keys, cycle) {
  return (tc) => {
    const t = ((tc % cycle) + cycle) % cycle;
    let i = 0;
    while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const [t0, ...v0] = keys[i], [t1, ...v1] = keys[i + 1];
    const k = ease((t - t0) / Math.max(1e-6, t1 - t0));
    return v0.map((v, j) => lerp(v, v1[j], k));
  };
}

export function runLesson(def) {
  const VERSION = def.version || '0.0.1';
  let W = 1600, H = 900;
  const IDLE = 25;
  const Q = new URLSearchParams(location.search);
  const EMBED = Q.has('embed');
  if (EMBED) document.documentElement.classList.add('embed');
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  document.title = def.title;

  // ---------------------------------------------------------------- scene
  const app = document.getElementById('app');
  const canvas = document.createElement('canvas');
  canvas.id = 'gl';
  app.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, preserveDrawingBuffer: true});
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(def.fov || 34, W / H, 0.05, 400);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2c4560, 1.7));
  const sun = new THREE.DirectionalLight(0xffffff, 1.9);
  sun.position.set(6, 12, 9);
  scene.add(sun);

  const PARTS = {};
  const part = (name, ink = COLORS.INK) => (PARTS[name] ||= {name, fills: [], lines: [], ink: new THREE.Color(ink), dim: 1, hot: 0, base: new Map()});
  const resolution = new THREE.Vector2(W, H);

  function addLines(host, p, pos) {
    const g = new LineSegmentsGeometry();
    g.setPositions(pos instanceof Float32Array ? pos : new Float32Array(pos));
    const m = new LineMaterial({color: p.ink.clone(), linewidth: 1.5, transparent: true, depthTest: true, resolution});
    const l = new LineSegments2(g, m);
    l.renderOrder = 2;
    l.userData.count = pos.length / 6;
    l.userData.pos = pos;
    host.add(l);
    p.lines.push(l);
    return l;
  }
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
  /** a filled solid with pen edges. color: css colour, 'hatch', or an array of 6 for a box (px,nx,py,ny,pz,nz) */
  function fill(geom, color, p, {thresh = 28, ink = true, map = null, opacity = 1} = {}) {
    const mats = (Array.isArray(color) ? color : [color]).map((c) => new THREE.MeshLambertMaterial({
      color: c === 'hatch' ? '#ffffff' : c, map: c === 'hatch' ? (map || hatch) : null, transparent: true, opacity: 1,
      polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: THREE.DoubleSide,
    }));
    const mesh = new THREE.Mesh(geom, mats.length > 1 ? mats : mats[0]);
    mesh.renderOrder = 1;
    mesh.userData.maxOpacity = opacity;
    for (const m of mats) p.base.set(m, m.color.clone());
    p.fills.push(mesh);
    if (ink) inkFor(mesh, p, thresh);
    return mesh;
  }
  const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  const prism = (pts, depth, z = 0) => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    return new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: false, curveSegments: 8}).translate(0, 0, z - depth / 2);
  };
  /** cylinder along z (a pin / pipe end-on) */
  const pinGeo = (r, w, seg = 18) => new THREE.CylinderGeometry(r, r, w, seg).rotateX(Math.PI / 2);
  /** a round pipe along a polyline of [x,y,z] points (bends are mitred) */
  const pipeGeo = (pts, r = 0.02, seg = 10) => {
    const path = new THREE.CurvePath();
    for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i]), new THREE.Vector3(...pts[i + 1])));
    return new THREE.TubeGeometry(path, Math.max(2, (pts.length - 1) * 2), r, seg, false);
  };
  /** pen lines for round parts along y (cylinder of radius r, length l from y=0): 2+2 side lines + end rings */
  const roundLines = (r, l, ring = 16) => {
    const a = [r, 0, 0, r, l, 0, -r, 0, 0, -r, l, 0, 0, 0, r, 0, l, r, 0, 0, -r, 0, l, -r];
    for (const y of [0, l]) for (let i = 0; i < ring; i++) { const t0 = (i / ring) * Math.PI * 2, t1 = ((i + 1) / ring) * Math.PI * 2; a.push(Math.cos(t0) * r, y, Math.sin(t0) * r, Math.cos(t1) * r, y, Math.sin(t1) * r); }
    return new Float32Array(a);
  };
  const hatch = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#1a3550'; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(184,198,211,.42)'; g.lineWidth = 2;
    for (let i = -128; i < 256; i += 22) { g.beginPath(); g.moveTo(i, 128); g.lineTo(i + 128, 0); g.stroke(); }
    g.fillStyle = 'rgba(184,198,211,.35)';
    for (let i = 0; i < 40; i++) { const x = (i * 53) % 128, y = (i * 97) % 128; g.fillRect(x, y, 2.4, 2.4); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  /** moving chevrons along a polyline (water, air, force): returns {set(t, amount, reverse)} */
  function flow(host, p, pts, {color = COLORS.WATER, count = 8, size = 0.06, speed = 0.6} = {}) {
    const P = pts.map((q) => new THREE.Vector3(...q));
    const segL = P.slice(1).map((q, i) => q.distanceTo(P[i])), total = segL.reduce((a, b) => a + b, 0);
    const geo = new THREE.ConeGeometry(size * 0.55, size * 1.4, 8).rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({color, transparent: true, opacity: 0, depthTest: true});
    const cones = Array.from({length: count}, () => { const m = new THREE.Mesh(geo, mat); m.renderOrder = 3; host.add(m); return m; });
    const at = (s) => {
      s = ((s % total) + total) % total;
      for (let i = 0; i < segL.length; i++) { if (s <= segL[i] || i === segL.length - 1) { const k = s / segL[i]; return [P[i].clone().lerp(P[i + 1], clamp(k, 0, 1)), P[i + 1].clone().sub(P[i]).normalize()]; } s -= segL[i]; }
      return [P[0].clone(), new THREE.Vector3(1, 0, 0)];
    };
    const obj = {mat, set(t, amount = 1, reverse = false) {
      mat.opacity = clamp(amount, 0, 1) * (obj.wash ?? 1);
      cones.forEach((c, i) => {
        const s = (i / count) * total + (reverse ? -1 : 1) * t * speed;
        const [pos, dir] = at(s);
        c.position.copy(pos);
        c.lookAt(pos.clone().add(reverse ? dir.negate() : dir));
        c.visible = amount > 0.01;
      });
    }};
    p.flows = p.flows || []; p.flows.push(obj);
    return obj;
  }

  const api = {THREE, scene, part, fill, inkFor, addLines, box, prism, pinGeo, pipeGeo, roundLines, hatch, flow, COLORS, D, clamp, lerp, ease};
  const L = def.build(api);

  // ---------------------------------------------------------------- UI
  const ui = document.createElement('div');
  ui.className = 'ui off';
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const sliders = def.sliders || [];
  const meters = def.meterRows || [];
  const viewBtns = def.viewButtons || [['three', '3/4'], ['side', 'Side'], ['top', 'Top']];
  ui.innerHTML = `
<div class="ttl"><h1>${def.heading}</h1><p>${def.lede}</p></div>
<div class="card lcol">
  <div class="hd">${def.readoutTitle || 'LIVE'}</div>
  <div class="kv">${[0, 1, 2].map((i) => `<div><b id="v${i}">-</b><span id="vl${i}"></span></div>`).join('')}</div>
  ${meters.length ? `<div class="hd">${def.meterTitle || 'PARTS AT WORK'}</div>` : ''}
  ${meters.map((m, i) => `<div class="cyl" id="c_${i}"><div class="crow"><span class="nm">${m}</span><span class="st" id="s_${i}"></span></div><div class="bar"><i id="b_${i}"></i></div><div class="meta"><span id="l_${i}"></span><span id="r_${i}"></span></div></div>`).join('')}
  ${sliders.length ? `<div class="drive"><div class="hd">DRIVE IT YOURSELF</div>${sliders.map((s, i) => `<label class="sl"><span>${s.label}</span><input type="range" id="sl_${i}" min="${s.min}" max="${s.max}" step="${s.step || (s.max - s.min) / 200}"><em id="e_${i}"></em></label>`).join('')}</div>` : ''}
</div>
<div class="card rcol">
  <div class="hd">TAKE IT APART</div>
  <div class="grid2">${def.buttons.map((k) => `<button data-f="${k}">${def.info[k][0]}</button>`).join('')}</div>
  <div class="pinfo" id="info"></div>
  <div class="hd">VIEW</div>
  <div class="grid3">${viewBtns.map(([k, n]) => `<button data-v="${k}">${n}</button>`).join('')}</div>
  <div class="grid3 sec"><button id="bExp">Exploded</button><button id="bSk">Pen only</button><button id="bRe">Redraw</button></div>
</div>
<div class="card cycle">
  <div class="top"><button class="play" id="bPlay">Pause</button><button class="apart" id="bExp2">Take apart</button><div class="ph" style="grid-template-columns:repeat(${def.phases.length},1fr)">${def.phases.map(([n], i) => `<button data-p="${i}">${n}</button>`).join('')}</div></div>
  <div class="tape"><i id="tape"></i></div>
  <div class="note"><span id="phTxt"></span><span>${def.cycleNote || ''}</span></div>
</div>
<div class="tblock"><div><small>DRAWING</small><b>${def.drawingTitle}</b></div><div><small>DRG NO.</small><b>${def.drg || 'MT-01 REV A'}</b></div><div><small>DRAWN</small><b>R.G.FORGE</b></div><div><small>SCALE</small><b>NTS · v${VERSION}</b></div></div>
<div class="chip tour" id="chip"><i></i><span id="chipT"></span></div>`;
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
  const note = document.createElement('div'); note.className = 'sketchnote'; note.textContent = def.sketchNote || 'DRAWING…'; app.appendChild(note);
  const turn = document.createElement('div'); turn.className = 'turn'; turn.textContent = 'Turn your phone sideways for the full drawing'; document.body.appendChild(turn);
  const $ = (id) => document.getElementById(id);

  // ---------------------------------------------------------------- state
  const CYCLE = def.cycle;
  const phaseAt = (tc) => { const t = ((tc % CYCLE) + CYCLE) % CYCLE; let p = 0; def.phases.forEach(([, s], i) => { if (t >= s) p = i; }); return p; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = {
    tc: Number(Q.get('t') || 0), playing: !Q.has('still'), mode: Q.has('still') ? 'manual' : 'tour', idle: 0, manualPose: null,
    focus: Q.get('focus') || null, explode: Q.has('explode') ? 1 : 0, explodeT: Q.has('explode') ? 1 : 0, sketchOnly: false,
    intro: Q.has('nointro') || Q.has('still') || reduce ? 99 : Number(Q.get('intro') ?? 0), introFrozen: Q.has('intro'),
    view: Q.get('view') || def.tour[0].view, tourStep: -1, tourT: 0,
  };
  const VIEWS = def.views;
  const cp = (v) => ({...v, target: v.target ? [...v.target] : null});
  const cam = cp(VIEWS[S.view]); if (!cam.target) cam.target = [0, 0, 0];
  const camGoal = cp(VIEWS[S.view]);
  const DRAW = def.draw;
  const drawEnd = Math.max(...DRAW.map((d) => d[2]));
  const WASH0 = drawEnd + 0.1, WASH1 = drawEnd + 1.3, INTRO_END = drawEnd + 1.7;

  function setView(v) { S.view = v; Object.assign(camGoal, cp(VIEWS[v])); syncButtons(); }
  function setFocus(f) { S.focus = f; syncButtons(); }
  function takeOver() { if (S.mode === 'tour') S.mode = 'manual'; S.idle = 0; syncButtons(); }
  function syncButtons() {
    ui.querySelectorAll('[data-f]').forEach((b) => b.classList.toggle('on', b.dataset.f === S.focus));
    ui.querySelectorAll('[data-v]').forEach((b) => b.classList.toggle('on', b.dataset.v === S.view));
    $('bExp').classList.toggle('on', S.explode > 0.5); $('bExp2').classList.toggle('on', S.explode > 0.5);
    $('bSk').classList.toggle('on', S.sketchOnly);
    $('bPlay').textContent = S.playing ? 'Pause' : 'Play';
    $('chip').classList.toggle('tour', S.mode === 'tour');
    $('chipT').textContent = S.mode === 'tour' ? 'AUTO TOUR · click or drag to take control' : `YOU ARE DRIVING · tour resumes after ${IDLE} s idle`;
    const f = S.focus && def.info[S.focus];
    const ph = def.phases[phaseAt(S.tc)];
    $('info').innerHTML = f ? `<b>${f[0]}</b>${f[1]}<span class="sp">${typeof f[2] === 'function' ? f[2]() : f[2] || ''}</span>`
      : `<b>${ph[0][0] + ph[0].slice(1).toLowerCase()}</b>${ph[2]}<span class="sp">Pick a part to isolate it.</span>`;
  }
  ui.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    takeOver();
    if (b.dataset.f) setFocus(S.focus === b.dataset.f ? null : b.dataset.f);
    else if (b.dataset.v) setView(b.dataset.v);
    else if (b.dataset.p) { S.tc = def.phases[+b.dataset.p][1] + 0.01; S.manualPose = null; S.playing = false; syncButtons(); }
    else if (b.id === 'bPlay') { S.playing = !S.playing; if (S.playing) S.manualPose = null; syncButtons(); }
    else if (b.id === 'bExp' || b.id === 'bExp2') { S.explode = S.explode > 0.5 ? 0 : 1; syncButtons(); }
    else if (b.id === 'bSk') { S.sketchOnly = !S.sketchOnly; syncButtons(); }
    else if (b.id === 'bRe') { S.intro = 0; S.introFrozen = false; }
  });
  $('chip').addEventListener('click', () => { if (S.mode === 'tour') takeOver(); else { S.mode = 'tour'; S.tourStep = -1; S.playing = true; S.manualPose = null; syncButtons(); } });
  sliders.forEach((s, i) => $(`sl_${i}`).addEventListener('input', (e) => {
    takeOver();
    if (!S.manualPose) S.manualPose = def.poseAt(S.tc).slice();
    S.manualPose[s.index ?? i] = +e.target.value;
    S.playing = false; syncButtons();
  }));
  let drag = null, scale = 1;
  canvas.addEventListener('pointerdown', (e) => { takeOver(); drag = {x: e.clientX, y: e.clientY, az: camGoal.az, el: camGoal.el}; canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag'); });
  canvas.addEventListener('pointermove', (e) => { if (!drag) return; camGoal.az = drag.az - (e.clientX - drag.x) * 0.3 / scale; camGoal.el = clamp(drag.el + (e.clientY - drag.y) * 0.2 / scale, -5, 85); });
  addEventListener('pointerup', () => { drag = null; canvas.classList.remove('drag'); });
  canvas.addEventListener('wheel', (e) => { if (EMBED) return; e.preventDefault(); takeOver(); camGoal.dist = clamp(camGoal.dist * Math.exp(e.deltaY * 0.001), (def.zoom || [0.3, 3])[0] * VIEWS[S.view].dist, (def.zoom || [0.3, 3])[1] * VIEWS[S.view].dist); }, {passive: false});
  addEventListener('keydown', (e) => { if (e.key === ' ' && e.target === document.body) { e.preventDefault(); takeOver(); S.playing = !S.playing; syncButtons(); } });

  function fit() {
    if (EMBED) {
      W = Math.max(200, innerWidth); H = Math.max(200, innerHeight); scale = 1;
      app.style.width = canvas.style.width = `${W}px`; app.style.height = canvas.style.height = `${H}px`; app.style.transform = 'none';
    } else {
      scale = Math.min(innerWidth / W, innerHeight / H);
      app.style.transform = `translate(${(innerWidth - W * scale) / 2}px, ${(innerHeight - H * scale) / 2}px) scale(${scale})`;
    }
    camera.aspect = W / H;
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

  // ---------------------------------------------------------------- frame
  const tmpV = new THREE.Vector3();
  const project = (v) => { tmpV.copy(v).project(camera); return {x: (tmpV.x * 0.5 + 0.5) * W, y: (-tmpV.y * 0.5 + 0.5) * H, ok: tmpV.z < 1}; };
  const HOT = new THREE.Color(COLORS.ACC);
  let last = performance.now(), prevPose = null, hidden = false;
  addEventListener('message', (e) => { if (e.data === 'td:pause') hidden = true; else if (e.data === 'td:play') { hidden = false; last = performance.now(); } });

  function frame(now) {
    if (hidden) { requestAnimationFrame(frame); return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!S.introFrozen && S.intro < 99) S.intro += dt;
    const intro = S.intro, introDone = intro >= INTRO_END;
    if (introDone) {
      if (S.mode === 'manual') { S.idle += dt; if (S.idle > IDLE && !drag && !Q.has('still')) { S.mode = 'tour'; S.tourStep = -1; S.playing = true; S.manualPose = null; syncButtons(); } }
      if (S.mode === 'tour' && !Q.has('still')) {
        S.tourT -= dt;
        if (S.tourStep < 0 || S.tourT <= 0) {
          S.tourStep = (S.tourStep + 1) % def.tour.length;
          const step = def.tour[S.tourStep];
          S.tourT = step.d; S.explode = step.explode || 0; setView(step.view); setFocus(step.focus);
        }
      }
      if (S.playing) S.tc = (S.tc + dt) % CYCLE;
    }
    const pose = S.manualPose || def.poseAt(S.tc);
    // a pose a moment ahead, so lessons can tell what is moving and which way (sliders: extrapolated from the last frame)
    let ahead;
    if (!S.manualPose && (S.playing || Q.has('still'))) ahead = def.poseAt(S.tc + 0.06);
    else ahead = prevPose ? pose.map((v, i) => v + (v - prevPose[i]) * (0.06 / Math.max(dt, 1e-3))) : pose;
    prevPose = pose.slice();
    S.explodeT = lerp(S.explodeT, S.explode, 1 - Math.exp(-dt * 4));
    const out = L.update(pose, {e: S.explodeT, tc: S.tc, t: now / 1000, ahead, manual: !!S.manualPose, introDone}) || {};

    // camera
    const vg = VIEWS[S.view];
    if (vg.follow) { const p = vg.follow(); camGoal.target = [p.x, p.y, p.z]; }
    const kc = 1 - Math.exp(-dt * 2.2);
    if (!introDone) { Object.assign(cam, {az: camGoal.az, el: camGoal.el, dist: camGoal.dist}); cam.target = [...camGoal.target]; }
    cam.az = lerp(cam.az, camGoal.az, kc); cam.el = lerp(cam.el, camGoal.el, kc); cam.dist = lerp(cam.dist, camGoal.dist, kc);
    cam.target = cam.target.map((v, i) => lerp(v, camGoal.target[i], kc));
    const ca = cam.az * D, ce = cam.el * D;
    const dist = cam.dist * (EMBED ? Math.max(0.8, 1.3 / (W / H)) * (def.embedDist || 1) : 1);
    camera.position.set(cam.target[0] + Math.sin(ca) * Math.cos(ce) * dist, cam.target[1] + Math.sin(ce) * dist, cam.target[2] + Math.cos(ca) * Math.cos(ce) * dist);
    camera.lookAt(...cam.target);
    camera.updateMatrixWorld();
    scene.updateMatrixWorld();

    // focus, hot parts, sketch reveal, wash
    const focusSet = S.focus ? (def.focus?.[S.focus] || [S.focus]) : null;
    const wash = S.sketchOnly ? 0 : ease((intro - WASH0) / (WASH1 - WASH0));
    const hotSet = new Set((out.active || []).map((a) => a.part));
    let penAt = null;
    for (const p of Object.values(PARTS)) {
      const bg = def.background?.includes(p.name);
      const dimGoal = focusSet && introDone ? (focusSet.includes(p.name) ? 1 : bg ? 0.3 : 0.2) : 1;
      p.dim = lerp(p.dim, dimGoal, 1 - Math.exp(-dt * 6));
      p.hot = lerp(p.hot, hotSet.has(p.name) && introDone ? 1 : 0, 1 - Math.exp(-dt * 6));
      const dr = DRAW.find((x) => x[0] === p.name);
      const rev = dr ? clamp((intro - dr[1]) / Math.max(1e-3, dr[2] - dr[1]), 0, 1) : (introDone ? 1 : 0);
      const total = p.lines.reduce((s, l) => s + l.userData.count, 0);
      let shown = Math.floor(total * rev);
      for (const l of p.lines) {
        const n = Math.min(l.userData.count, shown);
        shown -= n;
        l.geometry.instanceCount = n;
        l.visible = n > 0 && l.parent.visible !== false;
        if (rev > 0 && rev < 1 && n > 0 && n < l.userData.count) {
          const q = l.userData.pos, i = (n - 1) * 6;
          penAt = l.localToWorld(new THREE.Vector3(q[i + 3], q[i + 4], q[i + 5]));
        }
        l.material.opacity = (bg ? 0.55 : 1) * (0.25 + 0.75 * p.dim);
        l.material.color.copy(p.ink).lerp(HOT, p.hot);
      }
      for (const f of p.fills) for (const m of Array.isArray(f.material) ? f.material : [f.material]) {
        m.opacity = wash * (0.1 + 0.9 * p.dim) * f.userData.maxOpacity;
        const b = p.base.get(m); if (b) m.color.copy(b).lerp(HOT, p.hot * 0.65);
      }
      if (p.flows) for (const fl of p.flows) fl.wash = wash * (0.15 + 0.85 * p.dim);
    }

    // panels
    (out.readouts || []).forEach(([v, l], i) => { if ($(`v${i}`)) { $(`v${i}`).textContent = v; $(`vl${i}`).textContent = l; } });
    (out.meters || []).forEach((m, i) => {
      if (!$(`c_${i}`)) return;
      $(`c_${i}`).className = `cyl ${m.hot ? 'ext' : ''}`;
      $(`s_${i}`).textContent = m.state || '';
      $(`b_${i}`).style.width = `${clamp(m.pct, 0, 100)}%`;
      $(`l_${i}`).textContent = m.text || ''; $(`r_${i}`).textContent = m.right || '';
    });
    sliders.forEach((s, i) => { const r = $(`sl_${i}`), v = pose[s.index ?? i]; if (document.activeElement !== r) r.value = v; $(`e_${i}`).textContent = s.fmt ? s.fmt(v) : `${Math.round(v)}`; });
    const ph = phaseAt(S.tc);
    ui.querySelectorAll('[data-p]').forEach((b, i) => b.classList.toggle('on', i === ph && !S.manualPose));
    $('tape').style.width = `${(100 * S.tc) / CYCLE}%`;
    $('phTxt').textContent = S.manualPose ? 'Driving with the sliders · press Play to run the cycle' : def.phases[ph][2];
    if (!S.focus && frame.ph !== ph) { frame.ph = ph; syncButtons(); }
    ui.classList.toggle('off', intro < WASH1 - 0.4);
    note.style.opacity = intro < WASH0 ? 1 : 0;
    if (penAt && intro < WASH0) { const s = project(penAt); pen.style.opacity = 1; pen.style.transform = `translate(${s.x}px, ${s.y - 46}px)`; } else pen.style.opacity = 0;

    // labels: focused part (white) + first active part (orange)
    const anchors = out.anchors || {};
    const place = (el, key, text, dy) => {
      if (!key || !introDone || !anchors[key]) { el.style.opacity = 0; return null; }
      const a = anchors[key], s = project(typeof a === 'function' ? a() : a);
      if (el.textContent !== text) { el.textContent = text; el._hw = el.offsetWidth / 2 + 8; }
      const hw = Math.min(el._hw || 90, W / 2);
      const lx = EMBED ? clamp(s.x, hw, W - hw) : clamp(s.x, 420, 1180), ly = EMBED ? clamp(s.y - dy, 40, H - 110) : clamp(s.y - dy, 150, 760);
      el.style.opacity = s.ok ? 1 : 0;
      el.style.transform = `translate(${lx}px, ${ly}px) translate(-50%, -100%)`;
      return [s, lx, ly];
    };
    const fl = place(lbl, S.focus, S.focus && def.info[S.focus]?.[0], 90);
    const act = (out.active || [])[0];
    const wl = place(wlbl, act && act.part !== S.focus ? (act.anchor || act.part) : null, act ? act.label : '', 60);
    const tgt = fl || wl;
    if (tgt) { const [s, lx, ly] = tgt; $('ldp').setAttribute('d', `M${lx} ${ly}L${s.x} ${s.y}`); $('ldc').setAttribute('cx', s.x); $('ldc').setAttribute('cy', s.y); lead.style.opacity = 1; } else lead.style.opacity = 0;

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  syncButtons();
  window.SIM = {ready: true, version: VERSION, engine: ENGINE_VERSION, state: S, def, lesson: L};
  requestAnimationFrame(frame);
  console.log(`[${def.id}] ${VERSION} ready (engine ${ENGINE_VERSION})`);
}

/* ---------------------------------------------------------------- LESSON API
runLesson({
  id: 'boiler', version: '0.0.1', title: 'browser tab title',
  heading: 'How a combi boiler works', lede: 'one or two sentences under the heading',
  drawingTitle: 'COMBI BOILER · TEARDOWN', drg: 'MT-02 REV A', sketchNote: 'DRAWING THE BOILER…',
  cycle: 16,                                   // seconds
  phases: [['HEAT', 0, 'text'], ['HOT TAP', 6, 'text'], ...],   // name, start second, one-line explanation
  poseAt: keyed([[t, v0, v1, ...], ...], 16),  // pose = array of numbers, a pure function of time
  sliders: [{label: 'Valve', min: 0, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%`, index: 0}],
  readoutTitle: 'HOT WATER · LIVE', meterTitle: 'COMPONENTS', meterRows: ['Pump', 'Burner', 'Diverter'],
  buttons: ['casing', 'burner', ...],          // part keys for the TAKE IT APART grid (2 columns, max 10)
  info: {burner: ['Burner', 'what it does', 'spec line or () => spec'], ...},
  focus: {burner: ['burner', 'flame']},        // button -> parts that stay bright (default [key])
  background: ['ground'],                       // parts drawn lighter (context, not the subject)
  views: {three: {target: [x, y, z], az: 34, el: 22, dist: 6}, side: {...}, top: {...}, close: {target: null, follow: () => vec3, az, el, dist}},
  viewButtons: [['three', '3/4'], ['side', 'Side'], ['close', 'Close']],
  tour: [{d: 9, view: 'three', focus: null}, {d: 8, view: 'side', focus: 'burner'}, {d: 8, view: 'three', explode: 1}],
  draw: [['casing', 0, 0.9], ...],             // pen sketch order: part, start s, end s (wash follows the last)
  cycleNote: 'right side of the cycle bar',
  build(api) {                                  // api: THREE, part, fill, box, prism, pinGeo, pipeGeo, roundLines, addLines, flow, hatch, COLORS, ...
    const g = new api.THREE.Group(); api.scene.add(g);
    const p = api.part('burner');               // a part = fills + pen lines, isolated / dimmed / highlighted together
    g.add(api.fill(api.box(1, 0.2, 0.5, 0, 1, 0), api.COLORS.STEEL, p));
    return {
      update(pose, ctx) {                       // ctx: e (explode 0..1), tc, t (seconds, for flows), ahead (pose 0.06 s later), manual
        return {
          readouts: [['55', 'flow °C'], ['1.5', 'bar'], ['ON', 'burner']],
          meters: [{pct: 40, state: 'RUNNING', hot: true, text: '...', right: '...'}],   // one per meterRows entry
          active: [{part: 'burner', label: 'Burner · firing'}],                         // hot parts (orange) + label on the first
          anchors: {burner: new api.THREE.Vector3(0, 1, 0)},                            // label points, one per button key
        };
      },
    };
  },
});
*/
