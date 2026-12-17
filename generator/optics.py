from graphics import *

LIGHT_TEXT = [
'光從斜上方打來，背光側眼下留下一塊倒三角亮面。','光從正面上方落下，鼻下出現左右對稱的蝶形陰影。','把光放在頭像後方，亮線便沿著髮際與肩線勾出輪廓。','亮面從深暗背景浮現，臉部的明暗交界像切面一樣清楚。','空氣中的懸浮微粒散射側光，讓穿過頭像前方的光束顯形。','曲面折射的光匯聚成亮紋，像池底晃動的光網。','視線越貼近表面，反射越強，正面的暗色向邊緣轉亮。','大面積光源讓亮部緩慢過渡到陰影，幾乎看不到硬邊。','強光照亮背景，遮住光源的頭像只留下深色外形。','光線難以進入唇下、頸側與底座接縫，這些地方會格外暗。']
face='M126 66C124 45 135 22 161 22C187 21 202 40 200 65L195 89Q193 106 181 120L169 131Q161 136 153 132L140 123Q128 111 124 90Z'
torso='M147 114L145 130Q138 136 117 141L96 148Q88 152 84 162L82 168H237L234 158Q231 151 220 147L186 136Q180 133 179 125L181 113Z'
def lighting(k):
    # Studio model has a brow ridge, nose bridge, two cheek planes and a cast base.
    palettes=[
    ('#352d28','#1d1919','#f7d3a0','#a97750','#281e1d'),('#5b4b46','#302c31','#ffe1b2','#ae806c','#463238'),
    ('#567981','#152d39','#273b45','#1c292e','#0d171e'),('#2c302e','#0e1518','#fae3b5','#927451','#13191b'),
    ('#486368','#1d333b','#bed0bd','#648285','#293f46'),('#4b8c8f','#183a4d','#a9dad0','#588f97','#2f566b'),
    ('#586275','#272d3a','#23324c','#394e66','#b7dcdf'),('#ccb4aa','#967e81','#ffe9d6','#e1beb2','#ad8f90'),
    ('#ffcf8e','#e78354','#202d34','#202d34','#202d34'),('#d0c5b2','#a89e8d','#f6eddb','#d9cdb5','#9c9181')]
    a,b,lit,mid,dark=palettes[k]
    s=radial('room',[(0,a),(100,b)],'.45','.35','.85')+bg(url('room'))
    if k==8: s+=circ(161,84,72,'#ffe9a9')
    if k==4: s+=group(path('M-20 -4L46 -8L282 180H170Z','#bdc498')+path('M56 -4H68L304 179H280Z','#cbd0ac'),extra='opacity=".26"')+group(dots(8,96,'#dce7ca',radii=(.4,1.1)),extra='opacity=".58"')
    if k==5:
        s+='<defs><filter id="water" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".026 .032" numOctaves="2" seed="5" result="waves"/><feDisplacementMap in="SourceGraphic" in2="waves" scale="28" xChannelSelector="R" yChannelSelector="G"/></filter></defs>'
        net=''.join(path(f'M-25 {i} Q15 {i-20} 47 {i}T120 {i}T190 {i-5}T268 {i+5}T340 {i}', 'none','#dcf9dc',1.9) for i in range(-20,215,24))
        net+=''.join(path(f'M{i} -15 Q{i+25} 23 {i-2} 51T{i+2} 110T{i-3} 194','none','#bbe8d6',1.1) for i in range(-16,340,42))
        net=group(net,extra='filter="url(#water)"')
        s+=group(net,'rotate(-13 160 90)',extra='opacity=".22"')
    s+=ell(165,171,91,5,b,extra='opacity=".7"')
    if k in (1,7,9,6):
        cols=[(0,lit),(57,mid),(100,dark)]
        if k==6: cols=[(0,lit),(72,lit),(91,mid),(100,dark)]
        s+=radial('skin',cols,'.52' if k!=7 else '.36','.16' if k==1 else '.42','.52' if k==6 else '.76')
    else:
        cols=[(0,lit),(32,mid),(51,dark),(100,dark)] if k in (0,3) else [(0,lit),(55,mid),(100,dark)]
        if k==3: cols=[(0,lit),(39,lit),(47,mid),(51,dark),(100,dark)]
        s+=grad('skin',cols,('0%','15%','100%','52%'))
    silhouette=k==8
    s+=path(torso,url('skin'))+path(face,url('skin'))
    if not silhouette:
        # Sculpted features use soft tonal fields and share the lighting palette.
        s+=ell(125.8,81.5,3.7,8.1,mid)+ell(197,81,3.4,7.7,dark)
        ambient=.38 if k in (7,9) else .66
        def tone(d,color,opacity,soft=False):
            attr=f'opacity="{opacity:.2f}"'+(' filter="url(#model)"' if soft else '')
            return path(d,color,extra=attr)
        s+=blur('model',1.35)
        s+=tone('M132 68Q140 60 152 65L156 70Q150 67 144 68L134 73Z',lit,ambient*.39,True)
        s+=tone('M168 70Q177 57 188 66L192 71Q178 66 168 74Z',lit,ambient*(.18 if k in (0,2,3) else .49),True)
        for x,socket in [(0,1),(35,.22 if k in (0,2,3) else .86)]:
            eye=tone('M132 73Q142 66 153 73L153 77Q145 84 136 80Z',dark,ambient*.7,True)
            eye+=tone('M134 76Q142 68 152 74L149 76Q141 74 135 78Z',mid,ambient*.9)
            eye+=path('M135 77Q143 73 151 76','none',dark,1.05,extra='opacity=".83"')
            eye+=tone('M135 79Q144 77 151 78Q145 82 138 81Z',lit,ambient*.43,True)
            s+=group(eye,f'translate({x} 0)',extra=f'opacity="{socket}"')
        if k==0:
            s+=tone('M168 80Q176 79 184 82Q181 86 172 94Q169 90 168 80Z',lit,.84,True)
        s+=tone('M128 84Q135 79 147 84L144 89L134 95Z',lit,ambient*.38,True)
        s+=tone('M132 96Q143 93 150 87Q146 101 137 105Z',mid,ambient*.28,True)
        nose_lit=lit if k not in (2,6) else mid
        s+=tone('M157 69Q160 66 162 73L162 86Q166 91 165 94Q158 97 153 92Q157 81 157 69Z',nose_lit,ambient*.78,True)
        s+=tone('M162 71Q166 82 166 87Q171 91 168 94Q165 96 162 95Q167 92 163 88Z',dark,ambient*.82,True)
        s+=tone('M153 92Q155 89 158 93Q160 95 163 93Q166 90 168 93Q166 96 162 96Q158 98 153 94Z',dark,ambient*.86)
        if k==1:
            s+=tone('M153 95Q157 93 160 96Q164 93 168 95L165 99L162 98L160 100L157 98L155 99Z',dark,.8,True)
        s+=tone('M147 105Q151 102 156 101Q159 101 160 103Q162 101 165 102L173 105Q165 105 160 106Q154 104 147 105Z',dark,ambient*.66)
        s+=tone('M149 106Q158 108 170 105Q164 112 156 109Z',mid,ambient*.92)
        s+=tone('M152 111Q160 113 169 109L165 114Q158 116 152 113Z',dark,ambient*.55,True)
        s+=tone('M148 118Q156 114 166 116L170 119Q160 127 153 123Z',lit,ambient*(.13 if k in (0,2,3) else .48),True)
        s+=tone('M142 130Q152 136 164 134Q157 142 145 141Z',dark,ambient*.35,True)
        s+=path('M105 153Q123 146 145 151M174 149Q188 145 208 148','none',mid,1.4,extra='opacity=".38" filter="url(#model)"')
        if k==2:
            rim='M84 162Q87 151 103 147L136 137M126 67C124 43 139 22 160 22Q186 19 197 46M199 63L194 91Q191 109 179 122M183 134L220 147Q232 151 235 162'
            s+=path(rim,'none','#e0cba2',3.4,extra='opacity=".56" filter="url(#model)"')+path(rim,'none','#fff0be',1.65)
        if k==6: s+=path('M127 61Q129 28 156 25M198 63Q198 107 170 128M91 156Q99 147 129 141','none','#c9e4e7',1.8)
        if k==9: s+=blur('oc',2.1)+group(path('M142 120Q158 139 179 119Q167 145 146 132Z','#766f69')+path('M148 108Q160 112 172 107','none','#766f69',2)+ell(160,168,74,2.5,'#706b62'),extra='filter="url(#oc)"')
        if k==5: s+=clip('cast',path(face,'white')+path(torso,'white'),group(net,'rotate(-19 160 90) translate(4 3)',extra='opacity=".76"'))
    s+=rect(81,167,157,4,dark)+grain('.76','.065')
    return s

MATERIAL_TEXT=['鋁件經陽極氧化與染色後仍透出金屬反光，圓柱的亮帶沿弧面延伸。','單向研磨留下密集細線，反光沿同一個方向拉長。','刀具切出的窄斜面比兩旁更亮，把零件邊界勾成一圈。','細小顆粒均勻衝擊表面，把尖銳的高光散成細緻霧面。','真空沉積形成薄膜；這塊干涉色鍍層在弧面上從紫色轉向金綠。','玻璃質釉層在碗沿反射出清楚的窗光，凹處的釉色更深。','平行的玻璃凸紋把後方圓形切成一條條錯位的折射帶。','玻璃面散射光線，後方圓形進入玻璃範圍後輪廓變得模糊。','流體表面連成圓潤起伏，把周圍明暗映成扭曲的鏡面條帶。','柔和的大圓角配合低反光與密集微粒，傳達乾爽的觸感。']
def materials(k):
    if k==0:
        s=bg('#bdc4bc')+grad('alu',[(0,'#163f45'),(23,'#287d7a'),(41,'#9bcab8'),(61,'#508e82'),(100,'#163f44')],('0%','0%','100%','0%'))
        body=''
        for x,y in [(69,55),(113,36),(157,18),(201,0)]:
            body+=rect(x,y,42,155,url('alu'))+ell(x+21,y,21,8,'#9fbeb0')+ell(x+21,y,15,5,'#34675f')+ell(x+21,y+2,13,3,'#1e534d')
        return s+group(body,'rotate(22 160 90)')+grain('.75','.09')
    if k==1:
        rng=random.Random(22)
        s=grad('sheet',[(0,'#4d5a60'),(22,'#899498'),(43,'#e5e8dd'),(62,'#a7b0b0'),(84,'#5c676c'),(100,'#8a9798')])+bg(url('sheet'))
        for c,op in [('#fff','.38'),('#283439','.3')]:
            lines=''
            for _ in range(670):
                length=rng.randrange(20,180)
                lines+=f'M{rng.randrange(-90,312)} {rng.randrange(-30,223)}l{length} {-length*.17+rng.uniform(-.5,.5):.2f}'
            s+=path(lines,'none',c,.36,extra=f'opacity="{op}"')
        return s
    if k==2:
        s=bg('#253136')+grad('edge',[(0,'#e4f0ee'),(28,'#73898e'),(52,'#f7fcf3'),(77,'#596b73'),(100,'#bcc5bc')])
        for x,y in [(-102,82),(65,38),(232,-6)]:
            s+=group(path('M0 22L22 0H141L163 22V116L141 138H22L0 116Z',url('edge'))+path('M7 24L25 7H138L156 25V113L137 131H25L7 112Z','#495b61')+circ(122,37,15,url('edge'))+circ(122,37,10,'#1b292f'),'translate(%s %s) rotate(-11)'%(x,y))
        return s+grain('.7','.07')
    if k==3:
        return radial('sand',[(0,'#ccc6ba'),(60,'#9d9a90'),(100,'#737770')],'.23','.24','.85')+bg(url('sand'))+grain('.82','.53')+group(dots(4,370,'#f8f1e1',radii=(.25,.65))+dots(5,350,'#4b504d',radii=(.2,.6)),extra='opacity=".5"')
    if k==4:
        s=bg('#332f43')+grad('film',[(0,'#252e42'),(14,'#82578e'),(30,'#dfa8cd'),(42,'#7963b0'),(55,'#45979d'),(72,'#d6d3a1'),(86,'#ba856b'),(100,'#534568')],('0%','100%','86%','0%'))
        for x,y in [(30,85),(127,45),(224,5)]:
            s+=group(ell(33,55,64,91,url('film'))+ell(33,55,35,57,'#343640')+path('M-1 54Q5 -7 44 0Q64 3 68 22Q32 -10 8 48Z','#b2a4b2'),'translate(%s %s) rotate(30 33 55)'%(x,y))
        return s+grain('.5','.065')
    if k==5:
        return bg('#b8b7a9')+ell(154,155,104,14,'#91978a')+radial('glaze',[(0,'#153e41'),(60,'#20534f'),(82,'#568579'),(91,'#91b2a0'),(96,'#d5dac1'),(100,'#2c5d55')],'.46','.49','.54')+ell(150,85,113,78,'#264f48')+ell(151,77,112,76,url('glaze'))+path('M69 48Q82 28 111 19L117 21Q90 31 78 49ZM81 48Q91 33 111 27L113 29Q97 36 86 49Z','#edf4d8')+path('M213 120Q192 140 160 142','none','#b3c9ae',2)+grain('.7','.055')
    if k in (6,7):
        s=bg('#e8c39f'); shapes=circ(167,83,64,'#cb532c')+rect(200,100,92,108,'#224d54')+path('M-20 177L72 47L149 177Z','#b08a48')
        pane=rect(88,11,169,158,'white',4)
        s+=shapes
        if k==6:
            effect=rect(88,11,169,158,'#e7e5bf',extra='opacity=".17"')
            s+=grad('rib',[(0,'#817f69'),(22,'#f6edcd'),(41,'#ebe0bb'),(79,'#a89874'),(100,'#6d7465')],('0%','0%','100%','0%'))
            for j,x in enumerate(range(89,257,12)):
                effect+=clip('rib'+str(j),rect(x,11,12,158,'white'),group(shapes,f'translate({8 if j%2==0 else -5} 4)')+rect(x,11,12,158,url('rib'),extra='opacity=".36"')+line(x+3,11,x+3,169,'#fff5d2',1))
        else:
            s+=blur('frost',9)
            effect=bg('#e8c39f')+group(shapes,extra='filter="url(#frost)"')+rect(88,11,169,158,'#f4e6ca',extra='opacity=".39"')+grain('.8','.19')
        return s+clip('glass',pane,effect)+rect(88,11,169,158,'none',4,'stroke="#fff4ce" stroke-width="1.5"')
    if k==8:
        s=bg('#c6bfaf')+grad('chrome',[(0,'#263439'),(15,'#899d9f'),(27,'#f4f6e9'),(38,'#c0ccca'),(42,'#293740'),(52,'#1e2d34'),(60,'#90a5a5'),(71,'#fdfcec'),(78,'#c5c6b2'),(90,'#4f6266'),(100,'#172a32')],('12%','0%','85%','100%'))
        liquid='M39 110C28 79 66 73 85 77C112 84 108 48 125 36C148 16 171 25 176 47C183 75 203 64 216 49C235 24 272 37 275 63C279 89 245 102 250 123C255 149 225 162 202 146C179 131 158 138 136 148C106 164 93 139 81 132C65 123 46 130 39 110Z'
        return s+ell(153,150,87,6,'#9b9b90')+path(liquid,url('chrome'))+clip('liq',path(liquid,'white'),path('M24 88Q68 116 95 93T142 62Q170 71 180 95T240 88T286 52','none','#fafcf0',5)+path('M21 103Q62 132 95 104T141 79Q163 80 172 102T237 105T289 64','none','#435359',6))+ell(47,50,12,9,url('chrome'))+ell(271,142,16,11,url('chrome'))
    s=bg('#d3bbb4')+radial('rubber',[(0,'#d5b4a2'),(55,'#c8a08d'),(85,'#ad8678'),(100,'#98766c')],'.35','.34','.75')
    slab=rect(60,25,203,132,url('rubber'),52)
    return s+group(ell(163,151,90,9,'#ae958b')+slab+clip('soft',slab,grain('.87','.21'))+rect(89,56,28,6,'#b89282',3),'rotate(-14 160 90)')
