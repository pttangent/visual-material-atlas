// ---------- 02 CMF 材質：同一產品（倒角立板 + 球），同一棚燈，只換材質 ----------
function graphicTex() {
  return memo('matGraphic', () => canvasTex(1024, 768, (g, w, h) => {
    g.fillStyle = '#efebe3'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e45a36'; g.beginPath(); g.arc(360, 390, 230, 0, TAU); g.fill();
    g.fillStyle = '#1c1d20'; for (const [x, ww] of [[600, 38], [668, 16], [712, 30], [770, 10]]) g.fillRect(x, 60, ww, 650);
    g.fillStyle = '#f2c230'; g.fillRect(0, 560, w, 46);
    g.fillStyle = '#2b7d86'; g.fillRect(820, 150, 140, 140);
  }));
}
function matSet(faces, chamfer = faces, sides = faces, sphereMat = faces) {
  const scene = new THREE.Scene();
  scene.environment = studioEnv(); scene.environmentIntensity = 1;
  const floor = cyc(0xd6d2cb, { w: 18, front: 10, wallZ: -2.6, R: 1.6, H: 10, rough: 0.9 }); scene.add(floor);
  const panel = mesh(memo('pnl', () => new THREE.PlaneGeometry(3.4, 2.55)), std(0xffffff, 0.85, 0, { map: graphicTex() }), { pos: [0.15, 1.45, -1.55], cast: false });
  const slab = mesh(memo('slab', () => slabGeo()), [faces, chamfer, sides], { pos: [-0.35, 1.05, 0], rot: [0, 0.42, 0] });
  const ball = mesh(memo('ball', () => new THREE.SphereGeometry(0.52, 128, 96)), sphereMat, { pos: [0.98, 0.52, 0.62] });
  addAll(scene, floor, panel, slab, ball, dir(0xffffff, 1.4, [-4, 6, 4], { target: [0, 0.8, 0], shadow: true, radius: 5, size: 4 }), new THREE.HemisphereLight(0xffffff, 0x8a8478, 0.35));
  const camera = cam(28, [1.5, 1.75, 6.3], [0.15, 0.98, 0]);
  return { scene, camera, slab, ball, target: V3(0.2, 0.95, 0) };
}
const brushedN = () => memo('brushedN', () => normalTex(512, 512, (u, v) => N1.fbm(u * 3, v * 480, 3) * 0.7 + N2(u * 40, v * 900) * 0.3, 3));
const brushedR = () => memo('brushedR', () => fieldTex(512, 512, (u, v) => 0.2 + 0.25 * N1.fbm(u * 2, v * 300, 3)));
const blastN = (k = 1) => memo('blastN', () => normalTex(512, 512, (u, v) => N2(u * 260, v * 260) * 0.6 + N1(u * 90, v * 90) * 0.4, 1.4));
const fluteN = () => memo('fluteN', () => { const t = fieldTex(256, 4, null, { rgb: (u) => { const nx = (u * 2 - 1) * 0.82, nz = Math.sqrt(1 - nx * nx); return [(nx * 0.5 + 0.5) * 255, 128, (nz * 0.5 + 0.5) * 255]; } }); return t; });
const pick = (t, rx, ry) => { const c = t.clone(); c.repeat.set(rx, ry); c.needsUpdate = true; return c; };

DEF.push(
  { p: [['基材', '鋁，金屬度 1'], ['氧化層', '鈷藍染色，粗糙度 0.32'], ['特徵', '有色的金屬反光']], m() {
    const m = phys({ color: 0x2c5aa6, metalness: 1, roughness: 0.32, clearcoat: 0.35, clearcoatRoughness: 0.25 }); return matSet(m); } },
  { p: [['基材', '不鏽鋼，金屬度 1'], ['各向異性', '0.85，沿水平研磨方向'], ['紋理', '細長研磨線法線貼圖']], m() {
    const n = brushedN(), r = brushedR();
    const mk = (rep) => phys({ color: 0xd8d9dc, metalness: 1, roughness: 0.3, anisotropy: 0.85, roughnessMap: pick(r, rep, rep), normalMap: pick(n, rep, rep), normalScale: new THREE.Vector2(0.35, 0.35) });
    return matSet(mk(0.7), mk(0.7), mk(0.7), mk(1)); } },
  { p: [['本體', '噴砂霧面鋁，粗糙度 0.5'], ['倒角', '鑽石切削鏡面，粗糙度 0.04'], ['看哪裡', '立板外緣一圈亮邊']], m() {
    const body = phys({ color: 0xc4c6ca, metalness: 1, roughness: 0.5, normalMap: pick(blastN(), 3, 3), normalScale: new THREE.Vector2(0.25, 0.25) });
    const edge = phys({ color: 0xfafafa, metalness: 1, roughness: 0.035 });
    return matSet(body, edge, body, body); } },
  { p: [['基材', '鋁，金屬度 1'], ['表面', '粗糙度 0.62 + 細顆粒法線'], ['看哪裡', '高光散成柔和光暈']], m() {
    const mk = (rep) => phys({ color: 0xbec1c5, metalness: 1, roughness: 0.62, normalMap: pick(blastN(), rep, rep), normalScale: new THREE.Vector2(0.45, 0.45) });
    return matSet(mk(3), mk(3), mk(3), mk(2)); } },
  { p: [['基材', '深色不鏽鋼'], ['薄膜', '干涉層 180–620 nm，IOR 2.0'], ['看哪裡', '視角改變時紫→金綠']], m() {
    const m = phys({ color: 0x5a5262, metalness: 1, roughness: 0.14, iridescence: 1, iridescenceIOR: 2.0, iridescenceThicknessRange: [180, 620] }); return matSet(m); } },
  { p: [['釉色', '青瓷綠，粗糙度 0.3'], ['釉層', '清漆層 1，粗糙度 0.04'], ['細節', '倒角處釉薄，透出較淺的胎色']], m() {
    const m = phys({ color: 0x8fb19c, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 });
    const edge = phys({ color: 0xd3dccd, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 });
    return matSet(m, edge, m, m); } },
  { p: [['材質', '透射 1，IOR 1.5，厚 0.34'], ['凸紋', '直向半圓柱法線，間距約 1 cm'], ['看哪裡', '後方圓形被切成錯位條帶']], m() {
    const f = fluteN();
    const mk = (rx) => phys({ color: 0xffffff, roughness: 0.04, transmission: 1, thickness: 0.34, ior: 1.5, normalMap: pick(f, rx, 1), normalScale: new THREE.Vector2(1, 1), attenuationColor: 0xe4f2ee, attenuationDistance: 3 });
    return matSet(mk(11), mk(11), mk(11), mk(26)); } },
  { p: [['材質', '透射 1，IOR 1.5'], ['表面粗糙度', '0.42，散射透射光'], ['看哪裡', '後方圖形只剩模糊色塊']], m() {
    const m = phys({ color: 0xffffff, roughness: 0.42, transmission: 1, thickness: 0.34, ior: 1.5 }); return matSet(m); } },
  { p: [['材質', '鏡面金屬，粗糙度 0.03'], ['流動', '法線隨時間起伏、球體表面緩慢蠕動'], ['看哪裡', '反射條帶持續扭動']], m() {
    const mk = (blob) => {
      const m = phys({ color: 0xe9eaee, metalness: 1, roughness: 0.03 });
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uT = TIME;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; varying vec3 vOP;')
          .replace('#include <begin_vertex>', `#include <begin_vertex>\nvOP = position;\n${blob ? 'transformed += normal * 0.045 * sin(position.y*7.0 + uT*1.6) * cos(position.x*6.0 - uT*1.1);' : ''}`);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT; varying vec3 vOP;')
          .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 w = vec3(sin(vOP.y*6.0 + uT*1.4 + sin(vOP.x*4.0)), cos(vOP.x*5.0 - uT*1.1 + vOP.z*3.0), sin(vOP.z*5.0 + vOP.y*3.0 + uT)); normal = normalize(normal + mat3(viewMatrix) * w * 0.2); }`);
      };
      m.customProgramCacheKey = () => 'liquid' + blob; return m;
    };
    const o = matSet(mk(false), mk(false), mk(false), mk(true)); o.animated = true; return o; } },
  { p: [['塗層', '暖灰軟膠，粗糙度 0.78'], ['絨感', 'sheen 1，邊緣柔亮'], ['紋理', '極細微粒法線 0.15']], m() {
    const m = phys({ color: 0x6d7176, roughness: 0.78, sheen: 1, sheenColor: 0xa9aeb4, sheenRoughness: 0.55, normalMap: pick(blastN(), 3, 3), normalScale: new THREE.Vector2(0.15, 0.15) });
    return matSet(m); } },
);

REG.cmf = DEF.splice(0);
