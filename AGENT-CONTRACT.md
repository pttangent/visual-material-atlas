# v3 atlas — module contract (read this first, it is the only shared context you get)

Project: `~/workspace/notebook-terms/v3` — one self-contained HTML page (Three.js r170 from CDN, everything else inline), built by `python3 build.py`. Traditional Chinese (Taiwan) UI. Page owner: an industrial-design researcher with a high taste bar who compares cards side by side.

## How the page is assembled
`build.py` concatenates into ONE `<script type="module">`: HEAD_JS (imports + shared renderer `R`) + `assets/*.js` + `src/*.js` (sorted, `99_app.js` last). All files share one scope:
- Prefix every private top-level name with your module prefix (given in your brief) to avoid collisions.
- You may put extra ES `import` lines at the top of your own file for three/addons modules (`import { SSRPass } from 'three/addons/postprocessing/SSRPass.js';`), but never re-import a name HEAD_JS already imports: THREE, OrbitControls, RoomEnvironment, RectAreaLightUniformsLib, RoundedBoxGeometry, EffectComposer, RenderPass, ShaderPass, UnrealBloomPass, BokehPass, GTAOPass, OutputPass, Reflector. No other external libraries / network assets at runtime — everything procedural or inline.
- Helpers available from `src/00_lib.js` (read it — ~320 lines): `V3 C clamp lerp sstep TAU memo share rng makeNoise N1 N2 canvas2d canvasTex fieldTex normalTex std phys basic mesh dir spot area addAll cam cyc cycGeo pmrem studioEnv roomEnv flatEnv skyTex fitText FONT roundRect inject TIME textPlane hud tag renderRect outlineMat withOutline loopT ease`. `TIME.value` = current t (seconds) during render. `memo(key, fn)` caches shared geometry/textures (also call `share()` on cached objects so disposal skips them).

## Registry
Your module fills `REG['<key>'] = [def, def, …]` in the exact term order of `texts.py` (term names + one-line descriptions there; your demo must show what the description says — if a description must change to match what you built, write `desc/<key>.json` = full JSON list of strings, same length, Traditional Chinese, same concise tone).

### kind `3d`
`def = { p: [['參數名','值'], …], m() → inst, split?: true, splitLabels?: ['關','開'], replay?: true }`
`inst = { scene, camera, target?: Vector3, animated?: bool, still?: number, update?(t, o), post?(composer, o, w, h), render?(w, h, t, o), ab?(on), onReplay?(), lockControls?: bool, tech?: ['自訂技術描述'] }`
- Shared renderer `R`: ACES Filmic, sRGB output, shadowMap enabled (PCF). Engine sizes it; cards are 4:3 (narrower aspects keep horizontal FOV). Use `cam(fov, pos, look)` from lib.
- Static scenes (`animated` falsy) are rendered ONCE per card — keep them static. `animated: true` → redrawn every other frame while visible (you may flip `o.animated = false` later, e.g. when a progressive render converges).
- `update(t, o)` runs before each render. In the detail view `t` restarts at 0 when the user presses 重播 (set `replay: true` on the def to show that button); in cards `t` is page time, so loop with `t % period`.
- `post(composer, o, w, h)`: add passes; engine adds RenderPass first and OutputPass last.
- `render(w, h, t, o)`: fully custom render to the default framebuffer (call `R.setRenderTarget(null)` before the final draw). Use for multi-pass techniques.
- `ab(on)`: toggles the term's technique for A/B comparison (must be cheap and must not reset temporal accumulation). With `split: true` the card shows left = `ab(false)`, right = `ab(true)` with `splitLabels`; the detail view offers a draggable divider whenever `ab` exists.
- The detail panel auto-lists the techniques found on the live instance (lights, shadow maps, scene.environment, composer passes, transmission, Reflector, fog). Anything custom (CPU-baked lightmap, ray-marched volumetrics, GLSL path tracer, camera rig…) must be declared in `o.tech`. The parameter list `p` must honestly state what is actually used.

### kind `2d`
`def = { draw(g, t), anim?: bool, still?: number, P?: number, p?: […] }` — `g` is a CanvasRenderingContext2D pre-scaled to a logical **1200 × 900** canvas; draw in those units (fonts too). Must look crisp from ~300 px card to full-screen detail (it is redrawn at each size). Animated defs are redrawn every other frame with page time `t`; in the detail view `t` restarts at 0 on 重播. Fonts: use `FONT.sans / FONT.serif / FONT.mono` from lib (system CJK fallbacks).

### kind `ui`
`def = { mk(root, mode) → api {play?(), pause?(), stop?()}, anim?: bool, P?: seconds between auto-replays on cards, cls?: string, p?: […] }`
- `mode === 'card'`: `root` is a 400 × 300 px box (scaled to the card, pointer-events none) — show the component at a glance.
- `mode === 'detail'`: `root` fills a 390 × 756 px phone screen (under a 44 px status bar), fully interactive (pointer + touch).
- Scope all CSS under your class (`.ux.<cls>`), put it in `css/<your file>.css` (build appends `css/*.css`).

## Develop / test without breaking others
- Write your code in `wip/<yourfile>.js`; build your test page with
  `python3 build.py --only <key1,key2> --extra wip/<yourfile>.js --out test/<you>.html`
- Screenshot + console check (SwiftShader software GPU — slow but correct):
  `NODE_PATH=~/workspace/.shot/node_modules timeout 900 node shot.cjs file://$PWD/test/<you>.html test/<you> --cats=<keys> --detail=<key:j,key:j> [--mobile] [--wait=2500] [--prefix=r2-]`
  → `test/<you>/cat-<key>.png` (whole category grid), `detail-<key>-<j>.png`; prints console errors/warnings (must end as `"errs": []`).
- When your module passes, `mv wip/<yourfile>.js src/<yourfile>.js` (only then — a broken file in src/ breaks every other agent's build).
- Token budget is tight: shrink screenshots before reading (`python3 -c "from PIL import Image; …thumbnail((1100,1100))"`), read a whole category grid at once rather than single cards, iterate on 2–3 representative details, don't re-read files you wrote.
- Only create/edit your own files (listed in your brief) + `desc/<key>.json`. Do not touch build.py, texts.py, app.css, src/00_lib.js, src/99_app.js or other agents' files — if you need an engine change, say so in your report. Do not publish anything. Save often (the run can be killed at a budget cap).

## Quality bar (non-negotiable)
- Controlled variable: within a category every card shows the SAME target (same scene/object/camera/composition); only the term's variable changes. Side by side they must read as one series.
- Real 3D: real lights, PBR materials, real cameras, real techniques — not 2D diagrams pasted on planes. Flat/graphic categories: designed like real posters/screens, not wireframes.
- Scene briefs are pictures, not checklists: compose around an anchor, light with intent (key/fill/rim, motivated sources), density has hot spots and calm areas.
- Iterate: first version → screenshot → compare against the term description and the rest of the series → fix the biggest gap → repeat. Two failed attempts at the same fix = change approach.

## Final report (≤ 250 words)
What you built, screenshot paths, honest known gaps/unverified items, any engine change requests.
