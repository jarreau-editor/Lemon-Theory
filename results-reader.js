// Lemon Theory: read results from a screenshot of a heart rate app's workout summary.
// Text recognition runs on the phone (Tesseract, loaded only when used). Nothing is uploaded.
(function (root) {
  const LIB = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  const LANG = 'https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng@1.0.0/4.0.0_best_int';
  let worker = null;

  function num(s) { const v = parseFloat(String(s).replace(/,/g, '').replace(/[oO]/g, '0')); return isFinite(v) ? v : null; }

  // Pull the numbers out of the recognised text. Works on one or several screenshots.
  function parse(text) {
    const out = {};
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const all = lines.join('\n');
    const dur = all.match(/Duration\s*[-–:]?\s*(\d{1,2}:\d{2}(?::\d{2})?)/i);
    if (dur) out.duration = dur[1];
    const type = all.match(/([A-Z][A-Z0-9 ]{2,30}WORKOUT|ORANGE\s*\d+G?|TREAD\s*50|STRENGTH\s*50|DRI-?TRI|ORANGE\s*60)/);
    if (type) out.type = type[1].replace(/\s+/g, ' ').trim();
    // zone minutes: the line of 5 whole numbers just above "MINUTES / ZONE"
    const zi = lines.findIndex(l => /MINUTES\s*\/?\s*ZONE/i.test(l));
    if (zi > 0) {
      for (let k = zi - 1; k >= Math.max(0, zi - 3); k--) {
        const n = (lines[k].match(/\b\d{1,3}\b/g) || []).map(Number);
        if (n.length >= 5) { out.zones = n.slice(-5); break; }
      }
    }
    // calories and points sit at the end of the line with the start time
    const cs = all.match(/\d{1,2}:\d{2}\s*[AP]\.?\s*M\.?\s+(\d{2,4})\s+(\d{1,3})\b/i);
    if (cs) { out.cals = +cs[1]; out.points = +cs[2]; }
    else if (dur) {
      const di = lines.findIndex(l => /Duration/i.test(l));
      for (let k = di - 1; k >= Math.max(0, di - 3); k--) { const m = lines[k].match(/(\d{2,4})\s+(\d{1,3})\s*$/); if (m) { out.cals = +m[1]; out.points = +m[2]; break; } }
    }
    // the stats row: a line of labels with the numbers on the line above
    const KEYS = [['avgHr', /Avg\.?\s*HR/i], ['peakHr', /(Peak|Max)\.?\s*HR/i], ['km', /Kilomet|\bkm\b/i], ['miles', /\bMiles?\b/i], ['steps', /Steps/i], ['cals', /Calories|\bCal\b/i]];
    lines.forEach((l, i) => {
      const found = KEYS.map(([k, re]) => { const m = l.match(re); return m ? [k, m.index] : null; }).filter(Boolean).sort((a, b) => a[1] - b[1]);
      if (!found.length || i === 0) return;
      const n = (lines[i - 1].match(/\d[\d,]*(?:\.\d+)?/g) || []).map(num);
      if (n.length < found.length) return;
      const take = n.slice(-found.length);
      const fits = (k, v) => k === 'avgHr' || k === 'peakHr' ? v >= 40 && v <= 240 && v % 1 === 0 : k === 'steps' ? v % 1 === 0 : true;
      found.forEach(([k], j) => { if (out[k] == null && fits(k, take[j])) out[k] = take[j]; });
    });
    // fallback when some labels are hidden (buttons can cover them): read the number row by shape
    // (two heart rates, then a distance with a decimal point, then steps)
    if (out.avgHr == null || out.peakHr == null || out.steps == null || out.km == null) {
      const li = lines.findIndex((l, i) => i > 0 && /Avg\.?\s*HR|(Peak|Max)\.?\s*HR|Steps/i.test(l));
      if (li > 0) {
        const toks = lines[li - 1].match(/\d[\d,]*(?:\.\d+)?/g) || [];
        const hrs = [];
        toks.forEach(t => {
          const v = num(t); if (v == null) return;
          if (/\./.test(t) && v < 100) { if (out.km == null && out.miles == null) out.km = v; }
          else if (v >= 40 && v <= 240 && hrs.length < 2) hrs.push(v);
          else if (v >= 100 && v < 100000 && out.steps == null) out.steps = v;
        });
        if (hrs.length === 2) { if (out.avgHr == null) out.avgHr = Math.min(...hrs); if (out.peakHr == null) out.peakHr = Math.max(...hrs); }
        else if (hrs.length === 1 && out.avgHr == null) out.avgHr = hrs[0];
      }
    }
    if (out.miles != null && out.km == null) out.km = +(out.miles * 1.609).toFixed(2);
    delete out.miles;
    // sanity checks so a misread never fills nonsense
    if (out.avgHr != null && (out.avgHr < 40 || out.avgHr > 230)) delete out.avgHr;
    if (out.peakHr != null && (out.peakHr < 40 || out.peakHr > 240)) delete out.peakHr;
    if (out.zones && out.zones.reduce((a, b) => a + b, 0) > 240) delete out.zones;
    if (out.cals != null && (out.cals < 20 || out.cals > 3000)) delete out.cals;
    if (out.points != null && out.points > 120) delete out.points;
    return out;
  }

  function loadLib() {
    if (root.Tesseract) return Promise.resolve(root.Tesseract);
    return new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = LIB; s.async = true;
      s.onload = () => root.Tesseract ? res(root.Tesseract) : rej(new Error('reader did not load'));
      s.onerror = () => rej(new Error('reader did not load'));
      document.head.appendChild(s);
    });
  }

  // Anything that isn't near-white becomes black, so grey, orange and red digits on a white card stand out.
  async function highContrast(file) {
    if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') return null;
    const bmp = await createImageBitmap(file);
    const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
    const ctx = c.getContext('2d'); if (!ctx) return null; ctx.drawImage(bmp, 0, 0);
    const img = ctx.getImageData(0, 0, c.width, c.height), p = img.data;
    for (let i = 0; i < p.length; i += 4) { const v = Math.min(p[i], p[i + 1], p[i + 2]) < 200 ? 0 : 255; p[i] = p[i + 1] = p[i + 2] = v; }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  async function read(files, onStatus) {
    const T = await loadLib();
    if (!worker) {
      onStatus && onStatus('Getting the reader ready (first time takes a few seconds)…');
      worker = await T.createWorker('eng', 1, { langPath: LANG, logger: m => { if (m.status === 'recognizing text' && onStatus) onStatus('Reading… ' + Math.round(m.progress * 100) + '%'); } });
    }
    let text = '', boosted = '';
    for (const f of files) {
      const r = await worker.recognize(f); text += '\n' + r.data.text;
      // second pass on a high-contrast copy: pale and coloured numbers (like the zone minutes) read much better
      try { const c = await highContrast(f); if (c) { const r2 = await worker.recognize(c); boosted += '\n' + r2.data.text; } } catch (e) { /* first pass still counts */ }
    }
    const data = parse(text), extra = boosted ? parse(boosted) : {};
    Object.keys(extra).forEach(k => { if (data[k] == null) data[k] = extra[k]; });
    return { text: text + '\n' + boosted, data };
  }

  const api = { parse, read };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LTResultsReader = api;
})(typeof window !== 'undefined' ? window : globalThis);
