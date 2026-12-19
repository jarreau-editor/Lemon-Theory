/* Lemon Theory figure engine.
   Draws a clean vector athlete from joint angles, so every frame keeps
   real limb lengths. Works in the browser (window.LTFigure) and in Node
   (module.exports) so poses can be checked as still images.

   Side view, figure faces right (+x). Angles are in degrees.
   Absolute angles: 0 = pointing straight down, 90 = pointing forward (+x),
   180 = straight up, -90 = pointing backward.
   Pose fields (all optional, defaults = standing tall):
     lean  torso lean forward from upright (0 upright, 90 face-down horizontal,
           -90 lying on the back)
     head  extra head tilt (+ = chin down / toward front)
     sN sF upper-arm absolute angle (near / far arm)
     eN eF elbow bend (0 straight, + bends forearm toward the front)
     hN hF thigh absolute angle (0 down, 90 knee straight out in front)
     kN kF knee bend (0 straight, + folds shin backward)
     aN aF ankle (+ points toes down)
     lift  raise whole body (px), for skips and jumps
   Front view (view:'front') uses the same fields but limbs open sideways:
     sN/sF arm angle away from the body, hN/hF thigh angle away from the body,
     kN/kF knee bend, lean = sideways shift of the torso (px). */
(function (root) {
  const L = { torso: 34, neck: 5, head: 7.6, upper: 17, fore: 15.5, thigh: 23, shin: 21.5, foot: 9 };
  const W = { torso: 15, upper: 7.4, fore: 6.2, thigh: 10, shin: 7.6, foot: 5 };
  const C = {
    skin: '#e9b48a', skinFar: '#c48d66', shirt: '#f2d046', shirtShade: '#d4ae2c',
    shorts: '#3c4a47', shortsFar: '#2b3634', shoe: '#f4f1e6', shoeFar: '#bdbab0',
    hair: '#3a2e25', metal: '#cfd6d2', metalDark: '#7f8b87', prop: '#7d8f88',
    propLight: '#a9b8b1', propDark: '#4d5c57', strap: '#f2d046'
  };
  const GROUND = 140;
  const rad = d => d * Math.PI / 180;
  const vec = (a, l) => [Math.sin(rad(a)) * l, Math.cos(rad(a)) * l];
  const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  const DEF = { lean: 0, head: 0, sN: 4, eN: 10, sF: -4, eF: 10, hN: 0, kN: 0, hF: 0, kF: 0, aN: 0, aF: 0, lift: 0 };

  function sideJoints(p, flat) {
    const q = Object.assign({}, DEF, p);
    const hip = [0, 0];
    const tA = 180 - q.lean;
    const sh = add(hip, vec(tA, L.torso));
    const headC = add(sh, vec(tA + q.head, L.neck + L.head));
    const fwd = [-Math.cos(rad(tA)), Math.sin(rad(tA))];
    const far = flat ? [0, 0] : [-2.5, -1.5];
    const shF = add(sh, far), hipF = add(hip, far);
    const elN = add(sh, vec(q.sN, L.upper)), haN = add(elN, vec(q.sN + q.eN, L.fore));
    const elF = add(shF, vec(q.sF, L.upper)), haF = add(elF, vec(q.sF + q.eF, L.fore));
    const knN = add(hip, vec(q.hN, L.thigh)), anN = add(knN, vec(q.hN - q.kN, L.shin));
    const knF = add(hipF, vec(q.hF, L.thigh)), anF = add(knF, vec(q.hF - q.kF, L.shin));
    const toN = add(anN, vec(q.hN - q.kN + 90 + q.aN, L.foot));
    const toF = add(anF, vec(q.hF - q.kF + 90 + q.aF, L.foot));
    return { view: 'side', q, hip, sh, shF, hipF, headC, fwd, tA, elN, haN, elF, haF, knN, anN, knF, anF, toN, toF };
  }

  function frontJoints(p) {
    const q = Object.assign({}, DEF, { sN: 8, sF: 8, eN: 0, eF: 0 }, p);
    // near = figure's right side, drawn on the viewer's left (-x)
    const hip = [q.lean * 0.3, 0];
    const sh = [q.lean, -L.torso];
    const headC = [q.lean * 1.15, -L.torso - L.neck - L.head];
    const shN = add(sh, [-11, 1]), shF = add(sh, [11, 1]);
    const hipN = add(hip, [-6, 0]), hipF = add(hip, [6, 0]);
    const elN = add(shN, vec(-q.sN, L.upper)), haN = add(elN, vec(-q.sN - q.eN, L.fore));
    const elF = add(shF, vec(q.sF, L.upper)), haF = add(elF, vec(q.sF + q.eF, L.fore));
    const knN = add(hipN, vec(-q.hN, L.thigh)), anN = add(knN, vec(-q.hN + q.kN * 0.35, L.shin));
    const knF = add(hipF, vec(q.hF, L.thigh)), anF = add(knF, vec(q.hF - q.kF * 0.35, L.shin));
    const toN = add(anN, [-6, 1]), toF = add(anF, [6, 1]);
    return { view: 'front', q, hip, sh, shN, shF, hipN, hipF, headC, elN, haN, elF, haF, knN, anN, knF, anF, toN, toF };
  }

  function point(j, name) {
    if (name === 'ankleLow') return j.anN[1] >= j.anF[1] ? j.anN : j.anF;
    if (name === 'handMid') return [(j.haN[0] + j.haF[0]) / 2, (j.haN[1] + j.haF[1]) / 2];
    if (name === 'ankleMid') return [(j.anN[0] + j.anF[0]) / 2, (j.anN[1] + j.anF[1]) / 2];
    const map = { hip: j.hip, shoulder: j.sh, handN: j.haN, handF: j.haF, ankleN: j.anN, ankleF: j.anF, kneeN: j.knN, kneeF: j.knF, toeN: j.toN, toeF: j.toF, head: j.headC, elbowN: j.elN, elbowF: j.elF };
    return map[name] || j.anF;
  }

  function place(j, move) {
    const a = point(j, move.anchor || 'ankleLow');
    const at = move.at || [100, GROUND - 2];
    const dx = at[0] - a[0], dy = at[1] - a[1] - (j.q.lift || 0);
    const out = {};
    for (const k in j) {
      const v = j[k];
      out[k] = Array.isArray(v) && v.length === 2 && typeof v[0] === 'number' && k !== 'fwd' ? [v[0] + dx, v[1] + dy] : v;
    }
    return out;
  }

  const f = n => Math.round(n * 10) / 10;
  const seg = (a, b, w, c) => `<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const limb = (a, b, c, w1, w2, color) => seg(a, b, w1, color) + seg(b, c, w2, color);

  function dumbbell(at, ang, color) {
    const [x, y] = at, a = rad(ang);
    const ux = Math.cos(a), uy = Math.sin(a);
    const p = (d) => [x + ux * d, y + uy * d];
    return seg(p(-6), p(6), 2.6, C.metalDark) + seg(p(-7.5), p(-4.5), 6.5, color || C.metal) + seg(p(4.5), p(7.5), 6.5, color || C.metal);
  }
  function kettlebell(at) {
    const [x, y] = at;
    return `<circle cx="${f(x)}" cy="${f(y + 8)}" r="6.5" fill="${C.metal}"/><path d="M${f(x - 4)} ${f(y + 3)}Q${f(x)} ${f(y - 4)} ${f(x + 4)} ${f(y + 3)}" stroke="${C.metalDark}" stroke-width="2.2" fill="none"/>`;
  }

  function drawFigure(j, move) {
    const props = move.props || [];
    let s = '';
    const hold = props.find(x => ['db', 'db2', 'db1', 'gob', 'kb', 'kb2', 'ball', 'plate'].includes(x));
    if (j.view === 'side') {
      const foreAng = (el, ha) => Math.atan2(ha[1] - el[1], ha[0] - el[0]) * 180 / Math.PI;
      // far limbs
      const thMidF = [j.hipF[0] * 0.45 + j.knF[0] * 0.55, j.hipF[1] * 0.45 + j.knF[1] * 0.55];
      s += seg(j.hipF, j.knF, W.thigh, C.shortsFar) + seg(thMidF, j.knF, W.thigh - 1, C.skinFar) + seg(j.knF, j.anF, W.shin, C.skinFar);
      s += seg(j.anF, j.toF, W.foot, C.shoeFar);
      if (hold === 'db2' || hold === 'kb2') s += hold === 'db2' ? dumbbell(j.haF, foreAng(j.elF, j.haF) + 90, C.metalDark) : kettlebell(j.haF);
      s += limb(j.shF, j.elF, j.haF, W.upper, W.fore, C.skinFar);
      // torso
      s += seg(j.hip, j.sh, W.torso, C.shirt);
      const mid = [(j.hip[0] + j.sh[0]) / 2, (j.hip[1] + j.sh[1]) / 2];
      s += seg(j.hip, mid, W.torso - 4, C.shirtShade);
      // shorts on near hip + near leg
      s += seg(j.hip, j.knN, W.thigh + 1, C.shorts);
      s += seg(j.knN, j.anN, W.shin, C.skin);
      const thighMid = [j.hip[0] * 0.45 + j.knN[0] * 0.55, j.hip[1] * 0.45 + j.knN[1] * 0.55];
      s += seg(thighMid, j.knN, W.thigh - 1, C.skin);
      s += seg(j.anN, j.toN, W.foot + 0.6, C.shoe);
      // head
      const hc = j.headC, fw = j.fwd;
      s += seg(j.sh, [j.sh[0] + (hc[0] - j.sh[0]) * 0.45, j.sh[1] + (hc[1] - j.sh[1]) * 0.45], 6, C.skinFar);
      s += `<circle cx="${f(hc[0])}" cy="${f(hc[1])}" r="${L.head}" fill="${C.skin}"/>`;
      // hair: a cap on the back and top of the head, face circle redrawn in front
      const up = [(hc[0] - j.sh[0]) / (L.neck + L.head), (hc[1] - j.sh[1]) / (L.neck + L.head)];
      s += `<circle cx="${f(hc[0] - fw[0] * 1.8 + up[0] * 0.8)}" cy="${f(hc[1] - fw[1] * 1.8 + up[1] * 0.8)}" r="${L.head - 0.6}" fill="${C.hair}"/>`;
      s += `<circle cx="${f(hc[0] + fw[0] * 1.5 - up[0] * 0.9)}" cy="${f(hc[1] + fw[1] * 1.5 - up[1] * 0.9)}" r="${L.head - 1.3}" fill="${C.skin}"/>`;
      // near arm + weights
      if (hold === 'gob' || hold === 'ball' || hold === 'kb' && props.includes('twohand')) {
        const m = point(j, 'handMid');
        if (hold === 'ball') s += `<circle cx="${f(m[0])}" cy="${f(m[1])}" r="8" fill="#8a6a4a" stroke="#5b4430" stroke-width="1.5"/>`;
        else if (hold === 'kb') s += kettlebell([m[0], m[1] - 6]);
        else s += dumbbell(m, foreAng(j.elN, j.haN) + 90);
      }
      s += limb(j.sh, j.elN, j.haN, W.upper + 0.4, W.fore, C.skin);
      s += seg(j.sh, [j.sh[0] + (j.elN[0] - j.sh[0]) * 0.42, j.sh[1] + (j.elN[1] - j.sh[1]) * 0.42], W.upper + 2.2, C.shirt);
      if (hold === 'db' || hold === 'db2' || hold === 'db1') s += dumbbell(j.haN, foreAng(j.elN, j.haN) + 90);
      if ((hold === 'kb' && !props.includes('twohand')) || hold === 'kb2') s += kettlebell(j.haN);
    } else {
      // front view: both sides visible, drawn symmetrically
      s += seg(j.hipN, j.knN, W.thigh, C.shorts) + seg(j.knN, j.anN, W.shin, C.skin) + seg(j.anN, j.toN, W.foot, C.shoe);
      s += seg(j.hipF, j.knF, W.thigh, C.shorts) + seg(j.knF, j.anF, W.shin, C.skin) + seg(j.anF, j.toF, W.foot, C.shoe);
      const thN = [j.hipN[0] * 0.45 + j.knN[0] * 0.55, j.hipN[1] * 0.45 + j.knN[1] * 0.55];
      const thF = [j.hipF[0] * 0.45 + j.knF[0] * 0.55, j.hipF[1] * 0.45 + j.knF[1] * 0.55];
      s += seg(thN, j.knN, W.thigh - 1, C.skin) + seg(thF, j.knF, W.thigh - 1, C.skin);
      s += `<path d="M${f(j.shN[0])} ${f(j.shN[1] - 2)}L${f(j.shF[0])} ${f(j.shF[1] - 2)}L${f(j.hipF[0] + 1)} ${f(j.hip[1] + 2)}L${f(j.hipN[0] - 1)} ${f(j.hip[1] + 2)}Z" fill="${C.shirt}" stroke="${C.shirt}" stroke-width="5" stroke-linejoin="round"/>`;
      s += seg(j.sh, [j.headC[0], j.headC[1] + 5], 6, C.skinFar);
      s += `<circle cx="${f(j.headC[0])}" cy="${f(j.headC[1])}" r="${L.head}" fill="${C.skin}"/>`;
      s += `<path d="M${f(j.headC[0] - L.head)} ${f(j.headC[1] - 1)}A${L.head} ${L.head} 0 0 1 ${f(j.headC[0] + L.head)} ${f(j.headC[1] - 1)}Q${f(j.headC[0])} ${f(j.headC[1] - 5)} ${f(j.headC[0] - L.head)} ${f(j.headC[1] - 1)}Z" fill="${C.hair}"/>`;
      if (hold === 'gob') s += dumbbell([(j.haN[0] + j.haF[0]) / 2, (j.haN[1] + j.haF[1]) / 2 - 2], 90);
      if (hold === 'ball') s += `<circle cx="${f((j.haN[0] + j.haF[0]) / 2)}" cy="${f((j.haN[1] + j.haF[1]) / 2)}" r="8" fill="#8a6a4a"/>`;
      s += limb(j.shN, j.elN, j.haN, W.upper, W.fore, C.skin) + limb(j.shF, j.elF, j.haF, W.upper, W.fore, C.skin);
      s += seg(j.shN, [j.shN[0] + (j.elN[0] - j.shN[0]) * 0.4, j.shN[1] + (j.elN[1] - j.shN[1]) * 0.4], W.upper + 2, C.shirt);
      s += seg(j.shF, [j.shF[0] + (j.elF[0] - j.shF[0]) * 0.4, j.shF[1] + (j.elF[1] - j.shF[1]) * 0.4], W.upper + 2, C.shirt);
      if (hold === 'db2') s += dumbbell(j.haN, 0) + dumbbell(j.haF, 0);
      if (hold === 'band') s += seg(j.anN, j.anF, 3, '#e07a4f');
    }
    return s;
  }

  function strapFor(j, move) {
    if (!(move.props || []).includes('trx')) return '';
    const top = move.trxTop || [40, 6];
    const m = point(j, 'handMid');
    return seg(top, j.haF, 2.2, C.metalDark) + seg(top, j.haN, 2.6, C.strap) + seg([top[0] - 6, top[1]], [top[0] + 6, top[1]], 5, C.propDark);
  }
  function bandFor(j, move) {
    if (!(move.props || []).includes('miniband')) return '';
    const a = [j.knN[0] * 0.6 + j.anN[0] * 0.4, j.knN[1] * 0.6 + j.anN[1] * 0.4];
    const b = [j.knF[0] * 0.6 + j.anF[0] * 0.4, j.knF[1] * 0.6 + j.anF[1] * 0.4];
    return seg(a, b, 3, '#e07a4f');
  }

  // Static scenery behind the figure
  function scenery(move) {
    const props = move.props || [];
    let s = `<ellipse cx="100" cy="${GROUND + 2}" rx="70" ry="4" fill="#000" opacity=".18"/>`;
    const g = (d, w, c) => `<path d="${d}" stroke="${c || C.prop}" stroke-width="${w || 4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (props.includes('mat')) s += `<rect x="38" y="${GROUND - 1}" width="124" height="4" rx="2" fill="#4c6b5f"/>`;
    if (props.includes('bench')) { const y = move.benchY || 112, x0 = move.benchX || 52, x1 = x0 + (move.benchW || 70); s += `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="7" rx="3" fill="${C.propLight}"/>` + g(`M${x0 + 8} ${y + 7}V${GROUND}M${x1 - 8} ${y + 7}V${GROUND}`, 4, C.propDark); }
    if (props.includes('benchBack')) { const x = move.benchX || 78, y = move.benchY || 108; s += `<rect x="${x - 30}" y="${y}" width="44" height="7" rx="3" fill="${C.propLight}"/>` + g(`M${x - 25} ${y + 7}V${GROUND}M${x + 8} ${y + 7}V${GROUND}`, 4, C.propDark) + g(`M${x - 32} ${y + 2}L${x - 40} ${y - 44}`, 8, C.propLight); }
    if (props.includes('step')) { const x = move.stepX || 120; s += `<rect x="${x}" y="${GROUND - 20}" width="34" height="20" rx="3" fill="${C.propLight}" stroke="${C.propDark}" stroke-width="2"/>`; }
    if (props.includes('rower')) s += g(`M20 ${GROUND - 6}H185`, 5, C.propDark) + g(`M28 ${GROUND - 6}l-8 8M178 ${GROUND - 6}l8 8`, 4, C.propDark) + `<circle cx="172" cy="${GROUND - 22}" r="15" fill="${C.propDark}" stroke="${C.propLight}" stroke-width="3"/>` + g(`M150 ${GROUND - 12}l8 -6`, 4, C.prop);
    if (props.includes('tread')) s += g(`M22 ${GROUND - 2}H168l10 -8`, 6, C.propDark) + g(`M170 ${GROUND - 10}L184 50h-16`, 5, C.prop) + g(`M150 70h34`, 4, C.propLight);
    if (props.includes('bike')) s += g(`M70 ${GROUND}h70M96 ${GROUND}l10 -40M130 ${GROUND}l-8 -50h14M98 98h14`, 5, C.prop) + `<circle cx="120" cy="${GROUND - 26}" r="14" fill="none" stroke="${C.propDark}" stroke-width="4"/>`;
    if (props.includes('strider')) s += g(`M50 ${GROUND}h110M140 ${GROUND}l6 -86l-10 -6`, 5, C.prop) + `<circle cx="140" cy="${GROUND - 16}" r="13" fill="${C.propDark}"/>`;
    if (props.includes('wall')) s += `<rect x="168" y="20" width="14" height="${GROUND - 20}" fill="${C.propDark}"/>`;
    return s;
  }

  // Interpolation
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  function poseAt(move, ms) {
    const fr = move.frames;
    if (fr.length === 1) return fr[0].p;
    const durs = fr.map(x => (x.d || 700) + (x.hold || 0));
    const total = durs.reduce((a, b) => a + b, 0);
    let t = ((ms % total) + total) % total, i = 0;
    while (t >= durs[i]) { t -= durs[i]; i++; }
    const a = fr[i], b = fr[(i + 1) % fr.length];
    const hold = a.hold || 0;
    const k = t < hold ? 0 : ease((t - hold) / (a.d || 700));
    const pa = Object.assign({}, DEF, a.p), pb = Object.assign({}, DEF, b.p);
    const out = {};
    for (const key in pa) out[key] = pa[key] + (pb[key] - pa[key]) * k;
    return out;
  }

  function frameSVG(move, ms) {
    const p = poseAt(move, ms);
    const j = place((move.view === 'front' ? frontJoints : sideJoints)(p), move);
    return scenery(move) + strapFor(j, move) + bandFor(j, move) + drawFigure(j, move) + (move.overlay ? move.overlay(j) : '');
  }

  // Fit the view to where the figure and its equipment actually go, so
  // small tiles still show a big, clear figure.
  function fitBox(move) {
    if (move._box) return move._box;
    const pts = [];
    const total = move.frames.reduce((a, x) => a + (x.d || 700) + (x.hold || 0), 0);
    for (let i = 0; i < 16; i++) {
      const p = poseAt(move, total * i / 16);
      const j = place((move.view === 'front' ? frontJoints : sideJoints)(p), move);
      for (const k of ['headC', 'haN', 'haF', 'anN', 'anF', 'toN', 'toF', 'knN', 'knF', 'elN', 'elF', 'hip', 'sh']) if (j[k]) pts.push(j[k]);
    }
    let x0 = Math.min(...pts.map(p => p[0])) - 14, x1 = Math.max(...pts.map(p => p[0])) + 14;
    let y0 = Math.min(...pts.map(p => p[1])) - 14, y1 = GROUND + 6;
    const props = move.props || [];
    if (props.some(x => ['rower', 'tread', 'bike', 'strider', 'wall', 'bench', 'benchBack', 'step', 'mat'].includes(x))) { x0 = Math.min(x0, 18); x1 = Math.max(x1, 186); }
    if (props.includes('trx')) y0 = Math.min(y0, 2);
    // keep a 4:3 frame
    let w = x1 - x0, h = y1 - y0;
    if (w / h > 4 / 3) { const nh = w * 3 / 4; y0 -= (nh - h); h = nh; } else { const nw = h * 4 / 3; x0 -= (nw - w) / 2; w = nw; }
    move._box = [x0, y0, w, h].map(v => Math.round(v * 10) / 10).join(' ');
    return move._box;
  }

  function svg(move, ms, cls) {
    return `<svg viewBox="${fitBox(move)}" xmlns="http://www.w3.org/2000/svg" class="${cls || 'fig'}" role="img" aria-label="${(move.label || '').replace(/[<>&"]/g, '')} demonstration"><g class="fig-body">${frameSVG(move, ms || 0)}</g></svg>`;
  }

  // Browser animator: one loop drives every visible figure.
  const live = new Set();
  let raf = 0, paused = false;
  function loop(now) {
    raf = 0;
    if (paused) return;
    for (const item of live) {
      if (!item.el.isConnected) { live.delete(item); continue; }
      if (item.stopped) continue;
      item.g.innerHTML = frameSVG(item.move, now - item.t0);
    }
    if (live.size) raf = requestAnimationFrame(loop);
  }
  function mount(el, move, opts) {
    el.innerHTML = svg(move, 0);
    const item = { el, move, g: el.querySelector('.fig-body'), t0: performance.now(), stopped: !!(opts && opts.still) };
    live.add(item);
    if (!raf && typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(loop);
    return item;
  }
  function setPaused(v) { paused = v; if (!v && !raf && live.size) raf = requestAnimationFrame(loop); }

  const api = { sideJoints, frontJoints, place, svg, box: fitBox, frameSVG, poseAt, mount, setPaused, GROUND, colors: C };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LTFigure = api;
})(typeof window !== 'undefined' ? window : globalThis);
