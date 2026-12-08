// R.G.FORGE | discord channel 1554904443055509504
// Lesson: how a loft becomes a room (0.0.1 on the MT lesson engine). Build sequence, pose = [stage 0..5]:
// 0 existing loft, 1 steels, 2 new joists, 3 dormer, 4 floor (+ stair), 5 load path. Part k "arrives" by easing in over stage k-1..k.
// Layout (metres): ridge along x between gable wall (x=-3) and party wall (x=+3); rear slope and dormer face the viewer (+z).
// Floor level y = 0 (top of the old ceiling joists). Steels at z = -1.0 and z = 2.5, under the old joists.
import {runLesson, keyed, clamp, lerp, ease} from '../../kit-mt/lesson.js';

const X_IN = 2.89, WALL_T = 0.22, EAVE = 3.4, RIDGE = 2.95, PLATE = 0.075;
const SLOPE = (RIDGE - PLATE) / EAVE;            // rise per metre of run
const roofY = (z) => RIDGE - SLOPE * Math.abs(z);
const STEEL_Z = [-1.0, 2.5], STEEL_X = 2.95;
const D_ST = 0.203, B_ST = 0.133, TW = 0.0057, TF = 0.0078;
const OLD_X = Array.from({length: 14}, (_, k) => -2.6 + 0.4 * k);
const NEW_X = Array.from({length: 11}, (_, k) => -2.4 + 0.4 * k);
const OPEN = {x0: 1.75, x1: 2.85, z0: -0.95, z1: 1.6};
const FLOOR_T = 0.022, DORMER_Y = 2.3, DORMER_Z = 2.5;
const CYCLE = 16;
const poseAt = keyed([[0, 0], [2.0, 0], [4.0, 1], [5.0, 1], [7.0, 2], [8.0, 2], [10.0, 3], [10.5, 3], [12.0, 4], [12.5, 4], [13.2, 5], [16, 5]], CYCLE);
const STAGE_NAME = ['Existing loft', 'Steels', 'New joists', 'Dormer', 'Floor and stair', 'Loads'];
const arrive = (stage, k) => clamp(stage - (k - 1), 0, 1);
const CAP_OLD = 0.25, CAP_NEW = 2.0, NEED = 1.5;   // kN/m2, typical

runLesson({
  id: 'attic', version: '0.0.2', title: 'How a loft becomes a room - illustrative drawing',
  heading: 'How a loft becomes a room',
  lede: 'An old loft has joists that only hold a ceiling. Steel beams, deeper joists and a dormer turn it into a floor you can live on. Every number below comes from the same model that builds the parts.',
  drawingTitle: 'ATTIC CONVERSION · STRUCTURE', drg: 'ATT-01 REV A', sketchNote: 'DRAWING THE LOFT…',
  cycle: CYCLE,
  embedDist: 1.45, // website frame: step the camera back so the whole drawing fits
  phases: [
    ['EXISTING', 0, 'The old ceiling joists are thin. They hold a plasterboard ceiling, not a floor.'],
    ['STEELS', 2.0, 'Two steel beams span wall to wall on padstones. They take the new floor load.'],
    ['NEW JOISTS', 5.0, 'Deeper floor joists hang off the steels, in the gaps beside the old joists.'],
    ['DORMER', 8.0, 'A flat-roof dormer lifts the rear slope, so there is real head height.'],
    ['FLOOR', 10.5, 'Insulation goes between the joists, boards on top, and a stair opening is framed.'],
    ['LOADS', 12.5, 'Floor load runs into the joists, then the steels, then down the walls.'],
  ],
  poseAt,
  sliders: [{label: 'Stage', min: 0, max: 5, step: 0.01, fmt: (v) => ['Old', 'Steels', 'Joists', 'Dormer', 'Floor', 'Loads'][Math.min(5, Math.round(v))], index: 0}],
  readoutTitle: 'LOFT · LIVE', meterTitle: 'STRENGTH AND SPACE', meterRows: ['Floor strength', 'Head room', 'Progress'],
  buttons: ['walls', 'rafters', 'oldJoists', 'steels', 'newJoists', 'dormer', 'floor', 'stairs'],
  info: {
    walls: ['Gable and party wall', 'Everything ends up in the walls. The steels sit on solid padstones built into them.', 'padstone typically ≈ 215 × 100 mm bearing'],
    rafters: ['Roof rafters', 'The roof frame stays. The dormer cuts into the rear slope and new framing carries the loads around it.', 'typically 150 × 50 mm at 600 mm centres'],
    oldJoists: ['Old ceiling joists', 'They only carry a plasterboard ceiling. They cannot take a bed, a person or a bookcase.', 'typically 100 × 50 mm at 400 mm · ≈ 0.25 kN/m²'],
    steels: ['Steel beams', 'Two beams span wall to wall and take the floor load. The new joists hang off them.', 'typically UB 203 × 133 · about 5.9 m between walls'],
    newJoists: ['New floor joists', 'Deeper timber joists, hung from the steels in the gaps beside the old ones. Deeper means stiffer.', 'typically 195 × 47 mm at 400 mm · steel hangers'],
    dormer: ['Rear dormer', 'A flat-roof box on the rear slope. Its wall sits on the steel; its flat roof gives full head height.', 'about 2.3 m inside · insulated flat roof'],
    floor: ['Floor', 'Insulation between the joists, then boards on top. A bedroom floor must carry a normal domestic load.', () => `typical domestic floor ≈ ${NEED} kN/m²`],
    stairs: ['Stair opening', 'A new stair needs an opening, doubled joists round it and enough head room over every step.', 'about 2.0 m head room · 13 risers typical'],
  },
  focus: {walls: ['walls'], oldJoists: ['oldJoists'], newJoists: ['newJoists']},
  background: ['walls'],
  views: {
    three: {target: [0, 0.7, 0.3], az: 24, el: 15, dist: 10.2},
    side: {target: [0, 0.6, 0.2], az: 90, el: 3, dist: 11},
    top: {target: [0, 0, -0.3], az: 0, el: 85, dist: 13.5},
    close: {target: [-2.55, -0.2, 1.0], az: 58, el: 20, dist: 3.4},
    exploded: {target: [0, 1.1, 0.3], az: 30, el: 18, dist: 15.5},
  },
  viewButtons: [['three', '3/4'], ['side', 'Section'], ['close', 'Beam end']],
  tour: [
    {d: 9, view: 'three', focus: null}, {d: 8, view: 'close', focus: 'steels'}, {d: 8, view: 'side', focus: 'dormer'},
    {d: 7, view: 'top', focus: 'newJoists'}, {d: 8, view: 'exploded', focus: null, explode: 1}, {d: 7, view: 'three', focus: 'stairs'},
  ],
  draw: [['walls', 0, 0.9], ['rafters', 0.8, 1.9], ['oldJoists', 1.8, 2.7], ['steels', 2.6, 3.3], ['newJoists', 3.2, 4.0], ['dormer', 3.9, 4.6], ['floor', 4.5, 5.0], ['stairs', 4.9, 5.4]],
  cycleNote: `cycle ${CYCLE} s · a real conversion takes weeks`,

  build({THREE, scene, part, fill, addLines, box, prism, flow, COLORS: C}) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const M = new THREE.Group(); M.rotation.y = Math.PI; scene.add(M);   // turned round so the dormer sits on the far slope and the near slope is cut away
    const G = () => { const g = new THREE.Group(); M.add(g); return g; };
    const TIM = '#C9A26B', TIM2 = '#B58E55', LOAD = '#F2C94C';
    // ------------------------------------------------ walls (gable opaque hatch, party wall ghost) + wall stubs front and rear
    const gableG = G(), partyG = G(), stubG = G();
    {
      const p = part('walls', C.INK2);
      const prof = [[-3.5, -0.8], [3.5, -0.8], [3.5, 0], [0, RIDGE + 0.1], [-3.5, 0]];
      const mkWall = (host, xc, opacity, hatch) => {
        const g = prism(prof, WALL_T, 0).rotateY(-Math.PI / 2).translate(xc, 0, 0);
        host.add(fill(g, hatch ? ['hatch', C.NAVY_DARK] : [C.NAVY_DARK, C.NAVY_DARK], p, {opacity}));
      };
      mkWall(gableG, 3.0, 1, true); mkWall(partyG, -3.0, 0.16, false);
      for (const z of [-EAVE - 0.11, EAVE + 0.11]) {
        const g = box(5.78, 0.8, WALL_T, 0, -0.4, z);
        const uv = g.attributes.uv, n = g.attributes.normal;
        for (let i = 0; i < uv.count; i++) { const pz = Math.abs(n.getZ(i)) > 0.5; uv.setXY(i, uv.getX(i) * (pz ? 5.78 : WALL_T) / 0.8, uv.getY(i) * (pz ? 0.8 : WALL_T) / 0.8); }
        stubG.add(fill(g, [C.NAVY_DARK, C.NAVY_DARK, C.NAVY_DARK, C.NAVY_DARK, 'hatch', 'hatch'], p, {opacity: 0.9}));
      }
    }
    // ------------------------------------------------ rafters, ridge and wall plates
    const rafG = G(), rafCut = G();
    {
      const p = part('rafters');
      const L = Math.hypot(EAVE, RIDGE - PLATE), ang = Math.atan2(RIDGE - PLATE, EAVE);
      for (const x of Array.from({length: 10}, (_, k) => -2.7 + 0.6 * k)) for (const s of [-1, 1]) {
        const m = s < 0 ? null : fill(box(0.05, 0.15, L, 0, 0, 0), TIM, p);
        if (!m) continue;
        m.position.set(x, (RIDGE + PLATE) / 2 - 0.02, s * EAVE / 2); m.rotation.x = s * ang;
        if (s < 0) continue;
        (Math.abs(x) < 1.75 ? rafCut : rafG).add(m);
      }
      rafG.add(fill(box(5.8, 0.2, 0.04, 0, RIDGE - 0.1, 0), TIM2, p));
      for (const s of [-1, 1]) rafG.add(fill(box(5.8, PLATE, 0.1, 0, PLATE / 2, s * (EAVE - 0.05)), TIM2, p));
    }
    // ------------------------------------------------ old ceiling joists (cut round the stair opening)
    const oldG = G();
    {
      const p = part('oldJoists');
      for (const x of OLD_X) {
        if (x > OPEN.x0 && x < OPEN.x1) {
          oldG.add(fill(box(0.05, 0.1, 2.45, x, -0.05, (-EAVE + OPEN.z0) / 2), TIM2, p));
          oldG.add(fill(box(0.05, 0.1, 1.75, x, -0.05, (EAVE + OPEN.z1) / 2), TIM2, p));
        } else oldG.add(fill(box(0.05, 0.1, 2 * EAVE - 0.1, x, -0.05, 0), TIM2, p));
      }
    }
    // ------------------------------------------------ steels on padstones
    const steelG = G();
    {
      const p = part('steels');
      const pts = [[-B_ST / 2, 0], [B_ST / 2, 0], [B_ST / 2, TF], [TW / 2, TF], [TW / 2, D_ST - TF], [B_ST / 2, D_ST - TF], [B_ST / 2, D_ST], [-B_ST / 2, D_ST], [-B_ST / 2, D_ST - TF], [-TW / 2, D_ST - TF], [-TW / 2, TF], [-B_ST / 2, TF]];
      for (const z of STEEL_Z) {
        const g = prism(pts, 2 * STEEL_X, 0).rotateY(-Math.PI / 2);
        const m = fill(g, C.STEEL, p, {thresh: 30}); m.position.set(0, -0.1 - D_ST, z); steelG.add(m);
        for (const s of [-1, 1]) steelG.add(fill(box(0.3, 0.1, 0.22, s * 2.89, -0.1 - D_ST - 0.05, z), C.CONCRETE, p));
      }
    }
    // ------------------------------------------------ new floor joists hung off the steels
    const newG = G();
    {
      const p = part('newJoists');
      const z0 = STEEL_Z[0] + B_ST / 2 + 0.005, z1 = STEEL_Z[1] - B_ST / 2 - 0.005;
      for (const x of NEW_X) {
        newG.add(fill(box(0.05, 0.195, z1 - z0, x, -0.0975, (z0 + z1) / 2), TIM, p));
        for (const z of [z0 - 0.004, z1 + 0.004]) newG.add(fill(box(0.075, 0.12, 0.008, x, -0.09, z), C.COPPER, p));
      }
    }
    // ------------------------------------------------ dormer framing (rear slope, face wall on the rear steel)
    const dorG = G();
    {
      const p = part('dormer');
      dorG.add(fill(box(3.4, 0.05, 0.1, 0, 0.047, DORMER_Z), TIM2, p));
      dorG.add(fill(box(3.4, 0.05, 0.1, 0, DORMER_Y - 0.025, DORMER_Z), TIM2, p));
      for (let x = -1.6; x <= 1.601; x += 0.4) dorG.add(fill(box(0.05, DORMER_Y - 0.1, 0.1, x, 0.07 + (DORMER_Y - 0.1) / 2, DORMER_Z), TIM, p));
      for (let x = -1.6; x <= 1.601; x += 0.4) dorG.add(fill(box(0.05, 0.15, 2.75, x, DORMER_Y + 0.075, 1.475), TIM, p));
      for (const s of [-1.6, 1.6]) for (const z of [0.5, 1.0, 1.5, 2.0, 2.5]) {
        const y0 = roofY(z) + 0.05, h = DORMER_Y - y0;
        if (h > 0.05) dorG.add(fill(box(0.05, h, 0.1, s, y0 + h / 2, z), TIM, p));
      }
      for (const s of [-1.6, 1.6]) dorG.add(fill(box(0.05, 0.05, 2.4, s, DORMER_Y - 0.025, 1.3), TIM2, p));
    }
    // ------------------------------------------------ floor boards
    const floorG = G();
    {
      const p = part('floor');
      const zA = STEEL_Z[0], zB = DORMER_Z;
      const bd = (x0, x1, z0, z1) => floorG.add(fill(box(x1 - x0, FLOOR_T, z1 - z0, (x0 + x1) / 2, FLOOR_T / 2, (z0 + z1) / 2), TIM, p));
      bd(-2.89, OPEN.x0, zA, zB); bd(OPEN.x0, 2.89, zA, OPEN.z0); bd(OPEN.x0, 2.89, OPEN.z1, zB);
      const ln = [];
      for (let z = zA + 0.14; z < zB; z += 0.14) { const inO = z > OPEN.z0 && z < OPEN.z1; ln.push(-2.89, FLOOR_T + 0.001, z, inO ? OPEN.x0 : 2.89, FLOOR_T + 0.001, z); }
      addLines(floorG, p, new Float32Array(ln));
    }
    // ------------------------------------------------ stair + trimmed opening
    const stairG = G();
    {
      const p = part('stairs');
      stairG.add(fill(box(OPEN.x1 - OPEN.x0, 0.195, 0.05, (OPEN.x0 + OPEN.x1) / 2, -0.0975, OPEN.z0 - 0.025), TIM, p));
      stairG.add(fill(box(OPEN.x1 - OPEN.x0, 0.195, 0.05, (OPEN.x0 + OPEN.x1) / 2, -0.0975, OPEN.z1 + 0.025), TIM, p));
      stairG.add(fill(box(0.05, 0.195, OPEN.z1 - OPEN.z0, OPEN.x0 - 0.025, -0.0975, (OPEN.z0 + OPEN.z1) / 2), TIM, p));
      const N = 10, rise = 0.2, go = 0.25, z0 = OPEN.z0 + 0.05, w = 0.9, xc = OPEN.x0 + 0.05 + w / 2;
      for (let i = 0; i < N; i++) {
        const top = FLOOR_T - rise * (i + 1) + 0.0;
        stairG.add(fill(box(w, 0.025, go, xc, top - 0.0125, z0 + go * i + go / 2), TIM, p));
        stairG.add(fill(box(w, rise - 0.025, 0.02, xc, top - 0.025 - (rise - 0.025) / 2, z0 + go * i + 0.01), TIM2, p));
      }
      const pts = []; for (let i = 0; i <= N; i++) { const y = FLOOR_T - rise * Math.max(i, 1) + (i === 0 ? 0 : 0); pts.push([z0 + go * i, FLOOR_T - rise * i - 0.03]); }
      const str = [[z0, FLOOR_T - 0.03]]; for (let i = 0; i < N; i++) { str.push([z0 + go * i, FLOOR_T - rise * (i + 1) - 0.03], [z0 + go * (i + 1), FLOOR_T - rise * (i + 1) - 0.03]); }
      str.push([z0 + go * N, FLOOR_T - rise * N - 0.3], [z0, FLOOR_T - 0.3]);
      for (const x of [xc - w / 2 - 0.02, xc + w / 2 + 0.02]) stairG.add(fill(prism(str, 0.04, 0).rotateY(-Math.PI / 2).translate(x, 0, 0), TIM2, p));
    }
    // ------------------------------------------------ load path
    const pl = part('load');
    const loads = [];
    for (const x of [-0.6, 0.9, 2.1]) loads.push(flow(M, pl, [[x, 1.0, 0.75], [x, 0.12, 0.75]], {color: LOAD, count: 5, size: 0.09, speed: 0.55}));
    for (const x of [0.3, 1.5]) for (const z1 of [STEEL_Z[0] + 0.1, STEEL_Z[1] - 0.1]) loads.push(flow(M, pl, [[x, -0.1, 0.75], [x, -0.1, z1]], {color: LOAD, count: 5, size: 0.08, speed: 0.55}));
    for (const z of STEEL_Z) for (const s of [-1, 1]) loads.push(flow(M, pl, [[s * 0.3, -0.2, z], [s * 2.95, -0.2, z]], {color: LOAD, count: 7, size: 0.1, speed: 0.55}));
    for (const z of STEEL_Z) for (const s of [-1, 1]) loads.push(flow(M, pl, [[s * 3.0, -0.4, z], [s * 3.0, -1.3, z]], {color: LOAD, count: 5, size: 0.1, speed: 0.55}));

    const wp = (g, x, y, z) => g.localToWorld(V(x, y, z));
    return {
      update(pose, {e, t, introDone}) {
        const stage = introDone ? clamp(pose[0], 0, 5) : 5;
        const a = [0, 1, 2, 3, 4, 5].map((k) => (k === 0 ? 1 : arrive(stage, k)));
        const view = window.SIM?.state?.view;
        const place = (g, k, from, ex) => { const v = a[k]; g.visible = v > 0.02; const o = (1 - ease(v)); g.position.set(from[0] * o + ex[0] * e, from[1] * o + ex[1] * e, from[2] * o + ex[2] * e); };
        place(gableG, 0, [0, 0, 0], [0.9, 0, 0]); place(partyG, 0, [0, 0, 0], [-0.9, 0, 0]); place(stubG, 0, [0, 0, 0], [0, -0.6, 0]);
        partyG.visible = partyG.visible && view !== 'side' && view !== 'top';
        place(rafG, 0, [0, 0, 0], [0, 1.5, 0]); place(rafCut, 0, [0, 0, 0], [0, 1.5, 0]);
        rafCut.visible = a[3] < 0.5;
        rafG.visible = rafCut.visible = view !== 'top' && (rafG.visible);
        rafCut.visible = rafCut.visible && a[3] < 0.5;
        place(oldG, 0, [0, 0, 0], [0, 0, 0]);
        place(steelG, 1, [0, 1.6, 0], [0, -0.5, 0]);
        place(newG, 2, [0, 1.4, 0], [0, 0.6, 0]);
        place(dorG, 3, [0, 1.0, 1.6], [0, 0.7, 1.2]);
        place(floorG, 4, [0, 1.4, 0], [0, 1.1, 0]);
        place(stairG, 4, [0, 1.0, 0], [0.7, -0.4, 0]);
        const ld = a[5] * (1 - e) * (introDone ? 1 : 0);
        loads.forEach((f) => f.set(t, ld, false));

        const dev = a[2], old = (v) => lerp(CAP_OLD, CAP_NEW, ease(v));
        const cap = old(a[2]);
        const rear = lerp(roofY(2.3) - 0.0, DORMER_Y - FLOOR_T * a[4], ease(a[3]));
        const spanTxt = a[1] > 0.5 ? '5.9' : '-';
        const idx = clamp(Math.ceil(stage - 0.001), 0, 5);
        const active = [[{part: 'oldJoists', label: 'Old joists · too thin to carry a floor'}], [{part: 'steels', label: 'Steel beams · spanning wall to wall'}],
          [{part: 'newJoists', label: 'New joists · hung off the steels'}], [{part: 'dormer', label: 'Dormer · adds head height'}],
          [{part: 'floor', label: 'Floor · insulated boards go down'}], [{part: 'steels', label: 'Load path · joists, steels, walls'}]][idx];
        void dev;
        return {
          readouts: [[rear.toFixed(2), 'rear head, m'], [`${Math.round(lerp(100, 195, ease(a[2])))}`, 'joist depth, mm'], [spanTxt, 'steel span, m']],
          meters: [
            {pct: (100 * cap) / CAP_NEW, state: cap < NEED ? 'TOO WEAK' : 'STRONG ENOUGH', hot: a[2] > 0.02 && a[2] < 0.98, text: `carries ${cap.toFixed(2)} kN/m² · needs ${NEED}`, right: cap < NEED ? 'ceiling only' : 'floor'},
            {pct: (100 * rear) / 2.4, state: rear < 2.0 ? 'LOW' : 'ROOM', hot: a[3] > 0.02 && a[3] < 0.98, text: `${rear.toFixed(2)} m at the rear edge`, right: 'aim ≥ 2.0 m'},
            {pct: (100 * stage) / 5, state: STAGE_NAME[Math.min(5, Math.round(stage))].toUpperCase(), hot: stage % 1 > 0.02 && stage % 1 < 0.98, text: `stage ${Math.min(5, Math.round(stage))} of 5`, right: ''},
          ],
          active,
          anchors: {
            walls: () => wp(gableG, 3.0, 1.0, 0.3), rafters: () => wp(rafG, 1.2, 1.4, -1.9), oldJoists: () => wp(oldG, 0.3, 0, -2.3),
            steels: () => wp(steelG, 1.2, -0.2, STEEL_Z[0]), newJoists: () => wp(newG, 1.4, 0, 0.9), dormer: () => wp(dorG, 0, 1.6, 2.5),
            floor: () => wp(floorG, 1.0, FLOOR_T, 0.8), stairs: () => wp(stairG, 2.3, -0.5, 0.7),
          },
        };
      },
    };
  },
});
