from graphics import *

DATA_TEXT=['把每月來客數標在相同刻度上再連線，斜率顯示增減的速度。','以同一條零基線比較三種材料的樣本數，柱長直接對應數量。','整個圓代表全部樣本，三塊扇形的面積分別對應 50%、30%、20%。','把各時段的使用量映成色階，越深的格子表示數值越高。','帶寬代表數量，兩個來源分流至兩個去向，各節點收支相等。','把五個同尺度評分放在放射軸上，連成的輪廓顯示各項強弱。','按實際月份間距排列里程碑，點與點的距離也代表經過的時間。','從瀏覽到加入購物車再到成交，每層寬度表示該階段剩餘的人數。','依詞頻調整字級，同一組文字中出現最多次的詞會最大。','指針把目前完成率定位在 0 到 100 的半圓刻度上。']
dc='#185c69'; lc='#85b4ac'; hot='#d57947'; muted='#65746d'; rule='#c3cabc'
def title(st): return txt(17,24,st,13,ink,650)
def axis(st,x,y,anchor='middle',size=11): return txt(x,y,st,size,muted,500,'sans-serif',f'text-anchor="{anchor}"')
def data(k):
    s=bg('#edf0e4')
    if k==0:
        s+=title('每月來客數（人）')
        for j,v in enumerate([0,40,80]): y=143-j*48;s+=line(42,y,298,y,rule)+axis(v,33,y+3,'end')
        vals=[30,46,39,63,49,76]; pts=[(48+48*j,143-1.2*v) for j,v in enumerate(vals)]
        s+=path('M'+'L'.join(f'{x} {y:.1f}' for x,y in pts),'none',dc,2.8)
        for j,(x,y) in enumerate(pts): s+=circ(x,y,3.8,dc)+axis(str(j+1)+'月',x,163)
        return s
    if k==1:
        s+=title('材料樣本數（件）')
        for j,v in enumerate([0,20,40]): y=142-j*44;s+=line(40,y,299,y,rule)+axis(v,30,y+3,'end')
        for i,(label,v) in enumerate([('金屬',42),('木材',29),('玻璃',18)]):
            x=64+i*84;s+=rect(x,142-v*2.2,39,v*2.2,[dc,lc,hot][i])+axis(v,x+19,136-v*2.2)+axis(label,x+19,161)
        return s
    if k==2:
        s+=title('樣本組成'); angle=-math.pi/2
        for i,(label,frac,c) in enumerate([('金屬',.5,dc),('木材',.3,lc),('玻璃',.2,hot)]):
            a=angle+frac*2*math.pi
            dot=lambda t:f'{97+58*math.cos(t):.2f} {100+58*math.sin(t):.2f}'
            s+=path(f'M97 100L{dot(angle)}A58 58 0 0 1 {dot(a)}Z',c,'#edf0e4',1.5)+rect(191,56+33*i,13,13,c)+txt(213,68+33*i,f'{label}  {round(frac*100)}%',14,ink)
            angle=a
        return s
    if k==3:
        vals=[[1,2,4,3,2,1],[1,3,5,4,3,2],[2,4,5,5,2,1],[1,2,3,4,4,2]]; cols=['#d9e4d5','#bdd3c3','#90b7a5','#558e80',dc]
        s+=title('工作室使用量（人）')
        for j,row in enumerate(vals):
            s+=axis(['一','二','三','四'][j],35,64+j*21)
            for i,v in enumerate(row): s+=rect(49+i*36,51+j*21,32,17,cols[v-1],2)
        for i,h in enumerate([8,10,12,14,16,18]): s+=axis(f'{h}時',65+i*36,148,size=10)
        for j,c in enumerate(cols): s+=rect(207+j*13,160,11,7,c)
        return s+axis(1,199,168,size=9)+axis(5,279,168,size=9)
    if k==4:
        s+=title('材料去向（件）')
        # Each unit corresponds to 1 vertical pixel at both endpoints.
        for a,b,h,c in [(49,49,40,dc),(89,120,20,dc),(128,89,10,hot),(138,140,20,hot)]:
            s+=path(f'M66 {a}C150 {a} 176 {b} 250 {b}V{b+h}C176 {b+h} 150 {a+h} 66 {a+h}Z',c,extra='opacity=".63"')
        return s+rect(59,49,7,60,dc)+rect(59,128,7,30,hot)+rect(250,49,7,50,dc)+rect(250,120,7,40,hot)+axis('新料 60',54,82,'end')+axis('餘料 30',54,147,'end')+axis('製品 50',263,78,'start')+axis('原型 40',263,144,'start')
    if k==5:
        s+=title('材料評分（滿分 5）')
        def pt(i,v): a=i*2*math.pi/5-math.pi/2;return (160+v*math.cos(a),100+v*math.sin(a))
        for r in [11,22,33,44,55]: s+=poly([pt(i,r) for i in range(5)],'none',rule)
        for i,st in enumerate(['耐熱','耐磨','剛性','輕量','韌性']):
            x,y=pt(i,55);s+=line(160,100,x,y,rule);X,Y=pt(i,72);s+=axis(st,X,Y+4)
        pts=[pt(i,v*11) for i,v in enumerate([4,5,3,2,4])]
        return s+poly(pts,'#85b4ac99',dc,2)+''.join(circ(round(x,1),round(y,1),3,dc) for x,y in pts)
    if k==6:
        s+=title('設計流程（月）')+line(38,95,283,95,dc,2)
        for i,(m,st) in enumerate([(1,'調研'),(2,'草圖'),(4,'原型'),(7,'發表')]):
            x=38+(m-1)*40; top=i%2==0;y=64 if top else 127
            s+=line(x,95,x,y,lc)+circ(x,95,5,hot if i==3 else dc)+axis(st,x,y-5 if top else y+12)+axis(f'{m}月',x,114 if top else 83)
        return s
    if k==7:
        s+=title('購物流程（人）')
        for i,(w,v,st) in enumerate([(188,'1,000','瀏覽'),(94,'500','加購'),(38,'200','成交')]):
            y=47+i*39;s+=rect(119-w/2,y,w,30,[dc,'#4d8c83',hot][i],3)+txt(221,y+20,st,13,ink)+txt(302,y+20,v,13,ink,700,'monospace','text-anchor="end"')
        return s
    if k==8:
        s+=title('訪談用詞頻率')+axis('字級 ∝ 次數',300,24,'end',10)
        for st,x,y,count,c in [('觸感',36,110,24,dc),('溫潤',147,88,17,hot),('細緻',150,121,13,dc),('耐用',218,106,10,'#698771'),('輕盈',65,136,8,muted),('柔和',94,57,7,muted),('光澤',218,137,6,muted)]:
            s+=f'<g><title>{st}：{count} 次</title>'+txt(x,y,st,count*2,c,700)+'</g>'
        return s
    s+=title('本期完成率')
    for j,c in enumerate(['#bad1c0','#77a99b',dc]):
        a=math.pi-j*math.pi/3; b=a-math.pi/3
        xy=lambda t:f'{160+80*math.cos(t):.2f} {126-80*math.sin(t):.2f}'
        s+=path(f'M{xy(a)}A80 80 0 0 1 {xy(b)}','none',c,13)
    a=math.pi*(1-.72);s+=line(160,126,160+65*math.cos(a),126-65*math.sin(a),ink,3)+circ(160,126,6,ink)
    return s+axis('0',78,149)+axis('100',240,149)+txt(160,159,'72%',23,dc,700,'monospace','text-anchor="middle"')

AI_TEXT=['把「橙喙、藍鳥、側身」寫成提示，右側圖示逐一呈現這些特徵。','以既有鳥圖作為輸入，再用文字指定黃昏，保留主體並改變天色。','遮罩只選中鳥翼；重繪後，翅膀變暖色，周圍構圖維持原樣。','固定原圖邊界內的鳥，向左右補出相連的樹枝、山景與天空。','保留鳥與樹枝的位置，把平塗色塊轉成版畫般的斜線刻痕。','改變背景與姿勢時，保留角色的藍背、白頰與橙喙作為辨識線索。','以輪廓控制圖約束位置與姿勢，輸出沿著相同鳥形生成細節。','把小型可訓練權重接到基礎模型，讓輸出學到指定的織紋風格。','加入「文字、浮水印」作為排除條件，引導生成較乾淨的畫面。','模型、提示與參數固定時，重用同一種子可重現同樣的構圖。']
def bird(x,y,sc=1,mode='normal',wing=None):
    shape='M-34 12L-18 5Q-13 -4 -2 -8Q3 -23 16 -19Q29 -16 27 -2Q23 12 7 17Q-5 22 -17 15L-34 20Z'
    wshape='M-23 12Q-12 -5 8 -4Q3 9 -13 15Z'
    if mode=='edge': body=path(shape,'none',dc,1.2)+path(wshape,'none',dc,1)+path('M27 -6L40 -3L26 -1Z','none',dc)+circ(19,-10,1.6,dc)
    else:
        body=path(shape,'#327989')+path('M-16 12Q-3 3 9 5Q18 9 25 -2Q23 12 7 17Q-5 22 -17 15Z','#e5d8ad')+path(wshape,wing or '#204d6a')+path('M27 -6L40 -3L26 -1Z','#dc7845')+path('M11 -9Q16 -4 24 -8Q22 1 14 0Z','#f5eacd')+circ(20,-11,1.8,ink)
        if mode=='etch': body+=clip('feather',path(shape,'white'),''.join(line(t,-28,t-20,24,'#e3e4c8',.85) for t in range(-40,65,4)))
        if mode=='weave': body+=clip('thread',path(shape,'white'),grid(-36,-24,68,52,4,4,'#e0cb93',.7))
    return group(body+path('M1 16l-2 7m9-8-1 7','none',ink,1.3),f'translate({x} {y}) scale({sc})')
def scene(x,y,w,h,theme='day',mode='normal',wing=None,shift=0,flip=False):
    id=f'p{x}_{y}'.replace('.','_')
    sky,mtn,fore,sun={'day':('#e4cba2','#99ac99','#829786','#f2d99c'),'dusk':('#b5a6b4','#8d879e','#647889','#e8ac80'),'night':('#8ba4b5','#758c96','#617b80','#ddd6a6')}[theme]
    scene=rect(0,0,120,85,sky)+circ(92+shift,16,10,sun)+path('M0 55Q20 37 42 48T86 46T123 44V86H0Z',mtn)+path('M0 67Q26 53 54 65T120 59V86H0Z',fore)+path('M-3 72Q56 51 123 63','none','#655b47',3)
    scene+=group(bird(61+shift,43,.72,mode,wing),'translate(120 0) scale(-1 1)' if flip else '')
    if mode=='etch': scene+=group(''.join(line(t,83,t+15,66,'#e0daba',.7) for t in range(-10,130,4)),extra='opacity=".7"')
    return group(clip(id,rect(0,0,120,85,'white',3),scene),f'translate({x} {y}) scale({w/120:.4f} {h/85:.4f})')
def tag(x,y,st): return txt(x,y,st,12,dc,650)
def arrow(x,y): return path(f'M{x} {y}h23m-6 -5 6 5-6 5','none',dc,1.6)
def ai(k):
    s=bg('#eff0e3')
    if k==0: return s+rect(13,48,113,82,'#dbe4d6',7)+tag(24,69,'提示詞')+txt(24,92,'橙喙、藍鳥',15,ink,600)+txt(24,114,'側身棲枝',15,ink,600)+arrow(133,89)+scene(166,37,140,105)
    if k==1: return s+scene(13,45,116,84)+arrow(144,87)+scene(189,45,116,84,'dusk')+tag(14,149,'輸入圖')+tag(188,149,'＋ 黃昏')
    if k==2:
        wing=group(path('M-23 12Q-12 -5 8 -4Q3 9 -13 15Z','#ff8a92','#fcf4da',1.8,'stroke-dasharray="3 2"'), 'translate(79 88) scale(.78)')
        return s+scene(13,42,130,91)+wing+arrow(149,86)+scene(182,42,126,91,wing='#b35f43')+tag(14,153,'選取鳥翼')+tag(181,153,'重繪結果')
    if k==3:
        # The centre crop and both extensions share one coordinate system.
        wide=rect(13,23,294,126,'#e4cba2')+circ(197,44,12,'#f2d99c')
        wide+=path('M13 110Q38 79 70 91T130 89T200 78T269 83T307 74V149H13Z','#99ac99')
        wide+=path('M13 119Q52 99 104 112T186 106T255 110T307 101V149H13Z','#829786')
        wide+=path('M12 142Q72 113 129 112T230 112Q267 110 309 91M228 112Q256 99 263 83','none','#655b47',3)
        s+=clip('wide',rect(13,23,294,126,'white',3),wide+bird(159,88,1.05))
        s+=rect(94,22,123,128,'none',0,'stroke="#fff7d8" stroke-width="2" stroke-dasharray="5 3"')+path('M75 84H25l8-5m-8 5 8 5M233 84h59l-8-5m8 5-8 5','none','#fff6de',2)
        return s+tag(130,169,'原圖範圍')
    if k==4: return s+scene(12,42,126,93)+arrow(148,88)+scene(180,42,127,93,'day','etch')+tag(13,155,'平塗')+tag(180,155,'線刻版畫')
    if k==5:
        for j,theme in enumerate(['day','dusk','night']): s+=scene(9+j*103,47,96,77,theme,shift=(j-1)*7,flip=j==1)
        return s+tag(56,149,'同一角色・藍背／白頰／橙喙')
    if k==6:
        s+=rect(13,43,127,91,'#dae6dc',3)+group(bird(61,43,.72,'edge')+path('M-3 72Q56 51 123 63','none',dc), 'translate(13 43) scale(1.058 1.07)')+arrow(148,87)+scene(181,43,126,91)
        return s+tag(13,154,'邊緣控制圖')+tag(181,154,'生成結果')
    if k==7:
        return s+rect(14,75,112,54,dc,4)+txt(29,108,'基礎模型',18,paper,650)+rect(34,25,94,30,'#c7b48b',4)+txt(44,45,'LoRA 織紋',13,ink,650)+path('M80 55v19','none',dc,1.5)+arrow(140,101)+scene(177,60,130,89,'day','weave')
    if k==8: return s+scene(12,44,124,88)+group(txt(26,98,'SAMPLE',18,'#fbefd5',750), 'rotate(-12 70 90)')+arrow(148,90)+scene(181,44,124,88)+tag(14,153,'原始示意')+tag(180,153,'排除：文字、浮水印')
    return s+scene(15,36,133,94)+scene(173,36,133,94)+tag(26,153,'種子 2831')+tag(185,153,'種子 2831')+txt(154,88,'=',16,dc,650)
