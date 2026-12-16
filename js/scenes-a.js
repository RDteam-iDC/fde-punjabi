/* scenes-a.js — animated, flat-illustration backgrounds (720x480 design units). Colours come from CSS (scene.css),
   so a scene follows the theme and the time of day: day | dawn | dusk | night.  No images, no network. */
(() => {
  'use strict';
  let uid = 0;
  const S = window.SCN = { fns: {} };
  // k = colour role (+ optional extra classes). Elements drawn as outlines (fill="none") use the stroke palette "s-".
  const cls = (k, x2) => (/fill="none"/.test(x2) ? 's-' : 'k-') + k;
  const rect = (x, y, w, h, k, rx = 0, x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${cls(k, x2)}" ${x2}/>`;
  const circ = (x, y, r, k, x2 = '') => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls(k, x2)}" ${x2}/>`;
  const poly = (pts, k, x2 = '') => `<polygon points="${pts}" class="${cls(k, x2)}" ${x2}/>`;
  const path = (d, k, x2 = '') => `<path d="${d}" class="${cls(k, x2)}" ${x2}/>`;
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  Object.assign(S, { rect, circ, poly, path, seeded });
  S.reg = (name, fn) => { S.fns[name] = fn; };
  S.build = (name, time = 'day') => {
    const id = 'sg' + (++uid), body = (S.fns[name] || S.fns.skyline)(time, id);
    return `<svg class="scn-svg" viewBox="0 0 720 480" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sk1"/><stop offset="1" class="sk2"/></linearGradient>
      <radialGradient id="${id}r" cx=".5" cy=".5" r=".5"><stop offset="0" class="gl1"/><stop offset="1" class="gl2"/></radialGradient></defs>${body}</svg>`;
  };
  const stars = (n, seed, ymax) => { const r = seeded(seed); let o = ''; for (let i = 0; i < n; i++) o += `<circle class="star" style="animation-delay:${(r() * 3).toFixed(1)}s" cx="${(r() * 720) | 0}" cy="${(r() * ymax) | 0}" r="${(0.8 + r() * 1.5).toFixed(1)}"/>`; return o; };
  const isNight = t => t === 'night' || t === 'dusk';

  // ---------- skyline: the hospital at the centre of the city (cover, finals) ----------
  S.reg('skyline', (t, id) => {
    const r = seeded(7); let far = '', mid = '', win = '';
    for (let x = -10; x < 730; x += 46) { const h = 60 + r() * 120; far += rect(x, 340 - h, 44, h + 60, 'far'); }
    for (let x = 0; x < 730; x += 62) {
      if (x > 220 && x < 480) continue;
      const h = 80 + r() * 110, w = 56; mid += rect(x, 400 - h, w, h + 40, 'mid');
      for (let yy = 400 - h + 12; yy < 392; yy += 22) for (let xx = x + 8; xx < x + w - 8; xx += 16) if (r() > .45) win += `<rect x="${xx}" y="${yy}" width="8" height="10" rx="1.5" class="k-lit" style="animation-delay:${(r() * 4).toFixed(1)}s"/>`;
    }
    let hw = '';
    for (let c = 0; c < 4; c++) for (let rr = 0; rr < 3; rr++) hw += rect(278 + c * 44, 262 + rr * 40, 26, 26, (c + rr) % 3 === 0 ? 'lit' : 'win', 4);
    return `${rect(0, 0, 720, 480, 'skyfill', 0, `fill="url(#${id})"`)}
      ${isNight(t) ? `<g class="stars">${stars(46, 3, 230)}</g>` : ''}
      <g class="sunmoon">${circ(585, 165, 70, 'halo', `fill="url(#${id}r)"`)}${circ(585, 165, 30, isNight(t) ? 'moon' : 'sun')}</g>
      <g class="cloud cl1"><ellipse cx="130" cy="140" rx="56" ry="15" class="k-cloud"/><ellipse cx="170" cy="128" rx="34" ry="14" class="k-cloud"/></g>
      <g class="cloud cl2"><ellipse cx="470" cy="108" rx="48" ry="12" class="k-cloud"/><ellipse cx="500" cy="98" rx="28" ry="11" class="k-cloud"/></g>
      <g class="px-far">${far}</g><g class="px-mid">${mid}${win}</g>
      <g class="hosp">${rect(262, 232, 196, 178, 'hosp', 10)}${rect(262, 232, 196, 18, 'brandc', 10)}${hw}
        ${rect(334, 352, 52, 58, 'dark', 6)}${rect(338, 356, 22, 54, 'win', 3)}${rect(362, 356, 22, 54, 'win', 3)}
        <g class="cross">${rect(336, 188, 48, 48, 'red', 10)}${rect(353, 197, 14, 30, 'white', 3)}${rect(345, 205, 30, 14, 'white', 3)}</g></g>
      ${rect(0, 410, 720, 70, 'ground')}${rect(0, 446, 720, 6, 'road')}
      <g class="road-dash">${rect(0, 447, 1440, 3, 'white', 0, 'opacity=".5" stroke-dasharray="26 22"')}</g>
      ${[[70, 392], [152, 398], [590, 394], [664, 398]].map(([x, y]) => rect(x - 3, y, 6, 22, 'trunk') + circ(x, y - 6, 24, 'tree')).join('')}`;
  });

  // ---------- office: the CareWell team room ----------
  S.reg('office', (t, id) => {
    const r = seeded(11); let city = '';
    for (let x = 96; x < 626; x += 34) { const h = 30 + r() * 90; city += rect(x, 300 - h, 32, h, r() > .5 ? 'far' : 'mid'); }
    return `${rect(0, 0, 720, 480, 'wall')}
      <g>${rect(84, 112, 552, 196, 'frame', 12)}${rect(92, 120, 536, 180, 'skyfill', 6, `fill="url(#${id})"`)}
      ${isNight(t) ? `<g class="stars">${stars(14, 5, 160)}</g>` : circ(560, 160, 20, 'sun')}<g class="px-far">${city}</g>
      ${rect(358, 120, 4, 180, 'frame')}${rect(92, 214, 536, 4, 'frame')}</g>
      ${[170, 360, 550].map(x => rect(x - 1.5, 0, 3, 112, 'dark') + `<path d="M${x - 30} 132a30 24 0 0 1 60 0z" class="k-lamp"/>${circ(x, 132, 9, 'lit lampbulb')}`).join('')}
      ${rect(0, 350, 720, 130, 'floor')}${rect(0, 346, 720, 8, 'floor2')}
      ${[[120, 'A'], [420, 'B']].map(([x, k]) => `<g class="desk ${k}">${rect(x, 322, 190, 14, 'furn', 3)}${rect(x + 12, 336, 8, 36, 'furn2')}${rect(x + 170, 336, 8, 36, 'furn2')}
        ${rect(x + 46, 262, 98, 58, 'dark', 6)}${rect(x + 52, 268, 86, 44, 'screen', 3)}${rect(x + 60, 278, 40, 5, 'acc', 2)}${rect(x + 60, 289, 62, 5, 'win', 2, 'opacity=".7"')}${rect(x + 60, 300, 28, 5, 'brandc', 2)}${rect(x + 90, 320, 10, 4, 'dark')}</g>`).join('')}
      ${[[40, 372], [660, 374]].map(([x, y]) => rect(x - 18, y, 36, 40, 'furn2', 6) + `<g class="leaf">${path(`M${x} ${y} q-30 -20 -10 -56 q16 22 10 56z`, 'tree')}${path(`M${x} ${y} q28 -16 14 -52 q-20 20 -14 52z`, 'tree')}</g>`).join('')}`;
  });

  // ---------- lobby: hospital reception with the booking board ----------
  S.reg('lobby', (t, id) => {
    let board = '';
    for (let c = 0; c < 6; c++) for (let rr = 0; rr < 4; rr++) board += rect(446 + c * 34, 136 + rr * 28, 28, 22, (c * 3 + rr * 5) % 7 === 0 ? 'acc slotblink' : (c + rr) % 3 === 0 ? 'brandc' : 'panel2', 4);
    return `${rect(0, 0, 720, 480, 'wall')}${rect(0, 0, 720, 60, 'wall2')}
      ${[90, 270, 450, 630].map(x => rect(x - 50, 40, 100, 10, 'lit', 5, 'opacity=".85"')).join('')}
      ${rect(70, 120, 120, 120, 'frame', 18)}${rect(78, 128, 104, 104, 'win', 12)}<g class="cross">${rect(116, 148, 28, 64, 'red', 6)}${rect(98, 166, 64, 28, 'red', 6)}</g>
      ${rect(436, 124, 220, 126, 'dark', 12)}${board}
      ${rect(0, 372, 720, 108, 'floor')}${rect(0, 368, 720, 8, 'floor2')}
      ${[...Array(8)].map((_, i) => rect(i * 96, 376, 2, 104, 'floor2', 0, 'opacity=".6"')).join('')}
      <g>${rect(200, 292, 320, 96, 'furn', 14)}${rect(190, 280, 340, 18, 'furn2', 9)}
        ${rect(310, 232, 78, 50, 'dark', 6)}${rect(316, 238, 66, 38, 'screen', 3)}${rect(324, 247, 30, 5, 'acc', 2)}${rect(324, 258, 44, 5, 'win', 2, 'opacity=".7"')}${rect(342, 282, 10, 6, 'dark')}
        ${circ(450, 274, 8, 'lit')}${rect(444, 280, 12, 5, 'dark')}</g>
      ${[570, 610, 650].map(x => rect(x, 336, 34, 34, 'mid', 8) + rect(x - 2, 366, 38, 6, 'furn2', 3)).join('')}
      ${rect(662, 300, 30, 50, 'furn2', 6)}<g class="leaf">${path('M677 300 q-34 -24 -12 -62 q18 26 12 62z', 'tree')}${path('M677 300 q30 -20 16 -58 q-22 22 -16 58z', 'tree')}</g>`;
  });

  // ---------- launch: pick your launchpad ----------
  S.reg('launch', (t, id) => {
    const r = seeded(21); let city = '';
    for (let x = -6; x < 730; x += 40) { const h = 24 + r() * 56; city += rect(x, 392 - h, 38, h + 20, 'far'); }
    let lat = ''; for (let y = 170; y < 392; y += 30) lat += path(`M470 ${y}L500 ${y + 30}M500 ${y}L470 ${y + 30}`, 'gantry', 'fill="none" stroke-width="2.5"');
    return `${rect(0, 0, 720, 480, 'skyfill', 0, `fill="url(#${id})"`)}<g class="stars">${stars(60, 9, 300)}</g>
      ${circ(120, 170, 26, 'moon')}${circ(120, 170, 54, 'halo', `fill="url(#${id}r)"`)}
      <g class="px-far">${city}</g>
      ${rect(466, 150, 38, 250, 'gantry', 0, 'fill="none" stroke-width="3"')}${lat}${rect(430, 196, 38, 8, 'gantryf')}
      <g class="rocket">
        <g class="flame">${path('M338 372q22 80 44 0z', 'flame1')}${path('M348 372q12 50 24 0z', 'flame2')}</g>
        ${poly('326,300 292,368 326,350', 'brandc')}${poly('394,300 428,368 394,350', 'brandc')}
        ${path('M360 110C332 160 326 214 326 262L394 262C394 214 388 160 360 110Z', 'white')}${rect(326, 250, 68, 108, 'white', 6)}
        ${path('M360 110C346 134 338 156 334 176L386 176C382 156 374 134 360 110Z', 'red')}${rect(326, 300, 68, 16, 'brandc')}
        ${circ(360, 224, 17, 'frame')}${circ(360, 224, 12, 'screen')}${circ(355, 219, 4, 'win', 'opacity=".7"')}
        ${rect(344, 356, 32, 14, 'dark', 4)}</g>
      ${rect(0, 392, 720, 88, 'ground')}${rect(300, 384, 120, 14, 'dark', 4)}
      <g class="smoke">${circ(318, 384, 16, 'cloud')}${circ(404, 386, 18, 'cloud')}${circ(360, 392, 14, 'cloud')}</g>`;
  });

  // ---------- ward: a hospital corridor in one-point perspective ----------
  S.reg('ward', (t, id) => {
    const bottom = x => 480 - 0.6 * x, top = x => 0.6333 * x, door = (x1, x2, side) => {
      const f = x => bottom(x) - 0.64 * (bottom(x) - top(x)), X = x => (side ? 720 - x : x);
      return poly(`${X(x1)},${bottom(x1)} ${X(x1)},${f(x1)} ${X(x2)},${f(x2)} ${X(x2)},${bottom(x2)}`, 'door') +
        poly(`${X(x1 + 6)},${bottom(x1 + 6) - 4} ${X(x1 + 6)},${f(x1 + 6) + 8} ${X(x2 - 4)},${f(x2 - 4) + 5} ${X(x2 - 4)},${bottom(x2 - 4) - 3}`, 'doorin');
    };
    let lights = '';
    [28, 84, 140, 196, 250].forEach(xd => { const w = (720 - 2 * xd) * 0.3, y = top(xd) + 5, h = 9 * (1 - xd / 330); lights += rect(360 - w / 2, y, w, h, 'lit panelglow', 3); });
    return `${rect(0, 0, 720, 480, 'wall')}
      ${poly('0,0 720,0 420,190 300,190', 'ceil')}${poly('0,0 300,190 300,300 0,480', 'wall2')}${poly('720,0 420,190 420,300 720,480', 'wall2')}
      ${poly('0,480 300,300 420,300 720,480', 'floor')}${rect(300, 190, 120, 110, 'wall')}
      ${door(30, 118, 0)}${door(150, 215, 0)}${door(30, 118, 1)}${door(150, 215, 1)}${door(232, 270, 0)}${door(232, 270, 1)}
      ${rect(324, 214, 72, 86, 'door', 3)}${rect(330, 220, 60, 80, 'doorin', 2)}${rect(338, 196, 44, 14, 'green', 4)}
      ${lights}${poly('250,480 330,300 390,300 470,480', 'floorglow', 'opacity=".28"')}
      <g class="gurney">${rect(560, 340, 110, 16, 'furn', 6)}${rect(570, 356, 6, 34, 'furn2')}${rect(654, 356, 6, 34, 'furn2')}${circ(573, 392, 9, 'dark')}${circ(657, 392, 9, 'dark')}${rect(560, 330, 110, 12, 'win', 6, 'opacity=".9"')}</g>`;
  });
})();
