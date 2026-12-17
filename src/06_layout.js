// ---------- 06 排版：同一份內容、同一本攤開的雜誌、同一盞窗光，只換版式 ----------
const MAG = { h: '材質的溫度', en: 'THE WARMTH OF MATERIAL', deck: '從鋁到陶土，六位設計師談觸感如何決定第一印象。', no: '06', cap: '圖｜青瓷花器與鋁製托盤，攝於工作室北窗下。',
  body: '材質是產品與人的第一個接觸點。鋁的冷、陶的溫、木的紋理，在手指碰到之前就已透過光影傳達。設計師用倒角、噴砂與釉色控制反光，讓同一個形體說出不同的語氣。'.repeat(3) };
function wrap(g, text, x, y, w, lh, max = 99) { let line = '', n = 0; for (const ch of text) { if (g.measureText(line + ch).width > w) { g.fillText(line, x, y + n * lh); line = ch; if (++n >= max) return n; } else line += ch; } g.fillText(line, x, y + n * lh); return n + 1; }
function photo(g, x, y, w, h, { tone = 0, r = 0 } = {}) {
  g.save(); g.beginPath(); r ? roundRect(g, x, y, w, h, r) : g.rect(x, y, w, h); g.clip();
  const s = Math.max(w / 1000, h / 700), ox = x + (w - 1000 * s) / 2, oy = y + (h - 700 * s) / 2; g.translate(ox, oy); g.scale(s, s);
  let gr = g.createLinearGradient(0, 0, 0, 700); gr.addColorStop(0, tone ? '#2f3b45' : '#d8c3a5'); gr.addColorStop(0.62, tone ? '#4d5a63' : '#c4a888'); gr.addColorStop(0.63, tone ? '#6b5a4a' : '#8c6d52'); gr.addColorStop(1, tone ? '#3b3128' : '#5e4835'); g.fillStyle = gr; g.fillRect(0, 0, 1000, 700);
  gr = g.createLinearGradient(0, 0, 1000, 0); gr.addColorStop(0, 'rgba(255,245,225,.45)'); gr.addColorStop(0.5, 'rgba(255,245,225,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1000, 440);
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(560, 600, 260, 34, 0, 0, TAU); g.fill();
  gr = g.createLinearGradient(330, 0, 610, 0); gr.addColorStop(0, '#c9d9cf'); gr.addColorStop(0.35, '#9fbfae'); gr.addColorStop(1, '#4f6e60'); g.fillStyle = gr;
  g.beginPath(); g.moveTo(420, 140); g.bezierCurveTo(400, 260, 300, 330, 330, 470); g.bezierCurveTo(350, 580, 600, 590, 620, 470); g.bezierCurveTo(640, 330, 540, 260, 520, 140); g.closePath(); g.fill();
  g.fillStyle = '#3e5a4d'; g.fillRect(418, 128, 104, 18);
  gr = g.createLinearGradient(600, 520, 860, 600); gr.addColorStop(0, '#e9e9ec'); gr.addColorStop(0.5, '#9a9ca2'); gr.addColorStop(1, '#d5d6da'); g.fillStyle = gr; g.beginPath(); g.ellipse(740, 575, 150, 26, 0, 0, TAU); g.fill();
  gr = g.createRadialGradient(700, 500, 10, 720, 520, 70); gr.addColorStop(0, '#ffcf8a'); gr.addColorStop(1, '#c0692c'); g.fillStyle = gr; g.beginPath(); g.arc(720, 525, 52, 0, TAU); g.fill();
  g.restore();
}
function txt(g, s, x, y, size, { w = 700, f = 'sans', c = '#151515', sp = 0, al = 'left' } = {}) { g.font = `${w} ${size}px ${FONT[f]}`; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'alphabetic'; put(g, s, x, y, sp); g.textAlign = 'left'; }
function bodyCols(g, x, y, cols, cw, gap, lines, size = 17, c = '#2a2a2a', f = 'sans', from = 0) { g.font = `400 ${size}px ${FONT[f]}`; g.fillStyle = c; for (let i = 0; i < cols; i++) wrap(g, MAG.body.slice(from + i * 40), x + i * (cw + gap), y, cw, size * 1.6, lines); }
const PAGE = 1024, PH = 1392;
const LAYOUTS = [
  [(g) => { const red = '#e3262b'; g.strokeStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(80 + i * (1888 / 12), 70); g.lineTo(80 + i * (1888 / 12), PH - 70); g.stroke(); }
    txt(g, MAG.no, 80, 300, 220, { w: 900, c: red }); txt(g, MAG.h, 80, 520, 120, { w: 800 }); txt(g, MAG.en, 84, 580, 30, { w: 500, sp: 2 });
    g.fillStyle = '#151515'; g.fillRect(80, 640, 860, 4); g.font = `500 30px ${FONT.sans}`; wrap(g, MAG.deck, 80, 710, 600, 46);
    bodyCols(g, 80, 900, 3, 272, 22, 14); photo(g, 1101, 70, 865, 760); txt(g, MAG.cap, 1101, 870, 20, { w: 400, c: '#555' }); bodyCols(g, 1101, 940, 3, 272, 22, 11); txt(g, '24', 80, PH - 60, 20, { w: 700, c: red }); txt(g, '25', 1940, PH - 60, 20, { w: 700, c: red }); },
    [['網格', '12 欄、字距不變的左齊右不齊'], ['強調', '只有紅色 #E3262B']]],
  [(g) => { g.fillStyle = '#f1e9d8'; g.fillRect(0, 0, 2048, PH); g.fillStyle = '#d92b2b'; g.beginPath(); g.arc(560, 520, 400, 0, TAU); g.fill();
    g.fillStyle = '#1f4fa8'; g.fillRect(0, 900, 760, 492); g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(1024, PH); g.lineTo(2048, PH); g.lineTo(2048, 700); g.closePath(); g.fill();
    g.save(); g.beginPath(); g.arc(560, 520, 330, 0, TAU); g.clip(); photo(g, 230, 190, 660, 660); g.restore();
    g.fillStyle = '#151515'; g.fillRect(1100, 120, 18, 820); txt(g, MAG.h, 1160, 260, 120, { w: 900 }); txt(g, MAG.en, 1164, 320, 30, { w: 700, sp: 6 });
    g.font = `500 30px ${FONT.sans}`; g.fillStyle = '#151515'; wrap(g, MAG.deck, 1160, 400, 700, 46); bodyCols(g, 1160, 560, 2, 360, 30, 8); txt(g, MAG.no, 820, 1300, 120, { w: 900, c: '#f1e9d8' }); },
    [['元素', '圓、三角、方塊'], ['色彩', '紅黃藍三原色 + 黑']]],
  [(g) => { photo(g, 1560, 820, 380, 300); txt(g, MAG.h, 1560, 1190, 40, { w: 600 }); g.font = `400 17px ${FONT.sans}`; g.fillStyle = '#555'; wrap(g, MAG.deck, 1560, 1230, 380, 28); txt(g, '24', 80, PH - 60, 16, { w: 400, c: '#999' }); txt(g, '25', 1950, PH - 60, 16, { w: 400, c: '#999' }); },
    [['內容佔比', '約 8%，其餘留白'], ['位置', '收到右頁右下角']]],
  [(g) => { photo(g, 0, 0, 1024 * 0.78, PH, { tone: 1 }); txt(g, MAG.no, 1100, 210, 90, { w: 300, c: '#b5452c' }); txt(g, MAG.h, 1100, 330, 76, { w: 800 }); txt(g, MAG.en, 1102, 375, 20, { w: 500, sp: 3 });
    photo(g, 1700, 470, 260, 200); g.font = `500 24px ${FONT.sans}`; g.fillStyle = '#222'; wrap(g, MAG.deck, 1100, 470, 520, 38); bodyCols(g, 1100, 760, 2, 300, 30, 18); },
    [['左頁', '一個大圖塊（重）'], ['右頁', '標題、小圖、兩欄文字（輕而多）']]],
  [(g) => { photo(g, -40, -40, 2128, PH + 80); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 2048, 380); txt(g, MAG.h, 90, 240, 150, { w: 900, c: '#fff' }); txt(g, MAG.en, 96, 310, 34, { w: 500, c: '#fff', sp: 6 });
    g.fillStyle = 'rgba(250,247,240,.92)'; g.fillRect(1520, 980, 440, 300); g.font = `400 18px ${FONT.sans}`; g.fillStyle = '#222'; wrap(g, MAG.deck + MAG.body, 1550, 1030, 380, 30, 8); },
    [['圖片', '越過裁切線 40 px'], ['邊界', '四周不留白邊']]],
  [(g) => { g.fillStyle = '#ecebe7'; g.fillRect(0, 0, 2048, PH); const card = (x, y, w, h, fill = '#fff') => { g.fillStyle = 'rgba(0,0,0,.08)'; roundRect(g, x + 4, y + 6, w, h, 28); g.fill(); g.fillStyle = fill; roundRect(g, x, y, w, h, 28); g.fill(); };
    const U = 150, G = 24, X0 = 80, Y0 = 80; const at = (c, r, cw, rh, f) => { const x = X0 + c * (U + G) + (c >= 5 ? 60 : 0), y = Y0 + r * (U + G); card(x, y, cw * U + (cw - 1) * G + (c < 5 && c + cw > 5 ? 60 : 0), rh * U + (rh - 1) * G, f); return [x, y]; };
    let [x, y] = at(0, 0, 3, 4); photo(g, x, y, 3 * U + 2 * G, 4 * U + 3 * G, { r: 28 }); [x, y] = at(3, 0, 2, 2, '#1d3a2f'); txt(g, MAG.no, x + 30, y + 150, 120, { w: 900, c: '#e9d9b8' });
    [x, y] = at(3, 2, 2, 2); txt(g, MAG.h, x + 28, y + 90, 50, { w: 800 }); g.font = `400 19px ${FONT.sans}`; g.fillStyle = '#444'; wrap(g, MAG.deck, x + 28, y + 140, 260, 30);
    [x, y] = at(5, 0, 6, 3); bodyCols(g, x + 36, y + 60, 3, 290, 30, 12); [x, y] = at(5, 3, 2, 4, '#e45a36'); txt(g, '6 位', x + 30, y + 150, 90, { w: 900, c: '#fff' }); txt(g, '受訪設計師', x + 32, y + 200, 26, { w: 600, c: '#fff' });
    [x, y] = at(7, 3, 4, 4); photo(g, x, y, 4 * U + 3 * G, 4 * U + 3 * G, { r: 28, tone: 1 }); [x, y] = at(0, 4, 5, 3); bodyCols(g, x + 36, y + 60, 2, 330, 30, 11, 18, '#333', 'sans', 60); },
    [['單元', '150 px 方格 × 整數倍'], ['間距', '卡片間距一律 24 px']]],
  [(g) => { txt(g, MAG.h, 80, 230, 170, { w: 900, f: 'serif' }); txt(g, MAG.en, 1180, 220, 44, { w: 400, f: 'serif', sp: 8 }); g.fillStyle = '#151515'; g.fillRect(80, 290, 1888, 3);
    g.font = `italic 400 30px ${FONT.serif}`; g.fillStyle = '#333'; wrap(g, MAG.deck, 1180, 270, 760, 40);
    for (let i = 0; i < 6; i++) { const x = 80 + i * 320 + (i >= 3 ? 60 : 0); g.font = `400 18px ${FONT.serif}`; g.fillStyle = '#222'; if (i === 0) { g.font = `700 92px ${FONT.serif}`; g.fillStyle = '#b5452c'; g.fillText(MAG.body[0], x, 430); g.font = `400 18px ${FONT.serif}`; g.fillStyle = '#222'; }
      if (i === 4) { photo(g, x, 340, 280, 420); g.font = `400 18px ${FONT.serif}`; g.fillStyle = '#222'; wrap(g, MAG.body.slice(i * 30), x, 800, 280, 30, 18); }
      else if (i === 1) { wrap(g, MAG.body.slice(30), x, 360, 280, 30, 10); g.font = `italic 700 34px ${FONT.serif}`; g.fillStyle = '#b5452c'; wrap(g, '「觸感在被摸到之前就已被看見。」', x, 720, 280, 46); g.font = `400 18px ${FONT.serif}`; g.fillStyle = '#222'; wrap(g, MAG.body.slice(60), x, 900, 280, 30, 14); }
      else wrap(g, MAG.body.slice(i * 30 + (i ? 0 : 1)), x + (i ? 0 : 74), 360, 280 - (i ? 0 : 74), 30, 32); } },
    [['標題', '橫跨左右兩頁'], ['正文', '6 欄、首字下沉與引言']]],
  [(g) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 2048, PH); const sh = (fn) => { g.save(); g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 30; g.shadowOffsetX = 14; g.shadowOffsetY = 18; fn(); g.restore(); };
    g.fillStyle = '#e8b04a'; sh(() => g.fillRect(260, 160, 760, 620)); sh(() => photo(g, 520, 380, 900, 640)); g.fillStyle = '#1d3a2f'; sh(() => g.fillRect(1300, 240, 560, 380)); txt(g, MAG.h, 1340, 360, 84, { w: 900, c: '#f4f1ea' }); txt(g, MAG.en, 1344, 410, 22, { w: 600, c: '#e8b04a', sp: 4 });
    g.fillStyle = '#fff'; sh(() => g.fillRect(1160, 860, 700, 420)); bodyCols(g, 1200, 920, 2, 300, 30, 11); g.font = `500 28px ${FONT.sans}`; g.fillStyle = '#151515'; wrap(g, MAG.deck, 120, 1000, 380, 42); txt(g, MAG.no, 120, 1240, 160, { w: 900, c: '#e45a36' }); },
    [['做法', '圖塊與文字塊錯位疊放'], ['邊緣', '投影保留前後遮擋']]],
  [(g) => { g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, 2048, PH); g.lineWidth = 10; g.strokeStyle = '#111'; const bx = (x, y, w, h, f) => { if (f) { g.fillStyle = f; g.fillRect(x, y, w, h); } g.strokeRect(x, y, w, h); };
    bx(70, 70, 884, 300, '#f2c230'); txt(g, MAG.h, 110, 260, 130, { w: 900 }); bx(70, 400, 884, 560); photo(g, 75, 405, 874, 550); bx(70, 990, 420, 330, '#e45a36'); txt(g, MAG.no, 100, 1250, 220, { w: 900, f: 'mono' });
    bx(520, 990, 434, 330, '#fff'); g.font = `700 22px ${FONT.mono}`; g.fillStyle = '#111'; wrap(g, MAG.deck, 545, 1040, 385, 34);
    bx(1094, 70, 884, 140, '#111'); txt(g, MAG.en, 1124, 160, 44, { w: 800, c: '#f6f3ea', f: 'mono' }); bx(1094, 240, 884, 1080, '#fff'); bodyCols(g, 1130, 300, 3, 255, 30, 30, 18, '#111', 'mono'); },
    [['邊框', '10 px 純黑'], ['字體', '等寬 + 平塗色塊']]],
  [(g) => { g.fillStyle = '#c9b48f'; g.fillRect(0, 0, 2048, PH); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${90 + (i % 7) * 10},${70 + (i % 5) * 8},40,.08)`; g.fillRect((i * 733) % 2048, (i * 377) % PH, 3, 3); } txt(g, '24', 80, PH - 60, 22, { w: 700, c: '#5a4630' }); },
    [['紙片', '9 塊獨立 3D 剪報、角落翹起'], ['固定', '紙膠帶斜貼']]],
];
function pageGeo() {
  return memo('pageGeo', () => { const g = new THREE.PlaneGeometry(2.0, 1.36, 80, 1); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i)); p.setY(i, 0.012 + 0.05 * (1 - Math.exp(-x * 9)) - 0.018 * Math.max(0, x - 0.6) * Math.max(0, x - 0.6) * 4); }
    g.computeVertexNormals(); return g; });
}
function clip(draw, w, h, seed, lift = 0.04) {
  const r = rng(seed), [c, g] = canvas2d(Math.round(w * 600), Math.round(h * 600)); const W = c.width, H2 = c.height;
  g.beginPath(); const n = 26; const pts = []; for (let i = 0; i < n; i++) pts.push([i / n * W, 4 + r() * 10]); for (let i = 0; i < n; i++) pts.push([W - 4 - r() * 10, i / n * H2]); for (let i = 0; i < n; i++) pts.push([W - i / n * W, H2 - 4 - r() * 10]); for (let i = 0; i < n; i++) pts.push([4 + r() * 10, H2 - i / n * H2]);
  pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.save(); g.clip(); draw(g, W, H2); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(w, h, 12, 12); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + 0.5, v = p.getZ(i) / h + 0.5; p.setY(i, lift * Math.pow(Math.max(0, u + v - 1.3), 2) * 4 + 0.002); }
  geo.computeVertexNormals();
  return mesh(geo, std(0xffffff, 0.85, 0, { map: t, alphaTest: 0.5, side: THREE.DoubleSide }));
}
function layoutSet(draw, collage) {
  const scene = new THREE.Scene(); scene.environment = studioEnv(); scene.environmentIntensity = 0.3;
  const table = mesh(memo('ltable', () => new THREE.PlaneGeometry(9, 7).rotateX(-Math.PI / 2)), std(0x7a6a58, 0.75, 0, { map: memo('wood', () => canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#8a735c'; g.fillRect(0, 0, w, w); for (let y = 0; y < w; y++) { const v = N1.fbm(1, y / 60, 4); g.fillStyle = `rgba(${60 + v * 60},${40 + v * 40},25,${0.25 + 0.3 * v})`; g.fillRect(0, y, w, 1); } })) }), { cast: false });
  const tex = canvasTex(2048, PH, (g, w, h) => { g.fillStyle = '#f7f5ef'; g.fillRect(0, 0, w, h); draw(g, w, h); const gr = g.createLinearGradient(w / 2 - 60, 0, w / 2 + 60, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(w / 2 - 60, 0, 120, h); });
  const pages = mesh(pageGeo(), std(0xffffff, 0.78, 0, { map: tex }), { pos: [0, 0.02, 0] });
  const cover = mesh(memo('lcover', () => new THREE.BoxGeometry(2.06, 0.02, 1.4)), std(0x22303a, 0.6), { pos: [0, 0.01, 0] });
  const blockM = std(0xefece4, 0.9); const block = mesh(memo('lblock', () => new THREE.BoxGeometry(0.98, 0.03, 1.34)), blockM);
  for (const s of [-1, 1]) { const b = block.clone(); b.position.set(s * 0.5, 0.03, 0); scene.add(b); }
  addAll(scene, table, cover, pages, dir(0xfff5e6, 2.4, [-4, 5, 1.5], { target: [0, 0, 0], shadow: true, radius: 4, size: 2.5 }), new THREE.HemisphereLight(0xffffff, 0x6b5a48, 0.6));
  if (collage) {
    const Y = 0.07, items = [
      [(g, w, h) => photo(g, 0, 0, w, h), 0.78, 0.58, -0.52, -0.2, 0.12], [(g, w, h) => photo(g, 0, 0, w, h, { tone: 1 }), 0.5, 0.4, 0.55, 0.32, -0.18],
      [(g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); txt(g, MAG.h, w / 2, h * 0.72, h * 0.62, { w: 900, c: '#f2c230', al: 'center' }); }, 0.86, 0.17, 0.5, -0.45, 0.06],
      [(g, w, h) => { g.fillStyle = '#f3efe4'; g.fillRect(0, 0, w, h); txt(g, MAG.en, w / 2, h * 0.68, h * 0.42, { w: 800, f: 'serif', al: 'center' }); }, 0.76, 0.11, 0.42, -0.27, -0.05],
      [(g, w, h) => { g.fillStyle = '#efeadf'; g.fillRect(0, 0, w, h); g.font = `400 ${h * 0.055}px ${FONT.serif}`; g.fillStyle = '#222'; wrap(g, MAG.body, 20, 50, w - 40, h * 0.09, 10); }, 0.5, 0.42, 0.3, 0.05, 0.1],
      [(g, w, h) => { g.fillStyle = '#e45a36'; g.fillRect(0, 0, w, h); txt(g, MAG.no, w / 2, h * 0.8, h * 0.8, { w: 900, c: '#fff', al: 'center' }); }, 0.26, 0.26, -0.15, 0.42, 0.3],
      [(g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.font = `500 ${h * 0.13}px ${FONT.sans}`; g.fillStyle = '#333'; wrap(g, MAG.deck, 16, h * 0.3, w - 32, h * 0.2); }, 0.55, 0.2, -0.6, 0.38, -0.08],
    ];
    items.forEach(([d, w, h, x, z, ry], k) => { const m = clip(d, w, h, k + 3, 0.05 + 0.03 * (k % 2)); m.position.set(x, Y + k * 0.004, z); m.rotation.y = ry; scene.add(m); });
    const tape = std(0xf3e7b0, 0.6, 0, { transparent: true, opacity: 0.75 });
    for (const [x, z, r] of [[-0.75, -0.48, 0.7], [0.35, 0.18, -0.6], [0.9, -0.5, 0.4]]) scene.add(mesh(memo('tape', () => new THREE.PlaneGeometry(0.2, 0.06).rotateX(-Math.PI / 2)), tape, { pos: [x, Y + 0.04, z], rot: [0, r, 0], cast: false }));
  }
  const camera = cam(30, [0.3, 2.75, 2.05], [0, 0, 0.06]);
  return { scene, camera, target: V3(0, 0, 0.05) };
}
LAYOUTS.forEach(([d, p], k) => DEF.push({ p: [['控制', '同一份內容：標題、照片、導言、內文'], ...p], m: () => layoutSet(d, k === 9) }));

DEF.splice(0); // v2 3D versions unused in v3 (flat / dual registries instead)
