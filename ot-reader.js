// Lemon Theory: read results from a screenshot of the heart rate app's workout summary.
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
    // calories and splat points sit at the end of the line with the start time
    const cs = all.match(/\d{1,2}:\d{2}\s*[AP]\.?\s*M\.?\s+(\d{2,4})\s+(\d{1,3})\b/i);
    if (cs) { out.cals = +cs[1]; out.splat = +cs[2]; }
    else if (dur) {
      const di = lines.findIndex(l => /Duration/i.test(l));
      for (let k = di - 1; k >= Math.max(0, di - 3); k--) { const m = lines[k].match(/(\d{2,4})\s+(\d{1,3})\s*$/); if (m) { out.cals = +m[1]; out.splat = +m[2]; break; } }
    }
    // the stats row: a line of labels with the numbers on the line above
    const KEYS = [['avgHr', /Avg\.?\s*HR/i], ['peakHr', /(Peak|Max)\.?\s*HR/i], ['km', /Kilomet|\bkm\b/i], ['miles', /\bMiles?\b/i], ['steps', /Steps/i], ['cals', /Calories|\bCal\b/i], ['splat', /Splat/i]];
    lines.forEach((l, i) => {
      const found = KEYS.map(([k, re]) => { const m = l.match(re); return m ? [k, m.index] : null; }).filter(Boolean).sort((a, b) => a[1] - b[1]);
      if (!found.length || i === 0) return;
      const n = (lines[i - 1].match(/\d[\d,]*(?:\.\d+)?/g) || []).map(num);
      if (n.length < found.length) return;
      const take = n.slice(-found.length);
      found.forEach(([k], j) => { if (out[k] == null) out[k] = take[j]; });
    });
    if (out.miles != null && out.km == null) out.km = +(out.miles * 1.609).toFixed(2);
    delete out.miles;
    // sanity checks so a misread never fills nonsense
    if (out.avgHr != null && (out.avgHr < 40 || out.avgHr > 230)) delete out.avgHr;
    if (out.peakHr != null && (out.peakHr < 40 || out.peakHr > 240)) delete out.peakHr;
    if (out.zones && out.zones.reduce((a, b) => a + b, 0) > 240) delete out.zones;
    if (out.cals != null && (out.cals < 20 || out.cals > 3000)) delete out.cals;
    if (out.splat != null && out.splat > 120) delete out.splat;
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

  async function read(files, onStatus) {
    const T = await loadLib();
    if (!worker) {
      onStatus && onStatus('Getting the reader ready (first time takes a few seconds)…');
      worker = await T.createWorker('eng', 1, { langPath: LANG, logger: m => { if (m.status === 'recognizing text' && onStatus) onStatus('Reading… ' + Math.round(m.progress * 100) + '%'); } });
    }
    let text = '';
    for (const f of files) { const r = await worker.recognize(f); text += '\n' + r.data.text; }
    return { text, data: parse(text) };
  }

  const api = { parse, read };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LTOTReader = api;
})(typeof window !== 'undefined' ? window : globalThis);
