#!/usr/bin/env node
/* Checks the edition: every link, the three endings, logos, scenes, call-outs, chapters and (for Hindi / Punjabi) that no stray Latin letters or 0-9 digits are shown. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const load = f => { const sb = { window: {} }; vm.createContext(sb); vm.runInContext(fs.readFileSync(path.join(root, 'js', f), 'utf8'), sb); return sb.window; };
const G = load('data.js').GAME, META = load('meta.js').META;
let errors = 0; const bad = m => { errors++; console.error('✗ ' + m); };
const SCENES = ['skyline', 'office', 'lobby', 'launch', 'ward', 'serverroom', 'meeting', 'devdesk', 'datalab'];
const MOODS = ['neutral', 'happy', 'excited', 'thinking', 'worried', 'surprised', 'sad', 'serious'];
const ids = new Set(['f1', 'f2', 'f3']); const stages = G.ui.stages;
for (const [pid, p] of Object.entries(G.paths)) p.questions.forEach(q => ids.add(q.id));
if (Object.keys(G.paths).length !== G.degrees.filter(d => !d.other).length) bad('paths and (non-Others) degrees must match in number');
for (const [pid, p] of Object.entries(G.paths)) {
  if (p.questions.length !== 10) bad(`${pid}: expected 10 questions`);
  const reach = new Set(), seen = new Set(); const walk = id => { if (/^f\d$/.test(id)) { reach.add(id); return; } if (seen.has(id)) return; seen.add(id); const q = p.questions.find(x => x.id === id); if (!q) { bad(`${pid}: broken link ${id}`); return; } q.options.forEach(o => walk(o.to)); };
  walk(`${pid}-1`);
  p.questions.forEach(q => {
    if (!q.id.startsWith(pid + '-')) bad(`${q.id}: wrong path`);
    if (q.options.length !== 3) bad(`${q.id}: needs 3 options`);
    if (!stages.some(s => q.headline.startsWith(s + ': '))) bad(`${q.id}: headline must start with a stage name`);
    q.options.forEach(o => { if (!ids.has(o.to)) bad(`${q.id}: unknown target ${o.to}`); if (!o.t) bad(`${q.id}: empty option`); });
    if (!seen.has(q.id)) bad(`${q.id}: unreachable`);
    const m = META[q.id]; if (!m) bad(`${q.id}: missing scene/object/mood`); else { if (!SCENES.includes(m[0])) bad(`${q.id}: unknown scene ${m[0]}`); if (!MOODS.includes(m[2])) bad(`${q.id}: unknown mood ${m[2]}`); }
    const c = G.callouts[q.id]; if (!c || !c.length || c.length > 2) bad(`${q.id}: needs 1-2 call-outs`);
  });
  console.log(`✓ ${pid}: ${p.questions.length} questions, endings reachable: ${[...reach].sort().join(', ')}`);
  ['f1', 'f2', 'f3'].forEach(f => { if (!reach.has(f)) bad(`${pid}: ending ${f} is not reachable`); });
}
['f1', 'f2', 'f3'].forEach(f => { if (!G.finals[f]) bad(`missing final ${f}`); });
['intro', 'degree', 'others', 'f1', 'f2', 'f3'].forEach(k => { if (!G.callouts[k]) bad(`missing call-outs for ${k}`); });
G.degrees.forEach((d, i) => { if (!d.other && !d.path) bad(`degree ${i + 1}: missing real-path text`); });
if (G.degrees.filter(d => d.other).length !== 1) bad('exactly one degree must be the "Others" card');
if (!G.ui.chapters || G.ui.chapters.length !== stages.length || G.ui.chapters.some(c => c.length !== 2)) bad('ui.chapters needs one [line, headline] pair per stage');
G.intro.lines.forEach((l, i) => { if (!MOODS.includes(l.mood)) bad(`intro line ${i + 1}: unknown mood`); });
['series', 'career', 'tagline', 'cta'].forEach(k => { if (!G.cover[k]) bad(`cover.${k} missing`); }); if (!G.cover.steps || G.cover.steps.length !== 3) bad('cover.steps needs 3 items');
for (const f of [G.config.logos.idreamcareer, G.config.logos.partner]) { if (!fs.existsSync(path.join(root, f))) bad(`logo file missing: ${f}`); else console.log('✓ logo: ' + f); }
if (JSON.stringify(G).toLowerCase().includes('byte')) bad('the word "byte" must not appear');
// script purity for Hindi / Punjabi: everything the player reads must be in that script (no stray Latin letters; 0-9 digits only where ui.digits is 'latin')
const script = { hi: /[ऀ-ॿ]/, pa: /[਀-੿]/ }[G.ui.lang];
if (script) {
  const shown = []; const add = (...a) => a.flat(Infinity).forEach(s => typeof s === 'string' && shown.push(s));
  add(G.config.footerTicker, G.config.disclaimer, Object.entries(G.ui).filter(([k]) => !['lang', 'digits', 'letters'].includes(k)).map(([, v]) => v), G.characters.ananya.name, G.characters.ananya.role, G.characters.kabir.name, G.characters.kabir.role);
  add(G.cover.series, G.cover.career, G.cover.tagline, G.cover.cta, G.cover.steps.map(s => s[1]), G.intro.title, G.intro.subtitle, G.intro.next, G.intro.last, G.intro.lines.map(l => l.text));
  add(G.degrees.map(d => [d.name, d.sub, d.path]), Object.values(G.degreePage), Object.entries(G.others).filter(([k]) => !['lines', 'presets'].includes(k)).map(([, v]) => v), G.others.lines.map(l => l.text), G.others.presets.map(p => p[1]));
  add(G.skillNames, Object.values(G.callouts), Object.values(G.paths).flatMap(p => p.questions.flatMap(q => [q.headline, q.q, q.options.map(o => o.t)])), Object.values(G.finals).flatMap(f => [f.title, f.badge, f.ananya, f.kabir, f.retry]));
  let n = 0; shown.forEach(s0 => { n++; const s = s0.replace(/\{[a-zA-Z]+\}/g, ''); if ((G.ui.digits === 'latin' ? /[A-Za-z]/ : /[A-Za-z0-9]/).test(s)) bad(`Latin letters${G.ui.digits === 'latin' ? '' : ' / digits'} in: ${s.slice(0, 70)}`); else if (!script.test(s) && /[^\s\p{P}\p{S}\p{N}]/u.test(s)) bad(`no ${G.ui.lang} script in: ${s.slice(0, 70)}`); });
  console.log(`✓ ${G.ui.lang} script check: ${n} strings scanned`);
}
if (errors) { console.error(`\n${errors} problem(s) found`); process.exit(1); }
console.log('\nAll checks passed.');
