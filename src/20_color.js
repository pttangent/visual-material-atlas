// ---------- 色彩（dual）：左＝同一張平面構圖，右＝同一組建築靜物（v2 colorSet），兩邊同一組色票 ----------
const CL_ROLE = { back: '背板', ground: '地面', arch: '拱門', steps: '階梯', cyl: '圓柱', cube: '方塊', cone: '圓錐', ball: '球' };
const CL_V2 = (i) => { const c = { ...COLORS[i] }; delete c.note; return c; };
const CL_LOGIC = [
  { ...CL_V2(2), why: ['色相', '藍 220° 對 橙 25°，相差約 180°'] },
  { ground: 0x1f4bb0, back: 0x2554bd, arch: 0xff5b2e, steps: 0xffb12e, cyl: 0xff6a3a, cube: 0xffc04a, cone: 0xff5b2e, ball: 0xf5a031, why: ['色相', '主色藍 220°，配補色兩側的橙紅 12° 與黃橙 40°'] },
  { ground: 0xf0ebe0, back: 0xe7e1d4, arch: 0xd8392f, steps: 0x2b59cf, cyl: 0xf3c22c, cube: 0x2b59cf, cone: 0xd8392f, ball: 0xf3c22c, why: ['色相', '紅 5°、黃 45°、藍 222°，三色在色相環上約等距'] },
  { ...CL_V2(3), why: ['排列', '由左至右依色相環 220°→110° 漸移'] },
  { ...CL_V2(4), why: ['色相', '只有藍 215°，明度 15%–85%'] },
  { ...CL_V2(8), why: ['主體', '暖橘球 vs 冷藍環境，明度相近'] },
  { ground: 0xcfcfcf, back: 0xeeeeee, arch: 0x151515, steps: 0x5c5c5c, cyl: 0x9c9c9c, cube: 0x2b2b2b, cone: 0xbdbdbd, ball: 0x0e0e0e, why: ['彩度', '全部為 0，只靠明度 5%–93% 分層'] },
  { ground: 0x6c8d70, back: 0x7a9a7d, arch: 0xefe5cf, steps: 0xe6d9bf, cyl: 0xefe5cf, cube: 0xe6d9bf, cone: 0xefe5cf, ball: 0xd4522c, why: ['面積', '鼠尾草綠 ≈60%｜米白 ≈30%｜赤陶 ≈10%'] },
  { ground: 0x3a3641, back: 0x332f3a, arch: 0x7c2434, steps: 0x1e4c3b, cyl: 0x203762, cube: 0x4b2b5b, cone: 0x6e4b1d, ball: 0x7c2434, why: ['色調', '色相各異，明度 ≈25%、彩度 ≈45% 統一'] },
  { ...CL_V2(9), why: ['佔比', '白約 97%，紅只佔一顆球'] },
];
const CL_STYLE = [
  { ...CL_V2(0), why: ['看哪裡', '各色明度接近、彩度都被灰壓低'] },
  { ...CL_V2(1), why: ['看哪裡', '原色、黑白圖案與幾何同時出現'] },
  { ...CL_V2(5), why: ['彩度', '全部低於 10%，冷暖傾向仍可辨'] },
  { ...CL_V2(6), why: ['彩度', '主色接近滿彩、大面積並置'] },
  { ...CL_V2(7), why: ['材質', '霧黑粗糙度 0.7、金為拋光金屬'] },
  { ground: 0xfbe6ee, back: 0xd6f1e5, arch: 0xf6b3c6, steps: 0xfff0b3, cyl: 0xcab7f2, cube: 0xa6e2cd, cone: 0xffcfa6, ball: 0xb5d6f7, why: ['明度', '全部 ≥ 80%，彩度 25–40%'] },
  { ground: 0xc8ad86, back: 0xb7976d, arch: 0x9c4f2c, steps: 0x75573a, cyl: 0x6a6a38, cube: 0xd29f66, cone: 0x8a5630, ball: 0xbf7836, why: ['色相', '集中在 20°–60° 的褐、赭與橄欖'] },
  { ground: 0xd8c69c, back: 0x5c8783, arch: 0xb4534a, steps: 0xdfc485, cyl: 0x3e696c, cube: 0xd5b384, cone: 0xbe6750, ball: 0x2e5b60, film: true, why: ['分佈', '暗部偏青、亮部偏黃、紅色褪淡'] },
  { ground: 0x0d1130, back: 0x12183d, arch: 0xff2fa6, steps: 0x1a2150, cyl: 0x20e3ff, cube: 0x222a5a, cone: 0xff2fa6, ball: 0x7b3cff, neon: ['arch', 'cyl', 'cone', 'ball'], why: ['發光', '洋紅 #FF2FA6、青 #20E3FF 自發光＋Bloom'] },
  { ground: 0x002fa7, back: 0x002fa7, arch: 0xf3f2ee, steps: 0x002fa7, cyl: 0xf3f2ee, cube: 0x002fa7, cone: 0xf3f2ee, ball: 0x002fa7, why: ['色值', 'IKB 群青 #002FA7 ＋ 白，別無他色'] },
];
const cl_hex = (v) => '#' + C(v).getHexString();
function cl_scene(P) {
  const Q = { ...P, mat: {} };
  if (P.memphis) {
    Q.backMap = dotsTex('#ffd23f', '#151515', 'mem'); Q.mat.cyl = std(0xffffff, 0.7, 0, { map: pick(stripeTex('#151515', '#ffffff', 'mem'), 2, 1) });
    Q.mat.steps = std(0xffffff, 0.75, 0, { map: memo('zig', () => canvasTex(256, 256, (g, w) => { g.fillStyle = '#1fc8d1'; g.fillRect(0, 0, w, w); g.strokeStyle = '#151515'; g.lineWidth = 14; for (let y = 30; y < w; y += 64) { g.beginPath(); for (let x = -20; x <= w + 20; x += 32) g.lineTo(x, y + ((x / 32) % 2 ? 18 : -18)); g.stroke(); } }, { repeat: true })) });
  }
  if (P.gold) { const gd = std(0xe2b453, 0.24, 1, { envMapIntensity: 3.2 }); Q.mat.arch = gd; Q.mat.ball = gd; for (const k of ['steps', 'cyl', 'cube', 'cone']) Q.mat[k] = std(P[k], 0.7); Q.mat.back = std(P.back, 0.85); }
  if (P.neon) for (const k of P.neon) Q.mat[k] = std(0x111111, 0.4, 0, { emissive: C(P[k]), emissiveIntensity: 1.25 });
  const o = colorSet(Q);
  // portrait half-card framing: same still life, wider lens so the whole set fits a 2:3 frame
  o.camera.fov = 44; o.camera.position.set(0.7, 2.5, 7.4); o.camera.lookAt(0.1, 0.75, -0.3); o.camera.userData.fov0 = 44; o.camera.userData.baseAspect = 2 / 3; o.camera.updateProjectionMatrix();
  if (P.neon) { o.scene.environmentIntensity = 0.15; o.post = (comp, oo, w, h) => comp.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.55, 0.45, 0.72)); }
  if (P.film) o.scene.add(new THREE.HemisphereLight(0xfff0c8, 0x2f6a6a, 0.35));
  return o;
}
// flat poster: the same still life drawn as a graphic composition (600 × 900 logical)
function cl_flat(P) {
  const c = (k) => cl_hex(P[k]);
  return (g) => {
    const shade = (k, f) => { const x = C(P[k]).multiplyScalar(f); return '#' + x.getHexString(); };
    g.fillStyle = c('back'); g.fillRect(0, 0, 600, 900);
    if (P.memphis) { g.fillStyle = '#151515'; for (let y = 0; y < 640; y += 34) for (let x = (y / 34 % 2) * 17; x < 600; x += 34) { g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); } }
    g.fillStyle = c('ground'); g.fillRect(0, 600, 600, 300);
    const sh = (x, y, rx) => { g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.ellipse(x + rx * 0.25, y, rx, rx * 0.16, 0, 0, TAU); g.fill(); };
    const glow = (k) => { if (P.neon && P.neon.includes(k)) { g.shadowColor = c(k); g.shadowBlur = 38; } else { g.shadowBlur = 0; } };
    const gold = (k, x0, y0, x1, y1) => { if (!(P.gold && (k === 'arch' || k === 'ball'))) return c(k); const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#7a5a1c'); gr.addColorStop(0.45, '#f2d27a'); gr.addColorStop(0.6, '#c9952f'); gr.addColorStop(1, '#5e4312'); return gr; };
    // arch (outer half-width 105, straight 180, arc r 105; hole half 54)
    sh(300, 604, 120);
    glow('arch'); g.fillStyle = gold('arch', 195, 320, 405, 600);
    g.beginPath(); g.moveTo(195, 600); g.lineTo(195, 420); g.arc(300, 420, 105, Math.PI, 0); g.lineTo(405, 600); g.lineTo(354, 600); g.lineTo(354, 420); g.arc(300, 420, 54, 0, Math.PI, true); g.lineTo(246, 600); g.closePath(); g.fill(); g.shadowBlur = 0;
    // cylinder (right back)
    sh(470, 628, 52);
    glow('cyl'); g.fillStyle = c('cyl'); g.fillRect(425, 470, 90, 158); g.beginPath(); g.ellipse(470, 628, 45, 12, 0, 0, Math.PI); g.fill(); g.shadowBlur = 0;
    if (P.memphis) { g.fillStyle = '#151515'; for (let x = 425; x < 515; x += 18) g.fillRect(x, 470, 9, 166); }
    g.fillStyle = shade('cyl', 1.12); g.beginPath(); g.ellipse(470, 470, 45, 12, 0, 0, TAU); g.fill();
    // steps (left)
    sh(110, 652, 90);
    g.fillStyle = c('steps'); [[30, 160, 600], [30, 118, 556], [30, 76, 512]].forEach(([x, w, y]) => { g.fillRect(x, y, w, 46); });
    g.fillRect(30, 600, 160, 52);
    if (P.memphis) { g.strokeStyle = '#151515'; g.lineWidth = 5; for (let y = 522; y < 650; y += 26) { g.beginPath(); for (let x = 30, k = 0; x <= 190; x += 14, k++) g.lineTo(x, y + (k % 2 ? 6 : -6)); g.stroke(); } }
    g.fillStyle = 'rgba(255,255,255,.14)'; [[30, 160, 600], [30, 118, 556], [30, 76, 512]].forEach(([x, w, y]) => g.fillRect(x, y, w, 8));
    // cone (front right)
    sh(492, 772, 54);
    glow('cone'); g.fillStyle = c('cone'); g.beginPath(); g.moveTo(492, 612); g.lineTo(546, 772); g.lineTo(438, 772); g.closePath(); g.fill(); g.shadowBlur = 0;
    g.fillStyle = 'rgba(0,0,0,.1)'; g.beginPath(); g.moveTo(492, 612); g.lineTo(546, 772); g.lineTo(500, 772); g.closePath(); g.fill();
    // cube (front left)
    sh(150, 786, 62);
    g.fillStyle = c('cube'); g.fillRect(98, 700, 96, 86);
    g.fillStyle = shade('cube', 1.15); g.beginPath(); g.moveTo(98, 700); g.lineTo(122, 680); g.lineTo(218, 680); g.lineTo(194, 700); g.closePath(); g.fill();
    g.fillStyle = shade('cube', 0.78); g.beginPath(); g.moveTo(194, 700); g.lineTo(218, 680); g.lineTo(218, 766); g.lineTo(194, 786); g.closePath(); g.fill();
    // ball (front centre)
    sh(318, 790, 66);
    glow('ball'); g.fillStyle = gold('ball', 258, 676, 378, 796); g.beginPath(); g.arc(318, 736, 62, 0, TAU); g.fill(); g.shadowBlur = 0;
    const hl = g.createRadialGradient(296, 712, 4, 310, 728, 66); hl.addColorStop(0, 'rgba(255,255,255,.28)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.arc(318, 736, 62, 0, TAU); g.fill();
    if (P.film) { const v = g.createRadialGradient(300, 450, 200, 300, 450, 620); v.addColorStop(0, 'rgba(255,236,190,0)'); v.addColorStop(1, 'rgba(40,70,70,.28)'); g.fillStyle = v; g.fillRect(0, 0, 600, 900); }
    // swatch strip: the shared palette
    const keys = ['back', 'ground', 'arch', 'steps', 'cyl', 'cube', 'cone', 'ball'];
    g.fillStyle = 'rgba(250,248,244,.96)'; g.fillRect(0, 822, 600, 78);
    keys.forEach((k, i) => { const x = 14 + i * 72.5; g.fillStyle = c(k); g.fillRect(x, 834, 64, 32); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1; g.strokeRect(x + 0.5, 834.5, 63, 31);
      g.fillStyle = '#3a3936'; g.font = `600 11.5px ${FONT.mono}`; g.textAlign = 'left'; g.fillText(c(k).slice(1).toUpperCase(), x, 884); });
  };
}
const cl_def = (P) => ({ pal: P, p: [['控制', '同一張構圖＋同一組形體、同一盞主光'], P.why, ...['back', 'ground', 'arch', 'ball'].map((k) => [CL_ROLE[k], cl_hex(P[k])])], m: () => cl_scene(P), flat: cl_flat(P) });
REG.clogic = CL_LOGIC.map(cl_def);
REG.cstyle = CL_STYLE.map(cl_def);
