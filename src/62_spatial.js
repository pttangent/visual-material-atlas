// ---------- 62 空間 UI（sctrl / sfx）：同一個客廳、同一塊相簿面板、同一位使用者 ----------
const sp_X = -0.35, sp_PZ = 0.6;                       // 使用者與面板中軸 x；面板 z
const sp_EYE = V3(sp_X, 1.22, 1.8), sp_PC = V3(sp_X, 1.3, sp_PZ);
const sp_PW = 1.1, sp_PH = 0.8;
const sp_PHOTO = [[0.34, 0.2], [0.62, 0.16], [0.32, 0.14], [0.55, 0.25], [0.12, 0.12], [0.88, 0.3]];

function sp_rr(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, 1.5 * Math.PI); return s; }
function sp_limb(a, b, r, mat) { const d = b.clone().sub(a), L = d.length(); const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(L - 2 * r, 0.001), 4, 10), mat); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.castShadow = true; m.receiveShadow = true; return m; }
function sp_beam(a, b, r0, r1, mat) { const d = b.clone().sub(a), L = d.length(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, 12, 1, true), mat); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return m; }
const sp_hdr = (c, k = 2) => C(c).multiplyScalar(k);
function sp_glowTex() { return memo('sp_glow', () => canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }, { srgb: false })); }
function sp_glow(color, size, k = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sp_glowTex(), color: sp_hdr(color, k), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); s.scale.setScalar(size); return s; }
function sp_label(text, { h = 0.085, color = '#fff', bg = 'rgba(8,12,22,.78)', ac = null } = {}) {
  const px = 64, [, g0] = canvas2d(8, 8); g0.font = `700 ${px}px ${FONT.sans}`;
  const tw = Math.ceil(g0.measureText(text).width + px * 0.9), th = Math.ceil(px * 1.5);
  const tex = canvasTex(tw, th, (g) => { g.fillStyle = bg; roundRect(g, 0, 0, tw, th, th * 0.3); g.fill(); if (ac) { g.strokeStyle = ac; g.lineWidth = 4; roundRect(g, 2, 2, tw - 4, th - 4, th * 0.3); g.stroke(); } g.font = `700 ${px}px ${FONT.sans}`; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, tw / 2, th / 2 + 3); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, toneMapped: false })); s.scale.set(h * tw / th, h, 1); s.renderOrder = 10; return s;
}
function sp_dots(color, n = 24, r = 0.007, k = 2) {
  const g = new THREE.Group(), geo = memo('sp_dotg', () => new THREE.SphereGeometry(1, 8, 6)), m = basic(sp_hdr(color, k), { toneMapped: false });
  const ds = []; for (let i = 0; i < n; i++) { const d = new THREE.Mesh(geo, m); d.scale.setScalar(r); g.add(d); ds.push(d); }
  g.set = (a, b, off = 0, fade = false) => { ds.forEach((d, i) => { const u = ((i + off) % n) / n; d.position.lerpVectors(a, b, u + 0.5 / n * (off ? 0 : 1)); if (fade) d.scale.setScalar(r * (0.4 + 0.9 * Math.sin(u * Math.PI))); }); return g; };
  return g.set(V3(), V3(0, 0, -1));
}
function sp_dashes(a, b, color, n = 14, r = 0.005, k = 2) {
  const g = new THREE.Group(), m = basic(sp_hdr(color, k), { toneMapped: false }), L = a.distanceTo(b), seg = L / n;
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()), geo = new THREE.CylinderGeometry(r, r, seg * 0.55, 6);
  for (let i = 0; i < n; i++) { const d = new THREE.Mesh(geo, m); d.position.lerpVectors(a, b, (i + 0.5) / n); d.quaternion.copy(q); g.add(d); }
  return g;
}
function sp_dim(a, b, color, text, lift = V3(0, 0.08, 0), n = 20, h = 0.075) {
  const g = new THREE.Group(); g.add(sp_dots(color, n, 0.006).set(a, b));
  for (const p of [a, b]) { const t = new THREE.Mesh(memo('sp_tk', () => new THREE.SphereGeometry(1, 10, 8)), basic(sp_hdr(color, 2), { toneMapped: false })); t.scale.setScalar(0.014); t.position.copy(p); g.add(t); }
  const l = sp_label(text, { h, ac: '#' + C(color).getHexString() }); l.position.copy(a).add(b).multiplyScalar(0.5).add(lift); g.add(l); return g;
}

// ---- procedural photos ----
function sp_drawPhoto(g, i, x, y, w, h) {
  g.save(); roundRect(g, x, y, w, h, 14); g.clip();
  const lin = (c0, c1, y0 = y, y1 = y + h) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, c0); gr.addColorStop(1, c1); return gr; };
  const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([px, py], k) => k ? g.lineTo(x + px * w, y + py * h) : g.moveTo(x + px * w, y + py * h)); g.closePath(); g.fill(); };
  const r = rng(i * 17 + 3);
  if (i === 0) { g.fillStyle = lin('#3b3f8f', '#ff9a5a'); g.fillRect(x, y, w, h); g.fillStyle = '#ffe3a0'; g.beginPath(); g.arc(x + w * 0.62, y + h * 0.55, h * 0.13, 0, TAU); g.fill();
    poly([[0, 0.7], [0.2, 0.42], [0.38, 0.62], [0.58, 0.36], [0.8, 0.64], [1, 0.5], [1, 1], [0, 1]], '#5a3d6b'); poly([[0, 0.85], [0.25, 0.66], [0.5, 0.82], [0.75, 0.68], [1, 0.8], [1, 1], [0, 1]], '#2a1f3d'); }
  else if (i === 1) { g.fillStyle = lin('#f4c9a0', '#e58f72'); g.fillRect(x, y, w, h); g.fillStyle = '#2d5f7a'; g.beginPath(); g.ellipse(x + w * 0.5, y + h * 1.0, w * 0.33, h * 0.36, 0, 0, TAU); g.fill();
    g.fillStyle = '#e3b08a'; g.beginPath(); g.arc(x + w * 0.5, y + h * 0.46, h * 0.19, 0, TAU); g.fill(); g.fillStyle = '#3a2418'; g.beginPath(); g.arc(x + w * 0.5, y + h * 0.4, h * 0.2, Math.PI, TAU); g.fill(); }
  else if (i === 2) { g.fillStyle = lin('#bfe3c0', '#2f6b4a'); g.fillRect(x, y, w, h); for (let k = 0; k < 9; k++) { const cx = (k + 0.5) / 9 + (r() - 0.5) * 0.06, hh = 0.45 + r() * 0.4, c = ['#1f5a3a', '#2c7048', '#17482f'][k % 3]; poly([[cx - 0.09, 1], [cx, 1 - hh], [cx + 0.09, 1]], c); } g.fillStyle = 'rgba(255,255,230,.18)'; g.beginPath(); g.arc(x + w * 0.8, y + h * 0.2, h * 0.2, 0, TAU); g.fill(); }
  else if (i === 3) { g.fillStyle = lin('#10163a', '#2f3b7a'); g.fillRect(x, y, w, h); g.fillStyle = '#f5f1d0'; g.beginPath(); g.arc(x + w * 0.2, y + h * 0.2, h * 0.07, 0, TAU); g.fill();
    for (let k = 0; k < 8; k++) { const bx = k / 8, bw = 0.12, bh = 0.25 + r() * 0.4; g.fillStyle = '#0b0f26'; g.fillRect(x + bx * w, y + h * (1 - bh), bw * w, h * bh); g.fillStyle = '#ffd27a'; for (let q = 0; q < 9; q++) if (r() > 0.45) g.fillRect(x + (bx + 0.02 + (q % 3) * 0.035) * w, y + h * (1 - bh + 0.04 + Math.floor(q / 3) * 0.08), w * 0.02, h * 0.035); } }
  else if (i === 4) { g.fillStyle = lin('#7fd0f2', '#d8f2f7', y, y + h * 0.5); g.fillRect(x, y, w, h * 0.5); g.fillStyle = lin('#1fb0b8', '#0b7c93', y + h * 0.5, y + h * 0.78); g.fillRect(x, y + h * 0.5, w, h * 0.3); g.fillStyle = '#f0d9a6'; g.fillRect(x, y + h * 0.78, w, h * 0.22);
    g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(x + w * 0.75, y + h * 0.28, h * 0.1, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + w * (0.1 + k * 0.22), y + h * 0.7); g.quadraticCurveTo(x + w * (0.18 + k * 0.22), y + h * 0.66, x + w * (0.26 + k * 0.22), y + h * 0.7); g.stroke(); } }
  else { g.fillStyle = lin('#ffd9e6', '#f7a8c8'); g.fillRect(x, y, w, h); for (let k = 0; k < 7; k++) { const cx = x + w * (0.12 + r() * 0.76), cy = y + h * (0.2 + r() * 0.65), rr = h * (0.08 + r() * 0.07); g.fillStyle = ['#ff6f9c', '#ffd23f', '#fff', '#c75fe0'][k % 4]; for (let q = 0; q < 6; q++) { g.beginPath(); g.arc(cx + Math.cos(q * TAU / 6) * rr, cy + Math.sin(q * TAU / 6) * rr, rr * 0.6, 0, TAU); g.fill(); } g.fillStyle = '#ffb300'; g.beginPath(); g.arc(cx, cy, rr * 0.45, 0, TAU); g.fill(); } }
  g.restore();
}
function sp_contentTex() {
  return memo('sp_content', () => canvasTex(1100, 800, (g, W, H) => {
    g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.07)'; roundRect(g, 0, 0, W, H, 50); g.fill();
    g.fillStyle = 'rgba(255,255,255,.95)'; g.font = `700 50px ${FONT.sans}`; g.textBaseline = 'middle'; g.fillText('相簿', 44, 58); g.font = `500 26px ${FONT.sans}`; g.fillStyle = 'rgba(255,255,255,.65)'; g.fillText('6 張相片 · 今天', 150, 62);
    g.fillStyle = 'rgba(255,255,255,.18)'; roundRect(g, 880, 30, 176, 56, 28); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `600 24px ${FONT.sans}`; g.textAlign = 'center'; g.fillText('全部 ▾', 968, 60); g.textAlign = 'left';
    const cw = (1100 - 80 - 40) / 3; for (let i = 0; i < 6; i++) { const c = i % 3, r = Math.floor(i / 3), x = 40 + c * (cw + 20), y = 118 + r * 255; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 18; g.shadowOffsetY = 6; g.fillStyle = '#000'; roundRect(g, x, y, cw, 235, 14); g.fill(); g.shadowColor = 'transparent'; sp_drawPhoto(g, i, x, y, cw, 235); }
  }));
}
function sp_dialogTex() {
  return memo('sp_dialog', () => canvasTex(550, 400, (g, W, H) => {
    g.fillStyle = 'rgba(255,255,255,.1)'; roundRect(g, 0, 0, W, H, 40); g.fill(); g.fillStyle = '#fff'; g.font = `700 40px ${FONT.sans}`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('分享這張相片？', W / 2, 62);
    g.save(); sp_drawPhoto(g, 0, 140, 105, 270, 150); g.restore(); g.fillStyle = 'rgba(255,255,255,.85)'; roundRect(g, 40, 290, 220, 70, 35); g.fill(); g.fillStyle = '#1b2a46'; g.font = `700 32px ${FONT.sans}`; g.fillText('取消', 150, 326);
    g.fillStyle = '#3aa0ff'; roundRect(g, 290, 290, 220, 70, 35); g.fill(); g.fillStyle = '#fff'; g.fillText('分享', 400, 326);
  }));
}

// ---- album panel: frosted-glass slab (+ content layer + 3 pill buttons) ----
function sp_panel(O = {}) {
  const w = O.w ?? sp_PW, h = O.h ?? sp_PH, th = O.th ?? 0.014, r = Math.min(0.05, h / 6);
  const g = new THREE.Group(), P = { g, w, h, th, btns: [] };
  const gg = new THREE.ExtrudeGeometry(sp_rr(w, h, r), { depth: th, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 3, curveSegments: 10 }); gg.translate(0, 0, -th / 2);
  const gm = phys({ color: O.tint ?? 0xdfeaff, roughness: O.rough ?? 0.42, transmission: O.trans ?? 1, thickness: O.thick ?? 0.06, ior: O.ior ?? 1.45, clearcoat: 1, clearcoatRoughness: 0.12, attenuationColor: C(O.att ?? 0xcfe0ff), attenuationDistance: 0.6, envMapIntensity: 1.2, dispersion: O.disp ?? 0, transparent: O.opacity !== undefined, opacity: O.opacity ?? 1 });
  P.glass = mesh(gg, gm, { cast: O.glassCast ?? false, receive: false }); g.add(P.glass);
  const rw = O.rimW ?? 0.008, rs = sp_rr(w + 0.012, h + 0.012, r + 0.006); rs.holes.push(sp_rr(w + 0.012 - 2 * rw, h + 0.012 - 2 * rw, Math.max(r + 0.006 - rw, 0.005)));
  const rg = new THREE.ExtrudeGeometry(rs, { depth: th + 0.008, bevelEnabled: false, curveSegments: 10 }); rg.translate(0, 0, -th / 2 - 0.004);
  P.rimMat = basic(sp_hdr(O.rim ?? 0xe8f4ff, O.rimK ?? 1.6), { toneMapped: false }); P.rim = mesh(rg, P.rimMat, { cast: false, receive: false }); g.add(P.rim);
  P.z0 = th / 2 + 0.006;
  const tex = O.content === 'dialog' ? sp_dialogTex() : sp_contentTex();
  P.cmat = std(0x000000, 1, 0, { map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: O.emi ?? 0.85, transparent: true, depthWrite: false });
  P.content = mesh(new THREE.PlaneGeometry(w, h), P.cmat, { cast: false, receive: true, pos: [0, 0, P.z0] }); P.content.renderOrder = 1; g.add(P.content);
  P.photoLocal = (i) => { const cw = (1100 - 120) / 3, c = i % 3, rr = Math.floor(i / 3), x = 40 + c * (cw + 20) + cw / 2, y = 118 + rr * 255 + 117; return V3((x / 1100 - 0.5) * w, (0.5 - y / 800) * h, P.z0); };
  P.photoSize = V3((1100 - 120) / 3 / 1100 * w, 235 / 800 * h, 0);
  if (!O.noBtn && !O.content) {
    ['分享', '收藏', '編輯'].forEach((t, i) => {
      const b = new THREE.Group(), geo = memo('sp_pill', () => { const gx = new THREE.ExtrudeGeometry(sp_rr(0.27, 0.075, 0.0375), { depth: 0.012, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 10 }); gx.translate(0, 0, -0.006); return gx; });
      b.pill = mesh(geo, phys({ color: 0xeef4ff, roughness: 0.22, clearcoat: 0.7, emissive: 0x2a3a58, emissiveIntensity: 0.55 }), { cast: O.btnShadow ?? false, receive: false });
      b.lab = textPlane(t, { h: 0.04, px: 80, color: '#16264a', weight: 700, mat: O.btnShadow ? 'std' : 'basic' }); b.lab.position.z = 0.0105; b.lab.castShadow = !!O.btnShadow; b.lab.material.depthWrite = false;
      b.add(b.pill, b.lab); b.rest = V3((i - 1) * 0.3 * w / sp_PW, -h / 2 + 0.1 * h / sp_PH, P.z0 + 0.0095); b.position.copy(b.rest); g.add(b); P.btns.push(b);
    });
  }
  return P;
}

// ---- hand (low poly) ----
function sp_hand(pose = 'rest', mirror = false) {
  const g = new THREE.Group(), m = std(0xe0ae88, 0.55);
  g.add(mesh(new RoundedBoxGeometry(0.075, 0.024, 0.085, 2, 0.009), m));
  const finger = (x, z, yaw, c1, c2, l1, l2, r = 0.0085) => {
    const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.set(0, yaw, 0); const q1 = new THREE.Group(); q1.rotation.x = -c1; p.add(q1);
    q1.add(mesh(new THREE.CapsuleGeometry(r, l1, 3, 8), m, { pos: [0, 0, -l1 / 2], rot: [Math.PI / 2, 0, 0] }));
    const q2 = new THREE.Group(); q2.position.z = -l1; q2.rotation.x = -c2; q1.add(q2); q2.add(mesh(new THREE.CapsuleGeometry(r * 0.92, l2, 3, 8), m, { pos: [0, 0, -l2 / 2], rot: [Math.PI / 2, 0, 0] })); g.add(p);
  };
  const P = {
    rest: [[-0.035, -0.02, 0.4, 0.5, 0.5, 0.03, 0.025], [-0.022, -0.04, 0, 0.35, 0.4, 0.036, 0.028], [-0.002, -0.042, 0, 0.4, 0.45, 0.04, 0.03], [0.018, -0.04, 0, 0.45, 0.5, 0.036, 0.026], [0.034, -0.036, 0, 0.5, 0.55, 0.028, 0.022]],
    pinch: [[-0.036, -0.01, -0.45, 0.85, 0.5, 0.034, 0.028], [-0.022, -0.04, 0, 0.95, 0.75, 0.038, 0.03], [-0.002, -0.042, 0, 1.3, 1.1, 0.04, 0.03], [0.018, -0.04, 0, 1.4, 1.2, 0.036, 0.026], [0.034, -0.036, 0, 1.5, 1.2, 0.028, 0.022]],
    point: [[-0.035, -0.02, 0.2, 1.1, 0.6, 0.03, 0.025], [-0.022, -0.04, 0, 0.0, 0.0, 0.04, 0.032], [-0.002, -0.042, 0, 1.4, 1.2, 0.04, 0.03], [0.018, -0.04, 0, 1.5, 1.2, 0.036, 0.026], [0.034, -0.036, 0, 1.5, 1.2, 0.028, 0.022]],
  }[pose];
  P.forEach((f, i) => finger(f[0], f[1], f[2], f[3], f[4], f[5], f[6], i === 0 ? 0.0095 : 0.0085));
  if (mirror) g.scale.x = -1; return g;
}

// ---- the user ----
function sp_user(arm = 'rest', handPose = 'rest') {
  const g = new THREE.Group(), skin = std(0xe0ae88, 0.55), shirt = std(0x3d6a86, 0.85), pant = std(0x252936, 0.8), hair = std(0x1c1411, 0.7), X = sp_X;
  for (const s of [-1, 1]) { const x = X + s * 0.1; g.add(sp_limb(V3(x, 0.58, 2.14), V3(x, 0.6, 1.6), 0.07, pant), sp_limb(V3(x, 0.6, 1.6), V3(x, 0.08, 1.55), 0.055, pant), mesh(new RoundedBoxGeometry(0.09, 0.06, 0.2, 2, 0.02), std(0x16161a, 0.6), { pos: [x, 0.03, 1.48] })); }
  const tg = new THREE.Group(); tg.position.set(X, 0.58, 2.15); tg.rotation.x = -0.2; tg.add(mesh(new RoundedBoxGeometry(0.4, 0.52, 0.23, 4, 0.08), shirt, { pos: [0, 0.27, 0] })); g.add(tg);
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.12, 12), skin, { pos: [X, 1.1, 1.99], rot: [-0.3, 0, 0] }));
  const head = new THREE.Group(); head.position.set(X, 1.21, 1.93); g.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.095, 24, 18), skin, { scale: [0.92, 1.1, 1.02] }));
  head.add(mesh(new THREE.SphereGeometry(0.1, 24, 14, 0, TAU, 0, Math.PI * 0.55), hair, { pos: [0, 0.006, 0.012], scale: [0.95, 1.08, 1.06] }));
  const vis = std(0x090b10, 0.12, 0.6); const visor = mesh(new RoundedBoxGeometry(0.2, 0.088, 0.075, 3, 0.03), vis, { pos: [0, 0.02, -0.098] }); head.add(visor);
  head.add(mesh(new RoundedBoxGeometry(0.17, 0.05, 0.01, 2, 0.004), basic(0x3bd6ff, { toneMapped: false }), { pos: [0, 0.02, -0.138], cast: false, receive: false }));
  head.visorFace = V3(0, 0.02, -0.14);
  const strap = std(0x14171d, 0.5, 0.2); head.add(mesh(new THREE.TorusGeometry(0.1, 0.011, 8, 32), strap, { pos: [0, 0.03, 0.005], rot: [Math.PI / 2, 0, 0], scale: [0.93, 1.02, 1] }));
  const top = mesh(new THREE.TorusGeometry(0.1, 0.01, 8, 24, Math.PI), strap, { pos: [0, 0.02, 0.0], rot: [0, Math.PI / 2, 0], scale: [1, 1.05, 1] }); head.add(top);
  const Sh = (s) => V3(X + s * 0.2, 1.03, 2.05);
  const arms = [[-1, 'rest'], [1, arm]];
  for (const [s, a] of arms) {
    const el = a === 'rest' || a === 'knee' ? V3(X + s * 0.24, 0.78, 1.95) : V3(X + s * 0.22, 0.8, 1.88);
    const hd = a === 'rest' ? V3(X + s * 0.12, 0.74, 1.66) : a === 'raised' ? V3(X + 0.12, 1.02, 1.5) : V3(X + 0.12, 0.74, 1.66);
    g.add(sp_limb(Sh(s), el, 0.045, shirt), sp_limb(el, hd.clone().add(V3(0, 0, 0.05)), 0.04, shirt));
    const hand = sp_hand(s === 1 ? handPose : 'rest', s === -1); hand.position.copy(hd); hand.rotation.y = s === 1 ? 0.1 : -0.1; if (a === 'raised') hand.rotation.x = 0.35; g.add(hand);
    if (s === 1) g.hand = hand;
  }
  g.head = head; g.HAND_R = V3(X + 0.12, 0.74, 1.66);
  return g;
}

// ---- room ----
function sp_room(ctx) {
  const sc = ctx.scene, wallM = std(0x2d3242, 0.92), wood = std(0x6a5239, 0.55);
  sc.add(mesh(new THREE.PlaneGeometry(9, 8).rotateX(-Math.PI / 2), std(0x43362b, 0.5, 0.05), { cast: false, pos: [0, 0, 0] }));
  sc.add(mesh(new THREE.PlaneGeometry(9, 4), wallM, { cast: false, pos: [0, 2, -2.7] }), mesh(new THREE.PlaneGeometry(8, 4), wallM, { cast: false, pos: [-3.6, 2, 1], rot: [0, Math.PI / 2, 0] }), mesh(new THREE.PlaneGeometry(8, 4), wallM, { cast: false, pos: [3.6, 2, 1], rot: [0, -Math.PI / 2, 0] }));
  const rug = mesh(new THREE.PlaneGeometry(2.8, 2.0).rotateX(-Math.PI / 2), std(0x384a5c, 0.97), { cast: false, pos: [sp_X, 0.004, 0.85] }); sc.add(rug);
  // window with dusk skyline
  const sky = canvasTex(512, 400, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a2a6e'); gr.addColorStop(0.55, '#a8507a'); gr.addColorStop(0.82, '#ff9360'); gr.addColorStop(1, '#ffc27a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(5); for (let i = 0; i < 16; i++) { const bw = 20 + r() * 40, bh = 40 + r() * 120, x = i * 34 - 10; g.fillStyle = `rgb(${30 + r() * 15},${24 + r() * 12},${48 + r() * 14})`; g.fillRect(x, h - bh, bw, bh); g.fillStyle = '#ffd88a'; for (let k = 0; k < bh / 14; k++) for (let q = 0; q < bw / 12; q++) if (r() > 0.6) g.fillRect(x + 4 + q * 11, h - bh + 6 + k * 14, 4, 5); } });
  ctx.winMat = new THREE.MeshBasicMaterial({ map: sky, toneMapped: false, color: C(0xffffff).multiplyScalar(O_WIN(ctx)) });
  sc.add(mesh(new THREE.PlaneGeometry(1.7, 1.35), ctx.winMat, { cast: false, receive: false, pos: [0.95, 1.55, -2.66] }));
  const fr = std(0x15171d, 0.6); for (const [w, h, x, y] of [[1.8, 0.07, 0.95, 2.25], [1.8, 0.07, 0.95, 0.85], [0.07, 1.45, 0.08, 1.55], [0.07, 1.45, 1.82, 1.55], [0.04, 1.35, 0.95, 1.55], [1.7, 0.04, 0.95, 1.55]]) sc.add(mesh(new THREE.BoxGeometry(w, h, 0.08), fr, { pos: [x, y, -2.62] }));
  sc.add(mesh(new THREE.BoxGeometry(1.95, 0.05, 0.2), wood, { pos: [0.95, 0.82, -2.55] }));
  // sofa
  const fab = std(0x56606f, 0.95);
  sc.add(mesh(new RoundedBoxGeometry(2.3, 0.4, 0.95, 4, 0.06), fab, { pos: [sp_X + 0.05, 0.2, 2.1] }), mesh(new RoundedBoxGeometry(2.0, 0.13, 0.85, 4, 0.05), std(0x626d7d, 0.95), { pos: [sp_X + 0.05, 0.46, 2.1] }),
    mesh(new RoundedBoxGeometry(2.3, 0.55, 0.22, 4, 0.08), fab, { pos: [sp_X + 0.05, 0.64, 2.52] }), mesh(new RoundedBoxGeometry(0.2, 0.6, 0.95, 4, 0.07), fab, { pos: [sp_X - 1.12, 0.3, 2.1] }), mesh(new RoundedBoxGeometry(0.2, 0.6, 0.95, 4, 0.07), fab, { pos: [sp_X + 1.22, 0.3, 2.1] }));
  const cush = mesh(new RoundedBoxGeometry(0.4, 0.38, 0.12, 3, 0.05), std(0xc79a5b, 0.9), { pos: [sp_X + 0.72, 0.7, 2.32], rot: [-0.15, -0.3, 0.1] }); sc.add(cush);
  // low table
  const tw = std(0x7a5c3d, 0.45); ctx.tableTop = 0.42;
  sc.add(mesh(new RoundedBoxGeometry(1.3, 0.04, 0.8, 3, 0.012), tw, { pos: [sp_X, 0.4, 0.62] }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) sc.add(mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.38, 10), std(0x15161a, 0.5, 0.6), { pos: [sp_X + sx * 0.58, 0.19, 0.62 + sz * 0.33] }));
  sc.add(mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.08, 20), std(0xe9e4dc, 0.35), { pos: [sp_X + 0.5, 0.46, 0.8] }), mesh(new THREE.BoxGeometry(0.2, 0.025, 0.14), std(0x2c4a6a, 0.7), { pos: [sp_X - 0.5, 0.4325, 0.82], rot: [0, 0.3, 0] }));
  // floor lamp
  const lp = V3(1.6, 0, -0.4); ctx.lampPos = lp.clone().setY(1.5);
  sc.add(mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.025, 24), std(0x1a1a1e, 0.4, 0.7), { pos: [lp.x, 0.013, lp.z] }), mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.3, 8), std(0x1a1a1e, 0.4, 0.7), { pos: [lp.x, 0.66, lp.z] }));
  ctx.shadeMat = new THREE.MeshStandardMaterial({ color: 0xffd9a8, emissive: 0xffa860, emissiveIntensity: 1.3, side: THREE.DoubleSide, roughness: 0.9 });
  sc.add(mesh(new THREE.CylinderGeometry(0.17, 0.24, 0.32, 28, 1, true), ctx.shadeMat, { cast: false, pos: [lp.x, 1.5, lp.z] }));
  // plant
  const pl = new THREE.Group(); pl.add(mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.4, 24), std(0x8a7660, 0.8), { pos: [0, 0.2, 0] })); const r = rng(8), lm = std(0x2f5a3a, 0.7, 0, { side: THREE.DoubleSide });
  for (let i = 0; i < 12; i++) { const l = mesh(new THREE.SphereGeometry(0.2, 10, 8).scale(0.4, 1.7, 0.08), lm, { pos: [0, 0.75, 0] }); l.rotation.set((r() - 0.5) * 0.9, r() * TAU, (r() - 0.5) * 0.9); l.position.set(Math.sin(l.rotation.y) * 0.1, 0.55 + r() * 0.3, Math.cos(l.rotation.y) * 0.1); pl.add(l); }
  pl.position.set(-2.1, 0, -1.2); sc.add(pl);
  // lights
  ctx.hemi = new THREE.HemisphereLight(0x4a5788, 0x20180f, 0.55); ctx.lamp = new THREE.PointLight(0xffa860, 22, 0, 2); ctx.lamp.position.copy(ctx.lampPos).add(V3(-0.1, 0, 0.1));
  ctx.win = new THREE.SpotLight(0x7f9cff, 55, 0, 1.1, 1, 2); ctx.win.position.set(0.95, 1.6, -2.4); ctx.win.target.position.set(sp_X, 0.9, 0.8);
  ctx.fill = dir(0x9fb0e0, 0.5, [-2.5, 3.2, 4.2], { target: [sp_X, 1, 1] });
  addAll(sc, ctx.hemi, ctx.lamp, ctx.win, ctx.fill);
}
function O_WIN(ctx) { return ctx.O.winK ?? 1; }

// ---- instance wrapper ----
function sp_inst(O, setup) {
  const scene = new THREE.Scene(); scene.background = C(0x07090f); scene.environment = studioEnv(); scene.environmentIntensity = O.envI ?? 0.3;
  const ctx = { scene, upd: [], O, anim: false };
  sp_room(ctx);
  ctx.panel = sp_panel(O.panel || {}); ctx.panel.g.position.copy(sp_PC); scene.add(ctx.panel.g);
  ctx.user = sp_user(O.arm || 'rest', O.hand || 'rest'); scene.add(ctx.user);
  setup(ctx);
  const o = { scene, camera: cam(O.fov ?? 40, O.camPos ?? [-1.55, 1.8, 3.55], O.look ?? [-0.18, 1.0, 0.55]), target: V3(-0.25, 1.0, 0.7), animated: ctx.anim, still: O.still ?? 1.2, replay: ctx.anim };
  if (ctx.anim) o.update = (t) => ctx.upd.forEach((f) => f(t, o)); else ctx.upd.forEach((f) => f(0, o));
  if (ctx.post) o.post = ctx.post; if (ctx.render) o.render = ctx.render; if (ctx.tech) o.tech = ctx.tech; if (ctx.dispose) o.dispose = ctx.dispose;
  o.ctx = ctx; return o;
}

// ================= sctrl =================
const sp_worldOf = (P, v) => P.g.localToWorld(v.clone());
function sp_frame(P, i, color = 0x4fd2ff, k = 2.2) {
  const sz = P.photoSize, s = sp_rr(sz.x + 0.016, sz.y + 0.016, 0.02); s.holes.push(sp_rr(sz.x + 0.002, sz.y + 0.002, 0.014));
  const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false, curveSegments: 8 }), basic(sp_hdr(color, k), { toneMapped: false }), { cast: false, receive: false });
  m.position.copy(P.photoLocal(i)).add(V3(0, 0, 0.003)); return m;
}
function sp_reticle(color = 0xffffff) { const g = new THREE.Group(); g.add(mesh(new THREE.RingGeometry(0.024, 0.032, 32), basic(sp_hdr(color, 2), { toneMapped: false, side: THREE.DoubleSide }), { cast: false, receive: false }), mesh(new THREE.CircleGeometry(0.009, 16), basic(sp_hdr(color, 2), { toneMapped: false }), { cast: false, receive: false })); return g; }

DEF.push(
  // 0 空間面板
  { p: [['面板', '1.1 × 0.8 m 磨砂玻璃'], ['面板距眼', '1.2 m'], ['中心高度', '離地 1.3 m（眼高 1.2 m）']], m: () => sp_inst({}, (c) => {
    const P = c.panel; c.scene.add(sp_dim(V3(sp_X, 1.22, 1.8), V3(sp_X, 1.22, sp_PZ + 0.02), 0xffd24a, '面板距眼 1.2 m', V3(0.02, 0.1, 0)));
    c.scene.add(sp_dim(V3(0.36, 0.9, sp_PZ), V3(0.36, 1.7, sp_PZ), 0x4fd2ff, '高 0.8 m', V3(0.18, 0, 0), 12));
    c.scene.add(sp_dim(V3(0.5, 0, sp_PZ), V3(0.5, 1.3, sp_PZ), 0x9affb0, '離地 1.3 m', V3(0.2, 0, 0), 18)); }) },
  // 1 凝視＋捏合
  { p: [['選取', '視線落在第二張相片'], ['確認', '右手於膝上捏合（食指＋拇指）'], ['視線射線', '眼 → 面板 1.2 m']], m: () => sp_inst({ hand: 'pinch' }, (c) => {
    const P = c.panel, tgt = sp_worldOf(P, P.photoLocal(1)), from = c.user.head.localToWorld(V3(0, 0.02, -0.16)); P.g.add(sp_frame(P, 1, 0x4fd2ff));
    c.scene.add(sp_dots(0xffe27a, 28, 0.0065).set(from, tgt.clone().add(V3(0, 0, 0.01))));
    const ret = sp_reticle(0xffffff); ret.position.copy(P.photoLocal(1)).add(V3(0, 0, 0.012)); P.g.add(ret);
    const hp = c.user.HAND_R.clone().add(V3(0, 0.02, -0.1)); const gl = sp_glow(0x7fe8ff, 0.2, 1.4); gl.position.copy(hp); c.scene.add(gl);
    const l1 = sp_label('視線', { h: 0.08, ac: '#ffe27a' }); l1.position.copy(from).lerp(tgt, 0.45).add(V3(-0.13, 0.08, 0)); c.scene.add(l1);
    const l2 = sp_label('捏合', { h: 0.08, ac: '#7fe8ff' }); l2.position.copy(hp).add(V3(0.2, 0.1, 0)); c.scene.add(l2); }) },
  // 2 手部射線
  { p: [['手勢', '右手抬至胸前，食指指向面板'], ['射線', '手 → 游標，約 1.1 m'], ['游標', '落在第五張相片']], m: () => sp_inst({ arm: 'raised', hand: 'point' }, (c) => {
    const P = c.panel, tgt = sp_worldOf(P, P.photoLocal(4)).add(V3(0.0, 0, 0.012)), from = V3(sp_X + 0.12, 1.0, 1.4);
    c.scene.add(sp_beam(from, tgt, 0.002, 0.007, new THREE.MeshBasicMaterial({ color: sp_hdr(0x6fe0ff, 2), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })));
    c.scene.add(sp_beam(from, tgt, 0.0015, 0.0015, basic(sp_hdr(0xbff6ff, 2.5), { toneMapped: false })));
    const ret = sp_reticle(0x9af0ff); ret.position.copy(tgt); c.scene.add(ret); const g1 = sp_glow(0x6fe0ff, 0.14, 1.5); g1.position.copy(tgt).add(V3(0, 0, 0.01)); c.scene.add(g1);
    const g2 = sp_glow(0x6fe0ff, 0.12, 1.5); g2.position.copy(from); c.scene.add(g2); P.g.add(sp_frame(P, 4, 0x6fe0ff));
    const l = sp_label('手部射線', { h: 0.08, ac: '#6fe0ff' }); l.position.copy(from).lerp(tgt, 0.5).add(V3(0.22, 0.06, 0)); c.scene.add(l); }) },
  // 3 體積窗口
  { p: [['窗口', '0.6 × 0.55 × 0.5 m 玻璃箱'], ['內容', '3D 相片方塊，慢速旋轉'], ['把手', '底部橫條，可抓取整個窗口']], m: () => sp_inst({}, (c) => {
    c.panel.g.visible = false; c.anim = true; const cx = sp_X, cy = 1.3, cz = sp_PZ;
    const box = mesh(new RoundedBoxGeometry(0.62, 0.55, 0.5, 4, 0.025), phys({ color: 0xcfe0ff, roughness: 0.06, transmission: 0.92, thickness: 0.3, ior: 1.2, transparent: true, opacity: 0.55, clearcoat: 1, side: THREE.FrontSide, depthWrite: false }), { cast: false, receive: false, pos: [cx, cy, cz] }); c.scene.add(box);
    const ed = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.62, 0.55, 0.5)), new THREE.LineBasicMaterial({ color: sp_hdr(0x9fe4ff, 2), toneMapped: false })); ed.position.copy(box.position); c.scene.add(ed);
    const mats = [0, 1, 2, 3, 4, 5].map((i) => { const t = canvasTex(256, 256, (g) => { g.fillStyle = '#10141f'; g.fillRect(0, 0, 256, 256); sp_drawPhoto(g, i, 8, 8, 240, 240); }); return std(0xffffff, 0.45, 0, { map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.5 }); });
    const cube = mesh(new RoundedBoxGeometry(0.27, 0.27, 0.27, 3, 0.02), mats, { pos: [cx, cy, cz] }); c.scene.add(cube);
    const handle = mesh(new THREE.CapsuleGeometry(0.014, 0.26, 4, 12), basic(sp_hdr(0xffffff, 1.5), { toneMapped: false }), { cast: false, pos: [cx, cy - 0.275 - 0.05, cz + 0.2], rot: [0, 0, Math.PI / 2] }); c.scene.add(handle);
    const hg = sp_glow(0x7fe0ff, 0.5, 0.8); hg.position.copy(handle.position); c.scene.add(hg);
    const pad = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.006, 32), basic(sp_hdr(0x4fb8ff, 1.2), { toneMapped: false }), { cast: false, pos: [cx, cy - 0.268, cz] }); c.scene.add(pad);
    const l = sp_label('把手', { h: 0.07, ac: '#ffffff' }); l.position.copy(handle.position).add(V3(0.28, -0.04, 0)); c.scene.add(l);
    const l2 = sp_label('有邊界的 3D 容器', { h: 0.07, ac: '#9fe4ff' }); l2.position.set(cx, cy + 0.42, cz); c.scene.add(l2);
    c.upd.push((t) => { cube.rotation.y = t * 0.8; cube.rotation.x = 0.35; cube.position.y = cy + Math.sin(t * 1.6) * 0.012; }); }) },
  // 4 空間錨點
  { p: [['錨點', '桌面 1 個、牆面 1 個'], ['連線', '虛線連到面板的下緣與左上角'], ['行為', '走開再回來，面板仍在原處']], m: () => sp_inst({}, (c) => {
    const anchor = (pos, color, text) => { const cv = canvasTex(128, 128, (g) => { g.fillStyle = 'rgba(10,14,24,.85)'; g.beginPath(); g.arc(64, 64, 58, 0, TAU); g.fill(); g.strokeStyle = '#' + C(color).getHexString(); g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 56, 0, TAU); g.stroke(); g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(64, 36, 9, 0, TAU); g.moveTo(64, 45); g.lineTo(64, 96); g.moveTo(46, 58); g.lineTo(82, 58); g.moveTo(34, 76); g.quadraticCurveTo(40, 100, 64, 98); g.quadraticCurveTo(88, 100, 94, 76); g.stroke(); });
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cv, depthTest: false, transparent: true, toneMapped: false })); s.scale.setScalar(0.17); s.position.copy(pos).add(V3(0, 0.1, 0)); s.renderOrder = 9;
      const gl = sp_glow(color, 0.3, 1.2); gl.position.copy(pos).add(V3(0, 0.01, 0)); const stem = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.1, 6), basic(sp_hdr(color, 2), { toneMapped: false }), { cast: false, pos: [pos.x, pos.y + 0.05, pos.z] });
      const ring = mesh(new THREE.RingGeometry(0.04, 0.055, 32).rotateX(-Math.PI / 2), basic(sp_hdr(color, 2), { toneMapped: false, side: THREE.DoubleSide }), { cast: false, pos: [pos.x, pos.y + 0.003, pos.z] });
      const l = sp_label(text, { h: 0.065, ac: '#' + C(color).getHexString() }); l.position.copy(pos).add(V3(0.22, 0.12, 0)); c.scene.add(s, gl, stem, ring, l); };
    const tp = V3(sp_X, 0.425, sp_PZ + 0.05), wp = V3(-0.55, 1.62, -2.55);
    anchor(tp, 0x5affb0, '桌面錨點'); anchor(wp, 0xffc84a, '牆面錨點');
    c.scene.add(sp_dashes(V3(sp_X, 0.9, sp_PZ), tp.clone().add(V3(0, 0.1, 0)), 0x5affb0, 8), sp_dashes(V3(sp_X - sp_PW / 2, 1.7, sp_PZ), wp.clone().add(V3(0, 0, 0.05)), 0xffc84a, 34, 0.0045)); }) },
  // 5 環境光照融合
  { p: [['環境光', '窗外暮光，暖橘偏右'], ['面板', '玻璃吃進暖色，右緣較亮'], ['接觸陰影', '面板在茶几上投出柔影']], m: () => sp_inst({ winK: 1.8, panel: { tint: 0xffd9b0, att: 0xffcfa0 } }, (c) => {
    const P = c.panel; c.win.color.set(0xffa86a); c.win.intensity = 90; c.hemi.intensity = 0.4;
    const sl = new THREE.SpotLight(0xffb878, 150, 0, 0.5, 1, 2); sl.position.set(-0.05, 3.3, 0.3); sl.target.position.set(sp_X, 0.42, 0.7); sl.castShadow = true; sl.shadow.mapSize.set(1024, 1024); sl.shadow.radius = 9; sl.shadow.bias = -0.0004; sl.shadow.camera.near = 1; sl.shadow.camera.far = 6; c.scene.add(sl, sl.target);
    P.glass.castShadow = true; c.scene.traverse((m) => { if (m.isMesh && m.geometry.type === 'BoxGeometry' || m.isMesh && m.geometry.type === 'RoundedBoxGeometry') m.receiveShadow = true; });
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(sp_PW, sp_PH), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (g, w) => { const gr = g.createLinearGradient(w, 0, 0, 0); gr.addColorStop(0, 'rgba(255,170,90,.9)'); gr.addColorStop(0.55, 'rgba(255,170,90,.12)'); gr.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.55 })); wash.position.z = P.z0 + 0.002; P.g.add(wash);
    const l = sp_label('窗光暖色 → 面板', { h: 0.07, ac: '#ffb878' }); l.position.set(sp_X + 0.6, 1.85, sp_PZ); c.scene.add(l); const l2 = sp_label('接觸陰影', { h: 0.07, ac: '#ffffff' }); l2.position.set(sp_X + 0.55, 0.56, sp_PZ + 0.45); c.scene.add(l2); }) },
  // 6 深度層級
  { p: [['背景窗口', '距眼 2.2 m，放大、調暗'], ['主面板', '距眼 1.2 m'], ['彈出層', '距眼 0.7 m，較小、偏下右']], m: () => sp_inst({}, (c) => {
    const P = c.panel, bg = sp_panel({ w: 1.5, h: 1.09, noBtn: true, emi: 0.35, tint: 0xb8c4ee, rim: 0x8aa0d8, rimK: 0.9 }); bg.g.position.set(sp_X - 0.1, 1.55, -0.4); c.scene.add(bg.g);
    const pop = sp_panel({ w: 0.55, h: 0.4, content: 'dialog', rim: 0xffffff, rimK: 2.2, thick: 0.03 }); pop.g.position.set(sp_X + 0.2, 1.0, 1.1); pop.g.rotation.x = -0.12; c.scene.add(pop.g);
    const mk = (t, pos, col) => { const l = sp_label(t, { h: 0.075, ac: col }); l.position.copy(pos); c.scene.add(l); };
    mk('背景 2.2 m', V3(sp_X - 0.1, 2.28, -0.4), '#8aa0ff'); mk('主面板 1.2 m', V3(sp_X - 0.5, 1.9, sp_PZ), '#ffffff'); mk('彈出層 0.7 m', V3(sp_X + 0.55, 1.28, 1.1), '#ffd24a');
    c.scene.add(sp_dots(0xffd24a, 14, 0.005).set(V3(sp_X + 0.9, 0.01, 1.8), V3(sp_X + 0.9, 0.01, -0.4))); }) },
  // 7 扇形選單
  { p: [['觸發', '右手捏合於胸前'], ['選項', '5 格半圓扇形，半徑 0.2 m'], ['選取', '手腕轉向，中間偏右那格亮起']], m: () => sp_inst({ arm: 'raised', hand: 'pinch' }, (c) => {
    const hp = V3(sp_X + 0.12, 0.98, 1.5), fan = new THREE.Group(); fan.position.copy(hp).add(V3(0, 0.04, -0.12)); fan.lookAt(fan.position.clone().add(V3(0, 0.68, 0.74).normalize())); c.scene.add(fan);
    const names = ['資訊', '刪除', '分享', '收藏', '編輯'], n = 5, gap = 0.05;
    for (let i = 0; i < n; i++) {
      const sel = i === 3, a0 = (n - 1 - i) * Math.PI / n + gap / 2, len = Math.PI / n - gap, ro = sel ? 0.25 : 0.215;
      const seg = mesh(new THREE.RingGeometry(0.085, ro, 20, 1, a0, len), std(sel ? 0x2aa8ff : 0x1a2338, 0.35, 0.1, { transparent: true, opacity: sel ? 0.96 : 0.86, side: THREE.DoubleSide, emissive: sel ? 0x1a78d0 : 0x0a1020, emissiveIntensity: sel ? 1.2 : 0.6 }), { cast: false, receive: false }); fan.add(seg);
      const am = a0 + len / 2, rr = (0.085 + ro) / 2, tp = textPlane(names[i], { h: sel ? 0.034 : 0.028, px: 70, color: sel ? '#ffffff' : '#c9d6f2', bg: null, weight: 700 }); tp.position.set(Math.cos(am) * rr, Math.sin(am) * rr, 0.004); fan.add(tp);
    }
    const g1 = sp_glow(0x4fb8ff, 0.5, 0.9); g1.position.set(0, 0, -0.01); fan.add(g1); c.scene.add(sp_beam(hp.clone().add(V3(0, 0.02, -0.12)), hp.clone().add(V3(0.1, 0.22, -0.12)).add(V3(0, 0, 0)), 0.0025, 0.0025, basic(sp_hdr(0xffe27a, 2), { toneMapped: false })));
    const l = sp_label('捏合展開 · 轉腕選取', { h: 0.075, ac: '#4fb8ff' }); l.position.copy(hp).add(V3(0.35, 0.3, -0.2)); c.scene.add(l); }) },
  // 8 世界鎖定 vs 頭部鎖定
  { p: [['綠面板', '世界鎖定：固定在桌子上方，不隨頭動'], ['橙面板', '頭部鎖定：貼在頭前 0.75 m，隨頭轉'], ['頭部動作', '左右轉 ±32°，週期 6 s']], m: () => sp_inst({ panel: { rim: 0x55ff9a, rimK: 2.2 } }, (c) => {
    c.anim = true; const hd = c.user.head, P = c.panel;
    const mini = sp_panel({ w: 0.46, h: 0.34, noBtn: true, rim: 0xff9a2a, rimK: 2.4, thick: 0.03, tint: 0xffe0c0 }); mini.g.position.set(0.16, -0.045, -0.75); hd.add(mini.g);
    const ln = sp_label('頭部鎖定', { h: 0.15 * 0.6, ac: '#ff9a2a' }); ln.position.set(0.16, 0.17, -0.75); hd.add(ln); ln.scale.multiplyScalar(0.9);
    const lw = sp_label('世界鎖定', { h: 0.08, ac: '#55ff9a' }); lw.position.set(sp_X, 1.85, sp_PZ); c.scene.add(lw);
    const arc = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.475, 48, 1, Math.PI / 2 - 0.56, 1.12).rotateX(-Math.PI / 2), basic(sp_hdr(0xffe27a, 1.6), { toneMapped: false, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })); arc.position.set(sp_X, 0.86, 1.93); arc.rotation.y = Math.PI; c.scene.add(arc);
    c.upd.push((t) => { hd.rotation.y = Math.sin(t * TAU / 6) * 0.56; }); }) },
  // 9 透視融合 Passthrough
  { p: [['左半', '相機畫面（顆粒、去飽和、略偏冷）'], ['右半', '虛擬環境（山湖暮色）'], ['交界', '對角線羽化帶，面板疊在最上層']], m: () => sp_inst({}, (c) => {
    c.anim = true; const P = c.panel; c.scene.remove(P.g);
    P.glass.material.transmission = 0; P.glass.material.transparent = true; P.glass.material.opacity = 0.42; P.glass.material.color.set(0xeaf2ff); P.glass.material.needsUpdate = true;
    const vl = new THREE.Scene(); vl.environment = studioEnv(); vl.environmentIntensity = 0.5; vl.add(P.g, new THREE.HemisphereLight(0xcfd8ff, 0x404058, 1.0), dir(0xffffff, 1.4, [-1, 3, 4], { target: [sp_X, 1.3, 0.6] }));
    const ve = new THREE.Scene(); const skyT = canvasTex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1a4a'); gr.addColorStop(0.42, '#3b2f8a'); gr.addColorStop(0.5, '#ff7ab0'); gr.addColorStop(0.56, '#ffb86a'); gr.addColorStop(1, '#1a4a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    ve.add(mesh(new THREE.SphereGeometry(40, 32, 20), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, toneMapped: false }), { cast: false }));
    ve.add(mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1d6f8f, roughness: 0.15, metalness: 0.4, emissive: 0x0b3a52 }), { cast: false }));
    const rr = rng(12); for (let i = 0; i < 9; i++) ve.add(mesh(new THREE.ConeGeometry(2.5 + rr() * 3, 3 + rr() * 5, 5), std(i % 2 ? 0x2a2a6a : 0x3a3380, 0.9, 0, { flatShading: true, emissive: 0x150f40 }), { cast: false, pos: [-18 + i * 4.8 + rr() * 2, 1.2, -16 - rr() * 4] }));
    ve.add(mesh(new THREE.SphereGeometry(1.4, 24, 16), basic(sp_hdr(0xfff0c0, 1.5), { toneMapped: false }), { cast: false, pos: [3.5, 7.5, -22] }), new THREE.HemisphereLight(0xb0a0ff, 0x204050, 1.2));
    const fh = hud((g, w, h) => { tag(g, '相機畫面（真實房間）', w * 0.03, h * 0.9, { size: 0.026, w }); tag(g, '虛擬環境', w * 0.97, h * 0.9, { size: 0.026, align: 'right', w }); });
    let ra, rb, W = 0, Hh = 0;
    const mat = new THREE.ShaderMaterial({ uniforms: { A: { value: null }, B: { value: null }, t: { value: 0 }, res: { value: new THREE.Vector2(1, 1) } }, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `uniform sampler2D A,B; uniform float t; uniform vec2 res; varying vec2 vUv;
        float hh(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
        void main(){ vec2 px=1./res; vec3 a=texture2D(A,vUv).rgb*.4; a+=texture2D(A,vUv+vec2(px.x*1.6,0.)).rgb*.15+texture2D(A,vUv-vec2(px.x*1.6,0.)).rgb*.15+texture2D(A,vUv+vec2(0.,px.y*1.6)).rgb*.15+texture2D(A,vUv-vec2(0.,px.y*1.6)).rgb*.15;
          float l=dot(a,vec3(.299,.587,.114)); vec3 f=mix(vec3(l),a,.5)*vec3(.92,1.0,1.1); f=pow(max(f,0.),vec3(.88))*1.12+.012;
          float n=hh(vUv*res+fract(t*3.1)*77.)-.5; f+=n*.09; f*=.93+.07*sin(vUv.y*res.y*1.4); f*=1.-.35*dot(vUv-.5,vUv-.5);
          vec3 b=texture2D(B,vUv).rgb; float m=smoothstep(.40,.68,vUv.x*.88+vUv.y*.22+.03);
          vec3 col=mix(f,b,m); gl_FragColor=vec4(col,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    const q = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); qm.frustumCulled = false; q.add(qm);
    c.render = (w, h, t, o) => {
      if (W !== w || Hh !== h) { ra?.dispose(); rb?.dispose(); const op = { type: THREE.HalfFloatType, samples: 4 }; ra = new THREE.WebGLRenderTarget(w, h, op); rb = new THREE.WebGLRenderTarget(w, h, op); W = w; Hh = h; }
      const cam2 = o.camera; R.setRenderTarget(ra); R.clear(); R.render(c.scene, cam2); R.setRenderTarget(rb); R.clear(); R.render(ve, cam2); R.setRenderTarget(null);
      mat.uniforms.A.value = ra.texture; mat.uniforms.B.value = rb.texture; mat.uniforms.t.value = t; mat.uniforms.res.value.set(w, h);
      R.setViewport(0, 0, w, h); R.render(q, qc); const ac = R.autoClear; R.autoClear = false; R.clearDepth(); R.render(vl, cam2); R.autoClear = ac; fh(w, h, t); };
    c.dispose = () => { ra?.dispose(); rb?.dispose(); mat.dispose(); };
    c.tech = ['自訂：三段渲染（房間 / 虛擬環境 / 面板）＋ 合成著色器（顆粒、去飽和、對角羽化）']; c.upd.push(() => { }); }) },
);
REG.sctrl = DEF.splice(0);

// ================= sfx =================
function sp_keyLight(c, shadow = true) { const k = spot(0xfff0dc, 70, [0.95, 2.3, 2.0], [sp_X, 1.25, sp_PZ], { angle: 0.5, pen: 0.8, shadow, radius: 4, decay: 2 }); c.scene.add(k, k.target); return k; }
DEF.push(
  // 0 玻璃深度
  { p: [['玻璃', '厚 5 cm，折射率 1.5，微色散'], ['層級', '按鈕浮起 4 cm、文字再浮 3 cm'], ['陰影', '右上主燈，各層在玻璃面上投影']], m: () => sp_inst({ panel: { th: 0.05, thick: 0.18, ior: 1.5, disp: 0.5, rough: 0.28, rimK: 2.4, btnShadow: true, rimW: 0.01 } }, (c) => {
    sp_keyLight(c); c.panel.btns.forEach((b) => { b.position.z += 0.036; b.pill.castShadow = true; b.lab.position.z = 0.03; }); const P = c.panel; P.content.position.z += 0.019;
    const fab = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 32).rotateX(Math.PI / 2), phys({ color: 0xff6f9c, roughness: 0.3, clearcoat: 1, emissive: 0xff3a70, emissiveIntensity: 0.4 }), { pos: [0.42, 0.22, P.z0 + 0.06] }); P.g.add(fab);
  }) },
  // 1 發光描邊
  { p: [['描邊', '青→洋紅漸層，寬 1.2 cm，亮度 ×3.5'], ['輝光', 'Bloom 強度 0.9、半徑 0.6'], ['房間', '亮度降低，突出霓虹']], m: () => {
    const o = sp_inst({ envI: 0.12, winK: 0.7, panel: { rimW: 0.012, rimK: 1 } }, (c) => {
      c.lamp.intensity = 6; c.hemi.intensity = 0.25; c.fill.intensity = 0.25; c.win.intensity = 30; const P = c.panel, ps = P.rim.geometry.attributes.position, col = new Float32Array(ps.count * 3);
      for (let i = 0; i < ps.count; i++) { const u = (ps.getX(i) / sp_PW + 0.5 + (0.5 - ps.getY(i) / sp_PH) * 0.35) / 1.35, k = C(0x1fe8ff).lerp(C(0xff2ad8), clamp(u, 0, 1)).multiplyScalar(3.5); col[i * 3] = k.r; col[i * 3 + 1] = k.g; col[i * 3 + 2] = k.b; }
      P.rim.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3)); P.rim.material.vertexColors = true; P.rim.material.color.set(0xffffff); P.rim.material.needsUpdate = true;
      const a = new THREE.PointLight(0x20e0ff, 5, 0, 2); a.position.set(sp_X - 0.6, 1.3, sp_PZ + 0.25); const b = new THREE.PointLight(0xff2ad8, 5, 0, 2); b.position.set(sp_X + 0.6, 1.3, sp_PZ + 0.25); c.scene.add(a, b);
      c.post = (comp, oo, w, h) => comp.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.9, 0.6, 0.62)); });
    return o; } },
  // 2 物理彈簧面板
  { p: [['彈簧', '剛度 ω = 14 rad/s，阻尼比 ζ = 0.2'], ['拉開', '下拉 0.22 m、傾斜 7°'], ['過程', '放手 → 衰減擺盪約 2 s → 靜止']], m: () => sp_inst({}, (c) => {
    c.anim = true; const P = c.panel; const hel = new THREE.CatmullRomCurve3(Array.from({ length: 121 }, (_, i) => { const u = i / 120, a = u * TAU * 7; return V3(Math.cos(a) * 0.05, u, Math.sin(a) * 0.05); }));
    const coil = mesh(new THREE.TubeGeometry(hel, 160, 0.006, 6), std(0xd8e2f0, 0.25, 0.9), { cast: false }); const cg = new THREE.Group(); cg.add(coil); c.scene.add(cg);
    const base = V3(sp_X, 0.42, sp_PZ), l = sp_label('彈簧', { h: 0.07, ac: '#d8e2f0' }); c.scene.add(l);
    c.upd.push((t) => { const p = t % 4.2, pull = p < 0.6 ? ease.io(p / 0.6) : 1; let y, r;
      if (p < 0.6) { y = -0.22 * pull; r = 0.12 * pull; } else if (p < 3.4) { const s = p - 0.6, e = Math.exp(-2.8 * s) * Math.cos(14 * s); y = -0.22 * e; r = 0.12 * e; } else { y = 0; r = 0; }
      P.g.position.set(sp_X, sp_PC.y + y, sp_PZ); P.g.rotation.z = r; P.g.rotation.x = r * 0.35; const top = sp_PC.y - sp_PH / 2 + y; cg.position.copy(base); cg.scale.set(1, Math.max(top - 0.42, 0.05), 1); l.position.set(sp_X + 0.18, (top + 0.42) / 2, sp_PZ + 0.04); }); }) },
  // 3 凝視高亮
  { p: [['視線', '由左至右掃過 3 顆按鈕，每顆停 1.2 s'], ['高亮', '被看的按鈕浮起 4 cm、放大 8%'], ['光暈', '加色柔光，其餘維持原狀']], m: () => sp_inst({ panel: { btnShadow: true } }, (c) => {
    c.anim = true; sp_keyLight(c); const P = c.panel, ret = sp_reticle(0xffe27a), ray = sp_dots(0xffe27a, 26, 0.0055); c.scene.add(ray); P.g.add(ret);
    const gls = P.btns.map((b) => { const g = sp_glow(0x7fd8ff, 0.55, 1.2); g.position.set(0, 0, -0.002); b.add(g); g.visible = true; g.material.opacity = 0; g.material.transparent = true; return g; });
    const from = c.user.head.localToWorld(V3(0, 0.02, -0.16)), tmp = V3(), cur = { x: 0 };
    c.upd.push((t) => { const p = (t % 4.2) / 1.4, i = Math.min(2, Math.floor(p)), f = p - i, e = ease.io(clamp(f / 0.28, 0, 1)), prev = Math.max(0, i - 1), x = i === 0 ? P.btns[0].rest.x : lerp(P.btns[prev].rest.x, P.btns[i].rest.x, e);
      ret.position.set(x, P.btns[0].rest.y, P.z0 + 0.06); P.g.localToWorld(tmp.copy(ret.position)); ray.set(from, tmp);
      P.btns.forEach((b, k) => { const on = k === i ? (i === 0 ? 1 : e) : (k === i - 1 ? 1 - e : 0); b.position.z = b.rest.z + 0.04 * on; b.scale.setScalar(1 + 0.08 * on); gls[k].material.opacity = on; b.pill.material.emissiveIntensity = 0.5 + 1.0 * on; }); }); }) },
  // 4 捏合縮放
  { p: [['手勢', '雙手各捏住對角，沿對角線拉開／收攏'], ['縮放', '0.8× ↔ 1.25×，等比例'], ['週期', '4 s']], m: () => sp_inst({}, (c) => {
    c.anim = true; const P = c.panel, hands = [sp_hand('pinch', true), sp_hand('pinch', false)], arms = [], skin = std(0x3d6a86, 0.85);
    hands.forEach((h) => { h.rotation.x = 0.2; c.scene.add(h); }); const sh = [V3(sp_X - 0.2, 1.03, 2.05), V3(sp_X + 0.2, 1.03, 2.05)]; const arrows = [sp_glow(0xffe27a, 0.16, 1.5), sp_glow(0xffe27a, 0.16, 1.5)]; c.scene.add(...arrows);
    const lab = sp_label('拉開放大 · 收攏縮小', { h: 0.08, ac: '#ffe27a' }); c.scene.add(lab); const links = [new THREE.Group(), new THREE.Group()]; c.scene.add(...links);
    c.upd.push((t) => { const p = t % 4, s = p < 0.6 ? 0.8 : p < 2.0 ? lerp(0.8, 1.25, ease.io((p - 0.6) / 1.4)) : p < 2.6 ? 1.25 : p < 3.8 ? lerp(1.25, 0.8, ease.io((p - 2.6) / 1.2)) : 0.8;
      P.g.scale.setScalar(s); const hw = sp_PW / 2 * s, hh = sp_PH / 2 * s, cs = [V3(sp_X - hw, 1.3 - hh, sp_PZ + 0.05), V3(sp_X + hw, 1.3 + hh, sp_PZ + 0.05)];
      hands.forEach((h, k) => { h.position.copy(cs[k]).add(V3(k ? 0.05 : -0.05, k ? 0.05 : -0.05, 0.08)); h.rotation.y = k ? -0.5 : 0.5; arrows[k].position.copy(cs[k]).add(V3(0, 0, 0.03)); links[k].clear(); links[k].add(sp_limb(sh[k], h.position.clone().add(V3(0, 0, 0.1)), 0.04, skin)); });
      lab.position.set(sp_X, 1.3 + sp_PH / 2 * s + 0.1, sp_PZ) }); }) },
  // 5 空間音效視覺化
  { p: [['聲源', '落地喇叭，右前方 1.9 m'], ['音波環', '4 圈朝使用者擴張，半徑 0.1 → 0.9 m，越遠越淡'], ['週期', '2.4 s 一輪']], m: () => sp_inst({}, (c) => {
    c.anim = true; const sp = V3(1.55, 0, 0.25); c.scene.add(mesh(new RoundedBoxGeometry(0.3, 0.95, 0.28, 3, 0.03), std(0x1a1c22, 0.5, 0.2), { pos: [sp.x, 0.475, sp.z] }));
    for (const y of [0.72, 0.36]) c.scene.add(mesh(new THREE.CylinderGeometry(y > 0.5 ? 0.06 : 0.1, y > 0.5 ? 0.06 : 0.1, 0.02, 24).rotateX(Math.PI / 2), std(0x3a3d46, 0.6, 0.3), { pos: [sp.x - 0.04, y, sp.z - 0.145] }));
    const o0 = V3(sp.x - 0.06, 0.62, sp.z - 0.2), toU = sp_EYE.clone().sub(o0).setY(0.2).normalize(), toP = V3(sp_X + 0.3, 1.25, sp_PZ).sub(o0).normalize(), dirv = toP;
    const rings = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), new THREE.MeshBasicMaterial({ color: sp_hdr(0x5fe0ff, 2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.lookAt(dirv); c.scene.add(m); return m; });
    const l = sp_label('聲源', { h: 0.075, ac: '#5fe0ff' }); l.position.set(sp.x, 1.12, sp.z); c.scene.add(l);
    c.upd.push((t) => { rings.forEach((m, i) => { const u = ((t / 2.4 * 4 + i) % 4) / 4 * 1.0, d = u * 2.4; m.position.copy(o0).addScaledVector(dirv, d); m.scale.setScalar(0.1 + u * 0.8); m.material.opacity = Math.pow(1 - u, 1.4) * 0.95; m.material.color.copy(sp_hdr(0x5fe0ff, 2)); }); }); }) },
  // 6 粒子引導
  { p: [['粒子', '90 顆，沿 3 次貝茲曲線流動'], ['起點', '眼前 → 終點：「編輯」按鈕'], ['速度', '約 0.45 m/s，終點收攏發亮']], m: () => sp_inst({}, (c) => {
    c.anim = true; const P = c.panel, N = 90, a = c.user.head.localToWorld(V3(0, -0.02, -0.18)), b = sp_worldOf(P, P.btns[2].rest).add(V3(0, 0, 0.012));
    const curve = new THREE.CubicBezierCurve3(a, a.clone().add(V3(0.3, 0.35, -0.3)), b.clone().add(V3(0.2, 0.45, 0.55)), b);
    const geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 3), col = new Float32Array(N * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: sp_glowTex(), size: 0.07, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); pts.frustumCulled = false; c.scene.add(pts);
    const r = rng(3), off = Array.from({ length: N }, () => [r(), (r() - 0.5) * 0.05, (r() - 0.5) * 0.05, (r() - 0.5) * 0.05]), tg = sp_glow(0x7fe8ff, 0.4, 1.4); tg.position.copy(b).add(V3(0, 0, 0.03)); c.scene.add(tg);
    const ring = mesh(new THREE.RingGeometry(0.1, 0.113, 40), basic(sp_hdr(0x7fe8ff, 2), { toneMapped: false, transparent: true, side: THREE.DoubleSide }), { cast: false, receive: false }); ring.position.copy(b).add(V3(0, 0, 0.02)); c.scene.add(ring);
    const tmp = V3(); const l = sp_label('下一步：編輯', { h: 0.07, ac: '#7fe8ff' }); l.position.copy(b).add(V3(0.32, -0.12, 0.05)); c.scene.add(l);
    c.upd.push((t) => { for (let i = 0; i < N; i++) { const u = (off[i][0] + t * 0.22) % 1; curve.getPoint(u, tmp); const w = Math.sin(u * Math.PI) * 1, sc = 1 - Math.pow(u, 3); pos[i * 3] = tmp.x + off[i][1] * sc + Math.sin(t * 3 + i) * 0.006; pos[i * 3 + 1] = tmp.y + off[i][2] * sc; pos[i * 3 + 2] = tmp.z + off[i][3] * sc; const k = clamp(Math.min(u * 6, 1) * (1 - Math.pow(u, 6)), 0, 1) * (0.5 + 1.1 * u); col[i * 3] = 0.35 * k * 1.6; col[i * 3 + 1] = 0.9 * k * 1.6; col[i * 3 + 2] = 1.0 * k * 1.6; }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; const pu = (t % 1.4) / 1.4; ring.scale.setScalar(0.6 + pu * 0.8); ring.material.opacity = 1 - pu; }); }) },
  // 7 環境融合漸變
  { p: [['落地燈', '色相循環：暖橘 → 洋紅 → 青 → 紫，12 s'], ['面板', '玻璃底色與邊緣光暈跟燈色'], ['羽化', '邊緣加色光暈向內漸淡']], m: () => sp_inst({}, (c) => {
    c.anim = true; const P = c.panel, cols = [0xff9a50, 0xff4fa0, 0x3ee0ff, 0x8a6bff].map(C), wash = new THREE.Mesh(new THREE.PlaneGeometry(sp_PW, sp_PH), new THREE.MeshBasicMaterial({ map: canvasTex(128, 96, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, w * 0.62); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.95)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { srgb: false }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.55 })); wash.position.z = P.z0 + 0.002; P.g.add(wash);
    const pl2 = new THREE.PointLight(0xffffff, 6, 0, 2); pl2.position.set(0.6, 1.3, 0.9); c.scene.add(pl2); const cc = C(0xffffff);
    c.upd.push((t) => { const u = (t % 12) / 3, i = Math.floor(u), f = u - i, e = f * f * (3 - 2 * f); cc.copy(cols[i % 4]).lerp(cols[(i + 1) % 4], e);
      c.lamp.color.copy(cc); c.shadeMat.emissive.copy(cc); pl2.color.copy(cc); P.glass.material.color.copy(cc).lerp(C(0xffffff), 0.55); P.glass.material.attenuationColor.copy(cc).lerp(C(0xffffff), 0.5); P.rimMat.color.copy(cc).multiplyScalar(2.2).lerp(C(0xffffff), 0.1); wash.material.color.copy(cc).multiplyScalar(1.4); }); }) },
  // 8 錨點呼吸光
  { p: [['錨點', '桌面右前角，青綠光環'], ['呼吸', '亮度與環半徑 3 s 一個週期'], ['光柱', '細光柱＋桌面光斑隨呼吸起伏']], m: () => sp_inst({}, (c) => {
    c.anim = true; const bp = V3(sp_X + 0.38, 0.425, sp_PZ + 0.28), col = 0x3ff0d0, pt = new THREE.PointLight(col, 4, 0, 2); pt.position.copy(bp).add(V3(0, 0.12, 0)); c.scene.add(pt);
    c.scene.add(mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.012, 24), std(0x15181e, 0.3, 0.8), { pos: [bp.x, bp.y + 0.006, bp.z] }));
    const core = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 24), basic(sp_hdr(col, 2.5), { toneMapped: false }), { cast: false, pos: [bp.x, bp.y + 0.014, bp.z] }); c.scene.add(core);
    const rings = [0, 1, 2].map(() => { const m = mesh(new THREE.RingGeometry(0.95, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: sp_hdr(col, 2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }), { cast: false, receive: false, pos: [bp.x, bp.y + 0.016, bp.z] }); c.scene.add(m); return m; });
    const beam = mesh(new THREE.CylinderGeometry(0.018, 0.05, 0.5, 20, 1, true), new THREE.MeshBasicMaterial({ color: sp_hdr(col, 1), transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }), { cast: false, receive: false, pos: [bp.x, bp.y + 0.25, bp.z] }); c.scene.add(beam);
    const halo = sp_glow(col, 0.5, 1.2); halo.position.copy(bp).add(V3(0, 0.05, 0)); c.scene.add(halo); const l = sp_label('錨點', { h: 0.07, ac: '#3ff0d0' }); l.position.copy(bp).add(V3(0.2, 0.28, 0)); c.scene.add(l);
    c.upd.push((t) => { const b = 0.5 + 0.5 * Math.sin(t * TAU / 3 - 1.2); pt.intensity = 1.5 + 6 * b; core.material.color.copy(sp_hdr(col, 1 + 2.2 * b)); beam.material.opacity = 0.06 + 0.26 * b; halo.material.opacity = 0.35 + 0.65 * b; halo.scale.setScalar(0.35 + 0.3 * b);
      rings.forEach((m, i) => { const u = ((t / 3 + i / 3) % 1); m.scale.setScalar(0.05 + u * 0.28); m.material.opacity = Math.pow(1 - u, 1.5); }); }); }) },
  // 9 轉場傳送門
  { p: [['傳送門', '直徑 1.8 m，立於面板後方 1.5 m'], ['門內', '另一個環境：日出海面'], ['動態', '開啟 1.4 s → 停留 → 收合 0.8 s，週期 6 s']], m: () => sp_inst({}, (c) => {
    c.anim = true; const px = sp_X, py = 1.1, pz = -0.9, g = new THREE.Group(); g.position.set(px, py, pz); c.scene.add(g);
    const tex = canvasTex(512, 512, (cx) => { const gr = cx.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#2a6fd8'); gr.addColorStop(0.4, '#ff9ab0'); gr.addColorStop(0.55, '#ffe08a'); gr.addColorStop(0.56, '#1ea6c8'); gr.addColorStop(1, '#0b4a86'); cx.fillStyle = gr; cx.fillRect(0, 0, 512, 512); cx.fillStyle = '#fff6c0'; cx.beginPath(); cx.arc(256, 282, 44, 0, TAU); cx.fill(); cx.fillStyle = 'rgba(255,246,192,.55)'; for (let i = 0; i < 12; i++) { cx.fillRect(256 - 40 + i * 4 - 10, 290 + i * 14, 80 - i * 3, 5); } cx.fillStyle = '#0a2c54'; cx.beginPath(); cx.moveTo(0, 300); cx.lineTo(120, 262); cx.lineTo(220, 300); cx.fill(); });
    const disc = mesh(new THREE.CircleGeometry(0.9, 64), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), { cast: false, receive: false }); g.add(disc);
    const edge = mesh(new THREE.TorusGeometry(0.9, 0.035, 14, 80), basic(sp_hdr(0x7fe8ff, 2.6), { toneMapped: false }), { cast: false, receive: false }); g.add(edge);
    const tun = mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.3, 48, 1, true).rotateX(Math.PI / 2), std(0x0b1a30, 0.7, 0, { side: THREE.BackSide, emissive: 0x1a5a8a, emissiveIntensity: 0.6 }), { cast: false, pos: [0, 0, -0.15] }); g.add(tun);
    const hg = sp_glow(0x5fd8ff, 3.2, 0.7); hg.position.z = -0.05; g.add(hg); const pl = new THREE.PointLight(0x6fe8ff, 20, 0, 2); pl.position.set(px, py, pz + 0.5); c.scene.add(pl);
    c.upd.push((t) => { const p = t % 6, s = p < 1.4 ? ease.io(p / 1.4) : p < 5.1 ? 1 : 1 - ease.io((p - 5.1) / 0.9); g.scale.setScalar(Math.max(s, 0.001)); g.visible = s > 0.002; edge.material.color.copy(sp_hdr(0x7fe8ff, 2 + 1.2 * Math.sin(t * 6))); hg.material.opacity = 0.5 + 0.4 * Math.sin(t * 3); pl.intensity = 20 * s; }); }) },
);
REG.sfx = DEF.splice(0);
