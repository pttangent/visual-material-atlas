from graphics import *

BRAND_TEXT=['把同一個浪形符號放大、縮小、裁切，仍能辨認同一品牌。','主色維持固定色值，並以一致比例延伸到卡片、標籤與包裝。','拆出標誌裡的弧線，反覆排列成可以延伸到各種版面的底紋。','浪形標誌在旋轉中維持相同輪廓；右側列出動作的三個關鍵影格。','讓招牌、標題與數字共用相同的字形特徵，維持一致的聲音。','從帶有折線與黏合片的刀模，對照折起後的紙盒體積。','讓三款包裝共用標誌位置和版式，只改變辨認口味的色帶。','固定角色的外形和五官比例，換上不同表情仍認得出是同一位。','同一則開門通知可以親切或正式，品牌用字會改變讀者感受。','反覆使用鮮明的橙色提繩，讓人看見一個物件就聯想到品牌。']
sea='#175752'; ice='#e9ecdb'; coral='#e77248'
def mark(x,y,sc=1,c=ice):
    return group(path('M-26 8C-20 8 -16 2 -13 -4C-8 -14 -1 -18 7 -15C4 -9 4 -2 10 1C15 4 21 1 27 -4C24 11 12 18 0 15C-8 13 -11 8 -12 5C-15 10 -19 14 -25 14Z',c),f'translate({x} {y}) scale({sc})')
def mascot(x,y,scale,mood=0):
    body=path('M-33 17Q-35 -8 -18 -15Q-13 -26 -3 -29Q-5 -21 -3 -18Q23 -27 29 -6L40 -1L29 5Q26 24 3 26Q-18 28 -33 17Z',sea)+path('M-25 12Q-10 1 4 9T25 11Q19 24 0 24Q-15 25 -25 12Z','#96b7a2')
    eyes=[circ(14,-8,2.7,ice),path('M9 -6q4 -7 8 -1','none',ice,2.6),ell(14,-8,3.4,4.4,ice)][mood]
    return group(body+eyes+path('M29 -6L40 -1L29 2Z',coral),f'translate({x} {y}) scale({scale})')
def brands(k):
    s=bg(ice)
    if k==0: return bg(sea)+mark(82,78,1.8)+rect(147,22,66,65,ice,4)+mark(179,55,.82,sea)+rect(222,22,72,65,coral,4)+mark(258,55,.38,sea)+clip('cut',rect(149,96,145,63,'white',4),rect(149,96,145,63,sea)+mark(221,131,3))+txt(36,143,'T I D E',21,ice,700)
    if k==1:
        return s+rect(24,24,117,130,sea)+mark(79,71,1.3)+txt(35,140,'#175752',14,ice,600,'monospace')+group(rect(0,0,67,78,coral,2)+rect(0,49,67,29,sea)+mark(34,32,.6,sea),'translate(170 35) rotate(-10)')+group(rect(0,0,55,92,sea,4)+circ(28,11,3,ice)+mark(28,53,.55),'translate(246 45) rotate(8)')
    if k==2:
        waves=''
        for j in range(7):
            for i in range(8): waves+=path(f'M{i*32-10} {j*17}q9 0 15 -9q1 13 17 9','none',sea,2)
        return s+mark(60,76,1.5,sea)+line(28,123,94,123,coral,2)+clip('pattern',rect(119,18,178,144,'white'),rect(119,18,178,144,'#a6c7ae')+group(waves,'translate(120 41) rotate(-9)'))
    if k==3:
        return s+circ(89,91,52,sea)+anim_mark()+line(152,90,285,90,'#b3c2ae')+''.join(circ(169+i*51,90,22,'#c5d5c3')+group(mark(169+i*51,90,.57,sea),f'rotate({i*90} {169+i*51} 90)') for i in range(3))
    if k==4: return s+txt(17,91,'Tide',88,sea,800,'Georgia,serif', 'font-style="italic"')+line(19,104,299,104,sea)+txt(22,142,'Aa Gg Rr',28,sea,700,'Georgia,serif','font-style="italic"')+txt(201,141,'01234',25,sea,700,'Georgia,serif','font-style="italic"')
    if k==5:
        net=path('M16 70L21 62H29V42L34 37H54L59 42V62H84V41H113V62H139L151 69V98L139 106H114V125H84V106H59V127H29V106H21L16 99Z','#c7d5b8',sea,1.4)
        for x in [29,59,84,114,139]: net+=line(x,62,x,106,sea,1,'stroke-dasharray="3 3"')
        net+=line(29,62,139,62,sea,1,'stroke-dasharray="3 3"')+line(29,106,139,106,sea,1,'stroke-dasharray="3 3"')+mark(99,84,.38,sea)
        return s+net+path('M158 84h20m-5-4 5 4-5 4','none',sea,1.5)+path('M190 58L235 38L279 55L236 77Z','#b9cdb4')+path('M190 58L236 77V140L190 119Z',sea)+path('M236 77L279 55V118L236 140Z','#78a48e')+mark(212,94,.55)
    if k==6:
        for j,c in enumerate([coral,'#d6b951','#81aebb']):
            x=45+j*81;s+=rect(x,41,59,95,'#f8f3df',3,f'stroke="{sea}"')+rect(x,104,59,32,c)+mark(x+29,63,.63,sea)+txt(x+9,90,'TIDE',15,sea,700)+txt(x+8,125,['柑橘','柚子','海鹽'][j],12,sea)
        return s+line(29,138,289,138,sea,2)
    if k==7: return s+mascot(86,89,1.6,0)+mascot(218,55,.85,1)+mascot(234,121,.85,2)
    if k==8: return s+rect(22,24,256,62,sea,12)+path('M41 80L37 98L68 81Z',sea)+txt(39,47,'親切',12,'#b9d5c1')+txt(39,73,'早安，進來坐坐！',19,ice,650)+rect(67,103,233,53,'#cbdac6',10)+txt(81,121,'正式',11,sea)+txt(81,144,'本店現已營業。',17,sea,600)
    rope=path('M0 0C-21 -42 26 -49 15 -9L8 8','none',coral,6,'stroke-linecap="round"')
    return s+group(rect(-22,0,72,85,sea,4)+rope+mark(13,48,.62),'translate(66 70) rotate(-8)')+group(rect(-19,0,50,61,'#adc5aa',4)+rope,'translate(178 86) rotate(8) scale(.9)')+group(ell(0,27,26,23,sea)+rope,'translate(255 86) scale(.78)')
def anim_mark(): return group(mark(89,91,1.2),extra='class="anim logo-turn"')

SPACE_TEXT=['拆模後保留對拉螺栓孔和模板分縫，牆面可直接讀出澆置方式。','連續薄塗層包覆牆地，抹刀留下細微雲紋，轉角也能無縫銜接。','沉積形成的長孔洞順著層理分布，石面可見不規則的深淺凹穴。','等距木條在側光下形成明暗交替的節奏，縫隙透露後方空間。','不同顏色的土分層夯實，牆面留下微微起伏的水平壓實帶。','規律排列的圓孔穿透板面，後方的亮色會從孔洞露出。','不同色澤與大小的石粒嵌在基底中，磨平後形成連續剖面。','弧牆的明暗沿曲率連續變化，弧頂與地面投影交代牆體厚度。','拋光鋼板映出周遭格窗，板面的彎折讓鏡中的直線改變方向。','屋頂開口引入日光，光沿井壁下行，在地面形成明亮的梯形。']
def spaces(k):
    if k==0:
        s=grad('cement',[(0,'#c4c0b4'),(100,'#989b93')])+bg(url('cement'))+grain('.035','.23')
        for x in [22,147,272]:
            s+=line(x,0,x,180,'#787c75',1)+line(x+1.5,0,x+1.5,180,'#d1cebf',1)
            for dx in [18,106]:
                for y in [30,81,127,177]: s+=circ(x+dx,y,2.5,'#777970')+path(f'M{x+dx-2} {y+1}q2 3.3 4 0','none','#d6d2c3',.7)
        return s+line(0,103,320,103,'#80847b')+line(0,105,320,105,'#c4c2b8')
    if k==1: return grad('plaster',[(0,'#ccc2ae'),(49,'#b6ab99'),(100,'#dbcbb7')])+bg(url('plaster'))+path('M0 0H103V133L0 169Z','#c9beac')+path('M103 133L320 117V180H0V169Z','#d8ccb8')+grain('.025 .07','.25')+path('M166 92q34 -18 70 -22m-56 30q45 -20 69 -22','none','#d1c5b2',1.3)
    if k==2:
        s=bg('#d3ba93')+grain('.018 .21','.38'); rng=random.Random(93)
        for band in [22,48,82,105,139,165]:
            for j in range(rng.randint(15,29)):
                x=rng.randrange(320); y=band+rng.gauss(0,3.8); w=rng.uniform(1,13); h=rng.uniform(.7,3.1)
                s+=path(f'M{x:.1f} {y:.1f}q{w*.4:.1f} {-h:.1f} {w:.1f} {-h*.7:.1f}q{-w*.15:.1f} {h*1.7:.1f} {-w:.1f} {h:.1f}Z',rng.choice(['#ac9373','#a88f6f','#b59b78']))
        return s
    if k==3:
        s=grad('wood',[(0,'#ac7751'),(28,'#cd9f73'),(85,'#b78960'),(100,'#8f664b')],('0%','0%','100%','0%'))+bg('#36413b')
        for j in range(-1,13):
            x=j*29;s+=path(f'M{x} 0h15v180h-15Z',url('wood'))+path(f'M{x+15} 0l6 -4v180l-6 4Z','#76573e')+path(f'M{x+6} 0q4 39 0 69t1 111m5-181q-3 35 0 57','none','#8e6c48',.65)
        return s+grain('.1 .6','.1')
    if k==4:
        s=bg('#c19270'); rng=random.Random(11); offset=-15
        for j in range(15):
            h=rng.randrange(6,22); pts=[(-10,offset)]
            for x in range(0,347,15): pts.append((x,offset+math.sin(x/70+j)*2.8+rng.random()*2))
            pts.extend([(345,offset+h+7),(-10,offset+h+7)])
            s+=poly(pts,['#a87455','#c68e64','#cb9c72','#b98360','#d5a981','#b38d6e'][j%6]); offset+=h
        return s+grain('.34 .68','.26')
    if k==5:
        s=grad('metal',[(0,'#c5ccbc'),(50,'#9ea899'),(100,'#6b7771')])+bg(url('metal'))
        for j,y in enumerate(range(-4,194,18)):
            for x in range(-10,335,22):
                X=x+(j%2)*11
                c='#b88850' if X>180+(y-80)*.48 else '#36433e'
                s+=circ(X,y,6.3,'#d6d9c8')+circ(X,y-.9,5.8,c)+path(f'M{X-5} {y}q1 -8 9 -4','none','#51605a',1.1)
        return s
    if k==6:
        s=bg('#e4d5c1'); rng=random.Random(17)
        for j in range(340):
            x,y=rng.uniform(-4,324),rng.uniform(-4,184); size=rng.uniform(1.4,7.1); angle=rng.random()*6.28; n=rng.choice([3,4,5,6])
            pts=[(x+size*math.cos(angle+i*6.28/n)*rng.uniform(.6,1.2),y+size*.72*math.sin(angle+i*6.28/n)) for i in range(n)]
            s+=poly(pts,rng.choice(['#67574e','#ab7056','#9dada0','#c1aa8f','#f8efda','#7d7971']))
        return s+grain('.7','.07')
    if k==7: return bg('#c9b49c')+path('M0 140L320 97V180H0Z','#d5c5a8')+ell(171,139,100,17,'#ae9f84')+grad('wall',[(0,'#ac8064'),(30,'#e4c5a0'),(62,'#c9a280'),(100,'#8c6d5a')],('0%','0%','100%','0%'))+path('M42 71Q90 25 180 34T284 16V105Q265 143 186 127T42 157Z',url('wall'))+path('M42 71Q90 25 180 34T284 16L277 12Q254 38 180 26T35 65Z','#ecd2b0')+path('M35 65L42 71V157L35 151Z','#a68267')+grain('.5','.09')
    if k==8:
        s=grad('steel',[(0,'#73858a'),(20,'#d6dfd7'),(36,'#6b8185'),(53,'#f4edd5'),(73,'#a5b7b9'),(100,'#455f66')],('0%','0%','96%','16%'))+bg(url('steel'))
        for y in [-13,28,77,135]: s+=path(f'M-6 {y}L135 {y+13}Q170 {y+10} 188 {y-6}L325 {y-25}','none','#e6e7d9',7)
        for x in [35,82,137,186,232,286]: s+=path(f'M{x} -3Q{x-9} 50 {x+1} 93T{x+2} 184','none','#758c91',3)
        return s+path('M159 0Q175 73 166 180','none','#475d60',1.5)
    return bg('#675e51')+path('M0 0H320L241 38L128 54Z','#a89b80')+path('M86 0H249L217 35L151 40Z','#c8e2e0')+path('M0 0L128 54V142L0 180Z','#938874')+path('M128 54L241 38V130L128 142Z','#b3a48a')+path('M241 38L320 0V180L241 130Z','#817967')+path('M0 180L128 142L241 130L320 180Z','#ab9c81')+path('M151 49L215 40L197 134L132 143Z','#dfd0a8')+path('M132 143L197 134L240 149L156 164Z','#f6e5b7')+grain('.3','.09')
