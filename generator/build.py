"""Build the self-contained illustrated atlas; publish only with --publish."""
import argparse
import json
from html import escape
from pathlib import Path
import urllib.request

from graphics import *
from optics import LIGHT_TEXT, MATERIAL_TEXT, lighting, materials
from composition import COLOR_TEXT, LENS_TEXT, TYPE_TEXT, LAYOUT_TEXT, colors, lenses, typeplates, layouts
from motion_style import MOTION_TEXT, STYLE_TEXT, MOTION_CSS, motion, styles
from identity_space import BRAND_TEXT, SPACE_TEXT, brands, spaces
from data_ai import DATA_TEXT, AI_TEXT, data, ai

cats = [
 ("01 攝影布光與光影","001–010","倫勃朗光、蝴蝶光、輪廓逆光、明暗對照法、丁達爾效應、焦散光斑、菲涅爾反射、柔光漫射、硬光剪影、環境光遮蔽"),
 ("02 工業設計與 CMF 材質","011–020","陽極氧化鋁、拉絲金屬、CNC 倒角高光、微噴砂、PVD 真空鍍膜、陶瓷釉面、長虹玻璃、磨砂玻璃、液態金屬、親膚微磨砂"),
 ("03 色彩體系與配色邏輯","021–030","莫蘭迪色系、孟菲斯配色、互補色撞色、鄰近色漸變、同色系深淺、低飽和高级灰、高飽和多巴胺色、黑金配色、冷暖對比、留白呼吸感"),
 ("04 鏡頭語言與電影攝影","031–040","淺景深虛化、長焦壓縮、廣角透視畸變、荷蘭式傾斜、低角度仰拍、俯拍上帝視角、過肩鏡頭、中心對稱構圖、三分法構圖、引導線構圖"),
 ("05 字體與文字編排","041–050","襯線體、無襯線體、等寬字體、字重對比、字距追蹤、行距呼吸感、首字下沉、描邊鏤空字、漸變填充字、豎排文字"),
 ("06 平面排版與瑞士網格","051–060","瑞士國際主義、包豪斯構成、極簡留白、非對稱平衡、滿版出血、模塊化卡片、雜誌式分欄、層疊錯位、粗黑描邊、拼貼剪報風"),
 ("07 動效物理與微交互","061–070","彈性回彈、慣性滑動、緩入緩出、彈簧物理、逐字浮現、視差滾動、磁吸吸附、漣漪擴散、骨架屏加載、翻頁轉場"),
 ("08 視覺風格與藝術流派","071–080","賽博朋克、蒸汽波、Y2K 千禧風、極簡主義、孟菲斯設計、新擬態、玻璃擬態、黏土擬態、像素藝術、波普藝術"),
 ("09 品牌系統與識別設計","081–090","超級符號、品牌色資產、輔助圖形、動態 Logo、品牌字體、包裝結構、系列化陳列、IP 形象、品牌語調、視覺錘"),
 ("10 建築空間與表面肌理","091–100","清水混凝土、微水泥、洞石、木格柵、夯土牆、金屬穿孔板、水磨石、弧形曲面牆、鏡面不鏽鋼、光影天井"),
 ("11 數據可視化與信息圖","101–110","折線趨勢圖、柱狀對比圖、餅圖佔比、熱力圖、桑基圖、雷達圖、時間軸、漏斗轉化圖、詞雲、儀表盤"),
 ("12 AI 視覺與生成控制","111–120","文生圖、圖生圖、局部重繪、擴圖外延、風格遷移、角色一致性、ControlNet 控制、LoRA 微調、負面提示詞、種子復現"),
]

ROOT = Path(__file__).resolve().parent
TITLE = '視覺與材質圖鑑｜120 個術語（每詞配圖版）'
SLUG = 'visual-material-terms-120'
CHAPTERS = [
    ('LIGHT & SHADOW', LIGHT_TEXT, lighting),
    ('MATERIAL FINISHES', MATERIAL_TEXT, materials),
    ('COLOUR SYSTEMS', COLOR_TEXT, colors),
    ('CAMERA & COMPOSITION', LENS_TEXT, lenses),
    ('TYPOGRAPHY', TYPE_TEXT, typeplates),
    ('GRAPHIC LAYOUT', LAYOUT_TEXT, layouts),
    ('MOTION & INTERACTION', MOTION_TEXT, motion),
    ('VISUAL STYLES', STYLE_TEXT, styles),
    ('BRAND IDENTITY', BRAND_TEXT, brands),
    ('SURFACES & SPACE', SPACE_TEXT, spaces),
    ('DATA VISUALISATION', DATA_TEXT, data),
    ('GENERATION CONTROLS', AI_TEXT, ai),
]
def icon(d):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{d}"/></svg>'

COPY = icon('M9 8h11v13H9zM15 8V3H4v13h5')
def turns(long=False):
    def link(step,label,d):
        word=label if long else ''
        return f'<a class="control" data-step="{step}" aria-label="{label}">{icon(d)}{word}</a>' if step<0 else f'<a class="control" data-step="{step}" aria-label="{label}">{word}{icon(d)}</a>'
    return ('<nav class="'+('bottom-turn' if long else 'turn')+'" aria-label="'+('章末翻頁' if long else '章節翻頁')+'">'+link(-1,'上一章','M15 5l-7 7 7 7')+'<span class="counter">01 / 12</span>'+link(1,'下一章','M9 5l7 7-7 7')+'</nav>')

def cover():
    # Three materials in one tabletop study: terracotta fluting, a satin sphere and fluted glass.
    s=radial('stage',[(0,'#385052'),(100,'#1d3035')],'.55','.62','.72')+bg(url('stage'))
    s+=path('M0 143L320 100V180H0Z','#273d40')+line(0,143,320,100,'#60716a',.45)
    s+=blur('soft',3)+group(ell(190,152,115,10,'#192e31'),extra='filter="url(#soft)"')
    s+=grad('brick',[(0,'#d98b60'),(38,'#d4835a'),(78,'#aa6147'),(100,'#91513d')],('0%','0%','100%','15%'))
    terracotta='M52 131V77C52 46 74 26 101 27L133 38C108 37 88 55 88 84V143Z'
    s+=path('M88 143V84C88 52 112 34 134 38C161 42 177 60 177 86V137L155 145V91C154 70 145 60 132 58C119 59 111 71 111 88V148Z','#a25940')+path(terracotta,url('brick'))+path('M52 131L88 143V151L52 139Z','#91503b')
    for j in range(12):
        x=53+3*j;s+=path(f'M{x} {131+j*.34}V{77+j*.59}C{x} {46+j*.6} {74+3*j} {26+j*.7} {101+3*j} {27+j*.9}','none','#f0aa78',1,extra='opacity=".69"')
    s+=radial('orb',[(0,'#fff4c7'),(30,'#ecddb1'),(61,'#c8bb94'),(85,'#888875'),(100,'#606e68')],'.31','.24','.82')+ell(165,146,42,7,'#243837')+circ(160,110,39,url('orb'))
    pane='M181 64L237 42L259 53L259 138L204 157L181 147Z'
    s+=grad('glass',[(0,'#8fae9d'),(32,'#73958e'),(65,'#456d70'),(100,'#9ab8a1')])+path(pane,url('glass'),extra='opacity=".83"')+path('M181 64L237 42L259 53L204 74Z','#b9c7a7')+path('M181 64L204 74V157L181 147Z','#66887f')
    for j in range(13):
        x=205+4*j;y=74-1.5*j;s+=line(x,y,x,y+81,'#b5c8b1',1.3)+line(x+1.5,y,x+1.5,y+81,'#577d79',1)
    s+=path('M181 64L204 74L259 53M204 74V157','none','#c8d2b1',1.3)
    return svg(s,'front').replace('viewBox="0 0 320 180"','viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"')

def build():
    options=[]; sections=[]; plain=[]
    assert len(cats)==len(CHAPTERS)==12
    for i,((name,rng,raw),(en,notes,draw)) in enumerate(zip(cats,CHAPTERS)):
        num,category=name.split(' ',1); terms=raw.split('、')
        assert len(terms)==len(notes)==10
        anchor='chapter-'+num
        options.append(f'<option value="{anchor}">{escape(name)}</option>')
        plain.append(f'【{name} {rng}】\n{raw}')
        cards=[]
        for j,(term,desc) in enumerate(zip(terms,notes)):
            n=f'{i*10+j+1:03}'; img=svg(draw(j),'p'+n,term+'示意：'+desc)
            cards.append(f'''<article class="card"><div class="plate">{img}</div><div class="caption"><h3><button type="button" class="copyterm" data-term="{escape(term)}" aria-label="複製{escape(term)}"><span class="code" aria-hidden="true">{n}</span><span class="word">{escape(term)}</span><span class="copy-icon">{COPY}</span></button></h3><p>{escape(desc)}</p></div></article>''')
        pause='<button type="button" class="copycat" data-motion>暫停動效</button>' if i in (6,8) else ''
        sections.append(f'''<section class="chapter" id="{anchor}" aria-labelledby="heading-{num}"><header class="chapter-head"><div class="chapter-info"><span class="tab-num">{num}</span><div><h2 id="heading-{num}">{escape(category)}</h2><span class="eng" lang="en">{en}</span></div></div><div class="actions">{pause}<button type="button" class="copycat" data-category="{escape(name)}（{rng}）：{escape(raw)}">{COPY}複製本類全部</button></div></header><div class="cards">{''.join(cards)}</div></section>''')
    mast=icon('M3 6l9-4 9 4-9 5zM3 11l9 5 9-5M3 16l9 5 9-5')
    css=(ROOT/'atlas.css').read_text()+MOTION_CSS
    js=(ROOT/'atlas.js').read_text()
    return f'''<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#1d3035"><title>{TITLE}</title><style>{css}</style></head><body><main class="wrap">
<header class="top"><div class="imprint" lang="en">{mast}VISUAL &amp; MATERIAL ATLAS</div><a href="#plain">120 詞純文字 ↓</a></header>
<div class="hero"><div class="cover-type"><small>12 章・120 則圖解</small><h1>視覺與材質圖鑑</h1><p>逐章看圖對照，點術語名稱即可複製。</p></div><div class="hero-art">{cover()}</div></div>
<div class="toolbar"><div class="selectbox"><label for="picker">章節索引</label><select id="picker">{''.join(options)}</select></div>{turns()}</div>
{''.join(sections)}{turns(True)}
<footer><details id="plain" open><summary>全部 120 詞純文字</summary><div class="foot-actions"><button class="copycat" type="button" data-all>{COPY}一次複製 120 詞</button></div><pre class="all">{escape(chr(10).join(plain))}</pre></details>
<p class="source">術語依創意獵人 @hyunki20935769 的圖卡轉錄，原帖引用不叫韋恩 @VaneAILab。本頁另繪示意圖與說明。作者擴充版《視覺品味圖鑑》收錄 2,084 條及 336 條可複製提示詞。<a href="https://x.com/hyunki20935769/status/2132853843549659639">原帖 ↗</a> · <a href="https://aigcreative.feishu.cn/wiki/BcRWwEQ6Bi25C7kv1AtchqU0ndf?from=wiki">飛書文檔 ↗</a></p></footer></main><div class="toast" id="status" role="status" aria-live="polite"></div><script>{js}</script></body></html>'''

def publish(html):
    args={'slug':SLUG,'title':TITLE,'summary':'12 章、120 個可複製的視覺與材質術語，每詞附原創程序化圖解與一句話說明。','html':html}
    payload={'jsonrpc':'2.0','id':2,'method':'tools/call','params':{'name':'publish_note','arguments':args}}
    req=urllib.request.Request('https://notebook.aifree.win/mcp',data=json.dumps(payload,ensure_ascii=False).encode(),headers={'Content-Type':'application/json','Accept':'application/json, text/event-stream','User-Agent':'Mozilla/5.0'})
    raw=urllib.request.urlopen(req,timeout=60).read().decode()
    if raw.lstrip().startswith(('event:','data:')):
        raw=next(l[5:].strip() for l in raw.splitlines() if l.startswith('data:'))
    answer=json.loads(raw)
    if 'error' in answer or answer['result'].get('isError'): raise RuntimeError(answer)
    print(answer['result']['content'])

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--publish',action='store_true')
    args=parser.parse_args()
    html=build()
    (ROOT/'index.html').write_text(html)
    print(f'index.html · {len(html.encode()):,} bytes')
    if args.publish: publish(html)
