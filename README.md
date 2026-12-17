# Visual & Material Atlas 視覺與材質圖鑒

A 252-term visual atlas for designers and AI image/video creators: every term
is shown, not just defined — same target, only the term changes, so you can
see exactly what each word does.

**Live:** https://notebook.aifree.win/visual-material-terms-120/

## What's inside

- 252 terms across style, colour, composition, lighting, materials, rendering
  techniques, camera language and motion — each with a rendered example and a
  one-line explanation you can copy straight into a prompt
  (`term (explanation)` format).
- Detail view defaults to a fullscreen, directly rotatable realtime 3D scene;
  offline CUDA path-traced stills serve as list covers and a toggle.
- Control-variable method: identical subject and framing across terms, so
  differences are attributable to the term alone.

## Repo layout

- `index.html` — the published single-file atlas (open it in a browser)
- `src/`, `css/`, `ui.js`, `texts.py`, `desc/` — atlas source and term texts
- `generator/` — the Python generators that build the term scenes
  (optics, materials, composition, motion style, identity space)
- `build.py` — rebuilds the atlas

## License

MIT — see `LICENSE`. Reference images used during development are not
included in this repo.

---

## 中文摘要

252 個視覺與材質術語的圖鑒：每個術語都用同一個目標物實際渲染出來，
只變術語本身，看得出每個詞到底改變了什麼。點術語可複製「術語（解釋）」
直接貼進 prompt。詳情頁是全螢幕可旋轉的即時 3D，離線 CUDA 光追圖作封面與切換。
