import bpy,bmesh,math,random,sys
from mathutils import Vector as V,Matrix,noise
from math import pi,sin,cos
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
SC=bpy.context.scene;COL=SC.collection
def srgb(h):
    c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return[(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4)for x in c]+[1]
MATS={}
def mat(n,h=None,rough=.4,metal=0):
    if n not in MATS:
        m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=srgb(h);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;MATS[n]=m
    return MATS[n]
for a in [('skin','dfa67f',.45),('hair','35231b',.38),('brow','2a1b15',.5),('ink','17100d',.12),('iris','6a3f22',.15),('white','f5f4ee',.4),('lip','b8705c',.5),('tee','eef0ea',.6),('black','1d1e21',.5),('jersey','202124',.55),('gold','d9a63c',.3),('red','a81f26',.45),('cloth','eceee8',.65),('metal','f2bd4a',.2,1),('steel','cfd4da',.25,1),('dark','15171a',.3),('leather','7e3f22',.5),('wood','6b4027',.35),('paper','fbfaf3',.7),('blue','1f4f86',.5),('green','2f7a5a',.4),('screen','0b0d10',.1)]:mat(*a)
def obj(n,vs,fs,m,smooth=True,sub=0):
    me=bpy.data.meshes.new(n);me.from_pydata([tuple(v) for v in vs],[],fs);me.update();o=bpy.data.objects.new(n,me);COL.objects.link(o);me.materials.append(mat(m))
    if smooth:
        for p in me.polygons:p.use_smooth=True
    if sub:o.modifiers.new('s','SUBSURF').levels=sub;apply(o)
    return o
def act(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def apply(o):
    act(o)
    for m in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=m.name)
def join(n,os):
    act(os[0])
    for o in os:o.select_set(True)
    bpy.context.view_layer.objects.active=os[0];bpy.ops.object.join();os[0].name=n;return os[0]
def sg(x,p):return math.copysign(abs(x)**p,x)
# loft: rings (center, rx, ry, exponent) stacked along z unless frame given
def loft(n,rings,m,seg=40,cap=True,sub=0,fn=None):
    vs=[];fs=[]
    for c,rx,ry,p in rings:
        for k in range(seg):
            a=2*pi*k/seg;v=V((c[0]+rx*sg(cos(a),p),c[1]+ry*sg(sin(a),p),c[2]));vs.append(fn(v) if fn else v)
    R=len(rings)
    for i in range(R-1):
        for k in range(seg):
            a=i*seg+k;b=i*seg+(k+1)%seg;fs.append((a,b,b+seg,a+seg))
    if cap:
        fs.append(tuple(range(seg))[::-1]);fs.append(tuple(range((R-1)*seg,R*seg)))
    return obj(n,vs,fs,m,sub=sub)
def smoothpath(P,n):
    P=[V(p) for p in P];Q=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]];out=[]
    for i in range(n+1):
        t=i/n*(len(P)-1);k=min(int(t),len(P)-2);u=t-k;a,b,c,d=Q[k:k+4]
        out.append(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return out
def interp(R,n):
    return[(lambda t:(lambda k:R[k]*(1-(t-k))+R[k+1]*(t-k))(min(int(t),len(R)-2)))(i/n*(len(R)-1)) for i in range(n+1)]
# tube along path; flat = ratio of thickness along 'up' vector
def tube(n,P,R,m,seg=20,steps=24,flat=1,up=V((0,0,1)),ups=None):
    P=smoothpath(P,steps);R=interp(R,steps);vs=[];fs=[]
    for i,(p,r) in enumerate(zip(P,R)):
        t=(P[min(i+1,steps)]-P[max(i-1,0)]).normalized();u=ups(p) if ups else up;s=t.cross(u)
        if s.length<1e-3:s=t.cross(V((0,1,0)))
        s.normalize();w=s.cross(t).normalized()
        for k in range(seg):
            a=2*pi*k/seg;vs.append(p+s*r*cos(a)+w*r*flat*sin(a))
    for i in range(steps):
        for k in range(seg):
            a=i*seg+k;b=i*seg+(k+1)%seg;fs.append((a,a+seg,b+seg,b))
    fs.append(tuple(range(seg)));fs.append(tuple(range(steps*seg,(steps+1)*seg))[::-1])
    return obj(n,vs,fs,m)
def ell(n,c,r,m,rot=(0,0,0),seg=32,p=1):
    vs=[];fs=[];H=seg//2
    M=Matrix.Rotation(rot[2],3,'Z')@Matrix.Rotation(rot[1],3,'Y')@Matrix.Rotation(rot[0],3,'X')
    for i in range(H+1):
        a=pi*i/H
        for k in range(seg):
            b=2*pi*k/seg;vs.append(V(c)+M@V((r[0]*sg(sin(a),p)*sg(cos(b),p),r[1]*sg(sin(a),p)*sg(sin(b),p),r[2]*sg(cos(a),p))))
    for i in range(H):
        for k in range(seg):
            a=i*seg+k;b=i*seg+(k+1)%seg;fs.append((a,a+seg,b+seg,b))
    o=obj(n,vs,fs,m);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4);bm.to_mesh(o.data);return o
def remesh(o,vox,smooth=4,tris=None,f=.5):
    r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=vox;r.use_smooth_shade=True
    if smooth:s=o.modifiers.new('sm','SMOOTH');s.iterations=smooth;s.factor=f
    apply(o)
    if tris:
        n=sum(len(p.vertices)-2 for p in o.data.polygons)
        if n>tris:d=o.modifiers.new('d','DECIMATE');d.ratio=tris/n;apply(o)
    for p in o.data.polygons:p.use_smooth=True
    return o
def rbox(n,c,s,m,b=.05,seg=3,rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c);o=bpy.context.object;o.name=n;o.scale=s
    if rot:o.rotation_euler=rot
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    w=o.modifiers.new('b','BEVEL');w.width=b;w.segments=seg;w.limit_method='NONE';apply(o);o.data.materials.clear();o.data.materials.append(mat(m))
    for p in o.data.polygons:p.use_smooth=True
    act(o);bpy.ops.object.shade_auto_smooth(angle=.7) if hasattr(bpy.ops.object,'shade_auto_smooth') else 0;apply(o)
    return o
def lathe(n,prof,m,c=(0,0,0),seg=48,axis='Z'):
    vs=[];fs=[]
    for r,z in prof:
        for k in range(seg):
            a=2*pi*k/seg;v=V((r*cos(a),r*sin(a),z))
            if axis=='Y':v=V((v.x,-v.z,v.y))
            vs.append(V(c)+v)
    for i in range(len(prof)-1):
        for k in range(seg):
            a=i*seg+k;b=i*seg+(k+1)%seg;fs.append((a,b,b+seg,a+seg))
    fs.append(tuple(range(seg))[::-1]);fs.append(tuple(range((len(prof)-1)*seg,len(prof)*seg)))
    o=obj(n,vs,fs,m);act(o);bpy.ops.object.shade_auto_smooth(angle=.6);apply(o);return o
FONT=bpy.data.fonts.load(__import__('os').path.abspath('blender/besley.ttf'))
def text(n,s,size,c,m,ext=.02,off=0,rot=(pi/2,0,0),bev=.006,space=1):
    cu=bpy.data.curves.new(n,'FONT');cu.body=s;cu.font=FONT;cu.size=size;cu.extrude=ext;cu.offset=off;cu.align_x='CENTER';cu.align_y='CENTER';cu.bevel_depth=bev;cu.resolution_u=3;cu.space_character=space
    o=bpy.data.objects.new(n,cu);COL.objects.link(o);o.location=c;o.rotation_euler=rot;act(o);bpy.ops.object.convert(target='MESH');o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o.data.materials.clear();o.data.materials.append(mat(m));return o
def cut(o,co,no,fill=True):
    bm=bmesh.new();bm.from_mesh(o.data);g=bm.verts[:]+bm.edges[:]+bm.faces[:];r=bmesh.ops.bisect_plane(bm,geom=g,plane_co=co,plane_no=no,clear_outer=True)
    if fill:bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary])
    bm.to_mesh(o.data);bm.free()
# wrap flat decoration onto a surface, keeping its thickness: move along Y by the surface offset
from mathutils.bvhtree import BVHTree
def bvh(o):
    bm=bmesh.new();bm.from_mesh(o.data);t=BVHTree.FromBMesh(bm);return t
def drape(o,t,y0,back=False,lift=.0):
    bm=bmesh.new();bm.from_mesh(o.data)
    es=[e for e in bm.edges if e.calc_length()>.17]
    for _ in range(3):
        es=[e for e in bm.edges if e.calc_length()>.17]
        if es:bmesh.ops.subdivide_edges(bm,edges=es,cuts=1);bmesh.ops.triangulate(bm,faces=bm.faces)
    d=V((0,1,0)) if not back else V((0,-1,0))
    for v in bm.verts:
        h=t.ray_cast(V((v.co.x,-9 if not back else 9,v.co.z)),d)
        if h[0]:v.co.y=h[0].y+(v.co.y-y0)-(lift if not back else -lift)
    bm.to_mesh(o.data);bm.free()

