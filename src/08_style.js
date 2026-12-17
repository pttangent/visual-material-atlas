// ---------- 08 立體風格：同一座傍晚室內泳池（與渲染技術類同一份幾何）、同一機位，只換視覺風格 ----------
const bloom = (s, r, th) => (comp, o, w, h) => comp.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), s, r, th));
function starTex() { return memo('star', () => canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 9 : 64; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.fill(); })); }
function toonGrad() { return memo('toonGrad', () => { const t = new THREE.DataTexture(new Uint8Array([60, 60, 60, 255, 160, 160, 160, 255, 255, 255, 255, 255]), 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; }); }
function neonTube(path, color, r = 0.025) { return new THREE.Mesh(new THREE.TubeGeometry(path, 200, r, 8, false), new THREE.MeshBasicMaterial({ color: C(color).multiplyScalar(2.2), toneMapped: false })); }
// Every card rebuilds the SAME hall from rd_boxes() (渲染技術類的那份 65 個方塊：窗牆、柱列、扶梯、長凳、浮板),
// same camera, same window/sun direction (rd_K.L) — only materials, light, sky and style language change.
const ps_ROLE = { deck: 'floor', cope: 'edge', tile: 'basin', wall: 'wall', frame: 'trim', wood: 'ceil', beam: 'trim', col: 'col', chrome: 'metal', steel: 'metal', bench: 'bench', towel: 'towel', board: 'board', lamp: 'lamp' };
// one box → (optionally rounded) geometry with world-metre uvs (patterns keep the same scale on every face)
function ps_geo(bx, r) {
  return memo(`ps_g${bx.a}|${bx.b}|${r}`, () => {
    const d = [0, 1, 2].map((k) => bx.b[k] - bx.a[k]), rr = Math.min(r, Math.min(...d) * 0.45);
    const g = rr > 0.001 ? new RoundedBoxGeometry(d[0], d[1], d[2], rr > 0.05 ? 4 : 2, rr) : new THREE.BoxGeometry(d[0], d[1], d[2]);
    g.translate((bx.a[0] + bx.b[0]) / 2, (bx.a[1] + bx.b[1]) / 2, (bx.a[2] + bx.b[2]) / 2);
    const P = g.attributes.position, Nn = g.attributes.normal, U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      const ax = Math.abs(Nn.getX(i)), ay = Math.abs(Nn.getY(i)), az = Math.abs(Nn.getZ(i)), k = ax >= ay && ax >= az ? 0 : ay >= az ? 1 : 2;
      const p = [P.getX(i), P.getY(i), P.getZ(i)], [ua, va] = rd_TAX[k]; U.setXY(i, p[ua], p[va]);
    }
    return g;
  });
}
function ps_sun(color, I, { radius = 3 } = {}) {
  const sun = new THREE.DirectionalLight(color, I), tgt = V3(0, 0, -0.5);
  sun.position.copy(tgt).addScaledVector(rd_K.L, -30); sun.target.position.copy(tgt);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = radius;
  const sc = sun.shadow.camera; sc.left = -12.5; sc.right = 12.5; sc.top = 12.5; sc.bottom = -12.5; sc.near = 14; sc.far = 48;
  return [sun, sun.target];
}
const ps_skyM = (stops, key, k = 1.25) => basic(C(0xffffff).multiplyScalar(k), { map: skyTex(stops, 'ps' + key), fog: false });
function ps_mirror(color) {
  const w = new Reflector(memo('ps_mirG', () => new THREE.PlaneGeometry(6, 14)), { color, textureWidth: 1024, textureHeight: 1024, clipBias: 0.003 });
  w.rotation.x = -Math.PI / 2; w.position.y = rd_K.wy; return w;
}
const ps_LOOK = V3(-2.0, 1.5, -3.2);
function ps_pool(S) {
  const scene = new THREE.Scene(); scene.environment = S.env || studioEnv(); scene.environmentIntensity = S.envI ?? 0.6;
  scene.background = S.bg === undefined ? C(0x000000) : typeof S.bg === 'number' ? C(S.bg) : S.bg;
  if (S.fog) scene.fog = S.fog;
  const M = S.mat, parts = {};
  for (const bx of rd_boxes()) {
    if (bx.m === 'sky') continue;
    const role = ps_ROLE[bx.m] || 'trim', mat = M[role] ?? M.def;
    const m = new THREE.Mesh(ps_geo(bx, role === 'lamp' ? 0 : S.round ?? 0), mat); m.castShadow = role !== 'lamp'; m.receiveShadow = true;
    if (S.outline && role !== 'lamp' && role !== 'ceil') withOutline(m, S.outline);
    scene.add(m); (parts[role] ||= []).push(m);
  }
  scene.add(new THREE.Mesh(memo('ps_skyG', () => new THREE.PlaneGeometry(48, 11.5).rotateY(Math.PI / 2).translate(-6.6, 7.25, 0)), S.sky || basic(0xbcd4ea)));
  const water = S.mirror !== undefined ? ps_mirror(S.mirror) : new THREE.Mesh(S.waterG || memo('ps_waterG', () => new THREE.PlaneGeometry(6, 14).rotateX(-Math.PI / 2).translate(0, rd_K.wy, 0)), S.water || rd_waterMat());
  water.receiveShadow = true; scene.add(water);
  addAll(scene, S.lights());
  S.extra?.(scene, parts);
  const camera = cam(55, [3.6, 3.3, 9.6], ps_LOOK.toArray(), 0.1, 80);
  const o = { scene, camera, target: ps_LOOK.clone() };
  if (S.mirror !== undefined) o.dispose = () => water.dispose?.();
  if (S.post) o.post = S.post; if (S.render) o.render = S.render(o);
  return o;
}
const ps_all = (m, o = {}) => ({ floor: m, edge: m, basin: m, wall: m, trim: m, ceil: m, col: m, metal: m, bench: m, towel: m, board: m, lamp: basic(0xffffff), ...o });
const ps_line = (a, b) => new THREE.LineCurve3(V3(...a), V3(...b));
function ps_stripeSun() {
  return memo('ps_sunTex', () => canvasTex(512, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#ffe66b'); gr.addColorStop(1, '#ff3e8a'); g.fillStyle = gr;
    g.beginPath(); g.arc(256, 256, 250, 0, TAU); g.fill(); g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 7; i++) { const y = 300 + i * 30, h = 4 + i * 3; g.fillRect(0, y, 512, h); }
  }));
}
function ps_squiggle() {
  return memo('ps_sq', () => canvasTex(256, 256, (g) => {
    g.fillStyle = '#35b8f0'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.lineCap = 'round';
    for (let r = 0; r < 4; r++) { g.beginPath(); for (let x = 0; x <= 256; x += 4) { const y = 32 + r * 64 + 9 * Math.sin(x / 256 * TAU * 2 + r); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  }, { repeat: true }));
}
function ps_zig() {
  return memo('ps_zig', () => canvasTex(256, 64, (g) => {
    g.fillStyle = '#1fc8d1'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#151515'; g.lineWidth = 6; g.beginPath();
    for (let x = 0; x <= 256; x += 16) g.lineTo(x, (x / 16) % 2 ? 14 : 50); g.stroke();
  }, { repeat: true }));
}
const ps_halftone = (c) => inject(new THREE.MeshToonMaterial({ color: c, gradientMap: toonGrad() }), { key: 'half',
  fragBody: 'float lum = dot(outgoingLight, vec3(.3,.59,.11)) / max(dot(diffuseColor.rgb, vec3(.3,.59,.11)), 0.02); vec2 cc = fract(gl_FragCoord.xy / 7.0) - 0.5; if (length(cc) < (0.85 - lum) * 0.75) outgoingLight *= 0.25;' });
function ps_pixelRender(o) {
  const q = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const qm = new THREE.ShaderMaterial({ uniforms: { tD: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tD; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tD, vUv);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n gl_FragColor.rgb = floor(gl_FragColor.rgb * 4.0 + 0.5) / 4.0; }', toneMapped: true });
  q.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), qm));
  const d0 = o.dispose; o.dispose = () => { o.rt?.dispose(); d0?.(); };
  return (w, h) => {
    const pw = Math.max(64, Math.round(w / 6)), ph = Math.round(pw * h / w);
    if (!o.rt || o.rt.width !== pw || o.rt.height !== ph) { o.rt?.dispose(); o.rt = new THREE.WebGLRenderTarget(pw, ph, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType }); }
    R.setRenderTarget(o.rt); R.render(o.scene, o.camera); R.setRenderTarget(null); qm.uniforms.tD.value = o.rt.texture; R.render(q, qc);
  };
}
const ps_pt = (c, I, pos, decay = 1.3) => { const l = new THREE.PointLight(c, I, 0, decay); l.position.set(...pos); return l; };

const PS = [
  // 1 賽博朋克
  [() => {
    const dark = std(0x17151f, 0.42, 0.35), wet = std(0x0a0910, 0.07, 0.55);
    return { bg: 0x05040a, fog: new THREE.FogExp2(0x140a26, 0.03), env: flatEnv(0x302040, 0x0a0a14, 0x000000, 'cy'), envI: 0.9, mirror: 0x5a6078,
      mat: { floor: wet, edge: dark, basin: std(0x0b1622, 0.2, 0.3), wall: std(0x1b1828, 0.65, 0.1), trim: std(0x0a0a10, 0.4, 0.7), ceil: std(0x07070b, 0.8), col: dark, metal: std(0x9aa8b8, 0.15, 1), bench: dark, towel: std(0xff2bd6, 0.8), board: std(0x00e5ff, 0.5), lamp: basic(C(0xff2bd6).multiplyScalar(3), { toneMapped: false }) },
      sky: ps_skyM([[0, '#05030c'], [0.55, '#2a0b48'], [0.82, '#ff2bd6'], [1, '#12021c']], 'cy', 1.1),
      lights: () => [ps_pt(0x00e5ff, 14, [-3.2, 2.2, 4]), ps_pt(0xff2bd6, 14, [3.6, 2.6, -2.5]), ps_pt(0x00e5ff, 10, [0, 2.0, -8.5]), ps_pt(0xff2bd6, 8, [-4.8, 3.0, -6]), new THREE.HemisphereLight(0x3a2a6a, 0x000000, 0.35)],
      post: bloom(0.85, 0.45, 0.5),
      extra: (sc) => {
        for (const x of [-3.06, 3.06]) sc.add(neonTube(ps_line([x, 0.07, 7.05], [x, 0.07, -7.05]), 0x00e5ff, 0.03));
        sc.add(neonTube(ps_line([-3.06, 0.07, -7.06], [3.06, 0.07, -7.06]), 0x00e5ff, 0.03));
        sc.add(neonTube(ps_line([-5.94, 3.45, 9.9], [-5.94, 3.45, -10.4]), 0xff2bd6, 0.035));
        for (const zc of [-8, -4, 0, 4, 8]) sc.add(neonTube(ps_line([4.62, 0.3, zc], [4.62, 6.4, zc]), 0xff2bd6, 0.03));
        const sign = textPlane('プール 24H', { h: 1.0, color: '#ff4fe0', weight: 800, emissive: true }); sign.material.color.setScalar(3); sign.position.set(0, 4.9, -10.45); sc.add(sign);
      } };
  }, [['色彩', '青 #00E5FF × 洋紅 #FF2BD6，其餘近黑'], ['表面', '濕地面粗糙度 0.07、池水即時平面反射'], ['光', '四盞霓虹點光＋沿池邊與柱身的霓虹燈管'], ['後處理', 'Bloom 0.85、紫色指數霧']]],
  // 2 蒸汽波
  [() => {
    const gridTex = memo('ps_vgrid', () => canvasTex(256, 256, (g, w) => { g.fillStyle = '#1a0630'; g.fillRect(0, 0, w, w); g.strokeStyle = '#ff4fd8'; g.lineWidth = 7; g.strokeRect(0, 0, w, w); }, { repeat: true }));
    const grid = std(0x220a3a, 0.45, 0, { map: pick(gridTex, 0.6, 0.6), emissive: 0xffffff, emissiveMap: pick(gridTex, 0.6, 0.6), emissiveIntensity: 0.85 });
    const marble = std(0xf6f0ea, 0.35);
    return { bg: 0x2b1055, env: flatEnv(0xff8fc8, 0x7a2a8c, 0x1a0630, 'vap'), envI: 1.0, mirror: 0x9fe8ff,
      mat: { floor: grid, edge: marble, basin: std(0x3fd6e8, 0.3), wall: std(0xf5a3cf, 0.8), trim: std(0xb79cf0, 0.6), ceil: std(0x3b1563, 0.8), col: marble, metal: std(0xffffff, 0.04, 1), bench: std(0x46e0f0, 0.4), towel: std(0xff6fa5, 0.8), board: std(0xffe66b, 0.5), lamp: basic(0xffffff) },
      sky: ps_skyM([[0, '#2b1055'], [0.45, '#7a2a8c'], [0.72, '#ff6fa5'], [1, '#ffb38a']], 'vap', 1.2),
      lights: () => [...ps_sun(0xffa6d6, 5.5, { radius: 3 }), new THREE.HemisphereLight(0xff9ad8, 0x2b1055, 1.1), ps_pt(0x46e0f0, 6, [4, 2.5, 4])],
      post: bloom(0.55, 0.6, 0.62),
      extra: (sc) => { const sun = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), basic(C(0xffffff).multiplyScalar(1.3), { map: ps_stripeSun(), transparent: true, fog: false })); sun.rotation.y = Math.PI / 2; sun.position.set(-6.5, 5.0, -3.2); sc.add(sun); } };
  }, [['天空', '高窗外粉紫夕陽漸層＋條紋太陽'], ['地面', '發光透視網格（自發光貼圖）'], ['材質', '石膏白柱與池岸、鉻扶梯；池水即時反射粉牆']]],
  // 3 Y2K
  [() => {
    const chrome = std(0xffffff, 0.06, 1), irid = phys({ color: 0xdde6ff, metalness: 1, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessRange: [200, 700] });
    return { bg: 0xd8efff, env: flatEnv(0xeaf6ff, 0x9fcfff, 0x5a7fb8, 'y2k'), envI: 0.85,
      water: phys({ color: 0x3fb8f0, roughness: 0.04, metalness: 0.35, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [250, 600], clearcoat: 1 }),
      mat: { floor: std(0xb8dcff, 0.14), edge: irid, basin: std(0x4fb6f5, 0.2), wall: std(0x8ec9fb, 0.3), trim: chrome, ceil: std(0xf4f8ff, 0.3), col: irid, metal: chrome, bench: irid, towel: std(0xc8b8ff, 0.5), board: std(0xff9ce0, 0.25), lamp: basic(0xffffff) },
      sky: ps_skyM([[0, '#4fb0ff'], [0.6, '#bfe4ff'], [1, '#f4f8ff']], 'y2k2', 1.2),
      lights: () => [...ps_sun(0xffffff, 3.4, { radius: 3 }), new THREE.HemisphereLight(0xffffff, 0x6fa8e8, 0.6)],
      post: bloom(0.35, 0.5, 0.86),
      extra: (sc) => { const r = rng(9); for (let i = 0; i < 34; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex(), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, color: C(0xffffff).multiplyScalar(1.6) })); s.position.set(-5 + r() * 10, 0.8 + r() * 5, -9 + r() * 17); s.scale.setScalar(0.35 + r() * 0.8); sc.add(s); } } };
  }, [['材質', '鉻（金屬 1、粗糙度 0.06）＋虹彩膜柱與池岸'], ['池水', '虹彩清漆水面'], ['色彩', '淡藍天空、銀白'], ['點綴', '34 顆四芒星閃光']]],
  // 4 極簡主義
  [() => {
    const w = std(0xf3f2ef, 0.85);
    return { bg: 0xf3f2ef, envI: 0.5, water: std(0xe3efee, 0.05, 0, { transparent: true, opacity: 0.6 }),
      mat: ps_all(w, { metal: std(0xf3f2ef, 0.3, 0.2), basin: std(0xf6f6f3, 0.6) }), sky: basic(C(0xffffff).multiplyScalar(1.6)),
      lights: () => [...ps_sun(0xfffaf2, 6, { radius: 7 }), new THREE.HemisphereLight(0xffffff, 0xd8d4cc, 1.35)] };
  }, [['色彩', '白上加白 #F3F2EF，池水只留一層淡綠'], ['光', '同一道高窗斜陽、柔邊陰影半徑 7'], ['裝飾', '無']]],
  // 5 孟菲斯
  [() => {
    return { bg: 0xfff6e0, envI: 0.2, outline: 0.06, round: 0.02, water: std(0xffffff, 0.85, 0, { map: pick(ps_squiggle(), 0.5, 0.5) }),
      mat: { floor: std(0xff9ec4, 0.9), edge: std(0xffffff, 0.8, 0, { map: pick(ps_zig(), 1.2, 3.3) }), basin: std(0x1fc8d1, 0.8), wall: std(0xffffff, 0.9, 0, { map: pick(dotsTex('#ffd23f', '#151515', 'mem2', 18), 0.3, 0.3) }),
        trim: std(0x151515, 0.8), ceil: std(0x7b3fe4, 0.9), col: std(0xffffff, 0.8, 0, { map: pick(stripeTex('#151515', '#ffffff', 'mem'), 1.6, 1) }), metal: std(0xff5a5f, 0.7), bench: std(0xffd23f, 0.8), towel: std(0x7b3fe4, 0.8), board: std(0xff5a5f, 0.8), lamp: basic(0xffffff) },
      sky: basic(0x7fd6ff),
      lights: () => [...ps_sun(0xffffff, 3.6, { radius: 1 }), new THREE.HemisphereLight(0xffffff, 0xbbbbbb, 1.6)] };
  }, [['圖案', '波點牆、鋸齒池岸、黑白條紋柱、波浪水面'], ['色彩', '平塗亮色'], ['輪廓', '黑色描邊 0.06 m']]],
  // 6 新擬態
  [() => {
    const c = 0xdfe4ec;
    return { bg: c, envI: 0.25, round: 0.12, water: std(c, 0.45), mat: ps_all(std(c, 0.9)), sky: basic(C(0xeef2f8).multiplyScalar(1.15)),
      lights: () => [...ps_sun(0xffffff, 3.0, { radius: 12 }), dir(0xc8d2e6, 0.7, [8, 3, 12]), new THREE.HemisphereLight(0xffffff, 0xaab4c4, 1.45)] };
  }, [['色彩', '池子、牆、柱與背景同為 #DFE4EC'], ['造形', '所有方塊倒圓角 0.12 m'], ['看哪裡', '只靠亮影與暗影浮出']]],
  // 7 玻璃擬態
  [() => {
    const glass = phys({ color: 0xffffff, roughness: 0.32, transmission: 1, thickness: 0.5, ior: 1.45 });
    return { bg: 0x101330, env: flatEnv(0x8a8fd0, 0x3a3f70, 0x101225, 'glass'), envI: 1.0, mirror: 0x8890c0,
      mat: { floor: std(0x171b3c, 0.45, 0.2), edge: glass, basin: std(0x1b1f4a, 0.3), wall: std(0x1c2040, 0.85), trim: std(0x2a2f5a, 0.5), ceil: std(0x0d0f22, 0.9), col: glass, metal: std(0xdfe6ff, 0.1, 1), bench: glass, towel: glass, board: glass, lamp: basic(0xffffff) },
      sky: ps_skyM([[0, '#3fa8ff'], [0.5, '#ff4f8b'], [1, '#ffb13d']], 'gl', 1.2),
      lights: () => [dir(0xffffff, 1.1, [-6, 9, 6], { target: [0, 0, -2], shadow: true, radius: 6, size: 12 }), new THREE.HemisphereLight(0xb8c0ff, 0x202040, 0.6), ps_pt(0xff4f8b, 7, [5.6, 2.4, -4]), ps_pt(0x3fa8ff, 7, [5.6, 3.0, 0.2]), ps_pt(0xffb13d, 6, [5.6, 1.8, 4])],
      post: bloom(0.5, 0.5, 0.72),
      extra: (sc, P) => {
        for (const [x, y, z, r, c] of [[5.6, 2.4, -4, 0.75, 0xff4f8b], [5.6, 3.0, 0.2, 0.65, 0x3fa8ff], [5.6, 1.8, 4, 0.6, 0xffb13d], [0.4, 3.6, -4.5, 0.9, 0x7cf2c8], [-1.4, 2.6, 1.5, 0.45, 0xff4f8b]])
          sc.add(mesh(memo('ps_orb' + r, () => new THREE.SphereGeometry(r, 48, 32)), basic(C(c).multiplyScalar(1.5)), { pos: [x, y, z], cast: false }));
        for (const m of [...(P.col || []), ...(P.edge || []), ...(P.bench || [])]) m.add(new THREE.LineSegments(memo('ps_e' + m.geometry.uuid, () => new THREE.EdgesGeometry(m.geometry, 30)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })));
      } };
  }, [['材質', '柱、池岸、長凳為磨砂玻璃（透射 1、粗糙度 0.32）'], ['背後', '高彩發光色球＋彩色天光'], ['邊緣', '白色細邊線'], ['池水', '即時平面反射']]],
  // 8 黏土擬態
  [() => {
    const clay = (c) => phys({ color: c, roughness: 1, sheen: 0.6, sheenColor: 0xffffff, sheenRoughness: 0.8 });
    const waterG = memo('ps_clayW', () => { const g = new THREE.PlaneGeometry(6, 14, 48, 112).rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, rd_K.wy + 0.05 * Math.sin(p.getX(i) * 2.2 + p.getZ(i) * 0.9) * Math.cos(p.getZ(i) * 1.7)); g.computeVertexNormals(); return g; });
    return { bg: 0xf6e3e8, envI: 0.35, round: 0.16, waterG, water: clay(0x8fcfff),
      mat: { floor: clay(0xf9dde4), edge: clay(0xfff1b8), basin: clay(0x9fd8ff), wall: clay(0xffe3d1), trim: clay(0xd7c6ff), ceil: clay(0xf6e3e8), col: clay(0xb8e6c9), metal: clay(0xffb8c8), bench: clay(0xffcf8a), towel: clay(0xd7c6ff), board: clay(0xffd36b), lamp: basic(0xffffff) },
      sky: basic(C(0xcfe8ff).multiplyScalar(1.1)),
      lights: () => [...ps_sun(0xffffff, 3.4, { radius: 12 }), new THREE.HemisphereLight(0xffffff, 0xd9b8c4, 1.35)] };
  }, [['材質', '粗糙度 1＋柔絨 sheen，池水也是一塊起伏的黏土'], ['造形', '倒圓角 0.16 m'], ['色彩', '粉彩'], ['陰影', '同一道窗光，陰影半徑 12']]],
  // 9 像素藝術
  [() => {
    const f = (c) => std(c, 0.9);
    return { bg: 0x5fb3e8, envI: 0.3, water: std(0x3c9be8, 0.35),
      mat: { floor: f(0xd8c49a), edge: f(0xf2e8d0), basin: f(0x2f86cf), wall: f(0xe8d5b0), trim: f(0x6b4a3a), ceil: f(0x8a5ad6), col: f(0xf2e8d0), metal: f(0xe6e6e6), bench: f(0x8a5a3a), towel: f(0xe0614a), board: f(0xf2c230), lamp: basic(0xffffff) },
      sky: basic(0x7cc4f0), lights: () => [...ps_sun(0xfff2d0, 5.5, { radius: 1 }), new THREE.HemisphereLight(0xffffff, 0x8a7a6a, 1.1)], render: ps_pixelRender };
  }, [['解析度', '1/6 渲染再最近鄰放大'], ['調色', '每通道 5 階'], ['看哪裡', '鋸齒邊、窗光色塊與色階']]],
  // 10 波普藝術
  [() => {
    const t = ps_halftone;
    return { bg: 0xffd400, envI: 0, outline: 0.07, round: 0.02, water: t(0x2f7cf0),
      mat: { floor: t(0xffffff), edge: t(0xffffff), basin: t(0x1a5fd6), wall: t(0xffe14d), trim: t(0x1a1a1a), ceil: t(0xe8202a), col: t(0xe8202a), metal: t(0xffffff), bench: t(0x1a5fd6), towel: t(0xe8202a), board: t(0xffe14d), lamp: basic(0xffffff) },
      sky: basic(0x4fc3ff), lights: () => [...ps_sun(0xffffff, 4.2, { radius: 1 }), new THREE.AmbientLight(0xffffff, 0.75)] };
  }, [['著色', '三階卡通著色'], ['陰影', '網點（半調）'], ['輪廓', '粗黑描邊 0.07 m'], ['色彩', '紅黃藍三原色']]],
];
for (const [f, p] of PS) DEF.push({ p: [['控制', '同一座室內泳池（渲染技術類同一份 65 個方塊）、同一機位、同一個高窗日光方向'], ...p], m: () => ps_pool(f()) });

REG.style3d = DEF.splice(0);
