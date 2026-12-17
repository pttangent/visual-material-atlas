// ---------- 01 攝影布光：同一石膏像、同一機位，只換布光 ----------
function lightSet({ mat, bg = 0x8d8a84 } = {}) {
  const scene = new THREE.Scene();
  const plaster = mat || std(0xebe6dc, 0.86);
  const b = bust(plaster); b.rotation.y = -0.22; scene.add(b);
  const back = cyc(bg, { w: 18, front: 10, wallZ: -3.4, R: 2, H: 10 }); back.position.y = -1.61; scene.add(back);
  const camera = cam(20, [0.62, 0.12, 4.6], [0, -0.22, 0]);
  return { scene, camera, b, plaster, back, target: V3(0, -0.2, 0) };
}
const HEAD = [0, 0.05, 0];
const CAUSTIC = `
float caustic(vec2 p, float t){
  vec2 i = p; float c = 1.0; float inten = 0.005;
  for (int n = 0; n < 5; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 5.0; c = 1.17 - pow(c, 1.4);
  return clamp(pow(abs(c), 8.0), 0.0, 3.0);
}`;
function beamMesh(apex, target, angle, len, color, k = 1) {
  const r = Math.tan(angle) * len;
  const g = new THREE.CylinderGeometry(0.02, r, len, 64, 1, true); g.translate(0, -len / 2, 0);
  const m = new THREE.ShaderMaterial({
    uniforms: { uC: { value: C(color) }, uK: { value: k }, uL: { value: len }, uT: TIME },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying float vY; varying vec3 vP; uniform float uL;
      void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); vV = -mv.xyz; vY = -position.y/uL; vP = position; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; varying float vY; varying vec3 vP; uniform vec3 uC; uniform float uK; uniform float uT;
      void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
        float a = f * smoothstep(0.0, 0.12, vY) * (1.0 - smoothstep(0.35, 1.0, vY));
        a *= 0.75 + 0.25*sin(vP.x*9.0 + vP.z*7.0 + uT*0.7);
        gl_FragColor = vec4(uC * a * uK, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const b = new THREE.Mesh(g, m); b.position.copy(apex);
  b.quaternion.setFromUnitVectors(V3(0, -1, 0), target.clone().sub(apex).normalize());
  return b;
}
function dust(apex, target, angle, len, n = 700) {
  const r = rng(5), pos = [], ph = [];
  const axis = target.clone().sub(apex).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, -1, 0), axis);
  for (let i = 0; i < n; i++) {
    const s = 0.15 + r() * 0.85, rad = Math.sqrt(r()) * Math.tan(angle) * len * s * 1.1, a = r() * TAU;
    const p = V3(Math.cos(a) * rad, -s * len, Math.sin(a) * rad).applyQuaternion(q).add(apex);
    pos.push(p.x, p.y, p.z); ph.push(r() * 100);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('ph', new THREE.Float32BufferAttribute(ph, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uT: TIME, uA: { value: apex }, uD: { value: axis }, uTan: { value: Math.tan(angle) } },
    vertexShader: `attribute float ph; uniform float uT; uniform vec3 uA; uniform vec3 uD; uniform float uTan; varying float vB;
      void main(){ vec3 p = position + vec3(sin(uT*0.23+ph)*0.12, sin(uT*0.17+ph*1.3)*0.1 - mod(uT*0.03+ph, 1.0)*0.05, cos(uT*0.19+ph)*0.12);
        vec3 w = p - uA; float s = dot(w, uD); float d = length(w - uD*s); vB = 1.0 - smoothstep(0.6, 1.0, d/(max(s,0.01)*uTan));
        vec4 mv = modelViewMatrix*vec4(p,1.0); gl_PointSize = (0.8 + fract(ph)*1.4) * 11.0 / -mv.z; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying float vB; void main(){ vec2 c = gl_PointCoord-0.5; float a = smoothstep(0.5,0.0,length(c)); gl_FragColor = vec4(vec3(1.0,0.93,0.8)*a*vB*0.75, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  return new THREE.Points(g, m);
}

DEF.push(
  { p: [['主光', '左前 45°、上方 45° 聚光燈'], ['補光', '環境光 0.25，幾乎不補'], ['看哪裡', '暗側臉頰眼下的倒三角亮區']], m() {
    const s = lightSet(); const key = spot(0xfff0dc, 62, [-3.3, 3.5, 3.0], HEAD, { angle: 0.5, pen: 0.55, radius: 1.5 });
    addAll(s.scene, key, new THREE.HemisphereLight(0xdfe6ee, 0x2a2622, 0.25)); return s; } },
  { p: [['主光', '正前方、高位 60°'], ['反光', '下方弱反光板'], ['看哪裡', '鼻下對稱的蝶形陰影']], m() {
    const s = lightSet(); const key = spot(0xfff3e6, 66, [0, 4.6, 3.6], HEAD, { angle: 0.48, pen: 0.5, radius: 1.5 });
    addAll(s.scene, key, dir(0xffffff, 0.35, [0, -2, 4]), new THREE.HemisphereLight(0xe8eef4, 0x2a2622, 0.32)); return s; } },
  { p: [['主光', '兩盞背後聚光，朝向相機'], ['正面', '無補光'], ['看哪裡', '髮際、耳廓、肩線的亮邊']], m() {
    const s = lightSet(); const a = spot(0xdfeaff, 80, [-2.3, 1.8, -2.6], HEAD, { angle: 0.42, pen: 0.4, radius: 1 });
    const b = spot(0xdfeaff, 80, [2.3, 1.8, -2.6], HEAD, { angle: 0.42, pen: 0.4, radius: 1 });
    addAll(s.scene, a, b, new THREE.HemisphereLight(0xffffff, 0x000000, 0.05)); return s; } },
  { p: [['主光', '單一窄聚光，正側方'], ['補光', '無'], ['背景', '光錐外全黑']], m() {
    const s = lightSet(); const key = spot(0xffe8c8, 52, [-4.6, 1.3, 1.6], HEAD, { angle: 0.2, pen: 0.35, radius: 1 });
    addAll(s.scene, key); return s; } },
  { p: [['光源', '左後上方窄聚光'], ['介質', '霧 + 懸浮微粒'], ['看哪裡', '空氣中顯形的光束']], m() {
    const s = lightSet(); const apex = V3(-3.0, 4.7, -1.4), tg = V3(0.15, -0.2, 0.35);
    const key = spot(0xfff0d6, 70, apex.toArray(), tg.toArray(), { angle: 0.24, pen: 0.35, radius: 2, decay: 1.3 });
    s.scene.fog = new THREE.FogExp2(0x16181c, 0.07);
    addAll(s.scene, key, new THREE.HemisphereLight(0x9fb0c8, 0x101010, 0.1), beamMesh(apex, tg, 0.24, 8, 0xffe9c8, 0.55), dust(apex, tg, 0.24, 7.5, 320));
    s.animated = true; return s; } },
  { p: [['光源', '頂部天光經水面折射'], ['做法', '世界座標焦散函式、即時流動'], ['看哪裡', '頭像與牆上晃動的光網']], m() {
    const s = lightSet(); const mats = [];
    s.scene.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); mats.push(m.material); } });
    for (const mt of mats) inject(mt, { uniforms: { uT: TIME }, fragHead: 'uniform float uT;' + CAUSTIC, key: 'caus',
      fragBody: `{ float k = max(dot(normalize(vWN), normalize(vec3(-0.35,1.0,0.55))), 0.0);
        vec2 q = vec2(vWP.x*1.3 + vWP.z*0.7, vWP.z*1.3 - vWP.y*0.9);
        float c = caustic(q*2.2 - 250.0, uT*0.55 + 23.0);
        outgoingLight += vec3(0.7,0.95,1.0) * c * (0.1 + 1.2*k) * diffuseColor.rgb * 1.2; }` });
    addAll(s.scene, new THREE.HemisphereLight(0x7fb6d6, 0x0a2230, 1.1), dir(0xbfe6ff, 0.8, [-1, 5, 2], { target: HEAD, shadow: true, radius: 6 }));
    s.animated = true; return s; } },
  { p: [['光源', '均勻灰色光罩，無方向光'], ['表面', '同一石膏像覆黑色亮漆（清漆層）'], ['看哪裡', '正對處暗、邊緣掠射處轉亮']], m() {
    const s = lightSet({ mat: phys({ color: 0x141518, roughness: 0.5, clearcoat: 1, clearcoatRoughness: 0.05 }) });
    s.scene.environment = flatEnv(0xd0d0d0, 0x9a9a9a, 0x2e2e2e, 'fres'); s.scene.environmentIntensity = 1.15; return s; } },
  { p: [['主光', '5×5 m 面光，左前方'], ['陰影', '大半徑柔化'], ['看哪裡', '明暗交界寬且漸變']], m() {
    const s = lightSet(); addAll(s.scene, area(0xfff6ec, 3.2, 5, 5, [-3, 2.4, 3.4], HEAD), dir(0xfff6ec, 0.5, [-3, 2.4, 3.4], { target: HEAD, shadow: true, radius: 14 }),
      new THREE.HemisphereLight(0xeef2f6, 0x3a3632, 0.55)); return s; } },
  { p: [['光源', '只照背景牆的兩盞面光'], ['主體', '不受光'], ['看哪裡', '亮背景前的純黑輪廓']], m() {
    const s = lightSet(); addAll(s.scene, area(0xffffff, 9, 9, 3, [0, 0.8, -1.7], [0, 0.8, -3.4]), area(0xffffff, 6, 9, 2.5, [0, 3.2, -1.7], [0, 3.4, -3.4]),
      new THREE.HemisphereLight(0xffffff, 0x000000, 0.03)); return s; } },
  { p: [['光源', '無方向的均勻天光'], ['後處理', 'GTAO 環境光遮蔽'], ['看哪裡', '眼窩、鼻翼、頸下與底座縫']], m() {
    const s = lightSet({ bg: 0xb8b4ac }); addAll(s.scene, new THREE.HemisphereLight(0xffffff, 0xcfcac2, 1.55));
    s.post = (comp, o, w, h) => { const p = new GTAOPass(o.scene, o.camera, w, h); p.updateGtaoMaterial({ radius: 0.7, distanceExponent: 1, thickness: 4, scale: 2.2, samples: 24 }); p.updatePdMaterial({ radius: 6, rings: 2, samples: 16 }); p.blendIntensity = 1; comp.addPass(p); };
    return s; } },
);

REG.light = DEF.splice(0);
