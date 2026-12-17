// ---------- 30 渲染技術：同一座傍晚室內泳池、同一機位、同兩盞燈（窗外日光＋探照燈），只換「光怎麼算」 ----------
// One data list (rd_boxes) drives every card: raster meshes, the CPU lightmap baker, the GLSL path tracer,
// and the analytic window visibility used by volumetrics / dust / caustics.
import { SSRPass as rd_SSRPass } from 'three/addons/postprocessing/SSRPass.js';
import { LightProbeGenerator as rd_LPG } from 'three/addons/lights/LightProbeGenerator.js';

const rd_K = {
  L: V3(0.78, -0.42, 0.34).normalize(),          // sun travel direction (elev ≈ 26°)
  sunC: 0xffc287, sunI: 8.5,
  spP: V3(5.66, 6.06, -0.2), spT: V3(2.9, -0.2, -1.0), spC: 0xdde7ff, spI: 260, spA: 0.30, spPen: 0.5,
  win: { y0: 3.6, y1: 6.4, z0: -10.0, w: 1.4, p: 2.25, n: 7, mw: 0.11, ty: 5.0, tw: 0.1 },  // wall x∈[-6.2,-6.0], frames x∈[-6.14,-6.06]
  wy: -0.12, fy: -1.4, tw: 12.0,                 // water level, pool floor, frozen water time
};
const rd_MK = ['deck', 'cope', 'tile', 'wall', 'frame', 'wood', 'beam', 'col', 'chrome', 'steel', 'bench', 'towel', 'board', 'lamp', 'sky'];
const rd_HEX = { deck: 0x8a847b, cope: 0xbab3a5, tile: 0x8fcfca, wall: 0x8a8378, frame: 0x2a2b2d, wood: 0x6a4a32, beam: 0x3b291c, col: 0x97928a, chrome: 0xeeeeee, steel: 0x45484b, bench: 0x9a6941, towel: 0xffffff, board: 0xf0b030 };
const rd_TAVG = { deck: 0.86, wall: 0.93, col: 0.86, wood: 0.84 }; // mean of the (linear) modulation textures

// ---------- the hall as one data list ----------
function rd_boxes() {
  return memo('rd_boxes', () => {
    const B = [], G = []; let g0 = 0;
    const b = (m, x0, y0, z0, x1, y1, z1) => B.push({ m, a: [x0, y0, z0], b: [x1, y1, z1] });
    const grp = () => { if (B.length > g0) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = g0; i < B.length; i++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], B[i].a[k]); hi[k] = Math.max(hi[k], B[i].b[k]); } G.push({ s: g0, e: B.length, lo, hi }); } g0 = B.length; };
    const W = rd_K.win;
    // floor, coping, tiled basin
    b('deck', -6, -0.3, -10.5, -3.3, 0, 10); b('deck', 3.3, -0.3, -10.5, 6, 0, 10);
    b('deck', -3.3, -0.3, 7.3, 3.3, 0, 10); b('deck', -3.3, -0.3, -10.5, 3.3, 0, -7.3);
    b('cope', -3.3, -0.2, -7.3, -3.0, 0.03, 7.3); b('cope', 3.0, -0.2, -7.3, 3.3, 0.03, 7.3);
    b('cope', -3.0, -0.2, 7.0, 3.0, 0.03, 7.3); b('cope', -3.0, -0.2, -7.3, 3.0, 0.03, -7.0);
    b('tile', -3.3, -1.6, -7.3, -3.0, -0.2, 7.3); b('tile', 3.0, -1.6, -7.3, 3.3, -0.2, 7.3);
    b('tile', -3.0, -1.6, 7.0, 3.0, -0.2, 7.3); b('tile', -3.0, -1.6, -7.3, 3.0, -0.2, -7.0);
    b('tile', -3.0, -1.6, -7.0, 3.0, rd_K.fy, 7.0);
    grp();
    // left wall: clerestory windows, piers, mullions, transom
    b('wall', -6.2, -0.3, -10.5, -6.0, W.y0, 10); b('wall', -6.2, W.y1, -10.5, -6.0, 7.0, 10);
    let z = -10.5;
    for (let i = 0; i < W.n; i++) {
      const zs = W.z0 + i * W.p; b('wall', -6.2, W.y0, z, -6.0, W.y1, zs); z = zs + W.w;
      b('frame', -6.14, W.y0, zs + W.w / 2 - W.mw / 2, -6.06, W.y1, zs + W.w / 2 + W.mw / 2);
    }
    b('wall', -6.2, W.y0, z, -6.0, W.y1, 10);
    b('frame', -6.14, W.ty - W.tw / 2, W.z0, -6.06, W.ty + W.tw / 2, W.z0 + (W.n - 1) * W.p + W.w);
    grp();
    b('wall', 6.0, -0.3, -10.5, 6.3, 7.0, 10); b('wall', -6.3, -0.3, -10.8, 6.3, 7.0, -10.5);
    b('wall', -6.3, -0.3, 10.0, 6.3, 7.0, 10.3); b('wood', -6.3, 7.0, -10.8, 6.3, 7.3, 10.3);
    grp();
    for (let zb = -9.25; zb < 10; zb += 2.5) b('beam', -6.0, 6.62, zb - 0.13, 6.0, 7.0, zb + 0.13);
    grp();
    for (const zc of [-8, -4, 0, 4, 8]) b('col', 4.65, 0, zc - 0.25, 5.15, 7.0, zc + 0.25);
    b('lamp', 5.72, 5.96, -0.34, 5.98, 6.2, -0.06);
    grp();
    // chrome ladder (anchor)
    for (const zl of [-1.32, -0.68]) {
      b('chrome', 2.70, -1.05, zl - 0.03, 2.76, 0.95, zl + 0.03);
      b('chrome', 2.76, 0.89, zl - 0.03, 3.62, 0.95, zl + 0.03);
      b('chrome', 3.56, 0.0, zl - 0.03, 3.62, 0.89, zl + 0.03);
    }
    for (const ys of [-0.42, -0.72, -1.0]) b('chrome', 2.76, ys - 0.02, -1.29, 3.0, ys + 0.02, -0.71);
    grp();
    // near-end cluster: bench, towel, kickboard
    b('steel', -4.75, 0.0, 3.72, -4.45, 0.40, 3.8); b('steel', -4.75, 0.0, 5.4, -4.45, 0.40, 5.48);
    b('bench', -4.9, 0.40, 3.5, -4.3, 0.46, 5.7);
    b('towel', -4.92, 0.46, 4.75, -4.28, 0.49, 5.3); b('towel', -4.30, 0.1, 4.75, -4.26, 0.46, 5.3);
    b('board', -2.25, -0.135, 5.0, -1.8, -0.075, 5.62);
    grp();
    b('sky', -6.8, 1.5, -24, -6.6, 13, 24);
    grp();
    B.groups = G; return B;
  });
}
// sky beyond the clerestory: warm low-sun gradient + glow where the sun sits (same formula in JS and GLSL)
function rd_skyJS(y, z) {
  const h = clamp((y - 3) / 9, 0, 1), s = h * h * (3 - 2 * h);
  const g = Math.exp(-((y - 5.6) ** 2 + (z + 2.9) ** 2) / 6.0);
  return [lerp(2.6, 0.55, s) + 4.0 * g, lerp(1.7, 0.62, s) + 2.8 * g, lerp(0.95, 0.78, s) + 1.4 * g];
}
const rd_LAMP = [9, 9.6, 10.5];

// ---------- GLSL shared by volumetrics, dust, caustics, path tracer ----------
const rd_f = (x) => (+x).toFixed(5);
const rd_v3 = (v) => `vec3(${rd_f(v.x ?? v[0])},${rd_f(v.y ?? v[1])},${rd_f(v.z ?? v[2])})`;
const rd_GL = (() => {
  const W = rd_K.win, sc = C(rd_K.sunC).multiplyScalar(rd_K.sunI), pc = C(rd_K.spC).multiplyScalar(rd_K.spI);
  const sd = rd_K.spT.clone().sub(rd_K.spP).normalize();
  return `
#define RD_PI 3.14159265
const vec3 RD_L = ${rd_v3(rd_K.L)};
const vec3 RD_SUNC = ${rd_v3([sc.r, sc.g, sc.b])};
const vec3 RD_SPP = ${rd_v3(rd_K.spP)};
const vec3 RD_SPD = ${rd_v3(sd)};
const vec3 RD_SPC = ${rd_v3([pc.r, pc.g, pc.b])};
const float RD_SPCO = ${rd_f(Math.cos(rd_K.spA))}, RD_SPCI = ${rd_f(Math.cos(rd_K.spA * (1 - rd_K.spPen)))};
const float RD_WY = ${rd_f(rd_K.wy)}, RD_FY = ${rd_f(rd_K.fy)};
float rd_open(float y, float z) {
  if (y < ${rd_f(W.y0)} || y > ${rd_f(W.y1)}) return 0.0;
  float u = z - (${rd_f(W.z0)}); if (u < 0.0 || u > ${rd_f((W.n - 1) * W.p + W.w)}) return 0.0;
  return step(mod(u, ${rd_f(W.p)}), ${rd_f(W.w)});
}
// analytic sun visibility through the window openings (wall planes x=-6 / -6.2, mullion + transom plane x=-6.1)
float rd_sunVis(vec3 p) {
  if (p.x < -6.0) return 0.0;
  vec3 S = -RD_L; float k = 1.0 / -S.x;
  vec3 a = p + S * ((p.x + 6.0) * k), b = p + S * ((p.x + 6.2) * k), m = p + S * ((p.x + 6.1) * k);
  float v = rd_open(a.y, a.z) * rd_open(b.y, b.z);
  float l = mod(m.z - (${rd_f(W.z0)}), ${rd_f(W.p)}) - ${rd_f(W.w / 2)};
  return v * step(${rd_f(W.mw / 2)}, abs(l)) * step(${rd_f(W.tw / 2)}, abs(m.y - ${rd_f(W.ty)}));
}
vec3 rd_spot(vec3 p) { vec3 d = p - RD_SPP; float r2 = max(dot(d, d), 0.01); d *= inversesqrt(r2); return RD_SPC * smoothstep(RD_SPCO, RD_SPCI, dot(d, RD_SPD)) / r2; }
float rd_hg(float c, float g) { float g2 = g * g; return (1.0 - g2) / (4.0 * RD_PI * pow(max(1.0 + g2 - 2.0 * g * c, 1e-4), 1.5)); }
vec3 rd_sky(vec3 p) {
  float s = smoothstep(0.0, 1.0, clamp((p.y - 3.0) / 9.0, 0.0, 1.0));
  vec2 g = vec2(p.y - 5.6, p.z + 2.9); float e = exp(-dot(g, g) / 6.0);
  return mix(vec3(2.6, 1.7, 0.95), vec3(0.55, 0.62, 0.78), s) + vec3(4.0, 2.8, 1.4) * e;
}
// gentle pool waves: (height, dh/dx, dh/dz)
vec3 rd_wave(vec2 p, float t) {
  vec3 r = vec3(0.0); vec2 d; float k, a;
  d = normalize(vec2(0.8, 0.6));   k = 6.2832 / 1.9;  a = dot(d, p) * k + t * 1.3;       r.x += 0.022 * sin(a);  r.yz += 0.022 * k * cos(a) * d;
  d = normalize(vec2(-0.3, 1.0));  k = 6.2832 / 1.15; a = dot(d, p) * k + t * 1.7 + 1.7; r.x += 0.013 * sin(a);  r.yz += 0.013 * k * cos(a) * d;
  d = normalize(vec2(1.0, -0.45)); k = 6.2832 / 0.83; a = dot(d, p) * k + t * 2.1 + 4.1; r.x += 0.008 * sin(a);  r.yz += 0.008 * k * cos(a) * d;
  d = normalize(vec2(0.45, 0.9));  k = 6.2832 / 0.61; a = dot(d, p) * k + t * 2.5 + 2.3; r.x += 0.005 * sin(a);  r.yz += 0.005 * k * cos(a) * d;
  d = normalize(vec2(-0.85, 0.5)); k = 6.2832 / 0.47; a = dot(d, p) * k + t * 2.9 + 5.2; r.x += 0.0035 * sin(a); r.yz += 0.0035 * k * cos(a) * d;
  return r;
}
`;
})();
const rd_FSV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
function rd_quad(mat) { const s = new THREE.Scene(); s.add(new THREE.Mesh(memo('rd_q2', () => new THREE.PlaneGeometry(2, 2)), mat)); return s; }
const rd_QC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// ---------- textures (modulation maps; colour lives in material.color so the path tracer can match) ----------
function rd_tex() {
  return memo('rd_tex', () => {
    const tile = canvasTex(256, 256, (g) => {
      g.fillStyle = 'rgb(170,170,170)'; g.fillRect(0, 0, 256, 256); const r = rng(5);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = 238 + r() * 17 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); }
    }, { repeat: true });
    const conc = fieldTex(256, 256, null, { srgb: true, rgb: (u, v) => { const n = N1.fbm(u * 12, v * 12, 5), m = N2.fbm(u * 3, v * 3, 3); const c = 200 + 55 * (0.6 * n + 0.4 * m); return [c, c * 0.99, c * 0.97]; } });
    const wet = fieldTex(256, 256, (u, v) => { const m = N2.fbm(u * 4 + 3, v * 4 + 1, 4); return 0.22 + 0.78 * sstep(m, 0.38, 0.6); });
    const plaster = fieldTex(256, 256, null, { srgb: true, rgb: (u, v) => { const n = N1.fbm(u * 6 + 5, v * 6, 5); const c = 222 + 33 * n; return [c, c, c]; } });
    const wood = canvasTex(256, 256, (g) => {
      const r = rng(9);
      for (let i = 0; i < 10; i++) { const v = 200 + r() * 55 | 0; g.fillStyle = `rgb(${v},${v * 0.97 | 0},${v * 0.94 | 0})`; g.fillRect(i * 25.6, 0, 25.6, 256); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(i * 25.6, 0, 1.5, 256); }
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(60,40,25,${0.04 + r() * 0.06})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 20 + r() * 60); }
    }, { repeat: true });
    const towel = canvasTex(64, 64, (g) => { g.fillStyle = '#e8e3d8'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#2c4878'; g.fillRect(0, 10, 64, 14); g.fillRect(0, 40, 64, 14); g.fillStyle = '#c5483a'; g.fillRect(0, 28, 64, 6); }, { repeat: true });
    conc.repeat.set(0.25, 0.25); wet.repeat.set(0.25, 0.25); plaster.repeat.set(0.3, 0.3); wood.repeat.set(0.5, 0.5); towel.repeat.set(1.6, 1.6);
    const T = { tile, conc, wet, plaster, wood, towel }; for (const k in T) SHARED.add(T[k]);
    return T;
  });
}
function rd_alb() {
  return memo('rd_alb', () => {
    const A = {};
    for (const k of rd_MK) { const c = rd_HEX[k] !== undefined ? C(rd_HEX[k]) : C(0); const t = rd_TAVG[k] ?? 1; A[k] = [c.r * t, c.g * t, c.b * t]; }
    A.towel = [0.42, 0.42, 0.45]; A.tile = A.tile.map((x) => x * 0.97);
    return A;
  });
}
function rd_mats() {
  const T = rd_tex(), H = rd_HEX;
  const M = {
    deck: std(H.deck, 0.5, 0, { map: T.conc, roughnessMap: T.wet }),
    cope: std(H.cope, 0.55), tile: std(H.tile, 0.22, 0, { map: T.tile }),
    wall: std(H.wall, 0.9, 0, { map: T.plaster }), frame: std(H.frame, 0.45, 0.5),
    wood: std(H.wood, 0.8, 0, { map: T.wood }), beam: std(H.beam, 0.75), col: std(H.col, 0.85, 0, { map: T.conc }),
    chrome: std(H.chrome, 0.1, 1.0), steel: std(H.steel, 0.4, 0.7), bench: std(H.bench, 0.55),
    towel: std(H.towel, 0.95, 0, { map: T.towel }), board: std(H.board, 0.6),
    lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(...rd_LAMP) }),
  };
  return M;
}
// box faces: axis k, sign s, tangent axes (ua, va)
const rd_TAX = [[2, 1], [0, 2], [0, 1]];
function rd_faces(bx) {
  const F = [];
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) {
    const [ua, va] = rd_TAX[k], c = s > 0 ? bx.b[k] : bx.a[k];
    F.push({ k, s, c, ua, va, u0: bx.a[ua], u1: bx.b[ua], v0: bx.a[va], v1: bx.b[va], fid: k * 2 + (s > 0 ? 1 : 0) });
  }
  return F;
}
function rd_corner(f, u, v) { const p = [0, 0, 0]; p[f.k] = f.c; p[f.ua] = u; p[f.va] = v; return p; }
// push one quad (world-space uv in metres; optional atlas uv1)
function rd_pushFace(A, f, uv1) {
  const base = A.p.length / 3, n = [0, 0, 0]; n[f.k] = f.s;
  const cs = [[f.u0, f.v0], [f.u1, f.v0], [f.u1, f.v1], [f.u0, f.v1]];
  cs.forEach(([u, v], i) => {
    A.p.push(...rd_corner(f, u, v)); A.n.push(...n);
    A.uv.push(f.k === 0 ? (f.s > 0 ? -u : u) : u, v);
    if (uv1) A.uv1.push(...uv1[i]);
  });
  // winding: (e_ua × e_va) has sign +1 on axis k iff (ua,va,k) is cyclic
  const cyc = (f.ua + 1) % 3 === f.va; const flip = (cyc ? 1 : -1) !== f.s;
  if (!flip) A.i.push(base, base + 1, base + 2, base, base + 2, base + 3); else A.i.push(base, base + 2, base + 1, base, base + 3, base + 2);
}
function rd_geoFrom(A) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(A.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(A.n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(A.uv, 2)); if (A.uv1 && A.uv1.length) g.setAttribute('uv1', new THREE.Float32BufferAttribute(A.uv1, 2));
  g.setIndex(A.i); g.computeBoundingSphere(); SHARED.add(g); return g;
}
function rd_geos() {
  return memo('rd_geos', () => {
    const acc = {};
    for (const bx of rd_boxes()) { if (bx.m === 'sky') continue; const A = acc[bx.m] || (acc[bx.m] = { p: [], n: [], uv: [], i: [] }); for (const f of rd_faces(bx)) rd_pushFace(A, f); }
    const G = {}; for (const k in acc) G[k] = rd_geoFrom(acc[k]); return G;
  });
}
function rd_skyGeo() {
  return memo('rd_skyG', () => {
    const g = new THREE.PlaneGeometry(48, 11.5, 64, 20); g.rotateY(Math.PI / 2); g.translate(-6.6, 7.25, 0);
    const p = g.attributes.position, col = [];
    for (let i = 0; i < p.count; i++) col.push(...rd_skyJS(p.getY(i), p.getZ(i)));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); SHARED.add(g); return g;
  });
}
function rd_waterMat(t0 = rd_K.tw) {
  const u = { value: t0 };
  const m = new THREE.MeshStandardMaterial({ color: 0x0f4148, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.5 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWT = u;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 rdWP;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nrdWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 rdWP; uniform float uWT;\n' + rd_GL)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 wv = rd_wave(rdWP.xz, uWT); normal = normalize((viewMatrix * vec4(-wv.y, 1.0, -wv.z, 0.0)).xyz); }')
      .replace('#include <opaque_fragment>', '{ float rdF = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 5.0); diffuseColor.a = mix(diffuseColor.a, 1.0, rdF * 0.85); }\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'rdwater'; m.userData.t = u; m.userData.pt = { kind: 'water' }; return m;
}

// ---------- raster scene (identical in every card) ----------
function rd_scene({ mats } = {}) {
  const scene = new THREE.Scene(); scene.background = C(0x000000);
  const M = mats || rd_mats(), G = rd_geos(), meshes = {};
  for (const k in G) { const m = new THREE.Mesh(G[k], M[k]); m.castShadow = k !== 'lamp'; m.receiveShadow = k !== 'lamp'; scene.add(m); meshes[k] = m; }
  const sky = new THREE.Mesh(rd_skyGeo(), memo('rd_skyM', () => new THREE.MeshBasicMaterial({ vertexColors: true }))); scene.add(sky);
  const water = new THREE.Mesh(memo('rd_waterG', () => new THREE.PlaneGeometry(6, 14, 1, 1).rotateX(-Math.PI / 2).translate(0, rd_K.wy, 0)), rd_waterMat());
  water.receiveShadow = true; water.castShadow = false; scene.add(water);
  // sun through the clerestory
  const sun = new THREE.DirectionalLight(rd_K.sunC, rd_K.sunI);
  const tgt = V3(0, 0, -0.5); sun.position.copy(tgt).addScaledVector(rd_K.L, -30); sun.target.position.copy(tgt);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
  const sc = sun.shadow.camera; sc.left = -12.5; sc.right = 12.5; sc.top = 12.5; sc.bottom = -12.5; sc.near = 14; sc.far = 48;
  scene.add(sun, sun.target);
  // cool searchlight on the right wall, aimed at the ladder
  const sp = new THREE.SpotLight(rd_K.spC, rd_K.spI, 0, rd_K.spA, rd_K.spPen, 2); sp.position.copy(rd_K.spP); sp.target.position.copy(rd_K.spT);
  sp.castShadow = true; sp.shadow.mapSize.set(512, 512); sp.shadow.bias = -0.0004; sp.shadow.normalBias = 0.02; sp.shadow.camera.near = 0.5; sp.shadow.camera.far = 16;
  scene.add(sp, sp.target);
  const camera = cam(55, [3.6, 3.3, 9.6], [-2.0, 1.5, -3.2], 0.1, 60); // same viewpoint as 立體風格: across the pool toward the clerestory
  return { scene, camera, sun, sp, water, meshes, M };
}
const rd_LIGHTS = ['光源', '窗外低角度日光（平行光 8.5，仰角 26°，經高窗）＋右牆探照燈（聚光 260 cd，冷白）'];

// ---------- CPU ray caster over the same box list ----------
function rd_caster() {
  return memo('rd_cast', () => {
    const B = rd_boxes(), n = B.length, lo = new Float32Array(n * 3), hi = new Float32Array(n * 3), mi = new Int8Array(n);
    B.forEach((b, i) => { for (let k = 0; k < 3; k++) { lo[i * 3 + k] = b.a[k]; hi[i * 3 + k] = b.b[k]; } mi[i] = rd_MK.indexOf(b.m); });
    const G = B.groups, SKY = rd_MK.indexOf('sky'), LAMP = rd_MK.indexOf('lamp');
    const r = { t: 0, i: -1, ax: 0 };
    r.cast = (ox, oy, oz, dx, dy, dz, tmax, any) => {
      if (Math.abs(dx) < 1e-9) dx = 1e-9; if (Math.abs(dy) < 1e-9) dy = 1e-9; if (Math.abs(dz) < 1e-9) dz = 1e-9;
      const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let best = tmax, bi = -1, bax = 0;
      for (let q = 0; q < G.length; q++) {
        const g = G[q];
        let a1 = (g.lo[0] - ox) * ix, a2 = (g.hi[0] - ox) * ix, tn = Math.min(a1, a2), tf = Math.max(a1, a2);
        a1 = (g.lo[1] - oy) * iy; a2 = (g.hi[1] - oy) * iy; tn = Math.max(tn, Math.min(a1, a2)); tf = Math.min(tf, Math.max(a1, a2));
        a1 = (g.lo[2] - oz) * iz; a2 = (g.hi[2] - oz) * iz; tn = Math.max(tn, Math.min(a1, a2)); tf = Math.min(tf, Math.max(a1, a2));
        if (tf < Math.max(tn, 1e-4) || tn > best) continue;
        for (let i = g.s; i < g.e; i++) {
          if (any && (mi[i] === SKY || mi[i] === LAMP)) continue;
          const j = i * 3;
          let p1 = (lo[j] - ox) * ix, p2 = (hi[j] - ox) * ix; const nx = p1 < p2 ? p1 : p2, fx = p1 < p2 ? p2 : p1;
          p1 = (lo[j + 1] - oy) * iy; p2 = (hi[j + 1] - oy) * iy; const ny = p1 < p2 ? p1 : p2, fy = p1 < p2 ? p2 : p1;
          p1 = (lo[j + 2] - oz) * iz; p2 = (hi[j + 2] - oz) * iz; const nz = p1 < p2 ? p1 : p2, fz = p1 < p2 ? p2 : p1;
          const tN = nx > ny ? (nx > nz ? nx : nz) : (ny > nz ? ny : nz), tF = fx < fy ? (fx < fz ? fx : fz) : (fy < fz ? fy : fz);
          if (tN < tF && tN > 1e-4 && tN < best) { if (any) return true; best = tN; bi = i; bax = (nx >= ny && nx >= nz) ? 0 : (ny >= nz ? 1 : 2); }
        }
      }
      r.t = best; r.i = bi; r.ax = bax; return bi >= 0;
    };
    r.mi = mi; r.SKY = SKY; r.LAMP = LAMP;
    return r;
  });
}

// ---------- Lightmap bake (CPU, at build time): sun + spot with ray-cast shadows, 2 diffuse bounces + sky through the windows ----------
function rd_bake() {
  return memo('rd_bake', () => {
    const t0 = performance.now();
    const B = rd_boxes(), RC = rd_caster(), ALB = rd_alb();
    const sun = C(rd_K.sunC).multiplyScalar(rd_K.sunI), spc = C(rd_K.spC).multiplyScalar(rd_K.spI);
    const SL = rd_K.L, SD = rd_K.spT.clone().sub(rd_K.spP).normalize(), SP = rd_K.spP;
    const cO = Math.cos(rd_K.spA), cI = Math.cos(rd_K.spA * (1 - rd_K.spPen));
    const inside = (x, y, z, skip) => {
      if (!(x > -6.21 && x < 6 && y > -1.4 && y < 7 && z > -10.5 && z < 10)) return false;
      if (y < -0.3 && !(Math.abs(x) < 3 && Math.abs(z) < 7)) return false;
      for (let i = 0; i < B.length; i++) { if (i === skip || B[i].m === 'sky') continue; const a = B[i].a, b = B[i].b; if (x > a[0] && x < b[0] && y > a[1] && y < b[1] && z > a[2] && z < b[2]) return false; }
      return true;
    };
    const faces = [], fmap = new Map();
    B.forEach((bx, bi) => {
      if (bx.m === 'sky' || bx.m === 'chrome' || bx.m === 'lamp') return;
      for (const f of rd_faces(bx)) {
        let vis = false;
        for (const a of [0.08, 0.5, 0.92]) for (const c of [0.08, 0.5, 0.92]) { const p = rd_corner(f, lerp(f.u0, f.u1, a), lerp(f.v0, f.v1, c)); p[f.k] += f.s * 0.03; if (inside(p[0], p[1], p[2], bi)) vis = true; }
        if (!vis) continue;
        const den = (f.k === 1 || bx.m === 'deck' || bx.m === 'tile' || bx.m === 'cope') ? 0.12 : 0.24;
        f.tw = Math.max(2, Math.ceil((f.u1 - f.u0) / den)); f.th = Math.max(2, Math.ceil((f.v1 - f.v0) / den)); f.bi = bi; f.m = bx.m;
        faces.push(f); fmap.set(bi * 6 + f.fid, f);
      }
    });
    const AW = 512, P = 1; let x = 0, y = 0, rowH = 0;
    [...faces].sort((a, b) => b.th - a.th).forEach((f) => { const w = f.tw + 2 * P, h = f.th + 2 * P; if (x + w > AW) { x = 0; y += rowH; rowH = 0; } f.ax = x + P; f.ay = y + P; x += w; rowH = Math.max(rowH, h); });
    const AH = y + rowH, NT = AW * AH;
    const Ed = new Float32Array(NT * 3), Ein = new Float32Array(NT * 3), Eout = new Float32Array(NT * 3);
    const R0 = rng(17);
    const direct = (px, py, pz, nx, ny, nz, out, o) => {
      let r = 0, g = 0, b = 0;
      const cs = -(nx * SL.x + ny * SL.y + nz * SL.z);
      if (cs > 0) {
        let vis = 0; const ox = px + nx * 2e-3, oy = py + ny * 2e-3, oz = pz + nz * 2e-3;
        for (let s = 0; s < 3; s++) { const jx = (R0() - 0.5) * 0.03, jy = (R0() - 0.5) * 0.03, jz = (R0() - 0.5) * 0.03; if (!RC.cast(ox, oy, oz, -SL.x + jx, -SL.y + jy, -SL.z + jz, 1e9, true)) vis++; }
        vis /= 3; r += sun.r * cs * vis; g += sun.g * cs * vis; b += sun.b * cs * vis;
      }
      let dx = SP.x - px, dy = SP.y - py, dz = SP.z - pz; const d = Math.hypot(dx, dy, dz); dx /= d; dy /= d; dz /= d;
      const cn = nx * dx + ny * dy + nz * dz, cone = sstep(-(dx * SD.x + dy * SD.y + dz * SD.z), cO, cI);
      if (cn > 0 && cone > 0 && !RC.cast(px + nx * 2e-3, py + ny * 2e-3, pz + nz * 2e-3, dx, dy, dz, d - 0.02, true)) { const k = cone * cn / (d * d); r += spc.r * k; g += spc.g * k; b += spc.b * k; }
      out[o] = r; out[o + 1] = g; out[o + 2] = b;
    };
    const tmp = [0, 0, 0];
    // pass 0: direct
    for (const f of faces) {
      const nx = f.k === 0 ? f.s : 0, ny = f.k === 1 ? f.s : 0, nz = f.k === 2 ? f.s : 0;
      for (let j = 0; j < f.th; j++) for (let i = 0; i < f.tw; i++) {
        const p = rd_corner(f, f.u0 + (i + 0.5) / f.tw * (f.u1 - f.u0), f.v0 + (j + 0.5) / f.th * (f.v1 - f.v0));
        direct(p[0], p[1], p[2], nx, ny, nz, Ed, ((f.ay + j) * AW + f.ax + i) * 3);
      }
    }
    // lookup irradiance at a ray hit
    const look = (E, bi, fid, hx, hy, hz, out) => {
      const f = fmap.get(bi * 6 + fid); if (!f) { out[0] = out[1] = out[2] = 0; return; }
      const h = [hx, hy, hz]; const i = clamp(Math.floor((h[f.ua] - f.u0) / (f.u1 - f.u0) * f.tw), 0, f.tw - 1), j = clamp(Math.floor((h[f.va] - f.v0) / (f.v1 - f.v0) * f.th), 0, f.th - 1);
      const o = ((f.ay + j) * AW + f.ax + i) * 3; out[0] = E[o]; out[1] = E[o + 1]; out[2] = E[o + 2];
    };
    const KS = [3, 3];
    const bounce = (Esrc) => {
      Eout.set(Ed);
      for (const f of faces) {
        const nx = f.k === 0 ? f.s : 0, ny = f.k === 1 ? f.s : 0, nz = f.k === 2 ? f.s : 0;
        const T = [0, 0, 0], Bv = [0, 0, 0]; T[f.ua] = 1; Bv[f.va] = 1;
        for (let j = 0; j < f.th; j++) for (let i = 0; i < f.tw; i++) {
          const p = rd_corner(f, f.u0 + (i + 0.5) / f.tw * (f.u1 - f.u0), f.v0 + (j + 0.5) / f.th * (f.v1 - f.v0));
          const ox = p[0] + nx * 2e-3, oy = p[1] + ny * 2e-3, oz = p[2] + nz * 2e-3;
          let r = 0, g = 0, b = 0;
          for (let sy = 0; sy < KS[1]; sy++) for (let sx = 0; sx < KS[0]; sx++) {
            const r1 = (sx + R0()) / KS[0], r2 = (sy + R0()) / KS[1], ph = TAU * r1, sr = Math.sqrt(r2), cz = Math.sqrt(1 - r2);
            const a = Math.cos(ph) * sr, c = Math.sin(ph) * sr;
            const dx = T[0] * a + Bv[0] * c + nx * cz, dy = T[1] * a + Bv[1] * c + ny * cz, dz = T[2] * a + Bv[2] * c + nz * cz;
            if (!RC.cast(ox, oy, oz, dx, dy, dz, 1e9, false)) continue;
            const hx = ox + dx * RC.t, hy = oy + dy * RC.t, hz = oz + dz * RC.t, m = RC.mi[RC.i];
            if (m === RC.SKY) { const s = rd_skyJS(hy, hz); r += Math.PI * s[0]; g += Math.PI * s[1]; b += Math.PI * s[2]; continue; }
            if (m === RC.LAMP) { r += Math.PI * rd_LAMP[0]; g += Math.PI * rd_LAMP[1]; b += Math.PI * rd_LAMP[2]; continue; }
            const ax = RC.ax, sgn = ax === 0 ? -Math.sign(dx) : ax === 1 ? -Math.sign(dy) : -Math.sign(dz);
            look(Esrc, RC.i, ax * 2 + (sgn > 0 ? 1 : 0), hx, hy, hz, tmp);
            const al = ALB[rd_MK[m]] || [0.5, 0.5, 0.5]; r += al[0] * tmp[0]; g += al[1] * tmp[1]; b += al[2] * tmp[2];
          }
          const K = KS[0] * KS[1], o = ((f.ay + j) * AW + f.ax + i) * 3;
          Ein[o] = r / K; Ein[o + 1] = g / K; Ein[o + 2] = b / K;
        }
        // blur indirect inside the face (5×5) and add to direct
        for (let j = 0; j < f.th; j++) for (let i = 0; i < f.tw; i++) {
          let r = 0, g = 0, b = 0, c = 0;
          for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const ii = i + u, jj = j + v; if (ii < 0 || jj < 0 || ii >= f.tw || jj >= f.th) continue; const o = ((f.ay + jj) * AW + f.ax + ii) * 3; r += Ein[o]; g += Ein[o + 1]; b += Ein[o + 2]; c++; }
          const o = ((f.ay + j) * AW + f.ax + i) * 3; Eout[o] += r / c; Eout[o + 1] += g / c; Eout[o + 2] += b / c;
        }
      }
      return Float32Array.from(Eout);
    };
    const E1 = bounce(Ed), E2 = bounce(E1);
    // pad (dilate edges) + half-float atlas
    const data = new Uint16Array(NT * 4), H = THREE.DataUtils.toHalfFloat;
    for (let q = 0; q < NT; q++) data[q * 4 + 3] = H(1);
    for (const f of faces) for (let j = -1; j <= f.th; j++) for (let i = -1; i <= f.tw; i++) {
      const si = clamp(i, 0, f.tw - 1), sj = clamp(j, 0, f.th - 1), so = ((f.ay + sj) * AW + f.ax + si) * 3, d = ((f.ay + j) * AW + f.ax + i) * 4;
      data[d] = H(E2[so]); data[d + 1] = H(E2[so + 1]); data[d + 2] = H(E2[so + 2]);
    }
    const tex = new THREE.DataTexture(data, AW, AH, THREE.RGBAFormat, THREE.HalfFloatType);
    tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.channel = 1; tex.flipY = false; tex.needsUpdate = true; SHARED.add(tex);
    // geometry per material with atlas uv1
    const acc = {};
    for (const f of faces) {
      const A = acc[f.m] || (acc[f.m] = { p: [], n: [], uv: [], uv1: [], i: [] });
      const u0 = f.ax / AW, u1 = (f.ax + f.tw) / AW, v0 = f.ay / AH, v1 = (f.ay + f.th) / AH;
      rd_pushFace(A, f, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    }
    const G = {}; for (const k in acc) G[k] = rd_geoFrom(acc[k]);
    const texels = faces.reduce((s, f) => s + f.tw * f.th, 0);
    return { tex, G, texels, AW, AH, ms: Math.round(performance.now() - t0) };
  });
}

// ---------- one capture of the direct-lit hall at the pool centre → PMREM env + SH light probe ----------
function rd_capture() {
  return memo('rd_cap', () => {
    const base = rd_scene();
    const crt = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType, generateMipmaps: false });
    const cc = new THREE.CubeCamera(0.1, 60, crt); cc.position.set(0, 1.5, 0); base.scene.add(cc);
    cc.update(R, base.scene);
    const env = pmrem().fromCubemap(crt.texture).texture; SHARED.add(env);
    const sh = rd_LPG.fromCubeRenderTarget(R, crt).then((p) => { base.sun.shadow.map?.dispose(); base.sp.shadow.map?.dispose(); return p.sh; })
      .catch((e) => { console.warn('rd probe', e); return null; });
    return { env, sh, crt };
  });
}

// ---------- volumetric single scattering (raymarch against the depth buffer, low-res) ----------
function rd_noise3() {
  return memo('rd_n3', () => {
    const S = 32, d = new Uint8Array(S * S * S), r = rng(41), lat = new Float32Array(8 * 8 * 8).map(() => r());
    const L = (x, y, z) => lat[((z & 7) * 8 + (y & 7)) * 8 + (x & 7)];
    for (let z = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const fx = x / 4, fy = y / 4, fz = z / 4, ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz);
      const u = fx - ix, v = fy - iy, w = fz - iz, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v), sw = w * w * (3 - 2 * w);
      const a = lerp(lerp(L(ix, iy, iz), L(ix + 1, iy, iz), su), lerp(L(ix, iy + 1, iz), L(ix + 1, iy + 1, iz), su), sv);
      const b = lerp(lerp(L(ix, iy, iz + 1), L(ix + 1, iy, iz + 1), su), lerp(L(ix, iy + 1, iz + 1), L(ix + 1, iy + 1, iz + 1), su), sv);
      d[(z * S + y) * S + x] = lerp(a, b, sw) * 255;
    }
    const t = new THREE.Data3DTexture(d, S, S, S); t.format = THREE.RedFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
    t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; SHARED.add(t); return t;
  });
}
function rd_volFX(base, { fog = false, sig = 0.05, steps = 44 } = {}) {
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) });
  const vrt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const U = { tD: { value: rt.depthTexture }, uPI: { value: new THREE.Matrix4() }, uCW: { value: new THREE.Matrix4() }, uT: { value: 0 }, uFr: { value: 0 }, uSig: { value: sig }, tN: { value: rd_noise3() }, uAmb: { value: fog ? new THREE.Vector3(0.075, 0.07, 0.066) : new THREE.Vector3() } };
  const vm = new THREE.ShaderMaterial({
    uniforms: U, vertexShader: rd_FSV, depthTest: false, depthWrite: false, toneMapped: false,
    fragmentShader: `precision highp sampler3D;
uniform sampler2D tD; uniform sampler3D tN; uniform mat4 uPI, uCW; uniform float uT, uFr, uSig; uniform vec3 uAmb; varying vec2 vUv;
${rd_GL}
float dens(vec3 p) {
  ${fog ? `vec3 q = p * 0.085 + vec3(uT * 0.010, -uT * 0.003, uT * 0.016);
  float n = texture(tN, q).r * 0.62 + texture(tN, q * 2.3 + 0.37).r * 0.38;
  n = smoothstep(0.38, 0.72, n);
  return uSig * (0.08 + 2.6 * n) * (0.55 + 0.45 * exp(-max(p.y, 0.0) * 0.25));` : 'return uSig;'}
}
void main() {
  float d = texture2D(tD, vUv).x;
  vec4 v = uPI * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); v.xyz /= v.w;
  vec3 ro = uCW[3].xyz, pe = (uCW * vec4(v.xyz, 1.0)).xyz, rd = pe - ro;
  float tMax = length(rd); rd /= tMax; tMax = min(tMax, 34.0);
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + uFr * 0.6180339);
  float dt = tMax / ${steps}.0, phS = mix(1.0 / (4.0 * RD_PI), rd_hg(dot(RD_L, -rd), 0.6), 0.75);
  vec3 Ls = vec3(0.0); float Tr = 1.0;
  for (int i = 0; i < ${steps}; i++) {
    vec3 p = ro + rd * ((float(i) + j) * dt);
    float s = dens(p);
    vec3 Li = RD_SUNC * rd_sunVis(p) * phS + rd_spot(p) * rd_hg(dot(normalize(p - RD_SPP), -rd), 0.45) + uAmb;
    Ls += Tr * s * Li * dt; Tr *= exp(-s * dt);
  }
  gl_FragColor = vec4(Ls, Tr);
}`,
  });
  const cm = new THREE.ShaderMaterial({
    uniforms: { tC: { value: rt.texture }, tV: { value: vrt.texture }, uOn: { value: 1 } }, vertexShader: rd_FSV, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D tC, tV; uniform float uOn; varying vec2 vUv;
void main() { vec4 c = texture2D(tC, vUv); vec4 v = texture2D(tV, vUv); gl_FragColor = vec4(uOn > 0.5 ? c.rgb * v.a + v.rgb : c.rgb, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const vs = rd_quad(vm), cs = rd_quad(cm); let fr = 0;
  const fx = {
    on: true,
    render(w, h, t) {
      if (rt.width !== w || rt.height !== h) { rt.setSize(w, h); const s = Math.min(1, 440 / w); vrt.setSize(Math.max(8, Math.round(w * s)), Math.max(8, Math.round(h * s))); }
      const camera = base.camera; camera.updateMatrixWorld();
      R.setRenderTarget(rt); R.render(base.scene, camera);
      cm.uniforms.uOn.value = fx.on ? 1 : 0;
      if (fx.on) { U.uPI.value.copy(camera.projectionMatrixInverse); U.uCW.value.copy(camera.matrixWorld); U.uT.value = t; U.uFr.value = fog ? (fr++ % 64) : 0; R.setRenderTarget(vrt); R.render(vs, rd_QC); }
      R.setRenderTarget(null); R.render(cs, rd_QC);
    },
    dispose() { rt.dispose(); vrt.dispose(); vm.dispose(); cm.dispose(); },
  };
  return fx;
}

// ---------- dust motes: drift + lit only where the window/spot visibility test passes ----------
function rd_dust(n = 6000) {
  const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), S = new Float32Array(n * 4), r = rng(77);
  for (let i = 0; i < n; i++) { P[i * 3] = -5.9 + r() * 11.8; P[i * 3 + 1] = 0.1 + r() * 6.7; P[i * 3 + 2] = -10.3 + r() * 20; for (let k = 0; k < 4; k++) S[i * 4 + k] = r(); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('seed', new THREE.BufferAttribute(S, 4));
  g.boundingSphere = new THREE.Sphere(V3(0, 3, 0), 30);
  const U = { uT: { value: 0 }, uPx: { value: 300 } };
  const m = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 seed; uniform float uT, uPx; varying vec3 vC;
${rd_GL}
void main() {
  vec3 p = position; float t = uT;
  p += vec3(sin(t * 0.11 + seed.x * 6.28) * 0.35 + t * 0.035, sin(t * 0.07 + seed.y * 6.28) * 0.25 - t * 0.01, cos(t * 0.09 + seed.z * 6.28) * 0.35 - t * 0.02);
  p += 0.14 * vec3(sin(p.y * 1.3 + t * 0.21), sin(p.z * 1.1 + t * 0.17), sin(p.x * 1.2 + t * 0.19));
  p = vec3(-5.9, 0.1, -10.3) + mod(p - vec3(-5.9, 0.1, -10.3), vec3(11.8, 6.7, 20.0));
  vec3 vd = normalize(p - cameraPosition);
  float tw = 0.45 + 0.55 * pow(0.5 + 0.5 * sin(t * (1.5 + seed.w * 2.0) + seed.w * 40.0), 3.0);
  vC = (RD_SUNC * rd_sunVis(p) * (0.02 + rd_hg(dot(RD_L, -vd), 0.7)) + rd_spot(p) * (0.02 + rd_hg(dot(normalize(p - RD_SPP), -vd), 0.55))) * tw * 2.2;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float lum = dot(vC, vec3(0.3, 0.6, 0.1));
  gl_PointSize = lum > 0.002 ? clamp(uPx * (0.010 + 0.010 * seed.w) / -mv.z, 1.0, 6.0) : 0.0;
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `varying vec3 vC;
void main() { float a = smoothstep(0.5, 0.05, length(gl_PointCoord - 0.5)); gl_FragColor = vec4(vC * a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 5; pts.userData.U = U;
  return pts;
}

// ---------- caustics: refract a dense grid through the animated surface, splat by area change ----------
const rd_CX = [-3.0, 4.4], rd_CZ = [-7.0, 7.0]; // light-texture space: pool floor x∈[-3,3] + right wall unfolded (x = 3 + height)
function rd_caustics() {
  const rt = new THREE.WebGLRenderTarget(256, 512, { type: THREE.HalfFloatType, depthBuffer: false });
  const grid = new THREE.PlaneGeometry(6, 14, 170, 400).rotateX(-Math.PI / 2);
  const mk = (spot) => new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 } }, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, side: THREE.DoubleSide, transparent: true,
    vertexShader: `uniform float uT; varying vec2 vO; varying vec2 vN; varying vec3 vI;
${rd_GL}
void main() {
  vec3 P = vec3(position.x, RD_WY, position.z);
  vec3 w = rd_wave(P.xz, uT); vec3 n = normalize(vec3(-w.y, 1.0, -w.z));
  vec3 Ld = ${spot ? 'normalize(P - RD_SPP)' : 'RD_L'};
  vec3 Rf = refract(Ld, n, 1.0 / 1.333);
  float tf = (RD_FY - P.y) / Rf.y; vec3 hit = P + Rf * tf; float X = hit.x;
  if (hit.x > 3.0 && Rf.x > 0.0) { float tw = (3.0 - P.x) / Rf.x; hit = P + Rf * tw; tf = tw; X = 3.0 + (hit.y - RD_FY); }
  else if (hit.x < -3.0) { X = -3.0; }
  float c = max(dot(-Ld, n), 0.0), F = 0.02 + 0.98 * pow(1.0 - c, 5.0);
  vec3 Ein = ${spot ? 'rd_spot(P) * abs(Ld.y)' : 'RD_SUNC * rd_sunVis(P) * abs(Ld.y)'};
  vI = Ein * (1.0 - F) * exp(-vec3(0.16, 0.05, 0.045) * tf);
  vO = P.xz; vN = vec2(X, hit.z);
  gl_Position = vec4((X - ${rd_f(rd_CX[0])}) / ${rd_f(rd_CX[1] - rd_CX[0])} * 2.0 - 1.0, (hit.z - ${rd_f(rd_CZ[0])}) / ${rd_f(rd_CZ[1] - rd_CZ[0])} * 2.0 - 1.0, 0.0, 1.0);
}`,
    fragmentShader: `varying vec2 vO; varying vec2 vN; varying vec3 vI;
void main() { float a0 = length(dFdx(vO)) * length(dFdy(vO)), a1 = length(dFdx(vN)) * length(dFdy(vN)); gl_FragColor = vec4(vI * min(a0 / max(a1, 1e-9), 40.0), 1.0); }`,
  });
  const ms = mk(false), mp = mk(true);
  const sc = new THREE.Scene(); for (const m of [ms, mp]) { const g = new THREE.Mesh(grid, m); g.frustumCulled = false; sc.add(g); }
  let last = -1;
  return {
    tex: rt.texture,
    update(t) {
      if (t === last) return; last = t; ms.uniforms.uT.value = mp.uniforms.uT.value = t;
      const cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha();
      R.setRenderTarget(rt); R.setClearColor(0x000000, 1); R.clear(); R.render(sc, rd_QC); R.setRenderTarget(null); R.setClearColor(cc, ca);
    },
    dispose() { rt.dispose(); grid.dispose(); ms.dispose(); mp.dispose(); },
  };
}
function rd_causticMat(src, tex, on) {
  const m = src.clone();
  m.onBeforeCompile = (sh) => {
    sh.uniforms.tCau = { value: tex }; sh.uniforms.uCOn = on;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 rdWP; varying vec3 rdWN;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nrdWP = (modelMatrix * vec4(transformed, 1.0)).xyz; rdWN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 rdWP; varying vec3 rdWN; uniform sampler2D tCau; uniform float uCOn;')
      .replace('#include <opaque_fragment>', `if (uCOn > 0.5 && rdWP.y < ${rd_f(rd_K.wy - 0.01)} && abs(rdWP.x) < 3.01 && abs(rdWP.z) < 7.01) {
  vec2 cu = vec2(-99.0); if (rdWN.y > 0.5) cu = rdWP.xz; else if (rdWN.x < -0.5) cu = vec2(3.0 + (rdWP.y - ${rd_f(rd_K.fy)}), rdWP.z);
  if (cu.x > -50.0) { vec3 E = texture2D(tCau, (cu - vec2(${rd_f(rd_CX[0])}, ${rd_f(rd_CZ[0])})) / vec2(${rd_f(rd_CX[1] - rd_CX[0])}, ${rd_f(rd_CZ[1] - rd_CZ[0])})).rgb; outgoingLight += diffuseColor.rgb * RECIPROCAL_PI * E; }
}
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'rdcau'; return m;
}

// ---------- GLSL progressive path tracer of the same box list ----------
function rd_pathTracer(base, { cap = 192 } = {}) {
  const B = rd_boxes(), NB = B.length, G = B.groups, NG = G.length, ALB = rd_alb();
  const uBA = B.map((b) => new THREE.Vector4(...b.a, rd_MK.indexOf(b.m))), uBB = B.map((b) => new THREE.Vector4(...b.b, 0));
  const uGA = G.map((g) => new THREE.Vector4(...g.lo, g.s)), uGB = G.map((g) => new THREE.Vector4(...g.hi, g.e));
  const uAlb = rd_MK.map((k) => new THREE.Vector3(...(ALB[k] || [0, 0, 0])));
  const id = (k) => rd_MK.indexOf(k);
  const lin = R.extensions.has('OES_texture_float_linear') ? THREE.LinearFilter : THREE.NearestFilter;
  const mkRT = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.FloatType, depthBuffer: false, minFilter: lin, magFilter: lin });
  let A = mkRT(), Bt = mkRT();
  const U = { uBA: { value: uBA }, uBB: { value: uBB }, uGA: { value: uGA }, uGB: { value: uGB }, uAlb: { value: uAlb }, uPI: { value: new THREE.Matrix4() }, uCW: { value: new THREE.Matrix4() }, uFr: { value: 0 }, uN: { value: 0 }, tPrev: { value: null }, uRes: { value: new THREE.Vector2() } };
  const pm = new THREE.ShaderMaterial({
    uniforms: U, vertexShader: rd_FSV, depthTest: false, depthWrite: false, toneMapped: false,
    fragmentShader: `precision highp float; precision highp int;
#define NB ${NB}
#define NG ${NG}
uniform vec4 uBA[NB]; uniform vec4 uBB[NB]; uniform vec4 uGA[NG]; uniform vec4 uGB[NG]; uniform vec3 uAlb[${rd_MK.length}];
uniform mat4 uPI, uCW; uniform float uFr, uN; uniform sampler2D tPrev; uniform vec2 uRes; varying vec2 vUv;
${rd_GL}
uint rs;
float rnd() { rs = rs * 747796405u + 2891336453u; uint w = ((rs >> ((rs >> 28u) + 4u)) ^ rs) * 277803737u; w = (w >> 22u) ^ w; return float(w) / 4294967295.0; }
float bT; int bI; vec3 bN;
void traceAll(vec3 ro, vec3 rd) {
  vec3 ird = 1.0 / rd;
  for (int g = 0; g < NG; g++) {
    vec3 t1 = (uGA[g].xyz - ro) * ird, t2 = (uGB[g].xyz - ro) * ird, tn = min(t1, t2), tf = max(t1, t2);
    float a = max(max(tn.x, tn.y), tn.z), b = min(min(tf.x, tf.y), tf.z);
    if (b < max(a, 1e-4) || a > bT) continue;
    int i1 = int(uGB[g].w);
    for (int i = int(uGA[g].w); i < i1; i++) {
      vec3 s1 = (uBA[i].xyz - ro) * ird, s2 = (uBB[i].xyz - ro) * ird, sn = min(s1, s2), sf = max(s1, s2);
      float tN = max(max(sn.x, sn.y), sn.z), tF = min(min(sf.x, sf.y), sf.z);
      if (tN < tF && tN > 1e-4 && tN < bT) { bT = tN; bI = i; bN = -sign(rd) * step(sn.yzx, sn.xyz) * step(sn.zxy, sn.xyz); }
    }
  }
  float tw = (RD_WY - ro.y) / rd.y;
  if (tw > 1e-4 && tw < bT) { vec3 q = ro + rd * tw; if (abs(q.x) < 3.0 && abs(q.z) < 7.0) { bT = tw; bI = -1; } }
}
bool occl(vec3 ro, vec3 rd, float tm) {
  vec3 ird = 1.0 / rd;
  for (int g = 0; g < NG; g++) {
    vec3 t1 = (uGA[g].xyz - ro) * ird, t2 = (uGB[g].xyz - ro) * ird, tn = min(t1, t2), tf = max(t1, t2);
    float a = max(max(tn.x, tn.y), tn.z), b = min(min(tf.x, tf.y), tf.z);
    if (b < max(a, 1e-4) || a > tm) continue;
    int i1 = int(uGB[g].w);
    for (int i = int(uGA[g].w); i < i1; i++) {
      float m = uBA[i].w; if (m > ${id('lamp') - 0.5}) continue;
      vec3 s1 = (uBA[i].xyz - ro) * ird, s2 = (uBB[i].xyz - ro) * ird, sn = min(s1, s2), sf = max(s1, s2);
      float tN = max(max(sn.x, sn.y), sn.z), tF = min(min(sf.x, sf.y), sf.z);
      if (tN < tF && tN > 1e-4 && tN < tm) return true;
    }
  }
  return false;
}
float grout(vec3 p, vec3 n) { vec2 uv = abs(n.x) > 0.5 ? p.zy : (abs(n.y) > 0.5 ? p.xz : p.xy); vec2 f = abs(fract(uv * 8.0) - 0.5); return max(f.x, f.y) > 0.469 ? 0.4 : 1.0; }
void main() {
  rs = uint(gl_FragCoord.x) * 1973u + uint(gl_FragCoord.y) * 9277u + uint(uFr) * 26699u + 1u;
  vec2 ndc = (gl_FragCoord.xy - 0.5 + vec2(rnd(), rnd())) / uRes * 2.0 - 1.0;
  vec4 v = uPI * vec4(ndc, 1.0, 1.0); v.xyz /= v.w;
  vec3 ro = uCW[3].xyz, rd = normalize(mat3(uCW) * v.xyz), thr = vec3(1.0), col = vec3(0.0);
  for (int b = 0; b < 5; b++) {
    bT = 1e9; bI = -2; traceAll(ro, rd);
    if (bI == -2) break;
    vec3 p = ro + rd * bT;
    if (bI == -1) {
      vec3 w = rd_wave(p.xz, ${rd_f(rd_K.tw)}); vec3 n = normalize(vec3(-w.y, 1.0, -w.z));
      bool above = rd.y < 0.0; if (!above) n = -n;
      float c = clamp(-dot(rd, n), 0.0, 1.0), F = 0.02 + 0.98 * pow(1.0 - c, 5.0);
      vec3 rf = refract(rd, n, above ? 1.0 / 1.333 : 1.333);
      if (dot(rf, rf) < 1e-6 || rnd() < F) { rd = reflect(rd, n); ro = p + n * 1e-3; }
      else { rd = rf; ro = p - n * 1e-3; if (above) thr *= vec3(0.78, 0.92, 0.91); }
      continue;
    }
    int m = int(uBA[bI].w); vec3 n = bN;
    if (m == ${id('sky')}) { col += thr * rd_sky(p); break; }
    if (m == ${id('lamp')}) { col += thr * ${rd_v3(rd_LAMP)}; break; }
    if (m == ${id('chrome')}) { rd = normalize(reflect(rd, n) + 0.05 * (vec3(rnd(), rnd(), rnd()) - 0.5)); ro = p + n * 1e-3; thr *= uAlb[m]; continue; }
    vec3 alb = uAlb[m]; if (m == ${id('tile')}) alb *= grout(p, n);
    vec3 po = p + n * 1e-3; float tr = po.y < RD_WY ? 0.9 : 1.0;
    float cs = dot(n, -RD_L);
    if (cs > 0.0) { vec3 sd = normalize(-RD_L + 0.012 * (vec3(rnd(), rnd(), rnd()) - 0.5)); if (!occl(po, sd, 1e9)) col += thr * alb * (1.0 / RD_PI) * RD_SUNC * cs * tr; }
    vec3 dl = RD_SPP - po; float dd = length(dl); dl /= dd; float cn = dot(n, dl);
    if (cn > 0.0) { vec3 Ls = rd_spot(po); if (Ls.x + Ls.y + Ls.z > 0.0 && !occl(po, dl, dd - 0.02)) col += thr * alb * (1.0 / RD_PI) * Ls * cn * tr; }
    thr *= alb;
    float r1 = rnd(), r2 = rnd(), ph = 6.2831853 * r1, sr = sqrt(r2);
    vec3 t = normalize(abs(n.y) < 0.9 ? cross(n, vec3(0.0, 1.0, 0.0)) : cross(n, vec3(1.0, 0.0, 0.0))), bb = cross(n, t);
    rd = normalize(t * cos(ph) * sr + bb * sin(ph) * sr + n * sqrt(1.0 - r2)); ro = po;
  }
  col = min(col, vec3(10.0));
  vec3 prev = texture2D(tPrev, vUv).rgb;
  gl_FragColor = vec4(mix(prev, col, 1.0 / (uN + 1.0)), 1.0);
}`,
  });
  const dm = new THREE.ShaderMaterial({
    uniforms: { tA: { value: null } }, vertexShader: rd_FSV, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D tA; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(tA, vUv).rgb, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const ps = rd_quad(pm), ds = rd_quad(dm);
  const st = { n: 0, key: '', lastT: 0, mw: new THREE.Matrix4(), mp: new THREE.Matrix4(), fr: 0 };
  return {
    st,
    render(w, h, t, o) {
      const s = Math.min(0.5, Math.sqrt(52000 / (w * h))), iw = Math.max(16, Math.round(w * s)), ih = Math.max(12, Math.round(h * s));
      const camera = base.camera; camera.updateMatrixWorld();
      const key = iw + 'x' + ih;
      if (key !== st.key) { st.key = key; A.setSize(iw, ih); Bt.setSize(iw, ih); st.n = 0; }
      if (!st.mw.equals(camera.matrixWorld) || !st.mp.equals(camera.projectionMatrix)) { st.mw.copy(camera.matrixWorld); st.mp.copy(camera.projectionMatrix); st.n = 0; }
      if (t < st.lastT - 0.5) st.n = 0; st.lastT = t;
      if (st.n === 0) { R.setRenderTarget(A); R.setClearColor(0x000000, 1); R.clear(); o.animated = true; }
      if (st.n < cap) {
        U.uPI.value.copy(camera.projectionMatrixInverse); U.uCW.value.copy(camera.matrixWorld); U.uRes.value.set(iw, ih);
        for (let k = 0; k < 8 && st.n < cap; k++) { U.uFr.value = ++st.fr; U.uN.value = st.n; U.tPrev.value = A.texture; R.setRenderTarget(Bt); R.render(ps, rd_QC); [A, Bt] = [Bt, A]; st.n++; }
      } else o.animated = false;
      R.setRenderTarget(null); dm.uniforms.tA.value = A.texture; R.render(ds, rd_QC);
    },
    dispose() { A.dispose(); Bt.dispose(); pm.dispose(); dm.dispose(); },
  };
}

// ---------- registry ----------
const rd_static = (o) => { o.water.material.userData.t.value = rd_K.tw; return o; };
const rd_anim = (o) => (t) => { o.water.material.userData.t.value = rd_K.tw + t; };
REG['render'] = [
  // 0 直接光照
  {
    p: [rd_LIGHTS, ['算法', '每個像素只算兩盞燈直接照到的光 × 陰影貼圖可見度'], ['間接光', '無：無環境貼圖、無環境常數光、無 AO'], ['結果', '窗光光柱與探照燈光圈之外近乎全黑']],
    m() { const o = rd_scene(); rd_static(o); return { scene: o.scene, camera: o.camera }; },
  },
  // 1 IBL
  {
    p: [rd_LIGHTS, ['環境貼圖', '池中央 CubeCamera 擷取同一座泳池（128² HDR）→ PMREM 預過濾'], ['環境強度', 'environmentIntensity 1.2'], ['效果', '暗處得到窗光天光補光；水面、不鏽鋼扶梯映出環境']],
    m() {
      const o = rd_scene(), cap = rd_capture(); rd_static(o); o.scene.environment = cap.env; o.scene.environmentIntensity = 1.2;
      return { scene: o.scene, camera: o.camera, ab(on) { o.scene.environment = on ? cap.env : null; } };
    },
  },
  // 2 Lightmap
  {
    p: [rd_LIGHTS, ['烘焙', 'CPU 光線投射（同一份幾何清單）：日光 3 條抖動陰影射線＋探照燈＋2 次漫反射彈跳＋高窗天光'], ['執行時', '地坪、池壁、牆、天花、柱、長椅改用 MeshBasic＋lightMap，不再計算即時燈光'], ['仍即時', '水面與不鏽鋼扶梯（動態物件）']],
    m() {
      const o = rd_scene(), bk = rd_bake(); rd_static(o);
      const bm = new THREE.Group();
      for (const k in bk.G) { const src = o.M[k]; const mat = new THREE.MeshBasicMaterial({ color: src.color, map: src.map || null, lightMap: bk.tex, lightMapIntensity: 1 }); const m = new THREE.Mesh(bk.G[k], mat); m.castShadow = true; bm.add(m); }
      o.scene.add(bm);
      const rt = Object.entries(o.meshes).filter(([k]) => bk.G[k]).map(([, m]) => m);
      const ab = (on) => { bm.visible = on; for (const m of rt) m.visible = !on; };
      ab(true);
      return { scene: o.scene, camera: o.camera, ab, tech: [`Lightmap 烘焙（CPU 光線投射，${bk.texels.toLocaleString()} texels，${bk.AW}×${bk.AH} 半浮點圖集，建置 ${bk.ms} ms）`] };
    },
  },
  // 3 Light Probe
  {
    p: [rd_LIGHTS, ['探針', '池中央 (0, 1.5, 0) CubeCamera 擷取 → LightProbeGenerator 壓成 9 個球諧係數（L2 SH）'], ['強度', 'LightProbe ×2.2（單一探針，全場同一組間接光）'], ['效果', '暗面得到帶方向與顏色的間接光：朝窗一側偏暖、背窗一側偏冷暗']],
    m() {
      const o = rd_scene(), cap = rd_capture(); rd_static(o);
      const probe = new THREE.LightProbe(undefined, 2.2); o.scene.add(probe);
      let ready = false, after = 0; const I = { scene: o.scene, camera: o.camera, animated: true };
      cap.sh.then((sh) => { if (sh) probe.sh.copy(sh); ready = true; });
      I.update = () => { if (ready && ++after > 3) I.animated = false; };
      I.ab = (on) => { probe.intensity = on ? 2.2 : 0; };
      return I;
    },
  },
  // 4 GTAO
  {
    p: [rd_LIGHTS, ['基底', '直接光＋IBL（同第 2 張的環境貼圖，強度 1.2）'], ['GTAO', 'GTAOPass：半徑 1.4 m、強度 1.6、16 樣本、降噪 16 樣本；以深度＋法線估算遮蔽'], ['看哪裡', '柱腳、池邊轉角、長椅下、扶梯與天花樑之間的接觸暗影']],
    m() {
      const o = rd_scene(), cap = rd_capture(); rd_static(o); o.scene.environment = cap.env; o.scene.environmentIntensity = 1.2;
      let pass = null, on = true;
      return {
        scene: o.scene, camera: o.camera,
        post(comp, _o, w, h) { pass = new GTAOPass(o.scene, o.camera, w, h, undefined, { radius: 1.4, distanceExponent: 1.0, thickness: 1.5, scale: 1.6, samples: 16, distanceFallOff: 1, screenSpaceRadius: false }, { lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 }); pass.blendIntensity = 1; pass.enabled = on; comp.addPass(pass); },
        ab(v) { on = v; if (pass) pass.enabled = v; },
      };
    },
  },
  // 5 Shadow Map
  {
    split: true, splitLabels: ['關', '開'],
    p: [rd_LIGHTS, ['陰影貼圖', '日光：正交陰影相機 25×25 m、1024²；探照燈：透視陰影相機 512²'], ['偏移', 'bias −0.0005、normalBias 0.03（防陰影粉刺）'], ['過濾', 'PCF'], ['對照', '左＝關閉陰影：日光直接穿牆灑滿全場；右＝開：只從窗洞切出光柱']],
    m() {
      const o = rd_scene(); rd_static(o);
      return { scene: o.scene, camera: o.camera, ab(on) { o.sun.castShadow = on; o.sp.castShadow = on; } };
    },
  },
  // 6 Path Tracing
  {
    replay: true,
    p: [rd_LIGHTS, ['算法', 'GLSL 漸進式路徑追蹤：同一份 65 個方塊＋水面平面；每像素每幀 1 條路徑、最多 5 次交點'], ['取樣', '日光／探照燈做直接光取樣＋陰影射線；漫反射餘弦取樣；水面 Fresnel 反射／折射；高窗天空為自發光'], ['累積', '浮點 ping-pong 緩衝逐幀平均，192 樣本後停止（卡片內部解析度 ½）'], ['重播', '重新從 1 樣本開始收斂'], ['離線真值', '離線光追 1024 spp 成品圖：點上方按鈕切換對照']],
    m() {
      const o = rd_scene(); rd_static(o); const pt = rd_pathTracer(o);
      const I = { scene: o.scene, camera: o.camera, animated: true, render: (w, h, t, oo) => pt.render(w, h, t, oo), dispose: () => pt.dispose(), tech: ['GLSL 漸進式路徑追蹤（全域光照、2+ 次彈跳、192 spp 上限；燈光物件僅供參數，實際由著色器計算）'] };
      I.onReplay = () => { pt.st.n = 0; I.animated = true; };
      return I;
    },
  },
  // 7 體積光
  {
    p: [rd_LIGHTS, ['介質', '均勻薄霧 σ = 0.03 /m（單次散射）'], ['算法', '依深度緩衝逐像素光線步進 44 步；每步以窗洞解析式可見度（牆厚＋窗櫺＋橫楣）判斷是否在日光中，探照燈以錐角判斷'], ['相位函數', 'Henyey–Greenstein g = 0.6（前向散射）']],
    m() {
      const o = rd_scene(); rd_static(o); const fx = rd_volFX(o, { sig: 0.03 });
      return { scene: o.scene, camera: o.camera, render: (w, h, t) => fx.render(w, h, t), ab(on) { fx.on = on; }, dispose: () => fx.dispose(), tech: ['體積光：深度緩衝光線步進單次散射（解析窗洞可見度）'] };
    },
  },
  // 8 體積霧
  {
    split: true, splitLabels: ['關', '開'],
    p: [rd_LIGHTS, ['介質', '不均勻霧：3D 噪聲體積貼圖 2 層 FBM、隨時間緩慢漂移；σ 平均約 0.06 /m'], ['算法', '同體積光的光線步進：每步累積散射並乘上透射率 e^(−σd)，遠處被霧吞沒'], ['補光', '霧的環境散射以微弱常數近似'], ['對照', '左＝無霧；右＝體積霧']],
    m() {
      const o = rd_scene(); const fx = rd_volFX(o, { fog: true, sig: 0.055, steps: 40 }); const up = rd_anim(o);
      return { scene: o.scene, camera: o.camera, animated: true, update: (t) => up(t), render: (w, h, t) => fx.render(w, h, t), ab(on) { fx.on = on; }, dispose: () => fx.dispose(), tech: ['體積霧：3D 噪聲密度＋光線步進（散射＋消光）'] };
    },
  },
  // 9 塵埃微粒
  {
    split: true, splitLabels: ['關', '開'],
    p: [rd_LIGHTS, ['微粒', '6000 顆 Points，噪聲漂移；尺寸放大以便在卡片上可見'], ['亮度', '＝窗洞可見度（同體積光的解析測試）× 前向散射相位 HG g=0.7；探照燈錐內同理'], ['結果', '只有落在光柱與燈錐內的微粒閃亮，光柱外看不見'], ['對照', '左＝無微粒；右＝有']],
    m() {
      const o = rd_scene(); const d = rd_dust(); o.scene.add(d); const up = rd_anim(o); const v = new THREE.Vector2();
      return {
        scene: o.scene, camera: o.camera, animated: true,
        update(t) { up(t); d.userData.U.uT.value = t; R.getDrawingBufferSize(v); d.userData.U.uPx.value = v.y * o.camera.projectionMatrix.elements[5] * 0.5; },
        ab(on) { d.visible = on; }, tech: ['粒子：GPU 頂點著色器漂移＋光柱可見度著色'],
      };
    },
  },
  // 10 焦散
  {
    p: [rd_LIGHTS, ['算法', '每幀把 171×401 的網格依動態水面法線折射（n = 1.333），投到池底／右池壁，以三角形面積變化（dFdx·dFdy）累加光強到 256×512 光貼圖'], ['光源', '日光（只取窗洞內水面）＋探照燈各一次'], ['著色', '池底與池壁取樣該光貼圖；水面改為投影遮擋，水下不再收直射光']],
    m() {
      const o = rd_scene(); const ca = rd_caustics(), on = { value: 1 }; const up = rd_anim(o);
      o.meshes.tile.material = rd_causticMat(o.M.tile, ca.tex, on);
      const ab = (v) => { on.value = v ? 1 : 0; o.water.castShadow = v; };
      ab(true);
      return { scene: o.scene, camera: o.camera, animated: true, update(t) { up(t); ca.update(rd_K.tw + t); }, ab, dispose: () => ca.dispose(), tech: ['焦散：折射網格面積法光貼圖（每幀 GPU 計算）'] };
    },
  },
  // 11 SSR
  {
    p: [rd_LIGHTS, ['SSR', 'SSRPass：以深度＋法線沿反射方向在畫面上步進，命中處取畫面顏色；只選水面'], ['限制', '畫面外（鏡頭背後、畫框上緣外）的東西反射不出來，反射在畫框邊緣斷掉'], ['基底', '直接光＋IBL 漫射補光（強度 1.2）；水面 envMapIntensity = 0，所以水面倒影全來自 SSR']],
    m() {
      const o = rd_scene(), cap = rd_capture(); rd_static(o); o.scene.environment = cap.env; o.scene.environmentIntensity = 1.2; o.water.material.envMapIntensity = 0; let pass = null, on = true;
      return {
        scene: o.scene, camera: o.camera,
        post(comp, _o, w, h) {
          pass = new rd_SSRPass({ renderer: R, scene: o.scene, camera: o.camera, width: w, height: h, selects: [o.water], groundReflector: null });
          pass.thickness = 0.05; pass.maxDistance = 30; pass.opacity = 1; pass.infiniteThick = false; pass.fresnel = true; pass.distanceAttenuation = false; pass.blur = true; pass.enabled = on; comp.addPass(pass);
        },
        ab(v) { on = v; if (pass) pass.enabled = v; },
      };
    },
  },
];
