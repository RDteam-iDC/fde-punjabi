/* chars.js — Ananya & Kabir: original flat illustrations (no photos, no real faces) with switchable expressions.
   Moods: neutral, happy, excited, thinking, worried, surprised, sad, serious.  Eyes blink; the mouth moves while "talking". */
(() => {
  'use strict';
  const C = (window.GAME && window.GAME.config) || {};
  const P = Object.assign({ aBg: '#8E48F5', trim: '#8535FE', dupatta: '#36C5FB', kBg: '#36C5FB', shirt: '#25106B', collar: '#3B1D93', lanyard: '#8535FE', dot: '#C9B3F3', headset: '#1E0B55' }, C.art || {});
  const MOODS = ['neutral', 'happy', 'excited', 'thinking', 'worried', 'surprised', 'sad', 'serious'];

  // face geometry per character
  const CFG = {
    ananya: { ex: [86, 114], ey: 99, kind: 'dot', hw: 9, by: 88, bc: '#1B1030', bw: 3.2, my: 120, ink: '#1B1030' },
    kabir:  { ex: [84, 116], ey: 100, kind: 'lens', hw: 11, by: 83, bc: '#120A24', bw: 3.5, my: 123, ink: '#120A24' },
  };
  // eyebrows: [innerL, outerL, curveL, innerR, outerR, curveR]  (negative = higher)
  const BROWS = {
    neutral: [0, 1, 5, 0, 1, 5], happy: [-2, -1, 6, -2, -1, 6], excited: [-4, -3, 6, -4, -3, 6],
    thinking: [-8, -5, 6, 2, 4, 2], worried: [-6, 3, 2, -6, 3, 2], surprised: [-10, -10, 6, -10, -10, 6],
    sad: [-5, 3, 1, -5, 3, 1], serious: [3, -1, 0, 3, -1, 0],
  };
  // eyes: dx, dy (pupil shift), s (size), sy (squash), closed (happy arcs), sclera (white behind)
  const EYES = {
    neutral: {}, happy: {}, excited: { closed: 1 }, thinking: { dx: -2.5, dy: -3 }, worried: { dy: -1, s: 1.15, sclera: 1 },
    surprised: { s: 1.3, sclera: 1 }, sad: { dy: 2.2, sy: .9 }, serious: { sy: .72 },
  };

  function brow(cfg, side, p) {
    const cx = cfg.ex[side], hw = cfg.hw, [i, o, c] = side ? p.slice(3) : p.slice(0, 3);
    const xo = side ? cx + hw : cx - hw, xi = side ? cx - hw : cx + hw, yo = cfg.by + o, yi = cfg.by + i;
    return `<path d="M${xo} ${yo}Q${cx} ${(yo + yi) / 2 - c} ${xi} ${yi}" stroke="${cfg.bc}" stroke-width="${cfg.bw}" fill="none" stroke-linecap="round"/>`;
  }
  function eye(cfg, side, e) {
    const cx = cfg.ex[side], cy = cfg.ey, ink = cfg.ink;
    if (e.closed) return `<path d="M${cx - 7} ${cy + 2}Q${cx} ${cy - 8} ${cx + 7} ${cy + 2}" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    const s = e.s || 1, sy = e.sy || 1, x = cx + (e.dx || 0), y = cy + (e.dy || 0);
    let out = '';
    if (cfg.kind === 'dot') {
      if (e.sclera) out += `<ellipse cx="${cx}" cy="${cy}" rx="${6.6 * s}" ry="${7.6 * s}" fill="#fff"/>`;
      out += `<ellipse cx="${x}" cy="${y}" rx="${4.6 * Math.min(s, 1.1)}" ry="${5.6 * Math.min(s, 1.1) * sy}" fill="${ink}"/><circle cx="${x + 1.6}" cy="${y - 2}" r="1.5" fill="#fff"/>`;
    } else {
      if (e.sclera) out += `<circle cx="${cx}" cy="${cy}" r="${8.5 * Math.min(s, 1.3)}" fill="#fff"/>`;
      out += `<ellipse cx="${x}" cy="${y}" rx="${3.6 * Math.min(s, 1.15)}" ry="${3.6 * Math.min(s, 1.15) * sy}" fill="${ink}"/><circle cx="${x + 1.2}" cy="${y - 1.4}" r="1.1" fill="#fff"/>`;
    }
    return out;
  }
  const RED = '#7B1E2D';
  function mouth(cfg, mood) {
    const y = cfg.my, c = cfg.who === 'ananya' ? '#A33A4A' : '#4A2018', st = `stroke="${c}" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
    switch (mood) {
      case 'happy': return `<path d="M88 ${y - 3}q12 18 24 0q-12 3-24 0z" fill="${RED}" stroke="${RED}" stroke-width="2" stroke-linejoin="round"/>`;
      case 'excited': return `<path d="M86 ${y - 4}q14 24 28 0q-14 4-28 0z" fill="${RED}" stroke="${RED}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="100" cy="${y + 5}" rx="5" ry="2.6" fill="#E86A7A"/>`;
      case 'thinking': return `<path d="M92 ${y + 2}q9-5 16-2" ${st}/>`;
      case 'worried': return `<path d="M91 ${y + 3}q4-4 9-1q5 3 9-2" ${st}/>`;
      case 'surprised': return `<ellipse cx="100" cy="${y + 3}" rx="5.2" ry="7.2" fill="${RED}"/>`;
      case 'sad': return `<path d="M91 ${y + 5}q9-9 18 0" ${st}/>`;
      case 'serious': return `<path d="M92 ${y + 1}h16" ${st}/>`;
      default: return `<path d="M91 ${y}q9 7 18 0" ${st}/>`;
    }
  }
  const STAR = (x, y, s, d) => `<path class="spk" style="animation-delay:${d}s" d="M${x} ${y - s}L${x + s * .28} ${y - s * .28}L${x + s} ${y}L${x + s * .28} ${y + s * .28}L${x} ${y + s}L${x - s * .28} ${y + s * .28}L${x - s} ${y}L${x - s * .28} ${y - s * .28}Z" fill="#FFC83D"/>`;
  function extras(mood) {
    switch (mood) {
      case 'excited': return STAR(52, 62, 9, 0) + STAR(150, 72, 7, .5) + STAR(146, 44, 5, 1);
      case 'thinking': return '<g class="dots3" fill="#fff" stroke="rgba(0,0,0,.18)" stroke-width="1"><circle cx="146" cy="70" r="3"/><circle cx="154" cy="58" r="4"/><circle cx="165" cy="44" r="6"/></g>';
      case 'worried': return '<path class="drip" d="M139 74q6 9 0 14q-6-5 0-14z" fill="#7EC8F5" stroke="#fff" stroke-width="1"/>';
      case 'sad': return '<path class="drip" d="M78 112q5 8 0 12q-5-4 0-12z" fill="#7EC8F5" stroke="#fff" stroke-width="1"/>';
      case 'surprised': return '<g stroke="#FFC83D" stroke-width="3.4" stroke-linecap="round" class="shk"><path d="M150 52l8-6M154 66h10M148 80l8 6"/></g>';
      default: return '';
    }
  }
  function face(who, mood) {
    const cfg = Object.assign({ who }, CFG[who]), e = EYES[mood] || {}, b = BROWS[mood];
    const cheek = (mood === 'happy' || mood === 'excited') ? .42 : who === 'ananya' ? .22 : .16;
    return `<g class="mood" data-m="${mood}">
      <g class="eyes">${eye(cfg, 0, e)}${eye(cfg, 1, e)}</g>${brow(cfg, 0, b)}${brow(cfg, 1, b)}
      <circle cx="${who === 'ananya' ? 78 : 76}" cy="113" r="6" fill="#E86A6A" opacity="${cheek}"/><circle cx="${who === 'ananya' ? 122 : 124}" cy="113" r="6" fill="#E86A6A" opacity="${cheek}"/>
      ${mouth(cfg, mood)}${extras(mood)}</g>`;
  }

  // static (expression-free) bodies
  const BASE = {
    ananya: () => `<rect class="avbg" width="200" height="200" fill="${P.aBg}"/>
      <path d="M50 98C44 50 74 28 100 28s56 22 50 70c0 30-6 52-16 64H66c-10-12-16-34-16-64z" fill="#1B1030"/>
      <rect x="88" y="118" width="24" height="34" rx="10" fill="#B3714E"/>
      <path d="M20 200c0-40 30-60 80-60s80 20 80 60z" fill="#fff"/>
      <path d="M84 143 100 170l16-27z" fill="#B3714E"/>
      <path d="M42 156c28 22 88 22 116 0l16 24c-36 32-112 32-148 0z" fill="${P.dupatta}"/>
      <path d="M81 144l19 25 19-25" fill="none" stroke="${P.trim}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M137 126c11 14 13 34 7 64" stroke="#1B1030" stroke-width="15" fill="none" stroke-linecap="round"/>
      <circle cx="143" cy="168" r="4.5" fill="${P.trim}"/>
      <ellipse cx="100" cy="94" rx="35" ry="40" fill="#BC7C57"/>
      <circle cx="65.5" cy="98" r="7" fill="#B3714E"/><circle cx="134.5" cy="98" r="7" fill="#B3714E"/>
      <circle cx="65" cy="105" r="2.6" fill="#F5B52F"/><circle cx="135" cy="105" r="2.6" fill="#F5B52F"/>
      <path d="M65 108v5M135 108v5" stroke="#F5B52F" stroke-width="2"/><circle cx="65" cy="117" r="5.5" fill="#F5B52F"/><circle cx="135" cy="117" r="5.5" fill="#F5B52F"/>
      <path d="M63 92C58 52 82 38 100 38s42 14 37 54c-6-22-20-34-37-34S69 70 63 92z" fill="#1B1030"/>
      <circle cx="100" cy="76" r="3.3" fill="#C81E4F"/>
      <path d="M100 103q-3.5 8 1.5 10" stroke="#8F5438" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    kabir: () => `<rect class="avbg" width="200" height="200" fill="${P.kBg}"/>
      <rect x="88" y="118" width="24" height="34" rx="10" fill="#A06644"/>
      <path d="M16 200c0-42 36-60 84-60s84 18 84 60z" fill="${P.shirt}"/>
      <path d="M77 146l9-18h28l9 18-23 10z" fill="${P.collar}"/>
      <path d="M100 156v44" stroke="${P.lanyard}" stroke-width="3"/>
      <circle cx="100" cy="168" r="2.4" fill="${P.dot}"/><circle cx="100" cy="182" r="2.4" fill="${P.dot}"/>
      <path d="M85 131l11 43M115 131l-11 43" stroke="${P.lanyard}" stroke-width="4" stroke-linecap="round"/>
      <rect x="90" y="172" width="20" height="26" rx="3" fill="#fff"/><rect x="90" y="172" width="20" height="7" rx="3" fill="${P.lanyard}"/>
      <ellipse cx="100" cy="94" rx="35" ry="40" fill="#A9704B"/>
      <circle cx="65.5" cy="98" r="7" fill="#9D6642"/><circle cx="134.5" cy="98" r="7" fill="#9D6642"/>
      <path d="M67 108c2 24 16 36 33 36s31-12 33-36c-8 14-18 20-33 20s-25-6-33-20z" fill="#2F1B12" opacity=".38"/>
      <path d="M62 94C56 50 80 36 100 36s46 14 38 58c-4-22-14-32-38-34S66 72 62 94z" fill="#120A24"/>
      <circle cx="84" cy="100" r="13" fill="#fff" fill-opacity=".18" stroke="${P.headset}" stroke-width="3.5"/><circle cx="116" cy="100" r="13" fill="#fff" fill-opacity=".18" stroke="${P.headset}" stroke-width="3.5"/>
      <path d="M97 99h6M71 97l-7-2M129 97l7-2" stroke="${P.headset}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M100 103q-3 8 2 10" stroke="#7A4A30" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M60 96C56 44 144 44 140 96" fill="none" stroke="${P.headset}" stroke-width="6" stroke-linecap="round"/>
      <rect x="50" y="90" width="14" height="28" rx="7" fill="${P.headset}"/><rect x="136" y="90" width="14" height="28" rx="7" fill="${P.headset}"/>
      <path d="M56 116c0 22 18 30 34 26" stroke="${P.headset}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="92" cy="141" r="5" fill="${P.headset}"/>`,
  };

  const NAMES = () => (window.GAME && window.GAME.characters) || {};
  // all=true renders every mood (switchable with setMood); otherwise only the requested one
  function svg(who, { mood = 'neutral', all = false, label } = {}) {
    const nm = label || (NAMES()[who] || {}).name || who;
    const moods = all ? MOODS : [mood];
    const my = CFG[who].my + 3;
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${nm}" class="face-svg">${BASE[who]()}${moods.map(m => face(who, m)).join('')}<ellipse class="talkmouth" cx="100" cy="${my}" rx="8" ry="6.5" fill="${RED}"/></svg>`;
  }
  function setMood(root, mood) {
    if (!root || !MOODS.includes(mood)) return;
    root.dataset.mood = mood;
    root.querySelectorAll('.mood').forEach(g => { g.style.display = g.dataset.m === mood ? '' : 'none'; });
  }
  window.CHARS = { svg, setMood, MOODS, P };
})();
