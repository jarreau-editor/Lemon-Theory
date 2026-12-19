// Lemon Theory: flat station icons and the water bottle, shown on station changes and water breaks.
(function (root) {
  const C = { dark: '#3d4a45', mid: '#6f7f79', light: '#a9b8b2', lemon: '#ebd176', water: '#5fc4d9', waterDeep: '#3a9fb8', white: '#e9efe9' };
  const wrap = (body, label) => `<svg viewBox="0 0 120 90" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const ICON = {
    row: () => wrap(`
      <rect x="10" y="66" width="86" height="6" rx="3" fill="${C.mid}"/>
      <rect x="14" y="72" width="6" height="8" rx="2" fill="${C.dark}"/><rect x="84" y="72" width="6" height="8" rx="2" fill="${C.dark}"/>
      <circle cx="96" cy="54" r="17" fill="${C.dark}"/><circle cx="96" cy="54" r="11" fill="${C.mid}"/><circle cx="96" cy="54" r="3" fill="${C.light}"/>
      <rect x="34" y="56" width="20" height="8" rx="3" fill="${C.lemon}"/>
      <path d="M70 66 L76 52 L82 52" stroke="${C.light}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M79 47 h14" stroke="${C.lemon}" stroke-width="5" stroke-linecap="round"/>`, 'Rower'),
    tread: () => wrap(`
      <path d="M8 74 L92 74 L100 66 L16 66 Z" fill="${C.mid}"/><path d="M8 74 L92 74 L92 80 L8 80 Z" fill="${C.dark}"/>
      <rect x="20" y="67" width="70" height="3" rx="1.5" fill="${C.dark}"/>
      <path d="M90 68 L100 18" stroke="${C.light}" stroke-width="5" stroke-linecap="round"/>
      <path d="M100 18 L82 22" stroke="${C.light}" stroke-width="5" stroke-linecap="round"/>
      <rect x="88" y="10" width="24" height="13" rx="3" fill="${C.dark}" transform="rotate(-12 100 16)"/>
      <rect x="93" y="13" width="14" height="6" rx="1.5" fill="${C.lemon}" transform="rotate(-12 100 16)"/>`, 'Treadmill'),
    bike: () => wrap(`
      <circle cx="74" cy="56" r="20" fill="${C.dark}"/><circle cx="74" cy="56" r="12" fill="${C.mid}"/>
      <path d="M30 80 h70" stroke="${C.mid}" stroke-width="6" stroke-linecap="round"/>
      <path d="M44 80 L50 40 M74 56 L50 40 L84 30" stroke="${C.light}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="38" y="33" width="24" height="7" rx="3.5" fill="${C.lemon}"/><path d="M80 26 h14" stroke="${C.lemon}" stroke-width="5" stroke-linecap="round"/>`, 'Bike'),
    strider: () => wrap(`
      <path d="M12 78 L96 78" stroke="${C.mid}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="86" cy="66" r="11" fill="${C.dark}"/>
      <path d="M86 66 L92 16" stroke="${C.light}" stroke-width="5" stroke-linecap="round"/>
      <path d="M28 70 L70 64 M30 62 L72 72" stroke="${C.lemon}" stroke-width="6" stroke-linecap="round"/>
      <path d="M84 16 h16" stroke="${C.lemon}" stroke-width="5" stroke-linecap="round"/>`, 'Strider'),
    floor: () => wrap(`
      <path d="M6 76 L96 76 L112 64 L22 64 Z" fill="#3f6b5b"/><path d="M6 76 L96 76 L96 80 L6 80 Z" fill="#2c4d41"/>
      <rect x="34" y="40" width="44" height="7" rx="3" fill="${C.light}"/>
      <rect x="22" y="28" width="12" height="31" rx="4" fill="${C.dark}"/><rect x="78" y="28" width="12" height="31" rx="4" fill="${C.dark}"/>
      <rect x="14" y="33" width="8" height="21" rx="3" fill="${C.mid}"/><rect x="90" y="33" width="8" height="21" rx="3" fill="${C.mid}"/>`, 'Floor'),
    march: () => ICON.floor()
  };
  function station(id) { return (ICON[id] || ICON.floor)(); }
  // Water bottle with a gently moving water line.
  function bottle(label) {
    return `<svg viewBox="0 0 120 120" role="img" aria-label="${label || 'Water break'}" xmlns="http://www.w3.org/2000/svg">
      <defs><clipPath id="ltBottleIn"><path d="M44 40 Q44 32 52 30 L68 30 Q76 32 76 40 L78 100 Q78 108 70 108 L50 108 Q42 108 42 100 Z"/></clipPath></defs>
      <rect x="50" y="10" width="20" height="12" rx="3" fill="${C.lemon}"/>
      <rect x="53" y="20" width="14" height="10" rx="2" fill="${C.mid}"/>
      <path d="M44 40 Q44 32 52 30 L68 30 Q76 32 76 40 L78 100 Q78 108 70 108 L50 108 Q42 108 42 100 Z" fill="#2a3532" stroke="${C.light}" stroke-width="3"/>
      <g clip-path="url(#ltBottleIn)">
        <path class="lt-water" d="M20 62 Q35 56 50 62 T80 62 T110 62 L110 120 L20 120 Z" fill="${C.water}"/>
        <rect x="47" y="70" width="5" height="30" rx="2.5" fill="#ffffff" opacity=".35"/>
      </g>
      <path d="M44 52 h32 M44 84 h33" stroke="${C.waterDeep}" stroke-width="2" opacity=".6"/>
    </svg>`;
  }
  // Station change: where you are now, an arrow, where you go next.
  function change(from, to) {
    return `<div class="lt-change"><div class="lt-st">${station(from)}<span>${name(from)}</span></div><div class="lt-arrow" aria-hidden="true"><i></i><i></i><i></i></div><div class="lt-st to">${station(to)}<span>${name(to)}</span></div></div>`;
  }
  function name(id) { return { row: 'Rower', tread: 'Treadmill', bike: 'Bike', strider: 'Strider', floor: 'Floor', march: 'Floor cardio' }[id] || 'Floor'; }

  // Small gear icons for "what you need next".
  const G = { s: '#dfe3df', d: '#8e9a95', l: '#ebd176' };
  const gw = (b, label) => `<svg viewBox="0 0 48 48" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
  const GEAR = {
    db: ['Dumbbells', () => gw(`<rect x="13" y="21" width="22" height="6" rx="2" fill="${G.d}"/><rect x="7" y="13" width="7" height="22" rx="2.5" fill="${G.s}"/><rect x="34" y="13" width="7" height="22" rx="2.5" fill="${G.s}"/><rect x="3" y="17" width="4" height="14" rx="2" fill="${G.d}"/><rect x="41" y="17" width="4" height="14" rx="2" fill="${G.d}"/>`, 'Dumbbells')],
    kb: ['Kettlebell', () => gw(`<path d="M16 20 Q16 8 24 8 Q32 8 32 20" fill="none" stroke="${G.s}" stroke-width="4.5"/><path d="M11 32 Q11 18 24 18 Q37 18 37 32 Q37 41 30 42 L18 42 Q11 41 11 32Z" fill="${G.s}"/>`, 'Kettlebell')],
    ball: ['Med ball', () => gw(`<circle cx="24" cy="25" r="16" fill="${G.s}"/><path d="M9 21 Q24 28 39 21 M12 33 Q24 26 36 33" stroke="${G.d}" stroke-width="2.5" fill="none"/>`, 'Med ball')],
    trx: ['TRX', () => gw(`<path d="M20 4 L15 30 M28 4 L33 30" stroke="${G.l}" stroke-width="3.5" stroke-linecap="round"/><rect x="10" y="30" width="10" height="11" rx="3" fill="${G.s}"/><rect x="28" y="30" width="10" height="11" rx="3" fill="${G.s}"/><circle cx="24" cy="4" r="3" fill="${G.d}"/>`, 'TRX')],
    benchBack: ['Bench', () => gw(`<rect x="6" y="26" width="30" height="6" rx="2" fill="${G.s}"/><path d="M30 26 L40 8" stroke="${G.s}" stroke-width="6" stroke-linecap="round"/><path d="M12 32 V42 M30 32 V42" stroke="${G.d}" stroke-width="4" stroke-linecap="round"/>`, 'Bench')],
    bench: ['Bench', () => gw(`<rect x="5" y="22" width="38" height="7" rx="2" fill="${G.s}"/><path d="M12 29 V41 M36 29 V41" stroke="${G.d}" stroke-width="4" stroke-linecap="round"/>`, 'Bench')],
    step: ['Step', () => gw(`<path d="M6 34 L12 22 L42 22 L42 30 L36 34 Z" fill="${G.s}"/><path d="M6 34 L36 34 L36 40 L6 40 Z" fill="${G.d}"/><rect x="10" y="40" width="5" height="3" fill="${G.l}"/><rect x="27" y="40" width="5" height="3" fill="${G.l}"/>`, 'Step')],
    bands: ['Band', () => gw(`<ellipse cx="24" cy="24" rx="17" ry="11" fill="none" stroke="${G.l}" stroke-width="5"/>`, 'Band')],
    mat: ['Mat', () => gw(`<path d="M4 34 L34 34 L44 24 L14 24 Z" fill="#4f8a74"/><path d="M4 34 L34 34 L34 38 L4 38 Z" fill="#33604f"/><circle cx="39" cy="18" r="6" fill="none" stroke="#4f8a74" stroke-width="4"/>`, 'Mat')],
    rower: ['Rower', () => gw(`<rect x="3" y="34" width="34" height="4" rx="2" fill="${G.d}"/><circle cx="38" cy="28" r="9" fill="${G.s}"/><rect x="12" y="29" width="10" height="5" rx="2" fill="${G.l}"/>`, 'Rower')],
    body: ['Bodyweight', () => gw(`<circle cx="24" cy="9" r="5" fill="${G.s}"/><path d="M24 15 V30 M24 30 L17 43 M24 30 L31 43 M12 20 L24 18 L36 20" stroke="${G.s}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`, 'Bodyweight')]
  };
  function gear(ids) { return `<div class="gear-row">${ids.map(id => GEAR[id] ? `<div class="gear">${GEAR[id][1]()}<span>${GEAR[id][0]}</span></div>` : '').join('')}</div>`; }

  function runner() {
    return `<svg viewBox="0 0 64 64" role="img" aria-label="Treadmill" xmlns="http://www.w3.org/2000/svg"><circle cx="38" cy="10" r="6" fill="${C.lemon}"/><path d="M34 19 L26 34 L36 40 L32 56 M26 34 L16 44 M33 21 L44 30 L52 26 M33 21 L22 24 L16 32" stroke="${C.white}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M4 60 H60" stroke="${C.mid}" stroke-width="4" stroke-linecap="round"/></svg>`;
  }
  const api = { station, bottle, change, gear, runner };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LTIcons = api;
})(typeof window !== 'undefined' ? window : globalThis);
