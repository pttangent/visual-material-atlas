"""Convert Poly Haven marble_bust_01 (CC0) glTF into a compact inline JS asset: quantized int16 positions, int8 normals, uint16 uvs, uint16 indices."""
import base64, json, struct, sys
from pathlib import Path
import numpy as np
RAW = Path(sys.argv[1]); OUT = Path(sys.argv[2])
g = json.loads((RAW / 'marble_bust_01_1k.gltf').read_text()); b = (RAW / 'marble_bust_01.bin').read_bytes()
def acc(i, dt, n):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(b, dtype=dt, count=a['count'] * n, offset=off).reshape(a['count'], n) if n > 1 else np.frombuffer(b, dtype=dt, count=a['count'], offset=off)
P = acc(0, np.float32, 3).copy(); N = acc(1, np.float32, 3); UV = acc(2, np.float32, 2); I = acc(3, np.uint16, 1)
P[:, 1] += g['nodes'][0].get('translation', [0, 0, 0])[1]
if '--probe' in sys.argv:
    ys = np.linspace(P[:, 1].min(), P[:, 1].max(), 24)
    for y0, y1 in zip(ys[:-1], ys[1:]):
        m = (P[:, 1] >= y0) & (P[:, 1] < y1)
        if m.any(): print(f'{y0:.3f} w={np.ptp(P[m,0]):.3f} d={np.ptp(P[m,2]):.3f} zmax={P[m,2].max():.3f}')
    sys.exit()
hm = P[:, 1] > 0.3; cx, cz = (P[hm, 0].min() + P[hm, 0].max()) / 2, (P[hm, 2].min() + P[hm, 2].max()) / 2
S = 3.1; P = (P - np.array([cx, 0, cz], np.float32)) * S + np.array([0, -1.19, -0.05], np.float32)  # sit on the v2 plinth, head centre ≈ HEAD
lo, hi = P.min(0), P.max(0)
q = np.round((P - lo) / (hi - lo) * 65535 - 32768).astype(np.int16)
n = np.round(N / np.linalg.norm(N, axis=1, keepdims=True) * 127).astype(np.int8)
uv = np.round(np.clip(UV, 0, 1) * 65535).astype(np.uint16)
e = lambda a: base64.b64encode(a.tobytes()).decode()
img = base64.b64encode((RAW / 'marble_bust_01_nor_gl_1k.jpg').read_bytes()).decode()
OUT.write_text('// Poly Haven "Marble Bust 01" by Rico Cilliers, CC0 (https://polyhaven.com/a/marble_bust_01) — quantized geometry + 1k OpenGL normal map\n'
               f'const BUST_DATA = {{ lo: {lo.round(6).tolist()}, hi: {hi.round(6).tolist()}, n: {len(P)}, pos: "{e(q)}", nrm: "{e(n)}", uv: "{e(uv)}", idx: "{e(I.astype(np.uint16))}", nmap: "data:image/jpeg;base64,{img}" }};\n')
print(OUT, OUT.stat().st_size, 'bytes', len(P), 'verts', len(I) // 3, 'tris', 'bbox', lo, hi)
