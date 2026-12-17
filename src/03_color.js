// ---------- 03 色彩：同一組建築靜物、同一道光、同一機位，只換配色 ----------
function archGeo() {
  return memo('archGeo', () => {
    const s = new THREE.Shape(); s.moveTo(-0.7, 0); s.lineTo(0.7, 0); s.lineTo(0.7, 1.2); s.absarc(0, 1.2, 0.7, 0, Math.PI, false); s.lineTo(-0.7, 0);
    const hole = new THREE.Path(); hole.moveTo(-0.36, 0); hole.lineTo(-0.36, 1.2); hole.absarc(0, 1.2, 0.36, Math.PI, 0, true); hole.lineTo(0.36, 0); hole.lineTo(-0.36, 0);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 48 });
    g.translate(0, 0, -0.17); return g;
  });
}
const dotsTex = (bg, fg, key, n = 14) => memo('dots' + key, () => canvasTex(512, 512, (g, w) => { g.fillStyle = bg; g.fillRect(0, 0, w, w); g.fillStyle = fg; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.beginPath(); g.arc((x + (y % 2) * 0.5) * w / n, (y + 0.5) * w / n, w / n * 0.16, 0, TAU); g.fill(); } }, { repeat: true }));
const stripeTex = (a, b, key, n = 10) => memo('stripe' + key, () => canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * w / n, 0, w / n, h); } }, { repeat: true }));
function colorSet(P) {
  const scene = new THREE.Scene(); scene.environment = studioEnv(); scene.environmentIntensity = 0.35;
  const M = (k, rough = 0.78) => P.mat?.[k] || std(P[k], rough);
  const ground = cyc(P.ground, { w: 20, front: 10, wallZ: -3.2, R: 1.6, H: 10, rough: 0.95 }); if (P.groundMap) ground.material.map = P.groundMap; scene.add(ground);
  const back = mesh(memo('cback', () => new THREE.PlaneGeometry(3.6, 3.4)), P.mat?.back || std(P.back, 0.9, 0, P.backMap ? { map: P.backMap } : {}), { pos: [0.1, 1.7, -2.4], cast: false });
  const arch = mesh(archGeo(), M('arch'), { pos: [-0.15, 0, -1.05] });
  const steps = new THREE.Group(); [[0.9, 0.3, 0.9, 0], [0.9, 0.3, 0.6, 0.15], [0.9, 0.3, 0.3, 0.3]].forEach(([w, h, d, z], k) => steps.add(mesh(memo('step' + k, () => new THREE.BoxGeometry(w, h, d)), M('steps'), { pos: [0, 0.15 + k * 0.3, -z] })));
  steps.position.set(-1.75, 0, -0.75); steps.rotation.y = 0.25;
  const cyl = mesh(memo('ccyl', () => new THREE.CylinderGeometry(0.34, 0.34, 1.15, 96)), M('cyl'), { pos: [1.05, 0.575, -0.55] });
  const cube = mesh(memo('ccube', () => new RoundedBoxGeometry(0.56, 0.56, 0.56, 3, 0.02)), M('cube'), { pos: [-0.95, 0.28, 0.65], rot: [0, 0.6, 0] });
  const cone = mesh(memo('ccone', () => new THREE.ConeGeometry(0.32, 0.85, 96)), M('cone'), { pos: [1.75, 0.425, 0.35] });
  const ball = mesh(memo('cball', () => new THREE.SphereGeometry(0.43, 96, 64)), M('ball', 0.6), { pos: [0.4, 0.43, 0.6] });
  addAll(scene, back, arch, steps, cyl, cube, cone, ball,
    dir(0xfff4e6, 2.2, [-4.5, 6, 4.5], { target: [0, 0.6, 0], shadow: true, radius: 6, size: 4.5 }), new THREE.HemisphereLight(0xffffff, 0x777777, 0.55));
  const camera = cam(30, [0.7, 2.1, 7.0], [0.1, 0.8, -0.3]);
  return { scene, camera, target: V3(0.1, 0.8, -0.3) };
}
const sw = (o) => Object.entries(o).filter(([k]) => /^(ground|back|arch|steps|cyl|cube|cone|ball)$/.test(k)).map(([k, v]) => [k, '#' + C(v).getHexString()]);
const COLORS = [
  { ground: 0xc9c0b5, back: 0xb3aca4, arch: 0xc9a9a1, steps: 0xa3ad97, cyl: 0x8f9fae, cube: 0xd6cbbb, cone: 0xa99299, ball: 0x9fae9b, note: ['看哪裡', '各色明度接近、彩度都被灰壓低'] },
  { ground: 0xf3f0e8, back: 0xffd23f, arch: 0xff5a5f, steps: 0x151515, cyl: 0xffffff, cube: 0x1fc8d1, cone: 0xff5a5f, ball: 0x1fc8d1, memphis: true, note: ['看哪裡', '原色、黑白圖案與幾何同時出現'] },
  { ground: 0x1f4fc2, back: 0x2456cc, arch: 0xff7a1a, steps: 0xf26b0f, cyl: 0xff8a33, cube: 0xff6a00, cone: 0xff9440, ball: 0xff7a1a, note: ['色相', '藍 220° 對 橙 25°，相差約 180°'] },
  { ground: 0xe7ebea, back: 0xdbe4e4, steps: 0x2f5fd0, cube: 0x2f86d6, arch: 0x22a7c9, ball: 0x1fb5a3, cyl: 0x2fb57a, cone: 0x5cb94f, note: ['排列', '由左至右依色相環 220°→110° 漸移'] },
  { ground: 0xd6e2f2, back: 0xb3c8e6, arch: 0x1d3f7a, steps: 0x2f5ea8, cyl: 0x5b86c6, cube: 0x0f2850, cone: 0x8aaee0, ball: 0x3e70bd, note: ['色相', '只有藍 215°，明度 15%–85%'] },
  { ground: 0xa9a6a0, back: 0x9b9b97, arch: 0x8e8a95, steps: 0x8d978d, cyl: 0x9d948a, cube: 0xb4b1ab, cone: 0x8b9097, ball: 0xa59b93, note: ['彩度', '全部低於 10%，冷暖傾向仍可辨'] },
  { ground: 0xffb21a, back: 0xff3d8b, arch: 0x9be22d, steps: 0xff7a00, cyl: 0xfff3e0, cube: 0xff3d8b, cone: 0x9be22d, ball: 0x7b3fe4, note: ['彩度', '主色接近滿彩、大面積並置'] },
  { ground: 0x161616, back: 0x101010, steps: 0x1b1b1b, cyl: 0x1d1d1d, cube: 0x191919, cone: 0x1c1c1c, arch: 0xd4a640, ball: 0xd8ab47, gold: true, note: ['材質', '霧黑粗糙度 0.7、金為拋光金屬'] },
  { ground: 0x5577a0, back: 0x48698f, arch: 0x6d8fb8, steps: 0x7b9cc4, cyl: 0x5f82ad, cube: 0x87a5c9, cone: 0x6a8cb5, ball: 0xff7a2e, note: ['主體', '暖橘球 vs 冷藍環境，明度相近'] },
  { ground: 0xf1f0ec, back: 0xf4f3ef, arch: 0xefeeea, steps: 0xeeede9, cyl: 0xf0efeb, cube: 0xecebe7, cone: 0xf2f1ed, ball: 0xd8262e, note: ['佔比', '白約 97%，紅只佔一顆球'] },
];
for (const P of COLORS) DEF.push({ p: [['控制', '同一組形體、同一盞主光'], P.note, ...sw(P).filter(([k]) => ['ground', 'back', 'arch', 'ball'].includes(k)).map(([k, v]) => [{ ground: '地面', back: '背板', arch: '拱門', ball: '球' }[k], v])], m() {
  const Q = { ...P, mat: {} };
  if (P.memphis) {
    Q.backMap = dotsTex('#ffd23f', '#151515', 'mem'); Q.mat.cyl = std(0xffffff, 0.7, 0, { map: pick(stripeTex('#151515', '#ffffff', 'mem'), 2, 1) });
    Q.mat.steps = std(0xffffff, 0.75, 0, { map: memo('zig', () => canvasTex(256, 256, (g, w) => { g.fillStyle = '#1fc8d1'; g.fillRect(0, 0, w, w); g.strokeStyle = '#151515'; g.lineWidth = 14; for (let y = 30; y < w; y += 64) { g.beginPath(); for (let x = -20; x <= w + 20; x += 32) g.lineTo(x, y + ((x / 32) % 2 ? 18 : -18)); g.stroke(); } }, { repeat: true })) });
  }
  if (P.gold) { const gd = std(0xe2b453, 0.24, 1, { envMapIntensity: 3.2 }); Q.mat.arch = gd; Q.mat.ball = gd; for (const k of ['steps', 'cyl', 'cube', 'cone']) Q.mat[k] = std(P[k], 0.7); Q.mat.back = std(P.back, 0.85); }
  return colorSet(Q); } });

DEF.splice(0); // v2 3D versions unused in v3 (flat / dual registries instead)
