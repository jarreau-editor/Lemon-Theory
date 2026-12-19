/* Lemon Theory 3D figure.
   A low-poly, flat-shaded athlete drawn in a three-quarter view. It reuses the
   joint maths and poses from figure.js and moves.js, builds simple 3D shapes
   around the joints, and paints them with a small built-in renderer, so it needs
   no library and works offline. Draws to a canvas in the app, or to SVG for tests. */
(function (root) {
  const F = root.LTFigure || (typeof require === 'function' ? require('./figure.js') : null);
  const COL = {
    skin: [232, 178, 138], shirt: [242, 204, 64], shorts: [52, 62, 60], shoe: [236, 233, 222], sole: [90, 96, 94],
    hair: [58, 44, 34], metal: [190, 198, 196], plate: [70, 78, 80], prop: [120, 136, 130], propDark: [70, 82, 78],
    mat: [64, 96, 84], strap: [242, 204, 64], ball: [140, 104, 72], bench: [96, 110, 106], pad: [40, 44, 46]
  };
  const V = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  };

  // ---- camera: three-quarter view from the front right, slightly above ----
  const YAW = -0.62, YAW_FRONT = -1.2, PITCH = 0.2;
  let cy = Math.cos(YAW), sy = Math.sin(YAW);
  const cp = Math.cos(PITCH), sp = Math.sin(PITCH);
  function useCam(move) { const a = move.view === 'front' ? YAW_FRONT : YAW; cy = Math.cos(a); sy = Math.sin(a); }
  function view(p) {
    const x1 = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy;
    const y2 = p[1] * cp - z1 * sp, z2 = p[1] * sp + z1 * cp;
    return [x1, -y2, z2];
  }
  const LIGHT = V.norm([-0.35, 0.75, 0.55]);

  // ---- primitive builders (push faces into a list) ----
  function face(list, pts, color, center, outward) {
    const vp = pts.map(view);
    const e1 = V.sub(vp[1], vp[0]), e2 = V.sub(vp[2], vp[0]);
    let n = V.norm(V.cross(e1, e2));
    // view space has y down, so flip to a right-handed normal pointing at the viewer
    n = [n[0], -n[1], n[2]];
    const cen = pts.reduce((a, p) => V.add(a, p), [0, 0, 0]).map(v => v / pts.length);
    if (center) { const o = view(V.add(cen, V.sub(cen, center))); const vc = view(cen); const dir = [o[0] - vc[0], -(o[1] - vc[1]), o[2] - vc[2]]; if (V.dot(n, dir) < 0) n = V.mul(n, -1); }
    if (outward) { const vo = view(V.add(cen, outward)); const vc = view(cen); const dir = [vo[0] - vc[0], -(vo[1] - vc[1]), vo[2] - vc[2]]; if (V.dot(n, dir) < 0) n = V.mul(n, -1); }
    if (n[2] < -0.02) return; // facing away
    const shade = 0.52 + 0.5 * Math.max(0, V.dot(n, LIGHT)) + 0.06 * Math.max(0, n[2]);
    const c = color.map(v => Math.min(255, Math.round(v * shade)));
    list.push({ p: vp.map(v => [v[0], v[1]]), d: vp.reduce((a, v) => a + v[2], 0) / vp.length, c: `rgb(${c[0]},${c[1]},${c[2]})` });
  }
  function basis(d) {
    const ref = Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0];
    const u = V.norm(V.cross(d, ref)); const v = V.cross(d, u);
    return [u, v];
  }
  function prism(list, A, B, ra, rb, color, n) {
    n = n || 7; const d = V.norm(V.sub(B, A)); const [u, v] = basis(d);
    const ring = (C, r) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return V.add(C, V.add(V.mul(u, Math.cos(t) * r), V.mul(v, Math.sin(t) * r))); });
    const a = ring(A, ra), b = ring(B, rb), mid = V.lerp(A, B, 0.5);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(list, [a[i], a[j], b[j], b[i]], color, mid); }
    face(list, b.slice().reverse(), color, mid); face(list, a, color, mid);
  }
  const ICO = (() => {
    const t = (1 + Math.sqrt(5)) / 2;
    const v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(V.norm);
    const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const tris = f.map(x => x.map(i => v[i]));
    // one subdivision for a rounder head
    const sub = []; tris.forEach(([a, b, c]) => { const ab = V.norm(V.lerp(a, b, .5)), bc = V.norm(V.lerp(b, c, .5)), ca = V.norm(V.lerp(c, a, .5)); sub.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); });
    return { low: tris, high: sub };
  })();
  function ball(list, C, r, color, hi, sx, sy2, sz, colorFn) {
    (hi ? ICO.high : ICO.low).forEach(tri => {
      const pts = tri.map(p => [C[0] + p[0] * r * (sx || 1), C[1] + p[1] * r * (sy2 || 1), C[2] + p[2] * r * (sz || 1)]);
      const cen = tri.reduce((a, p) => V.add(a, p), [0, 0, 0]);
      face(list, pts, colorFn ? colorFn(V.norm(cen)) : color, C);
    });
  }
  function box(list, C, ax, ay, az, color) {
    // C centre; ax, ay, az are half-extent vectors
    const P = (i, j, k) => V.add(C, V.add(V.mul(ax, i), V.add(V.mul(ay, j), V.mul(az, k))));
    const q = [[[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1]]];
    q.forEach(f => face(list, f.map(x => P(...x)), color, C));
  }
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];

  // ---- from 2D joints to 3D points ----
  const to3 = (p, z) => [(p[0] - 100) / 10, (F.GROUND - p[1]) / 10, z || 0];

  function bodyFaces(move, ms) {
    useCam(move);
    const pose = F.poseAt(move, ms);
    const front = move.view === 'front';
    const j = F.place(front ? F.frontJoints(pose) : F.sideJoints(pose, true), move);
    const list = [];
    let P;
    if (!front) {
      const zA = 1.3, zL = 0.62;
      P = {
        hip: to3(j.hip), sh: to3(j.sh), head: to3(j.headC),
        shN: to3(j.sh, zA), elN: to3(j.elN, zA), haN: to3(j.haN, zA), shF: to3(j.shF, -zA), elF: to3(j.elF, -zA), haF: to3(j.haF, -zA),
        hipN: to3(j.hip, zL), knN: to3(j.knN, zL), anN: to3(j.anN, zL), toN: to3(j.toN, zL), hipF: to3(j.hipF, -zL), knF: to3(j.knF, -zL), anF: to3(j.anF, -zL), toF: to3(j.toF, -zL)
      };
    } else {
      const cx = j.hip[0];
      const lat = p => [(cx - 100) / 10, (F.GROUND - p[1]) / 10, (p[0] - cx) / 10];
      P = {
        hip: lat(j.hip), sh: lat(j.sh), head: lat(j.headC),
        shN: lat(j.shN), elN: lat(j.elN), haN: lat(j.haN), shF: lat(j.shF), elF: lat(j.elF), haF: lat(j.haF),
        hipN: lat(j.hipN), knN: lat(j.knN), anN: lat(j.anN), toN: V.add(lat(j.anN), [0.8, -0.1, 0]), hipF: lat(j.hipF), knF: lat(j.knF), anF: lat(j.anF), toF: V.add(lat(j.anF), [0.8, -0.1, 0])
      };
    }
    // torso: tapered, flattened shape from hips to shoulders
    const up = V.norm(V.sub(P.sh, P.hip));
    const lateral = Z, depth = V.norm(V.cross(up, lateral));
    const ring = (C, wz, wd) => Array.from({ length: 8 }, (_, i) => { const t = (i + .5) / 8 * Math.PI * 2; return V.add(C, V.add(V.mul(lateral, Math.cos(t) * wz), V.mul(depth, Math.sin(t) * wd))); });
    const waist = V.lerp(P.hip, P.sh, 0.45), chest = V.lerp(P.hip, P.sh, 0.92);
    const r0 = ring(V.lerp(P.hip, P.sh, -0.05), 0.98, 0.6), r1 = ring(waist, 0.92, 0.62), r2 = ring(chest, 1.28, 0.7), r3 = ring(V.lerp(P.hip, P.sh, 1.06), 0.7, 0.5);
    const mid = V.lerp(P.hip, P.sh, 0.5);
    const strip = (a, b, col) => { for (let i = 0; i < 8; i++) { const k = (i + 1) % 8; face(list, [a[i], a[k], b[k], b[i]], col, mid); } };
    strip(r0, r1, COL.shorts); strip(r1, r2, COL.shirt); strip(r2, r3, COL.shirt);
    face(list, r3.slice().reverse(), COL.shirt, mid); face(list, r0, COL.shorts, mid);
    // neck and head (hair on the top and back)
    const neckTop = V.lerp(P.sh, P.head, 0.55);
    prism(list, V.lerp(P.hip, P.sh, 1.02), neckTop, 0.36, 0.34, COL.skin, 6);
    const fwd = front ? X : V.norm(V.cross(up, lateral));
    const headUp = V.norm(V.sub(P.head, P.sh));
    ball(list, P.head, 0.82, COL.skin, true, 0.95, 1.05, 0.9, nrm => (V.dot(nrm, headUp) > 0.25 || V.dot(nrm, fwd) < -0.35) && V.dot(nrm, fwd) < 0.45 ? COL.hair : COL.skin);
    // legs: shorts on the upper thigh, skin below, shoes
    const leg = (hp, kn, an, to) => {
      const k1 = V.lerp(hp, kn, 0.6);
      prism(list, hp, k1, 0.62, 0.55, COL.shorts, 7);
      prism(list, k1, kn, 0.5, 0.42, COL.skin, 7);
      ball(list, kn, 0.42, COL.skin);
      prism(list, kn, an, 0.42, 0.3, COL.skin, 7);
      const f = V.norm(V.sub(to, an)), side = Z, upv = V.norm(V.cross(side, f));
      box(list, V.add(V.lerp(an, to, 0.5), V.mul(upv, -0.05)), V.mul(f, 0.62), V.mul(upv, 0.2), V.mul(side, 0.24), COL.shoe);
    };
    const arm = (sh, el, ha) => {
      ball(list, sh, 0.5, COL.shirt);
      const s1 = V.lerp(sh, el, 0.42);
      prism(list, sh, s1, 0.48, 0.42, COL.shirt, 7);
      prism(list, s1, el, 0.36, 0.32, COL.skin, 7);
      ball(list, el, 0.32, COL.skin);
      prism(list, el, ha, 0.32, 0.25, COL.skin, 7);
      ball(list, ha, 0.27, COL.skin);
    };
    // order doesn't matter (painter sorts), but build all pieces
    leg(P.hipF, P.knF, P.anF, P.toF); leg(P.hipN, P.knN, P.anN, P.toN);
    arm(P.shF, P.elF, P.haF); arm(P.shN, P.elN, P.haN);
    // held equipment
    const props = move.props || [];
    const db = (c, axis) => { const a = V.norm(axis); prism(list, V.add(c, V.mul(a, -0.55)), V.add(c, V.mul(a, 0.55)), 0.1, 0.1, COL.metal, 5); prism(list, V.add(c, V.mul(a, -0.75)), V.add(c, V.mul(a, -0.45)), 0.38, 0.38, COL.plate, 6); prism(list, V.add(c, V.mul(a, 0.45)), V.add(c, V.mul(a, 0.75)), 0.38, 0.38, COL.plate, 6); };
    if (props.includes('db2')) { db(P.haN, Z); db(P.haF, Z); }
    if (props.includes('db') || props.includes('db1')) db(P.haN, Z);
    if (props.includes('gob')) db(V.lerp(P.haN, P.haF, 0.5), Y);
    if (props.includes('kb')) { const c = props.includes('twohand') ? V.lerp(P.haN, P.haF, 0.5) : P.haN; ball(list, V.add(c, [0, -0.75, 0]), 0.6, COL.plate); prism(list, V.add(c, [0, -0.3, -0.25]), V.add(c, [0, -0.3, 0.25]), 0.1, 0.1, COL.plate, 5); }
    if (props.includes('ball')) ball(list, V.lerp(P.haN, P.haF, 0.5), 0.75, COL.ball);
    if (props.includes('trx')) { const top = to3(move.trxTop || [182, 8]); prism(list, top, P.haN, 0.07, 0.07, COL.strap, 4); prism(list, top, P.haF, 0.07, 0.07, COL.strap, 4); }
    if (props.includes('miniband')) prism(list, V.lerp(P.knN, P.anN, .4), V.lerp(P.knF, P.anF, .4), 0.08, 0.08, [224, 122, 79], 4);
    return { list, P, j };
  }

  function sceneFaces(move, j, P) {
    const list = []; const props = move.props || [];
    if (props.includes('mat')) { const xs = [P.head, P.haN, P.haF, P.toN, P.toF, P.anN, P.anF, P.hip].map(q => q[0]); const cx = (Math.min(...xs) + Math.max(...xs)) / 2, hw = Math.max(4.2, (Math.max(...xs) - Math.min(...xs)) / 2 + 1.2); box(list, [cx, 0.04, 0], V.mul(X, hw), V.mul(Y, 0.05), V.mul(Z, 1.9), COL.mat); }
    if (props.includes('bench')) { const y = (F.GROUND - (move.benchY || 112)) / 10, x0 = ((move.benchX || 52) - 100) / 10, w = (move.benchW || 70) / 10; box(list, [x0 + w / 2, y - 0.3, 0], V.mul(X, w / 2), V.mul(Y, 0.3), V.mul(Z, 1.1), COL.pad); box(list, [x0 + w / 2, (y - 0.6) / 2, 0], V.mul(X, w / 2 - 0.6), V.mul(Y, (y - 0.6) / 2), V.mul(Z, 0.25), COL.bench); }
    if (props.includes('benchBack')) { const x = ((move.benchX || 78) - 100) / 10, y = (F.GROUND - (move.benchY || 108)) / 10; box(list, [x - 0.9, y - 0.35, 0], V.mul(X, 2.1), V.mul(Y, 0.3), V.mul(Z, 1.1), COL.pad); box(list, [x - 0.9, (y - 0.6) / 2, 0], V.mul(X, 1.2), V.mul(Y, (y - 0.6) / 2), V.mul(Z, 0.25), COL.bench); const b = V.norm([-0.2, 1, 0]); box(list, V.add([x - 3.1, y + 2.2, 0], [0, 0, 0]), V.mul(V.norm([1, 0.2, 0]), 0.3), V.mul(b, 2.4), V.mul(Z, 1.0), COL.pad); }
    if (props.includes('step')) { const x = ((move.stepX || 120) - 100) / 10 + 1.7; box(list, [x, 1.0, 0], V.mul(X, 1.7), V.mul(Y, 1.0), V.mul(Z, 1.6), COL.prop); }
    if (props.includes('wall')) box(list, [8.2, 6, 0], V.mul(X, 0.5), V.mul(Y, 6), V.mul(Z, 4), COL.propDark);
    if (move.overlay && move.label === 'Wall push-up') { const hx = Math.max(P.haN[0], P.haF[0]) + 0.75; box(list, [hx, 5.5, 0], V.mul(X, 0.4), V.mul(Y, 5.5), V.mul(Z, 3.4), COL.propDark); }
    if (props.includes('rower')) {
      box(list, [0.5, 0.45, 0], V.mul(X, 8.2), V.mul(Y, 0.12), V.mul(Z, 0.45), COL.propDark);
      prism(list, [7.2, 2.2, -0.9], [7.2, 2.2, 0.9], 1.5, 1.5, COL.prop, 10);
      box(list, [V.add(P.hip, [0, 0, 0])[0], 0.85, 0], V.mul(X, 1.1), V.mul(Y, 0.15), V.mul(Z, 0.9), COL.pad);
      box(list, [3.9, 1.4, 0], V.mul(X, 0.15), V.mul(Y, 0.9), V.mul(Z, 1.0), COL.prop);
      prism(list, [6.0, 2.2, 0], V.lerp(P.haN, P.haF, 0.5), 0.05, 0.05, COL.metal, 4);
    }
    if (props.includes('tread')) {
      box(list, [-0.5, 0.35, 0], V.mul(X, 7.2), V.mul(Y, 0.35), V.mul(Z, 1.9), COL.propDark);
      box(list, [-0.5, 0.72, 0], V.mul(X, 6.6), V.mul(Y, 0.03), V.mul(Z, 1.5), COL.pad);
      prism(list, [6.4, 0.7, 1.7], [7.6, 9.5, 1.7], 0.18, 0.18, COL.prop, 5); prism(list, [6.4, 0.7, -1.7], [7.6, 9.5, -1.7], 0.18, 0.18, COL.prop, 5);
      box(list, [7.6, 9.8, 0], V.mul(X, 0.5), V.mul(Y, 0.6), V.mul(Z, 2.0), COL.prop);
    }
    if (props.includes('bike')) {
      prism(list, [1.2, 2.6, -0.5], [1.2, 2.6, 0.5], 1.4, 1.4, COL.prop, 10);
      prism(list, [-2.8, 0.2, 0], [3.0, 0.2, 0], 0.25, 0.25, COL.propDark, 5);
      prism(list, [-0.4, 0.2, 0], [0.4, 4.4, 0], 0.22, 0.22, COL.prop, 5);
      prism(list, [2.6, 0.2, 0], [2.6, 5.6, 0], 0.22, 0.22, COL.prop, 5);
      box(list, [0.3, 4.6, 0], V.mul(X, 0.9), V.mul(Y, 0.15), V.mul(Z, 0.45), COL.pad);
      prism(list, [2.6, 5.6, -1.0], [2.6, 5.6, 1.0], 0.14, 0.14, COL.metal, 5);
    }
    if (props.includes('strider')) {
      box(list, [0.2, 0.25, 0], V.mul(X, 5.6), V.mul(Y, 0.25), V.mul(Z, 1.4), COL.propDark);
      prism(list, [4.6, 0.4, 0], [4.9, 9.0, 0], 0.25, 0.25, COL.prop, 5);
      prism(list, [4.9, 9.0, -1.2], [4.9, 9.0, 1.2], 0.12, 0.12, COL.metal, 5);
      prism(list, [4.0, 1.5, -0.6], [4.0, 1.5, 0.6], 1.1, 1.1, COL.prop, 10);
    }
    return list;
  }

  function frame(move, ms) {
    const b = bodyFaces(move, ms);
    const all = sceneFaces(move, b.j, b.P).concat(b.list);
    all.sort((a, c) => a.d - c.d);
    return all;
  }

  // Fit: sample the loop and find the screen box of everything drawn.
  function fit(move) {
    if (move._fit3) return move._fit3;
    const total = move.frames.reduce((a, x) => a + (x.d || 700) + (x.hold || 0), 0);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < 10; i++) {
      for (const f of bodyFaces(move, total * i / 10).list) for (const p of f.p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    }
    const big = (move.props || []).some(p => ['rower', 'tread', 'bike', 'strider', 'bench', 'benchBack', 'step', 'wall', 'mat'].includes(p));
    if (big) { const b = bodyFaces(move, 0); for (const f of sceneFaces(move, b.j, b.P)) for (const p of f.p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } }
    const pad = 0.8; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad + 0.4;
    let w = x1 - x0, h = y1 - y0;
    if (w / h > 4 / 3) { const nh = w * 3 / 4; y0 -= (nh - h) / 2; h = nh; } else { const nw = h * 4 / 3; x0 -= (nw - w) / 2; w = nw; }
    move._fit3 = [x0, y0, w, h];
    return move._fit3;
  }
  function shadow(move) {
    const g = view([0, 0, 0]);
    return g;
  }

  function toSVG(move, ms, size) {
    const [x0, y0, w, h] = fit(move);
    const faces = frame(move, ms);
    const sh = view([0, 0, 0]);
    let s = `<ellipse cx="${sh[0]}" cy="${sh[1]}" rx="${w * 0.28}" ry="${w * 0.06}" fill="#000" opacity=".22"/>`;
    for (const f of faces) s += `<path d="M${f.p.map(p => p[0].toFixed(3) + ' ' + p[1].toFixed(3)).join('L')}Z" fill="${f.c}" stroke="${f.c}" stroke-width="0.04" stroke-linejoin="round"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${w} ${h}" width="${size ? size[0] : 400}" height="${size ? size[1] : 300}">${s}</svg>`;
  }

  function drawCanvas(ctx, move, ms, W, H) {
    const [x0, y0, w, h] = fit(move);
    const k = Math.min(W / w, H / h);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.setTransform(k, 0, 0, k, (W - w * k) / 2 - x0 * k, (H - h * k) / 2 - y0 * k);
    const sh = view([0, 0, 0]);
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(sh[0], sh[1], w * 0.28, w * 0.06, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineJoin = 'round'; ctx.lineWidth = 0.035;
    for (const f of frame(move, ms)) {
      ctx.beginPath(); ctx.moveTo(f.p[0][0], f.p[0][1]);
      for (let i = 1; i < f.p.length; i++) ctx.lineTo(f.p[i][0], f.p[i][1]);
      ctx.closePath(); ctx.fillStyle = f.c; ctx.strokeStyle = f.c; ctx.fill(); ctx.stroke();
    }
  }

  // Browser animator: one loop for every visible canvas.
  const live = new Set(); let raf = 0, paused = false;
  function loop(now) {
    raf = 0; if (paused) return;
    for (const it of live) {
      if (!it.c.isConnected) { live.delete(it); continue; }
      const r = it.c.getBoundingClientRect(); if (!r.width) continue;
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
      if (it.c.width !== W || it.c.height !== H) { it.c.width = W; it.c.height = H; }
      drawCanvas(it.ctx, it.move, now - it.t0, W, H);
    }
    if (live.size) raf = requestAnimationFrame(loop);
  }
  function mount(el, move) {
    el.innerHTML = '';
    const c = document.createElement('canvas'); c.className = 'fig3d'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', (move.label || '') + ' demonstration');
    c.style.width = '100%'; c.style.height = '100%'; c.style.display = 'block';
    el.appendChild(c);
    let ctx = null; try { ctx = c.getContext('2d'); } catch (e) { ctx = null; }
    if (!ctx && root.LTFigure) return root.LTFigure.mount(el, move);
    const it = { c, ctx, move, t0: performance.now() };
    live.add(it); if (!raf) raf = requestAnimationFrame(loop);
    return it;
  }
  function setPaused(v) { paused = v; if (!v && !raf && live.size) raf = requestAnimationFrame(loop); }

  const api = { toSVG, drawCanvas, mount, setPaused, frame };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LTFigure3D = api;
})(typeof window !== 'undefined' ? window : globalThis);
