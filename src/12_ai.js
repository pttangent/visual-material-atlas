// ---------- 12 AI：同一隻藍背白頰橙喙鳥、同一根樹枝、同一機位，只換生成控制 ----------
function vcol(g, fn) { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const k = fn(p.getX(i), p.getY(i), p.getZ(i)); c.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; }
const BLUE = C('#1f6fc4'), BELLY = C('#f3c08a'), DEEP = C('#14508f');
function bird({ wing = null, knit = false } = {}) {
  const g = new THREE.Group(); const tex = knit ? memo('knit', () => canvasTex(256, 256, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 5; for (let y = 0; y < w; y += 32) for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x + 2, y + 4); c.quadraticCurveTo(x + 10, y + 26, x + 16, y + 30); c.quadraticCurveTo(x + 22, y + 26, x + 30, y + 4); c.stroke(); } }, { repeat: true })) : null;
  const kn = knit ? memo('knitN', () => normalTex(256, 256, (u, v) => { const x = (u * 8) % 1, y = (v * 8) % 1; return Math.abs(Math.sin((x < 0.5 ? x - y * 0.5 : (1 - x) - y * 0.5) * Math.PI * 2)) * (0.6 + 0.4 * Math.sin(y * Math.PI)); }, 4)) : null;
  const M = (o = {}) => std(0xffffff, knit ? 0.85 : 0.5, 0, { vertexColors: true, ...(knit ? { map: pick(tex, 3, 3), normalMap: pick(kn, 3, 3), normalScale: new THREE.Vector2(1.2, 1.2) } : {}), ...o });
  const body = mesh(memo('bbody', () => vcol(new THREE.SphereGeometry(1, 64, 48).scale(0.5, 0.34, 0.33), (x, y) => BELLY.clone().lerp(BLUE, sstep(y, -0.12, 0.08)))), M(), { pos: [0, 0.38, 0], rot: [0, 0, 0.55] });
  const head = mesh(memo('bhead', () => vcol(new THREE.SphereGeometry(0.24, 48, 36), (x, y) => C('#f6f1ea').lerp(BLUE, sstep(y, -0.1, 0.0)))), M(), { pos: [0.3, 0.74, 0] });
  const cheekM = std(0xf7f4ee, 0.5, 0, knit ? { map: pick(tex, 2, 2), normalMap: pick(kn, 2, 2) } : {});
  g.add(body, head);
  for (const s of [-1, 1]) {
    g.add(mesh(memo('bcheek', () => new THREE.SphereGeometry(1, 24, 16).scale(0.11, 0.07, 0.05)), cheekM, { pos: [0.33, 0.68, s * 0.19] }));
    g.add(mesh(memo('beye', () => new THREE.SphereGeometry(0.036, 16, 12)), std(0x0a0a0a, 0.15), { pos: [0.43, 0.78, s * 0.185] }));
    g.add(mesh(memo('bwing', () => new THREE.SphereGeometry(1, 32, 20).scale(0.4, 0.2, 0.06)), wing || std(DEEP, knit ? 0.85 : 0.45, 0, knit ? { map: pick(tex, 3, 3), normalMap: pick(kn, 3, 3) } : {}), { pos: [-0.08, 0.42, s * 0.31], rot: [s * 0.12, 0, 0.62] }));
    g.add(mesh(memo('bfoot', () => new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8)), std(0xf07a1f, 0.5), { pos: [0.05, 0.08, s * 0.07] }));
  }
  g.add(mesh(memo('bbeak', () => new THREE.ConeGeometry(0.055, 0.4, 20).rotateZ(-Math.PI / 2)), std(0xf07a1f, 0.4), { pos: [0.64, 0.72, 0] }));
  g.add(mesh(memo('btail', () => new THREE.BoxGeometry(0.4, 0.05, 0.16)), std(DEEP, 0.5), { pos: [-0.48, 0.12, 0], rot: [0, 0, 0.95] }));
  g.userData.wingPos = V3(-0.08, 0.42, 0.31);
  return g;
}
function branch() {
  return memo('branch', () => { const G = new THREE.Group(), bark = std(0x5a4130, 0.9), leaf = std(0x4f7a3a, 0.7);
    G.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-3.2, -0.35, 0.3), V3(-0.8, -0.04, 0), V3(0.6, 0.0, -0.1), V3(2.0, 0.25, -0.3), V3(3.4, 0.6, -0.6)]), 120, 0.075, 12), bark));
    G.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(1.2, 0.08, -0.2), V3(1.45, 0.4, -0.3), V3(1.7, 0.75, -0.45)]), 40, 0.03, 8), bark));
    G.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-1.9, -0.18, 0.15), V3(-2.3, 0.3, 0.1), V3(-2.4, 0.7, 0.0)]), 40, 0.03, 8), bark));
    for (const [x, y, z, r] of [[1.75, 0.82, -0.45, 0.4], [1.55, 0.6, -0.3, -0.6], [-2.4, 0.78, 0, 0.3], [-2.25, 0.5, 0.1, -0.8], [2.9, 0.62, -0.5, 0.2]]) G.add(mesh(memo('leaf', () => new THREE.SphereGeometry(1, 16, 10).scale(0.18, 0.07, 0.04)), leaf, { pos: [x, y, z], rot: [0.3, 0.2, r] }));
    return share(G); });
}
const SKIES = { day: [[0, '#7fb6e6'], [0.7, '#d6e6ee'], [1, '#eef0ea']], dusk: [[0, '#28305e'], [0.55, '#c06a6a'], [0.8, '#f29a52'], [1, '#ffd08a']], forest: [[0, '#3f6b4a'], [1, '#a9c79a']], snow: [[0, '#cfd9e4'], [1, '#ffffff']], sunset: [[0, '#f28c5b'], [1, '#ffd9a0']], studio: [[0, '#d9d6d0'], [1, '#bdb8b0']] };
function birdScene({ sky = 'day', dusk = false, ry = 0, ...bo } = {}) {
  const scene = new THREE.Scene(); scene.background = skyTex(SKIES[sky], 'ai' + sky); scene.environment = flatEnv(0xcfe0f0, 0x9aa8a0, 0x4a5040, 'ai'); scene.environmentIntensity = dusk ? 0.25 : 0.55;
  scene.fog = new THREE.Fog(dusk ? 0x9a6a70 : 0xd5e1e8, 8, 40);
  scene.add(branch().clone()); const b = bird(bo); b.position.set(0.05, 0.03, -0.02); b.rotation.y = ry; scene.add(b);
  const mm = std(dusk ? 0x5a4a66 : 0x7d98a8, 1, 0, { flatShading: true }); for (const [x, z, r, h, s] of [[-6, -22, 9, 7, 1], [5, -26, 11, 9, 2], [14, -20, 7, 5, 3]]) scene.add(mesh(mountain(s, r, h), mm, { pos: [x, -3.5, z], cast: false }));
  addAll(scene, dusk ? dir(0xff9a52, 2.2, [4, 1.2, 3], { target: [0, 0.4, 0], shadow: true, radius: 3, size: 2 }) : dir(0xfff4e2, 2.6, [-2.5, 4, 3], { target: [0, 0.4, 0], shadow: true, radius: 3, size: 2 }),
    new THREE.HemisphereLight(dusk ? 0x8a7ab8 : 0xdbe8f5, dusk ? 0x3a2a30 : 0x5a5040, dusk ? 0.5 : 0.8));
  scene.userData.bird = b; return scene;
}
const aiCam = (fov = 28) => cam(fov, [0.25, 0.6, 4.3], [0.15, 0.45, 0]);
function quad(frag, uniforms = {}) { const s = new THREE.Scene(), c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const m = new THREE.ShaderMaterial({ uniforms: { tD: { value: null }, uT: TIME, ...uniforms }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: frag }); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); return { s, c, m }; }
function rtOf(o, w, h) { if (!o.rt || o.rt.width !== w || o.rt.height !== h) { o.rt?.dispose(); o.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }); o.dispose = () => o.rt?.dispose(); } return o.rt; }
const TONE = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
function aiSplit(scenes, labels, { fov, overlay } = {}) {
  const camera = aiCam(fov); const n = scenes.length;
  const h = hud((g, w, hh) => { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = Math.max(2, w / 300); for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(w * i / n, 0); g.lineTo(w * i / n, hh); g.stroke(); } labels.forEach((t, i) => t && tag(g, t, w * i / n + w * 0.02, hh * 0.04, { size: n > 2 ? 0.026 : 0.03 })); overlay?.(g, w, hh); });
  const o = { scene: scenes[0], camera, target: V3(0.15, 0.45, 0) };
  o.render = (w, hh) => { const pw = Math.floor(w / n); scenes.forEach((s, i) => renderRect(s, camera, i * pw, 0, i === n - 1 ? w - i * pw : pw, hh, hh)); fitCamera(camera, w / hh); h(w, hh); };
  o.dispose = () => scenes.slice(1).forEach((s) => disposeInst({ scene: s }));
  return o;
}
function aiPost(frag, labels, { scene = birdScene(), uniforms, overlay, animated } = {}) {
  const camera = aiCam(), q = quad(frag, uniforms); const h = hud((g, w, hh) => { labels.forEach(([t, x, al]) => tag(g, t, w * x, hh * 0.04, { align: al })); overlay?.(g, w, hh); });
  const o = { scene, camera, target: V3(0.15, 0.45, 0), animated, still: 4.6 };
  o.render = (w, hh) => { const rt = rtOf(o, w, hh); R.setRenderTarget(rt); R.render(scene, camera); R.setRenderTarget(null); q.m.uniforms.tD.value = rt.texture; R.render(q.s, q.c); h(w, hh); };
  return o;
}
DEF.push(
  { p: [['輸入', '文字提示詞'], ['過程', '30 步去噪，雜訊逐步收斂成畫面'], ['看哪裡', '先出大色塊、後出細節']], m() {
    return aiPost(`uniform sampler2D tD; uniform float uT; varying vec2 vUv; float hs(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){ float p = clamp(mod(uT, 5.0) / 3.6, 0.0, 1.0); p = p * p * (3.0 - 2.0 * p); float lod = (1.0 - p) * 6.0; vec2 cell = floor(vUv * 900.0 * exp2(-lod)) ; vec4 img = texture2D(tD, (cell + 0.5) / (900.0 * exp2(-lod)));
        vec3 nz = vec3(hs(vUv * 731.0 + floor(uT * 12.0)), hs(vUv * 517.0 + 3.1 + floor(uT * 12.0)), hs(vUv * 389.0 + 7.7 + floor(uT * 12.0)));
        gl_FragColor = vec4(mix(nz * 1.2, img.rgb, smoothstep(0.0, 1.0, p * 1.15 - 0.05)), 1.0);${TONE} }`,
      [['文生圖 · 去噪中', 0.02, 'left']], { animated: true, overlay: (g, w, hh) => { g.fillStyle = 'rgba(0,0,0,.6)'; roundRect(g, w * 0.03, hh * 0.8, w * 0.94, hh * 0.14, w * 0.012); g.fill(); g.fillStyle = '#fff'; g.font = `500 ${Math.round(w * 0.024)}px ${FONT.mono}`; g.fillText('prompt: 一隻藍背白頰、橙色長喙的翠鳥，停在樹枝上，晨光', w * 0.05, hh * 0.885); } }); } },
  { p: [['輸入', '白天原圖 + 提示「黃昏」'], ['重繪強度', '0.55'], ['看哪裡', '鳥與構圖不變，天色改變']], m() {
    return aiSplit([birdScene(), birdScene({ sky: 'dusk', dusk: true })], ['輸入：原圖', '輸出：「黃昏」 strength 0.55'], { overlay: (g, w, hh) => { g.fillStyle = '#fff'; g.font = `800 ${Math.round(w * 0.05)}px ${FONT.sans}`; g.textAlign = 'center'; g.fillText('→', w / 2, hh * 0.55); g.textAlign = 'left'; } }); } },
  { p: [['遮罩', '只框住翅膀'], ['提示', '「暖橘色翅膀」'], ['看哪裡', '遮罩外像素完全不動']], m() {
    const a = birdScene(), b = birdScene({ wing: std(0xe8742c, 0.45) }); const mask = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20).scale(0.52, 0.32, 0.12), new THREE.MeshBasicMaterial({ color: 0xff2d55, transparent: true, opacity: 0.45, depthTest: false }));
    const bd = a.userData.bird; mask.position.copy(bd.userData.wingPos).applyMatrix4(bd.matrixWorld.compose(bd.position, bd.quaternion, bd.scale)); mask.rotation.z = 0.62; mask.renderOrder = 5; a.add(mask);
    return aiSplit([a, b], ['原圖 + 遮罩（翅膀）', '局部重繪：「暖橘色翅膀」']); } },
  { p: [['原圖', '中央 4:3 框'], ['外延', '左右各補出 60%'], ['看哪裡', '樹枝、山景與天空自然延續']], m() {
    const s = birdScene(); const o = aiSplit([s], [''], { fov: 46, overlay: (g, w, hh) => { const fw = w * 0.42, fh = hh * 0.5, x = (w - fw) / 2 + w * 0.02, y = (hh - fh) / 2 - hh * 0.03; g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(0, 0, w, y); g.fillRect(0, y + fh, w, hh - y - fh); g.fillRect(0, y, x, fh); g.fillRect(x + fw, y, w - x - fw, fh);
      g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, w / 250); g.setLineDash([w / 60, w / 90]); g.strokeRect(x, y, fw, fh); g.setLineDash([]); tag(g, '原圖', x + w * 0.01, y + hh * 0.015, {}); tag(g, '外延補出', w * 0.02, hh * 0.04, { bg: 'rgba(40,90,200,.8)' }); tag(g, '外延補出', w * 0.98, hh * 0.04, { bg: 'rgba(40,90,200,.8)', align: 'right' }); } });
    o.camera.position.set(0.25, 0.6, 4.6); return o; } },
  { p: [['參考風格', '銅版畫排線'], ['保留', '構圖、主體、明暗'], ['看哪裡', '亮處留白、暗處交叉排線']], m() {
    return aiPost(`uniform sampler2D tD; varying vec2 vUv; void main(){ vec4 c = texture2D(tD, vUv); gl_FragColor = c;${TONE}
      if (vUv.x > 0.34) { float l = dot(gl_FragColor.rgb, vec3(.3,.59,.11)); vec2 f = gl_FragCoord.xy; float ink = 0.0; float w = 3.0;
        if (l < 0.85) ink = max(ink, step(fract((f.x + f.y) / 6.0), 0.35));
        if (l < 0.6) ink = max(ink, step(fract((f.x - f.y) / 6.0), 0.35));
        if (l < 0.38) ink = max(ink, step(fract(f.y / 4.0), 0.4));
        if (l < 0.18) ink = 1.0;
        gl_FragColor.rgb = mix(vec3(0.95,0.92,0.84), vec3(0.12,0.13,0.2), ink); }
      if (abs(vUv.x - 0.34) < 0.0015) gl_FragColor.rgb = vec3(1.0); }`, [['原圖', 0.02, 'left'], ['風格遷移：銅版畫', 0.36, 'left']]); } },
  { p: [['鎖定', '藍背、白頰、橙長喙、體型比例'], ['變化', '背景 × 朝向'], ['看哪裡', '三格裡是同一隻鳥']], m() {
    return aiSplit([birdScene({ sky: 'forest', ry: 0.5 }), birdScene({ sky: 'snow', ry: -0.6 }), birdScene({ sky: 'sunset', ry: 0.15 })], ['#1 森林', '#2 雪地', '#3 夕陽']); } },
  { p: [['條件', '深度圖（近白遠黑）'], ['權重', '1.0'], ['看哪裡', '姿勢與輪廓逐像素對齊']], m() {
    const a = birdScene(); a.background = C(0x000000); a.fog = null; a.overrideMaterial = new THREE.ShaderMaterial({ vertexShader: 'varying float vD; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }', fragmentShader: 'varying float vD; void main(){ float d = 1.0 - smoothstep(3.0, 6.5, vD); gl_FragColor = vec4(vec3(pow(d, 1.4)), 1.0); }' });
    return aiSplit([a, birdScene()], ['條件：深度圖', '輸出：依同一輪廓生成']); } },
  { p: [['基礎模型', '不變'], ['LoRA', '「毛線編織」權重 0.8'], ['看哪裡', '只多了指定的編織紋理']], m() {
    return aiSplit([birdScene(), birdScene({ knit: true })], ['基礎模型', '+ LoRA：毛線編織 ×0.8']); } },
  { p: [['正向提示', '不變'], ['負面提示', '文字、浮水印、簽名'], ['看哪裡', '左側雜字與水印在右側消失']], m() {
    return aiSplit([birdScene(), birdScene()], ['無負面提示', '負面：文字, 浮水印'], { overlay: (g, w, hh) => { g.save(); g.beginPath(); g.rect(0, 0, w / 2, hh); g.clip(); g.translate(w * 0.25, hh * 0.5); g.rotate(-0.4); g.font = `900 ${Math.round(w * 0.06)}px ${FONT.sans}`; g.fillStyle = 'rgba(255,255,255,.45)'; g.textAlign = 'center'; g.fillText('SAMPLE ©', 0, 0); g.restore();
      g.save(); g.font = `600 ${Math.round(w * 0.018)}px ${FONT.mono}`; g.fillStyle = 'rgba(40,30,20,.7)'; g.fillText('Kngfshr zx8 ⁂ lorem', w * 0.03, hh * 0.92); g.fillText('ABSTRCT_v2', w * 0.33, hh * 0.25); g.fillText('~sgnd~', w * 0.39, hh * 0.86); g.restore(); } }); } },
  { p: [['模型', '同一版本'], ['提示 + 參數', '完全相同'], ['種子', '42 → 兩次結果逐像素一致']], m() {
    return aiSplit([birdScene({ sky: 'studio' }), birdScene({ sky: 'studio' })], ['第 1 次 · seed 42', '第 2 次 · seed 42'], { overlay: (g, w, hh) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, hh / 2, w * 0.035, 0, TAU); g.fill(); g.fillStyle = '#1b1b1b'; g.font = `900 ${Math.round(w * 0.045)}px ${FONT.sans}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('=', w / 2, hh / 2 + 2); } }); } },
);

REG.ai = DEF.splice(0);
