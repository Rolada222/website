// R.G.FORGE | discord channel 1554904443055509504
// Lesson: first fix and second fix explained (0.0.1 on the MT lesson engine). One stage number drives every part.
// Corner of a stud-walled room with the floor boards up. After the walls are closed the finishes turn into an X-ray so
// the water and power can still be seen working. Drawn at typical sizes; pipes and cables are thicker than life.
import {runLesson, keyed, clamp, lerp, ease} from '../../kit-mt/lesson.js';

const RW = 3.6, RD = 3.0, RH = 2.4, SW = 0.038, SD = 0.089, JD = 0.2;         // room width (x), depth (z), height, stud width, stud depth, joist depth
const XS = [0.019, 0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 2.8, 3.2, RW - 0.019];       // back-wall studs (x), 400 mm apart
const ZS = [0.019, 0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 2.8, RD - 0.019];            // left-wall studs (z)
const PL = 0.018, PA = 0.006;                                                  // plaster + paint thickness as drawn
const PWR = '#F2C94C';
const PIPES = [
  {k: 'cold', c: 'WATER', pts: [[3.6, -0.05, 0.5], [2.75, -0.05, 0.5], [2.75, -0.05, -0.045], [2.75, 0.55, -0.045], [2.75, 0.55, 0.05]]},
  {k: 'hot', c: 'HOTWATER', pts: [[3.6, -0.05, 0.62], [2.45, -0.05, 0.62], [2.45, -0.05, -0.045], [2.45, 0.55, -0.045], [2.45, 0.55, 0.05]]},
  {k: 'flow', c: 'HOTWATER', pts: [[3.6, -0.05, 1.15], [-0.045, -0.05, 1.15], [-0.045, 0.2, 1.15], [0.05, 0.2, 1.15]]},
  {k: 'ret', c: '#E8A090', pts: [[3.6, -0.05, 1.75], [-0.045, -0.05, 1.75], [-0.045, 0.2, 1.75], [0.05, 0.2, 1.75]], rev: true},
  {k: 'waste', c: null, pts: [[2.6, 0.5, 0.05], [2.6, 0.5, -0.045], [2.6, -0.16, -0.045], [3.6, -0.16, -0.045]]},
];
const CABLES = [
  {k: 's1', pts: [[3.6, -0.12, 2.0], [1.1, -0.12, 2.0], [1.1, -0.12, -0.045], [1.1, 0.45, -0.045]], box: [1.1, 0.45, 'b']},
  {k: 's2', pts: [[3.6, -0.12, 1.4], [3.3, -0.12, 1.4], [3.3, -0.12, -0.045], [3.3, 0.45, -0.045]], box: [3.3, 0.45, 'b']},
  {k: 's3', pts: [[3.6, -0.12, 2.55], [-0.045, -0.12, 2.55], [-0.045, 0.45, 2.55]], box: [2.55, 0.45, 'l']},
  {k: 'sw', pts: [[3.6, -0.12, 0.55], [-0.045, -0.12, 0.55], [-0.045, 1.2, 0.55]], box: [0.55, 1.2, 'l']},
];
const plen = (pts) => pts.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1], q[2] - pts[i][2]), 0);
const PIPE_M = PIPES.map((p) => plen(p.pts)), CABLE_M = CABLES.map((c) => plen(c.pts));
const PIPE_TOT = PIPE_M.reduce((a, b) => a + b, 0), CABLE_TOT = CABLE_M.reduce((a, b) => a + b, 0);
const CYCLE = 20;
const NAMES = ['Strip out', 'Pipes', 'Electrics', 'Plaster', '2nd fix', 'Finish', 'Switched on'];
const poseAt = keyed([[0, 0], [2.4, 1], [2.8, 1], [5.2, 2], [5.8, 2], [8.2, 3], [8.8, 3], [11.0, 4], [11.6, 4], [13.8, 5], [14.4, 5], [16.2, 6], [16.6, 6], [17.4, 7], [19.0, 7], [20, 0]], CYCLE);
const DK = {pipes: 0.9, cables: 1.8, plaster: 2.7, sockets: 3.4, radiator: 3.8, sink: 3.8, finish: 4.9};   // exploded: slide out along the room diagonal

runLesson({
  id: 'renovation', version: '0.0.1', title: 'First fix and second fix explained - illustrative drawing',
  heading: 'First fix and second fix explained',
  lede: 'Pipes and cables go in first, while the walls are open. Fittings go on after the plaster. Pipes and cables are drawn thicker than life.',
  drawingTitle: 'ROOM RENOVATION · FIRST + SECOND FIX', drg: 'MT-06 REV A', sketchNote: 'DRAWING THE ROOM…',
  cycle: CYCLE,
  phases: [
    ['STRIP', 0, 'Old linings and floorboards come off. Studs, joists and any hidden problems are now in view.'],
    ['PIPES', 2.8, 'First fix: copper pipes run through the joists and studs, ending in tails for later.'],
    ['CABLES', 5.8, 'First fix: cables run to a back box at every socket and switch, clear of the pipes.'],
    ['PLASTER', 8.8, 'Boards and plaster close in the walls. After this, pipes and cables are hidden for good.'],
    ['2ND FIX', 11.6, 'Radiator, sink, sockets and switches are fitted to the tails and boxes.'],
    ['ON', 14.4, 'Paint, skirting and floor finish the room. Then water and power are switched on (X-ray).'],
  ],
  poseAt,
  sliders: [{label: 'Build stage', min: 0, max: 7, step: 0.02, fmt: (v) => NAMES[Math.min(6, Math.max(0, Math.ceil(v - 0.001) - 1))]}],
  readoutTitle: 'THIS ROOM · LIVE', meterTitle: 'WORK ON SITE', meterRows: ['Plumbing', 'Electrics', 'Finishes'],
  buttons: ['room', 'pipes', 'cables', 'plaster', 'sockets', 'radiator', 'sink', 'finish'],
  info: {
    room: ['Studs and joists', 'Timber studs and floor joists are the skeleton. Old linings come off first so every pipe and cable run can be planned.', 'typical studs and joists 400 mm apart'],
    pipes: ['Pipework', 'First fix pipes run through holes drilled in joists and studs, ending in tails. Taps and radiators connect later.', 'typical 15 mm to taps · 22 mm to radiators'],
    cables: ['Cables and back boxes', 'First fix cables run to a back box at each socket or switch, fixed neatly and clear of the pipes.', 'typical 2.5 mm² for sockets · 1.5 mm² for lights'],
    plaster: ['Plaster', 'Plasterboard and a skim coat close in the walls once pipes and cables are tested. After this, changes mean cutting out.', 'typical 12.5 mm board + 2-3 mm skim'],
    sockets: ['Sockets and switches', 'Second fix: faceplates are wired to the cables in the back boxes and screwed on. The circuits are tested before switch on.', 'typical 450 mm up for sockets · 1,200 mm for switches'],
    radiator: ['Radiator', 'Second fix: the radiator hangs on brackets and connects to the flow and return tails through two valves.', 'typical about 0.5 m high · 1 m long'],
    sink: ['Sink and taps', 'Second fix: the basin is fixed, taps connect to the hot and cold tails, and the waste runs to the drain. Joints get a leak test.', 'typical basin height about 850 mm'],
    finish: ['Finishes', 'Paint, skirting and floor go on last. The room looks done, and everything behind the walls is hidden but working.', 'mist coat + 2 coats · skirting 100-150 mm'],
  },
  focus: {room: ['room'], finish: ['finish']},
  background: ['room'],
  views: {
    three: {target: [1.7, 0.7, 1.2], az: 40, el: 27, dist: 11.2},
    top: {target: [1.8, 0, 1.4], az: 0, el: 78, dist: 10.2},
    close: {target: null, follow: () => window.SIM.lesson.edge(), az: 34, el: 22, dist: 6.8},
    exploded: {target: [3.4, 3.4, 2.4], az: 40, el: 16, dist: 19.5},
  },
  viewButtons: [['three', '3/4'], ['top', 'Top'], ['close', 'Close-up']],
  tour: [
    {d: 9, view: 'three', focus: null}, {d: 7, view: 'top', focus: 'pipes'}, {d: 7, view: 'three', focus: 'cables'},
    {d: 7, view: 'close', focus: null}, {d: 8, view: 'exploded', focus: null, explode: 1}, {d: 8, view: 'three', focus: 'radiator'},
  ],
  draw: [['room', 0, 1.6], ['pipes', 1.5, 2.3], ['cables', 2.2, 3.0], ['plaster', 2.9, 3.6], ['sockets', 3.5, 3.9], ['radiator', 3.8, 4.3], ['sink', 4.2, 4.8], ['finish', 4.7, 5.5]],
  cycleNote: `cycle ${CYCLE} s · weeks of work shown in seconds`,

  build({THREE, scene, part, fill, addLines, box, pipeGeo, flow, COLORS: C}) {
    const world = new THREE.Group(); scene.add(world);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const bx = (x0, x1, y0, y1, z0, z1) => box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const grp = () => { const g = new THREE.Group(); world.add(g); return g; };
    const xray = [];                                    // meshes that fade in the X-ray
    const fx = (g, geom, col, p, o) => { const m = fill(geom, col, p, o); g.add(m); return m; };
    const fxr = (g, geom, col, p) => { const m = fx(g, geom, col, p); xray.push(m); return m; };
    const sideLines = (pts, r) => {
      const a = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const d = V(...pts[i + 1]).sub(V(...pts[i])).normalize(), s = Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), n = d.clone().cross(s).normalize().multiplyScalar(r * 0.95);
        for (const k of [1, -1]) a.push(pts[i][0] + n.x * k, pts[i][1] + n.y * k, pts[i][2] + n.z * k, pts[i + 1][0] + n.x * k, pts[i + 1][1] + n.y * k, pts[i + 1][2] + n.z * k);
      }
      return new Float32Array(a);
    };
    const tube = (g, p, pts, r, col) => { const m = fill(pipeGeo(pts, r, 8), col, p, {ink: false}); addLines(m, p, sideLines(pts, r)); g.add(m); };

    // ---- room: floor joists, sole/head plates, studs (permanent) + old linings and old floorboards (stripped in stage 0)
    const pr = part('room');
    const frame = grp();
    fx(frame, bx(-0.089, RW, -JD, 0, -0.089, -0.039), C.TIMBER, pr);                       // rim joist, back
    fx(frame, bx(-0.089, -0.039, -JD, 0, -0.039, RD), C.TIMBER, pr);                       // rim joist, left
    for (let k = 0; k < 9; k++) { const x = 0.2 + 0.4 * k; fx(frame, bx(x - 0.025, x + 0.025, -JD, 0, -0.039, RD), C.TIMBER, pr); }
    fx(frame, bx(0, RW, 0, SW, -SD, 0), C.TIMBER, pr); fx(frame, bx(0, RW, RH - SW, RH, -SD, 0), C.TIMBER, pr);          // back plates
    fx(frame, bx(-SD, 0, 0, SW, 0, RD), C.TIMBER, pr); fx(frame, bx(-SD, 0, RH - SW, RH, 0, RD), C.TIMBER, pr);          // left plates
    for (const x of XS) fx(frame, bx(x - SW / 2, x + SW / 2, SW, RH - SW, -SD, 0), C.TIMBER, pr);
    for (const z of ZS) fx(frame, bx(-SD, 0, SW, RH - SW, z - SW / 2, z + SW / 2), C.TIMBER, pr);
    const oldSheets = [];
    for (let i = 0; i < 3; i++) {
      const g = grp(); fx(g, bx(i * 1.2, i * 1.2 + 1.2, 0, RH, 0, 0.016), '#9C968A', pr); oldSheets.push({g, dir: V(0, 0.5, 1)});
      const h = grp(); fx(h, bx(0, 0.016, 0, RH, i, i + 1), '#9C968A', pr); oldSheets.push({g: h, dir: V(1, 0.5, 0)});
    }
    const oldPlanks = [];
    for (let i = 0; i < 12; i++) { const g = grp(); fx(g, bx(0.04, RW, 0, 0.022, i * RD / 12 + 0.004, (i + 1) * RD / 12 - 0.004), '#8C7A5B', pr); oldPlanks.push(g); }

    // ---- pipes (first fix plumbing)
    const pp = part('pipes'), pc = part('cables');
    const pipeG = PIPES.map((d) => {
      const g = grp(), col = d.c === null ? '#B8C6D3' : C.COPPER; tube(g, pp, d.pts, d.k === 'waste' ? 0.03 : 0.022, col);
      let fl = null;
      if (d.c) { const pts = d.rev ? d.pts.slice().reverse() : d.pts; fl = flow(g, pp, pts, {color: C[d.c] || d.c, count: Math.max(6, Math.round(plen(pts) * 2.4)), size: 0.1, speed: 0.55}); }
      return {g, fl};
    });
    // ---- cables + back boxes (first fix electrics)
    const cabG = CABLES.map((d) => {
      const g = grp(); tube(g, pc, d.pts, 0.016, C.STEEL);
      const [u, y, w] = d.box;
      fx(g, w === 'b' ? bx(u - 0.043, u + 0.043, y - 0.043, y + 0.043, -0.02, 0.03) : bx(-0.02, 0.03, y - 0.043, y + 0.043, u - 0.043, u + 0.043), C.PAPER, pc, {thresh: 30});
      const fl = flow(g, pc, d.pts, {color: PWR, count: Math.max(5, Math.round(plen(d.pts) * 2.2)), size: 0.085, speed: 0.9});
      return {g, fl};
    });

    // ---- plaster (two walls, wiped on from the corner)
    const ppl = part('plaster');
    const plL = grp(), plB = grp();
    fxr(plL, bx(0, PL, 0, RH, 0, RD), C.PLASTER, ppl); fxr(plB, bx(0, RW - PL, 0, RH, 0, PL), C.PLASTER, ppl); plB.position.x = PL;
    // ---- second fix: sockets/switch plates, radiator, sink
    const psk = part('sockets'), prd = part('radiator'), psn = part('sink');
    const plates = CABLES.map((d) => {
      const g = grp(), [u, y, w] = d.box;
      fx(g, w === 'b' ? bx(u - 0.045, u + 0.045, y - 0.045, y + 0.045, 0.03, 0.037) : bx(0.03, 0.037, y - 0.045, y + 0.045, u - 0.045, u + 0.045), C.CHROME, psk, {thresh: 30});
      const sw = d.k === 'sw';
      for (const o of sw ? [0] : [-0.017, 0.017]) fx(g, w === 'b' ? bx(u + o - 0.009, u + o + 0.009, y - 0.012, y + 0.012, 0.037, 0.04) : bx(0.037, 0.04, y - 0.012, y + 0.012, u + o - 0.009, u + o + 0.009), C.NAVY2, psk, {thresh: 30});
      return g;
    });
    const radG = grp();
    fx(radG, bx(0.07, 0.13, 0.25, 0.75, 0.9, 2.0), C.CHROME, prd);
    for (const z of [1.15, 1.75]) fx(radG, bx(0.04, 0.09, 0.14, 0.24, z - 0.02, z + 0.02), C.COPPER, prd, {thresh: 30});
    { const l = []; for (let z = 0.97; z < 1.99; z += 0.06) l.push(0.131, 0.28, z, 0.131, 0.72, z); addLines(radG, prd, new Float32Array(l)); }
    const sinkG = grp();
    fx(sinkG, bx(2.25, 2.95, 0.76, 0.9, 0.03, 0.48), C.CHROME, psn);
    fx(sinkG, bx(2.34, 2.86, 0.9, 0.905, 0.1, 0.42), C.NAVY3, psn, {thresh: 30});
    { const t = fill(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 14).translate(2.6, 0.965, 0.075), C.CHROME, psn, {ink: false}); sinkG.add(t); }
    fx(sinkG, bx(2.59, 2.61, 1.0, 1.02, 0.07, 0.2), C.CHROME, psn, {thresh: 30});
    // ---- finishes: paint, skirting, new floor (turn into an X-ray at the end)
    const pf = part('finish');
    const pnL = grp(), pnB = grp(), skG = grp(), boards = [];
    fxr(pnL, bx(PL, PL + PA, 0, RH, 0, RD), C.ACC, pf); fxr(pnB, bx(0, RW - PL - PA, 0, RH, PL, PL + PA), C.ACC, pf); pnB.position.x = PL + PA;
    fxr(skG, bx(0.024, 0.04, 0, 0.12, 0.04, RD), C.PAPER, pf); fxr(skG, bx(0.024, RW, 0, 0.12, 0.024, 0.04), C.PAPER, pf);
    for (let i = 0; i < 12; i++) { const g = grp(); fxr(g, bx(0.04, RW, 0, 0.022, 0.04 + i * (RD - 0.04) / 12 + 0.004, 0.04 + (i + 1) * (RD - 0.04) / 12 - 0.004), '#D8B684', pf); boards.push(g); }

    let edgePt = V(1.2, 1.0, 0.4), introT0 = null;
    const Qs = new URLSearchParams(location.search), noRamp = Qs.has('still') || Qs.has('nointro');
    const show = (g, q) => { g.visible = q > 0.02; };
    const O = (k, e, dx = 0, dy = 0, dz = 0) => [0.8 * k * e + dx, 0.95 * k * e + dy, 0.6 * k * e + dz];
    const place = (g, k, e, dx = 0, dy = 0, dz = 0) => g.position.set(...O(k, e, dx, dy, dz));
    return {
      edge: () => edgePt,
      update(pose, {e, t, introDone}) {
        let s = 6;
        if (introDone) { if (introT0 === null) introT0 = t; const kk = noRamp ? 1 : ease((t - introT0) / 1.4); s = 6 * (1 - kk) + pose[0] * kk; }
        const a = [0, 1, 2, 3, 4, 5, 6].map((i) => clamp(s - i, 0, 1));
        // strip out
        oldSheets.forEach(({g, dir}, i) => { const q = clamp((a[0] - i * 0.06) / 0.5, 0, 1); g.visible = q < 0.98; g.position.set(dir.x * 2.6 * ease(q), dir.y * 2.6 * ease(q), dir.z * 2.6 * ease(q)); });
        oldPlanks.forEach((g, i) => { const q = clamp((a[0] - 0.1 - i * 0.04) / 0.4, 0, 1); g.visible = q < 0.98; g.position.y = 2.4 * ease(q); });
        // plumbing
        let pm = 0;
        pipeG.forEach(({g, fl}, i) => {
          const q = clamp((a[1] - i * 0.12) / 0.5, 0, 1); show(g, q); place(g, DK.pipes, e, 0, (1 - ease(q)) * 1.4, 0); pm += PIPE_M[i] * q;
          if (fl) fl.set(t, a[6] * (1 - 0.0), false);
        });
        // electrics
        let cm = 0;
        cabG.forEach(({g, fl}, i) => {
          const q = clamp((a[2] - i * 0.14) / 0.45, 0, 1); show(g, q); place(g, DK.cables, e, 0, (1 - ease(q)) * 1.4, 0); cm += CABLE_M[i] * q;
          fl.set(t, a[6], false);
        });
        // plaster: left wall first, then the back wall
        const qL = clamp(a[3] / 0.5, 0, 1), qB = clamp((a[3] - 0.5) / 0.5, 0, 1);
        show(plL, qL); plL.scale.z = Math.max(0.001, qL); place(plL, DK.plaster, e);
        show(plB, qB); plB.scale.x = Math.max(0.001, qB); place(plB, DK.plaster, e, PL);
        // second fix
        const qs = plates.map((_, i) => clamp((a[4] - i * 0.08) / 0.2, 0, 1));
        plates.forEach((g, i) => { show(g, qs[i]); g.scale.setScalar(Math.max(0.001, qs[i])); place(g, DK.sockets, e); });
        const qr = clamp((a[4] - 0.25) / 0.3, 0, 1), qk = clamp((a[4] - 0.55) / 0.3, 0, 1);
        show(radG, qr); place(radG, DK.radiator, e, (1 - ease(qr)) * 0.8);
        show(sinkG, qk); place(sinkG, DK.sink, e, 0, (1 - ease(qk)) * 0.5, (1 - ease(qk)) * 0.8);
        // finishes
        const qp = clamp(a[5] / 0.4, 0, 1), qq = clamp((a[5] - 0.3) / 0.25, 0, 1);
        show(pnL, clamp(a[5] / 0.2, 0, 1)); pnL.scale.z = Math.max(0.001, clamp(a[5] / 0.2, 0, 1)); place(pnL, DK.finish, e);
        show(pnB, clamp((a[5] - 0.2) / 0.2, 0, 1)); pnB.scale.x = Math.max(0.001, clamp((a[5] - 0.2) / 0.2, 0, 1)); place(pnB, DK.finish, e, PL + PA);
        show(skG, qq); place(skG, DK.finish, e, 0, (1 - ease(qq)) * 0.6);
        boards.forEach((g, i) => { const q = clamp((a[5] - 0.5 - i * 0.035) / 0.2, 0, 1); show(g, q); place(g, DK.finish, e, 0, (1 - ease(q)) * 1.2); });
        // X-ray
        const xr = ease(a[6]);
        for (const m of xray) m.userData.maxOpacity = lerp(1, 0.18, xr);

        // numbers
        const hot = (i) => a[i] > 0.001 && a[i] < 0.98;
        const nFin = [a[3] > 0.97, qs.every((q) => q > 0.97), qr > 0.97, qk > 0.97, qp > 0.97, qq > 0.97, a[5] > 0.97].filter(Boolean).length;
        const on = a[6] > 0.3;
        const meters = [
          {pct: (100 * pm) / PIPE_TOT, state: on ? 'FLOWING' : hot(1) ? 'FIRST FIX' : a[1] >= 0.999 ? 'DONE' : 'NOT YET', hot: hot(1) || on, text: `${pm.toFixed(1)} m of pipe`, right: '15 and 22 mm'},
          {pct: (100 * cm) / CABLE_TOT, state: on ? 'LIVE' : hot(2) ? 'FIRST FIX' : a[2] >= 0.999 ? 'DONE' : 'NOT YET', hot: hot(2) || on, text: `${cm.toFixed(1)} m of cable`, right: '2.5 mm² · 1.5 mm²'},
          {pct: (100 * nFin) / 7, state: hot(3) || hot(4) || hot(5) ? 'WORKING' : nFin === 7 ? 'DONE' : 'NOT YET', hot: hot(3) || hot(4) || hot(5), text: `${nFin} of 7 finishes`, right: 'second fix + decor'},
        ];
        const ai = [5, 4, 3, 2, 1, 0].find((i) => hot(i));
        let active = [];
        if (a[6] > 0.02 && a[6] < 0.98) active = [{part: 'pipes', label: 'X-ray · water and power on', anchor: 'work'}];
        else if (ai !== undefined) {
          const lab = [['room', 'Old linings · coming off'], ['pipes', 'Pipework · first fix'], ['cables', 'Cables and back boxes · first fix'], ['plaster', 'Plaster · closing in the walls'],
            [qk > 0.02 && qk < 0.98 ? 'sink' : qr > 0.02 && qr < 0.98 ? 'radiator' : 'sockets', qk > 0.02 && qk < 0.98 ? 'Sink and taps · second fix' : qr > 0.02 && qr < 0.98 ? 'Radiator · second fix' : 'Sockets · second fix'], ['finish', 'Paint, skirting, floor · last']][ai];
          active = [{part: lab[0], label: lab[1], anchor: 'work'}];
        }
        const ci = clamp(Math.ceil(s - 0.001) - 1, 0, 6);
        edgePt = [V(1.2, 1.0, 0.1), V(2.6, 0.25, 0.3), V(1.1, 0.3, 0.3), qB > 0.01 ? V(RW * qB, 1.2, 0.04) : V(0.04, 1.2, RD * qL), (qk > 0.02 && qk < 0.98 ? V(2.6, 0.9, 0.25) : qr > 0.02 && qr < 0.98 ? V(0.1, 0.5, 1.45) : V(1.1, 0.45, 0.2)), V(1.6, 0.2, 1.5), V(1.5, 0.4, 1.2)][ci].clone();
        const dk = [0, DK.pipes, DK.cables, DK.plaster, DK.sink, DK.finish, DK.finish][ci];
        edgePt.add(V(...O(dk, e)));
        return {
          readouts: [[pm.toFixed(0), 'pipe, m'], [cm.toFixed(0), 'cable, m'], [`${clamp(Math.ceil(s - 0.001), 1, 7)} of 7`, 'stage']],
          meters, active,
          anchors: {
            work: () => edgePt,
            room: () => V(-0.04, 1.3, 1.6), pipes: () => V(...O(DK.pipes, e, 2.6, 0.55, 0.05)), cables: () => V(...O(DK.cables, e, 1.1, 0.45, 0.03)),
            plaster: () => V(...O(DK.plaster, e, 0.01, 1.6, 1.2)), sockets: () => V(...O(DK.sockets, e, 1.1, 0.45, 0.04)), radiator: () => V(...O(DK.radiator, e, 0.1, 0.75, 1.45)),
            sink: () => V(...O(DK.sink, e, 2.6, 0.95, 0.2)), finish: () => V(...O(DK.finish, e, 1.8, 0.08, 1.6)),
          },
        };
      },
    };
  },
});
