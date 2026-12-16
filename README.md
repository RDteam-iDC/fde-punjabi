# FDE-Punjabi — Career Simulation: Forward Deployed Engineer (Punjabi (Gurmukhi))
iDreamCareer × PathShila · plain HTML + CSS + JavaScript. No build step, nothing loaded from Genially or any other site (fonts and logos are bundled).

## What the student does
Title screen → short story chat (tap **Next**) → pick a course (BTech, BBA Data Analytics, BCA, BSc, BE, or **Others**) → 4 decisions (Day 1, Week 1, Demo Day, Launch Day) → result (f1 best, f2 average, f3 worst) with skills and the real career path.
Everything is tap-driven: nothing types, plays or moves on by itself. **Others** asks the student to type a course; Ananya then explains, in a short tap-through chat, why it may be a team/project mix-up.

## Run locally
```
python3 -m http.server 8000      # then open http://localhost:8000
```

## Host on GitHub Pages
Publish this folder (keep `.nojekyll`). Pages use plain `#name` links: `#cover`, `#story`, `#degree`, `#other`, `#p1-1` … `#p5-10`, `#f1`, `#f2`, `#f3`.

## Brand
- Logos on every screen: img/idreamcareer-logo.png and img/pathshila-logo.png. Replace the files to update the artwork.
- Colours: `css/theme.css` (`--brand`, `--accent`, `--ink`, `--tint` …). Fonts: Noto Serif Gurmukhi (headlines) and Noto Sans Gurmukhi (text), SIL Open Font License, bundled in /fonts.
- Characters (Ananya, Kabir), scenes and objects are original illustrations drawn in code (`js/chars.js`, `js/scenes-*.js`, `js/props.js`) — no photos, no real faces.

## Edit content
All text lives in **`js/data.js`**: `cover` (the title screen — the same fields are filled in for every simulation in the series), `intro`, `degrees`, `others`, `paths` (questions and options), `callouts`, `finals`, `ui`.
Keep the ids and each option's `to` link. Each question headline starts with a stage name from `ui.stages`, then `: `.
Scene, object and mood per question are in `js/meta.js`. After editing run `node scripts/validate.js`.
