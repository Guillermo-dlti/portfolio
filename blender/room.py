# The room of the skills section: lockers ahead, the board on the wall to the right.
# DO='lit board dim flash pano' picks the renders. Q scales them (1.2 for the site, 1 for pano) and SPP sets the samples (40).
import bpy,math,random,os,time
import numpy as np
from mathutils import Vector as V
exec(open('blender/lib.py').read())
random.seed(4)
SC=bpy.context.scene
def M(n,col,r=.5,m=0,em=None,es=0,noise=None,bump=0,scale=8,stretch=(1,1,1)):
    a=bpy.data.materials.new(n);a.use_nodes=True;t=a.node_tree;b=t.nodes['Principled BSDF'];L=t.links;b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if em:b.inputs['Emission Color'].default_value=(*em,1);b.inputs['Emission Strength'].default_value=es
    if noise or bump:
        tc=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=scale;no.inputs['Detail'].default_value=9;L.new(tc.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],no.inputs['Vector'])
        if noise:
            c=t.nodes.new('ShaderNodeValToRGB');c.color_ramp.elements[0].position=.34;c.color_ramp.elements[1].position=.7;c.color_ramp.elements[0].color=(*col,1);c.color_ramp.elements[1].color=(*noise,1);L.new(no.outputs[0],c.inputs[0]);L.new(c.outputs[0],b.inputs['Base Color'])
        if bump:p=t.nodes.new('ShaderNodeBump');p.inputs['Strength'].default_value=bump;p.inputs['Distance'].default_value=.01;L.new(no.outputs[0],p.inputs['Height']);L.new(p.outputs[0],b.inputs['Normal'])
    MATS[n]=a;return a
def B(c,s,m,b=.006):
    o=rbox('b',c,s,'dark',b,3);o.data.materials[0]=MATS[m];return o
mat('dark','#111111')
M('wall',(.045,.05,.058),.8,noise=(.095,.102,.112),bump=.3,scale=2);M('wood',(.052,.026,.012),.45,noise=(.12,.062,.028),bump=.12,scale=5,stretch=(1,6,30));M('woodh',(.06,.03,.014),.42,noise=(.13,.068,.03),bump=.1,scale=5,stretch=(30,6,1))
M('slate',(.010,.017,.016),.62,noise=(.020,.031,.029),scale=1.7,stretch=(1,1,2.2));M('chalk',(.75,.75,.72),.95);M('chalkb',(.72,.44,.18),.95);M('felt',(.03,.032,.036),1);M('metal',(.10,.105,.115),.38,.8);M('lamp',(0,0,0),em=(1,.86,.66),es=14);M('hook',(.5,.36,.16),.3,1)
M('leather',(.20,.062,.024),.46,bump=.3,scale=190);M('towel',(.42,.43,.42),1,bump=.7,scale=120);M('floor',(.02,.022,.026),.22,noise=(.034,.036,.04),scale=3)
def light(loc,tgt,e,s,c=(1,.86,.68),sy=None):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=s;l.color=c
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('a',l);SC.collection.objects.link(o);o.location=loc;o.rotation_euler=(V(tgt)-V(loc)).to_track_quat('-Z','Y').to_euler();return o
w=bpy.data.worlds.new('w');SC.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.03,.05,1)
cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);SC.collection.objects.link(co);SC.camera=co
SC.render.engine='CYCLES';c=SC.cycles;c.device='CPU';c.samples=48;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.use_adaptive_sampling=True;c.adaptive_threshold=.04;c.max_bounces=5
SC.view_settings.view_transform='AgX';SC.view_settings.look='AgX - Medium High Contrast';SC.render.resolution_x=1600;SC.render.resolution_y=900
def clear():
    for o in list(bpy.data.objects):
        if o!=co:bpy.data.objects.remove(o)
clear()
DO=set(os.environ.get('DO','').split());Q=float(os.environ.get('Q',1))
CX,CY,CZ=0,-4.6,1.40;RX=5.25   # the eye, and the wall of the board to the right
def grp(name,fn,rot=0,loc=(0,0,0)):
    a=set(bpy.data.objects);fn();e=bpy.data.objects.new(name,None);SC.collection.objects.link(e)
    for o in set(bpy.data.objects)-a:
        if o!=e:o.parent=e
    e.rotation_euler=(0,0,rot);e.location=loc
def b_():
    global BW,BH,z
    BW,BH=4.0,1.98;z=1.50
    B((0,.03,z),(BW,.03,BH),'slate',.002)
    for s in(-1,1):B((0,0,z+s*(BH/2+.045)),(BW+.18,.09,.09),'woodh',.012);B((s*(BW/2+.045),0,z),(.09,.09,BH),'wood',.012)
    B((0,-.06,z-BH/2-.055),(BW*.62,.12,.022),'woodh',.006)
    for x,m,a in((-.55,'chalk',.1),(-.40,'chalkb',-.2),(-.27,'chalk',.3)):
        o=tube('ch',[(x,-.07,z-BH/2-.034),(x+.075,-.07+.02*a,z-BH/2-.034)],[.0085]*2,'dark',seg=12,steps=1,up=V((0,0,1)));o.data.materials[0]=MATS[m]
    B((.55,-.065,z-BH/2-.022),(.17,.055,.022),'woodh',.005);B((.55,-.065,z-BH/2-.037),(.17,.055,.02),'felt',.004)
    o=tube('rod',[(-1.15,-.42,z+1.2),(1.15,-.42,z+1.2)],[.022]*2,'dark',seg=16,steps=1,up=V((0,0,1)));o.data.materials[0]=MATS['metal']
    for x in(-.8,.8):q=tube('arm',[(x,.07,z+1.23),(x,-.42,z+1.2)],[.009]*2,'dark',seg=10,steps=1,up=V((0,0,1)));q.data.materials[0]=MATS['metal']
    light((0,-.42,z+1.17),(0,.03,z-.3),46,2.2,sy=.05);light((0,-3.4,2.6),(0,0,1.4),26,2.4,(.70,.80,1))
grp('board',b_,-math.pi/2,(RX,CY,0))
lamps=[o for o in bpy.data.objects if o.type=='LIGHT']
def l_():
    global LG
    # lockers: three open stalls
    W=1.12;H=2.35;D=.62;GX=[-W,0,W]

    for i in range(4):B(((i-1.5)*W,.34,H/2+.05),(.05,D+.06,H+.1),'wood',.006)
    B((0,.34,H+.08),(3*W+.05,D+.06,.10),'woodh',.008);B((0,.63,H/2),(3*W,.03,H),'wood',.002);B((0,.34,.05),(3*W+.05,D+.06,.10),'woodh',.008)
    B((0,.30,.50),(3*W-.05,D+.10,.06),'woodh',.012)
    LG=[]
    for k,x in enumerate(GX):
        B((x,.40,1.92),(W-.05,.44,.035),'woodh',.005)
        st=B((x,.10,1.895),(W-.16,.016,.012),'lamp',.002);st.name='strip%d'%k
        LG.append([st,light((x,.12,1.885),(x,.42,.6),17,W-.2,sy=.03),light((x,.14,2.28),(x,.5,1.9),4.5,W-.3,sy=.03)])
        for h in(-.36,.36):q=tube('hk',[(x+h,.62,1.70),(x+h,.54,1.69),(x+h,.52,1.735)],[.008]*3,'dark',seg=10,steps=8,up=V((1,0,0)));q.data.materials[0]=MATS['hook']
    A_,B_=.142,.086;rad=lambda u:B_*max(0,1-abs(u/A_)**1.9)**.80
    b=lathe('ball',[(max(rad(-A_+2*A_*i/40),.0005),-A_+2*A_*i/40) for i in range(41)],'dark',(0,0,0),48);b.data.materials[0]=MATS['leather'];b.rotation_euler=(.2,1.45,.5);b.location=(GX[0]-.18,.34,2.02)
    for j in range(3):B((GX[1]+.24,.36,1.965+j*.05),(.32,.26,.046),'towel',.02)
    for j,(w_,m) in enumerate(((.30,'felt'),(.27,'wood'),(.29,'metal'))):B((GX[2]-.2,.36,1.955+j*.04),(w_,.22,.036),m,.004)
grp('lock',l_)
# the room
B((RX-4,.80,1.6),(14,.1,3.6),'wall');B((RX+.17,-4,1.6),(.1,12,3.6),'wall');B((RX-5,-4,-.05),(16,12,.1),'floor')
M('ceil',(.012,.014,.018),.9);B((RX-5,-4,3.35),(16,12,.1),'ceil')
B((RX+.10,-4,.07),(.03,12,.14),'metal',.004);B((RX-1.75,.73,.07),(3.8,.03,.14),'metal',.004)
# a bench by the corner, seen while turning
B((3.35,-1.15,.46),(.42,2.2,.06),'woodh',.015)
for y in(-1.9,-.4):B((3.35,y,.21),(.34,.05,.42),'metal',.006)
amb=light((0,-5.5,3.1),(0,.3,1.2),16,3,(.62,.75,1));amb2=light((2.6,-3.4,3.2),(3.2,-1,0),24,1.6,(.62,.75,1))
torch=light((.05,CY+.05,CZ+.05),(0,.4,CZ-.1),62,.10,(1,.95,.86));torch.data.spread=math.radians(100)
def lockers(on):
    for g in LG:
        g[0].data.materials[0]=MATS['lamp' if on else 'metal'];g[1].hide_render=g[2].hide_render=not on
def still(n,yaw):
    cd.type='PERSP';SC.render.resolution_x=int(1600*Q);SC.render.resolution_y=int(900*Q);cd.lens=40
    co.location=(CX,CY,CZ);co.rotation_euler=(math.pi/2-(.035 if not yaw else -.012),0,-yaw);SC.render.filepath=os.path.abspath(f'blender/out/room_{n}.png');t=time.time();bpy.ops.render.render(write_still=True);print(n,round(time.time()-t),flush=True)
def pano(n):
    cd.type='PANO';cd.panorama_type='EQUIRECTANGULAR'
    cd.longitude_min,cd.longitude_max=math.radians(-28),math.radians(118);cd.latitude_min,cd.latitude_max=math.radians(-20),math.radians(20)
    SC.render.resolution_x=int(3650*Q);SC.render.resolution_y=int(1000*Q);co.location=(CX,CY,CZ);co.rotation_euler=(math.pi/2,0,0);SC.render.filepath=os.path.abspath(f'blender/out/room_{n}.png');t=time.time();bpy.ops.render.render(write_still=True);print(n,round(time.time()-t),flush=True)
c.samples=int(os.environ.get('SPP',48))
SC.render.image_settings.color_depth='16';torch.hide_render=True;lockers(True)
if 'lit' in DO:still('lit',0)
if 'board' in DO:still('board',math.pi/2)
if 'pano' in DO:pano('pano')
for o in lamps:o.hide_render=True
lockers(False)
SC.view_settings.exposure=2.2   # stored light, darkened by the page
if 'dim' in DO:still('dim',0)
SC.view_settings.exposure=0
torch.hide_render=False
if 'flash' in DO:still('flash',0)
print('ALLDONE')
