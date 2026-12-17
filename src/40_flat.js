// ---------- 40 平面：gstyle 同一張音樂節海報換風格；gmotion 同一塊方塊換動效 ----------
const FL_W = 580, FL_H = 820, FL_X = 310, FL_Y = 40;
const FL_TXT = { title: '回聲音樂節', en: 'ECHO FEST', date: '2026.08.14—16', venue: '高雄・駁二藝術特區', lineup: ['LUNA WAVE', '夜行動物', 'PAPER TIGERS'] };
const fl_sc = (g) => g.getTransform().a;
function fl_sh(g, col, blur, ox = 0, oy = 0) { const s = fl_sc(g); g.shadowColor = col; g.shadowBlur = blur * s; g.shadowOffsetX = ox * s; g.shadowOffsetY = oy * s; }
function fl_noSh(g) { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = g.shadowOffsetY = 0; }
function fl_off(g, w, h, cap = 2.5) { const s = Math.min(fl_sc(g), cap), [c, x] = canvas2d(Math.ceil(w * s), Math.ceil(h * s)); x.scale(s, s); x.lineCap = 'butt'; return [c, x, s]; }
function fl_T(g, s, x, y, size, fill, o = {}) {
  g.font = `${o.w || 700} ${size}px ${o.f || FONT.sans}`; g.textAlign = o.a || 'center'; g.textBaseline = 'alphabetic'; g.letterSpacing = (o.ls || 0) + 'px';
  if (o.stroke) { g.lineJoin = 'round'; g.lineWidth = o.lw || 6; g.strokeStyle = o.stroke; g.strokeText(s, x, y); }
  if (fill) { g.fillStyle = fill; g.fillText(s, x, y); } g.letterSpacing = '0px';
}
function fl_lin(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; }
function fl_rad(g, x0, y0, r0, x1, y1, r1, stops) { const gr = g.createRadialGradient(x0, y0, r0, x1, y1, r1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; }
function fl_star4(g, x, y, r, col, glow) { g.save(); if (glow) fl_sh(g, glow, r * 0.8); g.fillStyle = col; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, d = i % 2 ? r * 0.16 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.fill(); g.restore(); }
// sun with horizontal cut bars (offscreen, destination-out)
function fl_sun(g, cx, cy, r, stops, bars, from = 0.1) {
  const [c, x, s] = fl_off(g, r * 2 + 4, r * 2 + 4); x.translate(r + 2, r + 2);
  x.fillStyle = fl_lin(x, 0, -r, 0, r, stops); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill();
  x.globalCompositeOperation = 'destination-out';
  for (let k = 0; k < bars; k++) { const u = k / bars, y0 = r * (from + (1 - from) * u * 0.92), h = 3 + u * r * 0.1; x.fillRect(-r, y0, r * 2, h); }
  g.drawImage(c, cx - r - 2, cy - r - 2, r * 2 + 4, r * 2 + 4);
}
// ---------- poster shell ----------
function fl_poster(g, S) {
  S.bd(g);
  g.save(); fl_sh(g, S.shc || 'rgba(0,0,0,.4)', S.shb ?? 50, S.sox || 0, S.soy ?? 24); g.fillStyle = S.base; g.fillRect(FL_X, FL_Y, FL_W, FL_H); g.restore(); fl_noSh(g);
  g.save(); g.translate(FL_X, FL_Y); g.beginPath(); g.rect(0, 0, FL_W, FL_H); g.clip(); S.po(g); g.restore();
}
const fl_bdGrad = (a, b, c) => (g) => { g.fillStyle = fl_lin(g, 0, 0, 1200, 900, [[0, a], [1, b]]); g.fillRect(0, 0, 1200, 900); if (c) c(g); };

// 0 cyberpunk -------------------------------------------------
function fl_cyber(g) {
  const r = rng(5), CY = '#00f0ff', MG = '#ff2bd6';
  g.fillStyle = fl_lin(g, 0, 0, 0, 820, [[0, '#07061a'], [0.5, '#1a0a3d'], [1, '#07050f']]); g.fillRect(0, 0, 580, 820);
  g.fillStyle = fl_rad(g, 290, 330, 10, 290, 330, 330, [[0, 'rgba(255,43,214,.35)'], [1, 'rgba(255,43,214,0)']]); g.fillRect(0, 0, 580, 820);
  // sun + glow
  const [sc, sx] = fl_off(g, 580, 820); 
  sx.save(); sx.fillStyle = fl_lin(sx, 0, 160, 0, 500, [[0, '#ff2bd6'], [0.55, '#ff5e8a'], [1, '#ffb23d']]); sx.beginPath(); sx.arc(290, 330, 170, 0, TAU); sx.fill();
  sx.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 9; k++) { const u = k / 9; sx.fillRect(100, 340 + u * 150, 400, 2 + u * 12); } sx.restore();
  g.save(); fl_sh(g, 'rgba(255,43,214,.9)', 50); g.drawImage(sc, 0, 0, 580, 820); g.restore();
  // glitch slices of the sun
  for (const [y0, h, dx] of [[236, 10, 16], [300, 6, -20], [388, 12, 14]]) { g.save(); g.beginPath(); g.rect(0, y0, 580, h); g.clip(); g.globalAlpha = 0.95; g.drawImage(sc, dx, 0, 580, 820); g.restore(); }
  // RGB split ring
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineWidth = 3;
  g.strokeStyle = CY; g.beginPath(); g.arc(286, 330, 184, 0, TAU); g.stroke();
  g.strokeStyle = MG; g.beginPath(); g.arc(296, 330, 184, 0, TAU); g.stroke(); g.restore();
  g.save(); fl_sh(g, CY, 14); g.strokeStyle = '#d8ffff'; g.lineWidth = 1.6; g.beginPath(); g.arc(291, 330, 184, -0.3, 1.1); g.stroke(); g.restore();
  // skyline
  let x = -10; g.fillStyle = '#0a0816';
  while (x < 590) { const w = 22 + r() * 34, h = 50 + r() * 150 * (0.5 + 0.5 * Math.sin(x / 90)) ** 2 + 30, y = 506 - h;
    g.fillStyle = '#0a0816'; g.fillRect(x, y, w, h + 320);
    g.fillStyle = r() < 0.5 ? CY : MG; g.globalAlpha = 0.85; g.fillRect(x, y, w, 1.6); g.globalAlpha = 1;
    for (let wy = y + 10; wy < 500; wy += 9) for (let wx = x + 4; wx < x + w - 4; wx += 7) if (r() < 0.22) { g.fillStyle = r() < 0.5 ? '#ffe66d' : r() < 0.5 ? CY : MG; g.globalAlpha = 0.5 + r() * 0.5; g.fillRect(wx, wy, 3, 4); g.globalAlpha = 1; }
    x += w + 3 + r() * 4; }
  g.fillStyle = fl_lin(g, 0, 506, 0, 820, [[0, '#14082c'], [1, '#07050f']]); g.fillRect(0, 506, 580, 314);
  g.strokeStyle = MG; g.lineWidth = 1; g.globalAlpha = 0.3; for (let i = 0; i < 9; i++) { const y = 506 + Math.pow(i / 8, 1.8) * 300; g.beginPath(); g.moveTo(0, y); g.lineTo(580, y); g.stroke(); } g.globalAlpha = 1;
  // vertical katakana signs
  const sign = (cx, y0, chars, col) => { g.save(); fl_sh(g, col, 14); g.strokeStyle = col; g.lineWidth = 2; g.strokeRect(cx - 17, y0 - 8, 34, chars.length * 30 + 12); fl_sh(g, col, 10); chars.forEach((c, i) => fl_T(g, c, cx, y0 + 22 + i * 30, 24, col, { w: 800 })); g.restore(); };
  sign(36, 130, ['エ', 'コ', 'ー'], MG); sign(544, 130, ['音', '楽', '祭'], CY);
  // header
  g.save(); fl_sh(g, MG, 12); fl_T(g, FL_TXT.date, 40, 78, 26, '#ffd0f6', { a: 'left', f: FONT.mono, w: 700 }); g.restore();
  g.fillStyle = CY; g.fillRect(40, 92, 120, 2);
  // title RGB split
  g.save(); g.globalCompositeOperation = 'lighter';
  fl_T(g, FL_TXT.title, 286, 612, 82, CY, { w: 900 }); fl_T(g, FL_TXT.title, 296, 612, 82, MG, { w: 900 }); g.restore();
  g.save(); fl_sh(g, '#fff', 18); fl_T(g, FL_TXT.title, 291, 612, 82, '#fff', { w: 900 }); g.restore();
  g.save(); g.beginPath(); g.rect(0, 578, 580, 7); g.clip(); fl_T(g, FL_TXT.title, 313, 612, 82, CY, { w: 900 }); g.restore();
  g.save(); fl_sh(g, CY, 16); fl_T(g, FL_TXT.en, 290, 658, 30, CY, { f: FONT.mono, ls: 14, w: 700 }); g.restore();
  g.save(); fl_sh(g, MG, 8); FL_TXT.lineup.forEach((s, i) => fl_T(g, s, 290, 720 + i * 34, 22, i === 0 ? '#fff' : '#ffb8f0', { f: FONT.mono, ls: 6 })); g.restore();
  fl_T(g, FL_TXT.venue, 290, 810, 15, CY, { ls: 4 });
  // HUD corners
  g.strokeStyle = CY; g.lineWidth = 2; for (const [x0, y0, sx2, sy2] of [[14, 14, 1, 1], [566, 14, -1, 1], [14, 806, 1, -1], [566, 806, -1, -1]]) { g.beginPath(); g.moveTo(x0, y0 + 22 * sy2); g.lineTo(x0, y0); g.lineTo(x0 + 22 * sx2, y0); g.stroke(); }
  // scanlines + vignette
  g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < 820; y += 4) g.fillRect(0, y, 580, 1.5);
  g.fillStyle = fl_rad(g, 290, 410, 250, 290, 410, 520, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]); g.fillRect(0, 0, 580, 820);
}

// 1 vaporwave -------------------------------------------------
function fl_column(g, x, y0, y1, w) {
  const gr = fl_lin(g, x - w / 2, 0, x + w / 2, 0, [[0, '#ffb3ec'], [0.35, '#fff'], [0.7, '#bfe8ff'], [1, '#9a7bd8']]);
  g.fillStyle = gr; g.fillRect(x - w / 2 + 6, y0 + 22, w - 12, y1 - y0 - 44);
  g.fillRect(x - w / 2, y0 + 8, w, 14); g.fillRect(x - w / 2 - 6, y0, w + 12, 10); g.fillRect(x - w / 2 - 4, y1 - 22, w + 8, 12); g.fillRect(x - w / 2 - 10, y1 - 10, w + 20, 10);
  g.strokeStyle = 'rgba(90,40,140,.35)'; g.lineWidth = 1.5; for (let i = 1; i < 5; i++) { const xx = x - w / 2 + 6 + (w - 12) * i / 5; g.beginPath(); g.moveTo(xx, y0 + 24); g.lineTo(xx, y1 - 24); g.stroke(); }
}
function fl_vapor(g) {
  const HZ = 500;
  g.fillStyle = fl_lin(g, 0, 0, 0, HZ, [[0, '#1b0b4a'], [0.4, '#6a2fb5'], [0.75, '#ff71ce'], [1, '#ffd0a0']]); g.fillRect(0, 0, 580, HZ);
  const r = rng(9); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { g.globalAlpha = r() * 0.8; g.fillRect(r() * 580, r() * 250, 1.6, 1.6); } g.globalAlpha = 1;
  g.save(); fl_sh(g, 'rgba(255,113,206,.8)', 40); fl_sun(g, 290, 330, 170, [[0, '#fff6a0'], [0.45, '#ffb36b'], [1, '#ff4fb0']], 9, 0.18); g.restore();
  // floor
  g.fillStyle = fl_lin(g, 0, HZ, 0, 820, [[0, '#32095e'], [1, '#12032c']]); g.fillRect(0, HZ, 580, 320);
  g.save(); g.beginPath(); g.rect(0, HZ, 580, 320); g.clip(); fl_sh(g, '#ff2bd6', 8); g.strokeStyle = '#ff6ee0'; g.lineWidth = 1.6;
  for (let i = -16; i <= 16; i++) { g.beginPath(); g.moveTo(290 + i * 22, HZ); g.lineTo(290 + i * 190, 820); g.stroke(); }
  fl_sh(g, '#00e5ff', 8); g.strokeStyle = '#46e8ff'; for (let k = 0; k < 11; k++) { const y = HZ + Math.pow(k / 10, 2.1) * 320 + 2; g.beginPath(); g.moveTo(0, y); g.lineTo(580, y); g.stroke(); } g.restore();
  g.fillStyle = 'rgba(30,5,60,.5)'; g.fillRect(0, 686, 580, 134);
  // columns
  fl_column(g, 62, 150, HZ + 6, 48); g.save(); g.beginPath(); g.rect(0, 0, 580, HZ + 10); g.clip(); fl_column(g, 520, 270, HZ + 6, 40); g.restore();
  // floating tile
  g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(468 + i * 11, 100 + j * 11, 11, 11); g.strokeStyle = '#fff'; g.strokeRect(468, 100, 44, 44);
  // header
  fl_T(g, FL_TXT.date, 34, 70, 24, '#fff', { a: 'left', f: FONT.mono, ls: 2, stroke: '#4a1a8f', lw: 5 }); fl_T(g, FL_TXT.date, 34, 70, 24, '#fff', { a: 'left', f: FONT.mono, ls: 2 });
  fl_T(g, 'エコー・フェス', 546, 70, 18, '#7ff3ff', { a: 'right', ls: 3 });
  // chrome title
  const chrome = fl_lin(g, 0, 548, 0, 626, [[0, '#ffffff'], [0.38, '#8fe4ff'], [0.5, '#2d2a7a'], [0.56, '#ff71ce'], [1, '#ffe6f8']]);
  g.save(); fl_sh(g, 'rgba(255,0,200,.7)', 20, 0, 5); fl_T(g, FL_TXT.title, 290, 612, 84, null, { w: 900, stroke: '#2a0f5c', lw: 10 }); g.restore();
  fl_T(g, FL_TXT.title, 290, 612, 84, chrome, { w: 900, stroke: '#fff', lw: 2 });
  fl_T(g, FL_TXT.en, 290, 658, 30, '#7ff3ff', { f: FONT.mono, ls: 14, stroke: '#2a0f5c', lw: 6 }); fl_T(g, FL_TXT.en, 290, 658, 30, '#baffff', { f: FONT.mono, ls: 14 });
  FL_TXT.lineup.forEach((s, i) => { fl_T(g, s, 290, 720 + i * 34, 22, '#fff', { ls: 6, f: FONT.mono }); });
  fl_T(g, FL_TXT.venue, 290, 810, 15, '#ffb3ec', { ls: 4 });
}

// 2 Y2K -------------------------------------------------------
function fl_blob(g, cx, cy, r, seed, fill) { const rr = rng(seed), n = 7, pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, d = r * (0.72 + rr() * 0.4); pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); }
  g.beginPath(); for (let i = 0; i < n; i++) { const p0 = pts[i], p1 = pts[(i + 1) % n], mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2; if (i === 0) g.moveTo((pts[n - 1][0] + p0[0]) / 2, (pts[n - 1][1] + p0[1]) / 2); g.quadraticCurveTo(p0[0], p0[1], mx, my); } g.closePath(); g.fillStyle = fill; g.fill(); }
function fl_y2k(g) {
  g.fillStyle = fl_lin(g, 0, 0, 0, 820, [[0, '#59b7ff'], [0.45, '#bfe4ff'], [1, '#f6e4ff']]); g.fillRect(0, 0, 580, 820);
  for (const [x, y, rx, ry] of [[100, 150, 120, 36], [470, 240, 110, 30], [420, 540, 150, 34], [90, 470, 120, 30]]) { g.fillStyle = fl_rad(g, x, y, 4, x, y, rx, [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]); g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.beginPath(); g.arc(x, y, rx, 0, TAU); g.fill(); g.restore(); }
  const irid = (cx, cy, a) => { const cg = g.createConicGradient(a, cx, cy); [[0, '#ff9ee8'], [0.2, '#9ee9ff'], [0.4, '#d6ff9e'], [0.6, '#ffe89e'], [0.8, '#c9a0ff'], [1, '#ff9ee8']].forEach(([o, c]) => cg.addColorStop(o, c)); return cg; };
  fl_blob(g, 60, 90, 90, 3, irid(60, 90, 0.5)); fl_blob(g, 540, 440, 80, 8, irid(540, 440, 2)); fl_blob(g, 520, 80, 55, 12, irid(520, 80, 4)); fl_blob(g, 40, 560, 60, 14, irid(40, 560, 1));
  // bubble
  g.save(); fl_sh(g, 'rgba(40,90,200,.35)', 40, 0, 20); g.fillStyle = irid(290, 330, 0.3); g.beginPath(); g.arc(290, 330, 170, 0, TAU); g.fill(); g.restore();
  g.fillStyle = fl_rad(g, 290, 330, 80, 290, 330, 172, [[0, 'rgba(255,255,255,.05)'], [0.8, 'rgba(255,255,255,.25)'], [1, 'rgba(255,255,255,.85)']]); g.beginPath(); g.arc(290, 330, 170, 0, TAU); g.fill();
  g.fillStyle = fl_rad(g, 290, 360, 20, 290, 380, 170, [[0, 'rgba(120,200,255,0)'], [1, 'rgba(90,150,255,.45)']]); g.beginPath(); g.arc(290, 330, 170, 0, TAU); g.fill();
  g.save(); g.translate(228, 235); g.rotate(-0.6); g.fillStyle = fl_lin(g, 0, -40, 0, 40, [[0, 'rgba(255,255,255,.95)'], [1, 'rgba(255,255,255,0)']]); g.beginPath(); g.ellipse(0, 0, 80, 36, 0, 0, TAU); g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4; g.beginPath(); g.arc(290, 330, 169, 0, TAU); g.stroke(); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(290, 330, 152, 0.5, 1.5); g.stroke();
  // chrome orb inside
  g.fillStyle = fl_lin(g, 0, 300, 0, 400, [[0, '#fff'], [0.45, '#7fb8ff'], [0.5, '#2d5fc8'], [0.6, '#9fd4ff'], [1, '#fff']]); g.beginPath(); g.arc(290, 335, 58, 0, TAU); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
  for (const [x, y, rr] of [[70, 230, 20], [510, 150, 26], [450, 380, 16], [120, 620, 22], [530, 560, 18], [300, 100, 14], [40, 330, 12]]) fl_star4(g, x, y, rr, '#fff', '#7ad0ff');
  // header pill
  g.save(); fl_sh(g, 'rgba(60,100,200,.3)', 10, 0, 4); g.fillStyle = fl_lin(g, 0, 40, 0, 84, [[0, '#fff'], [1, '#dcd0ff']]); g.beginPath(); g.roundRect(30, 40, 230, 44, 22); g.fill(); g.restore();
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.roundRect(30, 40, 230, 44, 22); g.stroke();
  fl_T(g, FL_TXT.date, 145, 70, 22, '#2b57c8', { f: FONT.mono, w: 800 });
  // chrome bubble type
  const T = (s, x, y, size, lw) => { for (const [w, c] of [[lw + 14, '#1646b8'], [lw + 6, '#4f93ff'], [lw, '#eaf6ff']]) fl_T(g, s, x, y, size, null, { w: 900, stroke: c, lw: w }); };
  g.save(); fl_sh(g, 'rgba(20,60,160,.5)', 14, 0, 8); T(FL_TXT.title, 290, 612, 84, 8); g.restore(); T(FL_TXT.title, 290, 612, 84, 8);
  fl_T(g, FL_TXT.title, 290, 612, 84, fl_lin(g, 0, 548, 0, 626, [[0, '#fff'], [0.42, '#a9d8ff'], [0.52, '#3b78e0'], [0.7, '#9fd6ff'], [1, '#fff']]), { w: 900 });
  g.save(); g.beginPath(); g.rect(0, 546, 580, 34); g.clip(); fl_T(g, FL_TXT.title, 290, 612, 84, 'rgba(255,255,255,.55)', { w: 900 }); g.restore();
  fl_T(g, FL_TXT.en, 290, 658, 30, '#fff', { w: 900, ls: 8, stroke: '#2f66d8', lw: 8, f: FONT.sans }); fl_T(g, FL_TXT.en, 290, 658, 30, '#fff', { w: 900, ls: 8 });
  FL_TXT.lineup.forEach((s, i) => { const y = 706 + i * 33; g.save(); fl_sh(g, 'rgba(60,100,200,.25)', 8, 0, 3); g.fillStyle = fl_lin(g, 0, y - 14, 0, y + 14, [[0, 'rgba(255,255,255,.95)'], [1, 'rgba(210,225,255,.85)']]); g.beginPath(); g.roundRect(150, y - 14, 280, 28, 14); g.fill(); g.restore(); fl_T(g, s, 290, y + 7, 18, '#2b57c8', { ls: 4 }); fl_star4(g, 168, y, 8, '#ff7ad9'); fl_star4(g, 412, y, 8, '#ff7ad9'); });
  fl_T(g, FL_TXT.venue, 290, 811, 16, '#2b57c8', { ls: 4, w: 700 });
}

// 3 minimalism ------------------------------------------------
function fl_mini(g) {
  g.fillStyle = '#f5f3ee'; g.fillRect(0, 0, 580, 820); const ink = '#16161a';
  g.strokeStyle = ink; g.lineWidth = 1.2; g.beginPath(); g.arc(290, 330, 170, 0, TAU); g.stroke();
  g.fillStyle = '#e8412c'; g.beginPath(); g.arc(290 + Math.cos(-0.7) * 170, 330 + Math.sin(-0.7) * 170, 9, 0, TAU); g.fill();
  g.lineWidth = 0.8; g.beginPath(); g.moveTo(56, 84); g.lineTo(524, 84); g.stroke(); g.beginPath(); g.moveTo(56, 736 - 156 + 120); g.lineTo(524, 700); g.lineTo(524, 700); g.stroke();
  fl_T(g, FL_TXT.date, 56, 66, 13, ink, { a: 'left', f: FONT.mono, w: 500, ls: 3 }); fl_T(g, '01', 524, 66, 13, ink, { a: 'right', f: FONT.mono, w: 500, ls: 3 });
  fl_T(g, FL_TXT.title, 56, 618, 34, ink, { a: 'left', w: 500, ls: 6 }); fl_T(g, FL_TXT.en, 56, 646, 11, ink, { a: 'left', w: 500, ls: 8, f: FONT.mono });
  FL_TXT.lineup.forEach((s, i) => fl_T(g, s, 56, 724 + i * 22, 12, ink, { a: 'left', w: 400, ls: 3, f: i === 1 ? FONT.sans : FONT.mono }));
  fl_T(g, FL_TXT.venue, 524, 808, 11, ink, { a: 'right', w: 400, ls: 3 });
}

// 4 Memphis ---------------------------------------------------
function fl_zig(g, x, y, w, n, a) { g.beginPath(); g.moveTo(x, y); for (let i = 1; i <= n; i++) g.lineTo(x + w * i / n, y + (i % 2 ? -a : a)); }
function fl_squig(g, x, y, w, n, a) { g.beginPath(); g.moveTo(x, y); const d = w / n; for (let i = 0; i < n; i++) g.bezierCurveTo(x + d * i + d * 0.3, y + (i % 2 ? a : -a) * 1.6, x + d * (i + 1) - d * 0.3, y + (i % 2 ? a : -a) * 1.6, x + d * (i + 1), y); }
function fl_memphis(g) {
  const K = '#111', PK = '#ff7eb6', TL = '#25c9b3', YL = '#ffd23f', BL = '#3b6cf6', LV = '#b9a2ff';
  g.fillStyle = '#fff3d0'; g.fillRect(0, 0, 580, 820); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = K; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { g.beginPath(); g.arc(380 + i * 16, 36 + j * 16, 2.6, 0, TAU); g.fill(); }
  g.fillStyle = TL; g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.moveTo(-10, 140); g.lineTo(90, 30); g.lineTo(130, 190); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = PK; g.lineWidth = 9; fl_zig(g, 30, 220, 110, 6, 14); g.stroke(); g.strokeStyle = K; g.lineWidth = 3; fl_zig(g, 30, 220, 110, 6, 14); g.stroke();
  g.strokeStyle = BL; g.lineWidth = 8; fl_squig(g, 440, 560, 120, 4, 10); g.stroke();
  // circle
  g.fillStyle = YL; g.strokeStyle = K; g.lineWidth = 7; g.beginPath(); g.arc(290, 330, 168, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(290, 330, 168, 0, TAU); g.clip(); g.fillStyle = PK; g.beginPath(); g.arc(360, 280, 120, 0, TAU); g.fill(); g.lineWidth = 6; g.stroke();
  g.strokeStyle = K; g.lineWidth = 5; for (let i = -10; i < 14; i++) { g.beginPath(); g.moveTo(80 + i * 22, 520); g.lineTo(200 + i * 22, 400); g.stroke(); }
  g.fillStyle = BL; g.beginPath(); g.arc(230, 420, 62, 0, TAU); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(205 + i * 16, 395 + j * 16, 3.2, 0, TAU); g.fill(); } g.restore();
  g.lineWidth = 7; g.strokeStyle = K; g.beginPath(); g.arc(290, 330, 168, 0, TAU); g.stroke();
  g.fillStyle = LV; g.lineWidth = 5; g.beginPath(); g.arc(470, 480, 22, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = K; g.lineWidth = 6; g.beginPath(); g.moveTo(100, 500); g.lineTo(100, 530); g.moveTo(85, 515); g.lineTo(115, 515); g.stroke();
  g.fillStyle = TL; g.lineWidth = 5; g.beginPath(); g.moveTo(500, 150); g.lineTo(540, 230); g.lineTo(470, 220); g.closePath(); g.fill(); g.stroke();
  // header
  g.fillStyle = PK; g.beginPath(); g.roundRect(30, 38, 232, 46, 23); g.fill(); g.lineWidth = 5; g.stroke(); fl_T(g, FL_TXT.date, 146, 70, 22, K, { f: FONT.mono, w: 800 });
  // title banner
  g.save(); g.translate(290, 590); g.rotate(-0.04); g.fillStyle = K; g.fillRect(-256, -62 + 10, 520, 130); g.fillStyle = TL; g.fillRect(-264, -62, 520, 130); g.strokeStyle = K; g.lineWidth = 6; g.strokeRect(-264, -62, 520, 130);
  fl_T(g, FL_TXT.title, 4, 22, 84, PK, { w: 900, stroke: K, lw: 14 }); fl_T(g, FL_TXT.title, 0, 18, 84, '#fff', { w: 900, stroke: K, lw: 14 }); fl_T(g, FL_TXT.title, 0, 18, 84, '#fff', { w: 900 }); g.restore();
  g.fillStyle = K; g.beginPath(); g.roundRect(170, 636, 240, 34, 17); g.fill(); fl_T(g, FL_TXT.en, 290, 661, 24, YL, { ls: 8, w: 800, f: FONT.mono });
  [[PK, -0.03], [YL, 0.025], [LV, -0.02]].forEach(([c, rot], i) => { const y = 706 + i * 33; g.save(); g.translate(290, y); g.rotate(rot); g.fillStyle = K; g.fillRect(-146 + 6, -14 + 6, 292, 30); g.fillStyle = c; g.fillRect(-146, -14, 292, 30); g.lineWidth = 4; g.strokeStyle = K; g.strokeRect(-146, -14, 292, 30); fl_T(g, FL_TXT.lineup[i], 0, 7, 19, K, { ls: 4, w: 800 }); g.restore(); });
  fl_T(g, FL_TXT.venue, 290, 810, 16, K, { ls: 3, w: 800 });
}

// 5 neumorphism -----------------------------------------------
function fl_neu(g, path, o = {}) {
  const bg = '#e0e5ec', d = o.d ?? 12, b = o.b ?? 24, L = 'rgba(255,255,255,.95)', D = 'rgba(163,177,198,.75)';
  g.save();
  if (!o.inset) { g.fillStyle = o.fill || bg; fl_sh(g, L, b, -d, -d); g.beginPath(); path(); g.fill(); fl_sh(g, D, b, d, d); g.beginPath(); path(); g.fill(); fl_noSh(g); g.beginPath(); path(); g.fill(); }
  else { g.fillStyle = bg; g.beginPath(); path(); g.fill(); g.clip(); g.fillStyle = '#000';
    fl_sh(g, D, b, d, d); g.beginPath(); g.rect(-400, -400, 1400, 1600); path(); g.fill('evenodd'); fl_sh(g, L, b, -d, -d); g.beginPath(); g.rect(-400, -400, 1400, 1600); path(); g.fill('evenodd'); }
  g.restore();
}
function fl_neumo(g) {
  const bg = '#e0e5ec', ink = '#8190a5', ac = '#6d8dff';
  g.fillStyle = bg; g.fillRect(0, 0, 580, 820);
  fl_neu(g, () => g.roundRect(30, 38, 236, 46, 23), { inset: true, d: 4, b: 8 }); fl_T(g, FL_TXT.date, 148, 69, 21, ink, { f: FONT.mono, w: 700 });
  fl_neu(g, () => g.arc(290, 330, 170, 0, TAU), { d: 16, b: 32 });
  fl_neu(g, () => g.arc(290, 330, 122, 0, TAU), { inset: true, d: 12, b: 24 });
  [0.4, 0.7, 1, 0.8, 0.5].forEach((h, i) => { const x = 236 + i * 27, hh = 26 + h * 90; fl_neu(g, () => g.roundRect(x - 9, 330 - hh / 2, 18, hh, 9), { d: 4, b: 8 }); });
  g.fillStyle = fl_lin(g, 0, 250, 0, 410, [[0, '#8fa8ff'], [1, '#5f7cf0']]); g.beginPath(); g.arc(290, 330, 10, 0, TAU); g.fill();
  const tx = (s, x, y, size, o = {}) => { fl_T(g, s, x - 2, y - 2, size, '#fff', o); fl_T(g, s, x + 2, y + 2, size, 'rgba(150,165,190,.9)', o); fl_T(g, s, x, y, size, '#d6dce6', o); fl_T(g, s, x, y, size, ink, { ...o }); };
  tx(FL_TXT.title, 290, 612, 80, { w: 900 }); fl_T(g, FL_TXT.en, 290, 658, 24, ink, { f: FONT.mono, ls: 12, w: 700 });
  FL_TXT.lineup.forEach((s, i) => { const y = 704 + i * 34; fl_neu(g, () => g.roundRect(130, y - 15, 320, 30, 15), i === 1 ? { inset: true, d: 5, b: 10 } : { d: 5, b: 10 }); fl_T(g, s, 290, y + 7, 17, i === 1 ? ac : ink, { ls: 4 }); });
  fl_T(g, FL_TXT.venue, 290, 811, 15, ink, { ls: 4, w: 600 });
}

// 6 glassmorphism ---------------------------------------------
function fl_glassBase(g) {
  g.fillStyle = fl_lin(g, -80, -80, 660, 900, [[0, '#4a2bd8'], [0.5, '#7b3fe4'], [1, '#1fa2ff']]); g.fillRect(-80, -80, 740, 980);
  for (const [x, y, r, a, b] of [[130, 150, 120, '#ffb347', '#ff5f6d'], [470, 250, 130, '#ff5fd2', '#a855ff'], [90, 520, 110, '#27e1c1', '#1fa2ff'], [450, 640, 100, '#ffe66d', '#ff9a5a'], [300, 140, 50, '#fff', '#ffd0f6'], [510, 60, 40, '#7fffd4', '#27e1c1']]) { g.fillStyle = fl_lin(g, x - r, y - r, x + r, y + r, [[0, a], [1, b]]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
}
function fl_glass(g) {
  const PAD = 80, [bc, bx, s] = fl_off(g, 580 + PAD * 2, 820 + PAD * 2); bx.translate(PAD, PAD); fl_glassBase(bx);
  const [blc, bl] = fl_off(g, 580 + PAD * 2, 820 + PAD * 2);
  if ('filter' in bl) { bl.filter = `blur(${14 * s}px)`; bl.setTransform(1, 0, 0, 1, 0, 0); bl.drawImage(bc, 0, 0); bl.filter = 'none'; }
  else { const k = 10, [sc2, sx2] = canvas2d(Math.ceil(bc.width / k), Math.ceil(bc.height / k)); sx2.imageSmoothingQuality = 'high'; sx2.drawImage(bc, 0, 0, sc2.width, sc2.height); bl.setTransform(1, 0, 0, 1, 0, 0); bl.imageSmoothingEnabled = true; bl.drawImage(sc2, 0, 0, bc.width, bc.height); }
  g.save(); g.drawImage(bc, PAD * s, PAD * s, 580 * s, 820 * s, 0, 0, 580, 820); g.restore();
  const panel = (path, tint = 0.22) => {
    g.save(); fl_sh(g, 'rgba(10,0,60,.35)', 34, 0, 14); g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); path(); g.fill(); g.restore(); fl_noSh(g);
    g.save(); g.beginPath(); path(); g.clip(); g.drawImage(blc, PAD * s, PAD * s, 580 * s, 820 * s, 0, 0, 580, 820);
    g.fillStyle = fl_lin(g, 0, 0, 580, 820, [[0, `rgba(255,255,255,${tint + 0.12})`], [1, `rgba(255,255,255,${tint * 0.4})`]]); g.fillRect(0, 0, 580, 820);
    const rr = rng(2); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 500; i++) g.fillRect(rr() * 580, rr() * 820, 1, 1); g.restore();
    g.save(); g.lineWidth = 1.6; g.strokeStyle = fl_lin(g, 0, 0, 580, 820, [[0, 'rgba(255,255,255,.95)'], [0.5, 'rgba(255,255,255,.15)'], [1, 'rgba(255,255,255,.6)']]); g.beginPath(); path(); g.stroke(); g.restore();
  };
  panel(() => g.roundRect(30, 38, 236, 46, 23)); fl_T(g, FL_TXT.date, 148, 69, 21, '#fff', { f: FONT.mono, w: 700 });
  panel(() => g.arc(290, 330, 170, 0, TAU), 0.18);
  g.save(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(290, 330, 120, 0, TAU); g.stroke(); g.beginPath(); g.arc(290, 330, 70, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(290, 330, 10, 0, TAU); g.fill(); g.restore();
  panel(() => g.roundRect(30, 538, 520, 140, 28)); fl_T(g, FL_TXT.title, 290, 612, 82, '#fff', { w: 800 }); fl_T(g, FL_TXT.en, 290, 658, 24, 'rgba(255,255,255,.85)', { f: FONT.mono, ls: 12 });
  panel(() => g.roundRect(30, 690, 520, 100, 24), 0.16); FL_TXT.lineup.forEach((s, i) => fl_T(g, s, 290, 722 + i * 29, 19, '#fff', { ls: 5, w: 600 }));
  fl_T(g, FL_TXT.venue, 290, 810, 15, 'rgba(255,255,255,.9)', { ls: 4 });
}

// 7 claymorphism ----------------------------------------------
function fl_clay(g, path, col, o = {}) {
  const hi = o.hi || 'rgba(255,255,255,.9)', dk = o.dk || 'rgba(120,60,140,.38)';
  g.save(); fl_sh(g, o.sh || 'rgba(110,70,160,.35)', o.sb ?? 38, 0, o.so ?? 20); g.fillStyle = col; g.beginPath(); path(); g.fill(); g.restore(); fl_noSh(g);
  g.save(); g.beginPath(); path(); g.clip();
  g.fillStyle = col; g.fillRect(-400, -400, 1400, 1600);
  g.fillStyle = fl_lin(g, 0, o.y0 ?? 0, 580, (o.y0 ?? 0) + (o.h ?? 300), [[0, 'rgba(255,255,255,.35)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(90,40,120,.22)']]); g.fillRect(-400, -400, 1400, 1600);
  g.fillStyle = '#000'; const inner = (c, ox, oy, b) => { fl_sh(g, c, b, ox, oy); g.beginPath(); g.rect(-400, -400, 1400, 1600); path(); g.fill('evenodd'); };
  inner(dk, -(o.k ?? 8), -(o.k ?? 8) * 1.2, o.ib ?? 16); inner(hi, o.k ?? 8, (o.k ?? 8) * 1.1, o.ib ?? 14); g.restore();
}
function fl_claym(g) {
  g.fillStyle = fl_lin(g, 0, 0, 580, 820, [[0, '#f3e6fb'], [1, '#e2ecfb']]); g.fillRect(0, 0, 580, 820);
  const ink = '#5a3f86';
  fl_clay(g, () => g.roundRect(30, 38, 236, 48, 24), '#ffe08a', { sb: 14, so: 8, k: 4, ib: 8 }); fl_T(g, FL_TXT.date, 148, 70, 21, ink, { f: FONT.mono, w: 800 });
  fl_clay(g, () => g.arc(290, 330, 168, 0, TAU), '#ffa9c6', { y0: 160, h: 340, k: 16, ib: 30, sb: 50, so: 28 });
  fl_clay(g, () => g.arc(420, 205, 50, 0, TAU), '#9fe6d0', { y0: 155, h: 100, k: 7, ib: 12, sb: 24, so: 12 });
  fl_clay(g, () => g.arc(190, 420, 38, 0, TAU), '#ffe08a', { y0: 380, h: 80, k: 6, ib: 10, sb: 20, so: 10 });
  fl_clay(g, () => g.roundRect(256, 250, 70, 150, 35), '#a9c8ff', { y0: 250, h: 150, k: 8, ib: 14, sb: 24, so: 12 });
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(228, 238, 34, 18, -0.6, 0, TAU); g.fill();
  fl_clay(g, () => g.roundRect(30, 534, 520, 146, 73), '#b8e8d4', { y0: 534, h: 146, k: 10, ib: 18, sb: 40, so: 22 });
  fl_T(g, FL_TXT.title, 290, 613, 80, 'rgba(255,255,255,.9)', { w: 900 }); fl_T(g, FL_TXT.title, 290, 611, 80, ink, { w: 900 }); fl_T(g, FL_TXT.en, 290, 658, 24, ink, { f: FONT.mono, w: 800, ls: 12 });
  [['#ffd0dc'], ['#cfe0ff'], ['#ffe9a8']].forEach(([c], i) => { const y = 706 + i * 35; fl_clay(g, () => g.roundRect(120, y - 14, 340, 28, 14), c, { y0: y - 14, h: 28, k: 4, ib: 8, sb: 18, so: 8 }); fl_T(g, FL_TXT.lineup[i], 290, y + 6, 17, ink, { ls: 4 }); });
  fl_T(g, FL_TXT.venue, 290, 812, 15, ink, { ls: 4, w: 700 });
}

// 8 pixel art -------------------------------------------------
function fl_pix(g) {
  const PX = 4, GW = Math.ceil(580 / PX), GH = Math.ceil(820 / PX);
  const pal = ['#0f0b24', '#241b5c', '#4a2f8f', '#8a3ea6', '#e0457b', '#ff8a5c', '#ffd166', '#fff3b0', '#2ec4b6', '#1b7f8a', '#ffffff', '#9aa5d1', '#5b6aa8', '#3a3f78', '#f28ab2', '#06d6a0'];
  const [c, x] = canvas2d(GW, GH); const P = (i, a, b, w = 1, h = 1) => { x.fillStyle = pal[i]; x.fillRect(a, b, w, h); };
  const bayer = [[0, 2], [3, 1]];
  const band = (y, bands) => { for (let i = 0; i < bands.length - 1; i++) { const [y0, c0] = bands[i], [y1, c1] = bands[i + 1]; if (y < y1) { const f = (y - y0) / (y1 - y0); return [c0, c1, f]; } } return [bands[bands.length - 1][1], bands[bands.length - 1][1], 0]; };
  const sky = [[0, 0], [21, 1], [51, 2], [78, 3], [105, 4], [125, 13]]; const HZ = 125;
  for (let yy = 0; yy < GH; yy++) for (let xx = 0; xx < GW; xx++) { const [c0, c1, f] = band(yy, sky); P(f * 4 > bayer[yy & 1][xx & 1] ? c1 : c0, xx, yy); }
  const r = rng(4); for (let i = 0; i < 70; i++) { const sx = (r() * GW) | 0, sy = (r() * 60) | 0; P(r() < 0.3 ? 10 : 11, sx, sy); }
  const cx = 72, cy = 82, R = 42; const sun = [[cy - R, 7], [cy - 17, 6], [cy + 6, 5], [cy + R, 4]];
  for (let yy = cy - R; yy <= cy + R; yy++) { const dy = yy - cy, hw = Math.floor(Math.sqrt(R * R - dy * dy)); const q = yy - cy - 9; const cut = q > 0 && (q % 7) > (4 - q / 9); if (cut || yy > HZ) continue; for (let xx = cx - hw; xx <= cx + hw; xx++) { const [c0, c1, f] = band(yy, sun); P(f * 4 > bayer[yy & 1][xx & 1] ? c1 : c0, xx, yy); } }
  for (let a = 0; a < 900; a++) { const t = a / 900 * TAU, xx = Math.round(cx + Math.cos(t) * (R + 2)), yy = Math.round(cy + Math.sin(t) * (R + 2)); if (yy < HZ && ((xx + yy) & 1) === 0) P(10, xx, yy); }
  let bx = 0; while (bx < GW) { const w = 5 + ((r() * 8) | 0), h = (10 + ((r() * 32) | 0) * (0.4 + 0.6 * Math.sin(bx / 11) ** 2)) | 0; P(0, bx, HZ - h, w, h + 80); for (let wy = HZ - h + 2; wy < HZ - 1; wy += 3) for (let wx = bx + 1; wx < bx + w - 1; wx += 2) if (r() < 0.3) P(r() < 0.5 ? 6 : 8, wx, wy); bx += w + (r() < 0.4 ? 1 : 0); }
  P(0, 0, HZ, GW, GH); for (let xx = 0; xx < GW; xx += 2) P(4, xx, HZ);
  const tc = document.createElement('canvas'); tc.width = GW; tc.height = 40; const tx = tc.getContext('2d', { willReadFrequently: true });
  const stamp = (s, cxp, yb, size, ci, o = {}) => { tx.clearRect(0, 0, GW, 40); tx.font = `${o.w || 700} ${size}px ${o.f || FONT.sans}`; tx.textAlign = o.a || 'center'; tx.fillStyle = '#000'; tx.letterSpacing = (o.ls || 0) + 'px'; tx.fillText(s, cxp, 30); tx.letterSpacing = '0px';
    const d = tx.getImageData(0, 0, GW, 40).data;
    for (let pass = 0; pass < 2; pass++) { if (pass === 0 && o.sh === undefined) continue; for (let yy = 0; yy < 40; yy++) for (let xx = 0; xx < GW; xx++) if (d[(yy * GW + xx) * 4 + 3] > 110) P(pass ? ci : o.sh, xx + (pass ? 0 : 1), yb - 30 + yy + (pass ? 0 : 1)); } };
  stamp(FL_TXT.date, 8, 18, 12, 7, { a: 'left', f: FONT.mono, sh: 0 });
  stamp(FL_TXT.title, GW / 2, 152, 26, 10, { sh: 4, ls: 1 });
  stamp(FL_TXT.en, GW / 2, 164, 11, 8, { f: FONT.mono, ls: 3, w: 800 });
  FL_TXT.lineup.forEach((s, i) => stamp(s, GW / 2, 176 + i * 9, 8, i === 1 ? 6 : 14, { f: i === 1 ? FONT.sans : FONT.mono, w: 800 }));
  stamp(FL_TXT.venue, GW / 2, 202, 8, 11, {});
  for (let xx = 0; xx < GW; xx++) { P(10, xx, 0); P(10, xx, GH - 1); } for (let yy = 0; yy < GH; yy++) { P(10, 0, yy); P(10, GW - 1, yy); }
  g.save(); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, GW * PX, GH * PX); g.restore();
}

// 9 pop art ---------------------------------------------------
function fl_burst(g, cx, cy, rx, ry, n, k) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, f = i % 2 ? k : 1; g.lineTo(cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f); } g.closePath(); }
function fl_pop(g) {
  const K = '#0b0b0b', RD = '#e8312b', YL = '#ffd60a', BL = '#1e63c8', PK = '#ffb3c8';
  g.fillStyle = YL; g.fillRect(0, 0, 580, 820);
  const dots = (cx0, cy0, w, h, sp, fn, col) => { g.fillStyle = col; for (let j = 0; j * sp * 0.866 < h + sp; j++) for (let i = 0; i * sp < w + sp; i++) { const x = cx0 + i * sp + (j & 1 ? sp / 2 : 0), y = cy0 + j * sp * 0.866, rr = fn(x, y); if (rr > 0.3) { g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill(); } } };
  dots(0, 0, 580, 820, 14, (x, y) => 3.6 * clamp(1.15 - y / 900, 0.25, 1), RD);
  // circle w/ halftone
  g.save(); g.fillStyle = BL; g.beginPath(); g.arc(290, 330, 168, 0, TAU); g.fill(); g.clip();
  dots(100, 120, 400, 440, 11, (x, y) => { const d = Math.hypot(x - 230, y - 260) / 330; return clamp(d * 6 - 0.6, 0, 5.2); }, '#0a2f78');
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(228, 238, 70, 38, -0.6, 0, TAU); g.fill();
  dots(150, 180, 160, 120, 8, (x, y) => 1.6, BL); g.restore();
  g.fillStyle = RD; fl_burst(g, 430, 160, 62, 58, 12, 0.62); g.fill(); g.lineWidth = 5; g.strokeStyle = K; g.lineJoin = 'miter'; g.stroke(); fl_T(g, 'POP!', 430, 172, 30, '#fff', { w: 900, stroke: K, lw: 7 }); fl_T(g, 'POP!', 430, 172, 30, '#fff', { w: 900 });
  g.lineWidth = 10; g.strokeStyle = K; g.beginPath(); g.arc(290, 330, 168, 0, TAU); g.stroke();
  // date balloon
  g.fillStyle = K; g.beginPath(); g.roundRect(36, 44, 252, 52, 14); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(30, 38, 252, 52, 14); g.moveTo(80, 90); g.lineTo(66, 118); g.lineTo(110, 90); g.fill(); g.lineWidth = 5; g.stroke(); fl_T(g, FL_TXT.date, 156, 73, 24, K, { f: FONT.mono, w: 900 });
  // burst title
  g.save(); g.translate(8, 8); g.fillStyle = K; fl_burst(g, 290, 590, 288, 82, 16, 0.78); g.fill(); g.restore();
  g.fillStyle = '#fff'; fl_burst(g, 290, 590, 288, 82, 16, 0.78); g.fill(); g.lineWidth = 6; g.stroke();
  fl_T(g, FL_TXT.title, 297, 618, 78, K, { w: 900, stroke: K, lw: 14 }); fl_T(g, FL_TXT.title, 290, 611, 78, RD, { w: 900, stroke: K, lw: 12 }); fl_T(g, FL_TXT.title, 290, 611, 78, RD, { w: 900 });
  g.fillStyle = K; g.fillRect(150, 640, 280, 36); fl_T(g, FL_TXT.en, 290, 667, 26, YL, { w: 900, ls: 8 });
  [[RD, '#fff'], [BL, '#fff'], [PK, K]].forEach(([c, t], i) => { const y = 692 + i * 34; g.fillStyle = K; g.fillRect(100 + 5, y + 5, 380, 30); g.fillStyle = c; g.fillRect(100, y, 380, 30); g.lineWidth = 4; g.strokeStyle = K; g.strokeRect(100, y, 380, 30); fl_T(g, FL_TXT.lineup[i], 290, y + 23, 20, t, { w: 900, ls: 4 }); });
  fl_T(g, FL_TXT.venue, 290, 812, 15, K, { w: 900, ls: 3 });
}

const FL_STY = [
  { base: '#07061a', shc: 'rgba(255,43,214,.55)', shb: 70, soy: 0, bd: fl_bdGrad('#030210', '#1a0636', (g) => { g.strokeStyle = 'rgba(0,240,255,.07)'; for (let i = 0; i < 1200; i += 40) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 900); g.stroke(); } for (let j = 0; j < 900; j += 40) { g.beginPath(); g.moveTo(0, j); g.lineTo(1200, j); g.stroke(); } }), po: fl_cyber },
  { base: '#1b0b4a', shc: 'rgba(30,10,90,.6)', shb: 60, bd: fl_bdGrad('#ff9ad9', '#7fd8ff'), po: fl_vapor },
  { base: '#59b7ff', shc: 'rgba(30,70,180,.4)', shb: 50, bd: fl_bdGrad('#e5f3ff', '#f4e0ff', (g) => { for (const [x, y, r] of [[160, 140, 90], [1040, 780, 120], [90, 740, 60], [1100, 120, 70]]) { fl_blob(g, x, y, r, x, 'rgba(255,255,255,.6)'); } }), po: fl_y2k },
  { base: '#f5f3ee', shc: 'rgba(0,0,0,.18)', shb: 60, bd: fl_bdGrad('#e6e3dc', '#dedbd3'), po: fl_mini },
  { base: '#fff3d0', shc: '#111', shb: 0, sox: 16, soy: 16, bd: (g) => { g.fillStyle = '#ff7eb6'; g.fillRect(0, 0, 1200, 900); g.fillStyle = 'rgba(17,17,17,.9)'; for (let i = 0; i < 75; i++) for (let j = 0; j < 56; j++) { g.beginPath(); g.arc(8 + i * 16, 8 + j * 16, 2, 0, TAU); g.fill(); } }, po: fl_memphis },
  { base: '#e0e5ec', shc: 'rgba(163,177,198,.7)', shb: 50, bd: fl_bdGrad('#dfe4eb', '#d6dce5'), po: fl_neumo },
  { base: '#4a2bd8', shc: 'rgba(20,0,80,.5)', shb: 60, bd: (g) => { g.fillStyle = fl_lin(g, 0, 0, 1200, 900, [[0, '#2a1a8a'], [1, '#0e5fa8']]); g.fillRect(0, 0, 1200, 900); for (const [x, y, r, c] of [[170, 200, 150, '#ff5fd2'], [1020, 700, 190, '#27e1c1'], [1050, 150, 100, '#ffb347']]) { g.fillStyle = fl_rad(g, x, y, 0, x, y, r, [[0, c], [1, 'rgba(0,0,0,0)']]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }, po: fl_glass },
  { base: '#f3e6fb', shc: 'rgba(110,70,160,.4)', shb: 70, soy: 30, bd: fl_bdGrad('#ead8f8', '#d4e3f9'), po: fl_claym },
  { base: '#0f0b24', shc: 'rgba(0,0,0,.6)', shb: 0, sox: 14, soy: 14, bd: (g) => { g.fillStyle = '#1b1b3a'; g.fillRect(0, 0, 1200, 900); g.fillStyle = '#262650'; for (let j = 0; j < 900; j += 24) for (let i = (j / 24 & 1) * 24; i < 1200; i += 48) g.fillRect(i, j, 24, 24); }, po: fl_pix },
  { base: '#ffd60a', shc: '#0b0b0b', shb: 0, sox: 14, soy: 14, bd: (g) => { g.fillStyle = '#e8312b'; g.fillRect(0, 0, 1200, 900); g.fillStyle = 'rgba(11,11,11,.35)'; for (let j = 0; j < 70; j++) for (let i = 0; i < 52; i++) { g.beginPath(); g.arc(i * 24 + (j & 1 ? 12 : 0), j * 13, 4, 0, TAU); g.fill(); } }, po: fl_pop },
];
REG.gstyle = FL_STY.map((S) => ({ draw: (g) => fl_poster(g, S), anim: false }));
