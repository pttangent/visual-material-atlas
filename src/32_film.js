// ---------- 32 運鏡 move ＋ 分鏡 board：黃昏街角咖啡館，同一段 6 秒劇情 ----------
// A 坐在遮陽棚下的小圓桌（芥末色外套），B（青綠外套）從街上走來、把信推給 A，A 抬頭。
const fm_v = V3(), fm_v2 = V3(), fm_q = new THREE.Quaternion(), fm_e = new THREE.Euler();
const fm_A = V3(-1.25, 0, 1.0), fm_AYAW = 0.35;
const fm_TC = V3(-1.0, 0, 1.5);
const fm_B0 = V3(4.6, 0, 2.36), fm_B1 = V3(-0.52, 0, 1.68);
const fm_CUP = V3(-1.13, 0.75, 1.3);
const fm_E0 = V3(-0.74, 0.754, 1.6), fm_E1 = V3(-1.0, 0.754, 1.45);
const fm_LANT = V3(-0.48, 2.1, 0.22);
const fm_PER = 6;
const fm_k = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
const fm_lv = (a, b, e) => V3(lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e));

// ---------- textures (memo, shared) ----------
function fm_tex() {
  return memo('fm_tex', () => {
    const T = {};
    const frac = (x) => x - Math.floor(x);
    const hash = (a, b) => frac(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);
    // sidewalk: 0.4 m running-bond pavers, puddles + wet sheen (non-repeating, x -10..22, z 0..3.1)
    {
      const W = 2048, H = 200, ppm = W / 32;
      const [cc, gc] = canvas2d(W, H), [rc, gr] = canvas2d(W, H);
      const ic = gc.createImageData(W, H), ir = gr.createImageData(W, H);
      for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
        const wx = px / ppm - 10, wz = py / ppm;
        const row = Math.floor(wz / 0.4), off = (row & 1) * 0.2, col = Math.floor((wx + off) / 0.4);
        const fx = (wx + off) / 0.4 - col, fz = wz / 0.4 - row;
        const jd = Math.min(fx, 1 - fx, fz, 1 - fz), joint = jd < 0.04 ? 1 : 0;
        const h = hash(row, col), n = N1.fbm(wx * 1.7, wz * 1.7, 3);
        const wet = N2.fbm(wx * 0.32 + 5, wz * 0.6, 4) + 0.06 * sstep(wz, 2.2, 3.1);
        const pud = sstep(wet, 0.57, 0.62);
        const g = (0.33 + 0.1 * h + 0.14 * (n - 0.5)) * (1 - 0.32 * pud - 0.12 * sstep(wet, 0.45, 0.57)) * (joint ? 0.5 : 1);
        const i = (py * W + px) * 4;
        ic.data[i] = g * 0.93 * 255; ic.data[i + 1] = g * 0.97 * 255; ic.data[i + 2] = g * 1.06 * 255; ic.data[i + 3] = 255;
        const ro = joint ? 0.3 : lerp(0.62 + 0.18 * (n - 0.5) - 0.25 * sstep(wet, 0.42, 0.57), 0.05, pud);
        ir.data[i] = ir.data[i + 1] = ir.data[i + 2] = clamp(ro, 0, 1) * 255; ir.data[i + 3] = 255;
      }
      gc.putImageData(ic, 0, 0); gr.putImageData(ir, 0, 0);
      T.pave = new THREE.CanvasTexture(cc); T.pave.colorSpace = THREE.SRGBColorSpace; T.pave.anisotropy = 8;
      T.paveR = new THREE.CanvasTexture(rc); T.paveR.anisotropy = 8;
    }
    // road: wet asphalt, centre dashes, edge lines, zebra crossing at the corner (x -30..50, z 3.25..11.6)
    {
      const W = 2048, H = 256, sx = W / 80, sz = H / 8.35;
      const [cc, gc] = canvas2d(W, H), [rc, gr] = canvas2d(W, H);
      const ic = gc.createImageData(W, H), ir = gr.createImageData(W, H);
      for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
        const wx = px / sx - 30, wz = py / sz + 3.25;
        const n = N1.fbm(wx * 2.1, wz * 2.1, 3), wet = N2.fbm(wx * 0.22 + 11, wz * 0.45 + 3, 4);
        const pud = sstep(wet, 0.58, 0.64);
        let g = (0.16 + 0.06 * (n - 0.5)) * (1 - 0.3 * pud), paint = 0;
        if (Math.abs(wz - 7.42) < 0.07 && ((wx % 6) + 6) % 6 < 3) paint = 1;
        if (Math.abs(wz - 3.6) < 0.06 || Math.abs(wz - 11.25) < 0.06) paint = 1;
        if (wx > -9 && wx < -6 && wz > 3.8 && wz < 11.0 && Math.floor((wz - 3.8) / 0.5) % 2 === 0) paint = 1;
        if (paint) g = lerp(g, 0.68, 0.35 + 0.65 * sstep(n, 0.35, 0.55));
        const i = (py * W + px) * 4;
        ic.data[i] = g * 0.95 * 255; ic.data[i + 1] = g * 0.98 * 255; ic.data[i + 2] = g * 1.05 * 255; ic.data[i + 3] = 255;
        const ro = paint ? 0.5 : lerp(0.5 + 0.2 * (n - 0.5) - 0.28 * sstep(wet, 0.42, 0.58), 0.04, pud);
        ir.data[i] = ir.data[i + 1] = ir.data[i + 2] = clamp(ro, 0, 1) * 255; ir.data[i + 3] = 255;
      }
      gc.putImageData(ic, 0, 0); gr.putImageData(ir, 0, 0);
      T.road = new THREE.CanvasTexture(cc); T.road.colorSpace = THREE.SRGBColorSpace; T.road.anisotropy = 8;
      T.roadR = new THREE.CanvasTexture(rc); T.roadR.anisotropy = 8;
    }
    // awning stripes + scalloped valance
    const GR = '#1d4a39', CR = '#e8dcc0', NS = 12;
    T.awn = canvasTex(512, 8, (g, w, h) => { for (let i = 0; i < NS; i++) { g.fillStyle = i & 1 ? CR : GR; g.fillRect(i * w / NS, 0, w / NS + 1, h); } });
    T.val = canvasTex(512, 64, (g, w, h) => {
      const sw = w / NS;
      for (let i = 0; i < NS; i++) { g.fillStyle = i & 1 ? CR : GR; g.fillRect(i * sw, 0, sw + 1, h); }
      g.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < NS; i++) { g.beginPath(); g.ellipse(i * sw + sw / 2, h + 2, sw / 2, h * 0.32, 0, 0, TAU); g.fill(); }
      g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, w, 3);
    });
    // café back wall: warm plaster, back-lit bar shelf, chalk menu
    T.back = canvasTex(1024, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2414'); gr.addColorStop(0.5, '#6a4224'); gr.addColorStop(1, '#2a1a10');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const sh = g.createLinearGradient(0, h * 0.28, 0, h * 0.62); sh.addColorStop(0, '#f5c27a'); sh.addColorStop(1, '#c47a3a');
      g.fillStyle = sh; g.fillRect(w * 0.06, h * 0.3, w * 0.52, h * 0.3);
      g.fillStyle = '#2a1a10'; for (const y of [0.44, 0.6]) g.fillRect(w * 0.05, h * y, w * 0.54, h * 0.018);
      const r = rng(9);
      for (const y of [0.44, 0.6]) for (let x = w * 0.07; x < w * 0.57; x += w * (0.012 + r() * 0.012)) {
        const bh = h * (0.06 + r() * 0.07), bw = w * (0.007 + r() * 0.006);
        g.fillStyle = r() < 0.5 ? 'rgba(40,20,8,.85)' : 'rgba(70,90,40,.7)';
        roundRect(g, x, h * y - bh, bw, bh, bw * 0.4); g.fill(); g.fillRect(x + bw * 0.3, h * y - bh - h * 0.03, bw * 0.4, h * 0.03);
      }
      g.fillStyle = '#1d1f1c'; g.fillRect(w * 0.68, h * 0.22, w * 0.24, h * 0.36);
      g.strokeStyle = '#b08a52'; g.lineWidth = 6; g.strokeRect(w * 0.68, h * 0.22, w * 0.24, h * 0.36);
      g.fillStyle = 'rgba(235,230,215,.85)'; g.font = `600 ${h * 0.05}px ${FONT.sans}`; g.fillText('今日咖啡', w * 0.71, h * 0.3);
      g.font = `400 ${h * 0.03}px ${FONT.sans}`;
      ['拿鐵 120', '手沖 150', '可頌 80', '肉桂捲 90'].forEach((s, i) => g.fillText(s, w * 0.71, h * (0.37 + i * 0.05)));
    });
    // envelope back: cream paper, flap, wax seal
    T.env = canvasTex(256, 160, (g, w, h) => {
      g.fillStyle = '#c9a26a'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(90,60,30,.55)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(2, 2); g.lineTo(w / 2, h * 0.58); g.lineTo(w - 2, 2); g.stroke();
      g.beginPath(); g.moveTo(2, h - 2); g.lineTo(w * 0.42, h * 0.5); g.moveTo(w - 2, h - 2); g.lineTo(w * 0.58, h * 0.5); g.stroke();
      g.fillStyle = '#9b2a22'; g.beginPath(); g.arc(w / 2, h * 0.56, h * 0.11, 0, TAU); g.fill();
      g.fillStyle = '#c0453a'; g.beginPath(); g.arc(w / 2 - 3, h * 0.55, h * 0.06, 0, TAU); g.fill();
    });
    for (const k in T) SHARED.add(T[k]);
    return T;
  });
}

// ---------- mannequin figure ----------
function fm_fig(coat, hair) {
  const G = (k, f) => memo('fm_g_' + k, f), M = (k, f) => memo('fm_m_' + k, f);
  const cm = M('c' + coat, () => std(coat, 0.8)), sk = M('skin', () => std(0xc9a687, 0.55)), tr = M('trou', () => std(0x2a2c33, 0.82));
  const sh = M('shoe', () => std(0x141416, 0.45)), hm = M('h' + hair, () => std(hair, 0.75)), ey = M('eye', () => std(0x17120f, 0.35));
  const root = new THREE.Group(), hips = new THREE.Group(), torso = new THREE.Group(), head = new THREE.Group();
  root.add(hips); hips.position.y = 0.91; hips.add(torso);
  torso.add(mesh(G('torso', () => { const g = new THREE.LatheGeometry([[0.001, -0.17], [0.16, -0.17], [0.168, -0.06], [0.152, 0.08], [0.146, 0.22], [0.172, 0.37], [0.186, 0.46], [0.162, 0.53], [0.09, 0.575], [0.001, 0.585]].map(([r, y]) => new THREE.Vector2(r, y)), 28); g.scale(1, 1, 0.66); return g; }), cm));
  torso.add(mesh(G('neck', () => new THREE.CylinderGeometry(0.042, 0.05, 0.12, 14)), sk, { pos: [0, 0.6, 0] }));
  head.position.y = 0.62; head.rotation.order = 'YXZ'; torso.add(head);
  head.add(mesh(G('head', () => new THREE.SphereGeometry(0.1, 32, 22).scale(0.88, 1.1, 0.96)), sk, { pos: [0, 0.1, 0] }));
  head.add(mesh(G('hair', () => new THREE.SphereGeometry(0.104, 28, 16, 0, TAU, 0, 1.75).scale(0.9, 1.1, 1.0)), hm, { pos: [0, 0.112, -0.01], rot: [-0.62, 0, 0] }));
  head.add(mesh(G('nose', () => new THREE.ConeGeometry(0.016, 0.04, 10).rotateX(Math.PI / 2 + 0.35)), sk, { pos: [0, 0.088, 0.096] }));
  for (const s of [-1, 1]) head.add(mesh(G('eye', () => new THREE.SphereGeometry(0.011, 10, 8)), ey, { pos: [s * 0.032, 0.112, 0.083], cast: false }));
  const eye = new THREE.Object3D(); eye.position.set(0, 0.112, 0.1); head.add(eye);
  const arm = (s) => {
    const sp = new THREE.Group(); sp.position.set(s * 0.19, 0.5, 0); const el = new THREE.Group(); el.position.y = -0.3;
    sp.add(mesh(G('ua', () => new THREE.CapsuleGeometry(0.052, 0.22, 6, 14)), cm, { pos: [0, -0.15, 0] }), el);
    const hand = new THREE.Object3D(); hand.position.y = -0.3;
    el.add(mesh(G('fa', () => new THREE.CapsuleGeometry(0.045, 0.19, 6, 14)), cm, { pos: [0, -0.13, 0] }), mesh(G('hand', () => new THREE.SphereGeometry(0.042, 16, 12).scale(0.8, 1.15, 1)), sk, { pos: [0, -0.29, 0] }), hand);
    torso.add(sp); return [sp, el, hand];
  };
  const leg = (s) => {
    const hp = new THREE.Group(); hp.position.set(s * 0.09, -0.02, 0); const kn = new THREE.Group(); kn.position.y = -0.43;
    hp.add(mesh(G('th', () => new THREE.CapsuleGeometry(0.07, 0.3, 6, 14)), tr, { pos: [0, -0.215, 0] }), kn);
    kn.add(mesh(G('sh', () => new THREE.CapsuleGeometry(0.056, 0.32, 6, 14)), tr, { pos: [0, -0.2, 0] }), mesh(G('foot', () => new RoundedBoxGeometry(0.09, 0.06, 0.22, 2, 0.02)), sh, { pos: [0, -0.42, 0.045] }));
    hips.add(hp); return [hp, kn];
  };
  const [sR, eR, hR_] = arm(-1), [sL, eL, hL_] = arm(1), [hR, kR] = leg(-1), [hL, kL] = leg(1);
  return { root, hips, torso, head, eye, sR, eR, handR: hR_, sL, eL, handL: hL_, hR, kR, hL, kL };
}
// two-bone arm IK (upper 0.30, lower 0.29 to hand centre); elbow bends forward in the arm plane
function fm_ik(sp, el, tgt) {
  const L1 = 0.3, L2 = 0.29; sp.parent.updateWorldMatrix(true, false);
  const d = sp.parent.worldToLocal(fm_v.copy(tgt)).sub(sp.position);
  const dist = clamp(d.length(), 0.12, L1 + L2 - 0.002); d.normalize();
  const e = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -1, 1));
  el.rotation.set(-e, 0, 0);
  fm_v2.set(0, -L1 - L2 * Math.cos(e), L2 * Math.sin(e)).normalize();
  sp.quaternion.setFromUnitVectors(fm_v2, d);
}
function fm_aim(head, tgt, lim = 1.25) {
  head.parent.updateWorldMatrix(true, false);
  const l = head.parent.worldToLocal(fm_v.copy(tgt)).sub(head.position); l.y -= 0.11;
  head.rotation.set(-Math.atan2(l.y, Math.hypot(l.x, l.z)), clamp(Math.atan2(l.x, l.z), -lim, lim), 0);
}

// ---------- props ----------
function fm_chair(G, x, z, yaw) {
  const m = memo('fm_m_chair', () => std(0x16171a, 0.45, 0.5)), seat = memo('fm_m_rattan', () => std(0xa98457, 0.75));
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = yaw;
  c.add(mesh(memo('fm_g_seat', () => new THREE.CylinderGeometry(0.2, 0.2, 0.035, 28)), seat, { pos: [0, 0.46, 0] }));
  c.add(mesh(memo('fm_g_back', () => new THREE.TorusGeometry(0.18, 0.013, 8, 28, Math.PI)), m, { pos: [0, 0.64, -0.19] }));
  c.add(mesh(memo('fm_g_back2', () => new THREE.TorusGeometry(0.12, 0.01, 8, 24, Math.PI)), m, { pos: [0, 0.64, -0.19] }));
  for (const s of [-1, 1]) c.add(mesh(memo('fm_g_bpost', () => new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8)), m, { pos: [s * 0.18, 0.55, -0.19] }));
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.add(mesh(memo('fm_g_leg', () => new THREE.CylinderGeometry(0.011, 0.013, 0.46, 8)), m, { pos: [a * 0.14, 0.23, b * 0.14], rot: [b * 0.07, 0, -a * 0.07] }));
  G.add(c); return c;
}
function fm_table(G, x, z) {
  const top = memo('fm_m_marble', () => std(0xe6e1d6, 0.22)), iron = memo('fm_m_iron', () => std(0x1a1b1e, 0.5, 0.6)), brass = memo('fm_m_brass', () => std(0xb08a4a, 0.3, 1));
  const t = new THREE.Group(); t.position.set(x, 0, z);
  t.add(mesh(memo('fm_g_ttop', () => new THREE.CylinderGeometry(0.32, 0.32, 0.03, 44)), top, { pos: [0, 0.735, 0] }));
  t.add(mesh(memo('fm_g_trim', () => new THREE.TorusGeometry(0.32, 0.008, 6, 44).rotateX(Math.PI / 2)), brass, { pos: [0, 0.735, 0] }));
  t.add(mesh(memo('fm_g_tped', () => new THREE.CylinderGeometry(0.024, 0.032, 0.72, 12)), iron, { pos: [0, 0.37, 0] }));
  t.add(mesh(memo('fm_g_tbase', () => new THREE.CylinderGeometry(0.16, 0.22, 0.035, 28)), iron, { pos: [0, 0.018, 0] }));
  G.add(t); return t;
}
function fm_shrub(G, cx, cy, cz, rx, ry, rz, seed, n = 650) {
  const geo = memo('fm_g_leaf', () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.034, 0.04, 0, 0.1); s.quadraticCurveTo(-0.034, 0.04, 0, 0); return new THREE.ShapeGeometry(s, 3); });
  const mat = memo('fm_m_leaf', () => std(0xffffff, 0.62, 0, { side: THREE.DoubleSide }));
  const im = new THREE.InstancedMesh(geo, mat, n), r = rng(seed), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = V3(), s = V3(), c = C(0);
  for (let i = 0; i < n; i++) {
    const u = r() * TAU, v = Math.acos(2 * r() - 1), k = Math.pow(r(), 0.35);
    p.set(cx + rx * k * Math.sin(v) * Math.cos(u), cy + ry * k * Math.cos(v), cz + rz * k * Math.sin(v) * Math.sin(u));
    e.set(r() * TAU, r() * TAU, r() * TAU); q.setFromEuler(e); s.setScalar(0.8 + r() * 0.7);
    m4.compose(p, q, s); im.setMatrixAt(i, m4);
    c.setHSL(0.24 + r() * 0.06, 0.38 + r() * 0.2, 0.16 + 0.14 * k * r()); im.setColorAt(i, c);
  }
  im.castShadow = im.receiveShadow = true; G.add(im); return im;
}

// ---------- static world (memo once, cloned per card) ----------
function fm_world() {
  return memo('fm_world', () => {
    const T = fm_tex(), G = new THREE.Group();
    const plaster = std(0xd6c9ad, 0.9), green = std(0x1c3a2e, 0.5), metal = std(0x1b1d20, 0.42, 0.6), brass = std(0xb08a4a, 0.3, 1);
    const box = (w, h, d, x, y, z, m, o = {}) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, o); b.position.set(x, y, z); G.add(b); return b; };
    // ground: sidewalk (textured), far sidewalks, kerb, road, opposite sidewalk, catch-all
    const sw = mesh(new THREE.PlaneGeometry(32, 3.1).rotateX(-Math.PI / 2), std(0xffffff, 1, 0, { map: T.pave, roughnessMap: T.paveR }), { cast: false, pos: [6, 0, 1.55] }); G.add(sw);
    const swPlain = std(0x4a5058, 0.6);
    G.add(mesh(new THREE.PlaneGeometry(30, 3.1).rotateX(-Math.PI / 2), swPlain, { cast: false, pos: [37, 0, 1.55] }));
    G.add(mesh(new THREE.PlaneGeometry(22, 3.1).rotateX(-Math.PI / 2), swPlain, { cast: false, pos: [-21, 0, 1.55] }));
    box(84, 0.13, 0.16, 10, -0.065, 3.17, std(0x8a8c90, 0.45), { cast: false });
    G.add(mesh(new THREE.PlaneGeometry(80, 8.35).rotateX(-Math.PI / 2), std(0xffffff, 1, 0, { map: T.road, roughnessMap: T.roadR }), { cast: false, pos: [10, -0.12, 7.425] }));
    box(84, 0.13, 0.16, 10, -0.065, 11.68, std(0x8a8c90, 0.45), { cast: false });
    G.add(mesh(new THREE.PlaneGeometry(84, 2.6).rotateX(-Math.PI / 2), swPlain, { cast: false, pos: [10, 0, 13.06] }));
    G.add(mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), std(0x12151a, 0.9), { cast: false, pos: [10, -0.14, 0] }));
    // ---- café building (x -5..2.4), shopfront at z = 0 ----
    box(0.9, 3.2, 0.3, -4.55, 1.6, -0.15, plaster); box(1.15, 3.2, 0.3, 1.825, 1.6, -0.15, plaster);
    box(7.4, 4.3, 0.3, -1.3, 5.35, -0.15, plaster);
    box(7.6, 0.28, 0.45, -1.3, 7.55, -0.1, std(0xe4dac4, 0.8));
    box(7.4, 7.5, 5.2, -1.3, 3.75, -5.6, plaster, { cast: false });
    box(0.3, 7.5, 8, -4.85, 3.75, -4.0, plaster);
    box(0.5, 3.2, 0.34, -3.85, 1.6, -0.13, green); box(2.85, 0.55, 0.34, -2.175, 0.275, -0.13, green);
    box(5.35, 0.65, 0.34, -1.425, 2.875, -0.13, green); box(0.55, 2.55, 0.34, -0.475, 1.275, -0.13, green);
    box(0.5, 2.55, 0.34, 1.0, 1.275, -0.13, green); box(0.95, 0.2, 0.34, 0.275, 2.45, -0.13, green);
    box(2.95, 0.06, 0.1, -2.175, 0.58, 0.02, brass);
    // window frame: mullion + transom, glass
    box(0.07, 2.0, 0.08, -2.18, 1.55, -0.02, green); box(2.85, 0.06, 0.08, -2.175, 2.12, -0.02, green);
    const glass = new THREE.MeshStandardMaterial({ color: 0x9fb2b8, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide });
    G.add(mesh(new THREE.PlaneGeometry(2.85, 2.0), glass, { cast: false, receive: false, pos: [-2.175, 1.55, -0.05] }));
    // door (recessed), upper glass glowing
    box(0.95, 2.35, 0.06, 0.275, 1.175, -0.27, green);
    G.add(mesh(new THREE.PlaneGeometry(0.62, 1.15), std(0x2a1a0c, 0.2, 0, { emissive: 0xffa652, emissiveIntensity: 0.9 }), { cast: false, pos: [0.275, 1.62, -0.235] }));
    box(0.03, 0.22, 0.04, 0.0, 1.1, -0.21, brass);
    // fascia sign
    const sign = textPlane('CAFÉ 街角', { h: 0.36, color: '#e9c682', font: FONT.serif, weight: 600 });
    sign.position.set(-1.45, 3.48, 0.02); sign.material.color = C(0xd8b070); G.add(sign);
    // upper-floor windows (some lit)
    const upLit = std(0x2a1d12, 0.3, 0, { emissive: 0xffb766, emissiveIntensity: 0.75 }), upDark = std(0x161c26, 0.12, 0.2);
    [[-4.0, 4.0, 1], [-2.6, 4.0, 0], [-1.2, 4.0, 0], [0.2, 4.0, 1], [1.5, 4.0, 0], [-4.0, 5.9, 0], [-2.6, 5.9, 1], [-1.2, 5.9, 0], [0.2, 5.9, 0], [1.5, 5.9, 0]].forEach(([x, y, l]) => {
      G.add(mesh(memo('fm_g_upw', () => new THREE.PlaneGeometry(0.8, 1.3)), l ? upLit : upDark, { cast: false, pos: [x, y, 0.005] }));
      box(0.95, 0.07, 0.14, x, y - 0.7, 0.05, std(0xe4dac4, 0.8), { cast: false });
    });
    // interior: floor, ceiling, back wall (lit shelf), side walls, counter, coffee machine, pendants, bottles
    G.add(mesh(new THREE.PlaneGeometry(5.35, 2.7).rotateX(-Math.PI / 2), std(0x3b2617, 0.55), { cast: false, pos: [-1.425, 0.005, -1.6] }));
    G.add(mesh(new THREE.PlaneGeometry(5.35, 2.7).rotateX(Math.PI / 2), std(0x2a1c12, 0.9), { cast: false, pos: [-1.425, 3.0, -1.6] }));
    G.add(mesh(new THREE.PlaneGeometry(5.35, 3.0), std(0xffffff, 0.8, 0, { map: T.back, emissiveMap: T.back, emissive: 0xffffff, emissiveIntensity: 0.32 }), { cast: false, pos: [-1.425, 1.5, -2.92] }));
    const wallIn = std(0x7a5234, 0.85);
    G.add(mesh(new THREE.PlaneGeometry(2.7, 3.0).rotateY(Math.PI / 2), wallIn, { cast: false, pos: [-4.1, 1.5, -1.6] }));
    G.add(mesh(new THREE.PlaneGeometry(2.7, 3.0).rotateY(-Math.PI / 2), wallIn, { cast: false, pos: [1.25, 1.5, -1.6] }));
    box(2.4, 1.02, 0.55, -2.35, 0.51, -1.62, std(0x3a2416, 0.55));
    box(2.5, 0.05, 0.62, -2.35, 1.045, -1.62, std(0x1a1510, 0.25, 0.2));
    box(0.42, 0.4, 0.36, -2.95, 1.27, -1.7, std(0xb9bcc0, 0.18, 1));
    const lampM = std(0x2a1a0c, 0.4, 0, { emissive: 0xffc27a, emissiveIntensity: 3 });
    for (const x of [-3.1, -2.2, -1.3]) {
      G.add(mesh(memo('fm_g_pend', () => new THREE.SphereGeometry(0.1, 20, 14)), lampM, { cast: false, pos: [x, 2.3, -1.05] }));
      G.add(mesh(memo('fm_g_cord', () => new THREE.CylinderGeometry(0.006, 0.006, 0.6, 6)), metal, { cast: false, pos: [x, 2.7, -1.05] }));
    }
    {
      const n = 46, bm = new THREE.InstancedMesh(memo('fm_g_bottle', () => new THREE.CylinderGeometry(0.035, 0.038, 0.27, 10)), std(0xffffff, 0.12, 0, { emissive: 0x3a1c08 }), n);
      const r = rng(4), m4 = new THREE.Matrix4(), cols = [0x8a4a14, 0x3f5e2a, 0xc8c2b0, 0x5a2a12];
      for (let i = 0; i < n; i++) {
        const row = i < 23 ? 0 : 1, x = -3.95 + (i % 23) * 0.125 + r() * 0.02;
        const sy = 0.7 + r() * 0.5; m4.makeScale(1, sy, 1).setPosition(x, (row ? 1.83 : 1.33) + 0.135 * sy, -2.8);
        bm.setMatrixAt(i, m4); bm.setColorAt(i, C(cols[Math.floor(r() * 4)]));
      }
      bm.castShadow = false; G.add(bm);
    }
    // awning (striped canvas over the terrace), valance, arms
    {
      const aw = new THREE.Group(); aw.name = 'fm_awn';
      const am = std(0xffffff, 0.85, 0, { map: T.awn, side: THREE.DoubleSide });
      const len = Math.hypot(1.95, 0.55), pl = mesh(new THREE.PlaneGeometry(5.3, len), am, { pos: [-1.4, 2.675, 0.975] });
      pl.rotation.x = -Math.PI / 2 + Math.atan2(0.55, 1.95); aw.add(pl);
      aw.add(mesh(new THREE.PlaneGeometry(5.3, 0.24), std(0xffffff, 0.85, 0, { map: T.val, side: THREE.DoubleSide, alphaTest: 0.5 }), { pos: [-1.4, 2.28, 1.95] }));
      aw.add(mesh(new THREE.BoxGeometry(5.34, 0.03, 0.03), metal, { pos: [-1.4, 2.4, 1.95] }));
      for (const x of [-4.02, 1.22]) { const r = mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.1, 6), metal, { pos: [x, 2.55, 0.98] }); r.rotation.x = Math.PI / 2 - 0.42; aw.add(r); }
      G.add(aw);
    }
    // wall lantern beside the door (no shadow casting: the key light sits inside it)
    {
      const lg = std(0x3a2410, 0.3, 0, { emissive: 0xffc070, emissiveIntensity: 4 });
      G.add(mesh(new THREE.BoxGeometry(0.04, 0.04, 0.24), metal, { cast: false, pos: [-0.48, 2.36, 0.1] }));
      G.add(mesh(new THREE.BoxGeometry(0.15, 0.22, 0.15), lg, { cast: false, pos: [fm_LANT.x, fm_LANT.y, fm_LANT.z] }));
      G.add(mesh(new THREE.ConeGeometry(0.13, 0.1, 4).rotateY(Math.PI / 4), metal, { cast: false, pos: [fm_LANT.x, fm_LANT.y + 0.16, fm_LANT.z] }));
      G.add(mesh(new THREE.BoxGeometry(0.17, 0.025, 0.17), metal, { cast: false, pos: [fm_LANT.x, fm_LANT.y - 0.12, fm_LANT.z] }));
    }
    // terrace furniture: A's table + chair, an empty second table
    fm_table(G, fm_TC.x, fm_TC.z); fm_chair(G, fm_A.x, fm_A.z - 0.02, fm_AYAW);
    fm_table(G, -3.1, 1.0); fm_chair(G, -3.55, 0.85, 1.2); fm_chair(G, -2.62, 1.12, -1.9);
    // planters with shrubs
    const conc = std(0x5b5c5e, 0.85);
    for (const [x, sd] of [[1.6, 3], [-4.45, 8]]) { box(0.55, 0.48, 0.55, x, 0.24, 0.4, conc); fm_shrub(G, x, 0.98, 0.4, 0.36, 0.48, 0.32, sd); }
    // kerb furniture: bollards, bicycle, street lamps
    for (const x of [-4.4, 2.95, 8.5]) { G.add(mesh(memo('fm_g_boll', () => new THREE.CylinderGeometry(0.07, 0.08, 0.8, 14)), metal, { pos: [x, 0.4, 2.95] })); G.add(mesh(memo('fm_g_bolc', () => new THREE.SphereGeometry(0.07, 14, 8, 0, TAU, 0, Math.PI / 2)), metal, { pos: [x, 0.8, 2.95] })); }
    {
      const bk = new THREE.Group(), bm = std(0x1f4f55, 0.4, 0.5), tyre = std(0x111111, 0.7);
      for (const x of [-0.52, 0.52]) bk.add(mesh(memo('fm_g_wheel', () => new THREE.TorusGeometry(0.33, 0.018, 8, 40)), tyre, { pos: [x, 0.35, 0] }));
      const bar = (a, b) => { const d = V3(...b).sub(V3(...a)), m = mesh(new THREE.CylinderGeometry(0.014, 0.014, d.length(), 6), bm); m.position.set(...a).add(d.clone().multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); bk.add(m); };
      bar([-0.52, 0.35, 0], [-0.05, 0.35, 0]); bar([-0.05, 0.35, 0], [-0.15, 0.82, 0]); bar([-0.15, 0.78, 0], [0.38, 0.8, 0]); bar([-0.05, 0.35, 0], [0.38, 0.8, 0]); bar([0.38, 0.85, 0], [0.52, 0.35, 0]); bar([-0.52, 0.35, 0], [-0.15, 0.78, 0]);
      bar([0.38, 0.85, 0], [0.36, 0.98, 0]); bar([0.36, 0.98, -0.24], [0.36, 0.98, 0.24]);
      bk.add(mesh(new THREE.BoxGeometry(0.22, 0.04, 0.09), std(0x3a2a1e, 0.6), { pos: [-0.17, 0.86, 0] }));
      bk.position.set(2.0, 0, 2.86); bk.rotation.x = 0.1; G.add(bk);
    }
    const lampHead = std(0x2a2010, 0.3, 0, { emissive: 0xffd49a, emissiveIntensity: 4 });
    for (const [x, z, s] of [[6.0, 2.95, 1], [17.5, 2.95, 1], [29, 2.95, 1], [40, 2.95, 1], [11.5, 11.9, -1], [24, 11.9, -1], [-8, 11.9, -1]]) {
      G.add(mesh(memo('fm_g_pole', () => new THREE.CylinderGeometry(0.05, 0.08, 4.2, 10)), metal, { pos: [x, 2.1, z] }));
      G.add(mesh(memo('fm_g_lhead', () => new THREE.CylinderGeometry(0.12, 0.2, 0.36, 8)), lampHead, { cast: false, pos: [x, 4.25, z] }));
      G.add(mesh(memo('fm_g_lcap', () => new THREE.ConeGeometry(0.26, 0.16, 8)), metal, { cast: false, pos: [x, 4.5, z] }));
    }
    // street facades: stepped silhouettes, a few lit windows and shopfronts (instanced)
    {
      const lit = [], dark = [], r = rng(21), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qy = new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), Math.PI);
      const pal = [0x6b665f, 0x786b5e, 0x5b626c, 0x857866, 0x4f5660, 0x6f5a4c, 0x7d7f80];
      const row = (x0, x1, zf, dz, hMin, hMax) => {
        let x = x0;
        while (x < x1) {
          const w = 3.6 + r() * 3.4, h = hMin + r() * (hMax - hMin), z = zf + (r() - 0.5) * 0.4 * dz, m = std(pal[Math.floor(r() * pal.length)], 0.92);
          box(w - 0.04, h, 8, x + w / 2, h / 2, z - dz * 4, m, { cast: false });
          box(w + 0.1, 0.22, 0.3, x + w / 2, h - 0.35, z + dz * 0.1, std(0x9a958c, 0.85), { cast: false });
          if (r() < 0.5) box(0.8 + r(), 0.6 + r() * 0.8, 1.2, x + w * (0.3 + r() * 0.4), h + 0.4, z - dz * 2.5, m, { cast: false });
          const qq = dz > 0 ? q : qy;
          const nc = Math.max(1, Math.floor((w - 0.8) / 1.35));
          for (let y = 3.6; y < h - 1.3; y += 2.9) for (let c = 0; c < nc; c++) {
            const wx = x + (w - (nc - 1) * 1.35) / 2 + c * 1.35;
            m4.compose(V3(wx, y + 0.55, z + dz * 0.01), qq, V3(0.78, 1.3, 1));
            if (r() < 0.27) lit.push([m4.clone(), r() < 0.85 ? C(0xffb36b).multiplyScalar(0.9 + r() * 0.9) : C(0xcfe2ff).multiplyScalar(0.8 + r() * 0.5)]); else dark.push(m4.clone());
          }
          m4.compose(V3(x + w / 2, 1.45, z + dz * 0.01), qq, V3(w - 1.0, 2.3, 1));
          if (r() < 0.45) lit.push([m4.clone(), C(0xffa95e).multiplyScalar(0.55 + r() * 0.5)]); else dark.push(m4.clone());
          x += w;
        }
      };
      row(2.4, 50, 0, 1, 6, 13.5); row(-26, -10.5, 0, 1, 6, 12); row(-26, 50, 14.2, -1, 5, 11); row(-12, -3, -22, 1, 10, 16);
      const pg = new THREE.PlaneGeometry(1, 1);
      const li = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ color: 0xffffff }), lit.length);
      lit.forEach(([m, c], i) => { li.setMatrixAt(i, m); li.setColorAt(i, c); });
      const di = new THREE.InstancedMesh(pg, std(0x141a24, 0.1, 0.3), dark.length);
      dark.forEach((m, i) => di.setMatrixAt(i, m));
      li.castShadow = di.castShadow = false; G.add(li, di);
    }
    // sky dome: deep blue → teal → thin orange band down the street (+x)
    {
      const g = new THREE.SphereGeometry(170, 64, 40), p = g.attributes.position, col = [];
      const st = [[0, C(0x2b6474)], [0.1, C(0x1c4c6c)], [0.3, C(0x123661)], [1, C(0x061637)]], org = C(0xff9550), tmp = C(0);
      for (let i = 0; i < p.count; i++) {
        fm_v.fromBufferAttribute(p, i).normalize(); const y = fm_v.y;
        if (y < 0) tmp.set(0x0b0f18).lerp(st[0][1], Math.max(0, 1 + y * 12));
        else { let k = 0; while (k < st.length - 2 && y > st[k + 1][0]) k++; tmp.copy(st[k][1]).lerp(st[k + 1][1], clamp((y - st[k][0]) / (st[k + 1][0] - st[k][0]), 0, 1)); }
        const h = Math.hypot(fm_v.x, fm_v.z) || 1, w = Math.pow(Math.max(0, (fm_v.x * 0.97 - fm_v.z * 0.24) / h), 2.5);
        tmp.lerp(org, Math.exp(-Math.pow(y / 0.05, 2)) * (0.25 + 0.7 * w));
        col.push(tmp.r, tmp.g, tmp.b);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const sky = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
      sky.name = 'fm_sky'; sky.position.set(8, -2, 5); sky.renderOrder = -1; sky.castShadow = sky.receiveShadow = false; G.add(sky);
    }
    return share(G);
  });
}

// ---------- per-card scene: world + lights + figures + cup + envelope ----------
function fm_build() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x1d2d44, 16, 95);
  scene.environment = flatEnv(0x2a4c7c, 0x2e5664, 0x0b0d12, 'fmdusk'); scene.environmentIntensity = 0.5;
  scene.add(fm_world().clone());
  const sky = scene.getObjectByName('fm_sky'); sky.material = sky.material.clone();
  const awn = scene.getObjectByName('fm_awn');
  // light with intent: warm lantern key on the table, amber window spill, cool sky fill
  const key = spot(0xffae58, 26, fm_LANT.toArray(), [-0.95, 0.7, 1.5], { angle: 0.95, pen: 0.8, decay: 2, radius: 5, bias: -0.0005 });
  key.shadow.camera.near = 0.1; key.shadow.camera.far = 12;
  const glow = new THREE.PointLight(0xffa04a, 1.6, 4, 2); glow.position.set(fm_LANT.x, fm_LANT.y + 0.05, fm_LANT.z + 0.15);
  const win = area(0xffa458, 5, 2.8, 1.9, [-2.17, 1.55, 0.03], [-2.17, 1.1, 3]);
  const inside = new THREE.PointLight(0xffa860, 9, 7, 2); inside.position.set(-2.0, 2.45, -1.4);
  const lamp = new THREE.PointLight(0xffcf8f, 28, 16, 2); lamp.position.set(6.0, 4.0, 3.1);
  const hemi = new THREE.HemisphereLight(0x6f8fc8, 0x2a2018, 0.6);
  addAll(scene, key, glow, win, inside, lamp, hemi);
  const A = fm_fig(0xc4952c, 0x2a1d14), B = fm_fig(0x1f7a74, 0x141414), barista = fm_fig(0x3a2d26, 0x1a1410);
  scene.add(A.root, B.root, barista.root);
  // seated A (static base pose)
  A.root.position.copy(fm_A); A.root.rotation.y = fm_AYAW; A.hips.position.y = 0.5; A.torso.rotation.x = 0.12;
  for (const [h, k] of [[A.hL, A.kL], [A.hR, A.kR]]) { h.rotation.x = -1.42; k.rotation.x = 1.5; }
  A.hL.rotation.z = 0.06; A.hR.rotation.z = -0.06;
  // barista behind the counter
  barista.root.position.set(-2.85, 0, -2.3); barista.root.rotation.y = -0.2; barista.root.updateMatrixWorld(true);
  fm_ik(barista.sR, barista.eR, V3(-3.05, 1.12, -1.78)); fm_ik(barista.sL, barista.eL, V3(-2.7, 1.12, -1.72)); barista.head.rotation.x = 0.35;
  // cup + saucer, envelope
  const porc = std(0xf3f1ec, 0.25), cup = new THREE.Group(); cup.position.copy(fm_CUP);
  cup.add(mesh(memo('fm_g_sauc', () => new THREE.CylinderGeometry(0.075, 0.06, 0.012, 32)), porc, { pos: [0, 0.006, 0] }));
  cup.add(mesh(memo('fm_g_cup', () => new THREE.CylinderGeometry(0.042, 0.033, 0.07, 28)), porc, { pos: [0, 0.047, 0] }));
  cup.add(mesh(memo('fm_g_coffee', () => new THREE.CircleGeometry(0.038, 24).rotateX(-Math.PI / 2)), std(0x3a1e0e, 0.15), { pos: [0, 0.079, 0], cast: false }));
  cup.add(mesh(memo('fm_g_handle', () => new THREE.TorusGeometry(0.02, 0.006, 8, 16, Math.PI)), porc, { pos: [-0.048, 0.05, 0], rot: [0, 0, Math.PI / 2] }));
  scene.add(cup);
  const T = fm_tex(), paper = std(0xb8925c, 0.75), envTop = std(0xffffff, 0.7, 0, { map: T.env });
  const env = mesh(memo('fm_g_env', () => new THREE.BoxGeometry(0.21, 0.005, 0.13)), [paper, paper, envTop, paper, paper, paper]);
  scene.add(env);
  return { scene, A, B, env, cup, sky, awn, key };
}

// pose everything at story time u (0..6)
const fm_Lwalk = fm_B0.distanceTo(fm_B1);
const fm_YW = Math.atan2(fm_B1.x - fm_B0.x, fm_B1.z - fm_B0.z), fm_YF = Math.atan2(fm_A.x - fm_B1.x, fm_A.z - fm_B1.z);
const fm_PUSH = Math.atan2(fm_E1.x - fm_E0.x, fm_E1.z - fm_E0.z);
const fm_qHold = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, Math.PI / 2));
const fm_qFlat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, fm_PUSH + Math.PI / 2, 0));
function fm_envAt(u, out) { return out.lerpVectors(fm_E0, fm_E1, ease.io(fm_k(u, 3.8, 4.7))); }
function fm_pose(S, u) {
  const { A, B, env } = S;
  // B: walk 0..3.2 s with a soft stop, then turn to A
  const x = fm_k(u, 0, 3.2), a = 0.65;
  const f = (x - (x > a ? (x - a) ** 2 / (2 * (1 - a)) : 0)) / (1 - (1 - a) / 2);
  const amp = x >= 1 ? 0 : 1 - Math.max(0, (x - a) / (1 - a));
  B.root.position.lerpVectors(fm_B0, fm_B1, f);
  B.root.rotation.y = lerp(fm_YW, fm_YF, ease.io(fm_k(u, 2.85, 3.55)));
  const ph = f * fm_Lwalk / 0.72 * Math.PI, s = Math.sin(ph), sw = 0.42 * amp;
  const kp = ease.io(fm_k(u, 3.3, 3.9));
  B.hL.rotation.set(-sw * s - 0.12 * kp, 0, 0); B.hR.rotation.set(sw * s - 0.12 * kp, 0, 0);
  B.kL.rotation.x = 0.7 * amp * Math.max(0, Math.cos(ph)) + 0.16 * kp; B.kR.rotation.x = 0.7 * amp * Math.max(0, -Math.cos(ph)) + 0.16 * kp;
  B.hips.position.set(0, 0.91 - 0.025 * amp * Math.abs(Math.sin(ph)) - 0.04 * kp, -0.1 * kp);
  B.torso.rotation.set(0.05 * amp + 0.5 * kp, 0.08 * amp * s, 0);
  B.sL.rotation.set(0.7 * sw * s + 0.05, 0, 0.07); B.eL.rotation.set(-0.25 - 0.2 * amp, 0, 0);
  B.sR.quaternion.setFromEuler(fm_e.set(-0.4 * sw * s + 0.08, 0, -0.08)); B.eR.rotation.set(-0.35, 0, 0);
  B.root.updateMatrixWorld(true);
  // envelope in B's right hand → onto the table → slid across to A
  const kr = ease.io(fm_k(u, 3.3, 3.8));
  if (u >= 3.3) {
    const rest = B.handR.getWorldPosition(V3());
    const ep = fm_envAt(u, V3()), grip = ep.clone().add(V3(Math.sin(fm_PUSH) * -0.11, 0.035, Math.cos(fm_PUSH) * -0.11));
    fm_ik(B.sR, B.eR, rest.lerp(grip, kr)); B.root.updateMatrixWorld(true);
  }
  B.handR.getWorldPosition(env.position); B.handR.getWorldQuaternion(fm_q);
  env.quaternion.copy(fm_q).multiply(fm_qHold); env.position.add(V3(0, -0.06, 0.02).applyQuaternion(fm_q));
  if (u >= 3.3) { const kt = sstep(u, 3.45, 3.8); env.position.lerp(fm_envAt(u, fm_v2), kt); env.quaternion.slerp(fm_qFlat, kt); }
  // A: hands on cup / table; reaches for the letter at the end; looks down at the cup, then up at B
  A.root.updateMatrixWorld(true);
  fm_ik(A.sR, A.eR, V3(fm_CUP.x - 0.075, 0.8, fm_CUP.z - 0.01));
  const lh = V3(-1.18, 0.785, 1.44).lerp(fm_v2.copy(fm_E1).add(V3(-0.07, 0.03, -0.05)), ease.io(fm_k(u, 5.0, 5.7)));
  fm_ik(A.sL, A.eL, lh);
  const bh = B.head.getWorldPosition(V3()).add(V3(0, 0.1, 0));
  const kl = ease.io(fm_k(u, 4.3, 4.95));
  fm_aim(A.head, V3(fm_CUP.x, 0.78, fm_CUP.z).lerp(bh, kl));
  const ah = A.head.getWorldPosition(V3()).add(V3(0, 0.1, 0));
  const bLook = B.root.localToWorld(V3(0, 1.6, 2)).lerp(env.position, kp).lerp(ah, sstep(u, 4.6, 5.1));
  fm_aim(B.head, bLook, 0.9);
}

// ---------- move: camera rigs over the same 6 s ----------
const fm_noise = (x, s) => (N2(x, s * 7.3) - 0.5) * 2;
const fm_ONE = new THREE.CatmullRomCurve3([[7.6, 1.75, 4.9], [5.2, 1.65, 4.3], [2.6, 1.58, 3.95], [0.2, 1.5, 3.75], [-1.9, 1.45, 3.45], [-2.8, 1.42, 2.55], [-2.15, 1.42, 2.5], [-1.0, 1.45, 3.05]].map((p) => V3(...p)), false, 'centripetal');
const fm_RIGS = [
  { p: [['路徑', '沿視軸直線推進 6.6 m'], ['速度', '緩入緩出，峰值約 1.8 m/s'], ['焦距', '視角 36° 固定']],
    f: (u) => { const e = ease.io(fm_k(u, 0.2, 5.6)); return { pos: fm_lv([1.6, 1.55, 8.6], [-0.55, 1.28, 2.55], e), look: fm_lv([-0.6, 1.22, 1.2], [-1.05, 1.16, 1.1], e), fov: 36 }; } },
  { p: [['路徑', '從 A 面前 1.3 m 沿視軸後退到 9.8 m'], ['速度', '緩入緩出'], ['焦距', '視角 36° 固定']],
    f: (u) => { const e = ease.io(fm_k(u, 0.3, 5.6)); return { pos: fm_lv([-0.8, 1.22, 2.3], [1.5, 2.05, 10.6], e), look: fm_lv([-1.18, 1.1, 1.05], [-0.9, 1.35, 1.1], e), fov: 36 }; } },
  { p: [['機位', '固定在對街路面，高 1.55 m'], ['運動', '水平搖 72°：街口 → 咖啡館門口'], ['焦距', '視角 36°']],
    f: (u) => { const y0 = Math.atan2(6.2, -4.4), y1 = Math.atan2(-1.7, -5.55) + TAU, y = lerp(y0, y1, ease.io(fm_k(u, 0.3, 3.9))); const pos = V3(1.0, 1.55, 6.8); return { pos, look: pos.clone().add(V3(Math.sin(y), -0.04, Math.cos(y))), fov: 36 }; } },
  { p: [['路徑', '平行店面橫移 5 m（z = 5.9 m）'], ['朝向', '始終垂直店面'], ['前景', '單車、護柱、盆栽比店面移得快']],
    f: (u) => { const e = ease.io(fm_k(u, 0.1, 5.8)), pos = V3(lerp(2.8, -2.2, e), 1.45, 5.9); return { pos, look: pos.clone().add(V3(0, -0.24, -5)), fov: 36 }; } },
  { p: [['路徑', '由 1.3 m 垂直升到 8.8 m'], ['俯仰', '平視 → 俯瞰整條街'], ['焦距', '視角 40°']],
    f: (u) => { const e = ease.io(fm_k(u, 0.3, 5.7)), e2 = ease.io(fm_k(u, 0.8, 5.8)); return { pos: fm_lv([-0.3, 1.3, 4.3], [0.3, 8.8, 5.8], e), look: fm_lv([-0.95, 1.12, 1.3], [3.0, 0.0, 1.6], e2), fov: 40 }; } },
  { p: [['路徑', '以 A 為圓心、半徑 2.5 m 畫弧 124°'], ['速度', '等角速度'], ['朝向', '始終對準 A']],
    f: (u) => { const ph = lerp(1.08, -1.08, fm_k(u, 0, 5.6)), c = V3(-1.18, 1.0, 1.2); return { pos: V3(c.x + 2.5 * Math.sin(ph), 1.45, c.z + 2.5 * Math.cos(ph)), look: c.clone().add(V3(0, 0.12, 0)), fov: 38 }; } },
  { p: [['路徑', '與 B 平行、保持 2.7 m 側距'], ['速度', '與 B 同步，B 停機位也停'], ['構圖', 'B 在畫面位置固定，前方留空']],
    f: (u, S) => { const b = S.B.root.position; return { pos: V3(b.x + 0.35, 1.48, b.z + 2.7), look: V3(b.x - 0.12, 1.2, b.z), fov: 38 }; } },
  { p: [['機位', '肩扛，高約 1.5 m'], ['晃動', '三層雜訊：0.7 Hz 漂移＋6 Hz 抖動＋滾轉'], ['呼吸', '0.27 Hz 上下起伏 ±1.4 cm']],
    f: (u) => {
      const br = Math.sin(u * TAU * 0.27);
      const pos = V3(0.95 + 0.03 * fm_noise(u * 0.9, 1), 1.52 + 0.02 * fm_noise(u * 1.1, 2) + 0.014 * br, 4.5 + 0.02 * fm_noise(u * 0.8, 3));
      const look = fm_lv([0.2, 1.2, 1.7], [-0.85, 1.12, 1.35], ease.io(fm_k(u, 0.4, 3.6)));
      return { pos, look, fov: 38, rot: [0.014 * fm_noise(u * 1.2, 4) + 0.004 * fm_noise(u * 7, 5) + 0.006 * br, 0.016 * fm_noise(u * 1.3, 6) + 0.004 * fm_noise(u * 6, 7), 0.02 * fm_noise(u * 0.7, 8)] };
    } },
  { p: [['路徑', '從 A 面前 1.9 m 後退到 7.6 m'], ['焦距', '同時由 62° 變窄到 17°'], ['結果', 'A 大小不變、背景被拉近放大']],
    f: (u) => { const d = lerp(1.9, 7.6, ease.io(fm_k(u, 0.3, 5.6))), h = V3(-1.22, 1.13, 1.04), dir = V3(-0.8, 0, 0.6); return { pos: h.clone().addScaledVector(dir, d), look: h, fov: THREE.MathUtils.radToDeg(2 * Math.atan(2 * 1.9 * Math.tan(THREE.MathUtils.degToRad(31)) / (2 * d))) }; } },
  { p: [['路徑', '單一樣條 15 m：沿街 → 繞桌 → 停在兩人之間'], ['速度', '緩入緩出，不剪接'], ['焦距', '視角 40°']],
    f: (u, S) => { const s = ease.io(fm_k(u, 0, 5.7)), pos = fm_ONE.getPointAt(s); const bh = S.B.head.getWorldPosition(V3()).add(V3(-0.5, -0.2, 0)); return { pos, look: bh.lerp(V3(-0.88, 1.1, 1.3), sstep(u, 1.8, 4.6)), fov: 40 }; } },
];

// top-down mini-map (orthographic plan) for the move inset
function fm_mapScene(rig, S) {
  const s = new THREE.Scene(); s.background = C(0x0f141c);
  const pg = memo('fm_g_plan', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), cg = memo('fm_g_dot', () => new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2));
  const M = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: o < 1, opacity: o, depthTest: false, depthWrite: false });
  let ord = 0;
  const rect = (x0, z0, x1, z1, c, o) => { const m = new THREE.Mesh(pg, M(c, o)); m.scale.set(x1 - x0, 1, z1 - z0); m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.renderOrder = ord++; s.add(m); return m; };
  const dot = (x, z, r, c) => { const m = new THREE.Mesh(cg, M(c)); m.scale.setScalar(r); m.position.set(x, 0, z); m.renderOrder = ord++; s.add(m); return m; };
  rect(-12, 3.17, 14, 11.68, 0x1b222d); rect(-12, -0.02, 14, 3.17, 0x2e3846); rect(-12, 11.68, 14, 14, 0x2e3846);
  rect(-12, -6, -10.5, -0.02, 0x3a414d); rect(2.4, -6, 14, -0.02, 0x3a414d); rect(-5, -6, 2.4, -0.02, 0x5c4630); rect(-4.1, -2.9, 1.25, -0.3, 0x7a5432);
  rect(-4.0, 0, 1.2, 1.95, 0x2f6b4f, 0.75);
  dot(fm_TC.x, fm_TC.z, 0.42, 0xe6dcc4); dot(-3.1, 1.0, 0.36, 0x8a8478);
  const A = dot(fm_A.x, fm_A.z, 0.32, 0xd9a334), B = dot(0, 0, 0.32, 0x2fb3a8);
  // camera path ribbon (all) + travelled trail
  const N = 90, pts = [];
  let yMin = 1e9, yMax = -1e9;
  for (let i = 0; i <= N; i++) { const u = i / N * fm_PER; fm_pose(S, u); const r = rig(u, S); pts.push(r.pos.clone()); yMin = Math.min(yMin, r.pos.y); yMax = Math.max(yMax, r.pos.y); }
  const ribbon = (w) => {
    const P = [], I = [];
    pts.forEach((p, i) => { const q = pts[Math.min(N, i + 1)], o = pts[Math.max(0, i - 1)]; let dx = q.x - o.x, dz = q.z - o.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; P.push(p.x - dz * w, 0, p.z + dx * w, p.x + dz * w, 0, p.z - dx * w); if (i < N) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
  };
  const all = new THREE.Mesh(ribbon(0.13), M(0xffffff, 0.45)); all.renderOrder = ord++; s.add(all);
  const trail = new THREE.Mesh(ribbon(0.2), M(0xffd27a)); trail.renderOrder = ord++; s.add(trail);
  const cg2 = new THREE.BufferGeometry(); cg2.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3));
  const cone = new THREE.Mesh(cg2, M(0xffd27a, 0.35)); cone.renderOrder = ord++; s.add(cone);
  const camDot = dot(0, 0, 0.36, 0xffffff);
  const prog = rect(-7.5, 10.95, 10.5, 11.25, 0x39424f); const progF = rect(-7.5, 10.95, 10.5, 11.25, 0xffd27a);
  let hbar = null; if (yMax - yMin > 1.5) { rect(9.65, 1.0, 10.05, 10.4, 0x39424f); hbar = rect(9.65, 1.0, 10.05, 10.4, 0xffd27a); }
  const camera = new THREE.OrthographicCamera(-9, 9, 6.75, -6.75, 0.1, 50); camera.position.set(1.5, 20, 4.5); camera.up.set(0, 0, -1); camera.lookAt(1.5, 0, 4.5);
  return {
    scene: s, camera, A,
    update(u, cam3) {
      B.position.set(S.B.root.position.x, 0, S.B.root.position.z);
      const p = cam3.position; camDot.position.set(p.x, 0, p.z);
      trail.geometry.setDrawRange(0, Math.round(fm_k(u, 0, fm_PER) * N) * 6);
      cam3.getWorldDirection(fm_v); const hor = Math.hypot(fm_v.x, fm_v.z), yaw = Math.atan2(fm_v.x, fm_v.z);
      const hf = Math.atan(Math.tan(THREE.MathUtils.degToRad(cam3.fov) / 2) * (cam3.aspect || 4 / 3)), L = 4.2 * Math.max(0.3, hor);
      const a = cone.geometry.attributes.position;
      a.setXYZ(0, p.x, 0, p.z); a.setXYZ(1, p.x + L * Math.sin(yaw - hf), 0, p.z + L * Math.cos(yaw - hf)); a.setXYZ(2, p.x + L * Math.sin(yaw + hf), 0, p.z + L * Math.cos(yaw + hf)); a.needsUpdate = true;
      progF.scale.x = Math.max(0.001, 18 * fm_k(u, 0, fm_PER)); progF.position.x = -7.5 + progF.scale.x / 2;
      if (hbar) { const k = clamp((p.y - 0) / 10, 0.01, 1); hbar.scale.z = 9.4 * k; hbar.position.z = 10.4 - hbar.scale.z / 2; }
    },
  };
}
function fm_move(j) {
  const rig = fm_RIGS[j];
  return {
    p: rig.p, replay: true,
    m() {
      const S = fm_build(), camera = cam(36, [0, 1.5, 6], [0, 1, 0], 0.05, 220);
      const map = fm_mapScene(rig.f, S), cc = C(0), bord = C(0xe6dcc4);
      const o = {
        scene: S.scene, camera, animated: true, still: 4.8, lockControls: true, target: V3(-1, 1.1, 1.3),
        tech: ['攝影機運動軌跡（每格計算位置、朝向、視角）', '程序化人偶動作（走路 FK＋兩節 IK 手臂、視線追蹤）', '右下俯視正交小地圖（Scissor 分割視窗）'],
        update(t) {
          const u = ((t % fm_PER) + fm_PER) % fm_PER; o.u = u;
          fm_pose(S, u);
          const r = rig.f(u, S);
          camera.position.copy(r.pos); camera.up.set(0, 1, 0); camera.lookAt(r.look);
          if (r.rot) { camera.rotateX(r.rot[0]); camera.rotateY(r.rot[1]); camera.rotateZ(r.rot[2]); }
          camera.userData.fov0 = r.fov;
        },
        render(w, h) {
          R.setRenderTarget(null); R.setScissorTest(false); R.setViewport(0, 0, w, h); R.render(S.scene, camera);
          map.update(o.u || 0, camera);
          const iw = Math.round(w * 0.24), ih = Math.round(iw * 0.75), m = Math.round(w * 0.02), b = Math.max(1, Math.round(w / 500));
          R.getClearColor(cc); const ca = R.getClearAlpha();
          R.setScissorTest(true);
          R.setScissor(w - m - iw - b, m - b, iw + 2 * b, ih + 2 * b); R.setViewport(w - m - iw - b, m - b, iw + 2 * b, ih + 2 * b);
          R.setClearColor(bord, 1); R.clear();
          R.setScissor(w - m - iw, m, iw, ih); R.setViewport(w - m - iw, m, iw, ih); R.render(map.scene, map.camera);
          R.setScissorTest(false); R.setViewport(0, 0, w, h); R.setClearColor(cc, ca);
        },
      };
      return o;
    },
  };
}
REG.move = fm_RIGS.map((_, j) => fm_move(j));

// ---------- board: one story moment per card, 2.39:1 frames ----------
const fm_FW = 2.39;
function fm_layout(w, h, n) {
  const hd = w * 0.075, ft = w * 0.06, gap = w * 0.018;
  let pw, ph;
  if (n === 1) { pw = w * 0.93; ph = pw / fm_FW; }
  else { ph = (h - hd - ft - w * 0.03 - gap * (n - 1)) / n; pw = ph * fm_FW; }
  const bh = hd + n * ph + (n - 1) * gap + ft, top = (h - bh) / 2;
  const x = n === 1 ? (w - pw) / 2 : (w - pw) / 2 + w * 0.045;
  const P = []; for (let i = 0; i < n; i++) P.push({ x: Math.round(x), y: Math.round(top + hd + i * (ph + gap)), w: Math.round(pw), h: Math.round(ph) });
  return { P, top, hd, ft, bottom: top + bh };
}
const fm_heads = (S) => [S.A.head.getWorldPosition(V3()).add(V3(0, 0.1, 0)), S.B.head.getWorldPosition(V3()).add(V3(0, 0.1, 0))];
const fm_SHOTS = [
  { lab: 'S1', name: '大遠景・建立鏡頭', act: '黃昏街角：A 在遮陽棚下等候，B 沿街走來', p: [['機位', '對街、高 3.3 m、距 12 m'], ['景別', '大遠景'], ['焦距', '水平視角 65°']],
    panels: [{ u: 1.5, fov: 33, cam: () => [[5.6, 3.2, 12.6], [0.6, 2.0, 1.2]] }] },
  { lab: 'S2', name: '特寫・反應', act: 'A 抬頭，看見那封信', p: [['機位', 'A 視線前方 0.75 m、略低'], ['景別', '特寫：頭與肩'], ['焦距', '水平視角 34°']],
    panels: [{ u: 5.3, fov: 16, cam: (S) => { const [a, b] = fm_heads(S), d = b.clone().sub(a).setY(0).normalize(), n = V3(-d.z, 0, d.x); if (n.z < 0) n.negate(); return [a.clone().addScaledVector(d, 0.62).addScaledVector(n, 0.42).add(V3(0, -0.06, 0)).toArray(), a.clone().add(V3(0, -0.04, 0)).toArray()]; } }] },
  { lab: 'S3', name: '正反打', act: '越過 A 的肩看 B ／ 越過 B 的肩看 A：視線方向相對', p: [['分格', '兩格：3A 越肩看 B、3B 越肩看 A'], ['軸線', '兩機位同在 A–B 連線的同一側'], ['焦距', '水平視角 50°']], multi: true,
    panels: [
      { u: 5.0, fov: 24, chip: '3A 越過 A 的肩', cam: (S) => { const [a, b] = fm_heads(S), d = b.clone().sub(a).setY(0).normalize(), n = V3(-d.z, 0, d.x); if (n.z < 0) n.negate(); return [a.clone().addScaledVector(d, -0.8).addScaledVector(n, 0.34).add(V3(0, 0.12, 0)).toArray(), a.clone().lerp(b, 0.8).toArray()]; } },
      { u: 5.0, fov: 24, chip: '3B 越過 B 的肩', cam: (S) => { const [a, b] = fm_heads(S), d = b.clone().sub(a).setY(0).normalize(), n = V3(-d.z, 0, d.x); if (n.z < 0) n.negate(); return [b.clone().addScaledVector(d, 0.75).addScaledVector(n, 0.34).add(V3(0, 0.02, 0)).toArray(), b.clone().lerp(a, 0.82).toArray()]; } },
    ] },
  { lab: 'S4', name: '插入鏡頭', act: '桌面：信被推到咖啡杯旁', p: [['機位', '桌子空著的一側 0.8 m、俯 22°'], ['景別', '大特寫：信與杯'], ['焦距', '水平視角 46°']],
    panels: [{ u: 4.35, fov: 19, cam: () => [[-1.05, 1.08, 2.2], [-1.0, 0.77, 1.42]] }] },
  { lab: 'S5', name: '主觀視角 POV', act: '從 A 的眼睛看：B 把信推過來', p: [['機位', 'A 的雙眼位置（隱藏 A 的頭）'], ['朝向', '看向 B 的手與信'], ['焦距', '水平視角 84°']],
    panels: [{ u: 3.9, fov: 40, pov: true, cam: (S) => { const e = S.A.eye.getWorldPosition(V3()); return [e.toArray(), S.env.position.clone().lerp(fm_heads(S)[1], 0.62).toArray()]; } }] },
  { lab: 'S6', name: '鳥瞰', act: '正上方：桌、人與影子成為平面圖形', p: [['機位', '桌子正上方 5.2 m'], ['俯仰', '垂直向下 90°'], ['省略', '畫面中暫時移除遮陽棚']],
    panels: [{ u: 4.6, fov: 26, noAwn: true, cam: () => [[-1.2, 5.2, 1.55], [-1.2, 0, 1.55], [0, 0, -1]] }] },
  { lab: 'S7', name: '蟲眼仰角', act: '地面往上：桌腳與人物高聳，遮陽棚與天空在後', p: [['機位', '離地 0.1 m、遮陽棚下'], ['俯仰', '仰角約 33°'], ['焦距', '水平視角 98°']],
    panels: [{ u: 4.6, fov: 52, cam: () => [[-0.12, 0.1, 0.6], [-0.66, 1.5, 2.6]] }] },
  { lab: 'S8', name: '框架式構圖', act: '從店內隔著窗框看兩人', p: [['機位', '店內吧台後、窗內 2.5 m'], ['框架', '窗框＋直櫺成畫中畫'], ['焦距', '水平視角 79°']],
    panels: [{ u: 4.7, fov: 38, cam: () => [[-1.8, 1.42, -2.5], [-1.15, 1.18, 1.4]] }] },
  { lab: 'S9', name: '前景遮擋', act: '躲在門邊盆栽後偷看', p: [['前景', '盆栽灌木距鏡頭約 0.5 m'], ['對焦', '兩人約 2.9 m，前景虛化'], ['焦距', '水平視角 55°']],
    panels: [{ u: 4.8, fov: 24, dof: { focus: 2.9, aperture: 0.012, maxblur: 0.018 }, cam: () => [[2.05, 1.12, 0.66], [-0.85, 1.12, 1.45]] }] },
  { lab: 'S10', name: '跳切', act: '同一機位剪掉中間的時間，B 的位置瞬間跳動', p: [['分格', '三格同機位：18:02／18:09／18:13'], ['機位', '對街固定，水平視角 65°'], ['變化', '只有 B 的位置與天色']], multi: true,
    panels: [
      { u: 0.9, fov: 30, sky: 1.0, chip: '18:02', cam: () => [[2.9, 1.6, 6.6], [0.6, 1.05, 1.6]] },
      { u: 2.35, fov: 30, sky: 0.8, chip: '18:09', cam: () => [[2.9, 1.6, 6.6], [0.6, 1.05, 1.6]] },
      { u: 5.0, fov: 30, sky: 0.62, chip: '18:13', cam: () => [[2.9, 1.6, 6.6], [0.6, 1.05, 1.6]] },
    ] },
];
function fm_hud(shot) {
  const n = shot.panels.length;
  return hud((g, w, h) => {
    const L = fm_layout(w, h, n), x0 = n === 1 ? L.P[0].x : w * 0.035, x1 = L.P[0].x + L.P[0].w;
    const fs = w * 0.031;
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#e8b86a'; g.font = `700 ${fs * 1.15}px ${FONT.mono}`; g.fillText(shot.lab, x0, L.top + L.hd * 0.62);
    const lw = g.measureText(shot.lab).width;
    g.fillStyle = 'rgba(242,238,230,.88)'; g.font = `600 ${fs}px ${FONT.sans}`; g.fillText(shot.name, x0 + lw + fs * 0.6, L.top + L.hd * 0.62);
    g.fillStyle = 'rgba(242,238,230,.42)'; g.font = `500 ${fs * 0.78}px ${FONT.mono}`; g.textAlign = 'right'; g.fillText('2.39 : 1', x1, L.top + L.hd * 0.62); g.textAlign = 'left';
    g.fillStyle = 'rgba(242,238,230,.55)'; g.font = `400 ${fs * 0.86}px ${FONT.sans}`;
    fitText(g, shot.act, x0, L.bottom - L.ft * 0.22, x1 - x0, `400 $px ${FONT.sans}`, Math.round(fs * 0.86));
    L.P.forEach((p, i) => {
      g.strokeStyle = 'rgba(242,238,230,.22)'; g.lineWidth = Math.max(1, w / 700); g.strokeRect(p.x - 0.5, p.y - 0.5, p.w + 1, p.h + 1);
      const pn = shot.panels[i];
      if (shot.panels[i].pov) {
        const gr = g.createRadialGradient(p.x + p.w / 2, p.y + p.h / 2, p.h * 0.35, p.x + p.w / 2, p.y + p.h / 2, p.w * 0.62);
        gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.72)'); g.fillStyle = gr; g.fillRect(p.x, p.y, p.w, p.h);
      }
      if (n > 1) {
        g.fillStyle = 'rgba(242,238,230,.75)'; g.font = `600 ${fs * 0.9}px ${FONT.sans}`; g.textAlign = 'right';
        const ci = pn.chip.indexOf(' '), a = ci < 0 ? pn.chip : pn.chip.slice(0, ci), b = ci < 0 ? '' : pn.chip.slice(ci + 1);
        g.fillStyle = '#e8b86a'; g.font = `700 ${fs * 1.0}px ${FONT.mono}`; g.fillText(a, p.x - fs * 0.7, p.y + fs * 1.3);
        if (b) { g.fillStyle = 'rgba(242,238,230,.7)'; g.font = `500 ${fs * 0.82}px ${FONT.sans}`; g.fillText(b, p.x - fs * 0.7, p.y + fs * 2.6); }
        g.textAlign = 'left';
      }
    });
  });
}
function fm_board(j) {
  const shot = fm_SHOTS[j];
  return {
    p: shot.p,
    m() {
      const S = fm_build(), cams = shot.panels.map((pn) => new THREE.PerspectiveCamera(pn.fov, fm_FW, 0.04, 220));
      const H = fm_hud(shot), cc = C(0);
      const setup = (pn, cm) => {
        fm_pose(S, pn.u);
        const [pos, look, up] = pn.cam(S);
        cm.position.set(...pos); cm.up.set(...(up || [0, 1, 0])); cm.lookAt(...look); cm.updateMatrixWorld();
        S.awn.visible = !pn.noAwn; S.A.head.visible = !pn.pov; S.sky.material.color.setScalar(pn.sky ?? 1);
      };
      setup(shot.panels[0], cams[0]);
      const o = {
        scene: S.scene, camera: cams[0], lockControls: true, target: V3(-1, 1.1, 1.3),
        tech: ['分鏡畫框 2.39:1（Scissor 多分格合成）', '程序化人偶姿態（FK＋兩節 IK 手臂、視線追蹤）'].concat(shot.panels.some((p) => p.dof) ? ['景深 Bokeh（RenderTarget → BokehPass → OutputPass）'] : []),
        render(w, h) {
          const L = fm_layout(w, h, cams.length);
          R.getClearColor(cc); const ca = R.getClearAlpha();
          R.setRenderTarget(null); R.setScissorTest(true); R.setScissor(0, 0, w, h); R.setViewport(0, 0, w, h); R.setClearColor(0x0c0c0d, 1); R.clear();
          shot.panels.forEach((pn, i) => {
            const p = L.P[i], cm = cams[i]; setup(pn, cm);
            cm.fov = pn.fov; cm.aspect = p.w / p.h; cm.updateProjectionMatrix();
            const vy = h - p.y - p.h;
            if (pn.dof) {
              if (!o.rtA || o.rtA.width !== p.w || o.rtA.height !== p.h) {
                o.rtA?.dispose(); o.rtB?.dispose();
                o.rtA = new THREE.WebGLRenderTarget(p.w, p.h, { type: THREE.HalfFloatType, samples: 4 }); o.rtB = new THREE.WebGLRenderTarget(p.w, p.h, { type: THREE.HalfFloatType });
                o.bokeh = o.bokeh || new BokehPass(S.scene, cm, pn.dof); o.bokeh.setSize(p.w, p.h); o.outp = o.outp || new OutputPass();
              }
              R.setRenderTarget(o.rtA); R.clear(); R.render(S.scene, cm);
              o.bokeh.renderToScreen = false; o.bokeh.render(R, o.rtB, o.rtA);
              R.setRenderTarget(null); R.setScissor(p.x, vy, p.w, p.h); R.setViewport(p.x, vy, p.w, p.h);
              o.outp.renderToScreen = true; o.outp.render(R, null, o.rtB);
            } else { R.setScissor(p.x, vy, p.w, p.h); R.setViewport(p.x, vy, p.w, p.h); R.render(S.scene, cm); }
          });
          R.setScissorTest(false); R.setViewport(0, 0, w, h); R.setClearColor(cc, ca);
          H(w, h);
        },
        dispose() { o.rtA?.dispose(); o.rtB?.dispose(); o.bokeh?.dispose(); o.outp?.dispose(); },
      };
      return o;
    },
  };
}
REG.board = fm_SHOTS.map((_, j) => fm_board(j));
