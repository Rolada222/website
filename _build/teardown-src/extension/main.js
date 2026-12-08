// R.G.FORGE | discord channel 1554904443055509504
// Lesson: how a single-storey rear extension goes up (0.0.1 on the MT lesson engine). One stage number drives every part.
// Cut like a section: the house side (z = 0) and the right-hand end (x = 4) are left open. Walls are drawn at typical sizes.
import {runLesson, keyed, clamp, ease} from '../../kit-mt/lesson.js';

// heights (m): ground level is y = 0
const TB = -1.0, STRIP_T = 0.25, BLK_TOP = 0.15, WALL_TOP = 2.6, LT = [2.1, 2.3], XO = [1.0, 3.2], XE = 4.0, ZB = -3.2;
const HARD = [-0.30, -0.15], DPM = [-0.15, -0.145], CONC = [-0.145, -0.02], INSUL = [-0.02, 0.08], SCREED = [0.08, 0.145];
const WB = BLK_TOP + 0.003, WH = WALL_TOP - WB;
const CYCLE = 20;
const NAMES = ['Dig', 'Footings', 'To DPC', 'Floor', 'Walls', 'Roof'];
const poseAt = keyed([[0, 0], [2.4, 1], [3.0, 1], [5.4, 2], [6.0, 2], [8.4, 3], [9.2, 3], [11.6, 4], [12.4, 4], [14.8, 5], [15.8, 5], [18.4, 6], [19.0, 6], [20, 0]], CYCLE);
const DY = {foundation: 0.35, blocks: 0.8, dpc: 1.2, slab: 0.7, walls: 1.8, lintel: 1.8, roof: 3.2, deck: 3.7, membrane: 4.1, light: 4.6};

runLesson({
  id: 'extension', version: '0.0.1', title: 'How an extension goes up - illustrative drawing',
  heading: 'How an extension goes up',
  lede: 'A single-storey rear extension is built from the ground up in six steps. The drawing is cut open like a section so you can see inside.',
  drawingTitle: 'REAR EXTENSION · CORNER SECTION', drg: 'MT-03 REV A', sketchNote: 'DRAWING THE EXTENSION…',
  cycle: CYCLE,
  phases: [
    ['DIG', 0, 'A digger cuts a trench down to firm ground, usually about 1 m deep, and the bottom is levelled.'],
    ['FOUNDATION', 3.0, 'Wet concrete fills the bottom of the trench to a set depth. This strip spreads the wall weight.'],
    ['UP TO DPC', 6.0, 'Blockwork rises from the strip to just above ground, then a damp-proof course goes on top.'],
    ['FLOOR', 9.2, 'Hardcore, damp-proof membrane, concrete, insulation and screed build up the ground floor.'],
    ['WALLS', 12.4, 'Inner block leaf, insulation and outer leaf rise together, with a lintel over the opening.'],
    ['ROOF', 15.8, 'Joists span the walls, a deck goes on top, then a waterproof membrane and a roof light.'],
  ],
  poseAt,
  sliders: [{label: 'Build stage', min: 0, max: 6, step: 0.02, fmt: (v) => (v < 0.02 ? 'Empty' : NAMES[Math.min(5, Math.ceil(v - 0.001) - 1)])}],
  readoutTitle: 'THIS EXTENSION · LIVE', meterTitle: 'PROGRESS', meterRows: ['Trench', 'Foundation', 'Floor', 'Shell'],
  buttons: ['trench', 'foundation', 'blocks', 'dpc', 'slab', 'walls', 'lintel', 'roof'],
  info: {
    trench: ['Trench', 'Dug to firm ground, below frost depth and clear of roots. The depth is checked before any concrete goes in.', 'typical about 1 m deep · set by the ground'],
    foundation: ['Strip foundation', 'Concrete poured into the trench spreads the load of the walls over the ground so the building does not settle unevenly.', 'typical 600 mm wide · 250 mm thick'],
    blocks: ['Blockwork', 'Solid concrete blocks go up from the foundation in courses, each bedded in mortar, to just above ground level.', 'typical 300 mm wide · 4 courses here'],
    dpc: ['Damp-proof course', 'A plastic strip bedded in the wall just above ground level stops damp climbing the masonry. The floor membrane laps up to it.', 'typical at least 150 mm above ground'],
    slab: ['Floor slab', 'Compacted hardcore, a damp-proof membrane, concrete, then insulation and a screed on top.', 'typical total about 450 mm'],
    walls: ['Cavity wall', 'An inner block leaf carries the roof. Insulation fills the gap, and the outer leaf (brick or block) is the weather skin.', 'typical 100 + 100 + 100 mm = 300 mm thick'],
    lintel: ['Lintel', 'A beam over a door or window opening carries the masonry above it. It rests on the wall at each end.', 'typical bearing 150 mm each end'],
    roof: ['Flat roof', 'Timber joists span the walls, usually 400 mm apart. A deck, waterproof membrane and roof light finish it, with a slight fall for rain.', 'typical 150-200 mm joists · fall about 1:80'],
  },
  focus: {slab: ['slab'], dpc: ['dpc'], trench: ['trench']},
  background: ['ground'],
  views: {
    three: {target: [2.0, 0.85, -1.5], az: 38, el: 22, dist: 11.8},
    section: {target: [2.0, 0.45, -1.5], az: 84, el: 6, dist: 12.2},
    close: {target: null, follow: () => window.SIM.lesson.edge(), az: 34, el: 18, dist: 4.6},
    exploded: {target: [2.0, 2.6, -1.5], az: 40, el: 16, dist: 21},
  },
  viewButtons: [['three', '3/4'], ['section', 'Section'], ['close', 'Close-up']],
  tour: [
    {d: 9, view: 'three', focus: null}, {d: 7, view: 'close', focus: null}, {d: 8, view: 'section', focus: 'foundation'},
    {d: 7, view: 'three', focus: 'slab'}, {d: 8, view: 'section', focus: 'walls'}, {d: 9, view: 'exploded', focus: null, explode: 1},
    {d: 7, view: 'three', focus: 'roof'},
  ],
  draw: [['ground', 0, 1.0], ['trench', 0.8, 1.3], ['foundation', 1.2, 1.7], ['blocks', 1.6, 2.2], ['dpc', 2.1, 2.4], ['slab', 2.3, 3.0], ['walls', 2.9, 4.1], ['lintel', 4.0, 4.3], ['roof', 4.2, 5.4]],
  cycleNote: `cycle ${CYCLE} s · weeks shown in seconds`,

  build({THREE, scene, part, fill, addLines, box, COLORS: C}) {
    const world = new THREE.Group(); scene.add(world);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const bx = (x0, x1, y0, y1, z0, z1) => box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const hatchUV = (g, dx, dy, dz) => {
      const uv = g.attributes.uv, n = g.attributes.normal;
      for (let i = 0; i < uv.count; i++) {
        const px = Math.abs(n.getX(i)) > 0.5, pz = Math.abs(n.getZ(i)) > 0.5;
        uv.setXY(i, uv.getX(i) * (px ? dz : dx) / 1.3, uv.getY(i) * (px || pz ? dy : dz) / 1.3);
      }
      return g;
    };
    const SOIL = ['hatch', 'hatch', '#1E3A52', 'hatch', 'hatch', 'hatch'], DUG = ['hatch', 'hatch', '#4A6E8F', 'hatch', 'hatch', 'hatch'];
    const soilBox = (x0, x1, y0, y1, z0, z1) => hatchUV(bx(x0, x1, y0, y1, z0, z1), x1 - x0, y1 - y0, z1 - z0);
    // an anchored group: its origin is at (0, y0, 0), geometry is built from y = 0 up, scale.y grows / shrinks it from the base
    const anch = (y0) => { const g = new THREE.Group(); g.position.y = y0; g.userData.y0 = y0; world.add(g); return g; };
    const up = (x0, x1, h, z0, z1) => bx(x0, x1, 0, h, z0, z1);
    const lineZ = (g, p, xf, z0, z1, ys, o = 0.002) => addLines(g, p, new Float32Array(ys.flatMap((y) => [xf + o, y, z0, xf + o, y, z1])));
    const lineX = (g, p, zf, x0, x1, ys, o = 0.002) => addLines(g, p, new Float32Array(ys.flatMap((y) => [x0, y, zf + o, x1, y, zf + o])));

    // ---- ground (context): earth around the trench lines, cut faces hatched
    {
      const p = part('ground', C.INK2);
      for (const a of [[-3, -0.15, -1.6, 0, -5, 0], [-0.15, 4.15, -1.6, 0, -5, -3.35], [0.45, 4.15, -1.6, -0.30, -2.75, 0],
        [-0.15, 0.45, -1.6, TB, -2.75, 0], [-0.15, 4.15, -1.6, TB, -3.35, -2.75]]) world.add(fill(soilBox(...a), SOIL, p));
    }
    // ---- trench: the soil that is dug out (sinks away) and the backfill that comes back around the blocks
    const soilG = anch(TB), backs = [];
    {
      const p = part('trench', C.INK2);
      soilG.add(fill(hatchUV(up(-0.15, 0.45, 1.0, -2.75, 0), 0.6, 1.0, 2.75), DUG, p));
      soilG.add(fill(hatchUV(up(-0.15, 4.15, 1.0, -3.35, -2.75), 4.3, 1.0, 0.6), DUG, p));
      for (const [x0, x1, h, z0, z1] of [[-0.15, 0, 0.75, -3.2, 0], [0.3, 0.45, 0.45, -2.75, 0], [-0.15, 4.15, 0.75, -3.35, -3.2], [0.3, 4.15, 0.45, -2.9, -2.75]]) {
        const g = anch(TB + STRIP_T); g.add(fill(hatchUV(up(x0, x1, h, z0, z1), x1 - x0, h, z1 - z0), SOIL, p)); backs.push(g);
      }
    }
    // ---- strip foundation
    const stripG = anch(TB);
    { const p = part('foundation'); stripG.add(fill(up(-0.15, 0.45, STRIP_T, -2.75, 0), C.CONCRETE, p)); stripG.add(fill(up(-0.15, 4.15, STRIP_T, -3.35, -2.75), C.CONCRETE, p)); }
    // ---- blockwork to dpc
    const blockG = anch(TB + STRIP_T);
    {
      const p = part('blocks'), h = BLK_TOP - (TB + STRIP_T), ys = [0.225, 0.45, 0.675];
      blockG.add(fill(up(0, 0.3, h, -2.9, 0), '#A9B3BD', p)); blockG.add(fill(up(0, XE, h, ZB, -2.9), '#A9B3BD', p));
      lineZ(blockG, p, 0.3, -2.9, 0, ys); lineX(blockG, p, 0, 0, 0.3, ys); lineX(blockG, p, -2.9, 0.3, XE, ys); lineZ(blockG, p, XE, ZB, -2.9, ys);
    }
    // ---- damp-proof course (on the blocks) + floor membrane lapped up to it
    const dpcG = new THREE.Group(), memG = new THREE.Group(); world.add(dpcG, memG);
    {
      const p = part('dpc', C.INK), col = '#2A3340';
      dpcG.add(fill(bx(0, 0.3, BLK_TOP, BLK_TOP + 0.004, -2.9, 0), col, p)); dpcG.add(fill(bx(0, XE, BLK_TOP, BLK_TOP + 0.004, ZB, -2.9), col, p));
      memG.add(fill(bx(0.3, XE, DPM[0], DPM[1], -2.9, 0), col, p));
      memG.add(fill(bx(0.296, 0.3, DPM[0], BLK_TOP, -2.9, 0), col, p)); memG.add(fill(bx(0.3, XE, DPM[0], BLK_TOP, -2.904, -2.9), col, p));
    }
    // ---- floor slab layers
    const slabL = [[HARD, '#6F7C88'], [CONC, C.CONCRETE], [INSUL, '#D9C27A'], [SCREED, '#C9D0D6']].map(([r, col]) => {
      const g = new THREE.Group(); g.add(fill(bx(0.3, XE, r[0], r[1], -2.9, 0), col, part('slab'))); world.add(g); return g;
    });
    // ---- cavity walls: three leaves, each rises from the dpc; tops drop in over the opening
    const LEAF = [
      {k: 'inner', col: '#9CA7B2', x: [0.2, 0.3], zl: [-2.9, 0], zb: [-3.0, -2.9], x0b: 0.2, rows: true},
      {k: 'ins', col: '#E3C45A', x: [0.1, 0.2], zl: [-3.0, 0], zb: [-3.1, -3.0], x0b: 0.1, rows: false},
      {k: 'outer', col: C.BRICK, x: [0, 0.1], zl: [-3.1, 0], zb: [-3.2, -3.1], x0b: 0, rows: true},
    ];
    const pw = part('walls'), leaves = [], tops = [];
    for (const L of LEAF) {
      const g = anch(WB), ys = Array.from({length: 10}, (_, i) => 0.225 * (i + 1));
      g.add(fill(up(L.x[0], L.x[1], WH, L.zl[0], L.zl[1]), L.col, pw));
      g.add(fill(up(L.x0b, XO[0], WH, L.zb[0], L.zb[1]), L.col, pw)); g.add(fill(up(XO[1], XE, WH, L.zb[0], L.zb[1]), L.col, pw));
      if (L.rows) { lineZ(g, pw, L.x[1], L.zl[0], L.zl[1], ys); lineX(g, pw, L.zl[1], L.x[0], L.x[1], ys); lineX(g, pw, L.zb[1], L.x0b === 0.2 ? 0.3 : L.x0b, XO[0], ys); lineX(g, pw, L.zb[1], XO[1], XE, ys); lineZ(g, pw, XE, L.zb[0], L.zb[1], ys); }
      leaves.push(g);
      const t = new THREE.Group(); t.add(fill(bx(XO[0], XO[1], LT[1], WALL_TOP, L.zb[0], L.zb[1]), L.col, pw)); world.add(t); tops.push(t);
    }
    // ---- lintel
    const lintelG = new THREE.Group(); world.add(lintelG);
    lintelG.add(fill(bx(XO[0], XO[1], LT[0], LT[1], ZB, -2.9), C.STEEL, part('lintel')));
    // ---- roof: wall plates + joists, deck, membrane, roof light
    const plateG = new THREE.Group(), deckG = new THREE.Group(), memrG = new THREE.Group(), lightG = new THREE.Group(); world.add(plateG, deckG, memrG, lightG);
    const joists = [];
    {
      const p = part('roof');
      plateG.add(fill(bx(0.2, 0.3, WALL_TOP, WALL_TOP + 0.05, -3.0, 0), C.TIMBER, p)); plateG.add(fill(bx(0.3, XE, WALL_TOP, WALL_TOP + 0.05, -3.0, -2.9), C.TIMBER, p));
      for (let k = 0; k < 10; k++) { const x = 0.25 + 0.4 * k, g = new THREE.Group(); g.add(fill(bx(x - 0.025, x + 0.025, WALL_TOP + 0.05, WALL_TOP + 0.2, -3.0, 0.2), C.TIMBER, p)); world.add(g); joists.push(g); }
      deckG.add(fill(bx(0, XE, 2.8, 2.83, ZB, -0.3), '#D9B982', p));
      memrG.add(fill(bx(0, XE, 2.83, 2.842, ZB, -0.9), '#2A3340', p));
      for (const r of [[1.4, 2.8, -2.4, -2.34], [1.4, 2.8, -1.26, -1.2], [1.4, 1.46, -2.34, -1.26], [2.74, 2.8, -2.34, -1.26]]) lightG.add(fill(bx(r[0], r[1], 2.842, 2.99, r[2], r[3]), C.TIMBER, p));
      lightG.add(fill(bx(1.4, 2.8, 2.99, 3.01, -2.4, -1.2), C.GLASS, p, {opacity: 0.6}));
    }

    let edgePt = V(0.15, -0.5, -1.0), introT0 = null;
    const Qs = new URLSearchParams(location.search), noRamp = Qs.has('still') || Qs.has('nointro');
    const show = (g, q) => { g.visible = q > 0.02; };
    return {
      edge: () => edgePt,
      update(pose, {e, t, introDone}) {
        let s = 6;
        if (introDone) { if (introT0 === null) introT0 = t; const k = noRamp ? 1 : ease((t - introT0) / 1.4); s = 6 * (1 - k) + pose[0] * k; }
        const a = [0, 1, 2, 3, 4, 5].map((i) => clamp(s - i, 0, 1));
        // dig: soil sinks; strip pours; blocks rise, dpc, backfill
        soilG.scale.y = Math.max(0.001, 1 - ease(a[0])); soilG.visible = soilG.scale.y > 0.01;
        show(stripG, a[1]); stripG.scale.y = Math.max(0.001, ease(a[1])); stripG.position.y = TB + e * DY.foundation;
        const qb = clamp(a[2] / 0.6, 0, 1), qd = clamp((a[2] - 0.6) / 0.2, 0, 1), qf = clamp((a[2] - 0.8) / 0.2, 0, 1);
        show(blockG, qb); blockG.scale.y = Math.max(0.001, qb); blockG.position.y = TB + STRIP_T + e * DY.blocks;
        show(dpcG, qd); dpcG.position.y = (1 - ease(qd)) * 0.6 + e * DY.dpc;
        backs.forEach((g) => { show(g, qf); g.scale.y = Math.max(0.001, ease(qf)); });
        // floor
        const fq = [clamp(a[3] / 0.25, 0, 1), clamp((a[3] - 0.2) / 0.2, 0, 1), clamp((a[3] - 0.4) / 0.2, 0, 1), clamp((a[3] - 0.6) / 0.2, 0, 1), clamp((a[3] - 0.8) / 0.2, 0, 1)];
        show(memG, fq[1]); memG.position.y = (1 - ease(fq[1])) * 0.6 + e * DY.dpc;
        [fq[0], fq[2], fq[3], fq[4]].forEach((q, i) => { show(slabL[i], q); slabL[i].position.y = (1 - ease(q)) * 0.7 + e * DY.slab; });
        // walls: inner leaf first, then wool, then outer
        leaves.forEach((g, i) => { const q = clamp((a[4] - i * 0.15) / 0.5, 0, 1); show(g, q); g.scale.y = Math.max(0.001, q);
          g.position.y = WB + e * DY.walls; g.position.x = -e * 0.5 * (2 - i) / 2 * (i === 2 ? 1 : i === 1 ? 0.5 : 0); g.position.z = 0; });
        // leaves spread sideways in the exploded view: outer -x/-z, wool half as far
        leaves.forEach((g, i) => { const d = e * (i === 2 ? 0.7 : i === 1 ? 0.35 : 0); g.position.x = -d; tops[i].position.x = -d; });
        const ql = clamp((a[4] - 0.55) / 0.25, 0, 1), qt = clamp((a[4] - 0.78) / 0.22, 0, 1);
        show(lintelG, ql); lintelG.position.y = (1 - ease(ql)) * 1.2 + e * DY.lintel; lintelG.position.z = e * 1.4;
        tops.forEach((g, i) => { show(g, qt); g.position.y = (1 - ease(qt)) * 1.0 + e * DY.walls; });
        // roof
        show(plateG, clamp(a[5] / 0.2, 0, 1)); plateG.position.y = (1 - ease(clamp(a[5] / 0.2, 0, 1))) * 1.0 + e * DY.roof;
        joists.forEach((g, k) => { const q = clamp((a[5] - 0.05 - k * 0.025) / 0.2, 0, 1); show(g, q); g.position.y = (1 - ease(q)) * 1.0 + e * DY.roof; });
        const qdk = clamp((a[5] - 0.35) / 0.3, 0, 1), qm = clamp((a[5] - 0.6) / 0.25, 0, 1), ql2 = clamp((a[5] - 0.8) / 0.2, 0, 1);
        show(deckG, qdk); deckG.position.y = (1 - ease(qdk)) * 1.0 + e * DY.deck;
        show(memrG, qm); memrG.position.y = (1 - ease(qm)) * 1.0 + e * DY.membrane;
        show(lightG, ql2); lightG.position.y = (1 - ease(ql2)) * 1.0 + e * DY.light;

        // numbers
        const depth = ease(a[0]) * 1.0;
        const nLay = Math.round(fq.reduce((x, y) => x + y, 0) * 10) / 10;
        const nLayers = fq.filter((q) => q > 0.5).length;
        const wallH = WH * clamp(a[4] / 0.65, 0, 1);
        const stageNow = clamp(Math.ceil(s - 0.001), 1, 6);
        const done = (v, hot) => (hot ? 'WORKING' : v >= 0.999 ? 'DONE' : 'NOT YET');
        const hot = (i) => a[i] > 0.001 && a[i] < 0.98;
        const meters = [
          {pct: 100 * depth, state: a[0] <= 0.001 ? 'NOT YET' : hot(0) ? 'DIGGING' : 'DONE', hot: hot(0), text: `${depth.toFixed(2)} m deep`, right: 'about 1 m typical'},
          {pct: 50 * a[1] + 50 * clamp(a[2], 0, 1), state: hot(1) ? 'POURING' : hot(2) ? 'BUILDING' : a[2] >= 0.999 ? 'DONE' : a[1] >= 0.999 ? 'CURING' : 'NOT YET', hot: hot(1) || hot(2), text: `strip + ${Math.round(4 * qb)} of 4 courses`, right: '600 × 250 mm strip'},
          {pct: 100 * a[3], state: done(a[3], hot(3)), hot: hot(3), text: `${nLayers} of 5 layers`, right: 'insulation 100 mm'},
          {pct: 50 * a[4] + 50 * a[5], state: hot(4) ? 'WALLING' : hot(5) ? 'ROOFING' : a[5] >= 0.999 ? 'DONE' : a[4] >= 0.999 ? 'WALLS UP' : 'NOT YET', hot: hot(4) || hot(5), text: `walls ${wallH.toFixed(1)} m high`, right: 'joists 400 mm apart'},
        ];
        const ai = [5, 4, 3, 2, 1, 0].find((i) => hot(i));
        let active = [];
        if (ai !== undefined) {
          const lab = [['trench', 'Trench · soil dug out'], ['foundation', 'Strip foundation · concrete poured'], [qd > 0.05 ? 'dpc' : 'blocks', qd > 0.05 ? 'Damp-proof course · laid on the blocks' : 'Blockwork · laid course by course'],
            [fq[1] > 0.02 && fq[2] < 0.02 ? 'dpc' : 'slab', fq[1] > 0.02 && fq[2] < 0.02 ? 'Membrane · lapped to the DPC' : 'Floor slab · layer by layer'], [ql > 0.05 && ql < 0.98 ? 'lintel' : 'walls', ql > 0.05 && ql < 0.98 ? 'Lintel · over the opening' : 'Cavity wall · three leaves rising'], ['roof', 'Flat roof · joists, deck, membrane']][ai];
          active = [{part: lab[0], label: lab[1], anchor: 'work'}];
        }
        // close-up follows the work
        const ci = clamp(Math.ceil(s - 0.001) - 1, 0, 5);
        edgePt = [V(0.15, -0.5 - 0.3 * (1 - a[0]), -0.6), V(0.15, TB + 0.25 * a[1], -0.6), V(0.15, TB + STRIP_T + 0.9 * qb, -0.6), V(2.0, -0.05, -0.2), V(0.15, WB + WH * clamp(a[4] / 0.65, 0, 1), -0.6), V(2.0, 2.85, -1.2)][ci].clone();
        edgePt.y += e * [0, DY.foundation, DY.blocks, DY.slab, DY.walls, DY.roof][ci];
        return {
          readouts: [[depth.toFixed(1), 'depth, m'], [a[4] > 0.4 ? '100' : '-', 'cavity, mm'], [`${stageNow} of 6`, 'stage']],
          meters, active,
          anchors: {
            work: () => edgePt,
            trench: () => V(0.15, -0.45, -0.3), foundation: () => V(0.15, TB + 0.12 + e * DY.foundation, 0.0), blocks: () => V(0.15, -0.2 + e * DY.blocks, 0.0), dpc: () => V(0.15, BLK_TOP + e * DY.dpc, 0.0),
            slab: () => V(2.0, 0.0 + e * DY.slab, 0.0), walls: () => V(0.15, 1.5 + e * DY.walls, 0.0), lintel: () => V(2.1, 2.2 + e * DY.lintel, -2.9 + e * 1.4), roof: () => V(2.0, 2.9 + e * DY.roof, -1.5),
          },
        };
      },
    };
  },
});
