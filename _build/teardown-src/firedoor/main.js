// R.G.FORGE | discord channel 1554904443055509504
// Lesson: how a fire door closes itself (0.0.1 on the MT lesson engine). Pose = [door angle deg, fire 0..1].
// Plan geometry: hinge pin at the origin, door closed along +x, opens away from the viewer (towards -z). The closer sits on the
// +z (push) face. Arm knuckle = circle intersection of main arm (from the spindle on the door) and forearm (from the shoe on the frame).
import {runLesson, D, clamp, lerp} from '../../kit-mt/lesson.js';

const DW = 0.926, DH = 1.98, DT = 0.044;          // typical single leaf set (926 x 1981 x 44 mm)
const GAP = 0.004, HEAD_Y = DH + GAP;
const S_LOC = [0.10, 0.046];                       // spindle on the door face (door x, z)
const F_PT = [0.55, 0.095];                        // shoe pivot on the frame head (world x, z)
const A_LEN = 0.30, B_LEN = 0.30;
const ARM_Y = 1.96;
const CYCLE = 16;
const KEYS = [[0, 90, 0], [2, 90, 0], [3.5, 78, 0], [7, 15, 0], [9, 0, 0], [11, 0, 0], [14, 0, 1], [15, 0, 1], [16, 90, 0]];
const raw = (tc) => {
  const t = ((tc % CYCLE) + CYCLE) % CYCLE;
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const [t0, ...a] = KEYS[i], [t1, ...b] = KEYS[i + 1], k = (t - t0) / (t1 - t0);
  return a.map((v, j) => lerp(v, b[j], k));
};
const poseAt = (tc) => { // straight-line keys, smoothed over +-0.3 s so the speed changes are not jerks
  const acc = [0, 0]; let n = 0;
  for (let o = -0.3; o <= 0.301; o += 0.1) { const r = raw(tc + o); acc[0] += r[0]; acc[1] += r[1]; n++; }
  return [acc[0] / n, acc[1] / n];
};
const plan = (th) => { // spindle world position for door angle th (deg)
  const c = Math.cos(th * D), s = Math.sin(th * D);
  return [S_LOC[0] * c + S_LOC[1] * s, -S_LOC[0] * s + S_LOC[1] * c];
};
function knuckle(th) { // circle intersection, knuckle kept on the +z (room) side
  const S = plan(th), F = F_PT;
  const dx = F[0] - S[0], dz = F[1] - S[1];
  const d = clamp(Math.hypot(dx, dz), Math.abs(A_LEN - B_LEN) + 1e-4, A_LEN + B_LEN - 1e-4);
  const ux = dx / Math.hypot(dx, dz), uz = dz / Math.hypot(dx, dz);
  const x = (A_LEN * A_LEN - B_LEN * B_LEN + d * d) / (2 * d), h = Math.sqrt(Math.max(0, A_LEN * A_LEN - x * x));
  let nx = -uz, nz = ux; if (nz < 0) { nx = -nx; nz = -nz; }
  return {S, F, K: [S[0] + ux * x + nx * h, S[1] + uz * x + nz * h], d};
}
const FIRE_T = 0.003, FIRE_T1 = 0.03;              // strip 3 mm cold, 10x when hot (typical)
const mm = (m) => `${Math.round(m * 1000)} mm`;

runLesson({
  id: 'firedoor', version: '0.0.2', title: 'How a fire door closes itself - illustrative drawing',
  heading: 'How a fire door closes itself',
  lede: 'A closer on the door stores energy in a spring, an oil valve sets how fast it lets go, and a strip in the frame swells in a fire. Every number below comes from the same model that moves the parts.',
  drawingTitle: 'FIRE DOOR · CLOSER AND SEALS', drg: 'FDR-01 REV A', sketchNote: 'DRAWING THE DOOR…',
  cycle: CYCLE,
  embedDist: 1.1, // website frame: step the camera back so the whole drawing fits
  phases: [
    ['OPEN', 0, 'Held open at 90°. Opening the door wound the closer spring tight.'],
    ['RELEASE', 2.0, 'Let go: the spring starts to push the door shut.'],
    ['SWEEP', 3.5, 'Valve 1 meters the oil, so the door swings shut at a steady pace from 90° to about 15°.'],
    ['LATCH', 7.0, 'Valve 2 slows the last 15° so the latch bolt can click into the strike plate.'],
    ['CLOSED', 9.0, 'Shut and latched. The smoke seal brushes the door; the strip waits in the frame.'],
    ['FIRE', 11.0, 'Heat makes the strip swell about 10 times and plug the gap. The demo resets at the end.'],
  ],
  poseAt,
  sliders: [
    {label: 'Door', min: 0, max: 90, step: 0.5, fmt: (v) => `${Math.round(v)}°`, index: 0},
    {label: 'Fire', min: 0, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%`, index: 1},
  ],
  readoutTitle: 'DOOR · LIVE', meterTitle: 'CLOSER AND STRIP', meterRows: ['Spring', 'Oil valves', 'Intumescent strip'],
  buttons: ['door', 'frame', 'closer', 'arm', 'hinges', 'seals', 'latch', 'wall'],
  info: {
    door: ['Door leaf', 'A heavy leaf, typically 44 mm thick, built to hold back fire for a set time. It must never be wedged open.', 'typical 926 × 1981 × 44 mm · about 30 min rating (FD30)'],
    frame: ['Door frame', 'The frame has a rebate (stop) the door shuts against. Hinges, strike plate and the seals are fixed to it.', 'typical gap all round ≈ 3-4 mm'],
    closer: ['Overhead closer', 'A spring pushes a piston. Oil forced through two small valves slows the piston, so the door cannot slam.', 'typical size 3 · valve 1 sweep · valve 2 latch'],
    arm: ['Two-piece arm', 'A main arm on the closer spindle and a forearm to the shoe on the frame. The elbow swings out as the door opens.', () => `arms ${mm(A_LEN)} + ${mm(B_LEN)} · elbow solved from the door angle`],
    hinges: ['Hinges', 'Three hinges carry the weight. A fire door needs at least three, tight and with all screws in.', 'typical 3 per leaf'],
    seals: ['Seals', 'A smoke seal brushes the door all round. The intumescent strip sits in the frame, cold and thin until a fire.', 'strip ≈ 15 × 3 mm cold, swells about 10 ×'],
    latch: ['Latch', 'A spring bolt clicks into the strike plate. The closer must be strong enough to push it home every time.', 'typical 60 mm latch'],
    wall: ['Wall', 'The cut wall around the frame. The curved line on the floor is the path of the door edge.', 'plan section at closer height'],
  },
  focus: {},
  background: ['wall'],
  views: {
    three: {target: [0.45, 1.0, -0.2], az: 30, el: 18, dist: 5.4},
    top: {target: [0.45, 1.9, -0.38], az: 0, el: 86, dist: 3.1},
    close: {target: [0.3, 1.9, 0.05], follow: () => window.SIM.lesson.followPt(), az: 10, el: 62, dist: 1.25},
    exploded: {target: [0.45, 1.1, -0.3], az: 38, el: 20, dist: 6.4},
  },
  viewButtons: [['three', '3/4'], ['top', 'Plan'], ['close', 'Closer']],
  tour: [
    {d: 9, view: 'three', focus: null}, {d: 8, view: 'top', focus: 'arm'}, {d: 8, view: 'close', focus: 'closer'},
    {d: 7, view: 'three', focus: 'latch'}, {d: 8, view: 'exploded', focus: null, explode: 1}, {d: 7, view: 'top', focus: 'seals'},
  ],
  draw: [['wall', 0, 0.8], ['frame', 0.6, 1.5], ['door', 1.4, 2.4], ['hinges', 2.3, 2.8], ['latch', 2.7, 3.2], ['closer', 3.1, 3.9], ['arm', 3.8, 4.5], ['seals', 4.4, 5.2]],
  cycleNote: `cycle ${CYCLE} s · a real closer takes 3-7 s`,

  build({THREE, scene, part, fill, addLines, box, pinGeo, roundLines, COLORS: C}) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const headG = new THREE.Group(), headWallG = new THREE.Group(); scene.add(headG, headWallG);
    const wallBlocks = [], frameBlocks = [];
    // ------------------------------------------------ wall, floor and the swing arc
    {
      const p = part('wall', C.INK2);
      const blk = (host, x0, x1, y0, y1, z0, z1, kind) => {
        const g = box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
        const uv = g.attributes.uv, n = g.attributes.normal;
        for (let i = 0; i < uv.count; i++) {
          const pz = Math.abs(n.getZ(i)) > 0.5, px = Math.abs(n.getX(i)) > 0.5;
          uv.setXY(i, uv.getX(i) * (pz ? x1 - x0 : px ? z1 - z0 : x1 - x0) / 0.8, uv.getY(i) * (pz || px ? y1 - y0 : z1 - z0) / 0.8);
        }
        const wg = new THREE.Group(); host.add(wg);
        wg.add(fill(g, [C.NAVY_DARK, C.NAVY_DARK, 'hatch', C.NAVY_DARK, 'hatch', C.NAVY_DARK], p));
        if (kind) wallBlocks.push([wg, kind]);
      };
      blk(scene, -0.55, -0.07, 0, 2.35, -0.07, 0.07, [-1, 0]); blk(scene, 0.996, 1.5, 0, 2.35, -0.07, 0.07, [1, 0]);
      blk(headWallG, -0.07, 0.996, 2.07, 2.35, -0.07, 0.07, [0, 1]);
      scene.add(fill(box(2.2, 0.05, 1.7, 0.47, -0.025, -0.45), C.NAVY2, p));
      const arc = []; for (let i = 0; i < 24; i++) { const a0 = (i / 24) * Math.PI / 2, a1 = ((i + 1) / 24) * Math.PI / 2; arc.push(Math.cos(a0) * DW, 0.004, -Math.sin(a0) * DW, Math.cos(a1) * DW, 0.004, -Math.sin(a1) * DW); }
      addLines(scene, p, new Float32Array(arc));
    }
    // ------------------------------------------------ frame: jambs, head, stop lips
    const jambL = new THREE.Group(), jambR = new THREE.Group(); scene.add(jambL, jambR);
    {
      const p = part('frame');
      jambL.add(fill(box(0.066, HEAD_Y + 0.09, 0.12, -0.037, (HEAD_Y + 0.09) / 2, 0), C.NAVY3, p));
      jambR.add(fill(box(0.066, HEAD_Y + 0.09, 0.12, 0.963, (HEAD_Y + 0.09) / 2, 0), C.NAVY3, p));
      headG.add(fill(box(1.066, 0.086, 0.12, 0.463, HEAD_Y + 0.043, 0), C.NAVY3, p));
      jambL.add(fill(box(0.012, HEAD_Y, 0.012, 0.002, HEAD_Y / 2, 0.028), C.NAVY3, p));      // stop lips (+z side, the door shuts against them)
      jambR.add(fill(box(0.012, HEAD_Y, 0.012, 0.924, HEAD_Y / 2, 0.028), C.NAVY3, p));
      headG.add(fill(box(0.93, 0.012, 0.012, 0.463, HEAD_Y - 0.006, 0.028), C.NAVY3, p));
    }
    // ------------------------------------------------ seals: smoke seal (dark brush) + intumescent strips that swell
    const strips = [];
    {
      const p = part('seals');
      const mk = (host, geom, col) => host.add(fill(geom, col, p));
      mk(jambR, box(0.006, HEAD_Y - 0.01, 0.0015, 0.9215, HEAD_Y / 2, 0.0213), '#2B2B33');
      mk(jambL, box(0.006, HEAD_Y - 0.01, 0.0015, 0.0045, HEAD_Y / 2, 0.0213), '#2B2B33');
      mk(headG, box(0.9, 0.006, 0.0015, 0.463, HEAD_Y - 0.0085, 0.0213), '#2B2B33');
      const STR = '#C8B58E';
      const sR = fill(new THREE.BoxGeometry(1, HEAD_Y - 0.02, 1).translate(-0.5, 0, -0.5), STR, p, {thresh: 40}); sR.position.set(DW + GAP, HEAD_Y / 2, -0.0045); jambR.add(sR);
      const sL = fill(new THREE.BoxGeometry(1, HEAD_Y - 0.02, 1).translate(0.5, 0, -0.5), STR, p, {thresh: 40}); sL.position.set(-GAP, HEAD_Y / 2, -0.0045); jambL.add(sL);
      const sH = fill(new THREE.BoxGeometry(0.9, 1, 1).translate(0, -0.5, -0.5), STR, p, {thresh: 40}); sH.position.set(0.463, HEAD_Y, -0.0045); headG.add(sH);
      strips.push({m: sR, ax: 'x'}, {m: sL, ax: 'x'}, {m: sH, ax: 'y'});
    }
    // ------------------------------------------------ door leaf (hinge pin at the origin)
    const doorG = new THREE.Group(); scene.add(doorG);
    {
      const p = part('door');
      doorG.add(fill(box(DW, DH, DT, DW / 2, DH / 2, 0), C.ORANGE, p));
      const ph = part('hinges');
      for (const y of [0.25, 1.0, 1.7]) {
        doorG.add(fill(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 12).translate(0, y, 0), C.CHROME, ph, {thresh: 40}));
        doorG.add(fill(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 10).translate(0, y + 0.056, 0), C.STEEL, ph, {thresh: 40}));
      }
    }
    // ------------------------------------------------ latch: lever, bolt (spring loaded) and strike plate
    const boltM = (() => {
      const p = part('latch');
      doorG.add(fill(box(0.05, 0.05, 0.006, 0.83, 1.0, DT / 2 + 0.003), C.CHROME, p));
      doorG.add(fill(box(0.12, 0.018, 0.016, 0.78, 1.0, DT / 2 + 0.014), C.CHROME, p));
      const bolt = fill(box(0.03, 0.02, 0.014, 0, 0, 0), C.COPPER, p); bolt.position.set(DW - 0.015, 1.0, 0.009); doorG.add(bolt);
      jambR.add(fill(box(0.003, 0.11, 0.03, DW + 0.0035, 1.0, 0.01), C.CHROME, p));
      return bolt;
    })();
    // ------------------------------------------------ closer on the door (front cut away) and the arm
    const closerG = new THREE.Group(); scene.add(closerG);
    const armG = new THREE.Group(); scene.add(armG);
    const pc = part('closer'), pa = part('arm');
    const spring = new THREE.Group(), rack = fill(new THREE.BoxGeometry(1, 0.014, 0.014).translate(0.5, 0, 0), C.STEEL, pc), pusher = fill(box(0.008, 0.05, 0.036, 0, 0, 0), C.COPPER, pc);
    {
      const y0 = 1.86, y1 = 1.94, zc = 0.047;
      closerG.add(fill(box(0.28, y1 - y0, 0.006, 0.16, (y0 + y1) / 2, DT / 2 + 0.003), C.ORANGE, pc));
      closerG.add(fill(box(0.28, 0.006, 0.048, 0.16, y1 - 0.003, zc), C.ORANGE, pc));
      closerG.add(fill(box(0.28, 0.006, 0.048, 0.16, y0 + 0.003, zc), C.ORANGE, pc));
      closerG.add(fill(box(0.006, y1 - y0, 0.048, 0.017, (y0 + y1) / 2, zc), C.ORANGE, pc));
      closerG.add(fill(box(0.006, y1 - y0, 0.048, 0.303, (y0 + y1) / 2, zc), C.ORANGE, pc));
      closerG.add(fill(new THREE.CylinderGeometry(0.026, 0.026, 0.074, 18).translate(S_LOC[0], 1.9, S_LOC[1]), C.STEEL, pc, {thresh: 40}));
      closerG.add(fill(new THREE.CylinderGeometry(0.013, 0.013, 0.03, 12).translate(S_LOC[0], 1.945, S_LOC[1]), C.CHROME, pc, {thresh: 40}));
      for (const dy of [-0.014, 0.014]) closerG.add(fill(new THREE.CylinderGeometry(0.006, 0.006, 0.014, 8).rotateZ(Math.PI / 2).translate(0.313, 1.9 + dy, zc), C.COPPER, pc, {thresh: 40}));
      const sg = new THREE.CylinderGeometry(0.02, 0.02, 1, 14).rotateZ(-Math.PI / 2).translate(0.5, 0, 0);
      const sm = fill(sg, C.CHROME, pc, {ink: false});
      const lines = [0.02, 0, 0.02 * 0, 1, 0.02, 0]; // two side lines (top and bottom) + coil rings
      const L2 = [0, 0.02, 0, 1, 0.02, 0, 0, -0.02, 0, 1, -0.02, 0];
      for (let i = 0; i <= 10; i++) for (let j = 0; j < 14; j++) { const a0 = (j / 14) * Math.PI * 2, a1 = ((j + 1) / 14) * Math.PI * 2; L2.push(i / 10, Math.cos(a0) * 0.02, Math.sin(a0) * 0.02, i / 10, Math.cos(a1) * 0.02, Math.sin(a1) * 0.02); }
      addLines(sm, pc, new Float32Array(L2)); void lines;
      spring.add(sm); spring.position.set(0, 1.9, zc);
      closerG.add(spring);
      rack.position.set(S_LOC[0], 1.9, zc); closerG.add(rack);
      pusher.position.set(0.2, 1.9, zc); closerG.add(pusher);
      // shoe on the frame head: back plate on the head face + a tab the forearm pivots on
      const ps = part('arm');
      headG.add(fill(box(0.09, 0.14, 0.01, F_PT[0], 1.99, 0.065), C.STEEL, ps));
      headG.add(fill(box(0.07, 0.01, 0.07, F_PT[0], 1.945, 0.095), C.STEEL, ps));
    }
    const armMesh = () => { const m = fill(new THREE.BoxGeometry(1, 0.012, 0.026).translate(0.5, 0, 0), C.COPPER, pa); armG.add(m); return m; };
    const arm1 = armMesh(), arm2 = armMesh();
    const pin = () => { const m = fill(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 12), C.CHROME, pa, {thresh: 40}); armG.add(m); return m; };
    const pinS = pin(), pinK = pin(), pinF = pin();
    const seg = (m, a, b) => { m.position.set(a[0], 0, a[1]); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); m.scale.x = Math.hypot(b[0] - a[0], b[1] - a[1]); };

    let fp = V(0.3, 1.9, 0.1);
    const HOTC = new THREE.Color('#F2C94C');
    return {
      followPt: () => fp,
      update(pose, {e, ahead}) {
        const th = clamp(pose[0], 0, 90), fire = clamp(pose[1], 0, 1);
        const view = window.SIM?.state?.view;
        headG.visible = headWallG.visible = view !== 'top';
        doorG.position.set(0, 0, -e * 0.9); doorG.rotation.y = th * D;
        closerG.position.set(0, e * 0.55, 0); closerG.rotation.y = th * D;
        armG.position.set(0, ARM_Y + e * 0.55, 0);
        for (const [g, [kx, ky]] of wallBlocks) g.position.set(kx * e * 0.6, ky * e * 0.5, 0);
        jambL.position.x = -e * 0.2; jambR.position.x = e * 0.2;
        const kn = knuckle(th);
        seg(arm1, kn.S, kn.K); seg(arm2, kn.K, kn.F);
        pinS.position.set(kn.S[0], 0, kn.S[1]); pinK.position.set(kn.K[0], 0, kn.K[1]); pinF.position.set(kn.F[0], 0, kn.F[1]);
        fp = V((kn.S[0] + kn.F[0]) / 2, ARM_Y + e * 0.55 - 0.05, (kn.S[1] + kn.K[1] + kn.F[1]) / 3);
        // spring: compressed when the door is open, pusher and rack follow
        const len = 0.13 - 0.04 * (th / 90), xr = 0.294;
        spring.scale.x = len; spring.position.x = xr - len;
        pusher.position.x = xr - len; rack.scale.x = Math.max(0.001, xr - len - S_LOC[0]);
        // latch bolt is pushed in while it rides the strike plate (last ~4 degrees), then pops out
        const c = clamp((3.8 - th) / 0.5, 0, 1) * clamp((th - 0.8) / 0.5, 0, 1);
        boltM.position.x = DW - 0.015 + 0.014 - 0.012 * c;
        // strips swell: 3 mm cold -> 30 mm hot
        const t = lerp(FIRE_T, FIRE_T1, fire);
        const wdt = lerp(0.015, 0.055, fire);              // the char also squeezes out of the gap, front and back
        strips.forEach((s) => { s.m.scale[s.ax] = t; s.m.scale.z = wdt; s.m.material.color.set('#C8B58E').lerp(HOTC, fire); part('seals').base.set(s.m.material, s.m.material.color.clone()); });
        // numbers
        const speed = Math.max(0, (pose[0] - ahead[0]) / 0.06);
        const gap = th > 0.5 ? DW * Math.sin(th * D) * 1000 : GAP * 1000 * (1 - fire);
        const moving = speed > 1.5;
        const active = [];
        if (fire > 0.02 && fire < 0.98 && th < 1) active.push({part: 'seals', label: 'Intumescent strip · swelling'});
        else if (fire >= 0.98) active.push({part: 'seals', label: 'Intumescent strip · gap sealed'});
        else if (moving && th > 15) active.push({part: 'closer', label: 'Closer · spring pushing, valve 1 sets the pace'});
        else if (moving && th > 4) active.push({part: 'closer', label: 'Closer · valve 2 slows the last 15°'});
        else if (moving) active.push({part: 'latch', label: 'Latch · bolt clicking home'});
        else if (th > 80) active.push({part: 'closer', label: 'Closer · spring wound tight'});
        else if (th < 1) active.push({part: 'seals', label: 'Smoke seal · touching the door'});
        const vst = th > 15.5 ? (moving ? 'VALVE 1 · SWEEP' : 'IDLE') : th > 0.5 ? (moving ? 'VALVE 2 · LATCH' : 'IDLE') : 'SHUT';
        return {
          readouts: [[`${Math.round(th)}`, 'door angle, °'], [speed.toFixed(0), 'closing, °/s'], [`${gap < 10 ? gap.toFixed(1) : Math.round(gap)}`, 'gap at edge, mm']],
          meters: [
            {pct: (100 * th) / 90, state: th > 85 ? 'WOUND' : moving ? 'UNWINDING' : th < 1 ? 'RELAXED' : 'HOLD', hot: moving, text: `spring ${Math.round((len) * 1000)} mm long`, right: `${Math.round(th)}° of 90°`},
            {pct: th > 15.5 ? (moving ? 100 : 20) : th > 0.5 ? (moving ? 45 : 10) : 5, state: vst, hot: moving, text: 'oil metered through the valves', right: th > 15.5 ? `${speed.toFixed(0)} °/s` : `${speed.toFixed(0)} °/s`},
            {pct: fire * 100, state: fire > 0.98 ? 'SEALED' : fire > 0.02 ? 'SWELLING' : 'COLD', hot: fire > 0.02 && fire < 0.98, text: `strip ${(t * 1000).toFixed(0)} mm thick`, right: `× ${(t / FIRE_T).toFixed(1)}`},
          ],
          active,
          anchors: {
            door: () => doorG.localToWorld(V(DW * 0.6, 1.2, DT / 2)), frame: () => V(1.0 + e * 0.2, 1.4, 0.06),
            closer: () => closerG.localToWorld(V(0.16, 1.95, 0.05)), arm: () => V(kn.K[0], ARM_Y + e * 0.55, kn.K[1]),
            hinges: () => doorG.localToWorld(V(0, 1.05, 0)), seals: () => V(DW + GAP - 0.01, 1.5, -0.012),
            latch: () => doorG.localToWorld(V(0.8, 1.04, DT / 2 + 0.02)), wall: () => V(-0.4 - e * 0.6, 1.5, 0.07),
          },
        };
      },
    };
  },
});
