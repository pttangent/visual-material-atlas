from graphics import *

MOTION_TEXT=['方塊越過目標刻線，再以逐漸縮小的幅度回彈到位。','手勢放開後，刻度帶仍繼續滑行，最後緩緩停下。','比較兩個同時出發的圓點，上方等速，下方先慢、再快、再慢。','質量塊拉長彈簧後釋放，彈簧長度和塊的位置一起振盪。','每個字母依次上浮並顯現，短暫的時間差形成閱讀節奏。','移動視點時，近處欄杆掠過得快，遠山移動得慢。','小圓點進入目標圈的作用範圍後，迅速被吸附到中心。','點觸位置向外送出一圈圈半透明波紋，越遠越淡。','內容尚未出現時，亮帶掃過頭像、標題和正文的佔位形。','紙頁繞書脊翻轉，背後的下一頁逐漸露出。']
def anim(body,cls,transform=''):
    return group(body,transform,extra=f'class="anim {cls}"')
def motion(k):
    s=bg('#e9eddf'); dim='#acb8a4'; c='#336d5c'; hot='#cc553a'
    if k==0:
        s+=line(28,100,293,100,dim,2)+line(207,49,207,134,hot,1.5,'stroke-dasharray="3 4"')
        for x in [71,122,158]: s+=rect(x,75,26,26,'none',5,f'stroke="{dim}"')
        return s+anim(rect(38,71,32,32,c,7),'bounce')+txt(191,151,'目標',12,hot)
    if k==1:
        strip=''
        for j in range(12):
            strip+=rect(33+j*41,58,32,56,[c,'#72a28b','#b5c5ab',hot][j%4],5)+line(33+j*41,121,33+j*41,128,dim,1.5)
        return s+clip('track',rect(28,40,264,95,'white',8),anim(strip,'inertia'))+path('M148 147L153 140L158 147Z',ink)+line(28,133,292,133,dim)
    if k==2:
        for j,label in enumerate(['等速','緩入緩出']):
            y=59+65*j
            s+=txt(24,y-15,label,12,c)+line(34,y,278,y,dim,2)+circ(278,y,5,'none',f'stroke="{dim}"')+anim(circ(35,y,9,c if j==0 else hot),'linear' if j==0 else 'ease')
        return s
    if k==3:
        coil='M0 0L12 0'+''.join(f'L{16+i*7} {(-13 if i%2==0 else 13)}' for i in range(13))+'L108 0H119'
        return s+rect(40,58,9,61,ink)+''.join(line(26,y+7,40,y,dim,2) for y in range(61,121,9))+group(anim(path(coil,'none',c,3.2),'coil')+anim(rect(116,-22,42,44,hot,5),'weight'),'translate(49 89)')+line(45,128,283,128,dim)
    if k==4:
        for j,ch in enumerate('MOTION'): s+=group(txt(35+43*j,106,ch,49,c if j!=3 else hot,750),extra=f'class="anim letter" style="--delay:{j*.14}s"')
        return s+line(32,121,287,121,dim)
    if k==5:
        far=path('M-70 125L5 69L43 96L108 54L177 108L232 73L308 115L374 68L440 122V180H-70Z','#9db3a3')
        middle=path('M-72 141Q-10 77 54 117T163 103T277 110T394 115T455 105V180H-72Z','#6e9583')
        rail=rect(-65,133,500,6,c)+''.join(rect(x,125,7,55,c) for x in range(-50,435,37))
        return s+circ(225,44,20,'#e7bc75')+anim(far,'far')+anim(middle,'mid')+anim(rail,'near')
    if k==6: return s+circ(215,88,41,'none',f'stroke="{dim}" stroke-dasharray="3 5"')+circ(215,88,22,'none',f'stroke="{c}" stroke-width="2"')+path('M208 88h14m-7 -7v14','none',c,1)+path('M48 120Q119 144 178 101','none',dim,1.5,'stroke-dasharray="3 5"')+anim(circ(55,116,10,hot),'snap')
    if k==7:
        for j in range(3): s+=circ(160,89,18,'none',f'stroke="{c}" stroke-width="2" class="anim ripple" style="--delay:-{j*.85}s"')
        return s+circ(160,89,8,hot)+circ(160,89,3,'#f5c4a0')
    if k==8:
        blank=circ(78,71,16,'#afc1b2')+rect(107,59,99,9,'#afc1b2',4)+rect(107,76,136,7,'#afc1b2',3)+rect(65,106,191,8,'#afc1b2',4)+rect(65,122,132,7,'#afc1b2',3)
        return s+rect(43,34,235,114,'#f9f7ec',8)+blank+clip('mask',blank,anim(path('M-55 35H-13L29 145H-15Z','#e3ece0'),'sweep'))
    page=rect(159,35,91,110,'#e6c7a3')+circ(204,76,20,hot)+rows(173,111,[62,55,41],ink,6,1.5)
    return s+rect(65,40,189,111,'#98a99b',3)+rect(69,35,91,110,'#f9f5e4')+rows(82,56,[59,62,47,60,48,63,53,39],dim,7)+rect(160,35,90,110,'#c3d1b7')+txt(178,103,'B',46,c,600,'serif')+anim(page,'flip')+line(159,35,159,146,'#8b937f')

MOTION_CSS="""
.anim{animation-duration:3.6s;animation-iteration-count:infinite;animation-fill-mode:both}
.bounce{animation-name:bounce}@keyframes bounce{0%,12%{transform:translateX(0)}40%{transform:translateX(185px)}52%{transform:translateX(137px)}63%{transform:translateX(161px)}73%{transform:translateX(150px)}83%,100%{transform:translateX(153px)}}
.inertia{animation-name:inertia}@keyframes inertia{0%,12%{transform:translateX(0)}32%{transform:translateX(-98px);animation-timing-function:cubic-bezier(.12,.58,.2,1)}83%,100%{transform:translateX(-202px)}}
.linear,.ease{animation-name:travel}.linear{animation-timing-function:linear}.ease{animation-timing-function:cubic-bezier(.64,0,.36,1)}@keyframes travel{0%,12%{transform:translateX(0)}86%,100%{transform:translateX(243px)}}
.coil{animation-name:coil;transform-origin:0 0}.weight{animation-name:weight}@keyframes coil{0%,100%{transform:scaleX(1)}18%,29%{transform:scaleX(1.55)}44%{transform:scaleX(.82)}58%{transform:scaleX(1.14)}72%{transform:scaleX(.94)}85%{transform:scaleX(1.02)}}@keyframes weight{0%,100%{transform:translateX(0)}18%,29%{transform:translateX(65px)}44%{transform:translateX(-21px)}58%{transform:translateX(17px)}72%{transform:translateX(-7px)}85%{transform:translateX(2px)}}
.letter{animation-name:letter;animation-delay:var(--delay)}@keyframes letter{0%,8%{opacity:.09;transform:translateY(12px)}38%,87%{opacity:1;transform:translateY(0)}100%{opacity:.09;transform:translateY(12px)}}
.far,.mid,.near{animation-name:parallax;animation-direction:alternate;animation-timing-function:ease-in-out}.far{--dx:-10px}.mid{--dx:-26px}.near{--dx:-57px}@keyframes parallax{to{transform:translateX(var(--dx))}}
.snap{animation-name:snap}@keyframes snap{0%,10%{transform:translate(0,0)}54%{transform:translate(119px,-9px)}61%{transform:translate(160px,-28px)}68%,92%{transform:translate(160px,-28px)}}
.ripple{animation-name:ripple;animation-duration:2.55s;animation-delay:var(--delay);transform-origin:160px 89px}@keyframes ripple{from{transform:scale(.6);opacity:1}to{transform:scale(4.1);opacity:0}}
.sweep{animation-name:sweep;animation-duration:2.6s}@keyframes sweep{0%{transform:translateX(0)}78%,100%{transform:translateX(350px)}}
.flip{animation-name:flip;transform-origin:159px 0}@keyframes flip{0%,18%{transform:scaleX(1)}50%{transform:scaleX(.06)}75%,100%{transform:scaleX(-.97)}}
.logo-turn{transform-origin:89px 91px;animation-name:logoturn}@keyframes logoturn{0%,15%{transform:rotate(0)}75%,100%{transform:rotate(180deg)}}
.anim{animation-play-state:paused}body.play .anim{animation-play-state:running}
"""
STYLE_TEXT=['暗夜街景裡，青色霓虹、洋紅招牌與密集高樓營造高科技都市感。','粉紫夕陽、透視網格與古典石柱，把復古電腦美學疊在一起。','鉻銀字、軌道橢圓與閃亮星芒，重現千禧年前後的未來想像。','只留圓、細線與一個小標題，比例和空白承擔整張構圖。','波點、鋸齒與傾斜幾何互相穿插，組成活潑的裝飾圖案。','按鈕與底面用同一色，兩側柔和的亮影與暗影塑出凸起。','半透明面板讓後方色塊變模糊，邊緣的一線亮光保留玻璃厚度。','圓胖形體、柔和反光與厚實接觸影，讓介面像捏成的黏土。','以整數格拼出鳥的輪廓與高光，斜線呈現明確的階梯邊緣。','網點陰影、粗黑輪廓與擬聲字，借用大量印刷漫畫的語彙。']
def styles(k):
    if k==0:
        s=bg('#211b35')+radial('haze',[(0,'#74405e'),(100,'#211a35')],'.67','.43','.65')+bg(url('haze'))+circ(221,54,31,'#d55982')
        rng=random.Random(5)
        for x in range(-3,333,17):
            y=rng.randrange(43,127); s+=rect(x,y,15,163-y,'#34273e')
            for a in range(y+6,150,12): s+=rect(x+4,a,6,2,rng.choice(['#c85c88','#6299a1','#55364f']))
        s+=path('M0 0H67V133L104 154L0 180ZM320 1H259V125L224 143L320 169Z','#181c30')+path('M64 3V134L107 157M256 4V120L226 139','none','#63d2d8',2)+rect(37,18,30,80,'#b63e79')+''.join(txt(42,41+23*j,ch,18,'#ffccdb',800) for j,ch in enumerate('夜行區'))+txt(95,152,'夜 行',29,'#b8f3e4',700)
        return s+''.join(line(x,156,x-7,179,'#57617d',1) for x in range(68,254,17))
    if k==1:
        s=grad('sky',[(0,'#8661bd'),(64,'#ec9db7'),(100,'#f8cead')],('0%','0%','0%','100%'))+bg(url('sky'))+circ(200,62,42,'#ffd6a4')
        for i in range(5): s+=rect(152,66+i*7,94,2+i*.45,'#de99c2')
        s+=rect(0,112,320,69,'#7b69aa')+''.join(line(192,112,x,181,'#e8bada',1) for x in range(-190,585,46))+''.join(line(0,y,320,y,'#e8bada',1) for y in [118,126,139,158,178])
        s+=rect(48,63,44,93,'#e1c7d9')+''.join(rect(51+j*8,66,3,89,'#b7a0c1') for j in range(5))+rect(41,54,59,12,'#ead8e4')+rect(36,45,69,9,'#f1dfeb')+rect(41,156,58,9,'#f2d9e0')+txt(132,144,'OASIS',20,'#fff0d6',600,'serif','letter-spacing="5"')
        return s
    if k==2:
        s=radial('ice',[(0,'#e3dafa'),(100,'#99b8d2')])+bg(url('ice'))+grad('chrome',[(0,'#fafcf7'),(30,'#d4ecf4'),(44,'#607da0'),(51,'#e7fdff'),(63,'#6c7f9c'),(100,'#f6ecfc')],('0%','0%','3%','100%'))
        s+=ell(160,86,138,34,'none','stroke="#ebf8fc" stroke-width="3" transform="rotate(-17 160 86)"')+txt(23,117,'Y2K',93,url('chrome'),900,'sans-serif','font-style="italic" stroke="#637b9b" stroke-width="1.2"')
        for x,y,z in [(229,60,25),(255,35,10),(82,139,10)]: s+=path(f'M{x} {y-z}q2 {z-2} {z} {z}q-{z-2} 2 -{z} {z}q-2 -{z-2} -{z} -{z}q{z-2} -2 {z} -{z}Z','#f9ffff')
        return s
    if k==3: return bg('#ece5d4')+circ(158,62,34,'#343a38')+line(154,100,154,138,'#565b50')+txt(139,151,'Still.',10,ink,400,'serif')
    if k==4: return bg('#f4d18c')+path('M-17 143L89 10L135 144Z','#ec7f80')+group(rect(119,59,120,45,'#579eab'),'rotate(-18 160 90)')+circ(257,42,34,'#aa8eb5')+''.join(circ(20+j*12+i%2*5,15+i*13,2.3,ink) for i in range(4) for j in range(6))+path('M148 123l8-13 8 13 8-13 8 13 8-13 8 13 8-13 8 13 8-13 8 13 8-13 8 13','none',ink,4)+txt(17,165,'PLAY',20,ink,800,'sans-serif','letter-spacing="3"')
    if k==5:
        return bg('#d5dedc')+blur('shade',6)+group(rect(89,38,144,101,'#f9fffb',33)+rect(102,51,144,101,'#a2b2b2',33),extra='filter="url(#shade)"')+rect(96,45,144,101,'#d5dedc',33)+circ(168,95,25,'none','stroke="#bdccca" stroke-width="2"')+path('M162 84L177 95L162 105Z','#88a19d')
    if k==6:
        shapes=circ(115,76,53,'#ed8159')+circ(204,111,60,'#576fc1')
        pane=rect(67,38,185,103,'white',13)
        return bg('#b7a6cb')+shapes+blur('glass',8)+clip('pane',pane,bg('#b7a6cb')+group(shapes,extra='filter="url(#glass)"')+rect(67,38,185,103,'#f5e8fc',13,'opacity=".26"'))+rect(67,38,185,103,'none',13,'stroke="#f8e5f2" stroke-width="1.2"')+txt(85,111,'Glass',25,'#fff6f7',500)
    if k==7:
        s=bg('#efd4bc')+blur('shadow',5)+group(ell(166,143,78,12,'#bb9f8d'),extra='filter="url(#shadow)"')+radial('clay',[(0,'#ffa991'),(68,'#ef897c'),(100,'#c36966')],'.32','.24','.87')+radial('petal',[(0,'#fff0ae'),(100,'#e3b764')],'.3','.25','.86')
        for j in range(6):
            a=j*math.pi/3;s+=circ(round(160+math.cos(a)*32),round(89+math.sin(a)*31),25,url('clay'))
        return s+circ(159,89,24,url('petal'))+circ(152,85,2.2,ink)+circ(164,85,2.2,ink)+path('M154 92q4 4 8-1','none',ink,1.6)
    if k==8:
        s=bg('#a9b9a3')+rect(28,18,264,144,'#c9d6ac')+rect(42,132,233,6,'#667e69')
        pix=['.........bbb....','.......bbcccbb..','......bcccccwbd.','......bcccbbddd.','...bbbcceeb.....','.bbccceeeb......','bccceeebbb......','.bbbbbb.b.b.....','.......dd.dd....']
        cols={'b':'#344d52','c':'#578895','w':'#f2df9e','d':'#b77a48','e':'#9eb299'}
        for y,row in enumerate(pix):
            for x,ch in enumerate(row):
                if ch!='.': s+=rect(66+x*11,32+y*11,11,11,cols[ch])
        return s
    s=bg('#f3c643')+''.join(circ(x+(y%18==0)*4,y,2.1,'#e78d50') for x in range(0,321,10) for y in range(0,181,9))
    burst='M26 79L75 77L57 35L107 59L118 19L148 53L176 18L185 48L242 24L224 60L291 61L251 85L300 110L249 114L269 152L211 133L199 163L165 138L132 171L126 136L74 152L85 121L26 128L57 101Z'
    return s+path(burst,'#f6e9cb',ink,4)+group(txt(68,114,'POP!',62,'#d95346',900,'sans-serif',f'stroke="{ink}" stroke-width="2"'),'rotate(-8 160 90)')
