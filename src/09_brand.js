// ---------- 09 品牌：同一個品牌 Tide（浪形標誌、深綠 #0F4D3F + 珊瑚橙 #FF6F59 + 米白 #F1EADF），只換識別元素 ----------
const TG = 0x0f4d3f, TO = 0xff6f59, TC = 0xf1eadf, TGs = '#0f4d3f', TOs = '#ff6f59', TCs = '#f1eadf';
const WAVE = [['m', -1, -0.5], ['l', 1, -0.5], ['l', 1, 0], ['b', 0.75, 0.05, 0.55, -0.05, 0.5, 0.15], ['b', 0.45, 0.35, 0.7, 0.42, 0.78, 0.3], ['b', 0.7, 0.62, 0.3, 0.7, 0.05, 0.5], ['b', -0.3, 0.25, -0.6, 0.05, -1, 0.05]];
function waveShape() { const s = new THREE.Shape(); for (const [k, ...a] of WAVE) k === 'm' ? s.moveTo(...a) : k === 'l' ? s.lineTo(...a) : s.bezierCurveTo(...a); s.closePath(); return s; }
function drawLogo(g, x, y, s, col = TGs, sun = TOs) { g.save(); g.translate(x, y); g.scale(s, -s); g.fillStyle = col; g.beginPath(); for (const [k, ...a] of WAVE) k === 'm' ? g.moveTo(...a) : k === 'l' ? g.lineTo(...a) : g.bezierCurveTo(...a); g.closePath(); g.fill(); g.fillStyle = sun; g.beginPath(); g.arc(-0.5, 0.62, 0.2, 0, TAU); g.fill(); g.restore(); }
function wordmark(g, x, y, size, col = TGs, al = 'left') { g.font = `900 ${size}px ${FONT.sans}`; g.fillStyle = col; g.textAlign = al; put(g, 'tide', x, y, size * 0.02); g.textAlign = 'left'; }
function logo3d(depth = 0.3) {
  const g = new THREE.Group();
  g.add(mesh(memo('wave' + depth, () => new THREE.ExtrudeGeometry(waveShape(), { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 32 }).translate(0, 0, -depth / 2)), std(TG, 0.45)));
  g.add(mesh(memo('sun' + depth, () => new THREE.CylinderGeometry(0.2, 0.2, depth, 48).rotateX(Math.PI / 2)), std(TO, 0.45), { pos: [-0.5, 0.62, 0] }));
  return g;
}
function brandSet(build, { camPos = [0.6, 1.7, 5.6], look = [0, 0.8, 0], bg = TC, floor = TC } = {}) {
  const scene = new THREE.Scene(); scene.environment = studioEnv(); scene.environmentIntensity = 0.45;
  const fl = cyc(floor, { w: 24, front: 12, wallZ: -2.6, R: 1.6, H: 12, rough: 0.92 }); scene.add(fl);
  addAll(scene, dir(0xfff6ea, 2.1, [-4, 6.5, 4.5], { target: [0, 0.6, 0], shadow: true, radius: 5, size: 4.5 }), new THREE.HemisphereLight(0xffffff, 0x8b8070, 0.55));
  const ex = build(scene, fl) || {};
  const camera = cam(30, camPos, look, 0.05, 400);
  return Object.assign({ scene, camera, target: V3(...look) }, ex);
}
const cardTex = (draw, w = 512, h = 512) => canvasTex(w, h, draw);
function boxMats(front, side, top = side) { return [std(0xffffff, 0.7, 0, { map: side }), std(0xffffff, 0.7, 0, { map: side }), std(0xffffff, 0.7, 0, { map: top }), std(0xffffff, 0.7, 0, { map: top }), std(0xffffff, 0.7, 0, { map: front }), std(0xffffff, 0.7, 0, { map: side })]; }
const packFace = (band, label) => cardTex((g, w, h) => { g.fillStyle = TCs; g.fillRect(0, 0, w, h); g.fillStyle = band; g.fillRect(0, h * 0.62, w, h * 0.2); drawLogo(g, w / 2, h * 0.3, w * 0.2); wordmark(g, w / 2, h * 0.53, w * 0.13, TGs, 'center'); g.font = `700 ${w * 0.09}px ${FONT.sans}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(label, w / 2, h * 0.75); }, 512, 640);
const plain = (c) => cardTex((g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); }, 8, 8);
DEF.push(
  { p: [['尺度', '標誌放大為 6 m 高雕塑'], ['看哪裡', '遠處人物只有它的 1/4'], ['原則', '形狀簡單到一眼可辨']], m() {
    return brandSet((sc) => { const L = logo3d(0.5); L.scale.setScalar(2.6); L.position.set(0, 2.5, -1.2); L.rotation.y = -0.25; sc.add(L);
      sc.add(mesh(new THREE.BoxGeometry(6, 0.5, 2.2), std(0xd8d0c2, 0.85), { pos: [0, 0.25, -1.2] }));
      [[-3.2, 2.4, 0.4], [2.6, 3.4, 2.8], [3.6, 1.4, -0.5]].forEach(([x, z, r], i) => { const p = person([0x27324a, 0xc0893a, 0x6b6f75][i]); p.position.set(x, 0, z); p.rotation.y = r; sc.add(p); });
      sc.background = skyTex([[0, '#9cc3d8'], [1, '#efe8dc']], 'plaza'); }, { camPos: [1.5, 2.2, 14], look: [0, 2.3, 0], floor: 0xd9d2c5 }); } },
  { p: [['主色', '深綠 #0F4D3F'], ['輔色', '珊瑚橙 #FF6F59、米白 #F1EADF'], ['延伸', '色票 → 杯、袋、卡']], m() {
    return brandSet((sc) => {
      [[TGs, '#0F4D3F', 'Tide Green', '#fff'], [TOs, '#FF6F59', 'Coral', '#fff'], [TCs, '#F1EADF', 'Foam', TGs]].forEach(([c, hex, n, ink], i) => {
        const t = cardTex((g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = c; g.fillRect(0, 0, w, h * 0.72); g.fillStyle = '#222'; g.font = `800 44px ${FONT.sans}`; g.fillText(n, 30, h * 0.83); g.font = `500 34px ${FONT.mono}`; g.fillText(hex, 30, h * 0.94); }, 400, 600);
        sc.add(mesh(new THREE.BoxGeometry(0.8, 1.2, 0.02), [plain('#fff'), plain('#fff'), plain('#fff'), plain('#fff'), t, plain('#fff')].map((m) => m.isTexture ? std(0xffffff, 0.6, 0, { map: m }) : m), { pos: [-1.55 + i * 0.5, 0.6, -0.9 + i * 0.12], rot: [0, 0.18, 0] })); });
      const cup = new THREE.Group(); cup.add(mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.75, 64), std(TG, 0.5)), mesh(new THREE.CylinderGeometry(0.305, 0.29, 0.18, 64), std(TO, 0.5), { pos: [0, 0.12, 0] }), mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.06, 64), std(TC, 0.5), { pos: [0, 0.4, 0] })); cup.position.set(0.55, 0.375, 0.5); sc.add(cup);
      sc.add(mesh(new RoundedBoxGeometry(0.9, 1.0, 0.32, 3, 0.03), std(TO, 0.75), { pos: [1.5, 0.5, -0.4], rot: [0, -0.35, 0] }));
      sc.add(mesh(new RoundedBoxGeometry(0.85, 0.02, 0.54, 2, 0.008), std(TG, 0.4), { pos: [-0.4, 0.012, 0.85], rot: [0, 0.3, 0] })); }); } },
  { p: [['來源', '標誌裡的浪弧'], ['做法', '旋轉、縮放後連續鋪排'], ['延伸', '牆面 + 包裝底紋']], m() {
    const pat = memo('tidePat', () => canvasTex(512, 512, (g, w) => { g.fillStyle = TCs; g.fillRect(0, 0, w, w); g.strokeStyle = TGs; g.lineWidth = 14; g.lineCap = 'round'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 128 + (y % 2) * 64, cy = y * 128 + 64; g.beginPath(); g.arc(cx, cy + 30, 50, Math.PI * 1.05, Math.PI * 1.85); g.stroke(); g.strokeStyle = (x + y) % 3 ? TGs : TOs; } }, { repeat: true }));
    return brandSet((sc, fl) => { const wall = mesh(new THREE.PlaneGeometry(12, 6), std(0xffffff, 0.85, 0, { map: pick(pat, 10, 5) }), { pos: [0, 3, -2.55], cast: false }); sc.add(wall);
      const side = pick(pat, 1.2, 1.5); const box = mesh(new THREE.BoxGeometry(1.1, 1.4, 0.8), boxMats(cardTex((g, w, h) => { const im = pat.image; g.drawImage(im, 0, 0, w, h); g.drawImage(im, 0, h / 2, w, h); g.fillStyle = TCs; roundRect(g, w * 0.15, h * 0.3, w * 0.7, h * 0.4, 30); g.fill(); drawLogo(g, w / 2, h * 0.47, w * 0.17); wordmark(g, w / 2, h * 0.64, w * 0.1, TGs, 'center'); }, 512, 640), side), { pos: [0.3, 0.7, 0], rot: [0, -0.4, 0] }); sc.add(box); }); } },
  { p: [['動作', '浪身起伏 + 緩慢轉身'], ['週期', '4 秒'], ['原則', '輪廓與比例始終不變']], m() {
    const o = brandSet((sc) => { const L = logo3d(0.34); L.position.set(0, 1.15, 0); sc.add(L);
      const w = L.children[0]; w.material = inject(std(TG, 0.42), { uniforms: { uT: TIME }, vertHead: 'uniform float uT;', key: 'wavy', vertBody: '' });
      w.material.onBeforeCompile = ((f) => (sh) => { f(sh); sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += 0.06 * sin(transformed.x * 3.2 - uT * 2.4) * (transformed.y + 0.5);'); })(w.material.onBeforeCompile);
      return { animated: true, update: (t) => { L.rotation.y = Math.sin(t * TAU / 8) * 0.6; L.position.y = 1.15 + Math.sin(t * TAU / 4) * 0.06; } }; }, { look: [0, 1.1, 0] });
    return o; } },
  { p: [['字形', '粗黑、圓轉角、字距 +2%'], ['應用', '招牌、標題、數字'], ['原則', '同一套字形特徵']], m() {
    return brandSet((sc) => {
      const sign = cardTex((g, w, h) => { g.fillStyle = TGs; g.fillRect(0, 0, w, h); drawLogo(g, 150, h / 2 + 20, 90, TCs, TOs); wordmark(g, 280, h / 2 + 60, 170, TCs); }, 1024, 320);
      sc.add(mesh(new THREE.BoxGeometry(3.2, 1.0, 0.08), [...Array(4)].map(() => std(TG, 0.5)).concat([std(0xffffff, 0.5, 0, { map: sign }), std(TG, 0.5)]), { pos: [0, 2.15, -2.45] }));
      const poster = cardTex((g, w, h) => { g.fillStyle = TCs; g.fillRect(0, 0, w, h); g.fillStyle = TOs; g.fillRect(0, 0, w, h * 0.12); g.font = `900 96px ${FONT.sans}`; g.fillStyle = TGs; g.fillText('海潮咖啡', 50, 300); g.fillText('每天開門', 50, 410); g.font = `900 210px ${FONT.sans}`; g.fillStyle = TOs; put(g, '07:00', 40, 680, 4); wordmark(g, 50, 860, 90); }, 600, 900);
      sc.add(mesh(new THREE.BoxGeometry(1.2, 1.8, 0.03), [...Array(4)].map(() => std(TC, 0.6)).concat([std(0xffffff, 0.6, 0, { map: poster }), std(TC, 0.6)]), { pos: [-1.0, 0.9, -0.6], rot: [-0.12, 0.25, 0] }));
      const num = cardTex((g, w, h) => { g.fillStyle = TGs; g.fillRect(0, 0, w, h); g.font = `900 220px ${FONT.sans}`; g.fillStyle = TCs; g.textAlign = 'center'; g.fillText('No.3', w / 2, 300); }, 1024, 420);
      sc.add(mesh(new THREE.CylinderGeometry(0.34, 0.27, 0.85, 64, 1, true), std(0xffffff, 0.5, 0, { map: num, side: THREE.DoubleSide }), { pos: [0.9, 0.425, 0.35], rot: [0, -1.2, 0] })); }, { look: [0, 1.15, 0], camPos: [0.5, 1.6, 6.0] }); } },
  { p: [['結構', '十字刀模：底 + 四側 + 蓋'], ['動作', '沿折線立起、合攏，再攤平'], ['看哪裡', '平面圖形如何變成盒子']], m() {
    return brandSet((sc) => { const S = 0.9, kraft = std(0xc9a77a, 0.85);
      const print = (side) => cardTex((g, w, h) => { g.fillStyle = side ? TGs : TCs; g.fillRect(0, 0, w, h); if (!side) { drawLogo(g, w / 2, h * 0.45, w * 0.24); wordmark(g, w / 2, h * 0.75, w * 0.16, TGs, 'center'); } else { g.fillStyle = TOs; g.fillRect(0, h * 0.75, w, h * 0.1); } }, 512, 512);
      const panel = (tex) => { const m = mesh(new THREE.BoxGeometry(S, 0.012, S), [kraft, kraft, std(0xffffff, 0.7, 0, { map: tex }), kraft, kraft, kraft]); return m; };
      const root = new THREE.Group(); root.position.set(0, 0.02, 0.2); sc.add(root); const base = panel(print(1)); root.add(base); base.material[3] = kraft;
      const flaps = [0, 1, 2, 3].map((k) => { const pv = new THREE.Group(); pv.rotation.y = k * Math.PI / 2; const h = new THREE.Group(); h.position.set(0, 0, S / 2); pv.add(h); const p = panel(print(k === 0 ? 0 : 1)); p.position.set(0, 0, S / 2); h.add(p); root.add(pv); return h; });
      const lidH = new THREE.Group(); lidH.position.set(0, 0, S / 2); const lid = panel(print(1)); lid.position.set(0, 0, S / 2); lidH.add(lid); flaps[2].children[0].add(lidH);
      sc.add(mesh(new THREE.PlaneGeometry(4, 3).rotateX(-Math.PI / 2), std(0xe3dccf, 0.9), { pos: [0, 0.004, 0.2], cast: false }));
      return { animated: true, still: 2.2, update: (t) => { const u = loopT(t, 6), f = ease.io(seg(u, 0.1, 0.45)) * (1 - ease.io(seg(u, 0.7, 0.95))); flaps.forEach((h) => { h.rotation.x = f * Math.PI / 2; }); lidH.rotation.x = ease.io(seg(f, 0.6, 1)) * Math.PI / 2; } }; }, { camPos: [2.2, 2.6, 4.2], look: [0, 0.35, 0.1] }); } },
  { p: [['共用', '版式、標誌位置、字體'], ['變化', '只換口味色帶'], ['口味', '海鹽 / 抹茶 / 莓果']], m() {
    return brandSet((sc) => { sc.add(mesh(new THREE.BoxGeometry(3.8, 0.08, 1.0), std(0x6b5a48, 0.6), { pos: [0, 0.6, -0.6] }));
      [['#3aa7d9', '海鹽'], ['#6aa84f', '抹茶'], ['#b04a8a', '莓果']].forEach(([c, n], i) => { const f = packFace(c, n), side = plain(TCs); sc.add(mesh(new THREE.BoxGeometry(0.8, 1.0, 0.5), boxMats(f, side), { pos: [-1.1 + i * 1.1, 1.14, -0.6] })); }); }, { camPos: [0.3, 1.45, 4.3], look: [0, 1.05, -0.6] }); } },
  { p: [['角色', '浪花「小潮」'], ['不變', '深綠身體、浪尖瀏海、珊瑚腮紅'], ['變化', '表情 × 姿勢']], m() {
    const mascot = (pose) => { const g = new THREE.Group(), body = std(TG, 0.55), cheek = std(TO, 0.6), white = std(0xffffff, 0.3), black = std(0x111111, 0.3);
      g.add(mesh(memo('mbody', () => new THREE.SphereGeometry(0.5, 64, 48).scale(1, 1.05, 0.9)), body, { pos: [0, 0.52, 0] }));
      const crest = logo3d(0.18).children[0].clone(); crest.material = body; crest.scale.setScalar(0.32); crest.position.set(0.05, 1.02, 0); g.add(crest);
      for (const s of [-1, 1]) { g.add(mesh(memo('mch', () => new THREE.SphereGeometry(0.07, 24, 16).scale(1, 0.6, 0.3)), cheek, { pos: [s * 0.27, 0.45, 0.42] }));
        if (pose === 2) g.add(mesh(memo('mlid', () => new THREE.TorusGeometry(0.06, 0.014, 8, 24, Math.PI)), black, { pos: [s * 0.15, 0.6, 0.45], rot: [0, 0, Math.PI] }));
        else { g.add(mesh(memo('meye', () => new THREE.SphereGeometry(0.075, 24, 16)), white, { pos: [s * 0.15, 0.62, 0.4] })); g.add(mesh(memo('mpup', () => new THREE.SphereGeometry(0.04, 16, 12)), black, { pos: [s * 0.15, 0.63, 0.47] })); }
        const arm = mesh(memo('marm', () => new THREE.CapsuleGeometry(0.07, 0.25, 6, 12)), body); const up = pose === 0 || (pose === 1 && s > 0); arm.position.set(s * 0.5, up ? 0.78 : 0.4, 0.05); arm.rotation.z = s * (up ? -0.5 : 0.35); g.add(arm); }
      g.add(mesh(memo('mmouth', () => new THREE.TorusGeometry(0.06, 0.016, 8, 24, Math.PI)), black, { pos: [0, 0.48, 0.45], rot: [0, 0, pose === 2 ? 0 : Math.PI] }));
      return g; };
    return brandSet((sc) => [0, 1, 2].forEach((k) => { const m = mascot(k); m.position.set(-1.3 + k * 1.3, 0, 0); m.rotation.y = (1 - k) * 0.25; sc.add(m); }), { look: [0, 0.6, 0], camPos: [0.3, 1.4, 5.2] }); } },
  { p: [['親切', '口語、感嘆、邀請'], ['正式', '書面、完整資訊、敬語'], ['不變', '同一則開門通知']], m() {
    const phone = (msgs, title) => cardTex((g, w, h) => { g.fillStyle = '#f6f4f0'; g.fillRect(0, 0, w, h); g.fillStyle = TGs; g.fillRect(0, 0, w, 150); drawLogo(g, 80, 95, 34, TCs, TOs); g.font = `800 40px ${FONT.sans}`; g.fillStyle = TCs; g.fillText('tide 海潮咖啡', 140, 100); g.fillStyle = '#999'; g.font = `500 30px ${FONT.sans}`; g.fillText(title, 40, 220);
      let y = 270; msgs.forEach((m) => { g.font = `500 38px ${FONT.sans}`; const lines = []; let l = ''; for (const ch of m) { if (g.measureText(l + ch).width > w - 190) { lines.push(l); l = ch; } else l += ch; } lines.push(l); const bh = lines.length * 54 + 40; g.fillStyle = '#fff'; roundRect(g, 40, y, w - 120, bh, 28); g.fill(); g.fillStyle = '#222'; lines.forEach((ln, i) => g.fillText(ln, 70, y + 62 + i * 54)); y += bh + 26; }); }, 640, 1280);
    const mk = (tex) => { const g = new THREE.Group(); g.add(mesh(new RoundedBoxGeometry(0.9, 1.8, 0.08, 4, 0.08), std(0x1a1a1a, 0.3, 0.4))); g.add(mesh(new THREE.PlaneGeometry(0.82, 1.64), new THREE.MeshBasicMaterial({ map: tex }), { pos: [0, 0, 0.041] })); return g; };
    return brandSet((sc) => { const a = mk(phone(['早安！我們開門囉 ☀', '今天的海鹽拿鐵剛煮好，路過就進來坐坐吧～'], '親切語氣')); a.position.set(-0.65, 1.0, 0); a.rotation.y = 0.18; const b = mk(phone(['【營業通知】本店自即日起每日 07:00 開始營業。', '敬請蒞臨，謝謝您的支持。'], '正式語氣')); b.position.set(0.65, 1.0, 0); b.rotation.y = -0.18; sc.add(a, b);
      for (const p of [a, b]) sc.add(mesh(new THREE.BoxGeometry(0.5, 0.1, 0.3), std(0x2a2a2a, 0.5), { pos: [p.position.x, 0.05, 0.05] })); }, { look: [0, 1.0, 0], camPos: [0, 1.3, 4.6] }); } },
  { p: [['錘子', '亮橙色粗提繩'], ['對照', '兩只無提繩特徵的一般購物袋'], ['原則', '單一元素即可喚起品牌']], m() {
    const bag = (body, handle, logo) => { const g = new THREE.Group(); const f = logo ? cardTex((c, w, h) => { c.fillStyle = TCs; c.fillRect(0, 0, w, h); drawLogo(c, w / 2, h * 0.5, w * 0.18); wordmark(c, w / 2, h * 0.72, w * 0.12, TGs, 'center'); }, 512, 640) : plain('#' + C(body).getHexString());
      g.add(mesh(new THREE.BoxGeometry(0.9, 1.1, 0.35), boxMats(f, plain('#' + C(body).getHexString())), { pos: [0, 0.55, 0] }));
      for (const z of [-0.12, 0.12]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.22, logo ? 0.035 : 0.012, 12, 48, Math.PI), std(handle, 0.6)); t.position.set(0, 1.1, z); t.castShadow = true; g.add(t); } return g; };
    return brandSet((sc) => { const a = bag(0xb9b4ac, 0x8c877f), b = bag(TC, TO, true), c = bag(0x9fa39e, 0x6f736e); a.position.set(-1.25, 0, -0.4); a.rotation.y = 0.3; b.position.set(0, 0, 0.2); c.position.set(1.25, 0, -0.4); c.rotation.y = -0.3; sc.add(a, b, c); }, { look: [0, 0.75, 0] }); } },
);

REG.brand = DEF.splice(0);
