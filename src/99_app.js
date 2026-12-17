// ---------- engine v3: kinds 3d / 2d / dual (flat left + 3D right) / ui (live DOM); registry REG[key][j] ----------
const cards = [...document.querySelectorAll('.card')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const built = new Map(); // 'key:j' -> 3d instance
let W = 0, H = 0, frameNo = 0, detail = null, controls = null;
const GRID_DPR = Math.min(devicePixelRatio || 1, 1.5);
const FW = 1200, FH = 900; // flat logical canvas (dual flat half = 600 × 900)
const defOf = (c) => (REG[c._key] || [])[c._j];
// ---- offline path-traced stills (Colab T4 CUDA path tracer, same exported scene + camera as the live card) ----
const PTD = JSON.parse(document.getElementById('ptdata')?.textContent || '{}'), PTI = {};
for (const c of cards) if (PTD[c.dataset.key + '-' + c.dataset.j]) { const tg = c.querySelector('.tag'); if (tg) tg.textContent = '光追 · 3D ⤢'; }
let ptLive = false; // detail: false = offline path-traced hero, true = live Three.js (rotatable)
function ptOf(c) {
  if (!c || (c._k !== '3d' && c._k !== 'dual')) return null;
  const k = c._key + '-' + c._j, m = PTD[k]; if (!m) return null;
  if (!PTI[k]) { const im = new Image(); im.decoding = 'async'; im.onload = () => { c._drawn = false; if (detail && detail.pt === im) detail.dirty = true; }; im.src = m.src; PTI[k] = im; }
  return PTI[k];
}
function drawPT(c, im, def, t) {
  const g = c._g, m = PTD[c._key + '-' + c._j];
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (c._k === 'dual') {
    const hw = Math.round(W / 2); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    if (def && def.flat) drawFlat(g, W, H, def.flat, t, [0, 0, hw, H], 600);
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(im, hw, 0, W - hw, H);
    if (def && def.overlay) drawFlat(g, W, H, def.overlay, t, [0, 0, W, H], 1200);
  } else { g.drawImage(im, 0, 0, W, H); if (m.split) splitLabels(g, 0, W, H, m.split, Math.round(W / 2)); }
  if (!c._drawn) { c._drawn = true; c.classList.add('ready'); }
}

function fitCamera(c, aspect) {
  if (c.isPerspectiveCamera) {
    const f0 = c.userData.fov0 ?? (c.userData.fov0 = c.fov);
    const base = c.userData.baseAspect || 4 / 3;
    c.fov = aspect < base ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(f0) / 2) * base / aspect)) : f0;
    c.aspect = aspect;
  } else if (c.isOrthographicCamera) {
    const b = c.userData.box ?? (c.userData.box = [c.left, c.right, c.top, c.bottom]);
    const hw = (b[1] - b[0]) / 2, hh = (b[2] - b[3]) / 2, cx = (b[1] + b[0]) / 2, cy = (b[2] + b[3]) / 2;
    let w = hw, h = hh; if (aspect > hw / hh) w = hh * aspect; else h = hw / aspect;
    c.left = cx - w; c.right = cx + w; c.top = cy + h; c.bottom = cy - h;
  }
  c.updateProjectionMatrix();
}
function ensureComposer(o, w, h) {
  if (o.composer && o.cw === w && o.ch === h) return o.composer;
  if (o.composer) { o.composer.dispose?.(); o.composer.renderTarget1.dispose(); o.composer.renderTarget2.dispose(); }
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
  const comp = new EffectComposer(R, rt); comp.setPixelRatio(1); comp.setSize(w, h);
  comp.addPass(new RenderPass(o.scene, o.camera));
  o.post(comp, o, w, h);
  comp.addPass(new OutputPass());
  o.composer = comp; o.cw = w; o.ch = h; return comp;
}
function renderInst(o, w, h, t) {
  TIME.value = t;
  if (o.update) o.update(t, o);
  fitCamera(o.camera, w / h);
  R.setRenderTarget(null);
  if (o.render) o.render(w, h, t, o);
  else if (o.post) ensureComposer(o, w, h).render();
  else R.render(o.scene, o.camera);
}
function disposeInst(o) {
  o.scene.traverse((m) => {
    if (m.geometry && !SHARED.has(m.geometry)) m.geometry.dispose();
    const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
    for (const mt of mats) {
      for (const k in mt) { const v = mt[k]; if (v && v.isTexture && !SHARED.has(v)) v.dispose(); }
      if (!SHARED.has(mt)) mt.dispose();
    }
    if (m.isLight && m.shadow && m.shadow.map) m.shadow.map.dispose();
  });
  if (o.composer) { o.composer.renderTarget1.dispose(); o.composer.renderTarget2.dispose(); }
  o.dispose?.();
}
function getInst(id, def) {
  let o = built.get(id);
  if (!o) {
    try { o = def && def.m ? def.m() : fallbackScene(); } catch (e) { console.warn('scene', id, e); o = fallbackScene(); }
    o.params = (def && def.p) || []; o.id = id;
    o.home = { pos: o.camera.position.clone(), quat: o.camera.quaternion.clone(), zoom: o.camera.zoom, up: o.camera.up.clone() };
    built.set(id, o);
  }
  o.seen = performance.now();
  return o;
}
function fallbackScene() {
  const scene = new THREE.Scene(); scene.background = C(0x22252a);
  const camera = cam(35, [0, 0, 6], [0, 0, 0]);
  scene.add(new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.3, 128, 16), std(0x888888, 0.4)), new THREE.HemisphereLight(0xffffff, 0x333333, 2));
  return { scene, camera };
}
function evict() {
  if (built.size <= 40) return;
  const vis = new Set([...visible].map((c) => c._id));
  const list = [...built.entries()].filter(([id]) => !vis.has(id) && (!detail || detail.id !== id)).sort((a, b) => a[1].seen - b[1].seen);
  for (const [id, o] of list.slice(0, built.size - 32)) { disposeInst(o); built.delete(id); for (const c of cards) if (c._id === id) c._drawn = false; }
}

// honest technique index: derived from the live instance (+ o.tech for custom techniques)
function techOf(o) {
  const T = [], L = {}; let sh = false, tr = false, cc = false, refl = false;
  o.scene.traverse((m) => {
    if (m.isLight) { const n = m.isDirectionalLight ? '平行光' : m.isSpotLight ? '聚光燈' : m.isPointLight ? '點光' : m.isRectAreaLight ? '面光源' : m.isHemisphereLight ? '半球光' : m.isAmbientLight ? '環境常數光' : m.isLightProbe ? 'Light Probe' : null; if (n) L[n] = (L[n] || 0) + 1; if (m.castShadow) sh = true; }
    if (m.isReflector || m.constructor?.name === 'Reflector') refl = true;
    const ms = m.material ? [].concat(m.material) : [];
    for (const x of ms) { if (x.transmission > 0) tr = true; if (x.clearcoat > 0) cc = true; }
  });
  const ls = Object.entries(L).map(([k, v]) => v > 1 ? `${k}×${v}` : k).join('、');
  if (ls) T.push('直接光照（' + ls + '）');
  if (sh) T.push('Shadow Map（PCF）');
  if (o.scene.environment) T.push('IBL 環境光（PMREM）');
  if (refl) T.push('平面反射 Reflector');
  if (tr) T.push('透射折射 transmission');
  if (cc) T.push('清漆層 clearcoat');
  if (o.scene.fog) T.push('距離霧');
  if (o.composer) for (const p of o.composer.passes) { const n = p.constructor?.name; const map = { UnrealBloomPass: 'Bloom 泛光', BokehPass: '景深 Bokeh', GTAOPass: 'GTAO 環境光遮蔽', SSRPass: 'SSR 螢幕空間反射', SAOPass: 'SAO', OutlinePass: '描邊' }; if (map[n]) T.push(map[n]); else if (n === 'ShaderPass') T.push('自訂後處理'); }
  if (o.tech) T.push(...o.tech);
  T.push('ACES 色調映射');
  return [...new Set(T)].join(' ＋ ');
}

// ---- flat ----
function drawFlat(g, pw, ph, fn, t, rect, LW = FW) {
  const [x, y, w, h] = rect || [0, 0, pw, ph];
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const s = w / LW; g.setTransform(s, 0, 0, s, x, y);
  g.lineCap = 'butt'; g.lineJoin = 'miter'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.globalAlpha = 1; g.shadowBlur = 0; g.shadowColor = 'transparent'; g.filter = 'none';
  try { fn(g, t); } catch (e) { console.warn('flat', e); }
  g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
}
function splitLabels(g, x0, w, h, labels, sx) {
  const fs = Math.max(10, Math.round(h * 0.045)), pad = fs * 0.5;
  g.save(); g.font = `600 ${fs}px "Noto Sans TC","PingFang TC",sans-serif`; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x0 + sx - 1, 0, 2, h);
  [[labels[0], x0 + pad, 'left'], [labels[1], x0 + w - pad, 'right']].forEach(([s, x, al]) => {
    g.textAlign = al; const tw = g.measureText(s).width;
    g.fillStyle = 'rgba(8,9,11,.62)'; g.fillRect(al === 'left' ? x - pad * 0.6 : x - tw - pad * 0.6, pad * 0.6, tw + pad * 1.2, fs * 1.5);
    g.fillStyle = '#f2eee6'; g.fillText(s, x, pad * 0.6 + fs * 0.76);
  });
  g.restore();
}

// ---- ui ----
function mountUI(host, d, mode) {
  host.innerHTML = '';
  const root = document.createElement('div'); root.className = 'ux ' + (d.cls || '') + ' m-' + mode; host.append(root);
  let api = {};
  try { api = d.mk(root, mode) || {}; } catch (e) { console.warn('ui', e); }
  return api;
}

// ---- grid ----
const visible = new Set();
const io = new IntersectionObserver((es) => { for (const e of es) { if (e.isIntersecting) visible.add(e.target); else { visible.delete(e.target); e.target._api?.pause?.(); } } }, { rootMargin: '200px 0px' });
cards.forEach((c, i) => {
  c._i = i; c._k = c.dataset.k; c._key = c.dataset.key; c._j = +c.dataset.j; c._id = c._key + ':' + c._j;
  if (c._k !== 'ui') { c._cv = c.querySelector('.pv canvas'); c._g = c._cv.getContext('2d'); } else c._host = c.querySelector('.uiv');
  io.observe(c);
});
const refCard = (k) => cards.find((c) => c._k === k && c.offsetParent);
function gridSize() {
  const ref = refCard('3d') || refCard('2d') || refCard('dual');
  if (ref) {
    const cw = Math.round(ref._cv.clientWidth * GRID_DPR), ch = Math.round(cw * 3 / 4);
    if (cw && (cw !== W || ch !== H)) {
      W = cw; H = ch; R.setPixelRatio(1); R.setSize(W, H, false);
      for (const c of cards) if (c._cv) { c._cv.width = W; c._cv.height = H; c._drawn = false; }
    }
  }
  const u = refCard('ui'); if (u) document.documentElement.style.setProperty('--uis', (u._host.parentElement.clientWidth / 400).toFixed(4));
}
let gridDirty = true; addEventListener('resize', () => { gridDirty = true; if (detail) sizeDetail(); });

function drawCard(c, t) {
  const def = defOf(c);
  if (c._k === '2d') drawFlat(c._g, W, H, def ? def.draw : () => {}, t);
  else if (c._k === 'dual') {
    const hw = Math.round(W / 2);
    c._g.fillStyle = '#000'; c._g.fillRect(0, 0, W, H);
    if (def && def.flat) drawFlat(c._g, W, H, def.flat, t, [0, 0, hw, H], 600);
    const o = getInst(c._id, def);
    R.setViewport(0, 0, W - hw, H); renderInst(o, W - hw, H, t);
    c._g.drawImage(R.domElement, 0, 0, W - hw, H, hw, 0, W - hw, H);
    R.setViewport(0, 0, W, H);
    if (def && def.overlay) drawFlat(c._g, W, H, def.overlay, t, [0, 0, W, H], 1200);
  } else {
    const o = getInst(c._id, def);
    if (def && def.split && o.ab) {
      const hw = Math.round(W / 2);
      o.ab(false); renderInst(o, W, H, t); c._g.drawImage(R.domElement, 0, 0, hw, H, 0, 0, hw, H);
      o.ab(true); renderInst(o, W, H, t); c._g.drawImage(R.domElement, hw, 0, W - hw, H, hw, 0, W - hw, H);
      splitLabels(c._g, 0, W, H, def.splitLabels || ['關', '開'], hw);
    } else {
      o.ab?.(true);
      renderInst(o, W, H, t);
      c._g.drawImage(R.domElement, 0, 0, W, H, 0, 0, W, H);
    }
  }
  if (!c._drawn) { c._drawn = true; c.classList.add('ready'); }
}
function tickUI(c, now) {
  const d = defOf(c); if (!d) return;
  if (!c._api) { c._api = mountUI(c._host, d, 'card'); c.classList.add('ready'); c._last = -1e9; }
  if (d.anim && !reduced && c._api.play && now - c._last > (d.P || 4) * 1000) { c._last = now; c._api.play(); }
}
function loop(now) {
  requestAnimationFrame(loop);
  const t = now / 1000; frameNo++;
  if (detail) return renderDetail(t, now);
  if (gridDirty) { gridSize(); gridDirty = false; }
  let builds = 0;
  for (const c of visible) {
    if (c._k === 'ui') { if (!c._api && builds++ > 1) continue; tickUI(c, now); continue; }
    if (!W) continue;
    const def = defOf(c);
    if (c._k === '2d') {
      if (!c._drawn) { if (builds++ > 2) continue; drawCard(c, reduced ? (def?.still ?? 1.5) : t); }
      else if (def?.anim && !reduced && (frameNo & 1) === 0) drawCard(c, t);
      continue;
    }
    const pi = ptOf(c);
    if (pi) { if (pi.complete && pi.naturalWidth && (!c._drawn || (def?.flatAnim && !reduced && (frameNo & 1) === 0))) drawPT(c, pi, def, t); continue; }
    const o = built.get(c._id);
    if (!o) { if (builds++ > 0) continue; drawCard(c, reduced ? (def?.still ?? 1.5) : t); continue; }
    o.seen = now;
    if (!c._drawn) { drawCard(c, reduced ? (o.still ?? 1.5) : t); continue; }
    if ((o.animated || def?.flatAnim) && !reduced && (frameNo & 1) === 0) drawCard(c, t);
  }
  if (frameNo % 60 === 0) evict();
}

// ---- detail ----
const dEl = document.getElementById('detail');
const dStage = dEl.querySelector('.stage');
const dCanvas = document.createElement('canvas'); dCanvas.className = 'flat'; const dG = dCanvas.getContext('2d');
const ptBtn = dEl.querySelector('.ptbtn'), replayBtn = dEl.querySelector('.replay'), abBtn = dEl.querySelector('.abtn'), splitEl = dEl.querySelector('.split');
const HINT = {
  '3d': '拖動旋轉 · 滾輪或雙指縮放 · 右鍵或雙指平移 · ← → 切換同類 · Esc 返回',
  '2d': '正視大圖 · ← → 切換同類 · Esc 返回',
  pt: '主圖為離線 path tracing 渲染（與即時版同一份幾何、同一機位）· 按「切換即時 3D」可拖動旋轉 · ← → 切換同類 · Esc 返回',
  'dual': '左：平面構圖 · 右：同色票 3D，可拖動旋轉 · ← → 切換同類 · Esc 返回',
  'ui': '直接點按、拖動操作 · 上方切換手機／平板／iPhone Duo 外螢幕、展開、橫向，▶ 看折疊時版面連續變形 · ← → 切換同類 · Esc 返回',
};
// ---- UI device shells (PT 18:38/18:39): phone / tablet / iPhone Duo foldable, hinge-aware ----
// Sizes follow Apple HIG "Designing for iPhone Duo": outer 466×678 pt compact, inner 626×890 pt regular.
const DUO = 'https://developer.apple.com/design/human-interface-guidelines/designing-for-iphone-duo';
const DEV = {
  phone: { w: 390, h: 800, n: '手機', cap: '手機直向 · compact 單欄：內容佔滿寬度，底部導航' },
  tab: { w: 862, h: 1222, n: '平板', cap: '平板 11″ 直向 834×1194 pt · regular：側欄＋內容雙欄（左欄點選同類術語）' },
  'duo-o': { w: 490, h: 702, n: 'Duo 外螢幕', cap: 'iPhone Duo 外螢幕 5.4″ · 466×678 pt · compact 單欄。狀態列與分頁列移到尾側垂直列（頂部返回、其次完成）；相機在角落、與側列控制項垂直對齊，Live Activity 時展開成動態島', duo: 1 },
  'duo-l': { w: 914, h: 650, n: 'Duo 展開（橫）', cap: 'iPhone Duo 展開＝內螢幕橫向 890×626 pt · regular。摺線在正中垂直，arrangement view 左右兩欄以摺線為界；控制列仍在尾側垂直列。內相機藏在螢幕後，啟用時才出現', duo: 1 },
  'duo-i': { w: 650, h: 914, n: 'Duo 直向', cap: 'iPhone Duo 內螢幕直向 626×890 pt · regular。唯一保留水平標準列（頂部狀態列、底部分頁列）的姿勢；摺線轉成水平，捲動內容越過摺線不位移，固定控制項避開摺線', duo: 1 },
};
let uiDev = 'phone', devTimer = 0;
function setDev(d, instant) {
  if (!detail || !detail.phone || !DEV[d]) return;
  uiDev = d; detail.phone.classList.toggle('morph', !instant); detail.phone.dataset.dev = d;
  detail.devsw.querySelectorAll('button[data-dev]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.dev === d));
  const D = DEV[d]; detail.devcap.textContent = D.cap + ' ';
  if (D.duo) { const a = document.createElement('a'); a.href = DUO; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Apple HIG ↗'; detail.devcap.append(a); }
  sizeDetail();
  if (!instant) setTimeout(() => dispatchEvent(new Event('resize')), 900);
}
function playFold() {
  clearTimeout(devTimer); const seq = ['duo-o', 'duo-l', 'duo-i', 'duo-l', 'duo-o']; let q = 0;
  const go = () => { if (!detail || !detail.phone) return; setDev(seq[q], q === 0 && uiDev === seq[0]); if (++q < seq.length) devTimer = setTimeout(go, q === 1 ? 700 : 2000); };
  go();
}
function viewRect() {
  const sw = dStage.clientWidth, sh = dStage.clientHeight;
  if (sw > 900) return [416, 70, sw - 440, sh - 92];
  const info = dEl.querySelector('.dinfo').offsetHeight || sh * 0.3;
  return [10, 58, sw - 20, Math.max(200, sh - info - 82)];
}
function fitRect(r, aspect) { let [x, y, w, h] = r; if (w / h > aspect) { const nw = h * aspect; x += (w - nw) / 2; w = nw; } else { const nh = w / aspect; y += (h - nh) / 2; h = nh; } return [x, y, w, h]; }
function sizeDetail() {
  if (!detail) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(dStage.clientWidth * dpr), h = Math.round(dStage.clientHeight * dpr);
  detail.w = w; detail.h = h; detail.dpr = dpr;
  const k = detail.k;
  if (detail.pt) {
    dCanvas.width = w; dCanvas.height = h; detail.dirty = true;
    if (k === 'dual') {
      const [x, y, rw, rh] = viewRect(), wide = rw / rh > 1.05;
      const fr = wide ? fitRect([x, y, rw / 2 - 6, rh], 2 / 3) : fitRect([x, y, rw, rh / 2 - 4], 2 / 3);
      const gr = wide ? fitRect([x + rw / 2 + 6, y, rw / 2 - 6, rh], 2 / 3) : fitRect([x, y + rh / 2 + 4, rw, rh / 2 - 4], 2 / 3);
      if (wide) { fr[0] = x + rw / 2 - 6 - fr[2]; gr[0] = x + rw / 2 + 6; }
      detail.rect = fr.map((v) => v * dpr); detail.rect2 = gr.map((v) => v * dpr);
    } else detail.rect = fitRect(viewRect(), 4 / 3).map((v) => v * dpr);
    return;
  }
  if (k === '3d' && !detail.ab) { R.setPixelRatio(1); R.setSize(w, h, false); }
  else if (k === '3d') { R.setPixelRatio(1); R.setSize(w, h, false); dCanvas.width = w; dCanvas.height = h; }
  else if (k === '2d') { dCanvas.width = w; dCanvas.height = h; detail.rect = fitRect(viewRect(), 4 / 3).map((v) => v * dpr); detail.dirty = true; }
  else if (k === 'dual') {
    dCanvas.width = w; dCanvas.height = h;
    const [x, y, rw, rh] = viewRect(), wide = rw / rh > 1.05;
    const fr = wide ? fitRect([x, y, rw / 2 - 6, rh], 2 / 3) : fitRect([x, y, rw, rh / 2 - 4], 2 / 3);
    const gr = wide ? fitRect([x + rw / 2 + 6, y, rw / 2 - 6, rh], 2 / 3) : fitRect([x, y + rh / 2 + 4, rw, rh / 2 - 4], 2 / 3);
    if (wide) { fr[0] = x + rw / 2 - 6 - fr[2]; gr[0] = x + rw / 2 + 6; }
    detail.rect = fr.map((v) => v * dpr); detail.dirty = true;
    const c = R.domElement; Object.assign(c.style, { position: 'absolute', left: gr[0] + 'px', top: gr[1] + 'px', width: gr[2] + 'px', height: gr[3] + 'px' });
    R.setPixelRatio(1); R.setSize(Math.round(gr[2] * dpr), Math.round(gr[3] * dpr), false); detail.gw = Math.round(gr[2] * dpr); detail.gh = Math.round(gr[3] * dpr);
  } else {
    const [x, y, rw, rh0] = viewRect(), D = DEV[uiDev] || DEV.phone, PW = D.w, PH = D.h, TOP = 46, rh = Math.max(160, rh0 - TOP - 30);
    const s = Math.min(rw / (PW + 24), rh / (PH + 24));
    detail.phone.style.transform = `translate(${x + (rw - PW * s) / 2}px,${y + TOP + (rh - PH * s) / 2}px) scale(${s})`;
    detail.phone.style.setProperty('--ps', s);
    Object.assign(detail.devsw.style, { left: x + 'px', top: y + 'px', width: rw + 'px' });
    Object.assign(detail.devcap.style, { left: x + 'px', top: (y + TOP + rh + 6) + 'px', width: rw + 'px' });
  }
}
function restoreHome(o) {
  const h = o.home; o.camera.position.copy(h.pos); o.camera.quaternion.copy(h.quat); o.camera.zoom = h.zoom; o.camera.up.copy(h.up); o.camera.updateProjectionMatrix();
}
const siblings = (i) => [...cards[i].closest('.grid').children];
const REFS = JSON.parse(document.getElementById('refdata').textContent || '[]');
function fillDetail(i) {
  const card = cards[i], sec = card.closest('section');
  const term = card.dataset.term, code = card.id.slice(1);
  dEl.querySelector('.dcat').textContent = sec.dataset.name;
  dEl.querySelector('.dvar').textContent = sec.dataset.control;
  dEl.querySelector('.dcode').textContent = code + ' · ' + sec.dataset.name;
  const t = dEl.querySelector('.dterm'); t.dataset.term = term; t.querySelector('b').textContent = term;
  dEl.querySelector('.ddesc').textContent = card.dataset.desc;
  const sib = siblings(i), j = sib.indexOf(card), n = sib.length;
  dEl.querySelector('.dpos').textContent = `${j + 1} / ${n}`;
  dEl.querySelector('.prev span').textContent = sib[(j + n - 1) % n].dataset.term;
  dEl.querySelector('.next span').textContent = sib[(j + 1) % n].dataset.term;
  const def = defOf(card), inst = built.get(card._id);
  const params = [...((inst && inst.params) || (def && def.p) || [])];
  if (inst && !ptOf(card)) params.push(['渲染', techOf(inst)]);
  const pm = PTD[card._key + '-' + card._j]; if (pm) params.push(['離線光追', pm.tech]);
  const dl = dEl.querySelector('.dparams'); dl.innerHTML = '';
  for (const [k, v] of params) { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; dl.append(dt, dd); }
  dEl.querySelector('.dhint').textContent = ptOf(card) && !ptLive ? HINT.pt : HINT[card._k];
  ptBtn.hidden = !ptOf(card); ptBtn.textContent = ptLive ? '看光追圖' : '切換即時 3D';
  const rb = dEl.querySelector('.dref'), ri = card.dataset.ref;
  if (ri !== undefined && REFS[+ri] && !/Colab|離線路徑|月臺|泳池/.test(REFS[+ri].title)) {
    const r = REFS[+ri], src = card.querySelector('.refb img').src;
    rb.innerHTML = '<button type="button" class="drefb"><img alt=""></button><div><b></b><small></small><p></p></div>';
    rb.querySelector('img').src = src; rb.querySelector('b').textContent = '參考：' + r.title;
    rb.querySelector('small').textContent = [r.by, r.year].filter(Boolean).join(' · ');
    rb.querySelector('p').textContent = r.note;
    rb.querySelector('.drefb').onclick = () => openRef(+ri, src);
    rb.hidden = false;
  } else rb.hidden = true;
}
function openDetail(i, push = true) {
  if (push) ptLive = true; // PT 22:37: detail opens as live rotatable 3D, path-traced still is a toggle
  if (detail) teardown();
  const c = cards[i], k = c._k, def = defOf(c);
  detail = { i, k, id: c._id, def, t0: performance.now() / 1000 };
  fillDetail(i);
  dEl.hidden = false; dEl.dataset.k = k; document.documentElement.classList.add('locked');
  let anim = false;
  const pti = ptOf(c);
  if (pti && !ptLive) { detail.pt = pti; dStage.append(dCanvas); detail.dirty = true; }
  else if (k === '3d' || k === 'dual') {
    const o = getInst(c._id, def); detail.o = o; anim = !!(o.replay || (def && def.replay));
    detail.ab = k === '3d' && !!o.ab;
    let el = R.domElement;
    if (detail.ab) { dStage.append(dCanvas); el = dCanvas; detail.split = def.split ? 0.5 : 0; }
    else { if (k === 'dual') dStage.append(dCanvas); dStage.append(R.domElement); }
    if (k === 'dual') R.domElement.classList.add('dual3d');
    sizeDetail();
    controls = new OrbitControls(o.camera, el);
    controls.target.copy(o.target || o.camera.userData.look || V3());
    controls.enableDamping = true; controls.dampingFactor = 0.08; controls.screenSpacePanning = true;
    controls.minDistance = 0.3; controls.maxDistance = 60;
    if (o.camera.isOrthographicCamera) { controls.minZoom = 0.3; controls.maxZoom = 6; }
    if (o.lockControls) controls.enabled = false;
    controls.update();
  } else if (k === '2d') {
    anim = !!(def && def.anim); dStage.append(dCanvas);
  } else {
    const ph = document.createElement('div'); ph.className = 'phone'; ph.dataset.dev = uiDev;
    const bat = '<span class="psi"><i></i><i></i><i></i></span>', sib = siblings(i);
    ph.innerHTML = `<div class="pscreen"><div class="psb"><b>9:41</b>${bat}</div>`
      + `<nav class="prail" aria-hidden="true"><i class="rcam"></i><span class="rbk">‹</span><span class="rdn">完成</span><i class="rsp"></i>${[['首頁', 1], ['設備'], ['場景'], ['我的']].map(([n, on]) => `<span class="ri${on ? ' on' : ''}"><i></i>${n}</span>`).join('')}<i class="rsp"></i><b>9:41</b>${bat}</nav>`
      + `<aside class="pside"><h4></h4><ul>${sib.map((s, q) => `<li data-q="${q}"${s === c ? ' class="on"' : ''}></li>`).join('')}</ul></aside><div class="pgap"></div>`
      + '<div class="pbody"></div><div class="pfold"><span>摺線保留區 division region</span></div><div class="pcam"><span>相機</span></div><div class="pisl"><span>動態島</span></div><div class="phb"></div></div>';
    ph.querySelector('.pside h4').textContent = c.closest('section').querySelector('h2').firstChild.textContent;
    ph.querySelectorAll('.pside li').forEach((li) => { li.textContent = sib[+li.dataset.q].dataset.term; li.onclick = () => { if (sib[+li.dataset.q] !== c) openDetail(sib[+li.dataset.q]._i, false); }; });
    const sw = document.createElement('div'); sw.className = 'devsw'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', '裝置');
    sw.innerHTML = Object.keys(DEV).map((d) => `<button type="button" data-dev="${d}">${DEV[d].n}</button>`).join('') + '<button type="button" class="fold">▶ 折疊轉換</button>';
    sw.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('fold')) playFold(); else { clearTimeout(devTimer); setDev(b.dataset.dev); } };
    const cap = document.createElement('div'); cap.className = 'devcap';
    dStage.append(ph, sw, cap); detail.phone = ph; detail.devsw = sw; detail.devcap = cap; setDev(uiDev, true);
    detail.api = mountUI(ph.querySelector('.pbody'), def, 'detail');
    anim = !!def.anim; if (anim && detail.api.play) setTimeout(() => detail && detail.api.play && detail.api.play(), 350);
  }
  replayBtn.hidden = !anim;
  ptBtn.hidden = !pti; ptBtn.textContent = detail.pt ? '切換即時 3D（可旋轉）' : '看離線光追圖';
  abBtn.hidden = !detail.ab; splitEl.hidden = !detail.ab;
  if (detail.ab) { const L = (def && def.splitLabels) || ['基準', '本技術']; splitEl.querySelector('.sl').textContent = L[0]; splitEl.querySelector('.sr').textContent = L[1]; abBtn.textContent = detail.split ? '看全幅' : '對照基準'; placeSplit(); }
  sizeDetail();
  if (push) history.pushState({ d: i }, '', '#' + c.id);
}
function placeSplit() { if (!detail || !detail.ab) return; splitEl.style.left = (detail.split * 100) + '%'; splitEl.classList.toggle('off', !detail.split); abBtn.textContent = detail.split ? '看全幅' : '對照基準'; }
function teardown() {
  const { k, o, i } = detail;
  if (detail.pt) dCanvas.remove();
  else if (k === '3d' || k === 'dual') {
    controls.dispose(); controls = null; restoreHome(o); o.ab?.(true);
    R.domElement.remove(); R.domElement.classList.remove('dual3d'); R.domElement.removeAttribute('style'); dCanvas.remove();
    cards[i]._drawn = false;
  } else if (k === '2d') dCanvas.remove();
  else { clearTimeout(devTimer); detail.api.stop?.(); detail.phone.remove(); detail.devsw.remove(); detail.devcap.remove(); }
  detail = null;
}
function closeDetail(fromPop) {
  if (!detail) return;
  const i = detail.i; teardown();
  dEl.hidden = true; document.documentElement.classList.remove('locked'); ptLive = false;
  gridDirty = true; W = 0;
  if (!fromPop) history.back();
  cards[i].scrollIntoView({ block: 'center' });
}
function step(d) {
  if (!detail) return; const sib = siblings(detail.i), j = sib.indexOf(cards[detail.i]);
  const n = sib[(j + d + sib.length) % sib.length]._i; openDetail(n, false);
  history.replaceState({ d: n }, '', '#' + cards[n].id); cards[n].scrollIntoView({ block: 'center' });
}
function renderDetail(t) {
  const k = detail.k, tt = t - (detail.replayAt || 0);
  if (detail.pt) {
    const im = detail.pt; if (!detail.dirty || !im.complete || !im.naturalWidth) return;
    detail.dirty = false; dG.setTransform(1, 0, 0, 1, 0, 0); dG.clearRect(0, 0, detail.w, detail.h);
    const [x, y, w, h] = k === 'dual' ? detail.rect2 : detail.rect, m = PTD[detail.id.replace(':', '-')];
    if (k === 'dual') { const [a, b, c2, d2] = detail.rect; dG.fillStyle = 'rgba(0,0,0,.45)'; dG.fillRect(a + 6, b + 10, c2, d2); drawFlat(dG, detail.w, detail.h, detail.def.flat, t, detail.rect, 600); dG.setTransform(1, 0, 0, 1, 0, 0); }
    dG.fillStyle = 'rgba(0,0,0,.5)'; dG.fillRect(x + 6, y + 10, w, h); dG.imageSmoothingQuality = 'high'; dG.drawImage(im, x, y, w, h);
    if (m && m.split) { dG.save(); dG.translate(x, y); splitLabels(dG, 0, w, h, m.split, Math.round(w / 2)); dG.restore(); }
    return;
  }
  if (k === '3d') {
    controls.update();
    const o = detail.o, w = detail.w, h = detail.h;
    if (!detail.ab) return renderInst(o, w, h, tt);
    const sx = Math.round(w * detail.split);
    if (sx > 0) { o.ab(false); renderInst(o, w, h, tt); dG.drawImage(R.domElement, 0, 0, sx, h, 0, 0, sx, h); }
    o.ab(true); renderInst(o, w, h, tt); if (w - sx > 0) dG.drawImage(R.domElement, sx, 0, w - sx, h, sx, 0, w - sx, h);
  } else if (k === 'dual') {
    controls.update();
    renderInst(detail.o, detail.gw, detail.gh, tt);
    if (detail.dirty || detail.def?.flatAnim) {
      detail.dirty = false;
      dG.setTransform(1, 0, 0, 1, 0, 0); dG.clearRect(0, 0, detail.w, detail.h);
      const [x, y, w, h] = detail.rect; dG.fillStyle = 'rgba(0,0,0,.45)'; dG.fillRect(x + 6, y + 10, w, h);
      drawFlat(dG, detail.w, detail.h, detail.def.flat, t, detail.rect, 600);
    }
  } else if (k === '2d') {
    const d = detail.def; if (!d) return;
    if (!detail.dirty && !(d.anim && !reduced)) return;
    detail.dirty = false;
    dG.setTransform(1, 0, 0, 1, 0, 0); dG.fillStyle = '#0c0d0f'; dG.fillRect(0, 0, detail.w, detail.h);
    const [x, y, w, h] = detail.rect; dG.fillStyle = 'rgba(0,0,0,.5)'; dG.fillRect(x + 6, y + 10, w, h);
    drawFlat(dG, detail.w, detail.h, d.draw, d.anim ? (reduced ? (d.still ?? 1.5) : t - detail.t0) : (d.still ?? 1.5), detail.rect);
  }
}
replayBtn.addEventListener('click', () => {
  if (!detail) return; const now = performance.now() / 1000;
  if (detail.k === '2d') detail.t0 = now;
  else if (detail.k === 'ui') detail.api.play?.();
  else { detail.replayAt = now; detail.o.onReplay?.(); }
});
ptBtn.addEventListener('click', () => { if (!detail) return; ptLive = !ptLive; openDetail(detail.i, false); });
abBtn.addEventListener('click', () => { if (!detail || !detail.ab) return; detail.split = detail.split ? 0 : 0.5; placeSplit(); });
{
  let drag = false;
  const mv = (e) => { if (!drag || !detail) return; const r = dStage.getBoundingClientRect(); detail.split = clamp((e.clientX - r.left) / r.width, 0.02, 0.98); placeSplit(); };
  splitEl.querySelector('i').addEventListener('pointerdown', (e) => { drag = true; e.preventDefault(); e.stopPropagation(); });
  addEventListener('pointermove', mv); addEventListener('pointerup', () => { drag = false; });
}
dEl.querySelector('.back').addEventListener('click', () => closeDetail());
dEl.querySelector('.prev').addEventListener('click', () => step(-1));
dEl.querySelector('.next').addEventListener('click', () => step(1));
addEventListener('keydown', (e) => {
  if (!detail) return;
  if (e.target.closest && e.target.closest('input,textarea,[contenteditable]')) { if (e.key === 'Escape') e.target.blur(); return; }
  if (!document.getElementById('lb').hidden) return;
  if (e.key === 'Escape') closeDetail(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
});
addEventListener('popstate', (e) => { if (detail && !(e.state && e.state.d !== undefined)) closeDetail(true); else if (e.state && e.state.d !== undefined) openDetail(e.state.d, false); });
document.addEventListener('click', (e) => {
  if (detail) return;
  const card = e.target.closest('.card'); if (!card || e.target.closest('.cp,.refb')) return;
  openDetail(card._i);
});
let sx = null; dEl.querySelector('.dinfo').addEventListener('touchstart', (e) => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
dEl.querySelector('.dinfo').addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1); sx = null; });

// ---- reference lightbox ----
const lb = document.getElementById('lb');
function openRef(ri, thumb) {
  const r = REFS[ri]; if (!r) return;
  const img = lb.querySelector('img'); img.onerror = () => { img.onerror = null; img.src = thumb; };
  img.src = thumb; if (r.large) { const big = new Image(); big.referrerPolicy = 'no-referrer'; big.onload = () => { if (!lb.hidden) img.src = r.large; }; big.src = r.large; }
  img.alt = r.title;
  const fc = lb.querySelector('figcaption'); fc.innerHTML = '';
  const b = document.createElement('b'); b.textContent = `${r.term} ← ${r.title}`;
  const m = document.createElement('small'); m.textContent = [r.by, r.year, r.license].filter(Boolean).join(' · ');
  const p = document.createElement('p'); p.textContent = r.note;
  const a = document.createElement('a'); a.href = r.page; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '出處 ↗'; a.hidden = !r.page;
  fc.append(b, m, p, a); lb.hidden = false;
}
lb.addEventListener('click', (e) => { if (!e.target.closest('a')) lb.hidden = true; });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) { lb.hidden = true; e.stopImmediatePropagation(); } }, true);
document.addEventListener('click', (e) => { const b = e.target.closest('.refb'); if (!b) return; e.preventDefault(); e.stopPropagation(); openRef(+b.dataset.ref, b.querySelector('img').src); }, true);

document.documentElement.classList.add('gl');
const m = location.hash.match(/^#t(\d{3})$/);
if (m) { const el = document.getElementById('t' + m[1]); if (el) { el.scrollIntoView({ block: 'center' }); history.replaceState(null, '', location.pathname); openDetail(el._i); } }
requestAnimationFrame(loop);
window.__atlas = { built, cards, openDetail, closeDetail, step, REG, get detail() { return detail; }, byId: (id) => document.getElementById(id)?._i };
