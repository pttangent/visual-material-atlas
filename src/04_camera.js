// ---------- 04 鏡頭：同一座亭子、步道、人物與天光，只換攝影機 ----------
function person(coat, skin = 0xd9b59a) {
  const g = new THREE.Group(), cm = std(coat, 0.8), sm = std(skin, 0.6), pm = std(0x2a2a2e, 0.85);
  g.add(mesh(memo('pbody', () => new THREE.CapsuleGeometry(0.2, 0.55, 8, 24)), cm, { pos: [0, 1.12, 0], scale: [1, 1, 0.72] }));
  g.add(mesh(memo('phead', () => new THREE.SphereGeometry(0.125, 32, 24)), sm, { pos: [0, 1.66, 0.01] }));
  g.add(mesh(memo('phair', () => new THREE.SphereGeometry(0.132, 32, 24, 0, TAU, 0, 1.6)), pm, { pos: [0, 1.675, -0.012], rot: [-0.35, 0, 0] }));
  for (const s of [-1, 1]) {
    g.add(mesh(memo('pleg', () => new THREE.CylinderGeometry(0.075, 0.065, 0.8, 16)), pm, { pos: [s * 0.09, 0.4, 0] }));
    g.add(mesh(memo('parm', () => new THREE.CapsuleGeometry(0.055, 0.5, 6, 12)), cm, { pos: [s * 0.25, 1.1, 0], rot: [0, 0, s * 0.08] }));
  }
  return g;
}
function mountain(seed, r, h) {
  const g = new THREE.ConeGeometry(r, h, 9, 6); const p = g.attributes.position, q = rng(seed);
  const off = [...Array(64)].map(() => q());
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.28 * (off[Math.floor((a + Math.PI) / TAU * 9 + (y / h + 0.5) * 6 * 9) % 64] - 0.5); if (y < h / 2 - 0.01) { p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } }
  g.translate(0, h / 2, 0); g.computeVertexNormals(); return g;
}
function camSet(c, { figA = [0.45, 0, 3.2, 0], post, render } = {}) {
  const scene = new THREE.Scene(); scene.background = skyTex([[0, '#7fa6cf'], [0.5, '#c4d4df'], [1, '#e6e0d2']], 'pav');
  scene.fog = new THREE.Fog(0xd3dbe0, 30, 230); scene.environment = flatEnv(0xb8cde0, 0x8c9a8a, 0x4a5440, 'pav'); scene.environmentIntensity = 0.5;
  const P = memo('pavilion', () => {
    const G = new THREE.Group();
    G.add(mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), std(0x7e8a62, 0.95), { cast: false }));
    G.add(mesh(new THREE.BoxGeometry(1.7, 0.04, 14.6), std(0xb9b2a4, 0.9), { pos: [0, 0.02, 2.7], cast: false }));
    const curb = std(0x8e887d, 0.85);
    for (const s of [-1, 1]) G.add(mesh(new THREE.BoxGeometry(0.12, 0.12, 14.6), curb, { pos: [s * 0.91, 0.06, 2.7] }));
    const base = std(0xd2cbbd, 0.85), col = std(0x9a3b2c, 0.6), roofM = std(0x2f3a3a, 0.7);
    G.add(mesh(new THREE.BoxGeometry(3.4, 0.3, 3.4), base, { pos: [0, 0.15, -6] }));
    G.add(mesh(new THREE.BoxGeometry(1.7, 0.15, 0.5), base, { pos: [0, 0.075, -4.1] }));
    for (const x of [-1.25, 1.25]) for (const z of [-7.25, -4.75]) G.add(mesh(new THREE.CylinderGeometry(0.1, 0.11, 2.3, 24), col, { pos: [x, 1.45, z] }));
    G.add(mesh(new THREE.BoxGeometry(2.9, 0.18, 2.9), col, { pos: [0, 2.6, -6] }));
    const roof = new THREE.ConeGeometry(2.6, 1.25, 4, 1); roof.rotateY(Math.PI / 4);
    G.add(mesh(roof, roofM, { pos: [0, 3.3, -6] }));
    G.add(mesh(new THREE.BoxGeometry(3.7, 0.08, 3.7), roofM, { pos: [0, 2.72, -6] }));
    G.add(mesh(new THREE.SphereGeometry(0.12, 16, 12), std(0xb8902f, 0.35, 1), { pos: [0, 3.98, -6] }));
    const lampM = std(0x2a2a2a, 0.5, 0.6), glow = new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffd58a, emissiveIntensity: 1.4 });
    for (const z of [7.5, 4.5, 1.5, -1.5]) for (const s of [-1, 1]) {
      G.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.7, 12), lampM, { pos: [s * 1.25, 0.85, z] }));
      G.add(mesh(new THREE.BoxGeometry(0.2, 0.26, 0.2), glow, { pos: [s * 1.25, 1.8, z] }));
      G.add(mesh(new THREE.ConeGeometry(0.18, 0.12, 4).rotateY(Math.PI / 4), lampM, { pos: [s * 1.25, 1.99, z] }));
    }
    const trunk = std(0x4a3a2c, 0.9), leaf = std(0x4f6b3a, 0.85), leaf2 = std(0x5d7a40, 0.85);
    for (const [z, h] of [[-3, 1.25], [2.5, 1.1], [-9.5, 1.4]]) for (const s of [-1, 1]) {
      G.add(mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.6 * h, 10), trunk, { pos: [s * 3.3, 0.8 * h, z] }));
      G.add(mesh(new THREE.IcosahedronGeometry(0.95 * h, 2), z > 0 ? leaf2 : leaf, { pos: [s * 3.3, 2.1 * h, z], scale: [1, 1.15, 1] }));
    }
    const mm = std(0x5f7686, 0.95, 0, { flatShading: true });
    for (const [x, z, r, h, sd] of [[-14, -75, 26, 22, 1], [10, -88, 30, 28, 2], [32, -70, 20, 15, 3], [-38, -95, 30, 24, 4], [0, -120, 40, 34, 5]]) G.add(mesh(mountain(sd, r, h), mm, { pos: [x, 0, z], cast: false }));
    return share(G);
  });
  scene.add(P.clone());
  const A = person(0x27324a); A.position.set(figA[0], figA[1], figA[2]); A.rotation.y = figA[3];
  const B = person(0xc0893a); B.position.set(0.3, 0.3, -6.2);
  addAll(scene, A, B, dir(0xfff0da, 2.6, [9, 11, 6], { target: [0, 0, -1], shadow: true, radius: 3, size: 11, mapSize: 2048 }), new THREE.HemisphereLight(0xcfe0f0, 0x55603f, 0.7));
  const camera = cam(c.fov, c.pos, c.look, 0.05, 600); if (c.up) { camera.up.set(...c.up); camera.lookAt(...c.look); }
  const o = { scene, camera, target: V3(...c.look) };
  if (post) o.post = post; if (render) o.render = render;
  return o;
}
const bokeh = (focus, aperture, maxblur) => (comp, o) => comp.addPass(new BokehPass(o.scene, o.camera, { focus, aperture, maxblur }));
const tilt = 18 * Math.PI / 180;
DEF.push(
  { p: [['焦距', '50 mm 等效，對焦 2.4 m'], ['光圈', '大光圈，景深約 0.5 m'], ['看哪裡', '人物清晰、亭子與山逐層模糊']], m() {
    return camSet({ fov: 30, pos: [1.15, 1.6, 5.6], look: [0.45, 1.5, 3.2] }, { figA: [0.45, 0, 3.2, 0.25], post: bokeh(2.5, 0.02, 0.03) }); } },
  { p: [['焦距', '視角 9°（約 270 mm）'], ['機位', '後退到 60 m 外'], ['看哪裡', '遠山被拉近、像貼在亭子背後']], m() {
    return camSet({ fov: 9, pos: [0, 2.4, 56], look: [0, 3.2, -6] }); } },
  { p: [['焦距', '視角 100°（約 14 mm）'], ['機位', '貼近燈柱 0.4 m'], ['看哪裡', '燈柱巨大、步道急速收斂']], m() {
    return camSet({ fov: 96, pos: [0.78, 1.2, 5.35], look: [0.0, 1.3, -6] }); } },
  { p: [['焦距', '視角 36°'], ['滾轉', '繞光軸旋轉 18°'], ['看哪裡', '地平線與亭柱一起傾斜']], m() {
    return camSet({ fov: 36, pos: [0.3, 1.55, 7.5], look: [0.1, 1.6, -6], up: [Math.sin(tilt), Math.cos(tilt), 0] }); } },
  { p: [['機位', '離地 0.15 m'], ['俯仰', '仰角約 25°'], ['看哪裡', '人物高大、屋簷底面佔滿上方']], m() {
    return camSet({ fov: 52, pos: [0.65, 0.15, -2.0], look: [0.25, 2.5, -6.2] }); } },
  { p: [['機位', '正上方 26 m'], ['俯仰', '垂直向下 90°'], ['看哪裡', '亭頂、步道與人物變成平面圖形']], m() {
    return camSet({ fov: 34, pos: [0, 26, -1.2], look: [0, 0, -1.2], up: [0, 0, -1] }); } },
  { p: [['前景', '人物 A 的右肩，失焦'], ['對焦', '亭中人物 B，約 5.5 m'], ['看哪裡', '肩膀框住畫面左下']], m() {
    return camSet({ fov: 30, pos: [0.92, 1.66, -0.55], look: [0.2, 1.62, -6.2] }, { figA: [0.45, 0, -1.25, Math.PI], post: bokeh(5.6, 0.012, 0.03) }); } },
  { p: [['機位', '步道中軸線 x = 0'], ['焦距', '視角 30°'], ['看哪裡', '燈柱與樹左右一一對應']], m() {
    return camSet({ fov: 30, pos: [0, 1.5, 9.5], look: [0, 1.55, -6] }, { figA: [0, 0, 0.6, Math.PI] }); } },
  { p: [['機位', '偏左、略低'], ['輔助線', '畫面三等分格線'], ['看哪裡', '亭子落在右上交點']], m() {
    const h = hud((g, w, hh) => { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = Math.max(1, w / 600); g.setLineDash([w / 90, w / 140]);
      for (const k of [1, 2]) { g.beginPath(); g.moveTo(w * k / 3, 0); g.lineTo(w * k / 3, hh); g.stroke(); g.beginPath(); g.moveTo(0, hh * k / 3); g.lineTo(w, hh * k / 3); g.stroke(); }
      g.setLineDash([]); g.lineWidth = Math.max(2, w / 300); g.strokeStyle = '#ffd27a'; g.beginPath(); g.arc(w * 2 / 3, hh / 3, w / 40, 0, TAU); g.stroke(); });
    return camSet({ fov: 34, pos: [0, 1.0, 9], look: [-2.0, 1.15, -6] }, { figA: [-1.6, 0, 1.0, 0.9], render: (w, hh, t, o) => { R.render(o.scene, o.camera); h(w, hh); } }); } },
  { p: [['機位', '離地 0.45 m、步道中央'], ['焦距', '視角 44°'], ['看哪裡', '路緣與燈柱匯聚到亭子']], m() {
    return camSet({ fov: 44, pos: [0.1, 0.45, 10.5], look: [0, 1.15, -6] }, { figA: [0.35, 0, -2.8, Math.PI] }); } },
);

REG.lens = DEF.splice(0);
