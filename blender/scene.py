import bpy,math,random,sys,os
import numpy as np
from mathutils import Vector as V
exec(open('blender/lib.py').read())   # helpers: obj, tube, rbox, lathe, text ...
random.seed(2);R=np.random.default_rng(3)
OX,OY=0,-6.0   # where the mirror stands
def nmat(n,fn):
    m=bpy.data.materials.new(n);m.use_nodes=True;MATS[n]=m;t=m.node_tree;fn(t,t.nodes['Principled BSDF'],t.links);return m
def setp(b,**k):
    for a,v in k.items():
        i=b.inputs[{'col':'Base Color','r':'Roughness','m':'Metallic','em':'Emission Color','es':'Emission Strength','sp':'Specular IOR Level','coat':'Coat Weight','tr':'Transmission Weight','sss':'Subsurface Weight'}[a]];i.default_value=v
IMG=bpy.data.images.load(__import__('os').path.abspath('blender/field.png'));IMG.colorspace_settings.name='Non-Color'
def grassy(blade):
    def f(t,b,L):
        g=t.nodes.new('ShaderNodeNewGeometry');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(.5,.5,0);mp.inputs['Scale'].default_value=(1/48.8,1/109.7,1);L.new(g.outputs['Position'],mp.inputs[0])
        im=t.nodes.new('ShaderNodeTexImage');im.image=IMG;im.extension='EXTEND';L.new(mp.outputs[0],im.inputs[0]);s=t.nodes.new('ShaderNodeSeparateColor');L.new(im.outputs[0],s.inputs[0])
        def mix(fac,a,c):
            n=t.nodes.new('ShaderNodeMix');n.data_type='RGBA';L.new(fac,n.inputs[0]) if not isinstance(fac,float) else setattr(n.inputs[0],'default_value',fac)
            for i,q in((6,a),(7,c)):L.new(q,n.inputs[i]) if hasattr(q,'links') and not isinstance(q,tuple) else setattr(n.inputs[i],'default_value',q)
            return n.outputs[2]
        k=1 if blade else .42
        c=mix(s.outputs[1],(.024,.074,.020,1),(.040,.104,.030,1)) if blade else mix(s.outputs[1],(.0105,.027,.0082,1),(.0175,.039,.0125,1));c=mix(s.outputs[2],c,(.075*k,.12*k,.035*k,1)) if 0 else c
        if blade:
            oi=t.nodes.new('ShaderNodeObjectInfo');no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=90;L.new(g.outputs['Position'],no.inputs['Vector']);mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=.42;mr.inputs[2].default_value=.75;L.new(no.outputs[0],mr.inputs[0]);c=mix(mr.outputs[0],c,(.050,.105,.030,1))
        else:
            no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=60;no.inputs['Detail'].default_value=6;L.new(g.outputs['Position'],no.inputs['Vector']);bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.9;bp.inputs['Distance'].default_value=.03;L.new(no.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
        c=mix(s.outputs[0],c,(.62,.65,.62,1));L.new(c,b.inputs['Base Color']);setp(b,r=.55 if blade else 1,sp=.12 if blade else 0)
    return f
nmat('blade',grassy(True));nmat('turf',grassy(False))
nmat('conc',lambda t,b,L:setp(b,col=(.10,.105,.115,1),r=.85));nmat('seat',lambda t,b,L:setp(b,col=(.030,.045,.075,1),r=.38));nmat('steel2',lambda t,b,L:setp(b,col=(.12,.125,.135,1),r=.45,m=.7))
nmat('lamp',lambda t,b,L:setp(b,col=(0,0,0,1),em=(1,.96,.88,1),es=160));nmat('glowstrip',lambda t,b,L:setp(b,col=(0,0,0,1),em=(1,.62,.32,1),es=.20))
nmat('frame',lambda t,b,L:setp(b,col=(.012,.012,.013,1),r=.34,coat=.25));nmat('board',lambda t,b,L:setp(b,col=(.022,.022,.024,1),r=.7))
def pcb(t,b,L):setp(b,col=(.008,.11,.045,1),r=.32,coat=.5)
nmat('pcb',pcb);nmat('pcb2',lambda t,b,L:setp(b,col=(.01,.045,.16,1),r=.32,coat=.5));nmat('alu',lambda t,b,L:setp(b,col=(.62,.63,.65,1),r=.28,m=1));nmat('goldp',lambda t,b,L:setp(b,col=(.85,.58,.2,1),r=.3,m=1))
nmat('plastic',lambda t,b,L:setp(b,col=(.02,.02,.022,1),r=.5));nmat('fabric',lambda t,b,L:setp(b,col=(.035,.036,.04,1),r=.95));nmat('pir',lambda t,b,L:setp(b,col=(.82,.83,.8,1),r=.4,sss=.3));nmat('chip',lambda t,b,L:setp(b,col=(.012,.012,.014,1),r=.42))
def glass(t,b,L):
    g=t.nodes.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.015;g.inputs[0].default_value=(.8,.85,.9,1);tr=t.nodes.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(.90,.92,.93,1);f=t.nodes.new('ShaderNodeFresnel');f.inputs[0].default_value=1.62;m=t.nodes.new('ShaderNodeMixShader');L.new(f.outputs[0],m.inputs[0]);L.new(tr.outputs[0],m.inputs[1]);L.new(g.outputs[0],m.inputs[2]);L.new(m.outputs[0],t.nodes['Material Output'].inputs[0])
nmat('glass',glass)
nmat('led',lambda t,b,L:setp(b,col=(.8,.78,.74,1),r=.5,em=(1,.60,.34,1),es=0))
UI=bpy.data.images.load(__import__('os').path.abspath('blender/ui.png'))
def scr(t,b,L):
    im=t.nodes.new('ShaderNodeTexImage');im.image=UI;setp(b,col=(.004,.005,.006,1),r=.06,sp=.9,es=0);L.new(im.outputs[0],b.inputs['Emission Color'])
nmat('ui',scr);nmat('lens2',lambda t,b,L:setp(b,col=(.01,.015,.03,1),r=.03,coat=1));nmat('ribbon',lambda t,b,L:setp(b,col=(.55,.55,.55,1),r=.5));nmat('red2',lambda t,b,L:setp(b,col=(.35,.02,.02,1),r=.45))
def haze(n,Ld=230,col=(.030,.044,.075,1)):
    t=MATS[n].node_tree;L=t.links;out=t.nodes['Material Output'];src=out.inputs[0].links[0].from_socket;cd=t.nodes.new('ShaderNodeCameraData');a=t.nodes.new('ShaderNodeMath');a.operation='DIVIDE';a.inputs[1].default_value=-Ld;L.new(cd.outputs['View Distance'],a.inputs[0]);e=t.nodes.new('ShaderNodeMath');e.operation='EXPONENT';L.new(a.outputs[0],e.inputs[0]);em=t.nodes.new('ShaderNodeEmission');em.inputs[0].default_value=col;m=t.nodes.new('ShaderNodeMixShader');L.new(e.outputs[0],m.inputs[0]);L.new(em.outputs[0],m.inputs[1]);L.new(src,m.inputs[2]);L.new(m.outputs[0],out.inputs[0])
for n in('turf','blade','conc','seat'):haze(n)
# ---- big meshes straight from arrays
def bigmesh(n,vs,qs,m,smooth=False):
    me=bpy.data.meshes.new(n);vs=np.asarray(vs,np.float32);qs=np.asarray(qs,np.int32);k=qs.shape[1];me.vertices.add(len(vs));me.vertices.foreach_set('co',vs.ravel());me.loops.add(qs.size);me.loops.foreach_set('vertex_index',qs.ravel());me.polygons.add(len(qs));me.polygons.foreach_set('loop_start',np.arange(0,qs.size,k));me.update(calc_edges=True);o=bpy.data.objects.new(n,me);COL.objects.link(o);me.materials.append(MATS[m]);return o
bpy.ops.mesh.primitive_plane_add(size=1);t=bpy.context.object;t.scale=(130,190,1);t.data.materials.append(MATS['turf'])
# grass patches: 1 m squares, instanced along the camera path and around the mirror
def patch(n,N):
    x=R.random(N)-.5;y=R.random(N)-.5;h=.024+R.random(N)*.022;a=R.random(N)*6.283;lean=(R.random(N)*.022+.004);la=R.normal(0,1.3,N)+(0);w=.0016+R.random(N)*.0016
    cx,sx=np.cos(a)*w,np.sin(a)*w;dx,dy=np.cos(la)*lean,np.sin(la)*lean
    v=np.stack([np.stack([x-cx,y-sx,0*h],1),np.stack([x+cx,y+sx,0*h],1),np.stack([x+cx*.8+dx*.35,y+sx*.8+dy*.35,h*.6],1),np.stack([x-cx*.8+dx*.35,y-sx*.8+dy*.35,h*.6],1),np.stack([x+dx,y+dy,h],1)],1).reshape(-1,3);b=np.arange(N)[:,None]*5
    q=np.concatenate([b+np.array([[0,1,2,3]]),b+np.array([[3,2,4,4]])]);tri=np.concatenate([b+np.array([[0,1,2]]),b+np.array([[0,2,3]]),b+np.array([[3,2,4]])]);o=bigmesh(n,v,tri,'blade');COL.objects.unlink(o);return o.data
PA=[patch('g%d'%i,9000) for i in range(3)]
for ix in range(-24,25):
    for iy in range(-44,5):
        d=min(abs(iy-OY),1e9)
        o=bpy.data.objects.new('gi',PA[random.randrange(3)]);o.location=(ix,iy,0);COL.objects.link(o)
# ---- the bowl: rounded rectangle, two decks of real seats
def ring(off,z,n=None,step=.55,rc=16):
    hx,hy=30+off,61+off;r=rc+off;pts=[];per=[(hx,-hy+r,hx,hy-r),(hx-r,hy,-hx+r,hy),(-hx,hy-r,-hx,-hy+r),(-hx+r,-hy,hx-r,-hy)];cs=[(hx-r,hy-r,0),(-hx+r,hy-r,90),(-hx+r,-hy+r,180),(hx-r,-hy+r,270)]
    out=[]
    for (x0,y0,x1,y1),(cx,cy,a0) in zip(per,cs):
        L=math.hypot(x1-x0,y1-y0);k=max(2,int(L/step));s=np.linspace(0,1,k,endpoint=False);nx,ny=(y1-y0)/L,-(x1-x0)/L;out.append(np.stack([x0+(x1-x0)*s,y0+(y1-y0)*s,np.full(k,nx),np.full(k,ny)],1))
        k=max(2,int(r*pi/2/step));a=np.radians(a0)+np.linspace(0,pi/2,k,endpoint=False);out.append(np.stack([cx+r*np.cos(a),cy+r*np.sin(a),np.cos(a),np.sin(a)],1))
    return np.concatenate(out)
box8=np.array([[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])
SV=[];SQ=[];CV=[];CQ=[];ns=0;nc=0
def strip(a,za,b,zb):
    global nc
    k=len(a);v=np.concatenate([np.column_stack([a[:,:2],np.full(k,za)]),np.column_stack([b[:,:2],np.full(k,zb)])]);i=np.arange(k);j=(i+1)%k;CV.append(v);CQ.append(np.stack([i,j,j+k,i+k],1)+nc);nc+=2*k
def ringN(off,N=420):
    p=ring(off,0,step=1.0);return p[np.linspace(0,len(p)-1,N).astype(int)]
def deck(o0,z0,rows,dz,dx):
    global ns
    for r in range(rows):
        o=o0+r*dx;z=z0+r*dz;a,b=ring(o,0,step=1.6),ring(o+dx,0,step=1.6);m=min(len(a),len(b));idx=lambda q:q[np.linspace(0,len(q)-1,420).astype(int)]
        a,b=idx(a),idx(b);strip(a,z,b,z);strip(b,z,b,z+dz)
        p=ring(o+dx*.45,0);s=np.arange(len(p));keep=(s%24>1);p=p[keep];n=p[:,2:];tn=np.stack([-n[:,1],n[:,0]],1)
        for (w,d0,d1,h0,h1) in((.23,-.20,.16,.40,.46),(.23,.15,.21,.44,.86)):
            c=[]
            for u,dv,h in((-w,d0,h0),(w,d0,h0),(w,d1,h0),(-w,d1,h0),(-w,d0,h1),(w,d0,h1),(w,d1,h1),(-w,d1,h1)):c.append(np.column_stack([p[:,:2]+tn*u+n*dv,np.full(len(p),z+h)]))
            v=np.stack(c,1).reshape(-1,3);SV.append(v);SQ.append((np.arange(len(p))[:,None,None]*8+box8[None]).reshape(-1,4)+ns);ns+=len(v)
    return o0+rows*dx,z0+rows*dz
o1,z1=deck(0,1.4,26,.40,.82);w=ringN(0);strip(w,0,w,1.4)
q=ringN(o1);strip(q,z1,q,z1+3.2)
o2,z2=deck(o1-2.5,z1+3.6,24,.56,.80);e=ringN(o1-2.5);strip(e,z1+2.6,e,z1+3.6);f=ringN(o1+6);strip(e,z1+2.6,f,z1+2.9)
g=ringN(o2);strip(g,z2,g,z2+4)
r0=ringN(o2-13);strip(r0,z2+7.0,g,z2+4.6);strip(r0,z2+7.0,r0,z2+7.7);strip(r0,z2+7.7,g,z2+5.3)
bigmesh('seats',np.concatenate(SV),np.concatenate(SQ),'seat');bigmesh('concrete',np.concatenate(CV),np.concatenate(CQ),'conc')
# warm concourse line between decks
c0=ringN(o1-.1);k=len(c0);v=np.concatenate([np.column_stack([c0[:,:2],np.full(k,z1+1.4)]),np.column_stack([c0[:,:2],np.full(k,z1+2.1)])]);i=np.arange(k);j=(i+1)%k;fl=np.stack([i,j,j+k,i+k],1);fl=fl[(i%7)<5];bigmesh('conco',v,fl,'glowstrip')
# floodlights along the roof edge
LV=[];LQ=[];nl=0
rp=ring(o2-13.2,0,step=1);
def lights(cx,cy,n,cols,rows):
    global nl
    tn=V((-n[1],n[0],0));up=V((0,0,1));inn=V((-n[0],-n[1],-.55)).normalized();u=tn;w=inn.cross(u).normalized();C=V((cx,cy,z2+9.2));
    for a in range(cols):
        for b in range(rows):
            p=C+u*(a-(cols-1)/2)*.62+w*(b-(rows-1)/2)*.62+inn*.26;ring_=[p+u*cos(t)*.22+w*sin(t)*.22 for t in np.linspace(0,2*pi,10,endpoint=False)];LV.extend([tuple(q) for q in ring_]);LQ.append(list(range(nl,nl+10)));nl+=10
    s=rbox('hd',(0,0,0),(cols*.64+.3,.25,rows*.64+.3),'plastic',.04);s.data.materials[0]=MATS['steel2'];s.location=C;s.rotation_mode='QUATERNION';s.rotation_quaternion=(-inn).to_track_quat('Y','Z')
    l=bpy.data.lights.new('fl','SPOT');l.energy=135000;l.spot_size=math.radians(74);l.spot_blend=.8;l.shadow_soft_size=1.6;l.color=(1,.955,.88);lo=bpy.data.objects.new('fl',l);COL.objects.link(lo);lo.location=C+inn*.6;lo.rotation_euler=(V((cx*.15,cy*.35,0))-C).to_track_quat('-Z','Y').to_euler()
P=ring(o2-13.2,0,step=.5)
for tx,ty in((-46,-34),(-46,6),(-46,44),(46,-34),(46,6),(46,44),(-17,80),(17,80)):
    i=np.argmin((P[:,0]-tx)**2+(P[:,1]-ty)**2);lights(P[i,0],P[i,1],P[i,2:],12,4)
me=bpy.data.meshes.new('lamps');me.from_pydata(LV,[],LQ);lo=bpy.data.objects.new('lamps',me);COL.objects.link(lo);me.materials.append(MATS['lamp'])
# goal post at the far end
for a,b in(((0,57,0),(0,57,3.05)),((-2.82,56,3.05),(2.82,56,3.05)),((-2.82,56,3.05),(-2.82,56,12)),((2.82,56,3.05),(2.82,56,12)),((0,57,3.05),(0,56,3.05))):
    o=tube('gp',[a,b],[.09,.09],'gold',seg=12,steps=1,up=V((.3,.9,.1)))
# sky
wd=bpy.data.worlds.new('w');SC.world=wd;wd.use_nodes=True;t=wd.node_tree;tc=t.nodes.new('ShaderNodeTexCoord');sp=t.nodes.new('ShaderNodeSeparateXYZ');cr=t.nodes.new('ShaderNodeValToRGB');no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.2;no.inputs['Detail'].default_value=7;mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,3.4)
L=t.links;L.new(tc.outputs['Generated'],sp.inputs[0]);ad=t.nodes.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';L.new(tc.outputs['Generated'],mp.inputs[0]);L.new(mp.outputs[0],no.inputs['Vector']);L.new(no.outputs[0],ad.inputs[0]);ad.inputs[1].default_value=.42;L.new(sp.outputs[2],ad.inputs[2]);L.new(ad.outputs[0],cr.inputs[0]);e=cr.color_ramp.elements;e[0].position=.12;e[0].color=(.060,.072,.105,1);e[1].position=1.0;e[1].color=(.004,.007,.017,1);x=e.new(.48);x.color=(.017,.027,.055,1);L.new(cr.outputs[0],t.nodes['Background'].inputs[0]);t.nodes['Background'].inputs[1].default_value=1.0
# ============ SMART MIRROR (metres, 1.0 wide) ============
Wm,Hm=1.02,.68;Z0=.42
def grp(n,parts,home,away,t0,t1):
    e=bpy.data.objects.new(n,None);COL.objects.link(e)
    for p in parts:p.parent=e
    e['home']=home;e['away']=away;e['t']=(t0,t1);return e
def bx(c,s,m,b=.004,**k):o=rbox('b',c,s,'black',b,3,**k);o.data.materials[0]=MATS[m];return o
bez=.085;fr=[bx((0,0,Hm/2-bez/2+.012),(Wm,.045,bez+.02),'frame',.006),bx((0,0,-Hm/2+.05),(Wm,.045,.12),'frame',.006),bx((-Wm/2+.032,0,.01),(.064,.0445,Hm-.16),'frame',.006),bx((Wm/2-.032,0,.01),(.064,.0445,Hm-.16),'frame',.006)]
gl=[bx((0,0,.018),(.90,.005,.52),'glass',.0015)]
me=bpy.data.meshes.new('ui');w,h=.442,.2486;me.from_pydata([(-w,0,-h),(w,0,-h),(w,0,h),(-w,0,h)],[],[(0,1,2,3)]);uv=me.uv_layers.new();[setattr(uv.data[i],'uv',q) for i,q in enumerate(((0,0),(1,0),(1,1),(0,1)))];uo=bpy.data.objects.new('ui',me);COL.objects.link(uo);me.materials.append(MATS['ui']);uo.location=(0,-.0095,.018)
ds=[bx((0,.004,.018),(.915,.022,.535),'plastic',.004),uo,bx((0,.017,-.20),(.30,.012,.06),'alu',.002)]
led=[]
for a,b in(((-Wm/2-.008,0,-Hm/2),(-Wm/2-.008,0,Hm/2+.02)),((-Wm/2-.008,0,Hm/2+.03),(Wm/2+.008,0,Hm/2+.03)),((Wm/2+.008,0,Hm/2+.02),(Wm/2+.008,0,-Hm/2))):
    c=[(p+q)/2 for p,q in zip(a,b)];s=(abs(a[0]-b[0])+.014,.026,abs(a[2]-b[2])+.014);led.append(bx(c,s,'led',.005))
bk=[bx((0,0,0),(Wm-.02,.014,Hm-.01),'board',.003)]
def pi4():
    o=[bx((0,0,0),(.085,.0016,.056),'pcb',.002)]
    add=lambda x,z,w,h,d,m,b=.0006:o.append(bx((x,.0008+d/2,z),(w,d,h),m,b))
    add(-.013,.002,.015,.015,.0024,'alu');add(.006,.002,.011,.015,.0012,'chip');add(.034,.018,.017,.0135,.016,'alu',.001);add(.034,-.001,.017,.0135,.016,'alu',.001);add(.033,-.019,.021,.016,.0135,'alu',.001);add(-.032,-.006,.009,.009,.0012,'chip');add(-.034,-.0265,.009,.0075,.0032,'alu');add(-.020,-.026,.0065,.0075,.003,'alu');add(-.006,-.026,.0065,.0075,.003,'alu');add(.018,-.012,.007,.007,.001,'chip')
    add(-.007,.0245,.051,.005,.0025,'chip')
    for i in range(20):
        for j in(0,1):o.append(bx((-.0313+i*.00254,.006,.0232+j*.00254),(.0007,.009,.0007),'goldp',.0001))
    for i in range(26):add(-.036+random.random()*.055,-.020+random.random()*.036,.0014,.0008,.0006,random.choice(['alu','chip','goldp']),.0001)
    for x in(-.039,.019):
        for z in(-.0245,.0245):o.append(tube('h',[(x,-.0012,z),(x,.0013,z)],[.0028]*2,'gold',seg=14,steps=1,up=V((0,0,1))));o[-1].data.materials[0]=MATS['goldp']
    j=join('pi',o);j.scale=(2.3,2.3,2.3);j.rotation_euler=(0,0,pi);act(j);bpy.ops.object.transform_apply(rotation=True,scale=True);return j
pi_=[pi4()]   # enlarged so it reads on screen
def sensor():
    o=[bx((0,0,0),(.032,.0016,.024),'pcb2',.0015)];d=ell('d',(0,-.001,0),(.0115,.013,.0115),'white');d.data.materials[0]=MATS['pir'];o.append(d);o.append(bx((0,.004,-.010),(.010,.008,.0025),'chip',.0003));j=join('pir',o);j.scale=(2.2,)*3;act(j);bpy.ops.object.transform_apply(scale=True);return j
def ldr():
    o=[bx((0,0,0),(.016,.0016,.03),'pcb2',.0012),lathe('l',[(.0,0),(.0026,0),(.0026,.0022),(.002,.0026)],'white',(0,-.001,.009),20,'Y')];o[-1].data.materials[0]=MATS['red2'];o.append(bx((0,-.002,-.004),(.006,.003,.006),'chip',.0003));j=join('ldr',o);j.scale=(2.2,)*3;act(j);bpy.ops.object.transform_apply(scale=True);return j
def cam():
    o=[lathe('c',[(.012,0),(.0165,.001),(.017,.006),(.0145,.0085),(.0125,.0085),(.011,.0065),(.004,.005)],'dark',(0,0,0),40,'Y')];o[0].data.materials[0]=MATS['plastic'];l=ell('l',(0,-.0055,0),(.0085,.0035,.0085),'ink',seg=28);l.data.materials[0]=MATS['lens2'];o.append(l);return join('cam',o)
mainz=Z0
G=[grp('frame',fr,(0,-.035,0),(-.10,-1.02,.02),.10,.86),grp('glass',gl,(0,-.012,0),(-.05,-.66,.03),.06,.76),grp('screen',ds,(0,.006,0),(0,-.30,.03),.02,.66),grp('ledring',led,(0,.0,0),(.03,.06,.05),.0,.58),grp('back',bk,(0,.030,0),(.06,.46,.03),.0,.60),grp('pi',pi_,(.18,.046,.02),(-.26,.80,.47),.0,.7),grp('cam',[cam()],(0,-.060,Hm/2-.028),(-.10,-1.40,Hm/2+.02),.24,1.0),grp('pir',[sensor()],(-.36,-.062,-Hm/2+.05),(-.52,-1.34,-.10),.22,.97),grp('ldr',[ldr()],(.36,-.060,-Hm/2+.05),(.22,-1.34,-.20),.22,.97)]
rig=bpy.data.objects.new('mrig',None);COL.objects.link(rig);rig.location=(OX,OY,mainz);rig.rotation_euler=(0,0,.0)
for e in G:e.parent=rig
# stand legs, microphone and speaker rest on the turf from the start
st=[tube('lg',[(s*.40,.03,-.30),(s*.42,.10+q,-Z0+.012)],[.011,.011],'dark',seg=14,steps=2,up=V((1,0,0))) for s in(-1,1) for q in(-.20,.16)]
for o in st:o.data.materials[0]=MATS['steel2'];o.parent=G[4]
def mic():
    o=[lathe('b',[(.052,0),(.056,.003),(.056,.008),(.050,.012),(.012,.014)],'dark',(0,0,0),48),tube('s',[(0,0,.012),(0,0,.085)],[.0055]*2,'dark',seg=14,steps=2,up=V((1,0,0))),lathe('m',[(.020,.085),(.0265,.090),(.0275,.135)],'dark',(0,0,0),48),lathe('r',[(.0282,.135),(.0288,.137),(.0288,.142),(.0282,.144)],'dark',(0,0,0),48),lathe('g',[(.0268,.144),(.0272,.19),(.0255,.207),(.019,.219),(.009,.2245),(.001,.2255)],'dark',(0,0,0),48)]
    for q,m in zip(o,('plastic','alu','plastic','alu','mesh')):q.data.materials[0]=MATS[m]
    return o
def meshm(t,b,L):
    v=t.nodes.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=420;tc=t.nodes.new('ShaderNodeTexCoord');L.new(tc.outputs['Object'],v.inputs['Vector']);r=t.nodes.new('ShaderNodeBump');r.inputs['Strength'].default_value=1;r.inputs['Distance'].default_value=.002;L.new(v.outputs[0],r.inputs['Height']);L.new(r.outputs[0],b.inputs['Normal']);setp(b,col=(.10,.10,.11,1),r=.38,m=.9)
nmat('mesh',meshm)
def fab(t,b,L):
    v=t.nodes.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=300;tc=t.nodes.new('ShaderNodeTexCoord');L.new(tc.outputs['Object'],v.inputs['Vector']);r=t.nodes.new('ShaderNodeBump');r.inputs['Strength'].default_value=.8;r.inputs['Distance'].default_value=.002;L.new(v.outputs[0],r.inputs['Height']);L.new(r.outputs[0],b.inputs['Normal']);setp(b,col=(.03,.031,.034,1),r=.9)
nmat('fab2',fab)
mi=mic();spk=[lathe('s',[(.040,0),(.044,.004),(.044,.170),(.042,.176)],'dark',(0,0,0),56),lathe('t',[(.042,.176),(.040,.180),(.030,.178)],'dark',(0,0,0),56),lathe('ri',[(.0444,.008),(.0448,.009),(.0448,.013),(.0444,.014)],'dark',(0,0,0),56)]
for q,m in zip(spk,('fab2','plastic','alu')):q.data.materials[0]=MATS[m]
for ps,x,y in((mi,-.62,-.34),(spk,.60,-.20)):
    for q in ps:q.location=(OX+x,OY+y,.022);q.scale=(1.25,)*3
# key light on the mirror so it separates from the dark
def area(loc,e,s,c):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=s;l.color=c;o=bpy.data.objects.new('a',l);COL.objects.link(o);o.location=V((OX,OY,0))+V(loc);o.rotation_euler=(V((OX,OY,.4))-o.location).to_track_quat('-Z','Y').to_euler();return o
area((-3.0,-2.2,2.4),120,1.3,(1,.95,.88));area((2.6,2.4,2.2),190,1.2,(.72,.83,1));area((.5,-4.5,3.4),40,2.2,(.9,.94,1))
CAM=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',CAM);COL.objects.link(co);SC.camera=co;CAM.dof.use_dof=True
sm=lambda x:(lambda q:q*q*(3-2*q))(max(0,min(1,x)));mx=lambda a,b,t:a+(b-a)*t
def pose(p):   # p 0..1 over the whole sequence
    d=sm(p/.50);a=max(0,min(1,(p-.50)/.36));on=sm((p-.86)/.12)
    A,B=V((-2.2,-40,1.9)),V((-.62,OY-3.0,.74));k=1-(1-d)**1.7
    loc=A.lerp(B,k);loc.z=mx(1.9,.74,sm(d));tg=V((-2.2,30,11.5)).lerp(V((OX+.02,OY,.47)),sm(d*1.04))
    rig.rotation_euler=(0,0,mx(.60,.13,sm(a)));rig.location=(OX-.16*(1-sm(a)),OY+.12*(1-sm(a)),Z0+.04*(1-sm(a)))
    co.location=loc;co.rotation_euler=(tg-loc).to_track_quat('-Z','Y').to_euler();CAM.lens=mx(22,43,d);CAM.shift_x=mx(0,-.19,sm(d));CAM.dof.focus_distance=max(.5,(V((OX,OY-.35*(1-a),.45))-loc).length);CAM.dof.aperture_fstop=mx(8,2.8,sm(d))
    for e in G:
        t0,t1=e['t'];u=max(0,min(1,(a-t0)/(t1-t0)));u=1-(1-u)**3 if u>0 else 0;u=sm(u) if u<1 else 1;h,w=V(e['home']),V(e['away']);w.y=w.y*.62+.06;e.location=w.lerp(h,u)
    MATS['led'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=2.7*on;MATS['ui'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=2.4*on
SC.render.engine='CYCLES';c=SC.cycles;c.device='CPU';c.samples=int(os.environ.get('SPP',40));c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.use_adaptive_sampling=True;c.adaptive_threshold=.04;c.max_bounces=5;c.diffuse_bounces=2;c.glossy_bounces=3;c.transmission_bounces=2;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=4
SC.render.use_persistent_data=True;SC.view_settings.view_transform='AgX';SC.view_settings.look='AgX - Medium High Contrast' if 1 else 'None';SC.view_settings.exposure=float(os.environ.get('EXP',0))
vl=SC.view_layers[0];vl.use_pass_mist=True;wd.mist_settings.start=6;wd.mist_settings.depth=170;wd.mist_settings.falloff='LINEAR'
SC.render.resolution_x=int(os.environ.get('W',1280));SC.render.resolution_y=int(os.environ.get('HH',720))
