/* scenes-b.js — more backgrounds: server room, demo room, developer desk, data lab. */
(() => {
  'use strict';
  const { rect, circ, poly, path, seeded, reg } = window.SCN;
  const isNight = t => t === 'night' || t === 'dusk';

  // ---------- server room: racks with blinking lights ----------
  reg('serverroom', (t, id) => {
    let racks = '';
    for (let i = 0; i < 5; i++) {
      const x = 22 + i * 140; racks += rect(x, 120, 116, 300, 'rack', 8) + rect(x + 6, 126, 104, 288, 'rack2', 5);
      for (let j = 0; j < 7; j++) {
        const y = 136 + j * 39; racks += rect(x + 12, y, 92, 30, 'unit', 4) + rect(x + 18, y + 11, 40, 3, 'vent', 1) + rect(x + 18, y + 18, 40, 3, 'vent', 1);
        for (let k = 0; k < 3; k++) { const c = (i + j + k) % 4 === 0 ? 'red' : (i * 3 + j + k) % 3 === 0 ? 'acc' : 'green'; racks += circ(x + 74 + k * 11, y + 15, 3, c + ' led', `style="animation-delay:${(((i * 7 + j * 3 + k) % 9) * 0.37).toFixed(2)}s"`); }
      }
    }
    return `${rect(0, 0, 720, 480, 'darkwall')}${circ(360, 250, 330, 'halo', `fill="url(#${id}r)"`)}
      ${rect(0, 96, 720, 14, 'rack2')}${[60, 200, 340, 480, 620].map(x => path(`M${x} 110q30 40 70 0`, 'cable', 'fill="none" stroke-width="4"')).join('')}
      ${racks}${rect(0, 420, 720, 60, 'floor')}${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => poly(`${i * 90},480 ${i * 90 + 6},480 ${300 + i * 15},420 ${296 + i * 15},420`, 'floor2', 'opacity=".5"')).join('')}`;
  });

  // ---------- meeting room: demo day wall screen ----------
  reg('meeting', (t, id) => {
    let bars = '';
    [34, 58, 46, 84, 70, 104, 92].forEach((h, i) => { bars += `<rect x="${186 + i * 34}" y="${284 - h}" width="22" height="${h}" rx="4" class="k-${i % 2 ? 'brandc' : 'acc'} growbar" style="animation-delay:${(i * .12).toFixed(2)}s"/>`; });
    return `${rect(0, 0, 720, 480, 'wall')}${rect(0, 0, 720, 54, 'wall2')}
      ${[100, 360, 620].map(x => rect(x - 1.5, 0, 3, 92, 'dark') + `<path d="M${x - 34} 112a34 22 0 0 1 68 0z" class="k-lamp"/>`).join('')}
      ${rect(30, 122, 92, 196, 'frame', 8)}${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => rect(36, 128 + i * 16, 80, 9, isNight(t) ? 'mid' : 'win', 2)).join('')}
      ${rect(148, 104, 424, 214, 'dark', 12)}${rect(156, 112, 408, 198, 'screen', 8)}
      ${rect(176, 126, 120, 8, 'win', 3, 'opacity=".75"')}${rect(176, 142, 70, 6, 'win', 3, 'opacity=".4"')}${bars}
      ${path('M184 214L240 190L300 200L366 156L430 172L520 132', 'acc drawline', 'fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"')}
      ${circ(520, 132, 6, 'red pulsedot')}
      ${rect(0, 376, 720, 104, 'floor')}${rect(0, 372, 720, 8, 'floor2')}
      ${[150, 262, 374, 486].map(x => rect(x, 318, 66, 56, 'mid', 14)).join('')}
      ${rect(70, 346, 580, 36, 'furn', 18)}${rect(90, 380, 540, 10, 'floor2', 5, 'opacity=".6"')}
      ${[[170, 'A'], [330, 'B'], [490, 'C']].map(([x]) => rect(x, 334, 52, 12, 'dark', 3) + rect(x + 4, 324, 44, 12, 'screen', 2)).join('')}`;
  });

  // ---------- developer desk: code on screen, city at night ----------
  reg('devdesk', (t, id) => {
    const r = seeded(33); let city = '', code = '';
    for (let x = 48; x < 204; x += 22) { const h = 30 + r() * 90; city += rect(x, 306 - h, 20, h, 'mid'); for (let yy = 306 - h + 8; yy < 300; yy += 14) if (r() > .5) city += rect(x + 5, yy, 5, 6, 'lit', 1); }
    const cols = ['acc', 'brandc', 'win', 'lit', 'acc', 'win', 'brandc', 'acc', 'win', 'lit'], ws = [90, 130, 70, 150, 110, 60, 140, 100, 80, 120];
    cols.forEach((c, i) => { code += rect(278 + (i % 3 === 1 ? 20 : i % 3 === 2 ? 40 : 0), 170 + i * 15, ws[i], 7, c, 3, 'opacity=".9"'); });
    return `${rect(0, 0, 720, 480, 'wall')}
      ${rect(34, 116, 180, 200, 'frame', 10)}${rect(42, 124, 164, 184, 'skyfill', 6, `fill="url(#${id})"`)}${isNight(t) ? `<g class="stars">${stars2(10, 4)}</g>` : ''}<g>${city}</g>
      ${rect(238, 138, 330, 202, 'dark', 12)}${rect(248, 148, 310, 182, 'screen', 6)}${code}${rect(396, 296, 12, 14, 'win caret', 1)}
      ${rect(384, 340, 36, 12, 'dark')}${rect(350, 350, 104, 8, 'dark', 4)}
      ${path('M590 340L640 200', 'dark', 'fill="none" stroke-width="7" stroke-linecap="round"')}${path('M640 200L610 176', 'dark', 'fill="none" stroke-width="7" stroke-linecap="round"')}
      ${poly('566,172 652,160 640,192 580,204', 'lamp')}${poly('580,204 640,192 700,330 540,330', 'beam', 'opacity=".16"')}
      ${rect(0, 358, 720, 122, 'floor')}${rect(10, 352, 700, 18, 'furn', 6)}
      ${rect(300, 336, 170, 14, 'dark', 7)}${rect(308, 339, 154, 3, 'win', 1, 'opacity=".4"')}
      <g class="mug">${rect(516, 322, 30, 32, 'white', 6)}${rect(542, 330, 10, 14, 'white', 5, 'fill-opacity=".8"')}<g class="steam">${path('M524 318q-6-10 0-18q6-8 0-16', 'white st1', 'fill="none" stroke-width="3" stroke-linecap="round" opacity=".6"')}${path('M536 318q-6-10 0-18q6-8 0-16', 'white st2', 'fill="none" stroke-width="3" stroke-linecap="round" opacity=".6"')}</g></g>`;
  });
  function stars2(n, seed) { const r = seeded(seed); let o = ''; for (let i = 0; i < n; i++) o += `<circle class="star" style="animation-delay:${(r() * 3).toFixed(1)}s" cx="${(50 + r() * 150) | 0}" cy="${(130 + r() * 70) | 0}" r="1.4"/>`; return o; }

  // ---------- data lab: dashboards on the wall ----------
  reg('datalab', (t, id) => {
    let bars = '';
    [40, 70, 52, 88, 64].forEach((h, i) => { bars += `<rect x="${290 + i * 30}" y="${248 - h}" width="20" height="${h}" rx="4" class="k-${i % 2 ? 'brandc' : 'acc'} growbar" style="animation-delay:${(i * .15).toFixed(2)}s"/>`; });
    return `${rect(0, 0, 720, 480, 'darkwall')}${circ(360, 220, 330, 'halo', `fill="url(#${id}r)"`)}
      ${[30, 260, 490].map(x => rect(x, 112, 200, 160, 'panel', 14, 'stroke-width="2"') ).join('')}
      ${rect(46, 130, 80, 8, 'win', 3, 'opacity=".7"')}${path('M50 248L90 214L124 230L160 180L196 196L222 150', 'acc drawline', 'fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"')}${circ(222, 150, 6, 'red pulsedot')}
      ${rect(276, 130, 80, 8, 'win', 3, 'opacity=".7"')}${bars}
      ${rect(506, 130, 80, 8, 'win', 3, 'opacity=".7"')}<g class="donut"><circle cx="590" cy="206" r="40" fill="none" class="k-ring" stroke-width="16"/><circle cx="590" cy="206" r="40" fill="none" class="k-ringv" stroke-width="16" stroke-linecap="round" stroke-dasharray="170 251" transform="rotate(-90 590 206)"/></g>
      ${rect(506, 160, 36, 6, 'win', 3, 'opacity=".4"')}${rect(506, 248, 54, 6, 'win', 3, 'opacity=".4"')}
      <rect class="scanline" x="30" y="112" width="26" height="160" rx="13" fill="url(#${id}r)" opacity=".5"/>
      ${rect(0, 318, 720, 162, 'floor')}${rect(0, 314, 720, 8, 'floor2')}
      ${[80, 270, 460].map(x => rect(x, 296, 180, 20, 'rack', 6) + rect(x + 60, 262, 60, 36, 'dark', 5) + rect(x + 66, 268, 48, 24, 'screen', 3)).join('')}`;
  });
})();
