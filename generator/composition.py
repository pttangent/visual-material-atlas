from graphics import *

COLOR_TEXT=['用相近明度的灰粉、鼠尾草綠與灰藍，讓不同色相保持柔和。','明黃、珊瑚紅與亮青分佔幾何色塊，黑白小圖形加強節奏。','色相環上相對的藍與橙並排時，交界顯得特別鮮明。','讓顏色沿色相環從藍經青走向綠，相鄰色段自然銜接。','固定藍色色相，只調整明度，就能建立清楚的前後層次。','比較帶少許紫、綠與褐的灰；彩度很低，冷暖差仍然看得見。','高彩度的桃紅、橘黃和亮綠佔據大片面積，色彩節奏鮮明。','讓黑色佔據大面積，少量金色就能勾出醒目的細節。','暖橘的主體放進冷藍的環境，在相近明度下仍能凸顯。','縮小有色元素並增加四周空白，視線便集中到唯一的色點。']
PALETTES=[
['#b8b7a4','#939f98','#b39894','#d3c4ad','#858f99'],['#f05272','#ffd351','#45b9bc','#6a5a9b','#202936'],
['#215ca7','#f78c3d'],['#3152ae','#347aba','#3d9eb0','#5eb899','#89c77d'],['#d6e5ef','#a3c4dd','#6b9cc2','#416f9e','#284c7a'],
['#98959d','#a19c94','#929d98','#aaa6a1','#8d9499'],['#ff426f','#ff892f','#ffdc38','#7aca48','#754fe2'],['#161a20','#34343a','#aa8754','#dfc289'],
['#244d74','#6699b6','#eda36d','#c5623b'],['#f5f0e3','#d9d2c4','#2d6980']]
def colors(k):
    p=PALETTES[k]; s=bg(p[0])
    if k==0:
        s+=circ(221,36,23,p[3])+path('M0 84Q55 44 115 77T228 63T320 74V157H0Z',p[4])+path('M0 98Q64 67 142 97T320 77V152H0Z',p[1])+path('M0 122Q78 104 150 120T320 97V150H0Z',p[2])
    elif k==1:
        s+=rect(0,0,152,135,p[1])+path('M167 -10L302 128H118Z',p[2])+circ(258,33,35,p[3])+path('M-6 95l20 -12 5 16 20 -12 5 16 20 -12 5 16 20 -12','none',p[4],5)+grid(232,76,61,44,12,11,p[4],2)
    elif k==2: s+=rect(160,0,160,136,p[1])+circ(105,67,37,p[1])+circ(215,67,37,p[0])
    elif k==3:
        s+=grad('hue',list(zip([0,25,50,75,100],p)),('0%','0%','100%','0%'))+rect(0,0,320,138,url('hue'))+path('M25 100Q80 18 147 68T296 42','none','#ecf9de',1.3)
    elif k==4:
        for j,c in enumerate(p[1:]): s+=path(f'M{-45+26*j} 140Q{40+38*j} {15+j*14} {130+j*40} {50+j*19}T350 {39+j*20}V140Z',c)
    elif k==5:
        for j,c in enumerate(p):
            s+=rect(j*67-5,10+8*(j%2),61,107,c,extra='stroke="#cac4bb"')+line(j*67+4,99,j*67+45,99,'#d2cfc9',2)
    elif k==6:
        for j,c in enumerate(p): s+=group(rect(-35+85*j,-38,57,216,c,26),'rotate(24 160 67)')
        s+=circ(222,54,31,p[1])+circ(99,89,22,p[3])
    elif k==7:
        for j in range(6): s+=path(f'M{61+j*8} 130V78a{83-j*8} {73-j*7} 0 0 1 {166-j*16} 0v52','none',p[2+j%2],1.5)
        s+=circ(236,35,12,p[3])
    elif k==8:
        s+=rect(0,72,320,65,p[1])+circ(161,58,33,p[2])+path('M0 123L84 69L170 132L248 88L320 126V138H0Z',p[0])+path('M105 138L197 91L284 138Z',p[3])
    else: s+=circ(222,58,9,p[2])+line(211,74,240,74,p[1],1)
    n=len(p)
    for j,c in enumerate(p):
        w=320/n; x=j*w
        s+=rect(round(x,2),136,round(w+.1,2),44,c)+line(x,136,x+w,136,'#eee7d6',1)
        light=sum(int(c[i:i+2],16)*a for i,a in [(1,.299),(3,.587),(5,.114)])>145
        s+=txt(round(x+w/2,2),163,c.upper(),9.5,'#20272c' if light else '#faf5e8',600,'monospace','text-anchor="middle"')
    return s

LENS_TEXT=['焦點落在前景人物，後方亭子與山稜的邊緣逐層模糊。','退後並拉長焦距取景，遠山看起來變大，和亭子的距離彷彿縮短。','靠近前景用廣角取景，近柱被放大，地面線條向遠處急速收斂。','旋轉攝影機，讓亭柱與地平線一起傾斜，畫面產生不安定感。','將視點移到亭子下方，屋簷底面佔據畫面，柱子向上收攏。','從正上方看，亭頂變成平面幾何，步道與人物位置一目了然。','以前景人物的肩膀框住畫面，觀眾會沿著他的視線看向亭裡。','把屋脊放在中軸，兩側柱列、山線與倒影相互呼應。','把亭子移到右側三分線附近，左方的天空與遠山取得平衡。','讓兩側步道邊線朝同一處匯聚，引導視線抵達深處的亭子。']
sky='#e5c899'; mountains='#a7ad9a'; hills='#778f81'; ground='#d5c4a2'; wood='#544a40'; roof='#3c504e'; wall='#a95b3c'
def land(long=False):
    s=bg(sky)+circ(76,43,20,'#f2dcaa')
    s+=path('M-90 111L-20 74L19 92L80 38L132 82L202 30L257 77L304 52L405 115Z',mountains)+path('M-80 119L22 80L70 103L126 69L171 91L224 62L290 92L350 68L402 132Z',hills)+rect(-100,112,535,160,ground)
    return s
def pavilion(x,y,scale=1):
    return group(path('M-41 -31Q-19 -29 0 -51Q19 -29 41 -31L34 -23H-34Z',roof)+path('M-35 -23H35L28 -18H-28Z',wall)+rect(-28,-18,4,41,wood)+rect(23,-18,4,41,wood)+rect(-10,-18,3,38,'#86745c')+rect(8,-18,3,38,'#86745c')+rect(-32,19,64,4,wall)+path('M-39 23H39L44 27H-44Z',wood),f'translate({x} {y}) scale({scale})')
def walker(x,y,sc=1):
    return group(circ(0,-11,3.2,wood)+path('M-3 -7Q0 -9 3 -6L5 4H-4Z',wall)+path('M-2 4l-2 7m6 -7 2 7','none',wood,1.8),f'translate({x} {y}) scale({sc})')
def road(x,y):
    return path(f'M-30 190L{x-5} {y}H{x+5}L360 190Z','#b49c7b')+line(-7,181,x-5,y,'#e8d6b2',2)+line(328,181,x+5,y,'#e8d6b2',2)
def lenses(k):
    if k==0: return blur('focus',3)+group(land()+pavilion(195,98,1.25),extra='filter="url(#focus)"')+walker(114,122,5.2)
    if k==1: return group(land(),'translate(-275 -30) scale(2.8 1.4)')+pavilion(174,117,1.5)+walker(140,145,1.5)
    if k==2: return land()+road(201,103)+pavilion(210,98,.6)+path('M0 0H320L273 18L84 48L0 55Z',roof)+path('M0 23L71 34L34 180H0Z',wood)+path('M68 33L80 31L41 180H30Z',wall)+walker(191,117,.75)
    if k==3: return group(land()+road(163,112)+pavilion(163,94,1.08)+walker(119,133),'translate(160 90) scale(1.5) rotate(-14) translate(-160 -90)')
    if k==4: return bg(sky)+circ(263,48,24,'#f4d9a4')+path('M-8 75Q83 58 166 2Q211 26 323 37L292 56L65 100Z',roof)+path('M-8 75L166 42L323 37L254 86L68 111Z','#7b533e')+path('M66 99L80 100L58 180H31ZM246 67L254 66L288 180H265Z',wood)+path('M95 92L101 91L93 180H82ZM218 81L224 80L241 180H229Z',wall)
    if k==5:
        return bg('#a5aa8e')+path('M-20 150L322 44L345 79L-10 184Z',ground)+group(rect(-62,-39,124,78,wood)+path('M-62 -39H62L32 0H-32Z',hills)+path('M-62 39H62L32 0H-32Z',roof)+path('M62 -39V39L32 0ZM-62 -39V39L-32 0Z','#688075')+line(-32,0,32,0,'#c98456',3),'translate(173 86) rotate(-17)')+circ(71,134,4,wall)+ell(70,132,2.4,3.1,wood)
    if k==6: return land()+pavilion(215,96,1.1)+walker(207,111)+path('M0 180V15Q20 -12 48 2Q80 12 74 51Q74 71 62 79L62 90Q73 101 107 110Q126 119 153 180Z','#343e3c')
    if k==7:
        return bg(sky)+circ(160,40,22,'#f4d9a4')+path('M0 67L40 56L83 88L116 70L160 95L204 70L237 88L280 56L320 67V125H0Z',mountains)+rect(0,125,320,55,'#9eb3a7')+group(pavilion(160,107,1.3),'translate(0 270) scale(1 -.9)',extra='opacity=".28"')+pavilion(160,99,1.3)
    if k==8: return land()+pavilion(215,94,1.05)+walker(210,118)+grid(0,0,320,180,107,60,'#fff1ca',.9)
    return land()+road(159,107)+pavilion(159,94,.76)+''.join(line(160+(x-160)*.14,111,x,180,'#7c705d',1.5) for x in [-40,6,51,269,314,360])+walker(162,113,.6)

TYPE_TEXT=['看大寫 R 的筆端與字腳，細小橫飾和粗細變化是襯線體的特徵。','筆端收得乾淨，筆畫粗細接近，字形看起來簡潔直接。','每個字元佔用相同欄寬，數字與字母能逐列對齊。','同一個詞使用細、粗兩種字重，標題與內文便有層級。','同一串字母拉開整體字距，文字密度隨之降低。','比較左右兩欄相同的詩句，較大的基線間距讓行與行更易分辨。','段落的第一個字放大，下沉跨越三行，正文繞著它開始。','只畫字的輪廓，底下的色帶會穿過原本實心的筆畫。','同一條連續色帶只在字形內顯現，跨字保留漸變方向。','字沿垂直方向由上向下排列，欄位由右向左閱讀。']
serif='Georgia,serif'; sans='Arial,sans-serif'; mono='monospace'
def typeplates(k):
    s=bg('#f4efdF'); muted='#a79d87'; fine='#c8beaa'
    if k<2:
        s+=line(22,129,295,129,fine)+line(22,44,295,44,fine)+txt(35,128,'Rr',118,ink,500,serif if k==0 else sans)
        # Enlarged editable vector detail of the terminal.
        s+=circ(247,84,38,'#e7dfca')+path('M230 106h34v-4q-10 0-11-8V63h-12v31q-1 8-11 8Z' if k==0 else 'M239 61h14v45h-14Z',red)+txt(229,148,'× 3',11,ink,600,mono)
    elif k==2:
        s+=grid(27,21,266,135,23,27,fine,.7)
        for j,st in enumerate(['ID  012345','MT  001.25','AV  094.00','ii  111.11','WW  888.88']):
            for i,ch in enumerate(st): s+=txt(34+i*23,41+j*27,ch,18,ink,550,mono)
    elif k==3: s+=txt(23,80,'Forma',58,ink,300)+line(23,94,298,94,fine)+txt(23,151,'Forma',61,ink,900)
    elif k==4:
        for j,sp in enumerate([0,5,12]): s+=txt(28,51+j*47,'TRACK',32,ink,600,sans,f'letter-spacing="{sp}"')+line(27,57+j*47,295,57+j*47,fine,.7)
    elif k==5:
        for j,gap in enumerate([16,30]):
            for z,st in enumerate(['Light on the','edge of paper.','Ink rests in','quiet lines.']): s+=txt(19+157*j,48+z*gap,st,16,ink,500,serif)
        s+=line(153,28,153,151,fine)
    elif k==6:
        s+=txt(20,107,'A',104,red,500,serif)
        for j,st in enumerate(['t the edge of the field,','light settles on paper.','Every letter carries','a little of the space around it.','A page begins with a single mark.']): s+=txt(94 if j<3 else 24,57+j*20+(7 if j>=3 else 0),st,14,ink,500,serif)
    elif k==7: s+=rect(0,68,320,33,'#b7cbb2')+txt(19,127,'OUT',102,'none',900,sans,'stroke="#253439" stroke-width="2.3"')
    elif k==8: s+=grad('letters',[(0,'#2b54b6'),(44,'#83549b'),(78,'#db6967'),(100,'#e6a443')],('0%','0%','100%','0%'))+txt(13,125,'HUE',109,url('letters'),900)
    else:
        for j,st in enumerate(['風入松','月在山','水無聲']):
            for z,ch in enumerate(st): s+=txt(214-j*60,53+z*46,ch,32,ink,500,'serif')
        s+=rect(54,119,16,22,red,2)+txt(56,135,'印',12,paper)
    return s

LAYOUT_TEXT=['依格線對齊無襯線字，用不對稱構圖和單一強色建立閱讀順序。','以圓、三角與方形建立構成，原色與黑色直接分割版面。','讓小標題集中在角落，大面積空白成為構圖的一部分。','一側放少量大形體，另一側用多個小元素取得視覺平衡。','讓圖像越過成品裁切邊界，印出來的頁面四周就沒有白邊。','以固定間距和可拼合的卡片單元組織不同大小的資訊。','標題橫跨頁面，正文依欄寬排成多條直向的閱讀路徑。','將數個圖文層依序平移，保留遮擋關係與可辨認的邊緣。','用粗而一致的黑邊把色塊分開，輪廓成為版面主角。','斜貼不同字級的報紙碎片，用不規則撕邊留下手工痕跡。']
def layouts(k):
    s=bg(paper)
    if k==0: return s+grid(18,15,284,151,71,38,'#c8c0b0',.6)+rect(18,15,71,75,red)+txt(91,71,'Raster',48,ink,800)+txt(92,91,'SYSTEMATIK',12,ink,700)+rows(160,120,[107,91,113,65],ink,7)
    if k==1: return s+circ(86,87,58,red)+path('M92 157L186 18L232 157Z','#e9b135')+rect(204,38,65,65,blue)+rect(44,149,224,9,ink)
    if k==2: return s+txt(193,96,'interval',23,ink,400,serif)+line(194,106,233,106,red)
    if k==3: return s+circ(84,91,59,ink)+''.join(rect(199+i*20,44+j*22,14,14,red if i==2 else '#b28c58') for j in range(4) for i in range(3))+line(170,144,290,144,ink)
    if k==4: return bg('#315d6f')+circ(23,9,96,'#f6b55a')+path('M-50 211L200 -24L372 -11L303 186Z',red)+txt(-9,167,'EDGE',112,paper,900)
    if k==5:
        for x,y,w,h,c in [(18,14,171,91,ink),(197,14,105,44,red),(197,66,105,39,'#cfb995'),(18,113,80,53,'#d4cab6'),(106,113,196,53,'#a6b8a9')]: s+=rect(x,y,w,h,c,6)
        return s+txt(32,82,'Aa',54,paper,600)+rows(119,129,[152,106,131],ink,7)
    if k==6:
        s+=txt(19,56,'Sunday Review',38,ink,700,serif)+line(18,65,302,65,ink,2)
        for j in range(3): s+=rows(19+96*j,77,[84,81,87,66,83,85,78,59,82,68],ink,8,1.6)
        return s
    if k==7: return s+rect(49,19,179,113,blue)+rect(71,36,183,108,'#d0a781')+rect(92,50,179,110,red)+txt(108,124,'layer',44,paper,700)
    if k==8: return bg('#f8d75f')+rect(22,23,191,90,'#f6edda',0,'stroke="#1b2322" stroke-width="7"')+circ(234,98,48,'#ec6d5d','stroke="#1b2322" stroke-width="7"')+txt(37,91,'Bold',53,ink,900)+rect(51,122,97,27,'#78aab0',0,'stroke="#1b2322" stroke-width="7"')
    def scrap(x,y,ang,st,c):
        return group(path('M0 4L10 1L26 4L42 0L54 3L79 0L96 3L118 0L142 4L140 75L122 71L103 76L86 73L68 78L52 72L29 75L12 71L0 74Z',c)+txt(9,34,st,28,ink,800,serif)+rows(11,45,[117,109,99,116],ink,6,1.5),f'translate({x} {y}) rotate({ang})')
    return bg('#c4b599')+scrap(10,31,-9,'DAILY','#eee7d5')+scrap(159,9,9,'PRESS','#d5cfbf')+scrap(102,78,-4,'FORM','#efb798')+rect(100,76,40,11,'#cab685',extra='opacity=".8"')
