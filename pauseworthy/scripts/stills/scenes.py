import sys; from lib import *
ink='#17191D'; coral='#FF5A38'; lime='#A6DD6C'
def oil():
    world('#dfe8f2',.45); plane((3,3),(0,0,0),(0,0,0),tile('#dfe5e3','#a9b1af',.1,.1)); w=plane((3,3),(0,.34,1.5),(90,0,0),tile('#e8a48f','#f3ddd4',.075,.225,.1,offset=.5))
    am=mat('amber','#a8480c',.03,trans=1,ior=1.5); blk=mat('blk',ink,.35); cream=mat('lab',tex='tex/oil.png',rough=.6); liq=mat('liq','#d98a2c',.0,trans=1,ior=1.45)
    R=.036
    lathe([(0,.001),(R-.004,.001),(R,.005),(R,.094),(R-.003,.102),(R-.012,.110),(.0155,.114),(.0155,.128),(.0125,.128),(.0125,.113),(R-.0145,.106),(R-.0052,.099),(R-.003,.092),(R-.003,.008),(0,.007)],am)
    lathe([(0,.0075),(R-.0032,.0085),(R-.0032,.072),(0,.072)],liq)
    wrap(R+.0004,.014,.084,-172,-22,cream); lathe([(0,.160),(.0178,.160),(.0188,.158),(.0188,.118),(.0165,.118)],blk)
    lathe([(.0095,.160),(.0098,.178),(.009,.190),(.006,.197),(0,.199)],mat('rub',coral,.55)); lathe([(.0035,.02),(.0035,.118)],mat('gl','#ffffff',.02,trans=1))
    drops(520,(-.2,.2,-.26,.2),.0006,2,.0012,.0062,(0,0,R+.004))
    t=box((.19,.05,.026),(.085,.16,.013),mat('soap','#F2E7D6',.45,sss=.3),(0,0,14),.012,6)
    sun((52,-14,-38),5.2); gobo((0,0,.1),(52,-14,-38),.62,.62,(2,2),2.4,.045,7); area((-.5,-.6,.5),(0,0,.1),.5,2.4,'#dbe7ff')
    cam((-.055,-.36,.155),(.004,0,.1),34,2.8,(-.01,-.03,.08),-3); return .25
def can_body(loc=(0,0,0),rotz=0):
    al=mat('al','#e9ecee',.22,1); wr=mat('wr',tex='tex/can.png',rough=.28,metal=.35,coat=.4)
    obs=[lathe([(0,.003),(.022,.003),(.025,0),(.0275,.004),(.033,.012)],al,loc),lathe([(.033,.109),(.029,.117),(.0268,.1195),(.0262,.1215),(.0272,.1225),(.0262,.1225),(.0252,.1185),(0,.1185)],al,loc),wrap(.033,.012,.109,0,360,wr,loc,128)]
    for o in obs: o.rotation_euler=(0,0,math.radians(rotz))
    tb=box((.011,.021,.0012),(loc[0],loc[1]+.002,loc[2]+.1198),al,(3,0,rotz),.0005,3); return obs
def dew(loc,n,seed,zr=(.014,.11),r=.033,fa=None):
    rnd=random.Random(seed); m=mat('dew','#ffffff',0,trans=1,ior=1.333); bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=16,ring_count=10); b=bpy.context.object; smooth(b); add(b,m); b.location=(0,0,-60)
    for i in range(n):
        a=rnd.uniform(*(fa or (math.pi,2*math.pi))); z=rnd.uniform(*zr); s=.00022+.00125*rnd.random()**4; o=b.copy(); o.location=(loc[0]+r*math.cos(a),loc[1]+r*math.sin(a),loc[2]+z); o.scale=(s*.55,s,s*rnd.uniform(1,1.5)); o.rotation_euler=(0,0,a); bpy.context.collection.objects.link(o)
def ice(n,bounds,seed,avoid,size=(.024,.034),z=0):
    rnd=random.Random(seed); m=mat('ice','#f4fbff',.04,trans=1,ior=1.31,bump=(60,.25)); k=0; tries=0; placed=[]
    while k<n and tries<4000:
        tries+=1; x,y=rnd.uniform(bounds[0],bounds[1]),rnd.uniform(bounds[2],bounds[3]); s=rnd.uniform(*size); lv=rnd.choice((0,0,1)) if len(bounds)>4 else 0
        if math.hypot(x-avoid[0],y-avoid[1])<avoid[2]+s*.62: continue
        if any(l==lv and math.hypot(x-a,y-b)<(s+c)*.56 for a,b,c,l in placed): continue
        placed.append((x,y,s,lv)); box((s,s,s*.92),(x,y,z+s*.48+lv*.026),m,(rnd.uniform(-9,9)+lv*18,rnd.uniform(-9,9)+lv*14,rnd.uniform(0,90)),s*.17,4); k+=1
def can1():
    world('#ffcdbd',.42); plane((4,4),(0,0,0),(0,0,0),mat('t','#FF6240',.16)); plane((4,4),(0,.7,1),(90,0,0),mat('w','#FF5530',.7))
    can_body((0,0,.03),0); dew((0,0,.03),1500,5); ice(40,(-.17,.17,-.085,.17),8,(0,0,.036),(.022,.031)); ice(7,(-.05,.05,-.02,.02),3,(0,0,.0),(.03,.034))
    sun((48,16,-34),4.4); area((.5,-.5,.5),(0,0,.06),.5,2.6); area((-.4,-.1,.25),(0,0,.06),.25,2,'#ffffff')
    cam((-.03,-.29,.155),(.0,0,.083),34,3.6,(0,-.033,.09),4); return -.1
def can2():
    world('#ffffff',.42); plane((4,4),(0,0,0),(0,0,0),mat('t','#C9D6E6',.35)); ls=mat('lem','#F2A900',.36,bump=(140,.3)); fl=mat('flesh','#F7CF3A',.2,sss=.3); pith=mat('pith','#FFF3CC',.6)
    P=bpy.data.objects.new('P',None); bpy.context.collection.objects.link(P)
    before=set(bpy.data.objects); can_body((0,0,0),-4); dew((0,0,-.0),900,3)
    for o in set(bpy.data.objects)-before: o.parent=P
    P.rotation_euler=(math.radians(-90),0,math.radians(-13)); P.location=(-.012,-.058,.034)
    for x,y,sz,sl in ((.082,.062,.03,0),(-.083,.07,.032,1),(-.078,-.088,.029,0),(.078,-.078,.032,1),(.088,-.0,.018,1)):
        if sl:
            lathe([(0,0),(sz*.95,0),(sz,.002),(sz,.006),(sz*.96,.008)],ls,(x,y,0)); lathe([(sz*.96,.008),(sz*.9,.0084),(0,.0084)],pith,(x,y,0))
            for i in range(9):
                t=math.radians(i*40+x*300); n=12; r0,r1=sz*.1,sz*.86; w=math.radians(17.5); pts=[(r0*math.cos(t),r0*math.sin(t),.0090)]+[(r1*math.cos(t-w+2*w*k/n),r1*math.sin(t-w+2*w*k/n),.0088) for k in range(n+1)]
                o=mesh('seg',pts,[tuple(range(n+2))],fl); o.location=(x,y,0)
        else:
            bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=64,ring_count=48,location=(x,y,sz*.95)); o=bpy.context.object
            for v in o.data.vertices:
                z=v.co.z; v.co.z=z+(.22*max(0,(abs(z)-.86)/.14)**1.6)*(1 if z>0 else -1)
            o.scale=(sz*.95,sz*.95,sz*1.18); o.rotation_euler=(0,math.radians(90),x*16+.6); add(smooth(o),ls)
    sun((40,10,38),4.8,ang=.6); area((-.4,-.3,.7),(0,0,0),.6,3); cam((.004,-.03,.46),(0,-.004,.0),35,5.6,(0,0,.066),0); return -.1
def can3():
    world('#bcd6f2',.9); con=mat('con','#c9c4ba',.85,bump=(45,.6)); box((2,.5,.16),(0,.1,-.08),con,(0,0,0),.01); box((2,.6,.16),(0,.58,.08),con,(0,0,0),.01); plane((4,4),(0,0,-.16),(0,0,0),con); box((.1,.3,.05),(.16,.13,.025),mat('bk','#2f5d50',.6),(0,0,24),.004)
    box((.096,.294,.04),(.16,.13,.025),mat('pg','#f3efe4',.8),(0,0,24),.002)
    can_body((0,0,0),-8); dew((0,0,0),900,11)
    sun((62,8,52),6.2,'#ffe2b8',.7); gobo((0,0,.05),(62,8,52),1.4,1.4,(1,1),2.2,.03,11); cam((-.045,-.27,.125),(.014,.0,.068),31,2.8,(0,-.033,.06),3); return -.2
def bell():
    world('#e8ecf4',.5); plane((6,6),(0,0,0),(0,0,90),wood('#9a6a40','#c39264',.12)); plane((6,4),(0,1.35,2),(90,0,0),mat('wall','#DDE4ED',.9,bump=(30,.12))); box((6,.03,.14),(0,1.33,.07),mat('bb','#f7f7f5',.5),(0,0,0),.008)
    b=mat('bell',coral,.34,coat=.3,bump=(160,.18)); bpy.ops.mesh.primitive_uv_sphere_add(radius=.105,segments=96,ring_count=48,location=(0,0,.098)); o=bpy.context.object; o.scale=(1,1,.96); add(smooth(o),b); lathe([(0,0),(.066,0),(.07,.004),(.07,.02)],b)
    cu=bpy.data.curves.new('h','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0165; cu.bevel_resolution=12; sp=cu.splines.new('BEZIER'); pts=[((-.052,0,.17),(-.07,0,.13),(-.082,0,.215)),((-.045,0,.268),(-.085,0,.262),(-.02,0,.274)),((.045,0,.268),(.02,0,.274),(.085,0,.262)),((.052,0,.17),(.082,0,.215),(.07,0,.13))]; sp.bezier_points.add(3)
    for p,(c,l,r) in zip(sp.bezier_points,pts): p.co=c; p.handle_left=l; p.handle_right=r
    h=bpy.data.objects.new('h',cu); bpy.context.collection.objects.link(h); cu.materials.append(b); h.rotation_euler=(0,0,math.radians(18))
    rug=mat('rug','#B8E986',.95,bump=(420,1)); r=box((1.5,.95,.014),(-.5,.5,.007),rug,(0,0,-8),.006); sh=mat('mat',ink,.8)
    cu2=mat('sofa','#47566b',.95,bump=(300,.6)); box((1.6,.75,.24),(.72,1.0,.28),cu2,(0,0,0),.05,6); box((1.6,.2,.5),(.72,1.25,.55),cu2,(0,0,0),.07,6); 
    for x in (.02,): lathe([(.018,0),(.024,.16)],mat('leg','#6b4526',.4),(x,.7,0))
    sun((58,-10,-48),5.4,'#ffe6c4',.8); gobo((0,.1,.1),(58,-10,-48),1.15,1.3,(2,3),3.2,.06); area((-1,-1,1.2),(0,0,.1),1,9,'#e6eeff')
    cam((-.2,-.66,.3),(.03,.1,.16),30,2.4,(-.02,-.09,.13),-4); return .1
def thermo():
    world('#ffdcc2',.35); plane((4,4),(0,0,0),(90,0,0),mat('wall','#e6c3ae',.92,bump=(38,.22))); z=.0
    def L(prof,m): o=lathe(prof,m); o.rotation_euler=(math.radians(90),0,0); return o
    L([(0,0),(.046,0),(.0465,.004),(.0465,.02),(.0445,.0235),(.0415,.0245)],mat('ring','#cfd3d6',.2,1)); L([(.0418,.0243),(.0400,.0232)],mat('r2','#22252b',.3))
    R=.0403; n=96; vs=[(0,0,0)]+[(R*math.cos(2*math.pi*k/n),R*math.sin(2*math.pi*k/n),0) for k in range(n)]; o=mesh('face',vs,[(0,1+k,1+(k+1)%n) for k in range(n)],mat('face',tex='tex/thermo.png',rough=.12,es=1.7,coat=.6),[(.5,.5)]+[(.5+.5*math.cos(2*math.pi*k/n),.5+.5*math.sin(2*math.pi*k/n)) for k in range(n)]); o.location=(0,-.0238,0); o.rotation_euler=(math.radians(90),0,0); 
    L([(0,.0240),(.0400,.0240),(.0402,.0234)],mat('glass','#ffffff',.02,trans=1,ior=1.02)).hide_render=True
    box((.062,.006,.1),(.0,-.003,-.34),mat('sw','#f5f2ec',.35),bev=.003); box((.018,.006,.034),(0,-.007,-.34),mat('sw2','#f5f2ec',.3),(8,0,0),.0015)
    sun((66,0,52),5.2,'#ffb877',.9); gobo((0,0,0),(66,0,52),.5,.52,(2,3),2,.034,0); area((.3,-.8,.3),(0,0,0),.5,1.6,'#cfdcff'); cam((-.045,-.25,-.012),(.004,0,-.012),30,3.2,(0,-.024,0),5); return .1
def bucket():
    world('#b9c8dc',.28); plane((6,6),(0,0,0),(0,0,90),wood('#6f4a2e','#8d6340',.11,.22)); plane((6,4),(0,1.1,2),(90,0,0),mat('wall','#c9d3e0',.9,bump=(30,.15))); box((6,.03,.15),(0,1.08,.075),mat('bb','#eef0f2',.5),(0,0,0),.008)
    b=mat('pail',coral,.38); H=.27; lathe([(0,.004),(.108,.004),(.112,0),(.114,.004),(.143,H-.03),(.148,H-.03),(.148,H-.016),(.143,H-.014),(.146,H),(.142,H+.002),(.139,H-.01),(.111,.01),(0,.01)],b); lathe([(.1375,.198),(0,.198)],mat('wat','#dfeaf2',.0,trans=1,ior=1.33))
    cu=bpy.data.curves.new('w','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0024; sp=cu.splines.new('BEZIER'); sp.bezier_points.add(2)
    for p,(c,l,r) in zip(sp.bezier_points,[((-.15,0,.245),(-.15,.0,.28),(-.16,-.06,.2)),((0,-.165,.135),(-.09,-.165,.13),(.09,-.165,.13)),((.15,0,.245),(.16,-.06,.2),(.15,.0,.28))]): p.co=c; p.handle_left=l; p.handle_right=r
    o=bpy.data.objects.new('w',cu); bpy.context.collection.objects.link(o); cu.materials.append(mat('wire','#cfd4d8',.25,1))
    w=mat('water','#F2F8FF',0,trans=.85,ior=1.333)
    for z,s in ((.55,.0135),(.385,.0125)):
        lathe([(0,-s),(s*.62,-s*.78),(s*.95,-s*.25),(s*.95,.15*s),(s*.7,s*.75),(s*.3,s*1.5),(0,s*2.1)],w,(.02,-.01,z),40)
    pud=mat('pud','#ffffff',0,trans=1,ior=1.333)
    for x,y,a,bb in ((-.2,-.16,.1,.06),(.16,-.24,.055,.036),(-.06,-.3,.035,.026)): bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=48,ring_count=16,location=(x,y,0)); q=bpy.context.object; q.scale=(a,bb,.0035); q.rotation_euler=(0,0,x*3); add(smooth(q),pud)
    drops(90,(-.34,.34,-.42,.1),.0006,5,.002,.008,(0,0,.13)); sun((60,14,30),2.3,'#dfe8ff',1.4); gobo((0,.2,.2),(60,14,30),1.0,1.4,(2,2),3,.06); area((-1.1,-.4,1.3),(0,0,.1),.9,16,'#ffe9cf')
    cam((.1,-.86,.46),(.0,.05,.29),29,3.2,(0,-.13,.2),2); return .55
def phone():
    world('#eef1f6',.5); plane((3,3),(0,0,0),(0,0,90),wood('#c9a77c','#dcbd94',.3,.4,'#a98658')); plane((4,3),(0,.75,1),(90,0,0),mat('wall','#b9d79a',.9,bump=(30,.12)))
    rx=-14; P=bpy.data.objects.new('P',None); bpy.context.collection.objects.link(P); P.location=(0,.02,.006); P.rotation_euler=(math.radians(rx),0,math.radians(8))
    for o in (box((.074,.0082,.153),(0,0,.0765),mat('fr','#2b2e34',.25,.9),bev=.0039,seg=6),plane((.069,.1457),(0,-.00425,.0765),(90,0,0),mat('scr',tex='tex/phone.png',rough=.08,es=.85,coat=.6))): o.parent=P
    box((.085,.05,.012),(0,.018,.006),mat('dock','#f4f2ec',.5),(0,0,8),.004)
    rnd=random.Random(2)
    for i,(x,y,a) in enumerate(((-.1,-.05,24),(.1,-.07,-31),(-.135,.08,-16),(.13,.07,12),(.02,-.12,82))):
        n=18; w,h=.058,.15; vs=[];fs=[];uv=[]
        for k in range(n+1):
            t=k/n; zz=.0012+.0015*i+.012*max(0,(t-.72))**1.3*6+.006*max(0,.2-t)*4
            for u in (0,1): vs.append(((u-.5)*w,(t-.5)*h,zz)); uv.append((u,t))
        for k in range(n): fs.append((2*k,2*k+1,2*k+3,2*k+2))
        o=smooth(mesh('rec',vs,fs,mat('rec',tex=f'tex/rec{i%3}.png',rough=.75),uv)); o.location=(x,y,0); o.rotation_euler=(0,0,math.radians(a))
    lathe([(0,0),(.034,0),(.037,.004),(.04,.085),(.0375,.085),(.0345,.008),(0,.008)],mat('mug','#FF6848',.3,coat=.4),(.15,.19,0)); lathe([(.037,.07),(0,.07)],mat('cof','#2a140a',.05),(.15,.19,0))
    sun((50,-16,-40),4.6,'#fff0d8',.9); gobo((0,0,.05),(50,-16,-40),.7,.62,(2,2),2.2,.04,5); area((.5,-.6,.6),(0,0,.08),.5,3.6); cam((-.05,-.3,.15),(.004,.0,.079),33,3.4,(0,-.01,.08),-3); return .05
def lamp():
    world('#3d4a66',.42); plane((3,3),(0,0,0),(0,0,90),wood('#5a3a24','#7a5336',.2,.3)); plane((5,4),(0,.5,1.5),(90,0,0),mat('wall','#8897ad',.92,bump=(28,.16)))
    sh=mat('shade','#FF8A6B',.35,trans=.0,sss=.0,emit='#FF7A4E',es=1.15,coat=.3); lathe([(.134*math.cos(math.radians(90-i*3)),.198+.105*math.sin(math.radians(90-i*3))) for i in range(31)]+[(.131,.1945)]+[(.127*math.cos(math.radians(i*3)),.198+.098*math.sin(math.radians(i*3))) for i in range(31)],sh)
    st=mat('stem','#F6F4EF',.35,coat=.3); lathe([(0,0),(.07,0),(.074,.004),(.072,.012),(.05,.02),(.032,.05),(.027,.11),(.028,.2),(.034,.235),(0,.24)],st)
    d=bpy.data.lights.new('b','POINT'); d.energy=2.6; d.color=(1,.62,.34); d.shadow_soft_size=.03; o=bpy.data.objects.new('b',d); o.location=(0,0,.215); bpy.context.collection.objects.link(o)
    for i in range(6): a=i*math.pi/3; d2=d.copy(); d2.energy=.55; o=bpy.data.objects.new('b',d2); o.location=(.075*math.cos(a),.075*math.sin(a),.205); bpy.context.collection.objects.link(o)
    box((.17,.24,.026),(-.13,-.06,.013),mat('bk1','#B8E986',.6),(0,0,16),.003); box((.15,.21,.022),(-.125,-.055,.037),mat('bk2','#DDE4ED',.6),(0,0,7),.003)
    m=mat('gl2','#ffffff',.01,trans=1,ior=1.45); lathe([(0,.001),(.028,.001),(.03,.004),(.033,.095),(.031,.095),(.0285,.008),(0,.008)],m,(.14,-.07,0)); lathe([(0,.0085),(.0284,.0085),(.0304,.06),(0,.06)],mat('wa','#ffffff',0,trans=1,ior=1.333),(.14,-.07,0))
    area((-1,-.8,.8),(0,0,.15),.8,3.2,'#8fb0ff'); cam((.04,-.64,.2),(0,0,.158),33,2.4,(0,-.1,.17),-2); return .35
def bag():
    world('#fff1df',.5); plane((4,4),(0,0,0),(0,0,0),mat('counter','#f0ece2',.2)); plane((5,4),(0,.8,1),(90,0,0),tile('#2f6b57','#d8ded6',.07,.2,.1,offset=.5))
    kr=mat('kraft','#c08f5a',.85,bump=(90,.25)); pr=mat('print',tex='tex/bag.png',rough=.85); w,dp,h=.2,.12,.26
    rnd=random.Random(6); n=22; 
    def side(p0,p1,m,uvon):
        vs=[];fs=[];uv=[]
        for k in range(n+1):
            t=k/n
            for j in range(n+1):
                u=j/n; x=p0[0]+(p1[0]-p0[0])*u; y=p0[1]+(p1[1]-p0[1])*u; b=.006*math.sin(t*7+u*5)*math.sin(u*math.pi); nx,ny=(p1[1]-p0[1]),-(p1[0]-p0[0]); L=math.hypot(nx,ny); vs.append((x+nx/L*b,y+ny/L*b,h*t)); uv.append((u,t))
        for k in range(n):
            for j in range(n): a=k*(n+1)+j; fs.append((a,a+1,a+n+2,a+n+1))
        smooth(mesh('s',vs,fs,m,uv))
    c=[(-w/2,-dp/2),(w/2,-dp/2),(w/2,dp/2),(-w/2,dp/2)]
    side(c[0],c[1],pr,1); side(c[1],c[2],kr,0); side(c[2],c[3],kr,0); side(c[3],c[0],kr,0)
    box((w*1.005,.014,.05),(0,-dp/2+.0,h+.004),kr,(-4,0,0),.003)
    st=mat('tag','#ffffff',.7,tex='tex/rec2.png'); plane((.05,.12),(.045,-dp/2-.0095,h-.045),(86,0,0),st)
    for x,y,a in ((-.17,-.03,0),(-.155,.06,0)): lathe([(0,0),(.03,0),(.033,.002),(.041,.1),(.0405,.1),(.0325,.003)],mat('cup','#F6F4EF',.5),(x,y,0)); lathe([(.0425,.098),(.0435,.103),(.041,.109),(.037,.112),(0,.112)],mat('lid',ink,.35),(x,y,0)); wrap(.0375,.03,.075,0,360,mat('slv',coral,.7),(x,y,0))
    lathe([(0,0),(.05,0),(.055,.003),(.07,.045),(.0725,.046),(.0725,.049),(.0705,.049)],mat('bowl','#c79a67',.8),(.165,-.05,0)); lathe([(.073,.0485),(.074,.053),(.066,.056),(0,.057)],mat('blid','#ffffff',.08,trans=.0),(.165,-.05,0))
    sun((52,12,34),4.6,'#fff0d8',.9); gobo((0,0,.1),(52,12,34),1,.9,(3,1),2.4,.05); area((-.6,-.7,.6),(0,0,.12),.6,4.6,'#ffffff'); cam((-.05,-.62,.2),(.0,0,.145),32,3.2,(0,-.06,.14),3); return .0
def key():
    world('#eaf1f5',.5); dm=mat('door','#2F6B57',.3,coat=.5); box((1.2,.05,1.4),(0,.025,0),dm,bev=.003); 
    for z in (.33,-.4): 
        for s,y in ((1,.0),(.86,-.006)): box((.42*s+.02,.02,.5*s+.02) if 0 else (.46*s,.018,.46*s),(-.3,y+.004,z),dm,bev=.006)
    br=mat('brass','#d9a441',.18,1); 
    def L(prof,loc,m=br): o=lathe(prof,m,loc); o.rotation_euler=(math.radians(90),0,0); return o
    L([(0,0),(.033,0),(.033,.004),(.029,.008),(.022,.01),(.022,.024),(.0195,.027),(0,.027)],(0,0,.0)); L([(0,0),(.034,0),(.034,.004),(.028,.009),(.013,.012),(.012,.034),(.02,.042),(.03,.052),(.032,.062),(.028,.071),(.016,.076),(0,.077)],(0,0,.135))
    # key in the lock, bow hanging out
    box((.0075,.03,.0022),(0,-.034,0),br,(0,90,0),.0005); ky=-.056
    bpy.ops.mesh.primitive_torus_add(major_radius=.0105,minor_radius=.0032,major_segments=48,minor_segments=16,location=(0,ky-.004,0),rotation=(0,math.radians(90),0)); add(smooth(bpy.context.object),br)
    bpy.ops.mesh.primitive_torus_add(major_radius=.014,minor_radius=.0011,major_segments=64,minor_segments=12,location=(0,ky-.006,-.0205),rotation=(0,math.radians(65),math.radians(12))); add(smooth(bpy.context.object),mat('st','#d7dbde',.15,1))
    tg=mat('tagm',coral,.45,tex='tex/tag.png'); t=box((.056,.0035,.08),(.002,ky-.006,-.078),mat('tc','#FF6848',.45),(0,4,-14),.0016); f=plane((.0545,.0785),(.002-.00045,ky-.006-.00185,-.078),(90,0,0),tg); f.rotation_euler=Euler((math.radians(90),math.radians(4),math.radians(-14)))
    f.rotation_euler=(Euler((0,math.radians(4),math.radians(-14))).to_quaternion()@Euler((math.radians(90),0,0)).to_quaternion()).to_euler()
    sun((60,0,44),4.8,'#ffe9cc',.8); gobo((0,0,0),(60,0,44),.8,.8,(1,1),2,.03,13); area((-.5,-.8,.3),(0,0,0),.6,4.2,'#dfeaff'); area((.5,-.5,-.2),(0,0,0),.4,1.5); cam((-.11,-.36,.06),(.0,-.02,.012),30,3.2,(0,-.05,-.03),4); return .15
def card():
    world('#eef6f3',.5); plane((4,4),(0,0,0),(0,0,0),mat('ctr','#F4F1EA',.16,coat=.3)); plane((5,4),(0,.62,1),(90,0,0),tile('#8fb9a6','#e6efe9',.11,.11,.1))
    br=mat('steel','#e6e9ea',.1,1); bl=mat('base',ink,.35)
    lathe([(0,0),(.043,0),(.045,.002),(.045,.008),(.041,.011),(0,.012)],bl,(-.045,-.03,0)); R=.037; lathe([(R*1.02,.013)]+[(R*math.cos(math.radians(i*3)),.016+.031*math.sin(math.radians(i*3))) for i in range(30)]+[(0,.047)],br,(-.045,-.03,0),128)
    lathe([(0,.047),(.0042,.047),(.0042,.056),(.0075,.0565),(.008,.059),(.0062,.0615),(0,.062)],br,(-.045,-.03,0),48)
    q=Euler((math.radians(-13),0,math.radians(-9))).to_quaternion(); C=V((.045,.045,.052)); c=box((.1,.0012,.104),C,mat('cs','#FBFAF6',.6),(-13,0,-9),.0004)
    f=plane((.1,.104),C+q@V((0,-.0008,0)),(0,0,0),mat('cf',tex='tex/card.png',rough=.6)); f.rotation_euler=(q@Euler((math.radians(90),0,0)).to_quaternion()).to_euler()
    box((.07,.05,.02),(.05,.085,.01),mat('hold',coral,.4),(0,0,-9),.004)
    lathe([(0,0),(.03,0),(.033,.003),(.036,.07),(.0345,.071),(.032,.066),(0,.064)],mat('pot','#FF6848',.5),(-.12,.17,0))
    g=mat('leaf','#3f7d4f',.45,sss=.1); rnd=random.Random(5)
    for i in range(26):
        a=rnd.uniform(0,6.28); L=rnd.uniform(.07,.15); tl=rnd.uniform(.25,1.05); n=8; vs=[];fs=[]
        for k in range(n+1):
            t=k/n; r=L*t; z=.064+L*(t*math.cos(tl)*1.35-t*t*.35); rr=r*math.sin(tl)+.004; w=.013*math.sin(math.pi*min(1,t*.94+.06))+.0004
            for sgn in (-1,1): vs.append((rr*math.cos(a)-sgn*w*math.sin(a),rr*math.sin(a)+sgn*w*math.cos(a),z))
        for k in range(n): fs.append((2*k,2*k+1,2*k+3,2*k+2))
        o=smooth(mesh('lf',vs,fs,g)); o.location=(-.12,.17,0)
    sun((50,14,36),4.4,'#fff0dc',.9); gobo((0,0,.05),(50,14,36),.62,.6,(3,1),2.2,.035,0); area((-.5,-.6,.5),(0,0,.05),.5,2.6); cam((-.03,-.33,.15),(.0,.02,.062),32,3.2,(-.03,-.05,.045),-3); return .0
if __name__=='__main__':
    n,w,h,s,t,out=sys.argv[1:7]; reset(); e=globals()[n](); render(f'{out}/{n}.png',int(w),int(h),int(s),int(t),e)
