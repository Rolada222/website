// R.G.FORGE | discord channel 1554904443055509504
// Lesson: how a shower drain (gully with a 50 mm water-seal trap) keeps smells out (0.0.1 on the MT lesson engine).
// Wet-room floor cut like a section drawing. Pose = [shower flow 0..1, water level in the trap m, days unused].
import {runLesson, keyed, clamp, lerp, ease} from '../../kit-mt/lesson.js';

const CYCLE = 19;
const WL = -0.14, BB = -0.19, POT = -0.30, DRY = -0.228; // weir (outlet invert) level, bell bottom, pot bottom, dried-out level (m)
const FALLR = 1 / 30;                                      // drawn steeper than real (1:60 - 1:80) so you can see it
const top = (x) => Math.max(0, (Math.abs(x) - 0.09) * FALLR); // tile surface height, falling to the gully at x = 0
const ZC = 0.125;
const poseAt = keyed([
  [0, 0, WL, 0], [0.7, 1, WL, 0], [8.7, 1, WL, 0], [9.4, 0, WL, 0], [13, 0, WL, 0], [15.6, 0, DRY, 21], [16.4, 0, DRY, 21],
  [17, 1, DRY, 21], [17.4, 1, -0.19, 0], [18.3, 1, WL, 0], [18.6, 1, WL, 0], [19, 0, WL, 0],
], CYCLE);
const days = (d) => Math.round(d);

runLesson({
  id: 'trap', version: '0.0.1', title: 'How a shower drain keeps smells out - illustrative drawing',
  heading: 'How a shower drain keeps smells out',
  lede: 'Water runs down a gentle slope into a gully. A small pool of water in the trap blocks sewer gas, while the shower water flows straight over it.',
  drawingTitle: 'SHOWER GULLY · SECTION', drg: 'WR-01 REV A', sketchNote: 'DRAWING THE FLOOR…',
  cycle: CYCLE,
  embedDist: 1.3,
  phases: [
    ['SHOWER', 0, 'The shower runs at about 10 litres a minute onto tiles laid to a gentle slope.'],
    ['FALL', 3, 'The slope (the fall) in the screed carries the water to the gully. The membrane stops it soaking the floor.'],
    ['WEIR', 6, 'Water drops down the dip tube, rises round it and spills over the weir into the waste pipe.'],
    ['OFF', 9, 'Shower off. The flow stops, but a pool of water stays behind in the trap.'],
    ['SEAL', 10.5, 'That 50 mm of water is the seal. Sewer gas from the stack cannot bubble through it.'],
    ['DRY', 13, 'Left unused for weeks (sped up here), the pool evaporates. The seal is gone and smells rise.'],
    ['REFILL', 16.5, 'Run the shower for a minute. The pool refills and the seal is back.'],
  ],
  poseAt,
  sliders: [{label: 'Shower flow', min: 0, max: 1, step: 0.01, index: 0, fmt: (v) => `${(v * 10).toFixed(0)} l/min`}],
  readoutTitle: 'SHOWER DRAIN · LIVE', meterTitle: 'WORKING PARTS', meterRows: ['Water seal', 'Drain flow', 'Membrane'],
  buttons: ['shower', 'tiles', 'membrane', 'screed', 'gully', 'trap', 'seal', 'pipe'],
  info: {
    shower: ['Shower', 'Water rains onto the floor. Drawn lower than in a real room so the whole drawing fits.', 'Typical 8-12 l/min'],
    tiles: ['Tiles', 'The tiles are the finish, not the waterproofing. Water runs over them towards the gully, so the grout and tile edges must stay sound.', 'Typical fall 1:60 to 1:80 (drawn steeper)'],
    membrane: ['Membrane', 'A waterproof tanking layer under the tiles, turned up the wall. If water gets past the grout, this stops it reaching the floor. A failed membrane shows as damp below.', 'Turned up the wall about 150 mm or more'],
    screed: ['Screed', 'A sand and cement layer laid with a slope towards the gully, so every drop is carried to the drain. A flat patch means a puddle.', 'Typical 1:60 to 1:80 fall'],
    gully: ['Gully', 'The drain body set into the floor, with a grate on top to catch hair. It holds the trap and connects to the waste pipe. The membrane is clamped to it.', 'Square or round, 100-150 mm'],
    trap: ['Trap', 'A dip tube (bell) hangs into the pool. Water has to go down inside it, round the bottom edge and up the other side. That bend is what holds the seal.', 'Seal depth about 50 mm'],
    seal: ['Water seal', 'The pool in the trap. Sewer gas cannot push through 50 mm of water. If a drain is unused for weeks the seal can dry out and smells come back. Running the water refills it.', () => 'Refill: run it for a minute'],
    pipe: ['Waste pipe', 'A 40 mm pipe carries the water away to the main stack. It falls gently all the way. The stack is vented at roof level so the traps are not sucked empty.', '40 mm waste, 110 mm stack (typical)'],
  },
  focus: {
    shower: ['shower'], tiles: ['tiles'], membrane: ['membrane'], screed: ['screed'], gully: ['gully', 'trap', 'seal'],
    trap: ['trap', 'seal'], seal: ['seal', 'trap'], pipe: ['pipe', 'seal'],
  },
  background: ['floor'],
  views: {
    three: {target: [-0.12, 0.03, 0.125], az: 24, el: 14, dist: 1.8},
    front: {target: [-0.12, 0.03, 0.125], az: 0, el: 2, dist: 1.8},
    close: {target: null, follow: () => window.SIM.lesson.closeAt(), az: 10, el: 6, dist: 0.95},
    exploded: {target: [-0.1, 0.06, 0.125], az: 26, el: 16, dist: 2.9},
  },
  viewButtons: [['three', '3/4'], ['front', 'Section'], ['close', 'Close-up']],
  tour: [
    {d: 9, view: 'three', focus: null}, {d: 8, view: 'three', focus: 'shower'}, {d: 8, view: 'close', focus: 'trap'},
    {d: 8, view: 'close', focus: 'seal'}, {d: 8, view: 'front', focus: 'membrane'}, {d: 8, view: 'exploded', focus: null, explode: 1},
    {d: 7, view: 'three', focus: 'pipe'},
  ],
  draw: [['floor', 0, 0.8], ['screed', 0.7, 1.2], ['membrane', 1.1, 1.6], ['tiles', 1.5, 2.1], ['gully', 2.0, 2.8], ['trap', 2.7, 3.3], ['seal', 3.2, 3.6],
    ['pipe', 3.5, 4.3], ['shower', 4.2, 5.2]],
  cycleNote: `cycle ${CYCLE} s · drying out takes weeks in life · fall and shower height drawn exaggerated`,

  build({THREE, scene, part, fill, addLines, box, prism, pipeGeo, roundLines, flow, hatch, COLORS: C}) {
    const grp = () => { const g = new THREE.Group(); scene.add(g); return g; };
    const W = (x, y, z) => new THREE.Vector3(x, y, z);
    const hm = (w, h) => { const t = hatch.clone(); t.repeat.set(w / 0.15, h / 0.15); t.needsUpdate = true; return t; };
    const seeThrough = (m) => { for (const mt of Array.isArray(m.material) ? m.material : [m.material]) mt.depthWrite = false; return m; };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const pipe = (host, p, pts, r, color, opacity = 1) => {
      const m = fill(pipeGeo(pts, r, 10), color, p, {ink: false, opacity});
      if (opacity < 1) seeThrough(m);
      host.add(m);
      const ln = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
        if (L < 1e-6) continue;
        const u = d.map((v) => v / L), ref = Math.abs(u[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n0 = cross(u, ref), nl = Math.hypot(...n0), n = n0.map((v) => (v / nl) * r);
        ln.push(a[0] + n[0], a[1] + n[1], a[2] + n[2], b[0] + n[0], b[1] + n[1], b[2] + n[2], a[0] - n[0], a[1] - n[1], a[2] - n[2], b[0] - n[0], b[1] - n[1], b[2] - n[2]);
      }
      addLines(host, p, new Float32Array(ln));
    };
    // a slab of layer cut face: polygon in x/y, depth Z0..Z1 of the section, front face (+z) is the cut
    const slice = (host, p, pts, color, hatchIt = false, o = {}) => {
      const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      const m = fill(prism(pts, 0.25, ZC), [hatchIt ? 'hatch' : color, color], p, {thresh: 30, map: hatchIt ? hm(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) : null, ...o});
      host.add(m); return m;
    };
    const WX = -0.548, WXI = -0.54, WXT = -0.526, RX = 0.28, TOPW = 0.46, SX = 0.335;

    // ---- floor + walls (context)
    const pfl = part('floor', C.INK2), floorG = grp();
    floorG.add(fill(box(0.458, 0.2, 0.25, (WX + -0.09) / 2, -0.14, ZC), [C.CONCRETE, C.CONCRETE, C.CONCRETE, C.CONCRETE, 'hatch', C.CONCRETE], pfl, {thresh: 30, map: hm(0.458, 0.2)}));
    floorG.add(fill(box(RX - 0.09, 0.05, 0.25, (0.09 + RX) / 2, -0.065, ZC), [C.CONCRETE, C.CONCRETE, C.CONCRETE, C.CONCRETE, 'hatch', C.CONCRETE], pfl, {thresh: 30, map: hm(RX - 0.09, 0.05)}));
    floorG.add(fill(box(RX - 0.09, 0.08, 0.25, (0.09 + RX) / 2, -0.20, ZC), [C.CONCRETE, C.CONCRETE, C.CONCRETE, C.CONCRETE, 'hatch', C.CONCRETE], pfl, {thresh: 30, map: hm(RX - 0.09, 0.08)}));
    const wallG = grp();
    wallG.add(fill(box(0.052, 0.7, 0.25, WX - 0.026, 0.11, ZC), [C.PLASTER, C.PLASTER, C.PLASTER, C.PLASTER, 'hatch', C.PLASTER], pfl, {thresh: 30, map: hm(0.052, 0.7)}));
    wallG.add(fill(box(0.052, 0.2, 0.25, WX - 0.026, -0.14, ZC), [C.CONCRETE, C.CONCRETE, C.CONCRETE, C.CONCRETE, 'hatch', C.CONCRETE], pfl, {thresh: 30, map: hm(0.052, 0.2)}));

    // ---- screed (laid to a fall)
    const pscr = part('screed', C.INK), scrG = grp();
    const sct = (x) => top(x) - 0.02;
    slice(scrG, pscr, [[WX, -0.04], [-0.09, -0.04], [-0.09, sct(-0.09)], [WX, sct(WX)]], '#C9B48A');
    slice(scrG, pscr, [[0.09, -0.04], [RX, -0.04], [RX, sct(RX)], [0.09, sct(0.09)]], '#C9B48A');

    // ---- membrane (tanking), turned up the wall
    const pm = part('membrane', C.INK), memG = grp();
    slice(memG, pm, [[WX, TOPW], [WX, sct(WX)], [-0.09, sct(-0.09)], [-0.09, sct(-0.09) + 0.006], [WXI, sct(WXI) + 0.006], [WXI, TOPW]], C.ORANGE);
    slice(memG, pm, [[0.09, sct(0.09)], [RX, sct(RX)], [RX, sct(RX) + 0.006], [0.09, sct(0.09) + 0.006]], C.ORANGE);

    // ---- tiles
    const pt = part('tiles', C.INK), tilG = grp();
    slice(tilG, pt, [[WXI, TOPW], [WXT, TOPW], [WXT, top(WXT)], [-0.09, 0], [-0.09, -0.014 + 0.0], [WXI, top(WXI) - 0.014]].map(([x, y], i) => (i === 5 ? [x, sct(WXI) + 0.006] : i === 4 ? [x, sct(-0.09) + 0.006] : [x, y])), C.PLASTER);
    slice(tilG, pt, [[0.09, 0], [RX, top(RX)], [RX, sct(RX) + 0.006], [0.09, sct(0.09) + 0.006]], C.PLASTER);
    // water film on the tiles
    const film = fill(prism([[-0.42, top(-0.42)], [-0.09, 0], [-0.09, 0.003], [-0.42, top(-0.42) + 0.003]], 0.2, ZC), C.WATER, pt, {ink: false, opacity: 0.8});
    film.renderOrder = 4; seeThrough(film); tilG.add(film);

    // ---- gully body: walls cut open, grate on top
    const pg = part('gully', C.INK), gulG = grp(), grateG = grp();
    const wallCol = [C.STEEL, C.STEEL, C.STEEL, C.STEEL, C.STEEL, C.STEEL];
    const gb = (w, h, x, y, d = 0.15) => gulG.add(fill(box(w, h, d, x, y, ZC), wallCol, pg, {thresh: 30}));
    gb(0.008, 0.286, -0.086, -0.157);                   // left wall
    gb(0.008, 0.146, 0.086, -0.227); gb(0.008, 0.04, 0.086, -0.034);  // right wall, hole for the outlet (-0.14..-0.10) between
    gb(0.172, 0.008, 0, POT - 0.004);                   // bottom
    gb(0.045, 0.012, -0.0675, -0.006, 0.17); gb(0.045, 0.012, 0.0675, -0.006, 0.17); // frame around the grate
    gulG.add(seeThrough(fill(box(0.172, 0.286, 0.004, 0, -0.157, 0.05), C.STEEL, pg, {thresh: 30, opacity: 0.35})));
    grateG.add(fill(box(0.09, 0.008, 0.15, 0, -0.004, ZC), C.CHROME, pg, {thresh: 30}));
    for (let i = -3; i <= 3; i++) grateG.add(fill(box(0.007, 0.01, 0.15, i * 0.0125, -0.004, ZC), C.NAVY2, pg, {thresh: 30, ink: false}));

    // ---- trap: bell (dip tube)
    const ptr = part('trap', C.INK), trapG = grp();
    for (const x of [-0.0415, 0.0415]) trapG.add(fill(box(0.006, 0.19, 0.15, x, -0.1, ZC), C.ORANGE, ptr, {thresh: 30}));
    trapG.add(fill(box(0.093, 0.008, 0.15, 0, -0.018, ZC).translate(0, 0, 0), C.ORANGE, ptr, {thresh: 30, ink: false, opacity: 0}));
    trapG.children[2].visible = false;
    trapG.add(seeThrough(fill(box(0.084, 0.19, 0.004, 0, -0.1, 0.052), C.ORANGE, ptr, {thresh: 30, opacity: 0.3})));

    // ---- water seal
    const psl = part('seal', C.INK2), sealG = grp(); sealG.position.y = POT;
    const sealM = fill(box(0.164, 1, 0.146, 0, 0.5, ZC), C.WATER, psl, {thresh: 30, opacity: 0.55}); sealM.renderOrder = 4; seeThrough(sealM); sealG.add(sealM);

    // ---- waste pipe + stack
    const pp = part('pipe', C.INK), pipG = grp();
    pipe(pipG, pp, [[0.075, -0.12, ZC], [SX - 0.04, -0.132, ZC]], 0.02, C.STEEL, 0.75);
    const stack = fill(new THREE.CylinderGeometry(0.035, 0.035, 0.76, 20, 1).translate(0, 0.38, 0), C.STEEL, pp, {ink: false, opacity: 0.45});
    stack.position.set(SX, -0.36, ZC); seeThrough(stack); pipG.add(stack);
    addLines(stack, pp, roundLines(0.035, 0.76));
    pipG.add(fill(box(0.012, 0.16, 0.012, 0.3, -0.136, ZC), C.STEEL, pp, {thresh: 30, ink: false, opacity: 0}));
    pipG.children[pipG.children.length - 1].visible = false;
    // pipe clips
    for (const x of [0.15, 0.24]) { const c = fill(box(0.012, 0.062, 0.05, x, -0.131 - (x - 0.075) * 0.048, ZC), C.NAVY3, pp, {thresh: 30}); pipG.add(c); }

    // ---- shower: arm on the wall + head, spray flows
    const psh = part('shower', C.INK), shG = grp();
    pipe(shG, psh, [[WXI, 0.4, ZC], [-0.43, 0.4, ZC], [-0.4, 0.38, ZC]], 0.008, C.CHROME);
    const head = new THREE.Group(); head.position.set(-0.38, 0.37, ZC); head.rotation.z = -0.35; shG.add(head);
    head.add(fill(new THREE.CylinderGeometry(0.065, 0.075, 0.014, 18, 1), C.CHROME, psh, {ink: false}));
    addLines(head, psh, roundLines(0.07, 0.014).map((v, i) => (i % 3 === 1 ? v - 0.007 : v)));
    head.add(fill(new THREE.CylinderGeometry(0.03, 0.065, 0.02, 14, 1).translate(0, 0.016, 0), C.STEEL, psh, {ink: false}));

    // ---- flows
    const Fl = (p, pts, color, o = {}) => flow(scene, p, pts, {color, count: o.count || 6, size: o.size || 0.03, speed: o.speed || 0.22});
    const SP = [[-0.46, 0.095], [-0.4, 0.155], [-0.34, 0.125], [-0.28, 0.165], [-0.22, 0.09]];
    const sprays = SP.map(([fx, fz]) => Fl(psh, [[-0.38 + (fx + 0.34) * 0.5, 0.35, fz], [fx, top(fx) + 0.005, fz]], C.WATER, {count: 4, size: 0.02, speed: 0.55}));
    const fFilm = [0.1, 0.15].map((z) => Fl(pt, [[-0.34, top(-0.34) + 0.008, z], [-0.1, 0.008, z]], C.WATER, {count: 5, size: 0.022, speed: 0.17}));
    const fDown = Fl(ptr, [[0, 0.01, ZC], [0, -0.17, ZC], [0.02, -0.215, ZC], [0.067, -0.215, ZC], [0.067, -0.15, ZC]], C.WATER, {count: 7, size: 0.024, speed: 0.2});
    const fOut = Fl(pp, [[0.067, -0.125, ZC], [0.09, -0.12, ZC], [SX, -0.132, ZC], [SX, -0.38, ZC]], C.WATER, {count: 9, size: 0.03, speed: 0.3});
    const GAS = '#E8C547';
    const gasA = Fl(pp, [[SX, -0.34, ZC], [SX, -0.132, ZC], [0.09, -0.12, ZC], [0.06, -0.125, ZC]], GAS, {count: 7, size: 0.026, speed: 0.12});
    const gasB = Fl(ptr, [[0.06, -0.13, ZC], [0.067, -0.15, ZC], [0.067, -0.21, ZC], [0.0, -0.21, ZC], [0.0, 0.0, ZC], [0.0, 0.16, ZC], [0.0, 0.28, ZC]], GAS, {count: 8, size: 0.028, speed: 0.16});
    const wc = new THREE.Color(C.WATER);

    return {
      closeAt: () => W(-0.02, -0.07, ZC),
      update(pose, {e, t, tc, manual}) {
        const [s0, level, d] = pose;
        const s = clamp(s0, 0, 1);
        // explode: floor layers lift apart, bell and grate come out, shower rises
        tilG.position.y = 0.2 * e; memG.position.y = 0.13 * e; scrG.position.y = 0.065 * e;
        grateG.position.y = 0.32 * e; trapG.position.y = 0.2 * e; shG.position.set(-0.06 * e, 0.04 * e, 0); wallG.position.x = -0.08 * e;
        pipG.position.y = -0.04 * e; gulG.position.y = -0.02 * e; sealG.position.y = POT - 0.02 * e;
        floorG.position.y = -0.06 * e;
        const lv = clamp(level, POT + 0.005, -0.1);
        sealG.scale.y = Math.max(0.001, lv - POT);
        head.rotation.z = -0.35;
        const seal = clamp((lv - BB) * 1000, 0, 50);
        const gone = clamp((BB + 0.004 - lv) / 0.012, 0, 1);       // seal lost
        const over = clamp((lv - WL + 0.004) / 0.006, 0, 1) * s;   // water spills over the weir
        const fl = clamp(1 - e * 4, 0, 1);
        sprays.forEach((f, i) => { f.mat.color.copy(wc); f.set(t + i * 0.37, s * fl); });
        fFilm.forEach((f, i) => f.set(t + i * 0.5, s * fl));
        film.visible = s > 0.05 && e < 0.05;
        fDown.set(t, s * fl); fOut.set(t, over * fl);
        gasA.set(t, (0.5 + 0.5 * gone) * (s > 0.05 ? 0 : 1) * fl, false);
        gasB.set(t, gone * (s > 0.05 ? 0.3 : 1) * fl);

        let active;
        if (manual) active = s > 0.05 ? {part: 'shower', label: `Shower · ${(s * 10).toFixed(0)} l/min`} : {part: 'seal', label: `Water seal · ${seal.toFixed(0)} mm`};
        else if (gone > 0.5 && s < 0.05) active = {part: 'seal', label: 'Seal gone · smells rise'};
        else if (tc >= 16.5 || (tc > 15.6 && s > 0.05)) active = {part: 'seal', label: 'Water seal · refilling'};
        else if (tc < 3) active = {part: 'shower', label: `Shower · ${(s * 10).toFixed(0)} l/min`};
        else if (tc < 6) active = {part: 'screed', label: 'Screed · water follows the fall'};
        else if (tc < 9) active = {part: 'trap', label: 'Trap · water over the weir'};
        else if (tc < 10.5) active = {part: 'seal', label: 'Water seal · pool stays behind'};
        else if (tc < 13) active = {part: 'seal', label: 'Water seal · blocks sewer gas'};
        else active = {part: 'seal', label: 'Water seal · evaporating'};
        const ex = (g, x, y, z) => W(x + g.position.x, y + g.position.y, z + g.position.z);
        return {
          readouts: [[(s * 10).toFixed(0), 'flow, l/min'], ['1:60', 'fall (typical)'], [seal.toFixed(0), 'seal, mm']],
          meters: [
            {pct: (seal / 50) * 100, state: gone > 0.5 ? 'LOST' : seal >= 45 ? 'HOLDS' : 'LOW', hot: seal >= 45 && s < 0.05, text: `${seal.toFixed(0)} mm of water`, right: d > 0.5 ? `${days(d)} days unused` : 'in use'},
            {pct: over * 100, state: over > 0.05 ? 'FLOWING' : 'STILL', hot: over > 0.3, text: `${(over * 10).toFixed(0)} l/min over the weir`, right: 'to the stack'},
            {pct: 100, state: 'TIGHT', hot: false, text: 'floor below stays dry', right: 'turned up wall'},
          ],
          active: [active],
          anchors: {
            shower: ex(shG, -0.38, 0.4, ZC), tiles: ex(tilG, -0.3, top(-0.3) + 0.01, 0.25), membrane: ex(memG, -0.3, sct(-0.3) + 0.003, 0.25),
            screed: ex(scrG, -0.3, -0.02, 0.25), gully: W(0.0875, -0.24 + gulG.position.y, 0.2), trap: ex(trapG, -0.0415, -0.1, 0.2),
            seal: W(-0.06, lv - 0.012 + sealG.position.y - POT, 0.22), pipe: ex(pipG, 0.2, -0.12, ZC),
          },
        };
      },
    };
  },
});
