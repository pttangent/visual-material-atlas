"""Build the v3 single-file atlas (6 groups, style first). --publish overwrites the notebook slug.
--only key1,key2  build only those categories (module tests); --out FILE  write elsewhere (default index.html)."""
import argparse, base64, json, sys, urllib.request
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from texts import GROUPS, CATS, TOTAL  # noqa: E402

SLUG = 'visual-material-terms-120'
TITLE = f'視覺與材質圖鑑｜{TOTAL} 個術語（風格・色彩・光影鏡頭・空間・平面・介面）'
THREE_V = '0.170.0'
COPY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 8h11v13H9zM15 8V3H4v13h5"/></svg>'
HEAD_JS = (HERE.parent / 'v2' / 'build3d.py').read_text().split("HEAD_JS = '''")[1].split("'''")[0].replace('const DEF = [];', 'const DEF = [], REG = {};')
TAG = {'3d': '3D ⤢', '2d': '大圖 ⤢', 'ui': '操作 ⤢', 'dual': '平面＋3D ⤢'}
ANIM = {'gmotion', 'mmotion', 'move', 'sfx'}
ARIA = {'3d': '3D 詳情', '2d': '大圖', 'ui': '操作示範', 'dual': '平面與 3D 對照'}


def load_refs():
    p = HERE / 'refs' / 'refs.json'
    if not p.exists():
        return {}
    out = {}
    for r in json.loads(p.read_text()):
        f = HERE / 'refs' / r['thumb']
        if not f.exists():
            continue
        r = dict(r); r['data'] = 'data:image/jpeg;base64,' + base64.b64encode(f.read_bytes()).decode()
        out[(r['cat'], int(r['j']))] = r
    return out


def load_pt(only=None):
    """Offline path-traced stills (pt/final/<key>-<j>.webp + .json from the Colab CUDA path tracer)."""
    out, d = {}, HERE / 'pt' / 'final'
    for f in sorted(d.glob('*.webp')) if d.exists() else []:
        key = f.stem.rsplit('-', 1)[0]
        if only and key not in only: continue
        mj = f.with_suffix('.json'); st = json.loads(mj.read_text()).get('stats', {}) if mj.exists() else {}
        tech = f"Colab T4 · CUDA 路徑追蹤（SAH BVH 網格求交、直接光取樣）· {st.get('W', '?')}×{st.get('H', '?')} · {st.get('spp', '?')} spp · 最多 {st.get('maxb', '?')} 次彈射"
        if st.get('fog'): tech += ' · 參與介質單次散射'
        if st.get('caustics'): tech += ' · 光子貼圖焦散'
        tech += f" · {st.get('tris', 0):,} 三角面 · GPU {st.get('render_s', '?')} s"
        out[f.stem] = dict(src='data:image/webp;base64,' + base64.b64encode(f.read_bytes()).decode(), tech=tech, split=st.get('split'))
    return out


def build(only=None, extra=()):
    refs = load_refs()
    src = sorted((HERE / 'src').glob('*.js'))
    src = [p for p in src if p.name != '99_app.js'] + [Path(e).resolve() for e in extra] + [HERE / 'src' / '99_app.js']
    js = HEAD_JS + '\n'.join(p.read_text() for p in sorted((HERE / 'assets').glob('*.js'))) + '\n' + '\n'.join(p.read_text() for p in src)
    import re
    reg = set(re.findall(r"REG\.(\w+)\s*=", js)) | set(re.findall(r"REG\[['\"](\w+)['\"]\]\s*=", js))
    skipped = [c[1] for c in CATS if (not only or c[1] in only) and c[1] not in reg]
    if skipped:
        print('skip (no module registered):', ','.join(skipped), file=sys.stderr)
    cats = [c for c in CATS if (not only or c[1] in only) and c[1] in reg]
    plain, tabs, chips, groups_html, reflist = [], [], [], [], []
    n = 0
    for g, gname, gen, glede in GROUPS:
        gc = [c for c in cats if c[0] == g]
        if not gc:
            continue
        cnt = sum(len(c[7]) for c in gc)
        label = gname if g == 'S' else f'{g} {gname}'
        tabs.append(f'<a class="gtab" href="#g{g}" data-g="{g}"><b>{"★" if g == "S" else g}</b>{gname}<small>{len(gc)} 類 · {cnt} 詞</small></a>')
        secs, gchips = [], []
        for (_, key, name, en, scope, control, kind, terms, descs) in gc:
            first = n + 1
            cards = []
            for j, (term, d) in enumerate(zip(terms, descs)):
                n += 1
                code = f'{n:03}'
                tag = '重播 ⤢' if key in ANIM else TAG[kind]
                inner = '<div class="uiv"></div>' if kind == 'ui' else '<canvas></canvas>'
                ref = refs.get((key, j))
                refb, refattr = '', ''
                if ref:
                    ri = len(reflist); reflist.append({k: ref[k] for k in ('title', 'by', 'year', 'note', 'page', 'large', 'license', 'term')})
                    refattr = f' data-ref="{ri}"'
                    refb = (f'<button type="button" class="refb" data-ref="{ri}" aria-label="參考圖：{escape(ref["title"])}">'
                            f'<img src="{ref["data"]}" alt="{escape(ref["title"])}" loading="lazy" decoding="async"><span>參考</span></button>')
                cards.append(
                    f'<article class="card k-{kind}" id="t{code}" data-k="{kind}" data-key="{key}" data-j="{j}" data-term="{escape(term)}" data-desc="{escape(d)}"{refattr}>'
                    f'<div class="pvw"><button type="button" class="pv" aria-label="開啟「{escape(term)}」{ARIA[kind]}">{inner}<span class="tag">{tag}</span></button>{refb}</div>'
                    f'<div class="cap"><button type="button" class="cp" data-term="{escape(term)}" aria-label="複製 {escape(term)}"><span class="n">{code}</span><b>{escape(term)}</b>{COPY}</button>'
                    f'<p>{escape(d)}</p></div></article>')
            rng = f'{first:03}–{n:03}'
            joined = '、'.join(f'{t}({d})' for t, d in zip(terms, descs))
            plain.append(f'【{label}｜{name} {rng}】\n{joined}')
            gchips.append(f'<a href="#c-{key}" data-g="{g}">{escape(name)}</a>')
            wide = ' g4' if len(terms) == 20 else (' g6' if len(terms) == 12 else '')
            secs.append(
                f'<section class="cat" id="c-{key}" data-key="{key}" data-name="{escape(label)}｜{escape(name)}" data-control="{escape(control)}" data-g="{g}">'
                f'<header class="cat-head"><h2>{escape(name)}<span lang="en">{escape(en)}</span></h2>'
                f'<button type="button" class="cpall" data-cat="{escape(name)}（{rng}）：{escape(joined)}" data-label="{escape(name)} {len(terms)} 詞">{COPY}複製本類 {len(terms)} 詞</button>'
                f'<p class="scope">{escape(scope)}</p><p class="control"><i>控制變量</i>{escape(control)}</p></header>'
                f'<div class="grid{wide}">{"".join(cards)}</div></section>')
        chips.append(f'<span class="cgrp" data-g="{g}">{"".join(gchips)}</span>')
        glab = '<span class="gletter star">★</span>' if g == 'S' else f'<span class="gletter">{g}</span>'
        groups_html.append(
            f'<div class="group" id="g{g}" data-g="{g}"><header class="ghead">{glab}<div><h2>{gname}<span lang="en">{gen}</span></h2><p>{glede}</p></div>'
            f'<span class="gcount">{len(gc)} 類 · {cnt} 詞</span></header>{"".join(secs)}</div>')
    total = n
    importmap = json.dumps({'imports': {'three': f'https://cdn.jsdelivr.net/npm/three@{THREE_V}/build/three.module.js',
                                        'three/addons/': f'https://cdn.jsdelivr.net/npm/three@{THREE_V}/examples/jsm/'}})
    css = (HERE / 'app.css').read_text() + ''.join(p.read_text() for p in sorted((HERE / 'css').glob('*.css')))
    ui = (HERE / 'ui.js').read_text()
    refjson = json.dumps(reflist, ensure_ascii=False).replace('</', '<\\/')
    ptjson = json.dumps(load_pt(only), ensure_ascii=False).replace('</', '<\\/')
    return total, f'''<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><meta name="theme-color" content="#101113"><title>{TITLE}</title>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin><style>{css}</style>
<script type="importmap">{importmap}</script></head><body><main class="wrap">
<header class="mast"><div><div class="imprint" lang="en">VISUAL &amp; MATERIAL ATLAS · v3</div><h1>視覺與材質圖鑑<small>{total} 個術語 · 風格置頂＋五大類</small></h1></div>
<div class="lede"><p style="margin:0">先看<b>風格</b>，再進<b>色彩、光影與鏡頭、空間場景、平面設計、介面 UI</b> 五大類。<b>每一類固定同一個目標，只改變一個變量</b>：同一尊石膏像換布光、同一座泳池換渲染技術、同一條街換運鏡、同一個 App 換風格。十張並排看，差別只來自術語本身。</p>
<div class="how"><span>3D 卡可拖動旋轉縮放</span><span>平面類看大圖、動效可重播</span><span>手機控件可直接點按</span><span>點術語即複製「術語(解釋)」</span></div></div></header>
<nav class="topnav" aria-label="章節"><div class="gtabs">{"".join(tabs)}</div><div class="chips">{"".join(chips)}</div></nav>
{"".join(groups_html)}
<footer><div><h3>全部 {total} 詞純文字</h3><button type="button" class="cpall" data-all data-n="{total}">{COPY}一次複製 {total} 詞</button><pre class="all" id="alltext">{escape(chr(10).join(plain))}</pre></div>
<div><h3>來源與做法</h3><p class="source">原 120 術語依創意獵人 @hyunki20935769 的圖卡轉錄，原帖引用不叫韋恩 @VaneAILab；作者擴充版《視覺品味圖鑑》收錄 2,084 條及 336 條可複製提示詞。v3 依 PT 定版改為「風格置頂＋五大類」，新增渲染技術、運鏡、分鏡、建築空間、室內風格、手機 UI 與空間 UI。<br><a href="https://x.com/hyunki20935769/status/2132853843549659639">原帖 ↗</a> · <a href="https://aigcreative.feishu.cn/wiki/BcRWwEQ6Bi25C7kv1AtchqU0ndf?from=wiki">飛書文檔 ↗</a></p>
<p class="source" style="margin-top:14px">3D 場景以 Three.js r{THREE_V.split('.')[1]} 即時渲染（ACES 色調映射），共用一個 WebGL 渲染器、只繪製畫面內的卡片；平面類以 Canvas 2D 依解析度即時繪製；手機 UI 為真實 HTML 元件。光影布光的石膏像為 Poly Haven〈Marble Bust 01〉（Rico Cilliers 掃描，<a href="https://polyhaven.com/a/marble_bust_01">CC0 ↗</a>），幾何與法線貼圖隨頁面內嵌，改以石膏材質打光。風格參考圖為公開來源小圖，各自標註作者、出處與授權，點圖可看大圖與原始頁面。</p></div></footer>
</main>
<div id="detail" hidden role="dialog" aria-modal="true" aria-label="詳情"><div class="stage"></div>
<div class="dbar"><button type="button" class="back" aria-label="返回列表"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>返回</button>
<div class="dcrumb"><span class="dcat"></span><span class="dvar"></span></div>
<button type="button" class="ptbtn" hidden>切換即時 3D</button><button type="button" class="abtn" hidden>對照</button>
<button type="button" class="replay" hidden><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>重播</button>
<div class="dnav"><button type="button" class="prev" aria-label="上一個"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg><span></span></button><span class="dpos"></span><button type="button" class="next" aria-label="下一個"><span></span><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg></button></div></div>
<div class="split" hidden><i></i><span class="sl"></span><span class="sr"></span></div>
<aside class="dinfo"><div class="dcode"></div><h2><button type="button" class="cp dterm" data-term=""><b></b>{COPY}</button></h2><p class="ddesc"></p><div class="dref" hidden></div><dl class="dparams"></dl><p class="dhint"></p></aside></div>
<div id="lb" hidden role="dialog" aria-modal="true" aria-label="參考圖"><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="lbx" aria-label="關閉">✕</button></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script type="application/json" id="refdata">{refjson}</script>
<script type="application/json" id="ptdata">{ptjson}</script>
<script>{ui}</script>
<script type="module">{js}</script></body></html>'''


def publish(html, total):
    args = {'slug': SLUG, 'title': TITLE, 'summary': f'{total} 個視覺設計術語圖鑑：風格置頂（平面＋立體，附代表作參考圖），再分色彩、光影與鏡頭、空間場景、平面設計、介面 UI 五大類。每類固定同一目標只換一個變量；3D 即時渲染可旋轉，平面看大圖，手機控件可操作，點詞即複製「術語(解釋)」。', 'html': html}
    payload = {'jsonrpc': '2.0', 'id': 2, 'method': 'tools/call', 'params': {'name': 'publish_note', 'arguments': args}}
    req = urllib.request.Request('https://notebook.aifree.win/mcp', data=json.dumps(payload, ensure_ascii=False).encode(),
                                 headers={'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream', 'User-Agent': 'Mozilla/5.0'})
    raw = urllib.request.urlopen(req, timeout=180).read().decode()
    if raw.lstrip().startswith(('event:', 'data:')):
        raw = next(l[5:].strip() for l in raw.splitlines() if l.startswith('data:'))
    answer = json.loads(raw)
    if 'error' in answer or answer['result'].get('isError'):
        raise RuntimeError(answer)
    print(answer['result']['content'])


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--publish', action='store_true'); ap.add_argument('--only'); ap.add_argument('--out'); ap.add_argument('--extra', default='')
    a = ap.parse_args()
    only = set(a.only.split(',')) if a.only else None
    total, html = build(only, [e for e in a.extra.split(',') if e])
    out = Path(a.out) if a.out else HERE / 'index.html'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html)
    print(f'{out} · {len(html.encode()):,} bytes · {total} terms')
    if a.publish:
        assert not only and not a.out and not a.extra, 'publish only the full build'
        publish(html, total)
