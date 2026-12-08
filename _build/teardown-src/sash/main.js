// R.G.FORGE | discord channel 1554904443055509504
// Lesson: how a box sash window balances (0.0.1 on the MT lesson engine). Pose = [lower sash lift cm, upper sash drop cm, fastener angle deg].
// One source of truth: every cord, weight and sash position is a function of the two sash heights. Cord length is fixed.
import {runLesson, keyed, D, clamp, lerp} from '../../kit-mt/lesson.js';

const SASH_H = 0.78, SILL_TOP = 0.1, HEAD = 1.6, PUL_Y = 1.53, PUL_R = 0.05, RC = 0.054;
const LOW0 = SILL_TOP, UP0 = 0.82;           // closed bottom edge of lower / upper sash
const ATT = 0.70;                             // cord fixing, up the sash stile
const ZL = 0.04, ZU = -0.04, X_UP = 0.466, X_DN = 0.574;
const W_H = 0.19;                             // 6 kg cast iron, 70 x 60 mm
// weight top = (2 x pulley height - cord length) - attach height: moves exactly opposite to the sash
const LEN_L = 1.3, LEN_U = 0.8;
const wTopL = (L) => 2 * PUL_Y - LEN_L - (LOW0 + L + ATT);
const wTopU = (U) => 2 * PUL_Y - LEN_U - (UP0 - U + ATT);
const MAXC = 60;                              // cm of travel in the sliders
const SASH_KG = 12, WT_KG = 6;
const CYCLE = 16;
const poseAt = keyed([
  [0, 0, 0, 0], [2.0, 0, 0, 0], [3.3, 0, 0, 90], [5.6, 45, 0, 90], [8.0, 45, 0, 90], [10.2, 45, 45, 90],
  [13.0, 45, 45, 90], [15.0, 0, 0, 90], [16.0, 0, 0, 0],
], CYCLE);
const cm = (v) => `${Math.round(v)} cm`;

runLesson({
  id: 'sash', version: '0.0.2', title: 'How a sash window balances - illustrative drawing',
  heading: 'How a sash window balances',
  lede: 'A box sash window hangs each sash from two cords over pulleys to iron weights hidden in the frame. Every number below comes from the same model that moves the parts.',
  drawingTitle: 'BOX SASH WINDOW · SECTION', drg: 'SSH-01 REV A', sketchNote: 'DRAWING THE WINDOW…',
  cycle: CYCLE,
  embedDist: 1.12, // website frame: step the camera back so the whole drawing fits
  phases: [
    ['CLOSED', 0, 'Both sashes shut. Each hangs from two cords over pulleys to cast-iron weights in the frame.'],
    ['UNLOCK', 2.0, 'Turn the fitch fastener: its cam lets go of the keeper on the upper sash.'],
    ['LIFT', 3.5, 'Lift the lower sash. Its two weights drop by exactly the same distance.'],
    ['HOLD', 6.0, 'Let go: the weights equal the sash, so it stays where you leave it.'],
    ['TOP DOWN', 8.0, 'Pull the upper sash down. Its weights rise as the sash falls.'],
    ['AIR', 10.5, 'Both open: warm air leaves at the top, cooler air comes in at the bottom.'],
    ['CLOSE', 13.0, 'Slide both shut and turn the fastener: the sashes pull tight together.'],
  ],
  poseAt,
  sliders: [
    {label: 'Lower', min: 0, max: MAXC, step: 0.5, fmt: cm, index: 0},
    {label: 'Upper', min: 0, max: MAXC, step: 0.5, fmt: cm, index: 1},
    {label: 'Fastener', min: 0, max: 90, step: 1, fmt: (v) => `${Math.round(v)}°`, index: 2},
  ],
  readoutTitle: 'OPENINGS · LIVE', meterTitle: 'WEIGHTS AND CORD', meterRows: ['Lower weights', 'Upper weights', 'Cord'],
  buttons: ['frame', 'lowerSash', 'upperSash', 'pulleys', 'cords', 'weights', 'beads', 'lock'],
  info: {
    frame: ['Box frame', 'The frame is hollow. Behind each side sits a pocket, and the weights slide up and down inside it.', 'typical opening ≈ 1.5 m tall · hollow sides'],
    lowerSash: ['Lower sash', 'Slides up inside the frame. Glass, bars and a thick top rail (the meeting rail) make it heavy.', `typical ${SASH_KG} kg · two cords`],
    upperSash: ['Upper sash', 'Slides down behind the lower one, in its own track. Both sashes are the same size.', `typical ${SASH_KG} kg · two cords`],
    pulleys: ['Pulleys', 'Two wheels per side, one for each sash, set in the frame head. The cord runs over them and changes direction.', '4 wheels per window'],
    cords: ['Sash cords', 'Braided cord fixed to the sash edge. It runs up, over the pulley and down to a weight. Its length never changes.', () => `each cord holds ≈ ${WT_KG} kg · 4 cords per window`],
    weights: ['Sash weights', 'Cast iron, one per cord. Together they weigh the same as the sash, so the sash hardly feels its own weight.', `typical 2 × ${WT_KG} kg for a ${SASH_KG} kg sash`],
    beads: ['Beads', 'Thin timber strips. The staff bead holds the lower sash in, the parting bead keeps the two sashes apart.', 'staff · parting · outer bead'],
    lock: ['Fitch fastener', 'A cam on the lower sash turns under a keeper on the upper sash and pulls the meeting rails together.', 'quarter turn to lock'],
  },
  focus: {cords: ['cordsL', 'cordsU'], weights: ['weightsL', 'weightsU'], lowerSash: ['lowerSash'], upperSash: ['upperSash']},
  background: ['wall'],
  views: {
    three: {target: [0, 0.85, 0], az: 30, el: 13, dist: 4.1},
    front: {target: [0, 0.85, 0], az: 0, el: 2, dist: 3.9},
    close: {target: [0.5, 0.8, 0], follow: () => window.SIM.lesson.followPt(), az: 26, el: 8, dist: 3.0},
    exploded: {target: [0, 0.85, 0], az: 40, el: 16, dist: 6.4},
  },
  viewButtons: [['three', '3/4'], ['front', 'Front'], ['close', 'Close-up']],
  tour: [
    {d: 9, view: 'three', focus: null}, {d: 8, view: 'front', focus: 'weights'}, {d: 8, view: 'close', focus: 'cords'},
    {d: 7, view: 'three', focus: 'lock'}, {d: 8, view: 'exploded', focus: null, explode: 1}, {d: 7, view: 'three', focus: 'beads'},
  ],
  draw: [['wall', 0, 0.8], ['frame', 0.6, 1.5], ['beads', 1.4, 1.9], ['upperSash', 1.8, 2.7], ['lowerSash', 2.6, 3.5], ['pulleys', 3.4, 3.8], ['cordsU', 3.7, 4.1], ['cordsL', 3.9, 4.3], ['weightsU', 4.2, 4.8], ['weightsL', 4.6, 5.2], ['lock', 5.1, 5.5]],
  cycleNote: `cycle ${CYCLE} s · a real window moves quicker`,

  build({THREE, scene, part, fill, addLines, box, pinGeo, roundLines, flow, COLORS: C}) {
    const SX = [-1, 1], wallBlocks = [];
    const TIM = '#C9A26B', IRON = '#6B7B8C', CORD = '#E8D9B0';
    // ------------------------------------------------ wall (context, cut face hatched)
    {
      const p = part('wall', C.INK2);
      const blk = (kind, x0, x1, y0, y1, z0, z1) => {
        const g = box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
        const uv = g.attributes.uv, n = g.attributes.normal;
        for (let i = 0; i < uv.count; i++) {
          const pz = Math.abs(n.getZ(i)) > 0.5, px = Math.abs(n.getX(i)) > 0.5;
          uv.setXY(i, uv.getX(i) * (pz ? x1 - x0 : px ? z1 - z0 : x1 - x0) / 0.8, uv.getY(i) * (pz || px ? y1 - y0 : z1 - z0) / 0.8);
        }
        const wg = new THREE.Group(); scene.add(wg); wg.add(fill(g, [C.NAVY_DARK, C.NAVY_DARK, C.NAVY_DARK, C.NAVY_DARK, 'hatch', C.NAVY_DARK], p)); wallBlocks.push([wg, kind]);
      };
      blk([-1, 0], -0.95, -0.67, -0.2, 1.9, -0.11, 0.11); blk([1, 0], 0.67, 0.95, -0.2, 1.9, -0.11, 0.11);
      blk([0, 1], -0.67, 0.67, 1.66, 1.9, -0.11, 0.11); blk([0, -1], -0.67, 0.67, -0.2, 0, -0.11, 0.11);
    }
    // ------------------------------------------------ frame (front of the pockets cut away)
    {
      const p = part('frame');
      scene.add(fill(box(1.34, 0.06, 0.18, 0, 1.63, 0), C.NAVY3, p));
      scene.add(fill(box(1.34, 0.1, 0.34, 0, 0.05, 0.08), C.NAVY3, p));
      for (const s of SX) {
        scene.add(fill(box(0.04, 1.5, 0.18, s * 0.65, 0.85, 0), [C.NAVY3, C.NAVY3, C.NAVY3, C.NAVY3, 'hatch', C.NAVY3], p));
        scene.add(fill(box(0.16, 1.5, 0.012, s * 0.55, 0.85, -0.084), C.NAVY2, p));
      }
    }
    // ------------------------------------------------ beads
    {
      const p = part('beads');
      for (const s of SX) {
        for (const [z0, z1] of [[0.0625, 0.09], [-0.015, 0.015], [-0.09, -0.0625]]) {
          scene.add(fill(box(0.03, 1.36, z1 - z0, s * 0.49, 0.78, (z0 + z1) / 2), TIM, p));
        }
      }
    }
    // ------------------------------------------------ sashes
    const lowerG = new THREE.Group(), upperG = new THREE.Group(); scene.add(lowerG, upperG);
    const T = 0.045, IW = 0.94 - 2 * T;
    const makeSash = (g, p, color, zc, lower) => {
      const st = (x, y, w, h, d, z) => g.add(fill(box(w, h, d, x, y, z), color, p));
      for (const s of SX) st(s * (0.47 - T / 2), SASH_H / 2, T, SASH_H, T, zc);
      let yb, yt;
      if (lower) {
        st(0, 0.035, IW, 0.07, T, zc); yb = 0.07;
        st(0, SASH_H - 0.025, IW, 0.05, 0.0625, 0.03125); yt = SASH_H - 0.05;
      } else {
        st(0, 0.0475, IW, 0.095, 0.0625, -0.03125); yb = 0.095;
        st(0, SASH_H - 0.0225, IW, T, T, zc); yt = SASH_H - T;
      }
      g.add(fill(box(IW, yt - yb, 0.01, 0, (yt + yb) / 2, zc), C.GLASS, p, {opacity: 0.4, ink: false}));
      for (const x of [-IW / 6, IW / 6]) st(x, (yt + yb) / 2, 0.018, yt - yb, 0.03, zc);
      st(0, (yt + yb) / 2, IW, 0.018, 0.03, zc);
    };
    makeSash(lowerG, part('lowerSash'), C.ORANGE, ZL, true);
    makeSash(upperG, part('upperSash'), '#E39A5C', ZU, false);
    // ------------------------------------------------ fitch fastener: base + cam arm on the lower sash, keeper on the upper
    const pk = part('lock');
    const armG = new THREE.Group(); armG.position.set(0, SASH_H + 0.025, 0.05); lowerG.add(armG);
    lowerG.add(fill(box(0.06, 0.01, 0.05, 0, SASH_H + 0.005, 0.035), C.COPPER, pk));
    lowerG.add(fill(new THREE.CylinderGeometry(0.009, 0.009, 0.03, 10).translate(0, SASH_H + 0.025, 0.05), C.COPPER, pk, {thresh: 40}));
    armG.add(fill(box(0.014, 0.01, 0.048, 0, 0, -0.024), C.COPPER, pk));
    armG.add(fill(box(0.02, 0.02, 0.014, 0, 0.012, -0.002), C.COPPER, pk));
    upperG.add(fill(box(0.06, 0.012, 0.04, 0, 0.101, 0.02), C.COPPER, pk));
    // ------------------------------------------------ pulleys, cords, weights
    const pPul = part('pulleys'), pcL = part('cordsL', C.PAPER), pcU = part('cordsU', C.PAPER), pwL = part('weightsL'), pwU = part('weightsU');
    const pulleys = [], weights = [], cords = [];
    const arcPts = []; for (let i = 0; i <= 10; i++) { const a = Math.PI - (i / 10) * Math.PI; arcPts.push([Math.cos(a) * RC, Math.sin(a) * RC, 0]); }
    const Y = new THREE.Vector3(0, 1, 0);
    const mkCord = (p) => {
      const m = fill(box(0.008, 1, 0.008, 0, 0.5, 0), CORD, p, {ink: false});
      addLines(m, p, [0, 0, 0, 0, 1, 0]); scene.add(m); return m;
    };
    const mkArc = (g, p) => {
      const a = []; for (let i = 0; i < arcPts.length - 1; i++) a.push(...arcPts[i], ...arcPts[i + 1]);
      addLines(g, p, new Float32Array(a));
    };
    for (const s of SX) for (const lower of [true, false]) {
      const pc = lower ? pcL : pcU, pw = lower ? pwL : pwU, z = lower ? ZL : ZU;
      const pg = new THREE.Group(); scene.add(pg);
      pg.add(fill(pinGeo(PUL_R, 0.014, 16).translate(0, 0, 0), C.CHROME, pPul, {thresh: 40}));
      pg.add(fill(box(0.07, 0.016, 0.03, 0, 0.066, 0), C.STEEL, pPul));
      mkArc(pg, pc);
      pulleys.push({g: pg, s, z});
      const wg = new THREE.Group(); scene.add(wg);
      wg.add(fill(box(0.07, W_H, 0.06, 0, -W_H / 2, 0), IRON, pw));
      wg.add(fill(box(0.014, 0.024, 0.014, 0, 0.012, 0), C.STEEL, pw));
      weights.push({g: wg, s, lower, z});
      cords.push({up: mkCord(pc), dn: mkCord(pc), s, lower, z, pg, wg});
    }
    // ------------------------------------------------ air
    const pAir = part('air');
    const airIn = [-0.2, 0.2].map((x) => flow(scene, pAir, [[x, 0.2, -0.8], [x, 0.2, 0.8]], {color: C.WATER, count: 6, size: 0.045, speed: 0.5}));
    const airOut = [-0.2, 0.2].map((x) => flow(scene, pAir, [[x, 1.5, 0.8], [x, 1.5, -0.8]], {color: C.HOTWATER, count: 6, size: 0.045, speed: 0.5}));

    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    let lastL = 0;
    return {
      followPt: () => V(0.5, wTopL(lastL) + 0.35, 0.04),
      update(pose, {e, t, ahead}) {
        const L = pose[0] / 100, U = pose[1] / 100, lockA = pose[2];
        lastL = L;
        const dL = (ahead[0] - pose[0]) / 100 / 0.06, dU = (ahead[1] - pose[1]) / 100 / 0.06, dK = (ahead[2] - pose[2]) / 0.06;
        lowerG.position.set(0, LOW0 + L, e * 0.8); upperG.position.set(0, UP0 - U, -e * 0.8);
        for (const [g, [kx, ky]] of wallBlocks) g.position.set(kx * e * 0.7, ky * e * 0.5, 0);
        armG.rotation.y = lockA * D;
        for (const q of pulleys) q.g.position.set(q.s * 0.52, PUL_Y + e * 0.22, q.z);
        for (const w of weights) {
          const top = w.lower ? wTopL(L) : wTopU(U);
          w.g.position.set(w.s * (X_DN + e * 0.3), top, w.z + (w.lower ? 1 : -1) * e * 0.45);
        }
        for (const c of cords) {
          const ay = c.lower ? LOW0 + L + ATT : UP0 - U + ATT;
          const attach = V(c.s * X_UP, ay, c.z + (c.lower ? 1 : -1) * e * 0.8);
          const pc = c.pg.position, t1 = V(pc.x - c.s * RC, pc.y, pc.z), t2 = V(pc.x + c.s * RC, pc.y, pc.z);
          const eye = c.wg.position.clone().add(V(0, 0.024, 0));
          for (const [m, P, Q] of [[c.up, attach, t1], [c.dn, t2, eye]]) {
            const d = Q.clone().sub(P), l = d.length();
            m.position.copy(P); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.scale.set(1, l, 1);
          }
        }
        const coolA = clamp((L - 0.1) / 0.15, 0, 1) * (1 - e), warmA = clamp((U - 0.1) / 0.15, 0, 1) * (1 - e);
        airIn.forEach((f) => f.set(t, coolA, false)); airOut.forEach((f) => f.set(t, warmA, false));
        const wst = (v) => (v > 0.04 ? 'SASH ▲ · WEIGHTS ▼' : v < -0.04 ? 'SASH ▼ · WEIGHTS ▲' : 'HOLD');
        const active = [];
        if (Math.abs(dK) > 15) active.push({part: 'lock', label: `Fitch fastener · ${dK > 0 ? 'unlocking' : 'locking'}`});
        else if (Math.abs(dL) > 0.04) active.push({part: 'weightsL', label: `Lower weights · ${dL > 0 ? 'falling' : 'rising'}`});
        else if (Math.abs(dU) > 0.04) active.push({part: 'weightsU', label: `Upper weights · ${dU > 0 ? 'rising' : 'falling'}`});
        else if (lockA < 1 && L < 0.01 && U < 0.01) active.push({part: 'lock', label: 'Fitch fastener · locked'});
        else if (L > 0.05 || U > 0.05) active.push({part: L > 0.05 ? 'weightsL' : 'weightsU', label: 'Weights · balancing the sash'});
        const tw = (v, k) => `weights ${k} ${Math.round(v * 100)} cm`;
        return {
          readouts: [[`${Math.round(L * 100)}`, 'lower, cm'], [`${Math.round(U * 100)}`, 'upper, cm'], [`${SASH_KG} = ${WT_KG * 2}`, 'balanced, kg']],
          meters: [
            {pct: (100 * L) / (MAXC / 100), state: wst(dL), hot: Math.abs(dL) > 0.04, text: tw(L, 'down'), right: `2 × ${WT_KG} kg`},
            {pct: (100 * U) / (MAXC / 100), state: wst(-dU), hot: Math.abs(dU) > 0.04, text: tw(U, 'up'), right: `2 × ${WT_KG} kg`},
            {pct: clamp(100 * (0.5 + (L - U) * 0.4), 0, 100), state: (Math.abs(dL) + Math.abs(dU)) > 0.04 ? 'RUNNING' : 'TAUT', hot: (Math.abs(dL) + Math.abs(dU)) > 0.04, text: 'cord length fixed · runs over pulley', right: `${Math.round(WT_KG * 9.81)} N each`},
          ],
          active,
          anchors: {
            frame: V(0.6, 1.1, 0.09), lowerSash: () => V(-0.2, LOW0 + L + 0.35, 0.07), upperSash: () => V(-0.2, UP0 - U + 0.45, -0.07),
            pulleys: V(0.52, 1.59 + e * 0.22, 0.0), cords: () => V(0.52, 1.3, 0.04), weights: () => V(0.574, wTopL(L) - W_H / 2, 0.05),
            weightsL: () => V(0.574, wTopL(L) - W_H / 2, 0.05), weightsU: () => V(0.574, wTopU(U) - W_H / 2, -0.05),
            cordsL: () => V(0.5, 1.3, 0.04), cordsU: () => V(0.5, 1.5, -0.04),
            beads: V(0.49, 0.6, 0.09), lock: () => lowerG.localToWorld(V(0, SASH_H + 0.04, 0.05)),
          },
        };
      },
    };
  },
});
