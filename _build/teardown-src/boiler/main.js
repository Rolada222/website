// R.G.FORGE | discord channel 1554904443055509504
// Lesson: how a combi boiler works (0.0.1 on the MT lesson engine). Wall-hung combi, casing cut open.
// Pose = [hot tap 0-100, diverter 0 (heating) .. 1 (hot water)]. Everything else (burner power, flow temp, flows) is derived.
import {runLesson, keyed, clamp, lerp, ease} from '../../kit-mt/lesson.js';

const CYCLE = 16;
const KW_MAX = 28, LPM_PER_PCT = 0.12; // 28 kW boiler, 85 % tap = about 10 l/min
const Z = 0.09, ZB = 0.14;               // base pipe depth, depth of the pipes that pass over others
const poseAt = keyed([
  [0, 0, 0], [3, 0, 0], [4.4, 85, 0], [5, 85, 0], [6.5, 85, 1], [10.5, 85, 1], [11.6, 0, 1], [12.5, 0, 1], [14, 0, 0], [16, 0, 0],
], CYCLE);
const divOf = (pose, manual) => (manual ? clamp(pose[0] / 12, 0, 1) : pose[1]);
const modOf = (tap, div) => 0.4 + 0.6 * Math.min(div, tap / 60);

runLesson({
  id: 'boiler', version: '0.0.5', title: 'How a combi boiler works - illustrative drawing',
  heading: 'How a combi boiler works',
  lede: 'One wall-hung box heats your radiators and makes hot water on demand. A valve decides which job gets the heat.',
  drawingTitle: 'COMBI BOILER · CUTAWAY', drg: 'BLR-01 REV A', sketchNote: 'DRAWING THE BOILER…',
  cycle: CYCLE,
  embedDist: 1.3, // website frame: step the camera back so the whole drawing fits
  phases: [
    ['HEATING', 0, 'Burner on, the pump sends hot water round the radiator and back.'],
    ['TAP ON', 3, 'A hot tap opens. The flow sensor feels mains water moving and tells the boiler.'],
    ['DIVERT', 5, 'The diverter valve turns: hot water now goes to the plate heat exchanger, not the radiator.'],
    ['HOT WATER', 6.5, 'Boiler water gives its heat to the mains water as it passes, so the tap runs hot.'],
    ['TAP OFF', 10.5, 'The tap closes. Flow stops and the burner power drops.'],
    ['RESUME', 12.5, 'The diverter turns back and the radiator gets hot water again.'],
  ],
  poseAt,
  sliders: [{label: 'Hot tap', min: 0, max: 100, step: 1, fmt: (v) => `${Math.round(v * LPM_PER_PCT * 10) / 10} l/min`}],
  readoutTitle: 'BOILER · LIVE', meterTitle: 'WORKING PARTS', meterRows: ['Burner', 'Pump', 'Diverter valve'],
  buttons: ['casing', 'burner', 'heatExchanger', 'flue', 'pump', 'diverter', 'plateHex', 'expansion', 'radiator', 'tap'],
  info: {
    casing: ['Casing', 'The steel case keeps the parts clean and safe. Here the front is cut away so you can see inside, like a section drawing.', 'About 700 × 400 × 300 mm · hangs on the wall'],
    burner: ['Burner and flame', 'A row of small gas jets. Gas and air burn here and the flame heats the copper block above it. The boiler turns the flame up and down to match the demand.', 'Typical 24-30 kW · gas valve and ignition below'],
    heatExchanger: ['Main heat exchanger', 'A copper block with many thin fins. Flame heat passes through the fins into the water in the pipes. The water leaves hot, ready for the radiators or the tap.', 'Heating flow typically about 70 °C'],
    flue: ['Fan and flue', 'A fan pulls air in and pushes the burnt gases out through the flue pipe, through the wall to outside. The pipe slopes slightly so condensation runs back.', 'Flue pipe about 100 mm'],
    pump: ['Pump', 'Pushes the heating water round its closed loop: out to the radiators and back. It runs whenever the boiler heats, for radiators or for hot water.', 'Closed loop, no water is used up'],
    diverter: ['Diverter valve', 'A 3-port valve. One position sends boiler water to the radiators, the other sends it to the plate heat exchanger. It can only do one job at a time.', 'Radiators pause while a hot tap runs'],
    plateHex: ['Plate heat exchanger', 'Thin steel plates stacked together. Hot boiler water runs through every other gap, cold mains water through the gaps between. Heat jumps across, the two never mix.', 'Typical 10 l/min, 10 → 45 °C (35 °C rise) ≈ 24 kW'],
    expansion: ['Expansion vessel', 'Water grows when it heats. A rubber diaphragm splits the vessel: air one side, system water the other. The air cushion takes the growth so pressure stays safe.', 'Heating loop pressure typically 1.0-1.5 bar cold'],
    radiator: ['Radiator', 'Hot water from the boiler runs through the panel and warms the room. Cooler water returns to the boiler to be heated again.', 'Flow about 70 °C out, return about 50 °C'],
    tap: ['Hot tap and mains', 'Cold mains water comes in through the boiler. A flow sensor on that pipe tells the boiler a tap is open. No tank, so hot water does not run out.', 'Typical mains pressure 1-3 bar'],
  },
  focus: {
    casing: ['casing'], burner: ['burner', 'gas'], heatExchanger: ['heatExchanger', 'burner', 'gas'], flue: ['flue'],
    pump: ['pump', 'primary', 'radPipes'], diverter: ['diverter', 'primary', 'radPipes'],
    plateHex: ['plateHex', 'dhw', 'flowSensor', 'primary'], expansion: ['expansion', 'primary'], radiator: ['radiator', 'radPipes'],
    tap: ['tap', 'dhw', 'flowSensor'],
  },
  background: ['wall', 'radiator', 'tap'],
  views: {
    three: {target: [0.08, 0.3, 0.1], az: 30, el: 18, dist: 2.3},
    front: {target: [0.08, 0.3, 0.1], az: 0, el: 3, dist: 2.25},
    close: {target: null, follow: () => window.SIM.lesson.closeAt(), az: 14, el: 8, dist: 1.55},
    exploded: {target: [0.1, 0.42, 0.2], az: 38, el: 16, dist: 3.4},
  },
  viewButtons: [['three', '3/4'], ['front', 'Front'], ['close', 'Close-up']],
  tour: [
    {d: 9, view: 'three', focus: null}, {d: 8, view: 'front', focus: 'burner'}, {d: 8, view: 'front', focus: 'pump'},
    {d: 9, view: 'close', focus: 'diverter'}, {d: 8, view: 'close', focus: 'plateHex'}, {d: 8, view: 'exploded', focus: null, explode: 1},
    {d: 7, view: 'three', focus: 'radiator'},
  ],
  draw: [['wall', 0, 0.9], ['casing', 0.5, 1.5], ['flue', 1.3, 1.9], ['heatExchanger', 1.7, 2.3], ['burner', 2.1, 2.6], ['gas', 2.5, 2.7],
    ['expansion', 2.6, 3.1], ['pump', 3.0, 3.5], ['diverter', 3.4, 3.9], ['plateHex', 3.8, 4.4], ['primary', 4.3, 4.9], ['dhw', 4.7, 5.2],
    ['flowSensor', 5.1, 5.3], ['radPipes', 5.2, 5.7], ['radiator', 5.5, 6.0], ['tap', 5.8, 6.2]],
  cycleNote: `cycle ${CYCLE} s · shown faster than real life`,

  build({THREE, scene, part, fill, addLines, box, pinGeo, pipeGeo, flow, COLORS: C}) {
    const grp = () => { const g = new THREE.Group(); scene.add(g); return g; };
    const pipesG = grp();
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const pipe = (host, p, pts, r, color) => {
      host.add(fill(pipeGeo(pts, r, 8), color, p, {ink: false}));
      const ln = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
        if (L < 1e-6) continue;
        const u = d.map((v) => v / L), ref = Math.abs(u[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
        const n0 = cross(u, ref), nl = Math.hypot(...n0), n = n0.map((v) => (v / nl) * r);
        ln.push(a[0] + n[0], a[1] + n[1], a[2] + n[2], b[0] + n[0], b[1] + n[1], b[2] + n[2], a[0] - n[0], a[1] - n[1], a[2] - n[2], b[0] - n[0], b[1] - n[1], b[2] - n[2]);
      }
      addLines(host, p, new Float32Array(ln));
    };
    const pinLines = (x, y, z, r, w, seg = 24) => {
      const a = [];
      for (const s of [-1, 1]) for (let i = 0; i < seg; i++) { const t0 = (i / seg) * 6.2832, t1 = ((i + 1) / seg) * 6.2832; a.push(x + Math.cos(t0) * r, y + Math.sin(t0) * r, z + (s * w) / 2, x + Math.cos(t1) * r, y + Math.sin(t1) * r, z + (s * w) / 2); }
      for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) a.push(x + dx, y + dy, z - w / 2, x + dx, y + dy, z + w / 2);
      return new Float32Array(a);
    };
    const zCyl = (host, p, x, y, z, r, w, color, seg = 22) => {
      const m = fill(pinGeo(r, w, seg).translate(x, y, z), color, p, {ink: false}); host.add(m);
      addLines(host, p, pinLines(x, y, z, r, w)); return m;
    };

    // ---- wall (context): cut-through slab, hatched edges, plain front
    const wallG = grp();
    wallG.add(fill(box(1.95, 1.3, 0.22, 0.05, 0.35, -0.11), ['hatch', 'hatch', 'hatch', 'hatch', '#1E3A52', '#1E3A52'], part('wall', C.INK2)));

    // ---- casing: back, bottom, top, two thin side panels (see-through), front left off
    const pc = part('casing', C.INK);
    const cBack = grp(), cL = grp(), cR = grp(), cTop = grp(), cBot = grp();
    cBack.add(fill(box(0.44, 0.74, 0.012, 0, 0.37, 0.006), C.NAVY2, pc));
    cBot.add(fill(box(0.44, 0.012, 0.28, 0, 0.006, 0.14), C.NAVY3, pc));
    cTop.add(fill(box(0.44, 0.012, 0.28, 0, 0.734, 0.14), C.NAVY3, pc));
    for (const [g, x] of [[cL, -0.214], [cR, 0.214]]) { const m = fill(box(0.012, 0.74, 0.28, x, 0.37, 0.14), C.NAVY3, pc, {opacity: 0.4}); m.material.depthWrite = false; g.add(m); }

    // ---- flue + fan (top of the heat exchanger)
    const pf = part('flue', C.INK), flueG = grp();
    zCyl(flueG, pf, -0.09, 0.675, Z, 0.042, 0.1, C.STEEL, 24);
    const fan = new THREE.Group(); fan.position.set(-0.09, 0.675, Z + 0.052); flueG.add(fan);
    for (let i = 0; i < 3; i++) { const b = new THREE.Group(); b.rotation.z = (i * 6.2832) / 3; b.add(fill(box(0.034, 0.01, 0.006, 0.02, 0, 0), C.CHROME, pf, {thresh: 30})); fan.add(b); }
    pipe(flueG, pf, [[-0.09, 0.715, Z], [-0.09, 0.86, Z], [-0.09, 0.86, -0.19]], 0.03, C.STEEL);
    const flueFlow = flow(scene, pf, [[-0.09, 0.72, Z], [-0.09, 0.86, Z], [-0.09, 0.86, -0.17]], {color: '#DCE4EE', count: 7, size: 0.04, speed: 0.22});

    // ---- heat exchanger (copper finned block)
    const ph = part('heatExchanger', C.INK), hxG = grp();
    hxG.add(fill(box(0.16, 0.17, 0.14, -0.09, 0.555, Z), C.COPPER, ph));
    const fins = []; for (let y = 0.485; y < 0.63; y += 0.016) fins.push(-0.17, y, Z + 0.071, -0.01, y, Z + 0.071);
    addLines(hxG, ph, new Float32Array(fins));
    const hxMats = ph.fills.map((f) => ph.base.get(f.material));

    // ---- burner + flame + gas
    const pb = part('burner', C.INK), burnG = grp();
    burnG.add(fill(box(0.15, 0.04, 0.1, -0.09, 0.36, Z), C.ORANGE, pb));
    const jets = []; for (let i = 0; i < 8; i++) jets.push(-0.158 + i * 0.0155, 0.38, Z + 0.052, -0.158 + i * 0.0155, 0.37, Z + 0.052);
    addLines(burnG, pb, new Float32Array(jets));
    const flames = [];
    for (let i = 0; i < 6; i++) for (const dz of [-0.025, 0.025]) {
      const f = fill(new THREE.ConeGeometry(0.014, 0.085, 8).translate(0, 0.0425, 0), '#FFC47A', pb, {ink: false});
      f.position.set(-0.155 + i * 0.013 * 1.0 + i * 0.0035, 0.38, Z + dz); burnG.add(f); flames.push(f);
    }
    const pg = part('gas', '#F2C94C'), gasG = grp();
    pipe(gasG, pg, [[-0.04, -0.12, 0.05], [-0.04, 0.30, 0.05], [-0.09, 0.30, 0.05], [-0.09, 0.34, 0.05]], 0.009, '#F2C94C');
    gasG.add(fill(box(0.05, 0.035, 0.04, -0.04, 0.20, 0.05), '#F2C94C', pg));

    // ---- expansion vessel (diaphragm moves with temperature)
    const pe = part('expansion', C.INK), expG = grp();
    zCyl(expG, pe, 0.13, 0.62, Z, 0.08, 0.1, C.NAVY3, 28);
    const diaph = fill(box(0.15, 0.006, 0.02, 0, 0, 0), C.WATER, pe, {thresh: 30}); diaph.position.set(0.13, 0.6, Z + 0.06); expG.add(diaph);
    pipe(expG, pe, [[0.13, 0.545, ZB], [0.13, 0.51, ZB]], 0.008, C.COPPER);

    // ---- pump
    const pp = part('pump', C.INK), pumpG = grp();
    zCyl(pumpG, pp, 0.15, 0.30, Z, 0.042, 0.07, C.ORANGE, 24);
    zCyl(pumpG, pp, 0.15, 0.30, Z + 0.06, 0.026, 0.05, C.CHROME, 18);
    const rotor = new THREE.Group(); rotor.position.set(0.15, 0.30, Z + 0.088); pumpG.add(rotor);
    for (let i = 0; i < 3; i++) { const b = new THREE.Group(); b.rotation.z = (i * 6.2832) / 3; b.add(fill(box(0.022, 0.006, 0.004, 0.011, 0, 0), C.NAVY2, pp, {thresh: 30})); rotor.add(b); }

    // ---- diverter valve
    const pd = part('diverter', C.INK), divG = grp();
    divG.add(fill(box(0.06, 0.06, 0.06, 0.01, 0.2, Z), C.ORANGE, pd));
    zCyl(divG, pd, 0.01, 0.2, Z + 0.05, 0.028, 0.04, C.STEEL, 20);
    const paddle = new THREE.Group(); paddle.position.set(0.01, 0.2, Z + 0.075); divG.add(paddle);
    paddle.add(fill(box(0.048, 0.009, 0.006, 0, 0, 0), C.CHROME, pd, {thresh: 30}));
    paddle.add(fill(box(0.012, 0.016, 0.006, 0.024, 0, 0), C.NAVY2, pd, {thresh: 30}));

    // ---- plate heat exchanger
    const ppl = part('plateHex', C.INK), plateG = grp();
    plateG.add(fill(box(0.07, 0.17, 0.05, -0.13, 0.165, Z), C.CHROME, ppl));
    const zig = [];
    for (let y = 0.095; y < 0.24; y += 0.014) zig.push(-0.164, y, Z + 0.026, -0.13, y + 0.007, Z + 0.026, -0.13, y + 0.007, Z + 0.026, -0.096, y, Z + 0.026);
    addLines(plateG, ppl, new Float32Array(zig));

    // ---- flow sensor (on the cold mains inlet)
    const pfs = part('flowSensor', C.INK), fsG = grp();
    fsG.add(fill(box(0.04, 0.045, 0.04, -0.15, 0.03, Z), C.NAVY3, pfs));
    zCyl(fsG, pfs, -0.15, 0.03, Z + 0.03, 0.014, 0.012, C.CHROME, 14);
    const turb = new THREE.Group(); turb.position.set(-0.15, 0.03, Z + 0.04); fsG.add(turb);
    turb.add(fill(box(0.026, 0.005, 0.004, 0, 0, 0), C.ORANGE, pfs, {thresh: 30}));
    turb.add(fill(box(0.005, 0.026, 0.004, 0, 0, 0), C.ORANGE, pfs, {thresh: 30}));

    // ---- internal + external pipes
    const pPrim = part('primary', C.INK), pRad = part('radPipes', C.INK), pDhw = part('dhw', C.INK);
    const A = [[-0.01, 0.6, Z], [0.01, 0.6, Z], [0.01, 0.235, Z]];
    const Cc = [[-0.02, 0.2, Z], [-0.07, 0.2, Z], [-0.07, 0.235, Z], [-0.095, 0.235, Z]];
    const D = [[0.15, 0.34, Z], [0.15, 0.45, Z], [0.15, 0.45, ZB], [0.15, 0.51, ZB], [-0.01, 0.51, ZB]];
    const E = [[-0.095, 0.095, Z], [-0.08, 0.095, Z], [-0.08, 0.095, ZB], [0.15, 0.095, ZB], [0.15, 0.095, Z]];
    const B = [[0.04, 0.2, Z], [0.075, 0.2, Z], [0.075, -0.17, Z], [0.74, -0.17, Z], [0.74, 0.14, Z]];
    const R = [[0.42, 0.14, Z], [0.42, -0.08, Z], [0.15, -0.08, Z], [0.15, 0.26, Z]];
    for (const pts of [A, Cc, D, E]) pipe(pipesG, pPrim, pts, 0.009, C.COPPER);
    for (const pts of [B, R]) pipe(pipesG, pRad, pts, 0.011, C.COPPER);
    const COLD = [[-0.68, -0.17, Z], [-0.15, -0.17, Z], [-0.15, 0.075, Z]];
    const HOT = [[-0.15, 0.25, Z], [-0.15, 0.275, Z], [-0.19, 0.275, Z], [-0.19, -0.08, Z], [-0.5, -0.08, Z], [-0.5, 0.2, Z], [-0.5, 0.2, 0.2]];
    pipe(pipesG, pDhw, COLD, 0.009, C.COPPER); pipe(pipesG, pDhw, HOT, 0.009, C.COPPER);
    // stopcock on the mains, bottom connections
    pipesG.add(fill(box(0.05, 0.035, 0.035, -0.62, -0.17, Z), C.WATER, pDhw));
    for (const x of [-0.19, -0.15, -0.04, 0.075, 0.15]) pipesG.add(fill(box(0.026, 0.02, 0.026, x, -0.003, x === -0.04 ? 0.05 : Z), C.STEEL, x === -0.04 ? pg : pDhw, {thresh: 30}));

    // ---- radiator (context)
    const pr = part('radiator', C.INK), radG = grp();
    radG.add(fill(box(0.44, 0.4, 0.06, 0.58, 0.34, 0.07), C.PLASTER, pr));
    const ch = []; for (let x = 0.38; x < 0.79; x += 0.04) ch.push(x, 0.15, 0.1005, x, 0.53, 0.1005);
    addLines(radG, pr, new Float32Array(ch));
    // ---- tap + basin (context)
    const pt = part('tap', C.INK), tapG = grp();
    tapG.add(fill(box(0.3, 0.035, 0.26, -0.5, -0.0175, 0.27), C.PLASTER, pt));
    tapG.add(fill(box(0.22, 0.006, 0.18, -0.5, 0.003, 0.27), C.NAVY3, pt, {thresh: 30}));
    pipe(tapG, pt, [[-0.5, 0.2, 0.09], [-0.5, 0.2, 0.2], [-0.5, 0.165, 0.2]], 0.016, C.CHROME);
    tapG.add(fill(box(0.05, 0.05, 0.02, -0.5, 0.2, 0.08), C.CHROME, pt, {thresh: 30}));
    tapG.add(fill(box(0.012, 0.045, 0.06, -0.5, 0.245, 0.12), C.CHROME, pt, {thresh: 30}));

    // ---- flows (water): red primary loop, blue cold mains, red hot water
    const Fh = (host, p, pts, color, o = {}) => flow(host, p, pts, {color, count: o.count || 7, size: o.size || 0.022, speed: o.speed || 0.22});
    const fA = Fh(scene, pPrim, A, C.HOTWATER, {count: 7});
    const fB = Fh(scene, pRad, [...B, [0.74, 0.17, 0.105], [0.74, 0.51, 0.105], [0.42, 0.51, 0.105], [0.42, 0.17, 0.105], [0.42, 0.14, Z], ...R.slice(1)], C.HOTWATER, {count: 18, size: 0.034});
    const fC = Fh(scene, pPrim, [...Cc, [-0.11, 0.235, Z + 0.032], [-0.11, 0.095, Z + 0.032], ...E, [0.15, 0.26, Z]], C.HOTWATER, {count: 9});
    const fD = Fh(scene, pPrim, D, C.HOTWATER, {count: 8});
    const fCold = Fh(scene, pDhw, COLD, C.WATER, {count: 12});
    const fPlate = Fh(scene, ppl, [[-0.15, 0.08, Z], [-0.15, 0.1, Z + 0.032], [-0.15, 0.24, Z + 0.032], [-0.15, 0.25, Z]], C.WATER, {count: 4, size: 0.024});
    const fHot = Fh(scene, pDhw, [...HOT.slice(0, 7), [-0.5, 0.165, 0.2], [-0.5, 0.01, 0.2]], C.WATER, {count: 12, speed: 0.3});
    const wc = new THREE.Color(C.WATER), hc = new THREE.Color(C.HOTWATER);

    const W = (x, y, z) => new THREE.Vector3(x, y, z);
    return {
      closeAt: () => W(-0.03, 0.22, 0.12),
      update(pose, {e, t, ahead, manual}) {
        const tap = pose[0], div = divOf(pose, manual), mod = modOf(tap, div);
        const tapA = ahead[0], divA = divOf(ahead, manual);
        const dd = (divA - div) / 0.06, dt = (tapA - tap) / 0.06;
        const pump = 0.65 + 0.35 * div;
        // explode
        cL.position.x = -0.45 * e; cR.position.x = 0.45 * e; cTop.position.y = 0.28 * e; cBot.position.y = -0.1 * e;
        flueG.position.y = 0.22 * e; hxG.position.set(0, 0.14 * e, 0.25 * e); burnG.position.set(0, -0.02 * e, 0.25 * e);
        plateG.position.set(-0.16 * e, -0.03 * e, 0.45 * e); divG.position.z = 0.38 * e; pumpG.position.set(0.1 * e, 0, 0.34 * e);
        expG.position.set(0.08 * e, 0.1 * e, 0.3 * e); fsG.position.z = 0.3 * e; radG.position.z = 0.15 * e; tapG.position.z = 0.15 * e;
        const fl = clamp(1 - e * 4, 0, 1);
        // motion
        fan.rotation.z = -t * (6 + 10 * mod);
        rotor.rotation.z = -t * 9 * pump;
        turb.rotation.z = -t * 14 * (tap / 100);
        paddle.rotation.z = div * Math.PI;
        diaph.position.y = 0.595 + 0.018 * mod;
        flames.forEach((f, i) => { const k = mod * (0.85 + 0.15 * Math.sin(t * 17 + i * 1.9)); f.scale.set(1, Math.max(0.001, k), 1); f.visible = k > 0.02; });
        const hex = clamp(0.15 + 0.5 * mod, 0, 1), rad = clamp(0.1 + 0.55 * (1 - div), 0, 1);
        for (const m of hxMats) m.set(C.COPPER).lerp(hc, hex * 0.5);
        for (const m of pr.base.values()) m.set(C.PLASTER).lerp(hc, rad * 0.5);
        // flows
        fA.set(t, pump * fl); fB.set(t, pump * (1 - div) * fl); fC.set(t, pump * div * fl); fD.set(t, pump * fl);
        const w = tap / 100 * fl;
        fCold.mat.color.copy(wc); fCold.set(t, w);
        fPlate.mat.color.copy(wc).lerp(hc, div); fPlate.set(t, w);
        fHot.mat.color.copy(wc).lerp(hc, div); fHot.set(t, w);
        flueFlow.set(t, 0.8 * fl);

        let active, anchor;
        if (Math.abs(dd) > 0.1) active = {part: 'diverter', label: `Diverter · to ${dd > 0 ? 'hot water' : 'heating'}`};
        else if (Math.abs(dt) > 3) active = {part: 'flowSensor', label: `Flow sensor · ${dt > 0 ? 'water moving' : 'tap closed'}`};
        else if (div > 0.9 && tap > 20) active = {part: 'plateHex', label: 'Plate exchanger · heats water'};
        else if (div < 0.1) active = {part: 'pump', label: 'Pump · circulating water'};
        else active = {part: 'burner', label: 'Burner · power falls'};
        const flowT = Math.round(60 + 25 * mod), bar = (1.2 + 0.2 * ((mod - 0.4) / 0.6)).toFixed(1);
        const mode = div < 0.05 ? 'HEATING' : div > 0.95 ? 'HOT WATER' : 'SWITCHING';
        const kw = Math.round(mod * KW_MAX);
        const lpm = Math.round(tap * LPM_PER_PCT * 10) / 10;
        const off = (g, x, y, z) => W(x + g.position.x, y + g.position.y, z + g.position.z);
        return {
          readouts: [[`${flowT}°`, 'flow'], [bar, 'bar'], [mode, 'mode']],
          meters: [
            {pct: mod * 100, state: mod > 0.7 ? 'HIGH FIRE' : 'LOW FIRE', hot: div > 0.5, text: `${Math.round(mod * 100)}% power · ≈${kw} kW`, right: 'gas on'},
            {pct: pump * 100, state: 'RUNNING', hot: false, text: `${Math.round(pump * 100)}% speed`, right: 'heating loop'},
            {pct: div * 100, state: mode, hot: Math.abs(dd) > 0.1, text: div < 0.5 ? 'water → radiator' : 'water → plate heat exchanger', right: tap > 1 ? `tap ${lpm} l/min` : 'tap shut'},
          ],
          active: [active],
          anchors: {
            casing: off(cR, 0.22, 0.6, 0.2), burner: off(burnG, -0.09, 0.4, 0.14), heatExchanger: off(hxG, -0.09, 0.6, 0.14), flue: off(flueG, -0.09, 0.86, 0.09),
            pump: off(pumpG, 0.15, 0.3, 0.15), diverter: off(divG, 0.01, 0.2, 0.14), plateHex: off(plateG, -0.13, 0.2, 0.13), expansion: off(expG, 0.13, 0.62, 0.15),
            radiator: off(radG, 0.58, 0.5, 0.1), tap: off(tapG, -0.5, 0.22, 0.2), flowSensor: off(fsG, -0.15, 0.03, 0.12),
          },
        };
      },
    };
  },
});
