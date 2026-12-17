// ---------- 41 flat2: type / layout / data as flat 正視大圖 (kind 2d) ----------
const f2_grain = memo('f2_grain', () => canvasTex(256, 256, (g, w, h) => {
  const r = rng(5); g.clearRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.18)' : 'rgba(80,70,60,.07)'; g.fillRect(r() * w, r() * h, 1 + r() * 1.5, 1 + r() * 1.5); }
}, { srgb: false }).image);
function f2_backdrop(g, tint = '#d9d6cf') {
  const gr = g.createRadialGradient(600, 430, 80, 600, 450, 780); gr.addColorStop(0, '#e6e3dd'); gr.addColorStop(1, tint);
  g.fillStyle = gr; g.fillRect(0, 0, 1200, 900);
  const p = g.createPattern(f2_grain, 'repeat'); g.fillStyle = p; g.fillRect(0, 0, 1200, 900);
}
function f2_shadowRect(g, x, y, w, h) {
  g.save(); g.shadowColor = 'rgba(40,30,20,.32)'; g.shadowBlur = 40; g.shadowOffsetY = 16; g.fillStyle = '#fff'; g.fillRect(x, y, w, h); g.restore();
  g.save(); g.shadowColor = 'rgba(40,30,20,.25)'; g.shadowBlur = 6; g.shadowOffsetY = 2; g.fillRect(x, y, w, h); g.restore();
}

// ---------- 字體 ----------
const f2_typeP = [
  [['字體', '思源宋體 / Songti（襯線）'], ['字重', '標題 700、內文 400']],
  [['字體', '思源黑體 / Helvetica（無襯線）'], ['字重', '標題 700、英文 300']],
  [['字體', '等寬字體（Mono）'], ['輔助', '藍色細線標出等寬字格']],
  [['字重', '標題 900、內文 200'], ['對比', '粗細差 4.5 倍']],
  [['字距', '標題 +46 px、內文 +16 px（約 +0.3 em）'], ['輔助', '紅線標出字距，對照 0']],
  [['行距', '2.4 倍（對照：1.55 倍）'], ['輔助', '紅色刻度標出行距']],
  [['首字', '下沉 3 行、襯線 700、強調色'], ['正文', '縮排讓位給首字']],
  [['描邊', '2.5 px 黑色輪廓、字心挖空透光'], ['背景', '字形挖空，透出後方牆面']],
  [['填色', '紅 #E2412B → 橙 #F0A22E → 藍 #2D7FC0'], ['方向', '跨字共用同一條漸變軸']],
  [['方向', '直排、由右而左成欄'], ['標點', '逗號句號置於字格右上']],
];
function f2_typeDraw(j) {
  const o = TYPES[j][0], face = typeFace(o), SW = 1536, SH = 1024, k = 1020 / SW, px = 90, py = (900 - SH * k) / 2;
  const cut = (g) => { g.textBaseline = 'alphabetic'; g.fillStyle = '#000'; g.font = `700 150px ${FONT.sans}`; put(g, TXT.title, 114, 330); g.font = `400 66px ${FONT.sans}`; put(g, TXT.en, 120, 435); };
  return (g) => {
    f2_backdrop(g, j === 7 ? '#8a8479' : '#d9d6cf');
    f2_shadowRect(g, px, py, SW * k, SH * k);
    g.save(); g.translate(px, py); g.scale(k, k); g.beginPath(); g.rect(0, 0, SW, SH); g.clip();
    if (j === 7) {
      g.fillStyle = '#34302a'; g.fillRect(0, 0, SW, SH);
      g.save(); g.shadowColor = 'rgba(255,200,120,.9)'; g.shadowBlur = 8; g.translate(10, 12); g.globalAlpha = 0.95; g.fillStyle = '#f6dfae'; g.textBaseline = 'alphabetic'; g.font = `700 150px ${FONT.sans}`; put(g, TXT.title, 114, 330); g.font = `400 66px ${FONT.sans}`; put(g, TXT.en, 120, 435); g.restore();
      const [oc, og] = canvas2d(SW, SH); face(og, SW, SH); og.globalCompositeOperation = 'destination-out'; cut(og); g.drawImage(oc, 0, 0);
      g.save(); g.strokeStyle = '#1b1b1b'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.textBaseline = 'alphabetic'; g.font = `700 150px ${FONT.sans}`; put(g, TXT.title, 114, 330, 0, 'stroke'); g.font = `400 66px ${FONT.sans}`; put(g, TXT.en, 120, 435, 0, 'stroke'); g.restore();
    } else face(g, SW, SH);
    if (j === 4) {
      g.strokeStyle = '#d02b2b'; g.fillStyle = '#d02b2b'; g.lineWidth = 3; g.font = `600 28px ${FONT.mono}`;
      g.beginPath(); g.moveTo(1180, 296); g.lineTo(1150, 296); g.moveTo(1150, 284); g.lineTo(1150, 308); g.stroke(); g.fillText('字距 +0.3 em', 1195, 306);
    }
    if (j === 5) { // line-height ruler beside body
      const lh = 50 * 2.4; g.strokeStyle = '#d02b2b'; g.fillStyle = '#d02b2b'; g.lineWidth = 3; g.font = `600 26px ${FONT.mono}`;
      for (let i = 0; i < 3; i++) { const y = 580 + i * lh; g.beginPath(); g.moveTo(1400, y); g.lineTo(1450, y); g.stroke(); }
      g.beginPath(); g.moveTo(1425, 580); g.lineTo(1425, 580 + lh); g.stroke(); g.fillText('2.4×', 1330, 580 + lh / 2 + 8);
    }
    if (j === 7) { // letters are holes: dark wall shows through, light throws a soft copy
      g.fillStyle = 'rgba(0,0,0,0)';
    }
    g.restore();
    g.save(); g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 1; g.strokeRect(px, py, SW * k, SH * k); g.restore();
  };
}
REG.type = TYPES.map((_, j) => ({ p: f2_typeP[j], draw: f2_typeDraw(j) }));

// ---------- 排版 ----------
const f2_layP = [
  [['網格', '12 欄、左齊右不齊'], ['強調', '只用紅 #E3262B']],
  [['元素', '圓、三角、方塊'], ['色彩', '紅黃藍 + 黑']],
  [['內容佔比', '約 8%，其餘留白'], ['位置', '右頁右下角']],
  [['左頁', '一個大圖塊（重）'], ['右頁', '標題、小圖、兩欄字（輕而多）']],
  [['圖片', '越過裁切線 40 px'], ['邊界', '四周不留白邊']],
  [['單元', '150 px 方格 × 整數倍'], ['間距', '卡片間距一律 24 px']],
  [['標題', '橫跨左右兩頁'], ['正文', '6 欄、首字下沉與引言']],
  [['做法', '圖塊與文字塊錯位疊放'], ['邊緣', '投影保留前後遮擋']],
  [['邊框', '10 px 純黑'], ['字體', '等寬 + 平塗色塊']],
  [['紙片', '7 塊剪報、歪斜 + 鋸齒邊'], ['固定', '紙膠帶斜貼']],
];
const f2_clipItems = [
  [(g, w, h) => photo(g, 0, 0, w, h), 0.78, 0.58, -0.52, -0.2, 0.12], [(g, w, h) => photo(g, 0, 0, w, h, { tone: 1 }), 0.5, 0.4, 0.55, 0.32, -0.18],
  [(g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); txt(g, MAG.h, w / 2, h * 0.72, h * 0.62, { w: 900, c: '#f2c230', al: 'center' }); }, 0.86, 0.17, 0.5, -0.45, 0.06],
  [(g, w, h) => { g.fillStyle = '#f3efe4'; g.fillRect(0, 0, w, h); txt(g, MAG.en, w / 2, h * 0.68, h * 0.42, { w: 800, f: 'serif', al: 'center' }); }, 0.76, 0.11, 0.42, -0.27, -0.05],
  [(g, w, h) => { g.fillStyle = '#efeadf'; g.fillRect(0, 0, w, h); g.font = `400 ${h * 0.055}px ${FONT.serif}`; g.fillStyle = '#222'; wrap(g, MAG.body, 20, 50, w - 40, h * 0.09, 10); }, 0.5, 0.42, 0.3, 0.05, 0.1],
  [(g, w, h) => { g.fillStyle = '#e45a36'; g.fillRect(0, 0, w, h); txt(g, MAG.no, w / 2, h * 0.8, h * 0.8, { w: 900, c: '#fff', al: 'center' }); }, 0.26, 0.26, -0.15, 0.42, 0.3],
  [(g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.font = `500 ${h * 0.13}px ${FONT.sans}`; g.fillStyle = '#333'; wrap(g, MAG.deck, 16, h * 0.3, w - 32, h * 0.2); }, 0.55, 0.2, -0.6, 0.38, -0.08],
];
function f2_collage(g) {
  g.fillStyle = '#c9b48f'; g.fillRect(0, 0, 2048, PH); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${90 + (i % 7) * 10},${70 + (i % 5) * 8},40,.08)`; g.fillRect((i * 733) % 2048, (i * 377) % PH, 3, 3); }
  f2_clipItems.forEach(([d, w, h, x, z, ry], kk) => {
    const r = rng(kk + 3), S = 600, W = Math.round(w * S), H = Math.round(h * S), [c, cg] = canvas2d(W, H);
    cg.beginPath(); const n = 26, pts = [];
    for (let i = 0; i < n; i++) pts.push([i / n * W, 4 + r() * 10]); for (let i = 0; i < n; i++) pts.push([W - 4 - r() * 10, i / n * H]);
    for (let i = 0; i < n; i++) pts.push([W - i / n * W, H - 4 - r() * 10]); for (let i = 0; i < n; i++) pts.push([4 + r() * 10, H - i / n * H]);
    pts.forEach(([a, b], i) => i ? cg.lineTo(a, b) : cg.moveTo(a, b)); cg.closePath(); cg.save(); cg.clip(); d(cg, W, H); cg.restore();
    g.save(); g.translate((x + 1) * 1024, (z + 0.68) * 1023.5); g.rotate(-ry);
    g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 18; g.shadowOffsetX = 5; g.shadowOffsetY = 8;
    g.drawImage(c, -w * 512, -h * 512, w * 1024, h * 1024); g.restore();
  });
  g.fillStyle = 'rgba(243,231,176,.78)';
  for (const [x, z, r] of [[-0.75, -0.48, 0.7], [0.35, 0.18, -0.6], [0.9, -0.5, 0.4]]) { g.save(); g.translate((x + 1) * 1024, (z + 0.68) * 1023.5); g.rotate(-r); g.fillRect(-100, -30, 200, 60); g.strokeStyle = 'rgba(160,140,70,.35)'; g.strokeRect(-100, -30, 200, 60); g.restore(); }
  txt(g, '24', 80, PH - 60, 22, { w: 700, c: '#5a4630' });
}
function f2_layDraw(j) {
  const draw = j === 9 ? f2_collage : LAYOUTS[j][0], k = 1100 / 2048, h = PH * k, px = 50, py = (900 - h) / 2;
  return (g) => {
    f2_backdrop(g);
    f2_shadowRect(g, px, py, 2048 * k, h);
    g.save(); g.translate(px, py); g.scale(k, k); g.beginPath(); g.rect(0, 0, 2048, PH); g.clip();
    g.fillStyle = '#f7f5ef'; g.fillRect(0, 0, 2048, PH); draw(g, 2048, PH);
    const gr = g.createLinearGradient(1024 - 90, 0, 1024 + 90, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.46, 'rgba(0,0,0,.10)'); gr.addColorStop(0.5, 'rgba(0,0,0,.26)'); gr.addColorStop(0.54, 'rgba(0,0,0,.05)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(1024 - 90, 0, 180, PH);
    g.restore();
    g.strokeStyle = 'rgba(0,0,0,.10)'; g.lineWidth = 1; g.strokeRect(px, py, 2048 * k, h);
    g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(px, py + h, 2048 * k, 3);
  };
}
REG.layout = LAYOUTS.map((_, j) => ({ p: f2_layP[j], draw: f2_layDraw(j) }));

// ---------- 數據圖表 ----------
const f2_M = ['鋁', '不鏽鋼', '玻璃', '陶瓷', '木材', '混凝土'];
const f2_V = [[4, 6, 7, 8, 9, 11], [6, 5, 6, 6, 7, 6], [2, 3, 4, 5, 5, 6], [3, 3, 3, 4, 4, 4], [4, 5, 3, 3, 2, 2], [1, 1, 1, 1, 0, 1]];
const f2_T = f2_V.map((r) => r.reduce((a, b) => a + b, 0)); // 45 36 25 21 19 5 = 151
const f2_C = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#6a4ce2'];
const f2_INK = '#191919', f2_INK2 = '#666666', f2_GRID = '#e7e7e7', f2_BASE = '#c2c2c2';
const f2_SEQ = ['#cce3fd', '#9dc8f7', '#6aabf1', '#338ced', '#1b64be', '#0e3d7e'];
const f2_AX = { x0: 110, x1: 1090, y0: 205, y1: 785 }; // chart area
function f2_txt(g, s, x, y, size, { w = 500, c = f2_INK, al = 'left', bl = 'alphabetic', f = FONT.sans } = {}) { g.font = `${w} ${size}px ${f}`; g.fillStyle = c; g.textAlign = al; g.textBaseline = bl; g.fillText(s, x, y); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
function f2_card(g, body) {
  g.fillStyle = '#e9ebee'; g.fillRect(0, 0, 1200, 900);
  g.save(); g.shadowColor = 'rgba(20,30,50,.16)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = '#fff'; roundRect(g, 40, 40, 1120, 820, 22); g.fill(); g.restore();
  f2_txt(g, '2026 上半年材質用量', 90, 118, 48, { w: 800 });
  f2_txt(g, '單位：件，共 151 件', 90, 164, 28, { w: 400, c: f2_INK2 });
  g.fillStyle = f2_GRID; g.fillRect(90, 800, 1020, 2);
  f2_txt(g, '資料來源：材料室月度領用紀錄（示意數據）', 90, 836, 22, { w: 400, c: '#888' });
  g.save(); g.beginPath(); g.rect(60, 180, 1080, 615); g.clip(); body(g); g.restore();
}
function f2_spread(items, minGap) { // de-collide label y positions
  const s = items.map((v, i) => ({ y: v, i })).sort((a, b) => a.y - b.y);
  for (let it = 0; it < 30; it++) for (let k = 1; k < s.length; k++) { const d = s[k].y - s[k - 1].y; if (d < minGap) { const m = (minGap - d) / 2; s[k].y += m; s[k - 1].y -= m; } }
  const out = []; s.forEach((e) => (out[e.i] = e.y)); return out;
}
function f2_dot(g, x, y, r, c) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r + 2, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }

const f2_charts = [
  // 0 line
  (g) => {
    const { x0, y0, y1 } = f2_AX, xl = 150, xr = 890, yv = (v) => y1 - 40 - v / 12 * (y1 - y0 - 50);
    for (let v = 0; v <= 12; v += 3) { g.fillStyle = v ? f2_GRID : f2_BASE; g.fillRect(xl - 10, yv(v) - 1, xr - xl + 20, v ? 1.5 : 2); f2_txt(g, v, xl - 22, yv(v) + 8, 22, { c: f2_INK2, al: 'right' }); }
    const xs = (i) => xl + 20 + i * (xr - xl - 40) / 5;
    for (let i = 0; i < 6; i++) f2_txt(g, `${i + 1} 月`, xs(i), yv(0) + 36, 24, { c: f2_INK2, al: 'center' });
    f2_V.forEach((row, k) => { g.strokeStyle = f2_C[k]; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); row.forEach((v, i) => i ? g.lineTo(xs(i), yv(v)) : g.moveTo(xs(i), yv(v))); g.stroke(); row.forEach((v, i) => f2_dot(g, xs(i), yv(v), 6, f2_C[k])); });
    const ly = f2_spread(f2_V.map((r) => yv(r[5])), 34);
    f2_V.forEach((row, k) => { g.strokeStyle = f2_C[k]; g.lineWidth = 2; g.beginPath(); g.moveTo(xs(5) + 12, yv(row[5])); g.lineTo(xs(5) + 34, ly[k]); g.stroke(); f2_dot(g, xs(5) + 46, ly[k], 7, f2_C[k]); f2_txt(g, `${f2_M[k]}  ${row[5]}`, xs(5) + 62, ly[k] + 9, 26, { w: 600 }); });
  },
  // 1 bar (fixed order: by total, high to low)
  (g) => {
    const { y0, y1 } = f2_AX, base = y1 - 50, top = y0 + 40, sc = (base - top) / 50, bw = 108, gap = 48, xs = 110 + (980 - (6 * bw + 5 * gap)) / 2;
    for (let v = 0; v <= 50; v += 10) { g.fillStyle = v ? f2_GRID : f2_BASE; g.fillRect(110, base - v * sc - 1, 980, v ? 1.5 : 2.5); if (v) f2_txt(g, v, 100, base - v * sc + 8, 20, { c: f2_INK2, al: 'right' }); }
    f2_T.forEach((v, k) => { const x = xs + k * (bw + gap), h = v * sc; g.fillStyle = f2_C[k]; g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - h + 6); g.arcTo(x, base - h, x + 6, base - h, 6); g.lineTo(x + bw - 6, base - h); g.arcTo(x + bw, base - h, x + bw, base - h + 6, 6); g.lineTo(x + bw, base); g.fill();
      f2_txt(g, v, x + bw / 2, base - h - 12, 32, { w: 700, al: 'center' }); f2_txt(g, f2_M[k], x + bw / 2, base + 38, 26, { w: 500, al: 'center' }); });
    f2_txt(g, '排序：總量由多到少 · 基線為 0', 1090, y0 + 14, 22, { c: f2_INK2, al: 'right' });
  },
  // 2 pie
  (g) => {
    const cx = 600, cy = 500, R = 200; let a0 = -Math.PI / 2;
    f2_T.forEach((v, k) => { const a = v / 151 * TAU, mid = a0 + a / 2; g.fillStyle = f2_C[k]; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a0, a0 + a); g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
      const ex = cx + Math.cos(mid) * (R + 8), ey = cy + Math.sin(mid) * (R + 8), lx = cx + Math.cos(mid) * (R + 36), ly = cy + Math.sin(mid) * (R + 36), right = Math.cos(mid) >= 0;
      g.strokeStyle = '#999'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ex, ey); g.lineTo(lx, ly); g.lineTo(lx + (right ? 14 : -14), ly); g.stroke();
      const tx = lx + (right ? 22 : -22); f2_txt(g, f2_M[k], tx, ly - 2, 28, { w: 700, al: right ? 'left' : 'right' }); f2_txt(g, `${v} 件 · ${(v / 151 * 100).toFixed(1)}%`, tx, ly + 26, 22, { c: f2_INK2, al: right ? 'left' : 'right' }); a0 += a; });
    f2_txt(g, '從 12 點鐘方向、順時針由大到小', 1090, f2_AX.y0 + 14, 22, { c: f2_INK2, al: 'right' });
  },
  // 3 heatmap
  (g) => {
    const x0 = 250, y0 = 250, cw = 112, ch = 66, lo = 0, hi = 11, col = (v) => { const t = clamp(v / hi, 0, 1) * (f2_SEQ.length - 1), i = Math.min(f2_SEQ.length - 2, Math.floor(t)); return C(f2_SEQ[i]).lerp(C(f2_SEQ[i + 1]), t - i); };
    for (let i = 0; i < 6; i++) f2_txt(g, `${i + 1} 月`, x0 + i * cw + cw / 2, y0 - 16, 24, { c: f2_INK2, al: 'center' });
    f2_V.forEach((row, k) => { f2_txt(g, f2_M[k], x0 - 18, y0 + k * ch + ch / 2 + 9, 26, { al: 'right', w: 600 });
      row.forEach((v, i) => { const c = col(v); g.fillStyle = '#' + c.getHexString(); g.fillRect(x0 + i * cw + 2, y0 + k * ch + 2, cw - 4, ch - 4); const L = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; f2_txt(g, v, x0 + i * cw + cw / 2, y0 + k * ch + ch / 2 + 10, 30, { w: 700, al: 'center', c: L < 0.2 ? '#fff' : f2_INK }); });
      f2_txt(g, `${f2_T[k]}`, x0 + 6 * cw + 24, y0 + k * ch + ch / 2 + 9, 26, { c: f2_INK2, w: 600 }); });
    f2_txt(g, '合計', x0 + 6 * cw + 24, y0 - 16, 22, { c: f2_INK2 });
    const lx = 300, ly = 730, lw = 420, gr = g.createLinearGradient(lx, 0, lx + lw, 0); f2_SEQ.forEach((c, i) => gr.addColorStop(i / 5, c)); g.fillStyle = gr; g.fillRect(lx, ly, lw, 20);
    f2_txt(g, '0', lx, ly + 46, 22, { c: f2_INK2 }); f2_txt(g, '11 件', lx + lw, ly + 46, 22, { c: f2_INK2, al: 'right' }); f2_txt(g, '少', lx - 14, ly + 17, 22, { c: f2_INK2, al: 'right' }); f2_txt(g, '多', lx + lw + 14, ly + 17, 22, { c: f2_INK2 });
  },
  // 4 sankey
  (g) => {
    const F = [[30, 15], [20, 16], [5, 20], [6, 15], [17, 2], [3, 2]], S = 3.0, gapL = 16, gapR = 44, xl = 250, xr = 840, nw = 22, top = 215;
    let y = top; const L = f2_T.map((v) => { const t = y; y += v * S + gapL; return t; });
    const RT = [81, 70], Rtot = RT.reduce((a, b) => a + b) * S + gapR, yR0 = top + ((151 * S + gapL * 5) - Rtot) / 2; const R0 = [yR0, yR0 + 81 * S + gapR], ro = [0, 0];
    f2_T.forEach((v, k) => { let lo = 0; F[k].forEach((f, j) => { const a = L[k] + lo, b = a + f * S, ra = R0[j] + ro[j], rb = ra + f * S, mx = (xl + nw + xr) / 2;
      g.fillStyle = f2_C[k] + '99'; g.beginPath(); g.moveTo(xl + nw, a); g.bezierCurveTo(mx, a, mx, ra, xr, ra); g.lineTo(xr, rb); g.bezierCurveTo(mx, rb, mx, b, xl + nw, b); g.closePath(); g.fill(); lo += f; ro[j] += f; }); });
    const ly = f2_spread(f2_T.map((v, k) => L[k] + v * S / 2), 32);
    f2_T.forEach((v, k) => { g.fillStyle = f2_C[k]; g.fillRect(xl, L[k], nw, v * S); f2_txt(g, `${v}`, xl - 14, ly[k] + 9, 24, { al: 'right', c: f2_INK2 }); const vw = 44; f2_txt(g, f2_M[k], xl - 14 - vw, ly[k] + 9, 26, { al: 'right', w: 600 }); });
    ['家具線', '燈具線'].forEach((n, j) => { g.fillStyle = '#3a3f47'; g.fillRect(xr, R0[j], nw, RT[j] * S); const my = R0[j] + RT[j] * S / 2; f2_txt(g, n, xr + nw + 16, my + 2, 28, { w: 700 }); f2_txt(g, `${RT[j]} 件`, xr + nw + 16, my + 32, 24, { c: f2_INK2 }); });
    f2_txt(g, '帶寬 = 件數，流入 151 = 流出 151', 1090, f2_AX.y0 + 6, 22, { c: f2_INK2, al: 'right' });
  },
  // 5 radar
  (g) => {
    const cx = 600, cy = 500, R = 215, ang = (k) => -Math.PI / 2 + k * TAU / 6, P = (k, f) => [cx + Math.cos(ang(k)) * R * f, cy + Math.sin(ang(k)) * R * f];
    [1 / 3, 2 / 3, 1].forEach((f, n) => { g.strokeStyle = f2_BASE; g.lineWidth = n === 2 ? 2 : 1.2; g.beginPath(); for (let k = 0; k < 6; k++) { const [x, y] = P(k, f); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.stroke(); f2_txt(g, `${15 * (n + 1)}`, cx + 8, cy - R * f + 20, 20, { c: f2_INK2 }); });
    g.strokeStyle = f2_GRID; g.lineWidth = 1.5; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(...P(k, 1)); g.stroke(); }
    g.beginPath(); f2_T.forEach((v, k) => { const [x, y] = P(k, v / 45); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fillStyle = 'rgba(37,125,224,.22)'; g.fill(); g.strokeStyle = '#257de0'; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke();
    f2_T.forEach((v, k) => { const [x, y] = P(k, v / 45); f2_dot(g, x, y, 8, f2_C[k]); const [lx, ly] = P(k, 1.2), cs = Math.cos(ang(k)), al = Math.abs(cs) < 0.2 ? 'center' : cs > 0 ? 'left' : 'right'; f2_txt(g, f2_M[k], lx, ly + 4, 28, { w: 700, al }); f2_txt(g, `${v} 件`, lx, ly + 32, 22, { c: f2_INK2, al }); });
  },
  // 6 timeline
  (g) => {
    const xl = 190, xr = 1010, yb = 640, xs = (i) => xl + i * (xr - xl) / 5, sc = 31;
    g.fillStyle = f2_BASE; g.fillRect(xl - 50, yb - 1.5, xr - xl + 100, 3);
    for (let i = 0; i < 6; i++) { let k = 0; f2_V.forEach((r, j) => { if (r[i] > f2_V[k][i]) k = j; }); const v = f2_V[k][i], h = v * sc, x = xs(i), tot = f2_V.reduce((a, r) => a + r[i], 0);
      g.strokeStyle = f2_C[k]; g.lineWidth = 3; g.beginPath(); g.moveTo(x, yb); g.lineTo(x, yb - h); g.stroke(); g.fillStyle = f2_C[k]; g.beginPath(); g.arc(x, yb - h, 20, 0, TAU); g.fill();
      f2_txt(g, v, x, yb - h + 8, 24, { w: 800, c: k === 3 ? f2_INK : '#fff', al: 'center' }); f2_txt(g, f2_M[k], x, yb - h - 36, 28, { w: 700, al: 'center' });
      g.fillStyle = f2_INK; g.beginPath(); g.arc(x, yb, 6, 0, TAU); g.fill(); f2_txt(g, `${i + 1} 月`, x, yb + 40, 26, { w: 600, al: 'center' }); f2_txt(g, `當月共 ${tot} 件`, x, yb + 72, 21, { c: f2_INK2, al: 'center' }); }
    f2_txt(g, '每月用量最高的材質（桿高 = 該材質件數）', 1090, f2_AX.y0 + 6, 22, { c: f2_INK2, al: 'right' });
  },
  // 7 funnel
  (g) => {
    const cx = 600, top = 225, lh = 84, W = 14.5, mx = 5; // px per unit
    f2_T.forEach((v, k) => { const nv = f2_T[k + 1] ?? v * 0.75, y = top + k * lh, wa = v * W + mx, wb = nv * W + mx;
      g.fillStyle = f2_C[k]; g.beginPath(); g.moveTo(cx - wa / 2, y); g.lineTo(cx + wa / 2, y); g.lineTo(cx + wb / 2, y + lh - 5); g.lineTo(cx - wb / 2, y + lh - 5); g.closePath(); g.fill();
      f2_txt(g, f2_M[k], 100, y + lh / 2 + 6, 28, { w: 700 }); f2_txt(g, `${v} 件`, 1100, y + lh / 2 - 2, 28, { w: 700, al: 'right' }); f2_txt(g, `${(v / 151 * 100).toFixed(1)}%`, 1100, y + lh / 2 + 24, 21, { c: f2_INK2, al: 'right' }); });
  },
  // 8 word cloud
  (g) => {
    const cx = 600, cy = 490, order = f2_T.map((v, k) => k).sort((a, b) => f2_T[b] - f2_T[a]), boxes = [], r = rng(9);
    order.forEach((k) => { const v = f2_T[k], s = 16 + 4.2 * v; g.font = `800 ${s}px ${FONT.sans}`; const tw = g.measureText(f2_M[k]).width; const cs = Math.max(18, s * 0.2); g.font = `600 ${cs}px ${FONT.sans}`; const cw = g.measureText(String(v)).width + 6;
      const bw = tw + cw + 12, bh = s * 1.05; let placed = false;
      for (let t = 0; t < 4000 && !placed; t++) { const a = t * 0.35, rad = t * 0.55, x = cx + Math.cos(a) * rad * 1.7 - bw / 2, y = cy + Math.sin(a) * rad - bh / 2;
        if (x < 70 || x + bw > 1130 || y < 205 || y + bh > 785) continue;
        if (boxes.every((b) => x + bw < b.x - 6 || x > b.x + b.w + 6 || y + bh < b.y - 6 || y > b.y + b.h + 6)) { boxes.push({ x, y, w: bw, h: bh }); placed = true;
          g.save(); f2_txt(g, f2_M[k], x, y + bh * 0.82, s, { w: 800, c: f2_C[k] }); f2_txt(g, String(v), x + tw + 6, y + bh * 0.82, cs, { w: 600, c: f2_INK2 }); g.restore(); } } });
    f2_txt(g, '字級 = 16 + 4.2 × 件數', 1090, f2_AX.y0 + 6, 22, { c: f2_INK2, al: 'right' });
  },
  // 9 gauge
  (g) => {
    const cx = 600, cy = 590, R = 330, w = 56, a0 = Math.PI, pct = 45 / 60, arc = (a, b, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.arc(cx, cy, R - w / 2, a, b); g.stroke(); };
    arc(a0, TAU, f2_GRID); arc(a0, a0 + Math.PI * pct, f2_C[0]);
    for (let i = 0; i <= 4; i++) { const a = a0 + Math.PI * i / 4, c = Math.cos(a), s = Math.sin(a); g.strokeStyle = f2_INK2; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx + c * (R + 6), cy + s * (R + 6)); g.lineTo(cx + c * (R + 22), cy + s * (R + 22)); g.stroke(); f2_txt(g, `${i * 25}`, cx + c * (R + 50), cy + s * (R + 50) + 8, 24, { c: f2_INK2, al: 'center' }); }
    const na = a0 + Math.PI * pct; g.save(); g.translate(cx, cy); g.rotate(na); g.fillStyle = f2_INK; g.beginPath(); g.moveTo(-14, 0); g.lineTo(0, -10); g.lineTo(R - w - 14, 0); g.lineTo(0, 10); g.closePath(); g.fill(); g.restore();
    g.fillStyle = f2_INK; g.beginPath(); g.arc(cx, cy, 20, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 7, 0, TAU); g.fill();
    f2_txt(g, '75%', cx, cy + 112, 100, { w: 800, al: 'center' }); f2_txt(g, '鋁 達成率 · 實際 45 件 / 目標 60 件（目標為示意）', cx, cy + 165, 26, { al: 'center', c: f2_INK2 });
  },
];
const f2_dataP = [
  [['x / y', '月份 / 每月件數'], ['編碼', '位置 + 斜率，線尾直接標名']],
  [['編碼', '柱高 = 六個月總件數'], ['基線', '零；排序：總量由多到少']],
  [['編碼', '角度 / 面積 = 佔 151 件的比例'], ['起點', '最大塊（鋁）從 12 點鐘順時針']],
  [['編碼', '單一藍色連續色階（0–11 件）'], ['格', '材質 × 月份，格內標數值']],
  [['編碼', '帶寬 = 件數，進出相等'], ['分流', '家具線 81、燈具線 70']],
  [['軸', '六種材質各一軸，0–45 件'], ['編碼', '多邊形頂點距圓心 = 總件數']],
  [['軸', '月份，等間距'], ['標記', '每月用量最高的材質（桿高 = 件數）']],
  [['編碼', '層寬 = 件數，由多到少'], ['順序', '總量排序，由上而下收窄']],
  [['編碼', '字級 = 16 + 4.2 × 件數'], ['排法', '決定性螺旋擺放、不重疊']],
  [['編碼', '指針角度 = 達成率'], ['數值', '鋁 45 / 60 件 = 75%（目標為示意）']],
];
REG.data = f2_charts.map((fn, j) => ({ p: [['控制', '同一份數據、同一張報表卡'], ...f2_dataP[j]], draw: (g) => f2_card(g, fn) }));
