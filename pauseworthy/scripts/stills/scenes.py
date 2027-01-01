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
def words(t,size,m,font='tex/b.ttf',depth=.0003):
    cu=bpy.data.curves.new('t','FONT'); cu.body=t; cu.size=size; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.extrude=depth; cu.font=bpy.data.fonts.load(os.path.abspath(font)); cu.materials.append(m); o=bpy.data.objects.new('t',cu); bpy.context.collection.objects.link(o); return o
def pills():
    world('#eaf0f7',.5); plane((4,4),(0,0,0),(0,0,0),mat('ctr','#DDE4ED',.22,coat=.2)); plane((5,4),(0,.5,1),(90,0,0),tile('#e9eef4','#c3ccd6',.075,.15,.14,offset=.5))
    P=bpy.data.objects.new('P',None); bpy.context.collection.objects.link(P); had=set(bpy.data.objects)
    body=mat('body',coral,.3,coat=.35); lid=mat('lid','#FF7A5C',.12,trans=.45,ior=1.35,coat=.4); k=mat('k',ink,.4); W,L,H,T=.046,.040,.024,.0022
    box((W,L*7+T,T),(0,0,T/2),body,bev=.0008); box((T,L*7+T,H),(-W/2,0,H/2),body,bev=.0008); box((T,L*7+T,H),(W/2,0,H/2),body,bev=.0008)
    for i in range(8): box((W,T,H),(0,-L*3.5+L*i,H/2),body,bev=.0008)
    caps=[mat('cA','#F6F4EF',.25,coat=.5),mat('cB','#B8E986',.25,coat=.5),mat('cC','#F2B632',.1,trans=.4,ior=1.4,coat=.5)]; rnd=random.Random(8)
    for i,(d,shut) in enumerate((('S',0),('M',0),('T',0),('W',1),('T',0),('F',0),('S',1))):
        y=-L*3+L*i; a=0 if shut else -math.radians(rnd.uniform(104,122)); hinge=bpy.data.objects.new('h',None); bpy.context.collection.objects.link(hinge); hinge.location=(W/2,y,H+.001); hinge.rotation_euler=(0,-a,0)
        l=box((W+.003,L-.003,.0022),(-W/2,0,0),lid if not shut else mat('lid2','#FFFFFF',.03,trans=1,ior=1.06),bev=.0007); l.parent=hinge; t=words(d,.017 if shut else .024,k); t.parent=hinge; t.location=(-W/2+(.0125 if d=='W' else 0),(.0085 if d=='W' else 0),.0013)
        if shut:
            for j,(x,yy,r,s,c) in enumerate(((-.0105,-.007,22,.0044,0),(.0085,-.008,68,.0044,1),(-.009,.0075,-35,.0048,2),(.001,-.001,110,.0042,1),(.011,.003,15,.0042,0))):
                bpy.ops.mesh.primitive_uv_sphere_add(radius=s,segments=32,ring_count=20,location=(x,y+yy,T+s+.0004*j)); o=bpy.context.object
                for v in o.data.vertices: v.co.x+=(.0052 if v.co.x>0 else -.0052)
                o.rotation_euler=(0,0,math.radians(r)); add(smooth(o),caps[c])
    for o in set(bpy.data.objects)-had:
        if o.parent is None: o.parent=P
    P.rotation_euler=(0,0,math.radians(-22)); P.location=(.008,-.006,0); P.scale=(1.16,)*3
    g=mat('gl','#ffffff',.01,trans=1,ior=1.45); lathe([(0,.001),(.027,.001),(.029,.004),(.032,.1),(.030,.1),(.0275,.008),(0,.008)],g,(-.095,.12,0)); lathe([(0,.0085),(.0274,.0085),(.0296,.072),(0,.072)],mat('wa','#ffffff',0,trans=1,ior=1.333),(-.095,.12,0))
    sun((48,10,-42),4.8,'#fff0d8',.8); gobo((0,0,.03),(48,10,-42),.5,.62,(2,3),2.2,.034,5); area((.5,-.5,.6),(0,0,0),.6,3); area((-.25,-.1,.5),(0,0,0),.3,1.6); cam((-.045,-.235,.285),(.004,.022,.012),33,4.5,(.008,-.012,.02),-3); return .1
def couch():
    world('#dfe6ee',.45); fab=mat('fab','#5b9a86',.95,bump=(520,.9)); fab2=mat('fab2','#528d7b',.95,bump=(520,.9)); pipe=mat('pipe','#7db5a2',.9,bump=(520,.5))
    def cushion(x,z,m):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,0,z)); o=bpy.context.object; o.scale=(.62,.72,.18); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        b=o.modifiers.new('b','BEVEL'); b.width=.055; b.segments=10; s=o.modifiers.new('s','SUBSURF'); s.levels=2; s.render_levels=2
        tx=bpy.data.textures.new('c','CLOUDS'); tx.noise_scale=.28; d=o.modifiers.new('d','DISPLACE'); d.texture=tx; d.strength=.022; d.texture_coords='GLOBAL'; add(smooth(o),m)
    cushion(-.322,-.09,fab); cushion(.322,-.096,fab2); box((1.6,.2,.7),(0,.44,.2),fab2,(-8,0,0),.07,8); box((1.4,1.4,.1),(0,.1,-.2),mat('dark','#16302a',1),bev=0); box((.4,.06,.3),(0,.335,-.19),mat('dk2','#16302a',1),bev=0)
    for sx in (-1,1):
        cu=bpy.data.curves.new('p','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0042; cu.bevel_resolution=6; sp=cu.splines.new('POLY'); sp.points.add(24)
        for i,p in enumerate(sp.points): y=-.34+.66*i/24; p.co=(sx*.034,y,-.022-.002*math.sin(i),1)
        o=bpy.data.objects.new('p',cu); bpy.context.collection.objects.link(o); cu.materials.append(pipe)
    st=mat('st','#dfe3e6',.16,1); br=mat('br','#d9a441',.2,1)
    P=bpy.data.objects.new('P',None); bpy.context.collection.objects.link(P); had=set(bpy.data.objects)
    def tor(R,r,loc,rot,m): bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=72,minor_segments=14,location=loc,rotation=[math.radians(a) for a in rot]); return add(smooth(bpy.context.object),m)
    tor(.0155,.0011,(0,0,.004),(8,4,0),st)
    lathe([(0,0),(.0195,0),(.0208,.0012),(.0208,.0052),(.0195,.0066),(0,.0066)],mat('tag','#FF6848',.32,coat=.5),(-.034,-.012,.001)); tor(.0125,.0011,(-.034,-.012,.0078),(0,0,0),mat('led','#B8E986',.3,emit='#B8FF7A',es=3.2)); lathe([(0,.0066),(.003,.0066),(.003,.0076),(0,.0076)],mat('btn','#F6F4EF',.3),(-.034,-.012,.001)); tor(.0042,.001,(-.0135,-.004,.004),(70,0,20),st)
    def keyo(a,m,tip,z):
        Q=bpy.data.objects.new('Q',None); bpy.context.collection.objects.link(Q); Q.rotation_euler=(math.radians(2),math.radians(-3),math.radians(a)); Q.location=(0,0,z)
        b=[tor(.0092,.0034,(.0262,0,0),(0,0,0),m),box((.036,.0062,.0019),(.0525,0,0),m,bev=.0004)]+[box((.0035,.003,.0019),(.049+.0062*i,-.0042-(i%2)*.0007,0),m,bev=.0003) for i in range(tip)]
        b[0].scale=(1,1.12,.3)
        for o in b: o.parent=Q
    keyo(-62,st,4,.0035); keyo(-104,br,3,.0062)
    for o in set(bpy.data.objects)-had:
        if o.parent is None: o.parent=P
    P.location=(.004,-.02,.002); P.rotation_euler=(math.radians(10),math.radians(3),math.radians(12)); P.scale=(1.55,)*3
    sun((54,-12,-44),4.6,'#ffe9c8',.9); gobo((0,0,0),(54,-12,-44),.7,.8,(2,3),2.4,.05); area((.6,-.7,.8),(0,0,0),.9,9,'#e8eeff'); cam((-.05,-.33,.33),(0,.018,.0),31,3,(0,-.03,.01),3); return .5
if __name__=='__main__':
    n,w,h,s,t,out=sys.argv[1:7]; reset(); e=globals()[n](); render(f'{out}/{n}.png',int(w),int(h),int(s),int(t),e)
