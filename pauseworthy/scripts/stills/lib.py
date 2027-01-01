import bpy, math, random, os
from mathutils import Vector, Euler
V=Vector
def hexc(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True
def world(col,s):
    b=bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value=hexc(col); b.inputs[1].default_value=s
def mat(name,col='#ffffff',rough=.5,metal=0,trans=0,ior=1.45,coat=0,emit=None,es=0,sss=0,bump=None,tex=None,alpha=1):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']; I=p.inputs
    I['Base Color'].default_value=hexc(col); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal
    I['Transmission Weight'].default_value=trans; I['IOR'].default_value=ior; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.08
    I['Subsurface Weight'].default_value=sss
    if emit: I['Emission Color'].default_value=hexc(emit); I['Emission Strength'].default_value=es
    if tex:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath(tex)); nt.links.new(t.outputs[0],I['Base Color'])
        if es and not emit: nt.links.new(t.outputs[0],I['Emission Color']); I['Emission Strength'].default_value=es
    if bump:
        scale,strength=bump; n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=6
        tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],n.inputs['Vector'])
        b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=strength; b.inputs['Distance'].default_value=.02
        nt.links.new(n.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],I['Normal'])
    return m
def wood(c1='#8a5a34',c2='#b98656',plank=.14,rough=.38,gap='#3a2415',length=1.6):
    m=bpy.data.materials.new('wood'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; p=N['Principled BSDF']
    tc=N.new('ShaderNodeTexCoord'); br=N.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=length; br.inputs['Row Height'].default_value=plank
    br.inputs['Mortar Size'].default_value=.0016; br.inputs['Color1'].default_value=hexc(c1); br.inputs['Color2'].default_value=hexc(c2); br.inputs['Mortar'].default_value=hexc(gap); br.inputs['Bias'].default_value=0
    L.new(tc.outputs['Object'],br.inputs['Vector'])
    mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.3,26,1); L.new(tc.outputs['Object'],mp.inputs['Vector'])
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.2; n.inputs['Detail'].default_value=9; n.inputs['Distortion'].default_value=.9; L.new(mp.outputs[0],n.inputs['Vector'])
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[0].color=(.42,.42,.42,1); r.color_ramp.elements[1].position=.7; r.color_ramp.elements[1].color=(1.15,1.15,1.15,1); L.new(n.outputs[0],r.inputs[0])
    mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.75; L.new(br.outputs[0],mx.inputs[6]); L.new(r.outputs[0],mx.inputs[7]); L.new(mx.outputs[2],p.inputs['Base Color'])
    b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.25; b.inputs['Distance'].default_value=.004; L.new(n.outputs[0],b.inputs['Height']); L.new(b.outputs[0],p.inputs['Normal'])
    p.inputs['Roughness'].default_value=rough; return m
def tile(c='#e9ebe8',grout='#b9bdba',w=.15,h=.15,rough=.12,vert=False,offset=0):
    m=bpy.data.materials.new('tile'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; p=N['Principled BSDF']
    tc=N.new('ShaderNodeTexCoord'); br=N.new('ShaderNodeTexBrick'); br.offset=offset; br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=w; br.inputs['Row Height'].default_value=h; br.inputs['Mortar Size'].default_value=.0032; br.inputs['Mortar Smooth'].default_value=.3
    a=hexc(c); br.inputs['Color1'].default_value=a; br.inputs['Color2'].default_value=tuple(x*.9 for x in a[:3])+(1,); br.inputs['Mortar'].default_value=hexc(grout); L.new(tc.outputs['Object'],br.inputs['Vector'])
    L.new(br.outputs[0],p.inputs['Base Color']); b=N.new('ShaderNodeBump'); b.invert=True; b.inputs['Strength'].default_value=.6; b.inputs['Distance'].default_value=.003; L.new(br.outputs[1],b.inputs['Height'])
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=9; L.new(tc.outputs['Object'],n.inputs['Vector']); b2=N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value=.12; b2.inputs['Distance'].default_value=.01; L.new(n.outputs[0],b2.inputs['Height']); L.new(b2.outputs[0],b.inputs['Normal']); L.new(b.outputs[0],p.inputs['Normal'])
    p.inputs['Roughness'].default_value=rough; return m
def add(ob,m):
    ob.data.materials.clear(); ob.data.materials.append(m); return ob
def smooth(ob,ang=40):
    for f in ob.data.polygons: f.use_smooth=True
    return ob
def mesh(name,vs,fs,m,uvs=None):
    me=bpy.data.meshes.new(name); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); me.materials.append(m)
    if uvs:
        l=me.uv_layers.new()
        for poly in me.polygons:
            for li in poly.loop_indices: l.data[li].uv=uvs[me.loops[li].vertex_index]
    return o
def plane(size,loc,rot,m,uv=False):
    w,h=size; o=mesh('plane',[(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[(0,1,2,3)],m,[(0,0),(1,0),(1,1),(0,1)]); o.location=loc; o.rotation_euler=Euler([math.radians(a) for a in rot]); return o
def box(size,loc,m,rot=(0,0,0),bev=.004,seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=[math.radians(a) for a in rot]); o=bpy.context.object; o.scale=size; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='NONE'
    add(o,m); return smooth(o)
def lathe(prof,m,loc=(0,0,0),seg=96,cap=False):
    vs=[];fs=[]
    for r,z in prof:
        for i in range(seg): a=2*math.pi*i/seg; vs.append((r*math.cos(a),r*math.sin(a),z))
    for k in range(len(prof)-1):
        for i in range(seg): j=(i+1)%seg; fs.append((k*seg+i,k*seg+j,(k+1)*seg+j,(k+1)*seg+i))
    if cap: fs.append(tuple(range(seg))[::-1]); fs.append(tuple((len(prof)-1)*seg+i for i in range(seg)))
    o=mesh('lathe',vs,fs,m); o.location=loc; smooth(o)
    e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=math.radians(50); return o
def wrap(r,z0,z1,a0,a1,m,loc=(0,0,0),seg=96):
    vs=[];fs=[];uv=[]
    for i in range(seg+1):
        t=i/seg; a=math.radians(a0+(a1-a0)*t)
        for z,v in ((z0,0),(z1,1)): vs.append((r*math.cos(a),r*math.sin(a),z)); uv.append((t,v))
    for i in range(seg): fs.append((2*i,2*i+2,2*i+3,2*i+1))
    o=mesh('wrap',vs,fs,m,uv); o.location=loc; return smooth(o)
def sun(rot,energy,col='#fff1dc',ang=1.0):
    d=bpy.data.lights.new('sun','SUN'); d.energy=energy; d.color=hexc(col)[:3]; d.angle=math.radians(ang); o=bpy.data.objects.new('sun',d); o.rotation_euler=[math.radians(a) for a in rot]; bpy.context.collection.objects.link(o); return o
def area(loc,target,size,energy,col='#ffffff',sy=None):
    d=bpy.data.lights.new('a','AREA'); d.energy=energy; d.color=hexc(col)[:3]; d.size=size
    if sy: d.shape='RECTANGLE'; d.size_y=sy
    o=bpy.data.objects.new('a',d); o.location=loc; o.rotation_euler=(V(target)-V(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); return o
def cam(loc,target,lens=32,fstop=2.8,focus=None,roll=0):
    d=bpy.data.cameras.new('c'); d.lens=lens; d.sensor_width=24; d.sensor_fit='VERTICAL'; d.sensor_height=36; d.dof.use_dof=True; d.dof.aperture_fstop=fstop
    d.dof.focus_distance=(V(focus or target)-V(loc)).length; o=bpy.data.objects.new('c',d); o.location=loc
    q=(V(target)-V(loc)).to_track_quat('-Z','Y'); o.rotation_euler=(q@Euler((0,0,math.radians(roll))).to_quaternion()).to_euler(); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; return o
def gobo(center,dirrot,w=1.2,h=1.6,bars=(2,3),dist=3,t=.07,leaf=0):
    """a window between the sun and the scene: solid sheet with panes, aligned to the sun's direction"""
    m=mat('gobo','#101010',1); q=Euler([math.radians(a) for a in dirrot]).to_quaternion(); C=V(center)+q@V((0,0,dist)); R=q.to_euler(); obs=[]
    def bar(x,y,sx,sy):
        o=plane((sx,sy),C+q@V((x,y,0)),(0,0,0),m); o.rotation_euler=R; o.visible_camera=False; obs.append(o)
    B=6
    bar(-w/2-B/2,0,B,2*B); bar(w/2+B/2,0,B,2*B); bar(0,h/2+B/2,w,B); bar(0,-h/2-B/2,w,B)
    for i in range(1,bars[0]): bar(-w/2+w*i/bars[0],0,t,h)
    for i in range(1,bars[1]): bar(0,-h/2+h*i/bars[1],w,t)
    rnd=random.Random(3)
    for i in range(leaf):
        a=rnd.uniform(-.5,.5)*w; b=rnd.uniform(-.5,.1)*h; n=14; L=rnd.uniform(.12,.24); th=rnd.uniform(0,6.28); vs=[]
        for k in range(n): u=2*math.pi*k/n; x=L*math.cos(u); y=L*.28*math.sin(u)*(1-.35*math.cos(u)); vs.append((x*math.cos(th)-y*math.sin(th),x*math.sin(th)+y*math.cos(th),0))
        o=mesh('leaf',vs,[tuple(range(n))],m); o.location=C+q@V((a,b,-.3)); o.rotation_euler=R; o.visible_camera=False
def drops(n,area_,z,seed=1,rmin=.0012,rmax=.006,avoid=None,m=None):
    rnd=random.Random(seed); m=m or mat('water','#ffffff',0,trans=1,ior=1.333); x0,x1,y0,y1=area_
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=20,ring_count=12); base=bpy.context.object; smooth(base); add(base,m); base.location=(0,0,-50)
    for i in range(n):
        x,y=rnd.uniform(x0,x1),rnd.uniform(y0,y1)
        if avoid and math.hypot(x-avoid[0],y-avoid[1])<avoid[2]: continue
        r=rmin+(rmax-rmin)*rnd.random()**3; o=base.copy(); o.location=(x,y,z); o.scale=(r*rnd.uniform(.85,1.2),r,r*.5); bpy.context.collection.objects.link(o)
def render(path,w,h,samples,threads,exposure=0,look='AgX - Medium High Contrast'):
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.samples=samples; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=10; c.transmission_bounces=10; c.glossy_bounces=6; c.caustics_reflective=False; c.caustics_refractive=True; c.sample_clamp_indirect=6; c.use_adaptive_sampling=True; c.adaptive_threshold=.02
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.render.threads_mode='FIXED'; s.render.threads=threads
    s.view_settings.view_transform='AgX'
    try: s.view_settings.look=look
    except Exception as e: print(e)
    s.view_settings.exposure=exposure; s.render.image_settings.file_format='PNG'; s.render.filepath=os.path.abspath(path); bpy.ops.render.render(write_still=True)
