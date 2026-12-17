// ---------- 43 gmotion: 平面動效 · one motion-spec sheet, only the motion changes (kind 2d) ----------
// Layout (logical 1200×900): header strip · stage (same coral square) · displacement–time graph with synced playhead.
const gm_P = 3.6, gm_T0 = 0.35;
const gm_K = { co: '#ff6b57', ink: '#1e1b18', ink2: '#6c655b', ink3: '#a39b8f', paper: '#efe9df', stage: '#f9f6f0', ph: '#ddd5c8' };
const gm_SQ = 112, gm_A = 260, gm_B = 900, gm_TY = 322;
const gm_SG = { x0: 48, y0: 80, x1: 1152, y1: 596 };
const gm_G = { x0: 150, x1: 1104, y0: 676, y1: 836 };
const gm_c01 = (x) => clamp(x, 0, 1);
const gm_eo3 = (x) => 1 - Math.pow(1 - gm_c01(x), 3);
function gm_bez(x1, y1, x2, y2) { // CSS cubic-bezier timing function (Newton + bisection)
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (s) => ((ax * s + bx) * s + cx) * s, Y = (s) => ((ay * s + by) * s + cy) * s, dX = (s) => (3 * ax * s + 2 * bx) * s + cx;
  return (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let s = x; for (let i = 0; i < 8; i++) { const e = X(s) - x, d = dX(s); if (Math.abs(e) < 1e-6 || Math.abs(d) < 1e-6) break; s -= e / d; }
    if (!(s >= 0 && s <= 1) || Math.abs(X(s) - x) > 1e-5) { let lo = 0, hi = 1; s = x; for (let i = 0; i < 40; i++) { if (X(s) < x) lo = s; else hi = s; s = (lo + hi) / 2; } }
    return Y(s);
  };
}
const gm_ezIO = gm_bez(0.42, 0, 0.58, 1), gm_ezFlip = gm_bez(0.645, 0.045, 0.355, 1);
// underdamped step response kernel: e^(−ζω s)(cos ω_d s + ζω/ω_d · sin ω_d s), =1 at s=0 with zero slope
function gm_damp(s, zw, wd) { return s <= 0 ? 1 : Math.exp(-zw * s) * (Math.cos(wd * s) + zw / wd * Math.sin(wd * s)); }

// ---- the ten motions (t in seconds within the loop) ----
const gm_el = (t) => 1 - gm_damp(t - gm_T0, 4.5, 10);                                   // elastic-out
const gm_inV0 = 1 / 0.75, gm_inTau = 0.5;
const gm_in = (t) => { const s = t - gm_T0; if (s <= 0) return 0; if (s < 0.25) return gm_inV0 * s; return gm_inV0 * 0.25 + gm_inV0 * gm_inTau * (1 - Math.exp(-(s - 0.25) / gm_inTau)); };
const gm_inv = (t) => { const s = t - gm_T0; if (s <= 0) return 0; if (s < 0.25) return 1; return Math.exp(-(s - 0.25) / gm_inTau); }; // v / v0
const gm_lin = (t) => gm_c01((t - gm_T0) / 1.8), gm_eio = (t) => gm_ezIO(gm_lin(t));
const gm_spRel = 0.75, gm_spY0 = 110;
const gm_sp = (t) => t < gm_spRel ? gm_ezIO(gm_c01(t / 0.55)) : gm_damp(t - gm_spRel, 2.5, 9.682); // ΔL / 110 px
const gm_stg = (i) => (t) => gm_eo3((t - gm_T0 - 0.1 * i) / 0.6);
const gm_px = (t) => gm_ezIO(gm_c01((t - gm_T0) / 2.0));
const gm_mgV = 230, gm_mgR = 170, gm_mgD = gm_B - gm_A, gm_mgTc = gm_T0 + (gm_mgD - gm_mgR) / gm_mgV;
const gm_back = (u) => { const c1 = 1.4, c3 = c1 + 1; u = gm_c01(u); return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const gm_mg = (t) => { const s = t - gm_T0; if (s <= 0) return 0; if (t < gm_mgTc) return gm_mgV * s / gm_mgD; return ((gm_mgD - gm_mgR) + gm_mgR * gm_back((t - gm_mgTc) / 0.24)) / gm_mgD; };
const gm_rpR = 430, gm_rp = (k) => (t) => { const u = gm_c01((t - gm_T0 - 0.35 * k) / 2.2); return 1 - Math.pow(1 - u, 1.8); };
const gm_skL = 2.45, gm_skShim = (t) => t >= gm_skL ? NaN : (t % 1.2) / 1.2, gm_skC = (t) => gm_c01((t - gm_skL) / 0.35);
const gm_pf = (t) => gm_ezFlip(gm_c01((t - gm_T0) / 1.5));

// ---- paper, header, stage frame ----
let gm_grainC = null;
function gm_grain() {
  if (!gm_grainC) { const [c, g] = canvas2d(256, 256), r = rng(43); for (let i = 0; i < 2400; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.18)' : 'rgba(90,70,50,.06)'; g.fillRect(r() * 256, r() * 256, 1 + r() * 1.4, 1 + r() * 1.4); } gm_grainC = c; }
  return gm_grainC;
}
function gm_txt(g, s, x, y, size, { w = 500, c = gm_K.ink, al = 'left', f = FONT.mono, bl = 'alphabetic' } = {}) { g.font = `${w} ${size}px ${f}`; g.fillStyle = c; g.textAlign = al; g.textBaseline = bl; g.fillText(s, x, y); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
function gm_paper(g) {
  g.fillStyle = gm_K.paper; g.fillRect(0, 0, 1200, 900);
  g.fillStyle = g.createPattern(gm_grain(), 'repeat'); g.fillRect(0, 0, 1200, 900);
  g.lineWidth = 1;
  for (const major of [0, 1]) {
    g.strokeStyle = major ? 'rgba(80,60,40,.07)' : 'rgba(80,60,40,.035)'; g.beginPath();
    for (let x = 24; x < 1200; x += 24) if ((x % 120 === 0) === !!major) { g.moveTo(x, 0); g.lineTo(x, 900); }
    for (let y = 24; y < 900; y += 24) if ((y % 120 === 0) === !!major) { g.moveTo(0, y); g.lineTo(1200, y); }
    g.stroke();
  }
}
function gm_head(g, j, d, t) {
  g.fillStyle = gm_K.co; g.fillRect(48, 34, 18, 18);
  gm_txt(g, `MS-${String(j + 1).padStart(2, '0')}`, 80, 51, 22, { w: 700 });
  gm_txt(g, d.en, 160, 51, 22, { c: gm_K.ink2 });
  gm_txt(g, `t ${t.toFixed(2)} s`, 1010, 51, 22, { w: 700, al: 'right' });
  gm_txt(g, `/ ${gm_P.toFixed(1)} s 循環`, 1152, 51, 20, { c: gm_K.ink2, al: 'right', f: FONT.sans });
  const p = t / gm_P; g.fillStyle = 'rgba(30,27,24,.10)'; g.fillRect(48, 64, 1104, 3); g.fillStyle = gm_K.ink; g.fillRect(48, 64, 1104 * p, 3);
}
function gm_frame(g) {
  const { x0, y0, x1, y1 } = gm_SG;
  g.save(); g.shadowColor = 'rgba(70,45,20,.12)'; g.shadowBlur = 22; g.shadowOffsetY = 6; g.fillStyle = gm_K.stage; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.restore();
  g.fillStyle = 'rgba(70,55,40,.16)';
  for (let x = x0 + 46; x < x1 - 10; x += 46) for (let y = y0 + 43; y < y1 - 10; y += 43) g.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
  g.strokeStyle = 'rgba(40,30,20,.18)'; g.lineWidth = 1.2; g.strokeRect(x0 + 0.5, y0 + 0.5, x1 - x0 - 1, y1 - y0 - 1);
}

// ---- stage helpers ----
function gm_sq(g, cx, cy, { a = 1, s = 1, sh = 1, c = gm_K.co } = {}) {
  const h = gm_SQ * s / 2; g.save(); g.globalAlpha = a;
  if (sh) { g.shadowColor = c === gm_K.co ? `rgba(170,60,35,${0.3 * sh})` : `rgba(60,50,40,${0.22 * sh})`; g.shadowBlur = 28; g.shadowOffsetY = 12; }
  g.fillStyle = c; roundRect(g, cx - h, cy - h, 2 * h, 2 * h, 12 * s); g.fill(); g.restore();
}
function gm_echo(g, f, t, cy, toX, col = '255,107,87') { // onion-skin outlines every 60 ms
  const xn = toX(f(t));
  for (let k = 5; k >= 1; k--) {
    const x = toX(f(t - k * 0.06)); if (Math.abs(x - xn) < 4) continue;
    g.strokeStyle = `rgba(${col},${0.42 - k * 0.07})`; g.lineWidth = 2; roundRect(g, x - gm_SQ / 2, cy - gm_SQ / 2, gm_SQ, gm_SQ, 12); g.stroke();
  }
}
function gm_track(g, y, f, toX, t1, { a = 'A', b = 'B' } = {}) { // baseline + frame-spacing ticks (one per 1/12 s)
  g.strokeStyle = gm_K.ink; g.lineWidth = 2.2; g.beginPath(); g.moveTo(gm_A - 70, y); g.lineTo(gm_B + 70, y); g.stroke();
  g.beginPath(); for (const x of [gm_A, gm_B]) { g.moveTo(x, y - 10); g.lineTo(x, y + 10); } g.stroke();
  gm_txt(g, a, gm_A, y + 36, 20, { w: 700, al: 'center' }); gm_txt(g, b, gm_B, y + 36, 20, { w: 700, al: 'center' });
  if (!f) return;
  g.strokeStyle = 'rgba(255,107,87,.85)'; g.lineWidth = 2; g.beginPath();
  for (let s = gm_T0; s <= t1; s += 1 / 12) { const x = toX(f(s)); g.moveTo(x, y - 2); g.lineTo(x, y - 12); }
  g.stroke();
}
function gm_touch(g, x, y, a) { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(30,27,24,.16)'; g.beginPath(); g.arc(x, y, 30, 0, TAU); g.fill(); g.strokeStyle = 'rgba(30,27,24,.45)'; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(30,27,24,.55)'; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); g.restore(); }
function gm_dash(g, x0, y0, x1, y1, c = gm_K.ink3, w = 1.5, d = [7, 6]) { g.save(); g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore(); }
function gm_arrow(g, x0, y, x1, c = gm_K.ink, w = 2.5) { if (Math.abs(x1 - x0) < 6) return; const s = Math.sign(x1 - x0); g.strokeStyle = c; g.fillStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1 - s * 10, y); g.stroke(); g.beginPath(); g.moveTo(x1, y); g.lineTo(x1 - s * 14, y - 7); g.lineTo(x1 - s * 14, y + 7); g.closePath(); g.fill(); }
const gm_toX = (v) => gm_A + (gm_B - gm_A) * v;

// ---- graph ----
function gm_graph(g, d, t) {
  const { x0, x1, y0, y1 } = gm_G, X = (s) => x0 + s / gm_P * (x1 - x0), Y = (v) => y1 - (v - d.lo) / (d.hi - d.lo) * (y1 - y0);
  gm_txt(g, d.gt || '位移 – 時間曲線', 48, 644, 22, { w: 700, f: FONT.sans });
  gm_txt(g, d.note, x1, 644, 20, { c: gm_K.ink2, al: 'right' });
  g.fillStyle = 'rgba(30,27,24,.85)'; g.fillRect(48, 658, 1104, 1.5);
  // grid + axes
  g.strokeStyle = 'rgba(60,45,30,.10)'; g.lineWidth = 1; g.beginPath();
  for (let s = 0.5; s < gm_P; s += 0.5) { g.moveTo(X(s), y0 - 4); g.lineTo(X(s), y1); }
  g.stroke();
  for (const [v, lab, solid] of d.refs) {
    if (solid) { g.strokeStyle = 'rgba(30,27,24,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); g.stroke(); }
    else gm_dash(g, x0, Y(v), x1, Y(v), 'rgba(60,45,30,.32)', 1.2, [5, 6]);
    gm_txt(g, lab, x0 - 14, Y(v) + 7, 18, { c: gm_K.ink2, al: 'right', f: /[^\x00-\x7f]/.test(lab) ? FONT.sans : FONT.mono });
  }
  g.strokeStyle = gm_K.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0 - 8); g.lineTo(x0, y1); g.lineTo(x1 + 8, y1); g.stroke();
  for (let s = 0; s <= 3.51; s += 0.5) { g.beginPath(); g.moveTo(X(s), y1); g.lineTo(X(s), y1 + 7); g.stroke(); gm_txt(g, s > 3.4 ? '3.5 s' : s.toFixed(1), X(s), y1 + 28, 17, { c: gm_K.ink2, al: 'center' }); }
  d.ann?.(g, X, Y, t);
  // curves: travelled part solid, rest faint
  const N = 288;
  g.lineJoin = 'round'; g.lineCap = 'round';
  for (const c of d.curves) {
    const pts = []; for (let i = 0; i <= N; i++) { const s = i / N * gm_P, v = c.f(s); pts.push(Number.isFinite(v) ? [X(s), Y(v), v] : null); }
    const k = t / gm_P * N;
    g.strokeStyle = c.c || gm_K.ink; g.lineWidth = (c.w || 3.4) * 1.1; g.setLineDash(c.dash || []);
    for (const pass of [0, 1]) {
      g.globalAlpha = pass ? 1 : 0.2;
      if (c.fade && pass) { // stroke alpha follows (1 − value): farther = fainter
        for (let i = 0; i < N && i < k; i++) { const a = pts[i], b = pts[i + 1]; if (!a || !b) continue; g.globalAlpha = Math.max(0.1, 1 - a[2]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
        continue;
      }
      g.beginPath(); let pen = false;
      for (let i = 0; i <= N; i++) {
        if (pass && i > k) break;
        const p = pts[i]; if (!p || (c.jump && i && pts[i - 1] && p[2] < pts[i - 1][2] - 0.5)) { pen = false; if (!p) continue; }
        if (!pen) { g.moveTo(p[0], p[1]); pen = true; } else g.lineTo(p[0], p[1]);
      }
      if (pass && pen) { const v = c.f(t); if (Number.isFinite(v)) g.lineTo(X(t), Y(v)); }
      g.stroke();
    }
    g.globalAlpha = 1; g.setLineDash([]);
    if (c.lab) { const [s, txt, dx, dy, al] = c.lab; gm_txt(g, txt, X(s) + dx, Y(c.f(s)) + dy, 18, { c: c.lc || c.c || gm_K.ink, al: al || 'left', f: /[^\x00-\x7f]/.test(txt) ? FONT.sans : FONT.mono, w: 600 }); }
  }
  // playhead
  g.strokeStyle = 'rgba(255,107,87,.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X(t), y0 - 10); g.lineTo(X(t), y1); g.stroke();
  for (const c of d.curves) {
    if (c.dot === false) continue; const v = c.f(t); if (!Number.isFinite(v)) continue;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(X(t), Y(v), 9.5, 0, TAU); g.fill();
    g.fillStyle = c.dc || gm_K.co; g.beginPath(); g.arc(X(t), Y(v), 6.5, 0, TAU); g.fill();
  }
}

// ---- page-turn pages (rendered once, 2× for crisp detail view) ----
const gm_PW = 400, gm_PH = 430;
let gm_pages = null;
function gm_pageCanvases() {
  if (gm_pages) return gm_pages;
  const mk = (n, fn) => { const [c, g] = canvas2d(gm_PW * 2, gm_PH * 2); g.scale(2, 2); g.fillStyle = '#fbf8f2'; g.fillRect(0, 0, gm_PW, gm_PH); fn(g); gm_txt(g, n, n === '00' || n === '02' ? 34 : gm_PW - 34, gm_PH - 28, 16, { c: gm_K.ink3, al: n === '00' || n === '02' ? 'left' : 'right' }); return c; };
  const bars = (g, x, y, ws, h = 12, gap = 26) => { g.fillStyle = '#d9d2c6'; ws.forEach((w, i) => { roundRect(g, x, y + i * gap, w, h, 3); g.fill(); }); };
  gm_pages = [
    mk('00', (g) => { gm_txt(g, '序', 34, 82, 34, { w: 700, f: FONT.serif, c: gm_K.ink2 }); bars(g, 34, 120, [330, 320, 300, 330, 210]); bars(g, 34, 270, [330, 310, 330, 180]); }),
    mk('01', (g) => { g.fillStyle = gm_K.co; roundRect(g, 34, 40, gm_SQ, gm_SQ, 12); g.fill(); gm_txt(g, '第一章', 34, 206, 34, { w: 800, f: FONT.sans }); gm_txt(g, 'CHAPTER 01', 34, 236, 15, { c: gm_K.ink2 }); bars(g, 34, 266, [330, 320, 300, 330, 250, 320, 140]); }),
    mk('02', (g) => { gm_txt(g, '“', 34, 110, 90, { w: 700, f: FONT.serif, c: gm_K.co }); gm_txt(g, '動效只管時間。', 34, 150, 28, { w: 700, f: FONT.sans }); bars(g, 34, 196, [330, 310, 330, 300, 320, 330, 260, 300, 170]); }),
    mk('03', (g) => { gm_txt(g, '第二章', 34, 82, 34, { w: 800, f: FONT.sans }); gm_txt(g, 'CHAPTER 02', 34, 112, 15, { c: gm_K.ink2 }); bars(g, 34, 140, [330, 300, 320, 220]); g.fillStyle = gm_K.co; roundRect(g, gm_PW - 34 - gm_SQ, 270, gm_SQ, gm_SQ, 12); g.fill(); bars(g, 34, 274, [180, 170, 180, 150]); }),
  ];
  return gm_pages;
}

// ---- term specs ----
const gm_ax01 = [[0, 'A', true], [1, 'B']];
const gm_D = [
  { en: 'ELASTIC OVERSHOOT', lo: -0.12, hi: 1.38, refs: gm_ax01, note: 'elastic-out · 1 − e^(−4.5t)(cos 10t + 0.45 sin 10t)', still: 0.66,
    curves: [{ f: gm_el }],
    ann: (g, X, Y) => { const s = gm_T0 + Math.PI / 10, x = X(s); gm_dash(g, x, Y(1), x, Y(1.243), gm_K.co, 2, [3, 4]); gm_txt(g, '過衝 24%', x + 12, Y(1.243) + 6, 18, { c: gm_K.co, w: 700, f: FONT.sans }); },
    stage(g, t) {
      const y = gm_TY, ov = gm_toX(1.243);
      g.save(); g.setLineDash([8, 7]); g.strokeStyle = gm_K.ink3; g.lineWidth = 2; roundRect(g, gm_B - 56, y - 56, 112, 112, 12); g.stroke(); g.restore();
      gm_dash(g, ov + 56, y - 92, ov + 56, y + 64, gm_K.co, 1.6, [4, 5]); gm_txt(g, '最遠 +24%', ov + 50, y - 100, 18, { c: gm_K.co, w: 700, al: 'right', f: FONT.sans });
      gm_track(g, y + 96, gm_el, gm_toX, gm_T0 + 1.6, { b: 'B 目標' });
      gm_echo(g, gm_el, t, y, gm_toX); gm_sq(g, gm_toX(gm_el(t)), y);
    } },
  { en: 'INERTIAL GLIDE', lo: -0.06, hi: 1.16, refs: gm_ax01, note: 'v = v₀ · 0.998^ms（τ ≈ 0.5 s）', still: 0.95,
    curves: [{ f: gm_inv, c: gm_K.ink3, w: 2.2, dash: [6, 6], dot: false, lab: [1.25, '速度 v / v₀', 10, -12] }, { f: gm_in, lab: [2.6, '位移 x', 0, -16, 'center'] }],
    ann: (g, X, Y) => { const x = X(gm_T0 + 0.25); gm_dash(g, x, Y(1.12), x, Y(0), gm_K.co, 1.6, [3, 4]); gm_txt(g, '放手', x + 8, Y(1.12) + 14, 17, { c: gm_K.co, w: 700, f: FONT.sans }); },
    stage(g, t) {
      const y = gm_TY, x = gm_toX(gm_in(t)), rx = gm_toX(1 / 3), v = gm_inv(t);
      gm_track(g, y + 96, gm_in, gm_toX, gm_T0 + 2.6, { b: 'B 停住' });
      g.strokeStyle = gm_K.co; g.lineWidth = 2; g.beginPath(); g.moveTo(rx, y + 74); g.lineTo(rx, y + 118); g.stroke(); gm_txt(g, '放手 v₀', rx, y + 140, 18, { c: gm_K.co, w: 700, al: 'center', f: FONT.sans });
      gm_echo(g, gm_in, t, y, gm_toX); gm_sq(g, x, y);
      const s = t - gm_T0; gm_touch(g, x, y, s < 0.25 ? gm_c01((t - 0.1) / 0.15) : 1 - gm_c01((s - 0.25) / 0.2));
      if (s > 0 && v > 0.03) { gm_arrow(g, x + 70, y - 82, x + 70 + 200 * v, gm_K.ink, 3); gm_txt(g, 'v', x + 56, y - 74, 22, { w: 700, al: 'right' }); }
    } },
  { en: 'EASE-IN-OUT', lo: -0.06, hi: 1.12, refs: gm_ax01, note: 'linear  vs  cubic-bezier(.42, 0, .58, 1) · 1.8 s', still: 0.95,
    curves: [{ f: gm_lin, c: gm_K.ink3, w: 2.4, dash: [7, 6], dc: '#a99f92', lab: [1.05, 'linear', 14, 6] }, { f: gm_eio, lab: [1.55, 'ease-in-out', 16, 18] }],
    stage(g, t) {
      const y1 = gm_TY - 82, y2 = gm_TY + 92;
      for (const [y, f, c, lab, col] of [[y1, gm_lin, '#c4bcb0', 'linear', '160,150,138'], [y2, gm_eio, gm_K.co, 'ease-in-out', '255,107,87']]) {
        g.strokeStyle = 'rgba(30,27,24,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(gm_A - 70, y + 72); g.lineTo(gm_B + 70, y + 72); g.stroke();
        g.strokeStyle = c === gm_K.co ? 'rgba(255,107,87,.85)' : 'rgba(140,130,118,.85)'; g.lineWidth = 2; g.beginPath();
        for (let s = gm_T0; s <= gm_T0 + 1.8 + 1e-6; s += 1 / 12) { const x = gm_toX(f(s)); g.moveTo(x, y + 70); g.lineTo(x, y + 60); } g.stroke();
        gm_txt(g, lab, gm_B + 76, y + 78, 20, { w: 700, c: c === gm_K.co ? gm_K.ink : gm_K.ink2 });
        gm_echo(g, f, t, y, gm_toX, col); gm_sq(g, gm_toX(f(t)), y, { c, sh: c === gm_K.co ? 1 : 0.6 });
      }
      gm_dash(g, gm_A, y1 - 76, gm_A, y2 + 84, gm_K.ink3, 1.4); gm_dash(g, gm_B, y1 - 76, gm_B, y2 + 84, gm_K.ink3, 1.4);
      gm_txt(g, '同時出發', gm_A, y1 - 86, 18, { c: gm_K.ink2, al: 'center', f: FONT.sans }); gm_txt(g, '同時抵達', gm_B, y1 - 86, 18, { c: gm_K.ink2, al: 'center', f: FONT.sans });
    } },
  { en: 'SPRING PHYSICS', lo: -1.25, hi: 1.25, refs: [[0, '靜止', true], [1, '+110'], [-1, '−110']], gt: '伸長量 – 時間曲線（位置與彈簧長度同步）', note: 'spring k = 100 · m = 1 · ζ = 0.25', still: 1.02,
    curves: [{ f: gm_sp, lab: [0.3, '拉開', -4, -16, 'center'] }],
    ann: (g, X, Y) => { const x = X(gm_spRel); gm_dash(g, x, Y(1.2), x, Y(-1.2), gm_K.co, 1.6, [3, 4]); gm_txt(g, '放手', x + 8, Y(-1.2) + 14, 17, { c: gm_K.co, w: 700, f: FONT.sans });
      g.strokeStyle = 'rgba(255,107,87,.35)'; g.lineWidth = 1.4; g.setLineDash([2, 5]); g.beginPath(); for (let i = 0; i <= 80; i++) { const s = gm_spRel + i / 80 * (gm_P - gm_spRel), e = Math.exp(-2.5 * (s - gm_spRel)) * 1.0325; i ? g.lineTo(X(s), Y(e)) : g.moveTo(X(s), Y(e)); } g.stroke(); g.setLineDash([]); },
    stage(g, t) {
      const cx = 560, ya = gm_SG.y0 + 44, L0 = 150, d = gm_sp(t) * gm_spY0, yb = ya + L0 + d, cy = yb + gm_SQ / 2;
      // ceiling plate
      g.fillStyle = gm_K.ink; g.fillRect(cx - 90, ya - 10, 180, 10);
      g.strokeStyle = gm_K.ink2; g.lineWidth = 1.5; g.beginPath(); for (let x = cx - 84; x <= cx + 84; x += 14) { g.moveTo(x, ya - 10); g.lineTo(x + 12, ya - 26); } g.stroke();
      // rest guide
      gm_dash(g, cx - 200, ya + L0 + gm_SQ / 2, cx + 130, ya + L0 + gm_SQ / 2, gm_K.ink3, 1.3); gm_txt(g, '靜止位', cx - 206, ya + L0 + gm_SQ / 2 + 6, 18, { c: gm_K.ink2, al: 'right', f: FONT.sans });
      // coil
      const n = 16, lead = 16, top = ya, bot = yb - 4, len = bot - top - 2 * lead;
      g.strokeStyle = gm_K.ink; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx, top + lead);
      for (let i = 0; i < n; i++) g.lineTo(cx + (i % 2 ? -24 : 24), top + lead + (i + 0.5) / n * len);
      g.lineTo(cx, bot - lead); g.lineTo(cx, bot); g.stroke();
      g.fillStyle = gm_K.ink; g.beginPath(); g.arc(cx, bot, 5, 0, TAU); g.fill();
      gm_sq(g, cx, cy);
      gm_touch(g, cx, cy + 20, t < gm_spRel ? gm_c01(t / 0.12) : 1 - gm_c01((t - gm_spRel) / 0.18));
      // length ruler
      const rx = cx + 130; g.strokeStyle = gm_K.co; g.lineWidth = 2; g.beginPath(); g.moveTo(rx, ya); g.lineTo(rx, yb); g.moveTo(rx - 9, ya); g.lineTo(rx + 9, ya); g.moveTo(rx - 9, yb); g.lineTo(rx + 9, yb); g.stroke();
      gm_txt(g, `L = ${Math.round(L0 + d)} px`, rx + 20, (ya + yb) / 2 + 2, 22, { w: 700, c: gm_K.ink });
      gm_txt(g, `ΔL ${d >= 0 ? '+' : '−'}${Math.abs(Math.round(d))}`, rx + 20, (ya + yb) / 2 + 30, 18, { c: gm_K.ink2 });
      gm_txt(g, 'F = −k·ΔL − c·v', 860, gm_SG.y1 - 36, 20, { c: gm_K.ink2 });
    } },
  { en: 'STAGGERED REVEAL', lo: -0.08, hi: 1.12, refs: [[0, '隱', true], [1, '現']], gt: '進度 – 時間曲線（上浮＋淡入，每個元素一條）', note: 'stagger 100 ms · rise 70 px · ease-out 600 ms', still: 0.78,
    curves: [0, 1, 2, 3, 4, 5, 6].map((i) => ({ f: gm_stg(i), w: 2.4, c: i ? gm_K.ink : gm_K.co, dc: i ? gm_K.co : gm_K.co, lab: i === 0 ? [gm_T0 + 0.06, '■', -16, -2, 'right'] : i === 6 ? [gm_T0 + 0.6 + 0.62, 'N  +600 ms', 10, 22] : null })),
    stage(g, t) {
      const by = gm_TY + 56, word = 'MOTION', fs = 168; g.font = `900 ${fs}px ${FONT.sans}`;
      const xs = [], ws = []; let x = gm_A + 56 + 46; for (const ch of word) { const w = g.measureText(ch).width; xs.push(x); ws.push(w); x += w + 6; }
      g.strokeStyle = 'rgba(30,27,24,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(gm_A - 70, by + 0.5); g.lineTo(Math.max(x, gm_B) + 30, by + 0.5); g.stroke();
      const cxs = [gm_A, ...xs.map((x, i) => x + ws[i] / 2)];
      cxs.forEach((cx, i) => { gm_dash(g, cx, by + 10, cx, by + 26, gm_K.ink3, 1.2, [2, 3]); gm_txt(g, i ? `+${i * 100}` : '0 ms', cx, by + 52, 18, { c: gm_K.ink2, al: 'center' }); });
      for (let i = 0; i < 7; i++) {
        const e = gm_stg(i)(t), a = gm_c01(e * 1.5), dy = 70 * (1 - e); if (a <= 0.003) continue;
        if (i === 0) gm_sq(g, gm_A, gm_TY + dy, { a, sh: a });
        else { g.save(); g.globalAlpha = a; g.font = `900 ${fs}px ${FONT.sans}`; g.fillStyle = gm_K.co; g.fillText(word[i - 1], xs[i - 1], by + dy); g.restore(); }
      }
    } },
  { en: 'PARALLAX SCROLL', lo: -0.06, hi: 1.12, refs: [[0, '0', true], [1, '640 px']], gt: '位移 – 時間曲線（三層各一條）', note: '同一次捲動 · ease-in-out 2.0 s · 速率 1.0 / 0.45 / 0.12', still: 1.35,
    curves: [{ f: gm_px, lab: [2.6, '前景 1.0×', 0, -14, 'center'] }, { f: (t) => 0.45 * gm_px(t), c: gm_K.ink2, w: 2.6, dc: '#9d9283', lab: [2.6, '中景 0.45×', 0, -14, 'center'] }, { f: (t) => 0.12 * gm_px(t), c: gm_K.ink3, w: 2.4, dc: '#c8bfb2', lab: [2.6, '遠山 0.12×', 0, -14, 'center'] }],
    stage(g, t) {
      const sh = 640 * gm_px(t), far = 0.12 * sh, mid = 0.45 * sh, gy = 500;
      g.fillStyle = '#f6dcd2'; g.beginPath(); g.arc(860 + far, 190, 58, 0, TAU); g.fill();
      const hill = (c, base, amp, k, ph, off) => { g.fillStyle = c; g.beginPath(); g.moveTo(-300 + off, gm_SG.y1); for (let x = -300; x <= 1500; x += 12) g.lineTo(x + off, base - amp * (0.55 + 0.45 * Math.sin(x * k + ph)) - amp * 0.35 * Math.sin(x * k * 2.7 + ph * 1.7)); g.lineTo(1500 + off, gm_SG.y1); g.closePath(); g.fill(); };
      hill('#e7dfd2', 430, 120, 0.006, 0.4, far); hill('#ddd3c3', 470, 90, 0.009, 2.1, far * 1.0);
      for (let i = 0; i < 13; i++) { // mid layer: columns and round trees
        const x = -420 + i * 150 + mid, h = 110 + ((i * 53) % 4) * 34;
        g.fillStyle = i % 2 ? '#bcb09e' : '#c9bfae';
        if (i % 3 === 1) { g.fillRect(x + 30, gy - 70, 10, 70); g.beginPath(); g.arc(x + 35, gy - 120, 54, 0, TAU); g.fill(); }
        else { roundRect(g, x, gy - h, 72, h, 8); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; for (let r = 0; r < Math.floor(h / 40); r++) g.fillRect(x + 14, gy - h + 18 + r * 40, 44, 12); }
      }
      g.fillStyle = '#ebe4d8'; g.fillRect(gm_SG.x0, gy, gm_SG.x1 - gm_SG.x0, gm_SG.y1 - gy);
      g.strokeStyle = gm_K.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(gm_SG.x0, gy); g.lineTo(gm_SG.x1, gy); g.stroke();
      g.strokeStyle = gm_K.ink2; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 30; i++) { const x = -640 + i * 80 + sh; g.moveTo(x, gy); g.lineTo(x - 18, gy + 22); } g.stroke();
      gm_echo(g, gm_px, t, gy - 58, (v) => gm_A + 640 * v); gm_sq(g, gm_A + sh, gy - 58);
      // legend: relative speeds
      const lx = 80, ly = 122; g.fillStyle = 'rgba(249,246,240,.86)'; roundRect(g, lx - 14, ly - 30, 300, 124, 10); g.fill();
      [['前景', 1, gm_K.co], ['中景', 0.45, '#a89c8a'], ['遠山', 0.12, '#cfc5b6']].forEach(([n, r, c], i) => { const y = ly + i * 36; gm_txt(g, n, lx, y + 7, 18, { w: 700, f: FONT.sans, c: gm_K.ink }); g.fillStyle = c; g.fillRect(lx + 48, y - 6, 150 * r, 12); gm_txt(g, `${r.toFixed(2).replace(/0$/, '')}×`, lx + 210, y + 7, 18, { c: gm_K.ink2 }); });
    } },
  { en: 'MAGNETIC SNAP', lo: -0.06, hi: 1.14, refs: [[0, 'A', true], [1, '中心'], [(gm_mgD - gm_mgR) / gm_mgD, 'r 邊界']], note: 'drift 230 px/s → snap ease-out-back 240 ms', still: 2.5,
    curves: [{ f: gm_mg }],
    ann: (g, X, Y) => { const x = X(gm_mgTc), y = Y((gm_mgD - gm_mgR) / gm_mgD); g.strokeStyle = gm_K.co; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.stroke(); gm_txt(g, '進入吸附範圍', x - 18, y - 16, 17, { c: gm_K.co, w: 700, f: FONT.sans, al: 'right' }); },
    stage(g, t) {
      const y = gm_TY, on = t >= gm_mgTc, k = on ? gm_c01((t - gm_mgTc) / 0.5) : 0;
      if (on && k < 1) { g.strokeStyle = `rgba(255,107,87,${0.5 * (1 - k)})`; g.lineWidth = 3; g.beginPath(); g.arc(gm_B, y, gm_mgR + 50 * k, 0, TAU); g.stroke(); }
      g.save(); g.fillStyle = on ? 'rgba(255,107,87,.07)' : 'rgba(30,27,24,.03)'; g.beginPath(); g.arc(gm_B, y, gm_mgR, 0, TAU); g.fill();
      g.setLineDash([10, 8]); g.strokeStyle = on ? gm_K.co : gm_K.ink2; g.lineWidth = 2.2; g.stroke(); g.restore();
      g.strokeStyle = on ? gm_K.co : gm_K.ink2; g.lineWidth = 1.5; g.beginPath(); g.moveTo(gm_B - 22, y); g.lineTo(gm_B + 22, y); g.moveTo(gm_B, y - 22); g.lineTo(gm_B, y + 22); g.stroke();
      g.save(); g.setLineDash([6, 6]); g.strokeStyle = gm_K.ink3; g.lineWidth = 1.6; roundRect(g, gm_B - 56, y - 56, 112, 112, 12); g.stroke(); g.restore();
      gm_txt(g, `r = ${gm_mgR}`, gm_B + gm_mgR * 0.72 + 8, y - gm_mgR * 0.72 - 6, 18, { c: on ? gm_K.co : gm_K.ink2, w: 700 });
      gm_track(g, y + 96 + 90, gm_mg, gm_toX, gm_mgTc + 0.4, { b: 'B 中心' });
      gm_echo(g, gm_mg, t, y, gm_toX); gm_sq(g, gm_toX(gm_mg(t)), y);
      if (t > gm_mgTc + 0.24) gm_txt(g, '鎖定', gm_B, y - 76, 18, { c: gm_K.co, w: 700, al: 'center', f: FONT.sans });
    } },
  { en: 'RIPPLE', lo: -0.06, hi: 1.12, refs: [[0, '0', true], [1, `${gm_rpR} px`]], gt: '波紋半徑 – 時間曲線（線越淡 = 波越淡）', note: '3 圈 · 間隔 350 ms · ease-out 2.2 s · α = 1 − r/R', still: 1.3,
    curves: [0, 1, 2].map((k) => ({ f: gm_rp(k), fade: true, w: 3, lab: k === 0 ? [gm_T0 + 0.2, '第 1 圈', -10, -6, 'right'] : k === 2 ? [gm_T0 + 1.2, '第 3 圈', 8, 24] : null })),
    stage(g, t) {
      const cx = 600, cy = gm_TY + 18, s = t - gm_T0;
      // radial ruler
      g.strokeStyle = 'rgba(30,27,24,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx + 70, cy + 200); g.lineTo(cx + gm_rpR, cy + 200); g.stroke();
      for (let r = 100; r <= 400; r += 100) { g.beginPath(); g.moveTo(cx + r, cy + 192); g.lineTo(cx + r, cy + 208); g.stroke(); gm_txt(g, `${r}`, cx + r, cy + 232, 16, { c: gm_K.ink2, al: 'center' }); }
      for (let k = 2; k >= 0; k--) {
        const u = gm_rp(k)(t); if (u <= 0 || u >= 1) continue; const r = gm_rpR * u, a = 1 - u;
        if (k === 0) { g.fillStyle = `rgba(255,107,87,${0.10 * a})`; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); }
        g.strokeStyle = `rgba(255,107,87,${a})`; g.lineWidth = 2.5 + 8 * (1 - u); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
      }
      const press = s > 0 && s < 0.3 ? Math.sin(s / 0.3 * Math.PI) : 0;
      gm_sq(g, cx, cy, { s: 1 - 0.06 * press });
      gm_touch(g, cx, cy, s < 0 ? gm_c01((t - 0.12) / 0.15) : 1 - gm_c01((s - 0.12) / 0.25));
      gm_txt(g, '點觸處', cx - 74, cy - 66, 18, { c: gm_K.ink2, al: 'right', f: FONT.sans });
    } },
  { en: 'SKELETON SHIMMER', lo: -0.08, hi: 1.14, refs: [[0, '0', true], [1, '1']], gt: '亮帶位置／內容不透明度 – 時間', note: 'shimmer 寬 220 px · 1.2 s linear 循環 · 2.45 s 資料到達', still: 1.45,
    curves: [{ f: gm_skShim, c: gm_K.ink3, w: 2.2, dc: '#b5ab9d', jump: true, lab: [0.55, '亮帶位置', 10, -10] }, { f: gm_skC, lab: [3.0, '內容不透明度', 0, -14, 'center'] }],
    ann: (g, X, Y) => { const x = X(gm_skL); gm_dash(g, x, Y(1.12), x, Y(0), gm_K.co, 1.6, [3, 4]); gm_txt(g, '資料到達', x + 8, Y(1.12) + 14, 17, { c: gm_K.co, w: 700, f: FONT.sans }); },
    stage(g, t) {
      const x0 = 200, y0 = 142, w = 800, h = 392, c = gm_skC(t);
      g.save(); g.shadowColor = 'rgba(70,45,20,.16)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = '#fffdf9'; roundRect(g, x0, y0, w, h, 20); g.fill(); g.restore();
      const S = [[x0 + 40, y0 + 40, gm_SQ, gm_SQ, 12], [x0 + 184, y0 + 52, 380, 34, 8], [x0 + 184, y0 + 104, 250, 22, 6],
        [x0 + 40, y0 + 196, 720, 18, 5], [x0 + 40, y0 + 232, 690, 18, 5], [x0 + 40, y0 + 268, 720, 18, 5], [x0 + 40, y0 + 304, 430, 18, 5], [x0 + 40, y0 + 340, 150, 34, 17]];
      if (c < 1) {
        g.save(); g.globalAlpha = 1 - c; // combined path of all placeholders (lib roundRect would reset the path each call)
        g.beginPath(); for (const [x, y, ww, hh, r] of S) { g.moveTo(x + r, y); g.arcTo(x + ww, y, x + ww, y + hh, r); g.arcTo(x + ww, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath(); }
        g.fillStyle = gm_K.ph; g.fill(); g.clip();
        const p = gm_skShim(Math.min(t, gm_skL - 1e-3)), bx = x0 - 260 + p * (w + 520);
        const gr = g.createLinearGradient(bx - 110, 0, bx + 110, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,253,248,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.setTransform(g.getTransform().multiply(new DOMMatrix([1, 0, -0.35, 1, 0.35 * (y0 + h / 2), 0])));
        g.fillStyle = gr; g.fillRect(bx - 110, y0 - 40, 220, h + 80); g.restore();
      }
      if (c > 0) {
        g.save(); g.globalAlpha = c;
        gm_sq(g, x0 + 40 + 56, y0 + 40 + 56, { s: 0.96 + 0.04 * c, sh: 0.5 });
        gm_txt(g, '珊瑚方塊', x0 + 184, y0 + 82, 34, { w: 800, f: FONT.sans });
        gm_txt(g, '載入完成 · 2.45 s', x0 + 184, y0 + 122, 20, { c: gm_K.ink2 });
        const body = ['佔位形與真實內容同尺寸、同位置，資料到達時', '只替換內容，版面不跳動。亮帶由左向右掃過，', '提示「正在載入」而不是「壞掉了」；載入時間', '越長，越需要這道節奏。'];
        body.forEach((s, i) => gm_txt(g, s, x0 + 40, y0 + 212 + i * 36, 22, { c: '#4a453e', f: FONT.sans, w: 400 }));
        g.strokeStyle = gm_K.co; g.lineWidth = 2; roundRect(g, x0 + 40, y0 + 340, 150, 34, 17); g.stroke(); gm_txt(g, '查看', x0 + 115, y0 + 364, 18, { c: gm_K.co, w: 700, al: 'center', f: FONT.sans });
        g.restore();
      }
    } },
  { en: 'PAGE TURN', lo: -0.08, hi: 1.14, refs: [[0, '0°', true], [0.5, '90°'], [1, '180°']], gt: '翻轉角 – 時間曲線', note: 'rotateY 0→180° · cubic-bezier(.645, .045, .355, 1) · 1.5 s', still: 1.05,
    curves: [{ f: gm_pf }],
    stage(g, t) {
      const [p0, p1, p2, p3] = gm_pageCanvases(), bx = 600, top = 112, cy = top + gm_PH / 2, th = Math.PI * gm_pf(t);
      // spread shadow + pages beneath
      g.save(); g.shadowColor = 'rgba(70,45,20,.22)'; g.shadowBlur = 26; g.shadowOffsetY = 10; g.fillStyle = '#fbf8f2'; g.fillRect(bx - gm_PW, top, gm_PW * 2, gm_PH); g.restore();
      g.drawImage(p0, bx - gm_PW, top, gm_PW, gm_PH); g.drawImage(p3, bx, top, gm_PW, gm_PH);
      // turning leaf: integrate a slightly curled strip along the page width (leading edge ahead of the spine)
      const N = 120, F = 1600, bend = 0.6 * Math.sin(th), P = [[0, 0]];
      for (let i = 1; i <= N; i++) { const u = (i - 0.5) / N, a = clamp(th + bend * Math.pow(u, 1.6), 0, Math.PI), ds = gm_PW / N; const [x, z] = P[i - 1]; P.push([x + Math.cos(a) * ds, z + Math.sin(a) * ds]); }
      const sx = (p) => bx + p[0] * F / (F - p[1]), sh = (p) => gm_PH / 2 * F / (F - p[1]);
      // cast shadow on the page beneath while the leaf is still over it
      if (th > 0.01 && th < Math.PI / 2 + 0.3) { const ex = sx(P[N]), gw = 90 * Math.sin(th); const gr = g.createLinearGradient(Math.max(bx, ex - 10), 0, Math.max(bx, ex) + gw + 30, 0); gr.addColorStop(0, `rgba(40,25,10,${0.28 * Math.sin(th)})`); gr.addColorStop(1, 'rgba(40,25,10,0)'); g.fillStyle = gr; g.fillRect(bx, top, gm_PW, gm_PH); }
      // leaf: opaque strips drawn near-to-far order (u ascending = nearer), each overlapping the next by 1 px, then one outline clip
      const T = [], B = []; for (const p of P) { T.push([sx(p), cy - sh(p)]); B.push([sx(p), cy + sh(p)]); }
      g.save(); g.beginPath(); T.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = N; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath(); g.clip();
      for (let i = 0; i < N; i++) {
        const xa = T[i][0], xb = T[i + 1][0], hm = Math.max(sh(P[i]), sh(P[i + 1])), front = xb >= xa, u0 = i / N;
        const x0 = front ? xa : xb - 1, w = Math.abs(xb - xa) + 1, img = front ? p1 : p2, srcX = (front ? u0 : 1 - u0 - 1 / N) * gm_PW * 2;
        g.drawImage(img, srcX, 0, gm_PW * 2 / N, gm_PH * 2, x0, cy - hm, w, hm * 2);
      }
      // shading: one gradient per run of strips facing the same way (no per-strip seams)
      const shade = (i) => { const p = P[Math.max(0, i - 1)], q = P[Math.min(N, i + 1)], lum = Math.abs(Math.cos(Math.atan2(q[1] - p[1], q[0] - p[0]))); return (1 - lum) * 0.38; };
      for (let i0 = 0; i0 < N;) {
        const dir = T[i0 + 1][0] >= T[i0][0]; let i1 = i0 + 1; while (i1 < N && (T[i1 + 1][0] >= T[i1][0]) === dir) i1++;
        const xs = T[i0][0], xe = T[i1][0];
        if (Math.abs(xe - xs) > 0.5) {
          const gr = g.createLinearGradient(xs, 0, xe, 0);
          for (let i = i0; i <= i1; i++) gr.addColorStop(clamp((T[i][0] - xs) / (xe - xs), 0, 1), `rgba(40,25,10,${(shade(i) + (dir ? 0 : 0.05)).toFixed(3)})`);
          g.fillStyle = gr; g.beginPath(); for (let i = i0; i <= i1; i++) g.lineTo(T[i][0], T[i][1]); for (let i = i1; i >= i0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath(); g.fill();
        }
        i0 = i1;
      }
      g.restore();
      g.strokeStyle = 'rgba(40,25,10,.22)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(T[N][0], T[N][1]); g.lineTo(B[N][0], B[N][1]); g.stroke();
      // spine
      const gr = g.createLinearGradient(bx - 40, 0, bx + 40, 0); gr.addColorStop(0, 'rgba(40,25,10,0)'); gr.addColorStop(0.5, 'rgba(40,25,10,.16)'); gr.addColorStop(1, 'rgba(40,25,10,0)'); g.fillStyle = gr; g.fillRect(bx - 40, top, 80, gm_PH);
      g.strokeStyle = 'rgba(40,25,10,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx, top - 14); g.lineTo(bx, top + gm_PH + 14); g.stroke();
      gm_txt(g, '裝訂線', bx, top + gm_PH + 38, 18, { c: gm_K.ink2, al: 'center', f: FONT.sans });
      gm_txt(g, `${Math.round(th / Math.PI * 180)}°`, bx + gm_PW + 24, top + 30, 22, { w: 700 });
    } },
];
const gm_pP = [
  [['曲線', 'elastic-out：1 − e^(−4.5t)(cos 10t + 0.45 sin 10t)'], ['過衝', '24% → 6% → 1.5%（每半週期 ×0.24）']],
  [['拖曳', '0.25 s 等速，放手時速度 v₀'], ['衰減', 'v = v₀ · 0.998^ms（τ ≈ 0.5 s），滑行距離 v₀·τ']],
  [['上方', 'linear，1.8 s'], ['下方', 'cubic-bezier(.42, 0, .58, 1)，1.8 s，同時抵達']],
  [['彈簧', 'k = 100、m = 1、ζ = 0.25（c = 5）'], ['振盪', 'ω_d ≈ 9.7 rad/s（週期 0.65 s），拉長 110 px 後釋放']],
  [['元素', '方塊 + M O T I O N，每個延遲 +100 ms'], ['單體', '上浮 70 px + 淡入，ease-out 600 ms']],
  [['速率', '前景 1.0×、中景 0.45×、遠山 0.12×'], ['捲動', '同一條 ease-in-out 2.0 s，640 px']],
  [['吸附半徑', 'r = 170 px（虛線圈）'], ['運動', '230 px/s 漂移 → ease-out-back 240 ms 吸入中心']],
  [['波紋', '3 圈，間隔 350 ms，0 → 430 px，ease-out 2.2 s'], ['透明度', 'α = 1 − r/R，越遠越淡']],
  [['佔位', '灰色形狀與真實內容同尺寸、同位置'], ['亮帶', '寬 220 px，1.2 s linear 循環；2.45 s 淡入內容']],
  [['轉軸', '左側裝訂線，rotateY 0 → 180°，透視 1600 px'], ['曲線', 'cubic-bezier(.645, .045, .355, 1)，1.5 s']],
];
REG.gmotion = gm_D.map((d, j) => ({
  anim: true, P: gm_P, still: d.still,
  p: [['控制', '同一塊珊瑚色方塊、同一張規格頁'], ...gm_pP[j], ['週期', `${gm_P} s 循環（含停留），可重播`]],
  draw: (g, tt) => { const t = ((tt % gm_P) + gm_P) % gm_P; gm_paper(g); gm_head(g, j, d, t); gm_frame(g); g.save(); g.beginPath(); g.rect(gm_SG.x0 + 1, gm_SG.y0 + 1, gm_SG.x1 - gm_SG.x0 - 2, gm_SG.y1 - gm_SG.y0 - 2); g.clip(); d.stage(g, t); g.restore(); gm_graph(g, d, t); },
}));
