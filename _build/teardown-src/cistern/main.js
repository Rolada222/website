// R.G.FORGE | discord channel 1554904443055509504
// Lesson: how a toilet cistern flushes and refills (0.0.1 on the MT lesson engine). Close-coupled cistern, front cut away.
// Pose = [button 0..1, valve lift 0..1, water level m, litres flushed so far]. Everything else is derived from the level.
import {runLesson, keyed, clamp, lerp, ease} from '../../kit-mt/lesson.js';

const CYCLE = 16;
const FLOOR = 0.435, FULL = 0.6, EMPTY = 0.48;       // inside floor, full level, level after a flush (m)
const AREA = 0.364 * 0.134;                           // inner footprint m2 -> 8.0 l full, 6 l flushed
const litres = (h) => Math.max(0, h - FLOOR) * AREA * 1000;
const VX = -0.12, VZ = 0.1;                           // flush valve / overflow tube position
const LIFT = 0.03, TRAVEL = 0.02, PIV = [-0.06, 0.745], ARM_L = 0.04, ARM_R = 0.06; // button travel -> lever -> valve lift
const FP = [0.17, 0.69], FL = 0.22;                   // fill valve pivot, float arm length
const poseAt = keyed([
  [0, 0, 0, FULL, 0], [2, 0, 0, FULL, 0], [2.6, 1, 1, FULL, 0], [3.0, 1, 1, FULL, 0.2], [3.7, 0, 1, FULL - 0.02, 1.0],
  [5.8, 0, 1, EMPTY, 5.9], [6.6, 0, 0, EMPTY, 5.9], [6.4, 0, 0, EMPTY, 5.9], [13.0, 0, 0, FULL, 5.9], [16, 0, 0, FULL, 5.9],
], CYCLE);
// refine: lift stays up while the water is still going (keyed gives smooth, keep simple)
const openOf = (h) => clamp((FULL - h) / 0.02, 0, 1);

runLesson({
  id: 'cistern', version: '0.0.3', title: 'How a toilet cistern flushes - illustrative drawing',
  heading: 'How a toilet cistern flushes',
  lede: 'A push button lifts one valve to empty the tank, a float and a second valve fill it again. No electricity, just water and levers.',
  drawingTitle: 'WC CISTERN · CUTAWAY', drg: 'WC-01 REV A', sketchNote: 'DRAWING THE CISTERN…',
  cycle: CYCLE,
  embedDist: 1.15, // website frame: step the camera back so the whole drawing fits
  phases: [
    ['FULL', 0, 'The tank is full. The seal holds the water in and the float keeps the fill valve shut.'],
    ['PRESS', 2, 'Pressing the button tips a lever that lifts the drop valve off its seal.'],
    ['EMPTY', 2.8, 'About 6 litres rush into the pan and wash it out.'],
    ['SEAL', 5.8, 'As the level falls the drop valve settles back onto its seal and closes.'],
    ['REFILL', 7, 'The float has dropped and opened the fill valve. Mains water runs in.'],
    ['SHUT', 13, 'The float rises with the water and closes the fill valve at the line.'],
  ],
  poseAt,
  sliders: [{label: 'Water level', min: EMPTY, max: FULL, step: 0.002, index: 2, fmt: (v) => `${litres(v).toFixed(1)} l`}],
  readoutTitle: 'CISTERN · LIVE', meterTitle: 'WORKING PARTS', meterRows: ['Fill valve open', 'Flush valve open', 'Water level'],
  buttons: ['cistern', 'water', 'button', 'flushValve', 'overflow', 'fillValve', 'float', 'pan', 'supply'],
  info: {
    cistern: ['Cistern', 'The tank that stores the flush water. It sits on the pan. Here the front is cut away so you can see inside, like a section drawing.', 'About 400 × 380 × 170 mm'],
    water: ['Water', 'The stored flush. Gravity does the work: the more water above the valve, the stronger the rush into the pan.', () => 'Typical 6 l full flush, 4 l half flush (dual flush)'],
    button: ['Button', 'Pressing it pushes a plunger onto a lever. The other end of the lever lifts the drop valve. The big button gives the full flush.', 'Dual flush: large 6 l, small 4 l'],
    flushValve: ['Drop valve', 'Lifted by the lever, it floats up on the rushing water and falls back when the tank is nearly empty. A rubber seal under it stops leaks. A worn seal means a constant trickle into the pan.', 'Seal wears out: a common repair'],
    overflow: ['Overflow', 'The safety exit. If the fill valve ever sticks open, water spills down this tube into the pan instead of onto your floor.', 'Top sits just above the full line'],
    fillValve: ['Fill valve', 'A float-operated inlet valve. It opens when the float is low and lets mains water in, then shuts when the float lifts. If the float is set too high, water keeps coming and runs out of the overflow.', 'Mains pressure about 1-3 bar'],
    float: ['Float', 'A hollow float on an arm rides on the water surface. As the level falls the arm drops and opens the valve; as the level rises the arm lifts and closes it.', 'Adjustable: sets the full line'],
    pan: ['Pan', 'The flush washes the bowl. The curved trap always holds a little water, which blocks drain smells from the room.', 'Water seal about 50 mm'],
    supply: ['Supply', 'Mains water comes up from the floor. A small isolating valve lets a plumber shut off this one cistern without turning off the house.', 'Quarter-turn slot, 15 mm pipe'],
  },
  focus: {
    cistern: ['cistern'], water: ['water'], button: ['button', 'flushValve'], flushValve: ['flushValve', 'overflow', 'button'], overflow: ['overflow', 'flushValve'],
    fillValve: ['fillValve', 'float', 'supply'], float: ['float', 'fillValve'], pan: ['pan'], supply: ['supply', 'fillValve'],
  },
  background: ['wall', 'pan'],
  views: {
    three: {target: [0.02, 0.4, 0.2], az: 32, el: 16, dist: 2.2},
    side: {target: [0, 0.4, 0.27], az: 88, el: 4, dist: 2.3},
    close: {target: null, follow: () => window.SIM.lesson.closeAt(), az: 14, el: 8, dist: 1.4},
    exploded: {target: [0.02, 0.45, 0.2], az: 36, el: 18, dist: 3.0},
  },
  viewButtons: [['three', '3/4'], ['side', 'Side'], ['close', 'Close-up']],
  tour: [
    {d: 9, view: 'three', focus: null}, {d: 8, view: 'close', focus: 'button'}, {d: 8, view: 'close', focus: 'flushValve'},
    {d: 8, view: 'close', focus: 'float'}, {d: 8, view: 'side', focus: 'pan'}, {d: 8, view: 'exploded', focus: null, explode: 1},
    {d: 7, view: 'three', focus: 'supply'},
  ],
  draw: [['wall', 0, 0.8], ['pan', 0.5, 1.7], ['cistern', 1.4, 2.4], ['water', 2.3, 2.7], ['overflow', 2.6, 3.0], ['flushValve', 2.9, 3.4], ['fillValve', 3.3, 3.8],
    ['float', 3.7, 4.2], ['button', 4.1, 4.7], ['supply', 4.6, 5.3]],
  cycleNote: `cycle ${CYCLE} s · refill takes about 75 s in real life`,

  build({THREE, scene, part, fill, addLines, box, prism, pinGeo, pipeGeo, roundLines, flow, COLORS: C}) {
    const grp = () => { const g = new THREE.Group(); scene.add(g); return g; };
    const W = (x, y, z) => new THREE.Vector3(x, y, z);
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const pipe = (host, p, pts, r, color) => {
      host.add(fill(pipeGeo(pts, r, 8), color, p, {ink: false}));
      const ln = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
        if (L < 1e-6) continue;
        const u = d.map((v) => v / L), ref = Math.abs(u[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n0 = cross(u, ref), nl = Math.hypot(...n0), n = n0.map((v) => (v / nl) * r);
        ln.push(a[0] + n[0], a[1] + n[1], a[2] + n[2], b[0] + n[0], b[1] + n[1], b[2] + n[2], a[0] - n[0], a[1] - n[1], a[2] - n[2], b[0] - n[0], b[1] - n[1], b[2] - n[2]);
      }
      addLines(host, p, new Float32Array(ln));
    };
    const yCyl = (host, p, x, y, z, r, h, color, opts = {}) => { // vertical cylinder from y to y+h
      const m = fill(new THREE.CylinderGeometry(r, r, h, 20, 1).translate(0, h / 2, 0), color, p, {ink: false, ...opts}); m.position.set(x, y, z); host.add(m);
      addLines(m, p, roundLines(r, h)); return m;
    };
    const seeThrough = (m) => { for (const mt of Array.isArray(m.material) ? m.material : [m.material]) mt.depthWrite = false; return m; };

    // ---- wall + floor (context): cut slabs
    const wallG = grp(), pw = part('wall', C.INK2);
    wallG.add(fill(box(1.3, 1.2, 0.15, 0, 0.45, -0.075), ['hatch', 'hatch', 'hatch', 'hatch', '#1E3A52', '#1E3A52'], pw));
    wallG.add(fill(box(1.3, 0.1, 1.0, 0, -0.05, 0.35), ['hatch', 'hatch', '#1E3A52', 'hatch', 'hatch', 'hatch'], pw));

    // ---- pan: left half only, cut at x = 0 (hatched section), bowl + water seal
    const pPan = part('pan', C.INK2), panG = grp();
    const SEC = [[0.02, 0.4], [0.02, 0.0], [0.3, 0.0], [0.4, 0.1], [0.52, 0.24], [0.56, 0.4], [0.52, 0.4], [0.49, 0.26], [0.4, 0.13], [0.31, 0.06], [0.24, 0.05], [0.19, 0.1], [0.07, 0.17], [0.07, 0.4]];
    panG.add(fill(prism(SEC, 0.18, 0).rotateY(-Math.PI / 2).translate(-0.09, 0, 0), [C.PLASTER, 'hatch'], pPan, {thresh: 30}));
    panG.add(seeThrough(fill(prism([[0.02, 0.4], [0.02, 0.0], [0.3, 0.0], [0.4, 0.1], [0.52, 0.24], [0.56, 0.4]], 0.012, 0).rotateY(-Math.PI / 2).translate(-0.18, 0, 0), C.PLASTER, pPan, {thresh: 30, opacity: 0.35})));
    const pool = fill(prism([[0.361, 0.1], [0.31, 0.06], [0.24, 0.05], [0.19, 0.1]], 0.17, 0).rotateY(-Math.PI / 2).translate(-0.095, 0, 0), C.WATER, pPan, {thresh: 30, opacity: 0.6});
    pool.renderOrder = 4; seeThrough(pool); panG.add(pool);
        panG.add(fill(box(0.4, 0.02, 0.2, 0, 0.41, 0.1), C.PLASTER, pPan)); // shelf the cistern sits on

    // ---- cistern shell + lid
    const pc = part('cistern', C.INK), cBack = grp(), cL = grp(), cR = grp(), cFloor = grp(), cLid = grp();
    cBack.add(fill(box(0.4, 0.38, 0.018, 0, 0.61, 0.029), '#D9D2C3', pc));
    cFloor.add(fill(box(0.4, 0.015, 0.17, 0, 0.4275, 0.105), '#D9D2C3', pc));
    cFloor.add(fill(box(0.4, 0.012, 0.004, 0, 0.428, 0.188), 'hatch', pc, {thresh: 30}));
    for (const [g, x] of [[cL, -0.191], [cR, 0.191]]) {
      g.add(seeThrough(fill(box(0.018, 0.38, 0.17, x, 0.61, 0.105), '#D9D2C3', pc, {opacity: 0.55})));
      g.add(fill(box(0.018, 0.38, 0.004, x, 0.61, 0.188), 'hatch', pc, {thresh: 30}));
    }
    cLid.add(seeThrough(fill(box(0.42, 0.018, 0.19, 0, 0.809, 0.105), '#D9D2C3', pc, {opacity: 0.4})));

    // ---- water (body of water; group scaled in y with the level)
    const pwtr = part('water', C.INK2), waterG = grp(); waterG.position.y = FLOOR;
    const waterM = fill(box(0.364, 1, 0.134, 0, 0.5, 0.105), C.WATER, pwtr, {thresh: 30, opacity: 0.5}); waterM.renderOrder = 4; seeThrough(waterM); waterG.add(waterM);

    // ---- overflow tube (fixed) and flush valve (drop valve, lifts)
    const po = part('overflow', C.INK), ovG = grp();
    yCyl(ovG, po, VX, FLOOR, VZ, 0.018, 0.245, C.CHROME);
    yCyl(ovG, po, VX, FLOOR, VZ, 0.05, 0.012, C.STEEL); // seat ring on the floor
    const pv = part('flushValve', C.INK), valveG = grp();
    seeThrough(yCyl(valveG, pv, VX, 0.0, VZ, 0.045, 0.07, C.ORANGE, {opacity: 0.8}));
    yCyl(valveG, pv, VX, -0.008, VZ, 0.05, 0.01, C.NAVY2);               // rubber seal ring
    valveG.position.y = FLOOR + 0.012;
    const lug = fill(box(0.012, 0.01, 0.03, 0, 0, 0), C.PAPER, pv, {thresh: 30}); lug.position.set(VX, 0.075, VZ + 0.03); valveG.add(lug);

    // ---- button, plunger, lever, lift rod
    const pb = part('button', C.INK), btnG = grp(), leverG = grp(), rodG = grp();
    btnG.add(fill(box(0.05, 0.016, 0.06, 0.0, 0.0, 0.0).translate(-0.0, 0, 0), C.ORANGE, pb));
    btnG.add(fill(box(0.026, 0.017, 0.06, 0.04, 0, 0), C.NAVY3, pb));
    btnG.add(fill(box(0.008, 0.07, 0.008, -0.01, -0.043, 0), C.CHROME, pb, {thresh: 30})); // plunger
    btnG.position.set(-0.03, 0.83, VZ);
    leverG.position.set(PIV[0], PIV[1], VZ + 0.03);
    leverG.add(fill(box(0.14, 0.012, 0.012, 0, 0, 0), C.STEEL, pb));
    leverG.add(fill(pinGeo(0.009, 0.02, 12).translate(0, 0, 0), C.PAPER, pb, {thresh: 40}));
    rodG.add(fill(box(0.004, 0.235, 0.004, 0, -0.1175, 0), C.CHROME, pb, {thresh: 30}));
    rodG.add(fill(box(0.02, 0.006, 0.014, 0, -0.238, 0), C.CHROME, pb, {thresh: 30}));

    // ---- supply pipe + isolating valve (outside), fill valve + float (inside)
    const ps = part('supply', C.INK), supG = grp();
    const SUP = [[0.3, 0.0, 0.06], [0.3, 0.69, 0.06], [0.3, 0.69, 0.1], [0.2, 0.69, 0.1]];
    pipe(supG, ps, SUP, 0.011, C.COPPER);
    supG.add(fill(box(0.05, 0.05, 0.05, 0.3, 0.3, 0.06), C.ORANGE, ps));
    supG.add(fill(box(0.014, 0.014, 0.03, 0.3, 0.3, 0.095), C.CHROME, ps, {thresh: 30}));
    supG.add(fill(box(0.035, 0.035, 0.012, 0.3, 0.0, 0.06), C.STEEL, ps, {thresh: 30}));
    const pf = part('fillValve', C.INK), fillG = grp();
    fillG.add(fill(new THREE.CylinderGeometry(0.022, 0.022, 0.075, 18, 1).rotateZ(Math.PI / 2).translate(0.165, FP[1], VZ), C.ORANGE, pf, {ink: false}));
    addLines(fillG, pf, (() => { const a = [], x0 = 0.1275, x1 = 0.2025; for (const [y, z] of [[0.022, 0], [-0.022, 0], [0, 0.022], [0, -0.022]]) a.push(x0, FP[1] + y, VZ + z, x1, FP[1] + y, VZ + z); for (const x of [x0, x1]) for (let i = 0; i < 16; i++) { const t0 = (i / 16) * 6.2832, t1 = ((i + 1) / 16) * 6.2832; a.push(x, FP[1] + Math.cos(t0) * 0.022, VZ + Math.sin(t0) * 0.022, x, FP[1] + Math.cos(t1) * 0.022, VZ + Math.sin(t1) * 0.022); } return new Float32Array(a); })());
    fillG.add(fill(box(0.012, 0.02, 0.012, 0.1275, FP[1] - 0.025, VZ), C.STEEL, pf, {thresh: 30})); // nozzle
    const pfl = part('float', C.INK), armG = grp();
    armG.position.set(FP[0], FP[1], VZ);
    armG.add(fill(box(FL, 0.01, 0.01, -FL / 2, 0, 0), C.STEEL, pfl));
    const floatG = new THREE.Group(); floatG.position.set(-FL, 0, 0); armG.add(floatG);
    floatG.add(fill(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 16, 1), C.ORANGE, pfl, {ink: false}));
    addLines(floatG, pfl, roundLines(0.045, 0.07).map((v, i) => (i % 3 === 1 ? v - 0.035 : v)));

    // ---- flows
    const Fl = (p, pts, color, o = {}) => flow(scene, p, pts, {color, count: o.count || 9, size: o.size || 0.03, speed: o.speed || 0.22});
    const fSup = Fl(ps, [[0.3, 0.02, 0.06], [0.3, 0.69, 0.06], [0.3, 0.69, 0.1], [0.215, 0.69, 0.1]], C.WATER, {count: 10});
    const fIn = Fl(pf, [[0.1275, 0.665, VZ], [0.1275, 0.55, VZ]], C.WATER, {count: 4, size: 0.022, speed: 0.3});
    const fOut = Fl(pv, [[VX - 0.09, 0.56, VZ], [VX - 0.075, 0.47, VZ], [VX - 0.03, 0.452, VZ], [VX, 0.44, VZ], [VX, 0.38, VZ], [VX, 0.3, VZ + 0.12], [VX, 0.2, VZ + 0.3], [VX, 0.12, VZ + 0.3]], C.WATER, {count: 12, size: 0.034, speed: 0.4});
    const wc = new THREE.Color(C.WATER);

    return {
      closeAt: () => W(0.02, 0.62, 0.1),
      update(pose, {e, t, ahead, manual}) {
        const [btn0, lift0, level, flushed] = pose;
        const btn = manual ? 0 : btn0, liftP = manual ? 0 : lift0;
        const lever = btn * TRAVEL / ARM_L, rise = ARM_R * Math.sin(lever);
        const liftY = Math.max(liftP * LIFT, rise);
        const open = openOf(level), L = litres(level);
        const lvA = ahead[2], btnA = manual ? 0 : ahead[0], liftA = manual ? 0 : ahead[1];
        const dL = (lvA - level) / 0.06, dBtn = (btnA - btn) / 0.06, dLift = (liftA - liftP) / 0.06;
        // explode
        cLid.position.y = 0.3 * e; btnG.position.y = 0.83 + 0.42 * e; cL.position.x = -0.35 * e; cR.position.x = 0.35 * e; cBack.position.z = -0.12 * e; cFloor.position.y = -0.04 * e;
        waterG.position.y = FLOOR + 0.12 * e; ovG.position.y = 0.18 * e; fillG.position.x = 0.2 * e; armG.position.x = FP[0] + 0.2 * e; supG.position.x = 0.12 * e;
        panG.position.set(0, -0.12 * e, 0.12 * e);
        // water level, valve, float, button
        waterG.scale.y = Math.max(0.001, level - FLOOR); waterM.material.opacity = waterM.material.opacity; // engine sets opacity
        const exY = 0.18 * e * 0.0;
        valveG.position.set(0, FLOOR + 0.012 + liftY + 0.25 * e * 0 + 0.3 * e, 0);
        btnG.children[2].position.y = -0.043; btnG.position.y = 0.83 - btn * TRAVEL + 0.42 * e;
        leverG.position.y = PIV[1] + 0.3 * e; leverG.rotation.z = -lever;
        const endX = PIV[0] - ARM_R * Math.cos(lever), endY = PIV[1] + rise + 0.3 * e;
        rodG.position.set(endX, endY, VZ + 0.03);
        lug.position.y = 0.075;
        const beta = Math.asin(clamp((FP[1] - level) / FL, -0.95, 0.95));
        armG.rotation.z = beta; floatG.rotation.z = -beta;
        // flows
        const fl = clamp(1 - e * 4, 0, 1);
        fIn.mat.color.copy(wc); fIn.set(t, open * fl); fSup.set(t, open * fl);
        const out = clamp(liftY / (LIFT * 0.6), 0, 1) * clamp((level - EMPTY + 0.004) / 0.02, 0, 1) * clamp((FULL - level) / 0.012, 0, 1) * fl;
        fOut.set(t, out);

        let active;
        if (btn > 0.02 && level > FULL - 0.012) active = {part: 'button', label: 'Button · lifts the valve'};
        else if (out > 0.3) active = {part: 'flushValve', label: 'Drop valve · water rushes out'};
        else if (dLift < -0.1) active = {part: 'flushValve', label: 'Drop valve · back on its seal'};
        else if (open > 0.05) active = {part: 'fillValve', label: 'Fill valve · mains water in'};
        else active = {part: 'float', label: 'Float · holds the full line'};
        const mode = out > 0.05 ? 'FLUSHING' : open > 0.05 ? 'REFILLING' : 'FULL';
        const refill = Math.round(75 * clamp((level - EMPTY) / (FULL - EMPTY), 0, 1));
        const off = (g, x, y, z) => W(x + g.position.x, y + g.position.y, z + g.position.z);
        return {
          readouts: [[L.toFixed(1), 'litres'], [flushed.toFixed(1), 'flushed, l'], [`${refill}`, 'refill, s']],
          meters: [
            {pct: open * 100, state: open > 0.05 ? 'OPEN' : 'SHUT', hot: open > 0.05, text: `${Math.round(open * 100)}% open`, right: 'mains in'},
            {pct: (liftY / LIFT) * 100, state: liftY > 0.002 ? 'LIFTED' : 'SEATED', hot: out > 0.3, text: `${Math.round(liftY * 1000)} mm off its seal`, right: `${mode.toLowerCase()}`},
            {pct: (L / litres(FULL)) * 100, state: dL > 0.01 ? 'RISING' : dL < -0.01 ? 'FALLING' : 'STEADY', hot: false, text: `${(level * 100 - FLOOR * 100).toFixed(0)} cm of water`, right: `${L.toFixed(1)} l`},
          ],
          active: [active],
          anchors: {
            cistern: off(cR, 0.2, 0.8, 0.15), water: W(0.0, level - 0.02 + 0.12 * e, 0.17), button: off(btnG, -0.03, 0.04, 0), flushValve: W(VX, 0.5 + liftY + 0.3 * e, VZ + 0.05),
            overflow: W(VX, 0.69 + 0.18 * e, VZ), fillValve: off(fillG, 0.165, 0.71, VZ), float: W(armG.position.x - FL * Math.cos(beta), FP[1] - FL * Math.sin(beta) + 0.05, VZ),
            pan: off(panG, 0, 0.33, 0.45), supply: off(supG, 0.3, 0.32, 0.08),
          },
        };
      },
    };
  },
});
