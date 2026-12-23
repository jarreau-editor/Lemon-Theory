/* Lemon Theory app: setup, class engine, coach voice, log.
   Workouts come from workouts.js, exercises from exercises.js,
   animations from moves.js + figure.js. */
{
const $ = id => document.getElementById(id);
const clock = t => { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};
const KIT_KEY = 'lemon-theory-kit-v1', LOG_KEY = 'lemon-theory-workouts-v1', GYM_KEY = 'lemon-theory-gyms-v1', PREF_KEY = 'lemon-theory-prefs-v1';
const kitKeys = ['rower', 'tread', 'bike', 'strider', 'db', 'kb', 'trx', 'medball', 'benchLow', 'benchHigh', 'benchBack', 'bosu', 'bandLight', 'bandMedium', 'bandHeavy'];
const MAPLE = { rower: true, tread: true, bike: true, strider: true, db: true, kb: true, trx: true, medball: true, benchLow: true, benchHigh: false, benchBack: true, bosu: false, bandLight: false, bandMedium: false, bandHeavy: false };

/* ---------- Splash ---------- */
const splash = $('splash');
(function pickQuote() {
  const Q = window.LTQuotes || []; if (!Q.length) return;
  let last = -1; try { last = Number(localStorage.getItem('lemon-theory-lastquote')); } catch (e) { /* storage blocked */ }
  let i = Math.floor(Math.random() * Q.length); if (Q.length > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (Q.length - 1))) % Q.length;
  try { localStorage.setItem('lemon-theory-lastquote', String(i)); } catch (e) { /* storage blocked */ }
  const el = splash.querySelector('.splash-quote'); if (el) el.innerHTML = '“' + Q[i].split('\n').map(esc).join('<br>') + '”';
})();
function hideSplash() { if (splash.hidden) return; splash.classList.add('fade'); $('app').hidden = false; setTimeout(() => { splash.hidden = true; }, 600); }
splash.addEventListener('click', hideSplash);
splash.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') hideSplash(); });
setTimeout(hideSplash, 1900);

/* ---------- Gym and equipment ---------- */
const gyms = store.get(GYM_KEY, null) || (() => {
  // First run: start from the default gym, carrying over any ticks saved by the old version.
  const prior = store.get(KIT_KEY, null), kit = Object.assign({}, MAPLE);
  if (prior) for (const k of kitKeys) if (typeof prior[k] === 'boolean') kit[k] = prior[k];
  return { active: 'maple', list: { maple: { name: 'My gym', kit } } };
})();
function saveGyms() { store.set(GYM_KEY, gyms); const k = currentKit(); const prior = store.get(KIT_KEY, {}) || {}; store.set(KIT_KEY, Object.assign(prior, k)); }
function currentKit() { return gyms.list[gyms.active].kit; }
if (gyms.list.maple && !gyms.list.maple.layout) { gyms.list.maple.layout = { lightMax: 30, main: 'the green area by the TRX and rowers', heavy: 'the heavy area behind the wall' }; store.set(GYM_KEY, gyms); }
if (gyms.list.maple && gyms.list.maple.layout && !gyms.list.maple.layout.bench) { Object.assign(gyms.list.maple.layout, { bench: 'the bench at the back of the heavy area', mat: 'the green area' }); store.set(GYM_KEY, gyms); }
function currentLayout() { return gyms.list[gyms.active].layout || null; }
function renderGymPick() {
  $('gymPick').replaceChildren(...Object.entries(gyms.list).map(([id, g]) => new Option(g.name, id)));
  $('gymPick').value = gyms.active;
  const kit = currentKit(); for (const k of kitKeys) $(k).checked = !!kit[k];
}
$('gymPick').onchange = () => { gyms.active = $('gymPick').value; saveGyms(); renderGymPick(); renderHome(); };
for (const k of kitKeys) $(k).addEventListener('change', () => { currentKit()[k] = $(k).checked; saveGyms(); renderHome(); });
$('saveGym').onclick = () => {
  const name = (window.prompt && (() => { try { return prompt('Name this gym'); } catch { return null; } })()) || ('Gym ' + (Object.keys(gyms.list).length + 1));
  const id = 'g' + Date.now(); gyms.list[id] = { name, kit: Object.assign({}, currentKit()) }; gyms.active = id; saveGyms(); renderGymPick(); renderHome();
};
const has = (kit, need) => need === 'bands' ? (kit.bandLight || kit.bandMedium || kit.bandHeavy) : need === 'row' ? kit.rower : !!kit[need];

/* ---------- Preferences ---------- */
const prefs = Object.assign({ treadSwap: 'tread', accent: 'any', voiceURI: '', voice: true, maxHr: '', classId: '', lifts2: null }, store.get(PREF_KEY, {}));
const savePrefs = () => store.set(PREF_KEY, prefs);
$('treadSwap').value = prefs.treadSwap; $('accent').value = prefs.accent; $('voice').checked = prefs.voice; $('maxHr').value = prefs.maxHr || '';
$('treadSwap').onchange = () => { prefs.treadSwap = $('treadSwap').value; savePrefs(); renderHome(); };
$('voice').onchange = () => { prefs.voice = $('voice').checked; savePrefs(); };
$('maxHr').onchange = () => { prefs.maxHr = $('maxHr').value; savePrefs(); };
$('energy').oninput = () => { $('energyValue').textContent = $('energy').value + '%'; };

/* ---------- Classes ---------- */
const weeks = window.LTWeeks || [];
const week = weeks[0];
const allClasses = week ? week.classes : [];
let selected = allClasses.find(c => c.id === prefs.classId) || allClasses[0];
$('weekBadge').textContent = week ? 'WEEK OF ' + new Date(week.weekOf + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' }).toUpperCase() : '';

// Floor block layout, drawn as clear block screens: format bar, moves (with Rest pills for work and rest), rounds bar, bonus box.
function styleOf(b) {
  if (b.style) return b.style;
  const t = ((b.label || '') + ' ' + (b.format || '')).toLowerCase();
  if (/work (and|&) rest/.test(t)) return 'workRest';
  if (/back.to.back/.test(t)) return 'backToBack';
  return b.items && b.items.length > 1 ? 'circuit' : 'single';
}
// What gear the next block needs, from each move's equipment and setup.
function gearFor(grid) {
  const set = new Set();
  grid.forEach(g => {
    (g.needs || []).forEach(n => set.add(n));
    const m = window.LTMoves[g.move] || {}; const pr = m.props || [];
    if (g.move === 'row') set.add('rower');
    ['mat', 'step', 'bench', 'ball'].forEach(k => { if (pr.includes(k)) set.add(k); });
    if (pr.includes('benchBack')) set.add('benchBack');
  });
  if (set.has('benchBack')) set.delete('bench');
  const order = ['db', 'kb', 'ball', 'trx', 'bands', 'benchBack', 'bench', 'step', 'rower', 'mat'];
  const out = order.filter(k => set.has(k));
  if (!out.some(k => ['db', 'kb', 'ball', 'trx', 'bands'].includes(k))) out.unshift('body');
  return out;
}
const FINISH_QUOTES = ['Strong today, stronger tomorrow.', 'You showed up. That is the hardest rep.', 'Sweat now, smile later.', 'Every minute counted. Well done.', 'Small wins add up. This was one.', 'You did the work. Own it.', 'Done is better than perfect, and today was both.'];
function treadPanel(s) {
  const inc = s.incline != null ? s.incline + '%' : INCLINE[s.effort];
  const nx = segs[idx + 1];
  const then = nx && nx.kind === 'cardio' && nx.station === s.station ? `<p class="tp-next">Then: <b>${esc(EFFORT[nx.effort])}</b> · ${clock(nx.sec)} · ${esc(nx.incline != null ? nx.incline + '%' : INCLINE[nx.effort])}</p>` : '';
  return `<div class="tread-panel z-${ZONE_OF[s.effort] || 'green'}"><div class="tp-icon">${LTIcons.runner()}</div>
    <div class="tp-row"><span>Pace</span><strong class="tp-pace">${esc(EFFORT[s.effort])}</strong></div>
    <div class="tp-row"><span>Incline</span><strong>${esc(inc)}</strong></div>
    <p class="tp-cue">${esc(CARDIO_CUE.tread[s.effort])}</p>${then}</div>`;
}
// J's working weights (per hand unless "one dumbbell") and where they live in the gym.
const LIFTS = {
  chest: { name: 'Chest', def: '' }, back: { name: 'Upper and lower back', def: '' },
  hinge: { name: 'Deadlift', def: '' }, squat: { name: 'Squat', def: '' },
  lunge: { name: 'Lunges (front, back, side)', def: '' }, stepUp: { name: 'Step-ups', def: '' },
  shoulder: { name: 'Shoulders', def: '', note: 'front, side and rear raises vary' },
  arms: { name: 'Biceps and triceps', def: '' },
  core: { name: 'Abs', def: '', one: true }, bridge: { name: 'Bridge', def: '', one: true }
};
if (!prefs.lifts2) { prefs.lifts2 = Object.fromEntries(Object.entries(LIFTS).map(([k, L]) => [k, L.def])); savePrefs(); }
const LIFT_OF = { gobletSquat: 'squat', rdl: 'hinge', kbRdl: 'hinge', splitDeadlift: 'hinge', slDeadlift: 'hinge', sumoDeadlift: 'hinge', lateralLunge: 'lunge', reverseLunge: 'lunge', stepUpKnee: 'stepUp', floorPress: 'chest', benchPress: 'chest', dbRow: 'back', splitRow: 'back', highRow: 'back', shoulderPress: 'shoulder', wRaise: 'shoulder', kneelCurl: 'arms', kneelTricep: 'arms', lungeCurlSquat: 'arms', bridge: 'bridge', sitUp: 'core', boatHold: 'core' };
const ONE_DB_MOVES = new Set(['gobletSquat', 'sumoDeadlift', 'lateralLunge', 'kbRdl']);
function parseRange(r) { const n = String(r || '').match(/\d+/g) || []; return n.length ? { low: +n[0], high: +n[n.length - 1] } : null; }
function liftFor(g) {
  const k = LIFT_OF[g.move]; if (!k || !(g.needs || []).some(n => n === 'db' || n === 'kb')) return null;
  const r = (prefs.lifts2 || {})[k]; const p = parseRange(r); if (!p) return null;
  return { key: k, range: r, low: p.low, high: p.high, plus: /\+\s*$/.test(String(r)), one: LIFTS[k].one || ONE_DB_MOVES.has(g.move) };
}
// The low end of each range is for lighter days, the high end for heavy days.
function weightLine(g, w) {
  const L = liftFor(g); if (!L) return null;
  const lay = currentLayout();
  const lbs = w === 'heavy' ? L.high : w === 'mediumFast' ? Math.round((L.low + L.high) / 10) * 5 : L.low;
  const shown = lbs + (w === 'heavy' && L.plus ? '+' : '') + ' lb' + (L.one ? ' (one dumbbell)' : '');
  return { text: g.name + ': ' + (w === 'heavy' ? '' : 'about ') + shown, heavy: !!(lay && lbs > lay.lightMax), lbs, L };
}
function blockWeights(s) { return (s.grid || []).map(g => weightLine(g, s.weight)).filter(Boolean); }
// Group the heavy lifts into at most two pairs to carry, so hybrid days stay simple.
function carryPairs(lines) {
  const ls = lines.filter(l => l.heavy).sort((a, b) => b.lbs - a.lbs);
  const groups = [];
  ls.forEach(l => { const g = groups.find(x => Math.abs(x.low - l.lbs) <= 10); if (g) { g.items.push(l); g.low = Math.min(g.low, l.lbs); g.high = Math.max(g.high, l.lbs); } else groups.push({ low: l.lbs, high: l.lbs, items: [l] }); });
  while (groups.length > 2) { const last = groups.pop(); const g = groups[groups.length - 1]; g.items.push(...last.items); g.low = Math.min(g.low, last.low); }
  return groups.map(g => ({ weight: g.low === g.high ? String(g.low) : g.low + '–' + g.high, names: [...new Set(g.items.map(i => LIFTS[i.L.key].name.toLowerCase()))] }));
}
// Where to do a block at this gym: bench moves on the bench, mat-only blocks in the matted area.
function spotNote(grid) {
  const lay = currentLayout(); if (!lay || !grid || !grid.length) return '';
  const g = gearFor(grid);
  if (lay.bench && (g.includes('bench') || g.includes('benchBack'))) return 'Bench moves: use ' + lay.bench + '.';
  if (lay.mat && g.includes('mat') && !g.some(k => ['db', 'kb', 'ball', 'trx', 'bands', 'step', 'rower'].includes(k))) return 'Mat block: ' + lay.mat + ' is all mat, so set up there.';
  return '';
}
function classSetup(segsArr) {
  const lay = currentLayout(); if (!lay) return '';
  const lines = []; const seen = new Set();
  segsArr.forEach(s => { if ((s.kind === 'floor' || (s.kind === 'timed' && !s.rest)) && s.skind !== 'cooldown') blockWeights(s).forEach(l => { if (!seen.has(l.text)) { seen.add(l.text); lines.push(l); } }); });
  const heavy = lines.filter(l => l.heavy);
  const floorOnly = !segsArr.some(s => s.kind === 'cardio');
  if (!heavy.length) return 'Set up in ' + lay.main + '. The light rack (up to ' + lay.lightMax + ' lb) covers today.';
  if (floorOnly) return 'Floor-only day: set up at ' + (lay.bench || 'a bench in ' + lay.heavy) + ', so every weight is close. Today: ' + heavy.map(l => l.text).join(', ') + '.';
  const pairs = carryPairs(heavy);
  return 'Before you start, carry ' + (pairs.length === 1 ? 'one pair' : 'two pairs') + ' from ' + lay.heavy + ' to a bench in ' + lay.main + ': ' + pairs.map(p => 'about ' + p.weight + ' lb for ' + p.names.join(' and ')).join('; ') + '. Use the light rack beside you for drop sets and lighter moves.';
}
const STYLE_NAME = { workRest: 'Work & rest', circuit: 'Circuit', backToBack: 'Back-to-back', single: 'Work', amrap: 'As many rounds as possible' };
function floorHTML(b, grid, live) {
  const rest = b.style === 'workRest';
  const tiles = grid.map((g, gi) => `<div class="tile-wrap"><button class="tile" data-i="${gi}"><div class="art"></div><strong>${esc(g.name)}</strong><span class="reps">${esc(g.reps)}<small>${esc(g.unit)}</small></span></button>${rest ? '<span class="rest-pill">Rest</span>' : ''}</div>`).join('');
  const roundsText = b.rounds ? 'Complete ' + b.rounds + ' rounds' : (b.format || 'Repeat until time is called');
  const dots = live && b.rounds ? `<span class="rdots" aria-label="Rounds done">${Array.from({ length: b.rounds }, (_, i) => `<button class="rdot" data-r="${i + 1}" aria-label="Round ${i + 1} done"></button>`).join('')}</span>` : '';
  return `<div class="fmt-bar">${esc(STYLE_NAME[b.style] || b.label || 'Work')}</div>
    <div class="grid ${grid.length === 1 ? 'one' : ''} ${rest ? 'with-rest' : ''}">${tiles}</div>
    <div class="rounds-bar"><span>${esc(roundsText)}</span>${dots}</div>
    ${b.bonus ? `<div class="note-box">${esc(b.bonus)}</div>` : ''}`;
}
const Fig = { mount: (el, m) => (window.LTFigure3D || window.LTFigure).mount(el, m), setPaused: v => { window.LTFigure && window.LTFigure.setPaused(v); window.LTFigure3D && LTFigure3D.setPaused(v); } };
const STATION = {
  row: { name: 'Rower', move: 'row', short: 'Row' }, tread: { name: 'Treadmill', move: 'treadWalk', short: 'Tread' },
  bike: { name: 'Bike', move: 'bike', short: 'Bike' }, strider: { name: 'Strider', move: 'strider', short: 'Strider' },
  march: { name: 'Floor cardio', move: 'march', short: 'Floor cardio' }
};
function resolveStation(st, kit) {
  if (st === 'row') return kit.rower ? 'row' : 'march';
  const want = prefs.treadSwap || 'tread';
  if (has(kit, want)) return want;
  return ['tread', 'bike', 'strider'].find(k => kit[k]) || 'march';
}
function resolveEx(id, kit) {
  const x = window.LTExercises[id];
  if (!x) return { name: id, move: 'rest', cue: '', side: false };
  const o = x.options.find(o => o.needs.every(n => has(kit, n))) || x.options[x.options.length - 1];
  return { id, name: o.name, move: o.move, cue: o.cue, side: o.side != null ? o.side : !!x.side, needs: o.needs };
}

const WEIGHT = { heavy: 'Go heavy', lightMedium: 'Light to medium weights', mediumFast: 'Medium weights, move fast', bodyweight: 'Bodyweight' };
const WEIGHT_SAY = { heavy: 'Pick up heavier weights for this one.', lightMedium: 'Light to medium weights here.', mediumFast: 'Medium weights. Move with speed.', bodyweight: '' };
const EFFORT = { easy: 'Easy', base: 'Base', push: 'Push', allout: 'All out', recover: 'Recovery' };
const ZONE_OF = { easy: 'blue', base: 'green', push: 'orange', allout: 'red', recover: 'blue' };
const ZONE_NAME = { grey: 'Grey', blue: 'Blue', green: 'Green', orange: 'Orange', red: 'Red' };
const INCLINE = { easy: '1–3%', base: '3–5%', push: 'around 8%', allout: 'around 12%, or hold your push', recover: 'back to 1–2%' };
const INCLINE_SAY = { easy: 'one to three percent incline', base: 'three to five percent incline', push: 'around eight percent incline', allout: 'around twelve percent, or hold your push', recover: 'lower the incline' };
const CARDIO_CUE = {
  tread: { easy: 'Comfortable walk. Easy incline.', base: 'Brisk walk you could hold a chat at.', push: 'Add incline or a touch of speed. Pick one.', allout: 'Strong and controlled. No sprint needed.', recover: 'Lower the incline and let your breathing settle.' },
  row: { easy: 'Easy strokes. Legs, then arms.', base: 'Smooth, steady strokes.', push: 'Drive harder with your legs. Keep the same rhythm.', allout: 'Big strong strokes. Make every one count.', recover: 'Light strokes. Breathe.' },
  bike: { easy: 'Easy spin, light resistance.', base: 'Steady cadence you can hold.', push: 'Add resistance, keep the cadence.', allout: 'Strong and seated. Hold it.', recover: 'Ease off the resistance.' },
  strider: { easy: 'Easy stride, light resistance.', base: 'Steady, smooth stride.', push: 'Add resistance, keep your stride.', allout: 'Strong and smooth.', recover: 'Ease back down.' },
  march: { easy: 'Easy march.', base: 'Steady march, arms swinging.', push: 'Quicker march, still low impact.', allout: 'Strong rhythm, knees high.', recover: 'Slow it down.' }
};
const sectionKind = s => /tread/i.test(s) ? 'tread' : /row/i.test(s) ? 'row' : /finisher/i.test(s) ? 'finisher' : /cool/i.test(s) ? 'cooldown' : /warm/i.test(s) ? 'warmup' : 'floor';

/* Build the class timeline: one segment per timed screen. */
function buildTimeline(cls, kit, preview) {
  const segs = [];
  const blocks = cls.blocks;
  const gridOf = b => {
    if (b.type === 'floor') return b.items.map(it => it.cardio ? { name: (EFFORT[it.effort || 'base'] + ' ' + STATION[resolveStation(it.cardio, kit)].short.toLowerCase()), move: STATION[resolveStation(it.cardio, kit)].move, reps: it.reps, unit: '', cue: CARDIO_CUE[resolveStation(it.cardio, kit)][it.effort || 'base'] } : Object.assign(resolveEx(it.ex, kit), { reps: it.reps, unit: it.unit || '' }));
    if (b.type === 'timed') {
      const seen = new Map();
      b.items.filter(it => !it.rest).forEach(it => { if (!seen.has(it.ex)) seen.set(it.ex, Object.assign(resolveEx(it.ex, kit), { reps: (it.sec >= 60 ? clock(it.sec) : it.sec + 's'), unit: '', ex: it.ex })); });
      return [...seen.values()];
    }
    return [];
  };
  blocks.forEach((b, bi) => {
    const kind = sectionKind(b.section || '');
    if (b.type === 'cardio') {
      const st = resolveStation(b.station, kit);
      b.steps.forEach((s, si) => segs.push({ kind: 'cardio', block: bi, section: b.section, label: b.label || STATION[st].name, sec: s.sec, effort: s.effort, station: st, incline: s.incline, stepCue: s.cue, zone: ZONE_OF[s.effort] || 'green', skind: b.station === 'row' && kind !== 'warmup' ? 'row' : kind === 'floor' ? (b.station === 'row' ? 'row' : 'tread') : kind, first: si === 0 }));
    } else if (b.type === 'floor') {
      segs.push({ kind: 'floor', block: bi, section: b.section, label: b.label, sec: b.sec, format: b.format, rounds: b.rounds, bonus: b.bonus, style: styleOf(b), weight: b.weight || cls.weight, grid: gridOf(b), zone: kind === 'warmup' ? 'blue' : (b.weight || cls.weight) === 'mediumFast' ? 'orange' : 'green', skind: kind, first: true });
    } else if (b.type === 'timed') {
      const grid = gridOf(b);
      b.items.forEach((it, ii) => {
        if (it.rest) { segs.push({ kind: 'timed', rest: true, block: bi, section: b.section, label: b.label, sec: it.sec, grid, active: -1, zone: 'grey', skind: kind, weight: b.weight || cls.weight }); return; }
        const ex = resolveEx(it.ex, kit);
        segs.push({ kind: 'timed', block: bi, section: b.section, label: b.label, sec: it.sec, grid, active: grid.findIndex(g => g.ex === it.ex), ex, note: it.note, zone: kind === 'cooldown' ? 'grey' : kind === 'finisher' ? 'orange' : 'green', skind: kind, weight: b.weight || cls.weight, first: ii === 0 });
      });
    } else if (b.type === 'rest') {
      const nb = blocks[bi + 1];
      segs.push({ kind: 'rest', block: bi, section: segs.length ? segs[segs.length - 1].section : 'Rest', label: b.label || 'Water and reset', sec: b.sec, zone: 'grey', skind: 'rest', preview: nb ? { section: nb.section, label: nb.label, format: nb.format, rounds: nb.rounds, bonus: nb.bonus, style: nb.type === 'floor' ? styleOf(nb) : null, grid: gridOf(nb), weight: nb.weight || cls.weight, type: nb.type } : null });
    } else if (b.type === 'finish') {
      const onTread = segs.length && segs[segs.length - 1].kind === 'cardio' && segs[segs.length - 1].station !== 'row';
      segs.push({ kind: 'finish', block: bi, section: 'Finished', label: '', sec: b.sec || 60, zone: 'grey', skind: 'finish', onTread, quote: FINISH_QUOTES[Math.floor(Math.random() * FINISH_QUOTES.length)] });
    } else if (b.type === 'change') {
      const st = b.to === 'floor' ? 'floor' : resolveStation(b.to, kit);
      const lastWork = [...segs].reverse().find(x => x.kind === 'cardio' || ((x.kind === 'floor' || x.kind === 'timed') && !x.rest));
      const from = lastWork ? (lastWork.kind === 'cardio' ? lastWork.station : 'floor') : 'floor';
      segs.push({ kind: 'change', from, block: bi, section: 'Station change', label: 'Move to the ' + (st === 'floor' ? 'floor' : STATION[st].name.toLowerCase()), sec: b.sec, zone: 'grey', skind: 'change', to: st });
    }
  });
  // Mark the final work block and the cooldown start for the coach.
  const firstCool = segs.findIndex(s => s.skind === 'cooldown');
  const firstFin = segs.findIndex(s => s.skind === 'finisher');
  if (firstFin >= 0) segs[firstFin].finalStart = true;
  if (firstCool >= 0) segs[firstCool].coolStart = true;
  if (preview) {
    // Short sample: first few screens of each type, 15 to 20 seconds each.
    const pick = []; const seen = new Set();
    for (const s of segs) { const key = s.kind + (s.effort || ''); if (!seen.has(key) || (s.kind === 'floor' && pick.filter(p => p.kind === 'floor').length < 1)) { seen.add(key); pick.push(Object.assign({}, s, { sec: s.kind === 'floor' ? 20 : 12 })); } if (pick.length >= 8) break; }
    return pick;
  }
  return segs;
}
const totalSec = segs => segs.reduce((a, s) => a + s.sec, 0);

/* ---------- Home ---------- */
function renderHome() {
  const kit = currentKit();
  $('classList').replaceChildren(...allClasses.map(c => {
    const b = document.createElement('button'); b.className = 'class-card'; b.setAttribute('role', 'listitem');
    b.setAttribute('aria-pressed', String(c === selected));
    const mins = Math.round(totalSec(buildTimeline(c, kit)) / 60);
    b.innerHTML = `<strong>${esc(c.title)}</strong><small>${esc(c.format)} · ${mins} min</small>`;
    b.onclick = () => { selected = c; prefs.classId = c.id; savePrefs(); renderHome(); };
    return b;
  }));
  if (!selected) return;
  const segs = buildTimeline(selected, kit);
  const mins = Math.round(totalSec(segs) / 60);
  $('heroDay').textContent = new Intl.DateTimeFormat(undefined, { weekday: 'long' }).format(new Date()) + ' · ' + selected.type;
  $('heroTitle').textContent = selected.title + (selected.format ? ' · ' + selected.format : '');
  $('heroMeta').textContent = mins + ' min · ' + flowText(selected, kit);
  $('heroSum').textContent = selected.summary || '';
  const setup = classSetup(segs); $('heroSetup').hidden = !setup; $('heroSetup').textContent = setup;
  $('full').textContent = 'Start ' + mins + '-minute class';
  // Section chips
  const secs = []; segs.forEach(s => { if (s.kind === 'rest' || s.kind === 'change') return; if (!secs.length || secs[secs.length - 1].name !== s.section) secs.push({ name: s.section, sec: 0 }); secs[secs.length - 1].sec += s.sec; });
  $('heroFlow').innerHTML = secs.map(s => `<span><b>${esc(s.name)}</b> ${Math.round(s.sec / 60)} min</span>`).join('');
  // Plan line: main equipment and moves for this class with this gym
  const moves = []; const gear = new Set();
  segs.forEach(s => (s.grid || []).forEach(g => { if (!moves.includes(g.name)) moves.push(g.name); (g.needs || []).forEach(n => gear.add(n)); }));
  segs.filter(s => s.station).forEach(s => gear.add(s.station));
  const gearNames = { db: 'Dumbbells', kb: 'Kettlebell', trx: 'TRX', benchBack: 'Bench with back', row: 'Rower', tread: 'Treadmill', bike: 'Bike', strider: 'Strider', bands: 'Band', march: 'Floor cardio', medball: 'Medicine ball' };
  $('plan').innerHTML = esc([...gear].map(g => gearNames[g] || g).join(' + ')) + `<small>${esc(moves.slice(0, 6).join(', '))}${moves.length > 6 ? ' and more' : ''}.</small>`;
  renderHistory();
}
function renderLifts() {
  const box = $('lifts'); if (!box) return;
  box.innerHTML = Object.entries(LIFTS).map(([k, L]) => `<label class="lift-row"><span>${esc(L.name)}${L.one ? ' <small>one DB</small>' : ''}${L.note ? `<small>${esc(L.note)}</small>` : ''}</span><input class="lift-in" data-k="${k}" value="${esc(prefs.lifts2[k] || '')}" inputmode="text" aria-label="${esc(L.name)} weight in pounds"><b>lb</b></label>`).join('');
  box.querySelectorAll('.lift-in').forEach(inp => inp.onchange = () => { prefs.lifts2[inp.dataset.k] = inp.value.trim(); savePrefs(); renderHome(); });
}
renderLifts();
function flowText(cls, kit) {
  const parts = [];
  cls.blocks.forEach(b => {
    const n = b.type === 'cardio' ? STATION[resolveStation(b.station, kit)].short : (b.type === 'floor' || b.type === 'timed') && !/cool|finisher/i.test(b.section) ? 'Floor' : null;
    if (n && parts[parts.length - 1] !== n) parts.push(n);
  });
  return parts.filter((p, i) => !(p === 'Floor' && parts[i - 1] === 'Floor')).slice(0, 5).join(' → ');
}

/* ---------- Voice coach ---------- */
const speech = window.speechSynthesis; let voices = [];
const ACCENT = { AU: /^en[-_]AU/i, GB: /^en[-_]GB/i, US: /^en[-_](US|CA)/i, ZA: /^en[-_]ZA/i };
function scoreVoice(v) { return (/natural|enhanced|premium|neural/i.test(v.name) ? 12 : 0) + (v.localService ? 5 : 0) + (/Google|Samsung/i.test(v.name) ? 4 : 0); }
function loadVoices() {
  if (!speech) return;
  const all = speech.getVoices().filter(x => /^en(?:[-_]|$)/i.test(x.lang));
  const acc = ACCENT[prefs.accent];
  voices = (acc ? all.filter(v => acc.test(v.lang)) : all).sort((a, b) => scoreVoice(b) - scoreVoice(a));
  $('voiceSelect').replaceChildren(new Option('Best match', ''), ...voices.map(v => new Option(v.name + ' · ' + v.lang, v.voiceURI)));
  if (voices.some(v => v.voiceURI === prefs.voiceURI)) $('voiceSelect').value = prefs.voiceURI;
  const n = $('coachNotice');
  if (acc && !voices.length) { n.hidden = false; n.textContent = 'No voice with that accent on this phone. You can add one in your phone’s text-to-speech settings.'; } else n.hidden = true;
}
speech?.addEventListener('voiceschanged', loadVoices); loadVoices();
$('accent').onchange = () => { prefs.accent = $('accent').value; prefs.voiceURI = ''; savePrefs(); loadVoices(); };
$('voiceSelect').onchange = () => { prefs.voiceURI = $('voiceSelect').value; savePrefs(); };
let speakingUrgent = false;
function say(text, opts = {}) {
  if (!text || !prefs.voice || !speech || !window.SpeechSynthesisUtterance) return;
  if (opts.urgent) { if (speech.speaking && !speakingUrgent) return; speech.cancel(); }
  else if (opts.replace) speech.cancel();
  // Some voices read "rep." as "representative": drop the full stop after rep or reps.
  text = String(text).replace(/\b([Rr]eps?)\.(?=\s|$)/g, '$1,');
  const u = new SpeechSynthesisUtterance(text);
  const chosen = voices.find(v => v.voiceURI === prefs.voiceURI) || voices[0];
  if (chosen) { u.voice = chosen; u.lang = chosen.lang; } else u.lang = 'en-CA';
  u.rate = opts.rate || .95; u.pitch = .98;
  u.onstart = () => { speakingUrgent = !!opts.urgent; };
  u.onend = () => { speakingUrgent = false; };
  speech.speak(u);
}
$('testVoice').onclick = () => { prefs.voice = true; $('voice').checked = true; say('Welcome to Lemon Theory. Do the next rep. The rest can wait.', { replace: true }); };

function repsSay(g) {
  const r = String(g.reps || '').replace('/', ', ').replace('/', ', ').replace('–', ' to ').replace(/(\d)m\b/, '$1 metre');
  const unit = g.unit === 'each' ? ' each side' : g.unit === 'total' ? ' total' : '';
  if (/^hold$/i.test(r)) return 'a ' + (/hold$/i.test(g.name) ? g.name.toLowerCase() : g.name.toLowerCase() + ' hold');
  if (/^\d/.test(r)) return r + unit + ' ' + g.name.charAt(0).toLowerCase() + g.name.slice(1);
  return g.name + (r ? ', ' + r : '');
}
function introFor(s, segsArr, i) {
  const out = [];
  if (i === 0 && fullMode) { const su = classSetup(segsArr); if (su) out.push(/^Floor-only/.test(su) ? 'Floor-only day. Set up at the bench at the back of the heavy area so your weights are close.' : /^Before/.test(su) ? 'Heavy day. Before you start, bring your heavy weights over. The list is on your screen.' : ''); }
  if (s.finalStart) out.push('Final block. This is the last effort of your workout.');
  if (s.coolStart) out.push(segsArr[i - 1] && segsArr[i - 1].kind === 'finish' ? 'Cooldown. Breathe and stretch.' : 'That’s the work done. Cooldown time. Breathe and stretch.');
  if (s.kind === 'finish') out.push('That’s it! Great work today. ' + (s.onTread ? 'Bring the speed down and walk it out. ' : 'Walk it out. ') + 'Wipe down your equipment and grab some water. ' + s.quote);
  if (s.kind === 'floor') {
    out.push(s.section + '. ' + (s.label ? s.label + '. ' : '') + (s.format ? s.format + '.' : ''));
    out.push(s.grid.map(repsSay).join(', then ') + '.');
    if (WEIGHT_SAY[s.weight]) out.push(s.format && /10\/8\/6|rounds/i.test(s.format + s.grid.map(g => g.reps).join()) && s.weight === 'heavy' ? 'Go heavier each round as the reps drop.' : WEIGHT_SAY[s.weight]);
  } else if (s.kind === 'timed') {
    if (s.rest) out.push('Rest.');
    else {
      if (s.first && !s.finalStart && !s.coolStart) out.push(s.section + (s.label ? '. ' + s.label : '') + '.');
      out.push(s.ex.name + '. ' + (s.sec >= 60 ? (s.sec / 60 === 1 ? 'One minute.' : clock(s.sec) + '.') : s.sec + ' seconds.') + (s.note ? ' ' + s.note + '.' : ''));
    }
  } else if (s.kind === 'cardio') {
    if (s.first && segsArr[i - 1] && segsArr[i - 1].section !== s.section) out.push(s.section + (s.label ? '. ' + s.label : '') + '.');
    if (s.stepCue) out.push(s.stepCue);
    out.push(EFFORT[s.effort] + '. ' + cardioHint(s, true));
  } else if (s.kind === 'rest') {
    out.push('Water and reset.');
    const p = s.preview;
    if (p && p.grid && p.grid.length) out.push('Next up, ' + p.section + (p.label ? ', ' + p.label : '') + '. ' + p.grid.map(g => g.name).join(', ') + '.' + (p.format ? ' ' + p.format + '.' : ''));
  } else if (s.kind === 'change') {
    out.push('Station change. ' + s.label + '. ' + (s.sec >= 60 ? clock(s.sec).replace(':00', '') + ' minutes.' : s.sec + ' seconds.'));
  }
  return out.join(' ');
}
function cardioHint(s, spoken) {
  if (s.station === 'tread') {
    const inc = s.incline != null ? (spoken ? s.incline + ' percent incline' : s.incline + '%') : (spoken ? INCLINE_SAY : INCLINE)[s.effort];
    return (spoken ? 'Power walkers, ' : 'Power walk · ') + inc + (spoken ? '. ' + CARDIO_CUE.tread[s.effort] : '');
  }
  return CARDIO_CUE[s.station] ? CARDIO_CUE[s.station][s.effort] : '';
}

/* ---------- Session engine ---------- */
let segs = [], idx = 0, remain = 0, until = 0, paused = false, timerHandle = 0, fullMode = false, spentBefore = 0;
let wallSec = 0;
let calls = new Set(), wake = null, roundsDone = 0, startedAt = 0, energyAtStart = 50, skipped = false;
const hr = { bpm: 0, zoneSec: { grey: 0, blue: 0, green: 0, orange: 0, red: 0 }, peak: 0, sum: 0, n: 0, last: 0 };

function startSession(preview) {
  fullMode = !preview; skipped = false;
  segs = buildTimeline(selected, currentKit(), preview);
  idx = 0; spentBefore = 0; roundsDone = 0; startedAt = Date.now(); energyAtStart = Number($('energy').value);
  Object.keys(hr.zoneSec).forEach(k => hr.zoneSec[k] = 0); hr.peak = 0; hr.sum = 0; hr.n = 0; hr.last = 0;
  $('home').hidden = true; $('done').hidden = true; $('session').hidden = false; window.scrollTo(0, 0);
  enterSegment();
  clearInterval(timerHandle); timerHandle = setInterval(tick, 200);
  keepAwake(true);
}
function enterSegment() {
  const s = segs[idx];
  remain = s.sec; until = performance.now() + remain * 1000; paused = false; calls = new Set(); roundsDone = 0;
  $('pause').textContent = 'Pause';
  paint();
  say(introFor(s, segs, idx), { replace: true });
}
function leftNow() { return paused ? remain : Math.max(0, (until - performance.now()) / 1000); }
function tick() {
  if (paused) return;
  const left = leftNow();
  drawClock(left);
  const s = segs[idx], L = Math.ceil(left);
  // timed calls
  const call = (key, fn) => { if (!calls.has(key)) { calls.add(key); fn(); } };
  if (s.sec >= 120 && L === 60) call('60', () => say('One minute to go.'));
  if (s.sec >= 75 && L === 30) call('30', () => say('Thirty seconds.'));
  const sideEx = (s.kind === 'timed' && s.ex && s.ex.side && !s.note) || (s.kind === 'floor' && s.grid.length === 1 && s.grid[0].side);
  if (sideEx && s.sec >= 30 && L === Math.ceil(s.sec / 2)) call('half', () => say('Halfway. Switch sides.'));
  if (s.kind === 'timed' && s.note && /each side/.test(s.note) && L === Math.ceil(s.sec / 2)) call('half', () => say('Switch sides.'));
  const nxt = segs[idx + 1];
  if (nxt && s.sec >= 20 && L === 6 && nxt.kind === 'cardio' && s.kind === 'cardio') call('lead', () => say(EFFORT[nxt.effort] + ' coming up.', { urgent: true }));
  if (s.sec >= 12 && L <= 3 && L >= 1) call('c' + L, () => say(['', 'One.', 'Two.', 'Three.'][L], { urgent: true, rate: 1.1 }));
  // heart rate zone time
  if (hr.bpm && prefs.maxHr && fullMode) { const now = performance.now(); if (hr.last) hr.zoneSec[zoneFor(hr.bpm)] += Math.min(2, (now - hr.last) / 1000); hr.last = now; } else hr.last = 0;
  if (left <= 0) next();
}
function drawClock(left) {
  $('timer').textContent = clock(Math.ceil(left));
  const s = segs[idx];
  const done = spentBefore + (s.sec - left);
  $('elapsed').textContent = clock(done);
  // remaining in this section
  let secLeft = left; for (let j = idx + 1; j < segs.length && segs[j].section === s.section && segs[j].kind === s.kind; j++) secLeft += segs[j].sec;
  $('sectionLeft').textContent = (s.kind === 'cardio' || s.kind === 'timed') && secLeft > left + 1 ? 'Block ' + clock(secLeft) + ' left' : '';
}
function next(skip) {
  const s = segs[idx]; const left = leftNow();
  // Moving on from a floor block once your rounds are done isn't a skip; skipping most of it, or a timed or tread piece, is.
  if (skip && left > 1 && (s.kind !== 'floor' || left > s.sec * 0.6)) skipped = true;
  spentBefore += s.sec - left;
  if (idx + 1 >= segs.length) { finish(true); return; }
  idx++; enterSegment();
}
function back() {
  const s = segs[idx]; const left = leftNow();
  if (s.sec - left > 5 || idx === 0) { spentBefore += 0; enterSegment(); return; }
  spentBefore = Math.max(0, spentBefore - segs[idx - 1].sec);
  idx--; enterSegment();
}
function finish(complete) {
  clearInterval(timerHandle); speech?.cancel(); keepAwake(false); Fig.setPaused(false);
  const s = segs[idx]; if (s && !complete) spentBefore += s.sec - leftNow();
  const finishedAll = complete && !skipped;
  wallSec = startedAt ? Math.round((Date.now() - startedAt) / 1000) : Math.round(spentBefore);
  $('session').hidden = true; $('done').hidden = false; window.scrollTo(0, 0);
  $('doneEyebrow').textContent = finishedAll ? 'Session complete' : 'Session ended';
  const lines = ['That’s a wrap.', 'Lemon squeezed.', 'Next rep done. All of them.', 'Strong work today.', 'That’s the class. Go hydrate.'];
  $('signoff').textContent = lines[Math.floor(Math.random() * lines.length)];
  const workBlocks = new Set(segs.slice(0, idx + 1).filter(x => x.kind === 'floor' || x.kind === 'cardio' || x.kind === 'timed').map(x => x.block)).size;
  $('summary').textContent = selected.title + ' · ' + selected.format + ' · ' + clock(fullMode ? wallSec : spentBefore) + (fullMode ? ' · ' + workBlocks + ' blocks · started at ' + energyAtStart + '% energy' : ' · preview');
  $('logForm').reset(); $('saveSession').disabled = false; $('savedStatus').textContent = ''; $('shareSession').hidden = true; shotExtra = null; document.querySelectorAll('#logForm .filled').forEach(x => x.classList.remove('filled')); $('shotStatus').textContent = 'Pick one or two screenshots of the workout summary. The numbers fill in below so you can check them.';
  $('logForm').hidden = !fullMode || spentBefore < 30;
  // prefill from live heart rate if it was connected
  if (hr.n) {
    $('avgHr').value = Math.round(hr.sum / hr.n); $('peakHr').value = hr.peak;
    $('zGrey').value = Math.round(hr.zoneSec.grey / 60); $('zBlue').value = Math.round(hr.zoneSec.blue / 60); $('zGreen').value = Math.round(hr.zoneSec.green / 60);
    $('zOrange').value = Math.round(hr.zoneSec.orange / 60); $('zRed').value = Math.round(hr.zoneSec.red / 60);
    if (prefs.maxHr) $('points').value = Math.round((hr.zoneSec.orange + hr.zoneSec.red) / 60);
    $('shotStatus').textContent = 'Filled from your live heart rate. Calories still come from a screenshot or by hand.';
  }
  if (finishedAll) say('That’s a wrap. Nice work today.', { replace: true });
  session.complete = finishedAll;
}
const session = { complete: false };

/* ---------- Painting the workout screen ---------- */
function paint() {
  const s = segs[idx], el = $('session');
  el.dataset.kind = s.kind; el.dataset.section = s.kind === 'cardio' ? (s.station === 'row' ? 'row' : s.skind === 'warmup' ? 'warmup' : 'tread') : s.skind;
  $('sectionName').textContent = s.kind === 'rest' ? 'Water break' : s.kind === 'finish' ? 'Finished' : s.section;
  $('sectionSub').textContent = s.kind === 'rest' ? (s.preview ? 'Next: ' + s.preview.section : '') : s.kind === 'floor' ? (s.style === 'workRest' ? (s.label && !/work (and|&) rest/i.test(s.label) ? s.label : '') : s.label || '') : [s.label, s.format].filter(Boolean).join(' · ');
  const tz = $('target'); tz.textContent = 'Target: ' + ZONE_NAME[s.zone]; tz.className = 'target ' + s.zone;
  // rail grouped by section
  const groups = []; segs.forEach((x, i) => { const key = x.kind === 'rest' || x.kind === 'change' ? '·' + i : x.section; if (!groups.length || groups[groups.length - 1].key !== key) groups.push({ key, items: [] }); groups[groups.length - 1].items.push(i); });
  $('rail').innerHTML = groups.map(g => `<span class="grp" style="--n:${g.items.length}">${g.items.map(i => `<i class="${i < idx ? 'done' : i === idx ? 'now' : ''}"></i>`).join('')}</span>`).join('');
  // phase + tags
  let phase = '', tags = [];
  if (s.kind === 'cardio') { phase = EFFORT[s.effort]; tags.push(STATION[s.station].name); }
  else if (s.kind === 'finish') phase = 'Workout complete';
  else if (s.kind === 'floor') { phase = 'Work'; if (WEIGHT[s.weight]) tags.push(s.weight === 'heavy' && s.grid.some(g => /\//.test(g.reps)) ? 'Go heavier as reps drop' : WEIGHT[s.weight]); }
  else if (s.kind === 'timed') { phase = s.rest ? 'Rest' : s.skind === 'cooldown' ? 'Stretch' : s.skind === 'finisher' ? 'Final effort' : 'Work'; if (!s.rest && s.skind !== 'cooldown' && WEIGHT[s.weight] && s.weight !== 'bodyweight') tags.push(WEIGHT[s.weight]); if (s.note) tags.push(s.note); }
  else if (s.kind === 'rest') phase = s.label;
  else if (s.kind === 'change') phase = 'Station change';
  $('phase').textContent = phase;
  $('tags').innerHTML = tags.map(t => `<span>${esc(t)}</span>`).join('');
  // content
  const c = $('content'); let cue = '';
  if (s.kind === 'cardio' && s.station === 'tread') {
    c.innerHTML = treadPanel(s);
    cue = s.stepCue || '';
  } else if (s.kind === 'cardio') {
    c.innerHTML = `<div class="big-art" id="bigArt"></div>`;
    Fig.mount($('bigArt'), window.LTMoves[STATION[s.station].move]);
    cue = (s.stepCue ? s.stepCue + ' ' : '') + cardioHint(s, false);
  } else if (s.kind === 'floor' || s.kind === 'timed') {
    if (s.rest) {
      const nx = segs[idx + 1];
      const pv = segs[idx - 1];
      if (s.skind !== 'finisher' && nx && nx.kind === 'timed' && !nx.rest && nx.ex && !(pv && pv.ex && pv.ex.name === nx.ex.name)) { c.innerHTML = `<p class="preview-head">Next: ${esc(nx.ex.name)}</p><div class="big-art" id="bigArt"></div>`; Fig.mount($('bigArt'), window.LTMoves[nx.ex.move] || window.LTMoves.rest); }
      else c.innerHTML = `<p class="rest-big">Rest</p><div class="water-art small">${LTIcons.bottle('Rest')}</div>`;
      cue = nx && nx.kind === 'timed' && !nx.rest && nx.ex ? 'Shake it out. ' + nx.ex.name + ' again next.' : 'Shake it out. Breathe.';
    }
    else if (s.kind === 'floor') {
      c.innerHTML = floorHTML(s, s.grid, true);
      c.querySelectorAll('.tile').forEach(t => { const g = s.grid[t.dataset.i]; Fig.mount(t.querySelector('.art'), window.LTMoves[g.move] || window.LTMoves.rest); t.onclick = () => openZoom(g); });
      c.querySelectorAll('.rdot').forEach(d => d.onclick = () => { const r = +d.dataset.r; roundsDone = roundsDone === r ? r - 1 : r; paintRounds(); });
      paintRounds();
      cue = 'Tap a move to see it big.' + (s.rounds ? ' Tap a dot as you finish each round.' : '');
    } else {
      c.innerHTML = `<div class="grid ${s.grid.length === 1 ? 'one' : ''}">${s.grid.map((g, gi) => `<button class="tile ${gi === s.active ? 'active' : 'dim'}" data-i="${gi}"><div class="art"></div><strong>${esc(g.name)}</strong><span class="reps">${esc(g.reps)}<small>${esc(g.unit)}</small></span></button>`).join('')}</div>`;
      c.querySelectorAll('.tile').forEach(t => { const g = s.grid[t.dataset.i]; Fig.mount(t.querySelector('.art'), window.LTMoves[g.move] || window.LTMoves.rest); t.onclick = () => openZoom(g); });
      cue = s.ex.cue;
    }
  } else if (s.kind === 'rest') {
    const p = s.preview;
    if (p && p.grid && p.grid.length) {
      const sn = p.style ? STYLE_NAME[p.style] : ''; const what = [p.label && p.style !== 'workRest' ? p.label : '', sn && !(p.label || '').toLowerCase().includes(sn.toLowerCase()) ? sn : '', p.rounds ? p.rounds + ' rounds' : ''].filter(Boolean).join(' · ');
      c.innerHTML = `<div class="next-up"><span class="mini-bottle">${LTIcons.bottle()}</span><div><p class="next-up-title">Next up</p><p class="next-up-name">${esc(p.section)}</p>${what ? `<p class="next-up-what">${esc(what)}</p>` : ''}</div></div>
        <p class="gear-head">Get ready</p>${LTIcons.gear(gearFor(p.grid))}${(() => { const wl = p.grid.map(g => weightLine(g, p.weight)).filter(Boolean); return wl.length ? `<div class="note-box weights">${wl.map(l => `<span>${esc(l.text)}${l.heavy ? ' <b>heavy area</b>' : ''}</span>`).join('')}</div>` : ''; })()}${(() => { const sp = spotNote(p.grid); return sp ? `<div class="note-box setup">${esc(sp)}</div>` : ''; })()}
        <div class="mini-grid">${p.grid.map((g, gi) => `<button class="mini-tile" data-i="${gi}"><div class="art"></div><span>${esc(g.name)}</span></button>`).join('')}</div>`;
      c.querySelectorAll('.mini-tile').forEach(t => { const g = p.grid[t.dataset.i]; Fig.mount(t.querySelector('.art'), window.LTMoves[g.move] || window.LTMoves.rest); t.onclick = () => openZoom(g); });
    } else c.innerHTML = `<div class="water-art">${LTIcons.bottle()}</div>`;
    cue = 'Grab water and set up for what’s next.';
  } else if (s.kind === 'finish') {
    c.innerHTML = `<div class="finish"><svg class="lemon-mark spin" viewBox="0 0 32 32" aria-hidden="true">${document.querySelector('.lemon-mark') ? document.querySelector('.lemon-mark').innerHTML : ''}</svg><p class="finish-big">That's it!</p><p class="finish-sub">Great work. ${s.onTread ? 'Bring the speed down and walk it out.' : 'Walk it out and let your heart rate come down.'} Wipe down your equipment and grab water.</p><p class="finish-quote">“${esc(s.quote)}”</p></div>`;
    cue = s.onTread ? 'Walk it out. Don’t stop dead on the belt.' : 'Walk it out.';
  } else if (s.kind === 'change') {
    c.innerHTML = `<p class="change-big">${esc(s.label)}</p>${LTIcons.change(s.from, s.to)}`;
    cue = 'Hit pause if you need longer.';
  }
  if (idx === 0 && fullMode) { const su = classSetup(segs); if (su) c.insertAdjacentHTML('afterbegin', `<div class="note-box setup">${esc(su)}</div>`); }
  if (s.kind === 'floor' && fullMode && (!segs[idx - 1] || segs[idx - 1].block !== s.block)) { const sp = spotNote(s.grid); if (sp) c.insertAdjacentHTML('beforeend', `<div class="note-box setup">${esc(sp)}</div>`); }
  if (s.kind === 'floor') { const wl = blockWeights(s); if (wl.length) c.insertAdjacentHTML('beforeend', `<div class="note-box weights">${wl.map(l => `<span>${esc(l.text)}${l.heavy ? ' <b>heavy area</b>' : ''}</span>`).join('')}</div>`); }
  if (s.kind === 'timed' && !s.rest && s.ex) { const wl = weightLine(Object.assign({}, s.ex), s.weight); if (wl) $('tags').insertAdjacentHTML('beforeend', `<span>${esc(wl.text.replace(s.ex.name + ': ', ''))}</span>`); }
  $('cue').textContent = cue;
  // rounds counter

  $('musicCool').hidden = !s.coolStart;
  // up next
  const n = segs[idx + 1];
  $('next').textContent = n ? 'Up next: ' + (n.kind === 'cardio' ? EFFORT[n.effort] + ' · ' + STATION[n.station].name : n.kind === 'timed' ? (n.rest ? 'Rest' : n.ex.name) : n.kind === 'floor' ? n.section : n.kind === 'rest' ? 'Water break' : n.label) : 'Last block. Finish strong.';
  drawClock(leftNow());
}
function paintRounds() { document.querySelectorAll('#content .rdot').forEach(d => d.classList.toggle('on', +d.dataset.r <= roundsDone)); const s = segs[idx]; const bar = document.querySelector('#content .rounds-bar'); if (bar && s.rounds) bar.classList.toggle('done', roundsDone >= s.rounds); }
$('cue').onclick = () => say($('cue').textContent, { replace: true });
$('cue').onkeydown = e => { if (e.key === 'Enter') say($('cue').textContent, { replace: true }); };
function openZoom(g) {
  $('zoom').hidden = false; Fig.mount($('zoomArt'), window.LTMoves[g.move] || window.LTMoves.rest);
  $('zoomName').textContent = g.name; $('zoomReps').textContent = [g.reps, g.unit].filter(Boolean).join(' '); $('zoomCue').textContent = g.cue || '';
  say(g.cue, { replace: true }); $('zoomClose').focus();
}
$('zoomClose').onclick = () => { $('zoom').hidden = true; };
$('zoom').onclick = e => { if (e.target === $('zoom')) $('zoom').hidden = true; };

$('pause').onclick = () => {
  if (paused) { paused = false; until = performance.now() + remain * 1000; $('pause').textContent = 'Pause'; Fig.setPaused(false); }
  else { remain = leftNow(); paused = true; speech?.cancel(); $('pause').textContent = 'Resume'; }
};
$('skip').onclick = () => next(true);
$('back').onclick = back;
$('end').onclick = () => { if (confirmEnd()) finish(false); };
function confirmEnd() { const b = $('end'); if (b.dataset.armed) { delete b.dataset.armed; b.textContent = 'End'; return true; } b.dataset.armed = '1'; b.textContent = 'Tap again'; setTimeout(() => { delete b.dataset.armed; b.textContent = 'End'; }, 3000); return false; }
$('full').onclick = () => startSession(false);
$('preview').onclick = () => startSession(true);
$('again').onclick = () => { $('done').hidden = true; $('home').hidden = false; renderHome(); window.scrollTo(0, 0); };

/* ---------- Keep the screen on ---------- */
let keepVideo = null;
async function requestWake() {
  try { if (navigator.wakeLock && document.visibilityState === 'visible') { wake = await navigator.wakeLock.request('screen'); return true; } } catch {}
  return false;
}
async function keepAwake(on) {
  if (!on) { try { await wake?.release(); } catch {} wake = null; keepVideo?.pause(); return; }
  const ok = await requestWake();
  if (!ok) {
    // Backup: a tiny silent looping video keeps many phones awake.
    if (!keepVideo) {
      keepVideo = document.createElement('video');
      keepVideo.setAttribute('playsinline', ''); keepVideo.muted = true; keepVideo.loop = true;
      keepVideo.src = 'data:video/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAH9EU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHYTbuMU6uEElTDZ1OsggEeTbuMU6uEHFO7a1OsggHn7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsirXsYMPQkBNgI1MYXZmNjAuMTYuMTAwV0GNTGF2ZjYwLjE2LjEwMESJiECfQAAAAAAAFlSua8GuAQAAAAAAADjXgQFzxYh4rBcv9bAL1JyBACK1nIN1bmSIgQCGhVZfVlA4g4EBI+ODhDuaygDgibCBELqBEJqBAhJUw2f8c3OgY8CAZ8iaRaOHRU5DT0RFUkSHjUxhdmY2MC4xNi4xMDBzc9ZjwItjxYh4rBcv9bAL1GfIoUWjh0VOQ09ERVJEh5RMYXZjNjAuMzEuMTAyIGxpYnZweGfIoUWjiERVUkFUSU9ORIeTMDA6MDA6MDIuMDAwMDAwMDAwAB9DtnXD54EAo6OBAACAEAIAnQEqEAAQAABHCIWFiJmEiAICAAwNYAD+/6tQgKOZgQPoALEBAAEQEAAYADA/9AwAAAD+/6tQgBxTu2uRu4+zgQC3iveBAfGCAZ/wgQM=';
    }
    try { await keepVideo.play(); } catch {}
  }
}
document.addEventListener('visibilitychange', () => {
  // Android drops the wake lock when you switch apps (for example to Spotify). Ask again on return.
  if (document.visibilityState === 'visible' && !$('session').hidden) { requestWake(); keepVideo && !keepVideo.paused && keepVideo.play().catch(() => {}); }
});

/* ---------- Heart rate (beta) ---------- */
function zoneFor(bpm) {
  const max = Number(prefs.maxHr); if (!max) return 'grey';
  const p = bpm / max * 100;
  return p >= 92 ? 'red' : p >= 84 ? 'orange' : p >= 71 ? 'green' : p >= 61 ? 'blue' : 'grey';
}
const ZONE_COLOR = { grey: '#a8ada8', blue: '#5fa8e6', green: '#6fbf73', orange: '#f39a3d', red: '#ef5b5b' };
function paintHr() {
  const b = $('hrBtn');
  if (!hr.bpm) { $('hrVal').textContent = 'HR'; $('hrSub').textContent = 'tap'; b.style.removeProperty('--hr'); b.style.background = ''; return; }
  if (!$('home').hidden) $('hrHomeStatus').textContent = 'Heart rate ' + hr.bpm + (prefs.maxHr ? ' · ' + Math.round(hr.bpm / prefs.maxHr * 100) + '% · ' + ZONE_NAME[zoneFor(hr.bpm)] + ' zone' : ' bpm. Add your max heart rate above to see zones.');
  $('hrVal').textContent = hr.bpm; const z = zoneFor(hr.bpm);
  $('hrSub').textContent = prefs.maxHr ? Math.round(hr.bpm / prefs.maxHr * 100) + '%' : 'bpm';
  b.style.setProperty('--hr', prefs.maxHr ? ZONE_COLOR[z] : '#888'); b.style.background = prefs.maxHr ? ZONE_COLOR[z] + '33' : '';
}
// Live heart rate over Bluetooth (standard heart rate service; works with most bands in Chrome on Android).
let hrDev = null, hrTries = 0;
const hrSay = m => { $('hrHomeStatus').textContent = m; if (!$('session').hidden) $('status').textContent = m; };
function hrRunning() { return fullMode && !$('session').hidden && timerHandle && !paused; }
function onHrValue(e) {
  const v = e.target.value; const bpm = v.getUint8(0) & 1 ? v.getUint16(1, true) : v.getUint8(1);
  if (!bpm) return;
  hr.bpm = bpm;
  if (hrRunning()) { hr.peak = Math.max(hr.peak, bpm); hr.sum += bpm; hr.n++; }
  paintHr();
}
async function hrAttach(dev) {
  const server = await dev.gatt.connect();
  const ch = await (await server.getPrimaryService('heart_rate')).getCharacteristic('heart_rate_measurement');
  await ch.startNotifications();
  ch.removeEventListener('characteristicvaluechanged', onHrValue); ch.addEventListener('characteristicvaluechanged', onHrValue);
  hrDev = dev; hrTries = 0;
  hrSay('Heart rate connected: ' + (dev.name || 'band') + '.' + (prefs.maxHr ? '' : ' Add your max heart rate above to see zones.'));
}
function hrWatchDrops(dev) {
  dev.addEventListener('gattserverdisconnected', async () => {
    hr.bpm = 0; paintHr();
    // try to get it back on its own a few times before asking for a tap
    while (hrTries < 5) {
      hrTries++; hrSay('Heart rate dropped. Reconnecting…');
      await new Promise(r => setTimeout(r, 1500 * hrTries));
      try { await hrAttach(dev); return; } catch (e) { /* try again */ }
    }
    hrSay('Heart rate disconnected. Tap the heart rate button to connect again.');
  });
}
async function connectHr() {
  if (!navigator.bluetooth) { hrSay('Live heart rate needs the installed app or the site in Chrome. You can still fill results from a screenshot.'); return; }
  if (hrDev && hrDev.gatt && hrDev.gatt.connected) { hrSay('Heart rate already connected: ' + (hrDev.name || 'band') + '.'); return; }
  try {
    hrSay('Pick your band from the list…');
    const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
    hrTries = 0; await hrAttach(dev); hrWatchDrops(dev);
  } catch (err) {
    if (err && err.name === 'NotFoundError') hrSay('No band picked. Make sure it is on your arm with the light flashing, and the band’s own app is closed.');
    else hrSay('Couldn’t connect the band. ' + (err && err.message ? err.message : ''));
  }
}
$('hrBtn').onclick = connectHr;
$('hrHome').onclick = connectHr;
// If Chrome remembers the band from last time, try it quietly when the app opens.
try {
  if (navigator.bluetooth && navigator.bluetooth.getDevices) navigator.bluetooth.getDevices().then(async list => {
    for (const dev of list) { try { await hrAttach(dev); hrWatchDrops(dev); return; } catch (e) { /* out of range or asleep */ } }
  }).catch(() => {});
} catch (e) { /* not supported */ }

/* ---------- Log ---------- */
function getLog() { const v = store.get(LOG_KEY, []); return Array.isArray(v) ? v : []; }
$('logForm').onsubmit = e => {
  e.preventDefault();
  const num = id => { const v = $(id).value; return v === '' ? null : Number(v); };
  const zones = ['zGrey', 'zBlue', 'zGreen', 'zOrange', 'zRed'].map(num);
  const row = {
    date: new Date().toISOString(), energy: energyAtStart, sec: wallSec || Math.round(spentBefore), classSec: Math.round(spentBefore), complete: session.complete,
    effort: num('effort'), classId: selected.id, title: selected.title + ' · ' + selected.format, cardio: STATION[resolveStation('tread', currentKit())].name,
    appResults: shotExtra, zones: zones.some(z => z != null) ? zones : null, avgHr: num('avgHr'), peakHr: num('peakHr'), cals: num('cals'), points: num('points'),
    muscles: musclesWorked(segs, idx), rowM: num('rowM'), treadKm: num('treadKm'), notes: $('notes').value.trim() || null,
    distance: num('treadKm'), unit: 'km'
  };
  if (store.set(LOG_KEY, [row, ...getLog()].slice(0, 200))) { $('saveSession').disabled = true; $('savedStatus').textContent = 'Saved on this phone.'; renderHistory(); $('shareSession').hidden = false; $('shareSession').onclick = () => shareRow(row, $('savedStatus')); }
  else $('savedStatus').textContent = 'This browser couldn’t save the log.';
};
// Muscles worked: each work block reached counts once for every muscle its moves hit.
function musclesWorked(segsArr, upto) {
  const M = (window.LTMuscles || {}).MAP || {}; const out = {}; const seen = new Set();
  segsArr.slice(0, upto + 1).forEach(s => {
    if (!(s.kind === 'floor' || (s.kind === 'timed' && !s.rest)) || s.skind === 'warmup' || s.skind === 'cooldown') return;
    const key = s.block; if (seen.has(key)) return; seen.add(key);
    const hit = new Set(); (s.grid || []).forEach(g => (M[g.id || g.ex] || []).forEach(m => hit.add(m)));
    hit.forEach(m => { out[m] = (out[m] || 0) + 1; });
  });
  return out;
}
function coverageText(log, days) {
  const N = (window.LTMuscles || {}).NAMES || {}; const since = Date.now() - days * 864e5; const tot = {};
  log.filter(r => new Date(r.date).getTime() > since && r.muscles).forEach(r => Object.entries(r.muscles).forEach(([m, n]) => { tot[m] = (tot[m] || 0) + n; }));
  if (!Object.keys(tot).length) return '';
  const worked = Object.entries(tot).sort((a, b) => b[1] - a[1]).map(([m, n]) => N[m] + ' ' + n);
  const missed = Object.keys(N).filter(m => !tot[m]).map(m => N[m]);
  return 'Last ' + days + ' days, blocks per muscle: ' + worked.join(' · ') + (missed.length ? '. Not yet: ' + missed.join(', ') + '.' : '. Every group covered.');
}
// ---- share a workout: one tap sends a plain-text summary (Android share sheet, else copy) ----
function shareText(r) {
  const N = (window.LTMuscles || {}).NAMES || {};
  const d = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(r.date));
  const L = ['Lemon Theory workout', d, (r.title || 'Workout') + ', ' + clock(r.sec) + (r.complete ? '' : ' (partial)')];
  const stats = [r.energy != null && 'energy ' + r.energy + '%', r.effort && 'effort ' + r.effort + '/10', r.avgHr && 'avg HR ' + r.avgHr, r.peakHr && 'peak HR ' + r.peakHr,
    r.cals && r.cals + ' cal', (r.points ?? r.splat) != null && (r.points ?? r.splat) + ' lemon drops'].filter(Boolean);
  if (stats.length) L.push(stats.join(' · '));
  if (r.zones) L.push('Zone minutes (grey/blue/green/orange/red): ' + r.zones.map(x => x == null ? '–' : x).join('/'));
  const dist = [r.rowM != null && 'row ' + r.rowM + ' m', r.treadKm != null && 'tread ' + r.treadKm + ' km'].filter(Boolean);
  if (dist.length) L.push(dist.join(' · '));
  if (r.muscles && Object.keys(r.muscles).length) L.push('Muscles: ' + Object.keys(r.muscles).map(m => N[m] || m).join(', '));
  L.push('Notes: ' + (r.notes || 'none'));
  return L.join('\n');
}
async function shareRow(r, statusEl) {
  const text = shareText(r);
  const say = m => { if (statusEl) statusEl.textContent = m; };
  if (navigator.share) {
    try { await navigator.share({ title: 'Lemon Theory workout', text }); say('Shared.'); return; }
    catch (err) { if (err && err.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(text); say('Copied. Paste it in your chat with Claude.'); return; } catch (err) {}
  const ta = document.createElement('textarea'); ta.value = text; ta.rows = 8; ta.readOnly = true; ta.className = 'share-text';
  if (statusEl) { statusEl.replaceChildren('Copy this and paste it in your chat with Claude:', ta); ta.focus(); ta.select(); }
}
function renderHistory() {
  const log = getLog(); $('historyBox').hidden = !log.length; if (!log.length) return;
  const weekAgo = Date.now() - 7 * 864e5;
  const n = log.filter(r => new Date(r.date).getTime() > weekAgo).length;
  $('weekCount').textContent = n + (n === 1 ? ' class' : ' classes') + ' in the last 7 days.';
  const cov = coverageText(log, 30); $('coverage').hidden = !cov; $('coverage').textContent = cov;
  $('shareLatest').onclick = () => shareRow(log[0], $('shareLatestStatus'));
  $('history').replaceChildren(...log.slice(0, 6).map(r => {
    const li = document.createElement('li');
    const d = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(r.date));
    const z = r.zones ? ' · zones ' + r.zones.map(x => x == null ? '–' : x).join('/') : '';
    const line = document.createElement('div'); li.append(line);
    line.textContent = d + ' · ' + (r.title || 'Hybrid 2S') + ' · ' + clock(r.sec) + (r.complete ? '' : ' · partial') + ' · ' + r.energy + '% energy' + (r.effort ? ' · ' + r.effort + '/10' : '') + ((r.points ?? r.splat) != null ? ' · ' + (r.points ?? r.splat) + ' lemon drops' : '') + z;
    if (r.notes) { const n = document.createElement('div'); n.className = 'soft small'; n.textContent = 'Notes: ' + r.notes; li.append(n); }
    const st = document.createElement('div'); st.className = 'soft small';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small-btn share-btn'; b.textContent = 'Share with Claude';
    b.onclick = () => shareRow(r, st); li.append(b, st);
    return li;
  }));
}

renderGymPick();
renderHome();

// ---- fill results from a screenshot of a heart rate app ----
let shotExtra = null;
(function () {
  const inp = $('resultsShot'); if (!inp) return;
  inp.addEventListener('change', async () => {
    const files = [...inp.files]; inp.value = ''; if (!files.length) return;
    const st = $('shotStatus'); st.textContent = 'Reading your screenshot…';
    try {
      const { data } = await LTResultsReader.read(files, m => { st.textContent = m; });
      const set = (id, v) => { if (v == null) return false; const el = $(id); el.value = v; el.classList.add('filled'); return true; };
      let got = 0;
      if (data.zones) ['zGrey', 'zBlue', 'zGreen', 'zOrange', 'zRed'].forEach((id, i) => { got += set(id, data.zones[i]) ? 1 : 0; });
      got += ['avgHr', 'peakHr', 'cals', 'points'].reduce((a, k) => a + (set(k, data[k]) ? 1 : 0), 0);
      shotExtra = (data.duration || data.km != null || data.steps != null) ? { duration: data.duration || null, km: data.km ?? null, steps: data.steps ?? null, type: data.type || null } : shotExtra;
      const extra = shotExtra ? [shotExtra.duration && 'App time ' + shotExtra.duration, shotExtra.km != null && shotExtra.km + ' km', shotExtra.steps != null && shotExtra.steps + ' steps'].filter(Boolean).join(' · ') : '';
      const missing = ['zones', 'avgHr', 'peakHr', 'cals', 'points'].filter(k => data[k] == null).map(k => ({ zones: 'zone minutes', avgHr: 'avg HR', peakHr: 'peak HR', cals: 'calories', points: 'lemon drops' })[k]);
      st.textContent = got ? 'Filled in from your screenshot. Check the highlighted numbers.' + (extra ? ' ' + extra + '.' : '') + (missing.length ? ' Not found: ' + missing.join(', ') + '. Add another screenshot or type them.' : '')
        : 'I couldn’t find the numbers in that picture. Try the workout summary screen, or type them in.';
    } catch (e) {
      st.textContent = 'The screenshot reader couldn’t start here. You can type the numbers in for now.';
    }
  });
})();

// Offline support when the app runs on its own site (the Claude page does not allow this, so failures are ignored).
const APP_VERSION = 'Dec 23a';
if ($('appVersion')) $('appVersion').textContent = 'App version ' + APP_VERSION + '.';
// Installed app: check for updates on each open, and reload once onto a new version while on the home screen.
try {
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude\.ai|claudeusercontent/.test(location.hostname)) {
    const hadController = !!navigator.serviceWorker.controller; let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;
      const onHome = !$('home').hidden;
      if (onHome) { reloaded = true; location.reload(); }
    });
    navigator.serviceWorker.register('sw.js').then(reg => {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => {});
  }
} catch (e) { /* not available here */ }
}
