// R.G.FORGE | discord channel 1554904443055509504
// Lesson: how a smooth wall is built up (0.0.1 on the MT lesson engine). Seven layers, one stage number drives them all.
// Layers are drawn thicker than life (skim 2.5 mm shown as 16 mm, paint 0.2 mm as 6 mm); the readouts use the real numbers.
import {runLesson, keyed, D, clamp, lerp, ease} from '../../kit-mt/lesson.js';

const W = 2.4, H = 2.4, ST = 0.038, DEEP = 0.089, PL = 0.038;      // wall width/height, stud width, stud depth, plate thickness (m)
const XS = [ST / 2, 0.6, 1.2, 1.8, W - ST / 2];                       // stud centres, 600 mm apart
const BOARD_X = 1.8, BOARD_T = 0.0125, ZB = DEEP + BOARD_T;           // board ends on a stud centre; front face of the board
const SK = [[1.5, 0.016], [1.2, 0.016], [0.9, 0.006]];                // skim1, skim2, paint: [width, drawn thickness]
const ZF = [ZB + SK[0][1], ZB + SK[0][1] + SK[1][1], ZB + SK[0][1] + SK[1][1] + SK[2][1]];   // front faces of skim1, skim2, paint
const DZ = [0, 0.35, 0.75, 0.97, 1.17, 1.52, 1.87, 2.22];             // exploded: z shift per layer (frame, wool, board, screws, tape, skim1, skim2, paint)
const SX = [ST / 2, 0.6, 1.2, 1.785], SY = [0.15, 0.45, 0.75, 1.05, 1.35, 1.65, 1.95, 2.25];   // screw grid, 300 mm apart
const NSCREW = SX.length * SY.length;
const REAL = {board: 12.5, coat: 2.5, paint: 0.2, frame: 89};         // real thicknesses in mm
const CYCLE = 16;
const NAMES = ['Frame', 'Wool', 'Board', 'Tape', 'Skim 1', 'Skim 2', 'Paint'];
const poseAt = keyed([
  [0, 0, 0], [1.4, 1, 0], [2.0, 1, 0], [3.4, 2, 0], [4.0, 2, 0], [5.8, 3, 0], [6.4, 3, 0], [7.4, 4, 0], [8.0, 4, 0], [9.5, 5, 0],
  [10.2, 5, 0.9], [10.25, 5, 0], [11.7, 6, 0], [12.4, 6, 0.9], [12.45, 6, 0], [14.4, 7, 0], [15.2, 7, 1], [16, 0, 0],
], CYCLE);   // [time, stage 0..7, dry 0..1 of the newest wet layer]
const mmTxt = (v) => `${v.toFixed(1)} mm`;

runLesson({
  id: 'wall', version: '0.0.2', title: 'How a smooth wall is built up - illustrative drawing',
  heading: 'How a smooth wall is built up',
  lede: 'A smooth painted wall is seven layers laid in a fixed order. Layers are drawn thicker than life so you can see each one.',
  drawingTitle: 'INTERNAL WALL · LAYER BUILD-UP', drg: 'MT-07 REV A', sketchNote: 'DRAWING THE WALL…',
  cycle: CYCLE,
  embedDist: 1.08, // website frame: step the camera back so the whole drawing fits
  phases: [
    ['FRAME', 0, 'Studs, usually 400 to 600 mm apart, stand between a sole plate and a head plate.'],
    ['INSULATE', 2.0, 'Mineral wool is pushed tightly between the studs. It holds in warmth and cuts sound.'],
    ['BOARD', 4.0, '12.5 mm plasterboard sheets are screwed to the studs, about every 300 mm.'],
    ['TAPE', 6.4, 'Joint tape is pressed over the gap between sheets so the joint cannot crack through.'],
    ['SKIM 1', 8.0, 'First skim coat: about 2 to 3 mm of plaster trowelled flat over the board and the tape.'],
    ['SKIM 2', 10.2, 'The second coat goes on as the first stiffens, then is polished to a smooth, hard face.'],
    ['PAINT', 12.4, 'A thin mist coat seals the new plaster, then two full coats give the finish.'],
  ],
  poseAt,
  sliders: [{label: 'Build stage', min: 0, max: 7, step: 0.02, fmt: (v) => (v < 0.02 ? 'Empty' : NAMES[Math.min(6, Math.ceil(v - 0.001) - 1)])}],
  readoutTitle: 'THIS WALL · LIVE', meterTitle: 'WORK ON SITE', meterRows: ['Fixings', 'Plaster', 'Drying'],
  buttons: ['frame', 'insulation', 'board', 'screws', 'tape', 'skim1', 'skim2', 'paint', 'tools'],
  info: {
    frame: ['Timber frame', 'Studs stand between a sole plate on the floor and a head plate under the ceiling. Closer spacing makes a stiffer wall.', '89 × 38 mm studs · 400-600 mm centres (600 shown)'],
    insulation: ['Mineral wool', 'Slabs squeezed between the studs trap air, so the wall loses less heat and passes less sound.', 'about 90 mm thick · a snug fit, no gaps'],
    board: ['Plasterboard', 'Paper-faced gypsum sheets give a flat, fire-resistant face. Joints between sheets must land on a stud or a noggin.', '12.5 mm thick · sheets 1,200 mm wide'],
    screws: ['Screws', 'Drywall screws pull the board tight to the studs and sink just below the paper face, ready to be covered.', 'about 32 mm long · every 300 mm along each stud'],
    tape: ['Joint tape', 'Paper or mesh tape bridges the gap between two sheets, so small movements do not crack the plaster along the joint.', 'about 50 mm wide · bedded in jointing compound'],
    skim1: ['Skim coat 1', 'The first coat is laid on thin and flat. It fills the screw heads and covers the tape and the board paper.', 'typical 2-3 mm · stiffens in about 20-30 min'],
    skim2: ['Skim coat 2', 'The second coat goes on as the first stiffens. It is trowelled several times to close the surface and polish it.', 'typical 2-3 mm · fully dry in a few days'],
    paint: ['Paint', 'New plaster is thirsty. A thinned mist coat soaks in and seals it; two full coats on top give colour and a wipeable face.', 'mist coat + 2 coats · 4-6 h between coats'],
    tools: ['Trowel and roller', 'A steel trowel presses and polishes the plaster. A roller spreads paint evenly. Each works across the wall in strokes.', 'blade about 300 mm · roller 230 mm'],
  },
  focus: {board: ['board', 'screws'], tools: ['tools']},
  background: ['floor'],
  views: {
    three: {target: [1.2, 1.15, 0.1], az: 36, el: 13, dist: 6.9},
    side: {target: [1.4, 1.15, 0.1], az: 64, el: 9, dist: 6.6},
    close: {target: null, follow: () => window.SIM.lesson.edge(), az: 24, el: 8, dist: 3.8},
    exploded: {target: [1.3, 1.1, 1.1], az: 54, el: 15, dist: 9.6},
  },
  viewButtons: [['three', '3/4'], ['side', 'Side'], ['close', 'Close-up']],
  tour: [
    {d: 8, view: 'three', focus: null}, {d: 7, view: 'three', focus: 'frame'}, {d: 7, view: 'three', focus: 'insulation'},
    {d: 8, view: 'side', focus: 'board'}, {d: 8, view: 'close', focus: null}, {d: 8, view: 'exploded', focus: null, explode: 1},
    {d: 7, view: 'three', focus: 'paint'},
  ],
  draw: [['floor', 0, 0.8], ['frame', 0.6, 1.6], ['insulation', 1.5, 2.3], ['board', 2.2, 3.0], ['screws', 2.9, 3.5], ['tape', 3.4, 3.7], ['skim1', 3.6, 4.2], ['skim2', 4.1, 4.7], ['paint', 4.6, 5.2], ['tools', 5.1, 5.15]],
  cycleNote: `cycle ${CYCLE} s · days of drying are skipped`,

  build({THREE, scene, part, fill, addLines, box, pinGeo, roundLines, hatch, COLORS: C}) {
    const world = new THREE.Group(); scene.add(world);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);

    // ---- floor slab (context)
    {
      const p = part('floor', C.INK2);
      const g = box(3.8, 0.16, 1.1, 1.2, -0.08, 0.3);
      const uv = g.attributes.uv, n = g.attributes.normal;
      for (let i = 0; i < uv.count; i++) {
        const nx = Math.abs(n.getX(i)) > 0.5, nz = Math.abs(n.getZ(i)) > 0.5;
        uv.setXY(i, uv.getX(i) * (nz ? 3.8 : 1.1) / 0.5, uv.getY(i) * (nx || nz ? 0.16 : 1.1) / 0.5);
      }
      world.add(fill(g, ['hatch', 'hatch', '#2C4560', 'hatch', 'hatch', 'hatch'], p));
    }
    // ---- frame
    const frameG = new THREE.Group(); world.add(frameG);
    {
      const p = part('frame');
      frameG.add(fill(box(W, PL, DEEP, W / 2, PL / 2, DEEP / 2), C.TIMBER, p));
      frameG.add(fill(box(W, PL, DEEP, W / 2, H - PL / 2, DEEP / 2), C.TIMBER, p));
      for (const x of XS) frameG.add(fill(box(ST, H - 2 * PL, DEEP, x, H / 2, DEEP / 2), C.TIMBER, p));
    }
    // ---- wool: one slab per bay
    const bays = [];
    {
      const p = part('insulation');
      for (let j = 0; j < 4; j++) {
        const x0 = XS[j] + ST / 2, x1 = XS[j + 1] - ST / 2, g = new THREE.Group();
        g.add(fill(box(x1 - x0, H - 2 * PL, DEEP - 0.004, (x0 + x1) / 2, H / 2, DEEP / 2), '#E3C45A', p));
        const l = [];
        for (let y = 0.2; y < H - 0.2; y += 0.24) for (const dx of [0.08, 0.3]) if (x0 + dx + 0.14 < x1) l.push(x0 + dx, y, DEEP - 0.001, x0 + dx + 0.14, y + 0.07, DEEP - 0.001);
        addLines(g, p, new Float32Array(l));
        world.add(g); bays.push(g);
      }
    }
    // ---- board: two sheets, one above the other
    const sheets = [];
    {
      const p = part('board');
      for (const [y0, y1] of [[0, 1.2], [1.2, 2.4]]) { const g = new THREE.Group(); g.add(fill(box(BOARD_X, y1 - y0, BOARD_T, BOARD_X / 2, (y0 + y1) / 2, DEEP + BOARD_T / 2), '#BDB7AA', p)); world.add(g); sheets.push(g); }
    }
    // ---- screws
    const screws = [];
    {
      const p = part('screws');
      for (const x of SX) for (const y of SY) { const m = fill(pinGeo(0.011, 0.005, 8).translate(x, y, ZB + 0.0025), C.CHROME, p, {ink: false}); world.add(m); screws.push(m); }
    }
    // ---- tape (left anchored so scale.x = progress)
    const tapeG = new THREE.Group(); world.add(tapeG);
    tapeG.add(fill(box(BOARD_X, 0.05, 0.004, BOARD_X / 2, 1.2, ZB + 0.002), C.PAPER, part('tape')));
    // ---- skims + paint
    const coats = ['skim1', 'skim2', 'paint'].map((k, i) => {
      const g = new THREE.Group(); world.add(g);
      const col = [C.PLASTER, '#F4EFE3', C.ORANGE][i], z0 = i ? ZF[i - 1] : ZB;
      g.add(fill(box(SK[i][0], H, SK[i][1], SK[i][0] / 2, H / 2, z0 + SK[i][1] / 2), col, part(k)));
      return g;
    });
    // ---- tools: trowel + roller
    const tools = new THREE.Group(); tools.scale.setScalar(1.35); const trowel = new THREE.Group(), roller = new THREE.Group(); world.add(tools); tools.add(trowel, roller);
    {
      const p = part('tools');
      trowel.add(fill(box(0.34, 0.13, 0.005, 0, 0, 0), C.CHROME, p));
      trowel.add(fill(box(0.03, 0.03, 0.12, 0, 0, 0.07), C.NAVY3, p));
      trowel.add(fill(box(0.02, 0.02, 0.05, 0, 0, 0.02), C.STEEL, p));
      const barrel = fill(new THREE.CylinderGeometry(0.04, 0.04, 0.23, 16, 1).translate(0, 0.115, 0), C.PAPER, p, {ink: false});
      addLines(barrel, p, roundLines(0.04, 0.23)); barrel.rotation.z = Math.PI / 2; barrel.position.x = -0.115;
      roller.add(barrel);
      roller.add(fill(box(0.012, 0.012, 0.12, 0, 0, 0.07), C.STEEL, p, {thresh: 40}));
      roller.add(fill(box(0.03, 0.03, 0.16, 0, 0.01, 0.2), C.NAVY3, p));
    }

    let edgePt = V(1.2, 1.15, 0.1), introT0 = null, toolPos = V(0.9, 1.2, 0.3);
    const quick = new URLSearchParams(location.search);
    const noRamp = quick.has('still') || quick.has('nointro');
    const layerPt = (i, a, e) => [V(1.2, 1.2, 0.05), V(2.1, 1.2, 0.05 + e * DZ[1]), V(0.9, 1.2, ZB + e * DZ[2]), V(a * BOARD_X, 1.2, ZB + e * DZ[4]),
      V(SK[0][0] * a, 1.2, ZF[0] + e * DZ[5]), V(SK[1][0] * a, 1.2, ZF[1] + e * DZ[6]), V(SK[2][0] * a, 1.2, ZF[2] + e * DZ[7])][i];

    return {
      edge: () => edgePt,
      update(pose, {e, t, introDone, manual}) {
        let s = 7;
        if (introDone) {
          if (introT0 === null) introT0 = t;
          const k = noRamp ? 1 : ease((t - introT0) / 1.4);
          s = 7 * (1 - k) + pose[0] * k;
        }
        const A = (i) => clamp(s - i, 0, 1);
        const a = [0, 1, 2, 3, 4, 5, 6].map(A);
        // frame
        frameG.visible = a[0] > 0.02; frameG.position.y = (1 - ease(a[0])) * 1.4;
        // wool
        bays.forEach((g, j) => { const q = clamp((a[1] - j * 0.18) / 0.46, 0, 1); g.visible = q > 0.02; g.position.z = (1 - ease(q)) * 0.8 + e * DZ[1]; });
        // board
        sheets.forEach((g, k) => { const q = clamp((a[2] - k * 0.25) / 0.35, 0, 1); g.visible = q > 0.02; g.position.z = (1 - ease(q)) * 0.9 + e * DZ[2]; g.position.y = (1 - ease(q)) * 0.2; });
        const sa = clamp((a[2] - 0.6) / 0.4, 0, 1);
        let nScrew = 0;
        screws.forEach((m, j) => { const q = clamp((sa - (j / NSCREW) * 0.7) / 0.3, 0, 1); m.visible = q > 0.02; m.position.z = (1 - ease(q)) * 0.07 + e * DZ[3]; if (q > 0.5) nScrew++; });
        // tape
        tapeG.visible = a[3] > 0.02; tapeG.scale.x = Math.max(0.001, a[3]); tapeG.position.z = e * DZ[4];
        // skims and paint
        coats.forEach((g, i) => { g.visible = a[4 + i] > 0.02; g.scale.x = Math.max(0.001, a[4 + i]); g.position.z = e * DZ[5 + i]; });
        // tools
        const ia = [4, 5, 6].find((i) => a[i] > 0.02 && a[i] < 0.98);
        tools.visible = ia !== undefined; trowel.visible = ia === 4 || ia === 5; roller.visible = ia === 6;
        if (ia !== undefined) {
          const q = a[ia], i = ia - 4, y = 1.2 + 0.95 * Math.sin(q * Math.PI * (ia === 6 ? 6 : 7));
          const stroke = Math.cos(q * Math.PI * (ia === 6 ? 6 : 7));
          if (ia === 6) { tools.position.set(SK[2][0] * q - 0.04, y, ZF[2] + 0.04 + e * DZ[7]); tools.rotation.set(0, 0, 0); }
          else { tools.position.set(SK[i][0] * q - 0.15, y, ZF[i] + 0.012 + e * DZ[5 + i]); tools.rotation.set(-0.2 * stroke, 0, 0.12 * stroke); }
          toolPos.copy(tools.position);
        }
        // numbers
        const mm = REAL.frame * a[0] + REAL.board * a[2] + REAL.coat * (a[4] + a[5]) + REAL.paint * a[6];
        const nLayers = a.filter((v) => v > 0.5).length;
        const plaster = REAL.coat * (a[4] + a[5]);
        const dryTxt = ['-', '-', '-', '-', '30 min', '3-7 days', '4-6 h'][clamp(Math.round(s - 0.001 + 0.5) - 1, 0, 6)];
        const wetIdx = s > 4.02 ? Math.min(6, Math.ceil(s - 0.001) - 1) : -1;
        const dry = manual ? clamp((s % 1 || 1) * 1.0, 0, 1) : clamp(pose[1], 0, 1);
        const dState = wetIdx < 0 ? 'NOTHING WET' : dry < 0.15 ? 'WET' : dry < 0.85 ? 'GOING OFF' : 'DRY';
        const tIdx = clamp(Math.ceil(s - 0.001) - 1, 0, 6);
        edgePt = tools.visible ? toolPos.clone() : layerPt(tIdx, a[tIdx], e);
        const nsk = Math.round((a[4] + a[5]) * 10) / 10;
        const meters = [
          {pct: (100 * nScrew) / NSCREW, state: nScrew === 0 ? 'NONE YET' : nScrew < NSCREW ? 'FIXING' : 'DONE', hot: nScrew > 0 && nScrew < NSCREW, text: `${nScrew} of ${NSCREW} screws`, right: '300 mm apart'},
          {pct: (100 * plaster) / (2 * REAL.coat), state: nsk === 0 ? 'NONE YET' : nsk < 1 ? 'COAT 1' : nsk < 2 ? 'COAT 2' : 'DONE', hot: (a[4] > 0.02 && a[4] < 0.98) || (a[5] > 0.02 && a[5] < 0.98), text: `${mmTxt(plaster)} of plaster`, right: '2-3 mm a coat'},
          {pct: wetIdx < 0 ? 0 : 100 * dry, state: dState, hot: dState === 'WET', text: wetIdx < 0 ? 'no wet layer yet' : `${NAMES[wetIdx]} · dry time ${dryTxt}`, right: 'shown faster'},
        ];
        let active = [];
        const ai = [6, 5, 4, 3, 2, 1, 0].find((i) => a[i] > 0.03 && a[i] < 0.97);
        if (ai !== undefined) {
          const nm = [['frame', 'Timber frame · going up'], ['insulation', 'Mineral wool · filling the bays'], [a[2] > 0.62 ? 'screws' : 'board', a[2] > 0.62 ? 'Screws · fixing board to studs' : 'Plasterboard · lifted on to the studs'],
            ['tape', 'Joint tape · bridging the joint'], ['skim1', 'Skim coat 1 · trowelled on'], ['skim2', 'Skim coat 2 · closing the surface'], ['paint', 'Paint · rolled on']][ai];
          active = [{part: nm[0], label: nm[1]}];
        }
        const zz = (i) => e * DZ[i];
        return {
          readouts: [[`${Math.round(mm)}`, 'mm thick'], [`${nLayers}`, 'layers'], [dryTxt, 'dry time']],
          meters, active,
          anchors: {
            frame: () => V(1.2, 2.2, 0.05), insulation: () => V(2.1, 0.9, 0.05 + zz(1)), board: () => V(0.9, 1.7, ZB + zz(2)), screws: () => V(0.6, 0.75, ZB + 0.01 + zz(3)),
            tape: () => V(1.65, 1.2, ZB + 0.004 + zz(4)), skim1: () => V(1.35, 0.6, ZF[0] + zz(5)), skim2: () => V(1.05, 1.8, ZF[1] + zz(6)), paint: () => V(0.45, 1.4, ZF[2] + zz(7)),
            tools: () => (tools.visible ? toolPos : V(0.9, 1.2, ZF[0] + 0.3)),
          },
        };
      },
    };
  },
});
