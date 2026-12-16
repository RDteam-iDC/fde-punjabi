/* Career Simulation player — standalone (no dependencies, no network calls). Everything is tap-driven: nothing starts, types or advances by itself.
   All content lives in js/data.js; scenes, characters and props are drawn by chars.js, scenes-*.js and props.js. */
(() => {
  'use strict';
  const G = window.GAME, C = G.config, U = G.ui;
  const GURMUKHI = '੦੧੨੩੪੫੬੭੮੯';
  const num = x => U.digits === 'gurmukhi' ? String(x).replace(/\d/g, d => GURMUKHI[d]) : String(x);
  const app = document.getElementById('app');
  const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  let timers = [];
  let opts = null;                       // answer buttons currently available to the keyboard
  const state = { degree: null, muted: !C.soundDefault, chapter: -1, course: '' };
  try {
    const m = localStorage.getItem('fde.muted'); if (m !== null) state.muted = m === '1';
    const d = sessionStorage.getItem('fde.degree'); if (d !== null) state.degree = +d;
  } catch (e) { /* storage unavailable: fine */ }

  /* ---------- tiny helpers ---------- */
  const later = (fn, ms) => { const t = setTimeout(fn, reduce ? 0 : ms); timers.push(t); return t; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null) n.append(c.nodeType ? c : document.createTextNode(c));
    return n;
  }
  const go = id => { if (location.hash === '#' + id) route(); else location.hash = '#' + id; };   // plain #name hashes only (artifact frames reject #/path)
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  /* ---------- sound effects (synthesised: no audio files) ---------- */
  let ctx = null;
  function sfx(kind) {
    if (state.muted) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const tone = (f0, t, dur, type = 'sine', vol = 0.12, f1 = f0) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.setValueAtTime(f0, now + t);
        if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, now + t + dur);
        g.gain.setValueAtTime(0.0001, now + t);
        g.gain.exponentialRampToValueAtTime(vol, now + t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + t + dur);
        o.connect(g).connect(ctx.destination); o.start(now + t); o.stop(now + t + dur + 0.02);
      };
      switch (kind) {
        case 'click':  tone(560, 0, 0.07, 'triangle', 0.1); break;
        case 'pop':    tone(300, 0, 0.12, 'sine', 0.09, 620); break;
        case 'whoosh': tone(220, 0, 0.28, 'sawtooth', 0.04, 900); break;
        case 'cheer':  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.1)); break;
        case 'chime':  tone(659, 0, 0.35, 'sine', 0.1); tone(784, 0.16, 0.45, 'sine', 0.1); break;
        case 'error':  tone(190, 0, 0.18, 'square', 0.06); tone(150, 0.22, 0.3, 'square', 0.06); break;
      }
    } catch (e) { /* audio blocked: ignore */ }
  }

  /* ---------- icons (24px stroke set) ---------- */
  const ICONS = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    laptop: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/>',
    bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V5M9 13h.01M15 13h.01M9.5 16.5h5"/><circle cx="12" cy="3.8" r="1.2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3 3.2 15 0 18M12 3c-3.2 3-3.2 15 0 18"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7.5h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
    chart: '<path d="M5 20V11M12 20V4M19 20v-6"/>',
    trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0V4zM8 6H4.5v1.5A3 3 0 0 0 7.5 11M16 6h3.5v1.5a3 3 0 0 1-3 3.5M12 14v4M8 20h8"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>',
    alert: '<path d="M12 3.5 22 20H2L12 3.5zM12 10v4.5M12 17.5h.01"/>',
    hospital: '<path d="M4 21V9l8-5.5L20 9v12zM12 10v6M9 13h6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    flag: '<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="m9 12 2 2 4-4"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    repeat: '<path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
    cap: '<path d="m2 9 10-5 10 5-10 5L2 9zM6 11.5v4.5c2.5 2.2 9.5 2.2 12 0v-4.5"/>',
    volume: '<path d="M4 9v6h4l5 4V5L8 9H4zM16.5 9a4 4 0 0 1 0 6"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9H4zM17 9.5l4.5 5M21.5 9.5l-4.5 5"/>',
    restart: '<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/>',
    play: '<path d="M8 5v14l11-7z"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.3c2 .8 3.3 2.7 3.3 5.2"/>',
  };
  const icon = name => { const s = el('span', { class: 'ico' }); s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.target}</svg>`; return s; };

  /* ---------- characters (see chars.js: expressions, blinking, talking) ---------- */
  const REACT = { neutral: 'neutral', happy: 'happy', excited: 'happy', thinking: 'thinking', worried: 'worried', surprised: 'surprised', sad: 'sad', serious: 'neutral' };
  const STAGE_TIME = ['day', 'day', 'dusk', 'night'];
  function avatar(who, mood = 'neutral') {
    const c = G.characters[who], img = C.characterImages[who], a = el('div', { class: 'av', 'data-who': who });
    if (img) a.append(el('img', { src: img, alt: c.name })); else a.innerHTML = window.CHARS.svg(who, { mood, label: c.name });
    return a;
  }

  /* ---------- scene: contextual background + characters + floating prop + moving call-outs ---------- */
  function buildScene({ key = 'skyline', time = 'day', prop = null, chips = [], moods = {}, speaker = null, sh = 440, fw = 236, figs = true, cls = '' } = {}) {
    const layer = el('div', { class: `scn-layer scn t-${time} ${cls}`, 'aria-hidden': 'true', style: `--sh:${sh};--fw:${fw}` });
    layer.innerHTML = window.SCN.build(key, time);
    const fig = {};
    if (figs && !C.characterImages.ananya) {
      const cast = el('div', { class: 'cast-scn' });
      ['ananya', 'kabir'].forEach(w => {
        const f = el('div', { class: `fig ${w === 'ananya' ? 'l' : 'r'}`, 'data-who': w }, el('div', { class: 'bob' }));
        f.firstChild.innerHTML = window.CHARS.svg(w, { all: true, mood: moods[w] || 'neutral' });
        window.CHARS.setMood(f, moods[w] || 'neutral'); fig[w] = f; cast.append(f);
      });
      layer.append(cast);
    }
    if (prop && window.PROPS.html(prop)) { const p = el('div', { class: 'prop' }, el('div', { class: 'prop-card' })); p.firstChild.innerHTML = window.PROPS.html(prop); layer.append(p); }
    chips.slice(0, 2).forEach((t, i) => layer.append(el('div', { class: `co ${i ? 'r' : 'l'}`, style: `top:calc(${i ? 196 : 130} * var(--px));--d:${(0.5 + i * 0.5).toFixed(1)}s`, text: t })));
    const api = {
      layer, fig,
      mood(who, m) { if (fig[who]) window.CHARS.setMood(fig[who], m); },
      // who is speaking (bright, mouth moves a few seconds, then rests) with this expression; the other one reacts
      speak(who, mood) {
        const o = who === 'ananya' ? 'kabir' : 'ananya';
        [who, o].forEach(w => { if (fig[w]) { fig[w].classList.toggle('on', w === who); fig[w].classList.remove('talking'); } });
        if (fig[who]) { void fig[who].offsetWidth; fig[who].classList.add('talking'); }
        if (mood) { api.mood(who, mood); api.mood(o, REACT[mood] || 'neutral'); }
      },
    };
    if (speaker) api.speak(speaker, moods[speaker]);
    return api;
  }

  /* ---------- frame: logo pill, footer note ---------- */
  const logos = () => [
    el('img', { class: 'logo-idc', src: C.logos.idreamcareer, alt: 'iDreamCareer' }),
    el('img', { class: 'logo-bs', src: C.logos.partner, alt: C.partnerAlt }),
  ];
  function pill(big) {
    const [a, b] = logos();
    return el('div', { class: 'pill' + (big ? ' big' : '') }, a, big ? el('span', { class: 'div', 'aria-hidden': 'true' }) : null, b);
  }
  function footer() {
    return el('footer', { class: 'foot' }, el('p', { class: 'disc', text: C.disclaimer }));
  }
  function toolsRow() {
    const mute = el('button', { class: 'tbtn', type: 'button', 'aria-label': U.soundAria, 'aria-pressed': String(!state.muted),
      onclick: () => { state.muted = !state.muted; try { localStorage.setItem('fde.muted', state.muted ? '1' : '0'); } catch (e) {}
        mute.replaceChildren(icon(state.muted ? 'mute' : 'volume')); mute.setAttribute('aria-pressed', String(!state.muted)); if (!state.muted) sfx('pop'); } },
      icon(state.muted ? 'mute' : 'volume'));
    return el('div', { class: 'tools' },
      el('button', { class: 'tbtn', type: 'button', 'aria-label': U.restartAria, onclick: () => go('intro') }, icon('restart')), mute);
  }
  // scene: optional buildScene() result; the content then sits on a bottom sheet over the scene.
  function stage({ dark = false, prog = 0, bigPill = false, tools = true, scene = null, sheet = true, cls = '' } = {}) {
    clearTimers(); opts = null;
    const body = el('main', { class: 'body' });
    const scroll = el('div', { class: 'scroll' }, body);
    const useSheet = !!scene && sheet;
    const st = el('div', { class: 'stage' + (dark ? ' dark' : '') + (useSheet ? ' has-scn' : '') + (cls ? ' ' + cls : '') }, el('div', { class: 'ring', 'aria-hidden': 'true' }),
      scene ? scene.layer : null, bigPill ? null : el('header', { class: 'hdr' }, pill(false)), scroll, footer());
    if (tools) body.append(toolsRow());
    let host = body;
    if (useSheet) { host = el('div', { class: 'sheet' }); body.append(el('div', { class: 'spacer' }), host); }
    if (scene && useSheet) scroll.addEventListener('scroll', () => { scene.layer.style.transform = `translateY(${(-scroll.scrollTop * 0.3).toFixed(1)}px)`; }, { passive: true });
    app.replaceChildren(st);
    document.body.classList.remove('skipped');
    return { st, main: host, body, scn: scene };
  }
  function head(text, sub, ic) {
    return el('div', { class: 'th' }, el('div', { class: 'trow' }, el('h1', { class: 't' }, text, ic ? el('span', { class: 'ti' }, icon(ic)) : null)),
      sub ? el('p', { class: 'sub', text: sub }) : null);
  }

  /* ---------- small building blocks ---------- */
  // speech bubble: avatar + name chip + text
  function msg(who, text, mood, side) {
    const c = G.characters[who];
    return el('div', { class: `msg ${side || (who === 'kabir' ? 'right' : 'left')} pop` }, avatar(who, mood),
      el('div', { class: `bub ${who}` }, el('span', { class: 'chip', text: c.name }), el('div', { class: 'bt', text })));
  }
  function optionList(items, { grid = false, onPick, onChoose }) {
    const wrap = el('div', { class: 'opts show' + (grid ? ' grid' : ''), role: 'group', 'aria-label': U.answerAria });
    const btns = items.map((it, i) => {
      const b = el('button', { class: 'opt' + (it.deg ? ' deg' : ''), type: 'button', style: `--i:${i}` },
        it.deg ? null : el('span', { class: 'k', text: Array.from(U.letters)[i] }), ...it.content);
      b.addEventListener('click', () => {
        if (wrap.classList.contains('locked')) return;
        wrap.classList.add('locked'); b.classList.add('picked'); sfx('click'); onChoose && onChoose(it, i);
        later(() => onPick(it, i), 380);
      });
      return b;
    });
    wrap.append(...btns); opts = btns;
    return wrap;
  }
  const btn = (label, fn, { ghost = false, ic = 'arrow', pulse = false } = {}) =>
    el('button', { class: 'btn' + (ghost ? ' ghost' : '') + (pulse ? ' pulse' : ''), type: 'button', onclick: fn }, label, ic ? icon(ic) : null);
  const fill = (t, vars) => t.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

  /* ---------- pages ---------- */
  const META = window.META || {};
  const chips = id => (G.callouts && G.callouts[id]) || [];
  const resetChapter = () => { state.chapter = -1; };

  // Title screen: identical layout for every simulation in the series (fill in G.cover).
  function renderCover() {
    resetChapter();
    const V = G.cover;
    document.title = V.career + ' · ' + V.series;
    const sc = buildScene({ key: 'skyline', time: 'dusk', figs: false, cls: 'cover-bg' });
    const { main } = stage({ dark: true, bigPill: true, tools: false, scene: sc, sheet: false, cls: 'cover-st' });
    main.classList.add('cover');
    main.append(pill(true),
      el('span', { class: 'series' }, icon('target'), V.series),
      el('h1', { class: 'cover-t', text: V.career }),
      el('p', { class: 'cover-sub', text: V.tagline }),
      el('ol', { class: 'csteps' }, V.steps.map((s, i) => el('li', null, el('span', { class: 'cs-i' }, icon(s[0])), el('span', { class: 'cs-t', text: s[1] })))),
      btn(V.cta, () => { sfx('whoosh'); go('story'); }, { ic: 'play', pulse: true }));
  }

  // Story chat: one speech bubble at a time. The player taps "Next" for each one.
  function renderChat() {
    resetChapter();
    const I = G.intro, L = I.lines;
    document.title = I.title + ' · ' + U.brand;
    const sc = buildScene({ key: 'office', time: 'day', prop: 'speech', chips: chips('intro'), moods: { ananya: L[0].mood, kabir: 'neutral' }, speaker: L[0].who });
    const { main } = stage({ prog: 0.05, scene: sc });
    const solo = el('div', { class: 'solo', 'aria-live': 'polite' });
    const nextBtn = el('button', { class: 'btn pulse', type: 'button' });
    let i = 0;
    function show() {
      const l = L[i];
      sc.speak(l.who, l.mood);
      const m = msg(l.who, l.text, l.mood, 'left');
      solo.append(m);
      nextBtn.replaceChildren(i === L.length - 1 ? I.last : I.next, icon('arrow'));
      if (i) later(() => nextBtn.scrollIntoView({ block: 'end', behavior: 'smooth' }), 60);
    }
    nextBtn.addEventListener('click', () => { sfx('click'); if (i < L.length - 1) { i++; show(); } else go('degree'); });
    main.append(head(I.title, I.subtitle), solo, el('div', { class: 'cta' }, nextBtn));
    show();
  }

  function renderDegree() {
    resetChapter();
    const D = G.degreePage;
    document.title = D.title + ' · ' + U.brand;
    const sc = buildScene({ key: 'launch', time: 'dawn', chips: chips('degree'), moods: { ananya: 'happy', kabir: 'excited' }, speaker: 'ananya' });
    const { main } = stage({ prog: 0.1, scene: sc });
    const list = optionList(G.degrees.map(d => ({ d, deg: true, content: [el('span', { class: 'circ' }, icon(d.icon)), el('span', { class: 'dn' }, el('strong', { text: d.name }), el('small', { text: d.sub }))] })), {
      grid: true,
      onChoose: () => { sc.mood('ananya', 'happy'); sc.mood('kabir', 'excited'); },
      onPick: it => { sfx('whoosh'); if (it.d.other) { go('other'); return; } state.degree = G.degrees.indexOf(it.d); try { sessionStorage.setItem('fde.degree', state.degree); } catch (e) {} go(`p${state.degree + 1}-1`); } });
    main.append(head(D.title, D.sub, 'cap'), list);
  }

  // "Others": the player types a course, then sees the mix-up screen.
  function renderOther() {
    resetChapter();
    const O = G.others;
    document.title = O.askTitle + ' · ' + U.brand;
    const sc = buildScene({ key: 'office', time: 'day', prop: 'people', chips: chips('degree'), moods: { ananya: 'thinking', kabir: 'neutral' }, speaker: 'ananya' });
    const { main } = stage({ prog: 0.12, scene: sc });
    const input = el('input', { class: 'field', type: 'text', maxlength: '40', autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', placeholder: O.placeholder, 'aria-label': O.label, value: state.course });
    const go2 = el('button', { class: 'btn', type: 'button', disabled: true }, O.submit, icon('arrow'));
    const ok = () => input.value.trim().length >= 2;
    const sync = () => { go2.disabled = !ok(); };
    const submit = () => { if (!ok()) return; state.course = input.value.trim().replace(/\s+/g, ' ').slice(0, 40); sfx('whoosh'); go('mismatch'); };
    input.addEventListener('input', sync); input.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
    go2.addEventListener('click', submit); sync();
    main.append(head(O.askTitle, O.askSub, 'edit'), el('label', { class: 'flabel', text: O.label }), input,
      el('div', { class: 'cta' }, go2, btn(O.back, () => { sfx('click'); go('degree'); }, { ghost: true, ic: null })));
  }

  // Turn whatever the student typed into a recognised course name (or '' when it is not on the list).
  function formalCourse(raw, O) {
    const k = String(raw).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!k) return '';
    const hit = O.presets.find(p => p[0].some(a => (a.length <= 3 ? k === a : k.includes(a))));
    return hit ? hit[1] : '';
  }

  function renderMismatch() {
    resetChapter();
    const O = G.others, L = O.lines;
    if (!state.course) { go('other'); return; }
    const formal = formalCourse(state.course, O), vars = { course: formal || O.generic };
    document.title = O.endTitle + ' · ' + U.brand;
    const sc = buildScene({ key: 'office', time: 'dawn', prop: 'mismatch', chips: chips('others'), moods: { ananya: L[0].mood, kabir: 'thinking' }, speaker: 'ananya' });
    const { main } = stage({ scene: sc });
    const solo = el('div', { class: 'solo', 'aria-live': 'polite' });
    const cta = el('div', { class: 'cta' });
    const nextBtn = el('button', { class: 'btn pulse', type: 'button' });
    let i = 0;
    function show() {
      const l = L[i];
      sc.speak('ananya', l.mood);
      solo.append(msg('ananya', fill(i === 0 && !formal ? O.hello : l.text, vars), l.mood, 'left'));
      if (i < L.length - 1) { nextBtn.replaceChildren(O.next, icon('arrow')); cta.replaceChildren(nextBtn); }
      else cta.replaceChildren(btn(O.again, () => { sfx('click'); go('degree'); }), btn(O.restart, () => { sfx('click'); state.course = ''; go('story'); }, { ghost: true, ic: 'repeat' }));
      if (i) later(() => cta.scrollIntoView({ block: 'end', behavior: 'smooth' }), 60);
    }
    nextBtn.addEventListener('click', () => { sfx('click'); if (i < L.length - 1) { i++; show(); } });
    main.append(head(O.headline, null), solo, cta);
    show();
  }

  /* ---------- chapter card: shown when the story moves to the next stage (tap to continue) ---------- */
  function renderChapter(si, q, then) {
    const m = META[q.id] || ['office', null, 'neutral'];
    const sc = buildScene({ key: m[0], time: STAGE_TIME[si] || 'day', figs: false, cls: 'chap-bg' });
    const { st, main } = stage({ dark: true, prog: 0.1 + si * 0.2, tools: false, scene: sc, sheet: false, cls: 'chapter' });
    st.insertBefore(el('div', { class: 'scn-dim', 'aria-hidden': 'true' }), st.querySelector('.hdr'));
    const [line, title] = U.chapters[Math.min(si, U.chapters.length - 1)];
    main.classList.add('chap');
    main.append(el('div', { class: 'chap-ring', 'aria-hidden': 'true', text: num(si + 1) }), el('span', { class: 'chap-k', text: `${U.chapterWord} ${num(si + 1)} · ${U.stages[si]}` }),
      el('h1', { class: 'chap-t', text: title }), el('p', { class: 'chap-line', text: line }),
      el('div', { class: 'chap-dots', 'aria-hidden': 'true' }, U.stages.map((s, i) => el('i', { class: i < si ? 'done' : i === si ? 'on' : '' }))),
      btn(U.chapterBtn, () => { sfx('whoosh'); then(); }, { pulse: true }));
    sfx('chime');
  }
  const STAGE_ICONS = ['flag', 'chart', 'bolt', 'shield'];
  function stageOf(q) { const k = q.headline.indexOf(': '); return Math.max(0, U.stages.indexOf(q.headline.slice(0, k))); }

  function renderQuestion(pg, skipChapter) {
    const { q, path } = pg;
    const si = stageOf(q);
    state.degree = path - 1; try { sessionStorage.setItem('fde.degree', state.degree); } catch (e) {}
    if (!skipChapter && state.chapter !== si) { state.chapter = si; renderChapter(si, q, () => renderQuestion(pg, true)); return; }
    const k = q.headline.indexOf(': '), stageName = q.headline.slice(0, k), title = q.headline.slice(k + 2);
    document.title = title + ' · ' + U.brand;
    const m = META[q.id] || ['office', null, 'neutral'], mood = m[2] || 'neutral';
    const sc = buildScene({ key: m[0], time: STAGE_TIME[si] || 'day', prop: m[1], chips: chips(q.id), moods: { ananya: mood, kabir: REACT[mood] || 'neutral' }, speaker: 'ananya' });
    const { main } = stage({ prog: 0.1 + (si + 1) * 0.2, scene: sc });
    const list = optionList(q.options.map(o => ({ o, content: [o.t] })), {
      onChoose: () => { sc.mood('ananya', 'thinking'); sc.mood('kabir', 'thinking'); },   // neutral on purpose: no hint about the answer
      onPick: it => { sfx('whoosh'); go(it.o.to); } });
    main.append(head(title, fill(U.qSub, { stage: stageName, n: num(si + 1), total: num(U.stages.length) }), STAGE_ICONS[si]), msg('ananya', q.q, mood, 'left'), list);
  }

  /* ---------- finals: light and weather follow the outcome ---------- */
  const FINAL_LOOK = {
    f1: { time: 'dawn', prop: 'chart-bars', a: 'excited', k: 'happy', fx: 'cheer' },
    f2: { time: 'dusk', prop: 'donut', a: 'neutral', k: 'thinking', fx: '' },
    f3: { time: 'night', prop: 'alert', a: 'worried', k: 'sad', fx: 'droop' },
  };
  function renderFinal(id) {
    resetChapter();
    const F = G.finals[id], dark = !!F.confetti, look = FINAL_LOOK[id];
    document.title = F.title.replace(/[!?]/g, '') + ' · ' + U.brand;
    const sc = buildScene({ key: 'skyline', time: look.time, prop: look.prop, chips: chips(id), moods: { ananya: look.a, kabir: look.k }, speaker: 'ananya' });
    if (id === 'f1') sc.layer.prepend(el('div', { class: 'rays' }));
    if (id === 'f3') sc.layer.append(el('div', { class: 'alarm' }), el('div', { class: 'rain' }), el('div', { class: 'rain b' }));
    Object.values(sc.fig).forEach(f => look.fx && f.classList.add(look.fx));
    const { st, main } = stage({ dark, prog: 1, tools: false, scene: sc });
    const deg = G.degrees[state.degree == null || !G.degrees[state.degree] || G.degrees[state.degree].other ? 0 : state.degree];
    const score = Math.round(F.skills.reduce((a, b) => a + b, 0) / F.skills.length);
    const skills = el('div', { class: 'card skills' }, el('h2', null, el('span', { class: 'circ' }, icon('chart')), U.skillsTitle),
      G.skillNames.map((s, i) => el('div', { class: 'sk' }, el('div', { class: 'sk-h' }, el('span', { class: 'sk-c', text: U.skillCodes[i] }), el('span', { class: 'sk-n', text: s }), el('b', { class: 'sk-v', text: num(F.skills[i]) + '%' })),
        el('div', { class: 'bar', role: 'img', 'aria-label': `${s}: ${num(F.skills[i])}%` }, el('i', { style: `--w:${F.skills[i]}%;--d:${0.15 + i * 0.1}s` })))));
    const career = el('div', { class: 'card career' }, el('div', { class: 'dpill' }, icon('target'), U.realPath), el('p', { text: deg.path }));
    main.append(
      el('div', { class: 'score' }, el('div', { class: 'meter' }, el('b', { text: num(score) }), el('small', { text: U.of100 })),
        el('div', { class: 'tt' }, head(F.title, null, F.icon), el('span', { class: `badge ${F.badgeClass}`, text: F.badge }))),
      msg('ananya', F.ananya, look.a, 'left'), msg('kabir', F.kabir, look.k),
      skills, career,
      el('div', { class: 'cta' }, btn(F.retry, () => { sfx('whoosh'); go('story'); }, { ic: 'repeat', pulse: true }), btn(U.tryOther, () => { sfx('click'); go('degree'); }, { ghost: true, ic: 'cap' })));
    if (F.confetti) st.append(confetti());
    sfx(F.sound);
  }

  function confetti() {
    const box = el('div', { class: 'confetti', 'aria-hidden': 'true' });
    const colors = C.confetti || ['#8535FE', '#36C5FB', '#FFFFFF', '#C9B3F3', '#FFC83D'];
    for (let i = 0; i < 56; i++) {
      box.append(el('i', { style: `left:${Math.random() * 100}%;background:${colors[i % colors.length]};animation-delay:${(Math.random() * 1.6).toFixed(2)}s;animation-duration:${(3 + Math.random() * 3).toFixed(2)}s;transform:rotate(${Math.floor(Math.random() * 360)}deg)` }));
    }
    return box;
  }

  /* ---------- router (plain #name hashes: #cover, #story, #degree, #other, #p1-1 … #f1) ---------- */
  const pages = { cover: { kind: 'cover' }, story: { kind: 'story' }, degree: { kind: 'degree' }, other: { kind: 'other' }, mismatch: { kind: 'mismatch' }, f1: { kind: 'final' }, f2: { kind: 'final' }, f3: { kind: 'final' } };
  for (const [pid, p] of Object.entries(G.paths)) p.questions.forEach(q => { pages[q.id] = { kind: 'q', q, path: +pid.slice(1) }; });
  const alias = { intro: 'cover', briefing: 'degree' };   // old links keep working

  function route() {
    clearTimers();
    let id = location.hash.replace(/^#\/?/, '') || 'cover';
    if (alias[id]) id = alias[id];
    const pg = pages[id];
    if (!pg) { location.hash = '#cover'; return; }
    try { window.scrollTo(0, 0); } catch (e) {}
    ({ cover: renderCover, story: renderChat, degree: renderDegree, other: renderOther, mismatch: renderMismatch, q: () => renderQuestion(pg), final: () => renderFinal(id) })[pg.kind]();
  }
  window.addEventListener('hashchange', route);
  document.addEventListener('keydown', e => {
    if (!opts || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase(); const i = '123456'.indexOf(k);
    if (i >= 0 && opts[i]) opts[i].click();
  });
  route();
})();
