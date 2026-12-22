import re,json,time
src=open('blender/scene.py').read()
a="bigmesh('seats',np.concatenate(SV),np.concatenate(SQ),'seat');bigmesh('concrete',np.concatenate(CV),np.concatenate(CQ),'conc')";assert a in src
src=src.replace(a,"""V0,Q0_=np.concatenate(SV),np.concatenate(SQ);cc=V0[Q0_].mean(1);k_=~((abs(cc[:,0])<2.9)&(cc[:,1]<-55)&(cc[:,2]<4.2));bigmesh('seats',V0,Q0_[k_],'seat')
V1,Q1_=np.concatenate(CV),np.concatenate(CQ);lo_=V1[Q1_].min(1);hi_=V1[Q1_].max(1);k_=~((lo_[:,0]<2.7)&(hi_[:,0]>-2.7)&(hi_[:,1]<-55)&(lo_[:,2]<3.6));bigmesh('concrete',V1,Q1_[k_],'conc')""")
exec(src)
for o in list(COL.objects):
    if o.name.startswith(('mrig','frame','glass','screen','ledring','back','pi','cam','pir','ldr')) or (o.location-V((OX,OY,0))).length<1.2 or o.parent:o.hide_render=True
for o in COL.objects:
    if o.type=='LIGHT' and o.data.type=='AREA':o.hide_render=True
CAM.dof.use_dof=False;from bpy_extras.object_utils import world_to_camera_view as wc
def em(n,c,s):nmat(n,lambda t,b,L:setp(b,col=(0,0,0,1),em=(*c,1),es=s))
# ---- commits: one 3x3 seat block per day on the east stand
CAL=open('blender/calendar.txt').read().strip()
for i,(c_,s_) in enumerate((((1,.66,.36),.55),((1,.72,.42),1.3),((1,.80,.55),2.8),((1,.90,.74),5.5))):em('L%d'%(i+1),c_,s_)
LS={1:[],2:[],3:[],4:[]};cent={}
for r in range(3,24):
    o=r*.82;z=1.4+r*.40;p=ring(o+.82*.45,0);k=np.where((p[:,2]>.999))[0];p=p[k];n0=(len(p)-159)//2
    for s_ in range(159):
        wk=52-s_//3;dy=6-(r-3)//3;lv=int(CAL[wk*7+dy]);q=p[n0+s_]
        if s_%3==1 and (r-3)%3==1:cent[wk*7+dy]=(q[0],q[1],z+.6)
        if lv and s_%3<3:
            for (w,d0,d1,h0,h1) in((.24,-.21,.165,.395,.47),(.24,.14,.215,.435,.87)):LS[lv].append(np.array([(q[0]+dv,q[1]+u,z+h) for u,dv,h in((-w,d0,h0),(w,d0,h0),(w,d1,h0),(-w,d1,h0),(-w,d0,h1),(w,d0,h1),(w,d1,h1),(-w,d1,h1))]))
for l,v in LS.items():
    if v:bigmesh('lit%d'%l,np.concatenate(v),(np.arange(len(v))[:,None,None]*8+box8[None]).reshape(-1,4),'L%d'%l)
# ---- the big screen over the far end
SWd,SH_=30,16.875;SCY,SCZ=73,20.2
nmat('scrn',lambda t,b,L:setp(b,col=(.004,.005,.007,1),r=.4));sb=rbox('sb',(0,SCY+.9,SCZ),(SWd+1.5,1.6,SH_+1.5),'dark',.12);sb.data.materials[0]=MATS['steel2'];ss=rbox('ss',(0,SCY,SCZ),(SWd,.2,SH_),'dark',.02);ss.data.materials[0]=MATS['scrn']
for x in(-11,11):q=rbox('pl',(x,SCY+1.6,6),(1.2,1.2,14),'dark',.05);q.data.materials[0]=MATS['steel2']
l=bpy.data.lights.new('sg','AREA');l.shape='RECTANGLE';l.size=SWd;l.size_y=SH_;l.energy=9000;l.color=(.72,.82,1);sg=bpy.data.objects.new('sg',l);COL.objects.link(sg);sg.location=(0,SCY-.4,SCZ);sg.rotation_euler=(-pi/2,0,0)
# ---- the tunnel under the south stand
nmat('wall',lambda t,b,L:None)
def wal(t,b,L):
    no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.6;no.inputs['Detail'].default_value=9;g=t.nodes.new('ShaderNodeNewGeometry');L.new(g.outputs['Position'],no.inputs['Vector']);cr=t.nodes.new('ShaderNodeValToRGB');e=cr.color_ramp.elements;e[0].position=.32;e[0].color=(.045,.05,.058,1);e[1].position=.72;e[1].color=(.105,.112,.122,1);L.new(no.outputs[0],cr.inputs[0]);L.new(cr.outputs[0],b.inputs['Base Color']);bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.25;bp.inputs['Distance'].default_value=.02;L.new(no.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal']);setp(b,r=.62)
nmat('wall2',wal);nmat('floor2',lambda t,b,L:setp(b,col=(.022,.024,.028,1),r=.16));nmat('band',lambda t,b,L:setp(b,col=(.16,.018,.014,1),r=.42));em('strip',(1,.93,.82),9)
Y0,Y1=-94,-57.2;ym=(Y0+Y1)/2;ly=Y1-Y0
def bb(c,s,m,b=.01):o=rbox('tn',c,s,'dark',b,2);o.data.materials[0]=MATS[m];return o
bb((0,ym,-.06),(5.2,ly,.16),'floor2');bb((0,ym,3.35),(5.6,ly,.3),'wall2')
for s in(-1,1):
    bb((s*2.62,ym,1.65),(.35,ly,3.4),'wall2');bb((s*2.435,ym,.55),(.03,ly,.10),'band',.004);bb((s*2.40,ym,3.12),(.05,ly-.6,.045),'strip',.004)
    for i in range(10):bb((s*2.44,Y0+2+i*3.75,1.65),(.10,.16,3.4),'steel2',.01)
def mk(n,loc,rot,lens,sx=0,sy=0,spp=40,W_=1600,H_=900):
    co.location=loc;co.rotation_euler=rot;CAM.lens=lens;CAM.shift_x=sx;CAM.shift_y=sy;SC.render.resolution_x=W_;SC.render.resolution_y=H_;c.samples=spp;SC.render.filepath=__import__('os').path.abspath(f'blender/v_{n}.png');t=time.time();bpy.context.view_layer.update();bpy.ops.render.render(write_still=True);print(n,round(time.time()-t),flush=True)
F=(pi/2,0,0)
sg.hide_render=False
mk('screen',(0,-6,1.9),F,46,0,(14.6-1.9)/79*46/36,spp=28)
J={'screen':[list(wc(SC,co,V((x,SCY-.1,z))))[:2] for x,z in((-SWd/2,SCZ+SH_/2),(SWd/2,SCZ-SH_/2))]}
sg.hide_render=True;ss.hide_render=sb.hide_render=True
mk('stands',(-21,0,4.2),(pi/2+.035,0,-pi/2),21.5,0,.05,spp=36)
J['days']=[[round(v,4) for v in list(wc(SC,co,V(cent[i])))[:2]] for i in range(371)]
mk('tunnel1',(0,-91,1.62),F,25,spp=36);mk('tunnel2',(0,-77,1.62),F,25,spp=36)
json.dump(J,open('blender/views.json','w'));print('VIEWSDONE',J['screen'],flush=True)
