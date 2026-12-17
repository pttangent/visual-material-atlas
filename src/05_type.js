// ---------- 05 字體：同一段文字、同一塊展板、同一盞燈，只換字體處理 ----------
const TXT = { kick: 'VOL.05 — 041 / 050', title: '光，塑造形體', en: 'Light Shapes Form', body: ['好的設計不只被看見，也被理解。', '光落在表面上，形體才開始說話；', '陰影則替它留下了重量。'], data: 'No.041  1:1.618  ISO-216  2026' };
function put(g, s, x, y, sp = 0, mode = 'fill') {
  const f = (ch, cx) => { if (mode !== 'stroke') g.fillText(ch, cx, y); if (mode !== 'fill') g.strokeText(ch, cx, y); };
  if (!sp) { f(s, x); return g.measureText(s).width; }
  let cx = x; for (const ch of s) { f(ch, cx); cx += g.measureText(ch).width + sp; } return cx - x - sp;
}
function typeFace(o) {
  return (g, w, h) => {
    const ff = (k) => FONT[o.ff?.[k] || o.f || 'sans'], fw = (k, d) => o.fw?.[k] ?? d, sp = (k) => o.sp?.[k] || 0;
    const ink = '#1b1b1b', acc = '#b5452c', X = 120;
    g.fillStyle = o.bg || '#f3efe6'; g.fillRect(0, 0, w, h);
    const paint = o.gradient ? (() => { const gr = g.createLinearGradient(0, 0, w, h * 0.6); gr.addColorStop(0, '#e2412b'); gr.addColorStop(0.5, '#f0a22e'); gr.addColorStop(1, '#2d7fc0'); return gr; })() : null;
    if (o.grid) { g.font = `400 46px ${FONT.mono}`; const cw = g.measureText('M').width; g.strokeStyle = 'rgba(40,90,160,.16)'; g.lineWidth = 2; for (let x = X; x < w - 80; x += cw) { g.beginPath(); g.moveTo(x, 90); g.lineTo(x, h - 60); g.stroke(); } }
    if (o.vertical) {
      g.fillStyle = paint || ink; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `${fw('title', 700)} 128px ${ff('title')}`; [...TXT.title].forEach((ch, i) => g.fillText(ch, w - 170, 170 + i * 140));
      g.save(); g.translate(w - 300, 120); g.rotate(Math.PI / 2); g.textAlign = 'left'; g.font = `300 56px ${ff('en')}`; g.fillText(TXT.en, 0, 0); g.restore();
      g.font = `400 48px ${ff('body')}`; TXT.body.forEach((ln, c) => [...ln].forEach((ch, i) => { const pc = '，。；'.includes(ch); g.fillText(ch, w - 430 - c * 92 + (pc ? 18 : 0), 150 + i * 54 - (pc ? 16 : 0)); }));
      g.save(); g.translate(150, 120); g.rotate(Math.PI / 2); g.textAlign = 'left'; g.fillStyle = acc; g.font = `500 28px ${FONT.mono}`; g.fillText(TXT.kick + '   ' + TXT.data, 0, 0); g.restore();
      return;
    }
    g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    g.fillStyle = acc; g.font = `${fw('kick', 600)} 30px ${ff('kick')}`; put(g, TXT.kick, X, 150, sp('kick'));
    g.fillStyle = paint || ink; g.strokeStyle = ink; g.lineWidth = 3.5; g.lineJoin = 'round';
    g.font = `${fw('title', 700)} ${o.ts || 150}px ${ff('title')}`; put(g, TXT.title, X - 6, 330, sp('title'), o.outline ? 'stroke' : 'fill');
    g.font = `${o.enStyle || ''} ${fw('en', 400)} 66px ${ff('en')}`; put(g, TXT.en, X, 435, sp('en'), o.outline ? 'stroke' : 'fill');
    g.fillStyle = ink; g.fillRect(X, 488, 300, 4);
    g.fillStyle = paint || ink; const bs = 50, lh = bs * (o.lh || 1.55); g.font = `${fw('body', 400)} ${bs}px ${ff('body')}`;
    let ix = 0;
    if (o.dropcap) { const ch = TXT.body[0][0]; g.save(); g.fillStyle = acc; g.font = `700 ${Math.round(bs + lh * 2)}px ${FONT.serif}`; g.fillText(ch, X - 4, 580 + lh * 2); ix = g.measureText(ch).width + 18; g.restore(); }
    TXT.body.forEach((ln, i) => put(g, o.dropcap && i === 0 ? ln.slice(1) : ln, X + ix, 580 + i * lh, sp('body')));
    g.fillStyle = o.gradient ? paint : '#55524c'; g.font = `${fw('data', 400)} 30px ${ff('data')}`; put(g, TXT.data, X, h - 90, sp('data'));
  };
}
function typeSet(o) {
  const scene = new THREE.Scene(); scene.environment = studioEnv(); scene.environmentIntensity = 0.25;
  const wall = mesh(memo('twall', () => new THREE.PlaneGeometry(14, 7)), std(0xcfc9be, 0.92), { pos: [0, 2.5, -1.25], cast: false });
  const floor = mesh(memo('tfloor', () => new THREE.PlaneGeometry(14, 8).rotateX(-Math.PI / 2)), std(0x6d5a48, 0.6), { pos: [0, -0.9, 2.5], cast: false });
  const tex = canvasTex(1536, 1024, typeFace(o));
  const faceM = std(0xffffff, 0.8, 0, { map: tex, side: THREE.DoubleSide });
  if (o.outline) { faceM.alphaMap = canvasTex(1536, 1024, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#000'; g.textBaseline = 'alphabetic'; g.font = `700 150px ${FONT.sans}`; put(g, TXT.title, 114, 330); g.font = `400 66px ${FONT.sans}`; put(g, TXT.en, 120, 435); }, { srgb: false }); faceM.alphaTest = 0.5; }
  const face = mesh(memo('tface', () => new THREE.PlaneGeometry(2.4, 1.6)), faceM, { pos: [0, 1.5, -0.6] });
  const back = mesh(memo('tback', () => new THREE.BoxGeometry(2.4, 1.6, 0.04)), std(0xe8e3da, 0.8), { pos: [0, 1.5, -0.625] });
  back.visible = !o.outline;
  const rod = std(0x9a9a9a, 0.3, 1);
  for (const x of [-1.05, 1.05]) for (const y of [0.85, 2.15]) scene.add(mesh(memo('trod', () => new THREE.CylinderGeometry(0.018, 0.018, 0.62, 12).rotateX(Math.PI / 2)), rod, { pos: [x, y, -0.94] }));
  const key = spot(0xfff2e0, 46, [-0.6, 5.6, 1.3], [0.05, 1.2, -0.9], { angle: 0.55, pen: 0.6, radius: 2, decay: 1.3 }); key.shadow.mapSize.set(2048, 2048);
  addAll(scene, wall, floor, face, back,
    key, new THREE.HemisphereLight(0xffffff, 0x6b5f52, o.outline ? 0.25 : 0.55));
  const camera = cam(30, [0.3, 1.35, 3.75], [0.04, 1.3, -0.6]);
  return { scene, camera, target: V3(0, 1.45, -0.6) };
}
const TYPES = [
  [{ f: 'serif', fw: { title: 700, en: 400 }, enStyle: 'italic' }, [['字族', 'Noto Serif TC / Georgia'], ['特徵', '筆端襯線、橫細豎粗']]],
  [{ f: 'sans', fw: { title: 700, en: 300 } }, [['字族', 'Noto Sans TC / Helvetica'], ['特徵', '無襯線、筆畫粗細接近']]],
  [{ f: 'mono', grid: true, fw: { title: 700 }, ts: 140 }, [['字族', '等寬字體'], ['輔助線', '藍色細線標出等寬字格']]],
  [{ f: 'sans', fw: { kick: 900, title: 900, en: 900, body: 200, data: 200 }, ts: 165 }, [['標題', '字重 900（Black）'], ['內文', '字重 200（ExtraLight）']]],
  [{ f: 'sans', sp: { kick: 14, title: 46, en: 24, body: 16, data: 10 }, fw: { title: 500, en: 300, body: 300 }, ts: 130 }, [['字距', '標題 +0.3 em、內文 +0.35 em'], ['其他', '字體、字級不變']]],
  [{ f: 'sans', lh: 2.4, fw: { title: 700, en: 300, body: 300 } }, [['行距', '2.4 倍（對照：1.55 倍）'], ['其他', '字體、字級不變']]],
  [{ f: 'sans', dropcap: true, fw: { title: 700, en: 300 } }, [['首字', '下沉 3 行、襯線、強調色'], ['正文', '縮排讓位給首字']]],
  [{ f: 'sans', outline: true, fw: { title: 700 } }, [['做法', '展板挖空字心（alpha 裁切）'], ['光', '前方聚光穿過字形投在牆上']]],
  [{ f: 'sans', gradient: true, fw: { title: 900, en: 700 } }, [['填色', '紅 → 橙 → 藍 線性漸變'], ['方向', '跨字共用同一條漸變軸']]],
  [{ f: 'sans', vertical: true }, [['方向', '直排、由右而左成欄'], ['標點', '逗號句號置於字格右上']]],
];
for (const [o, p] of TYPES) DEF.push({ p: [['控制', '同一段文字、同一塊展板'], ...p], m: () => typeSet(o) });

DEF.splice(0); // v2 3D versions unused in v3 (flat / dual registries instead)
