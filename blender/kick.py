# The not found page: a field goal that sails wide right. Two backgrounds and a spinning ball with alpha.
import json,time,os
DO=set(os.environ.get('DO','bg ball').split())
exec(open('blender/scene.py').read())
for o in list(COL.objects):
    if o.name.startswith(('mrig','frame','glass','screen','ledring','back','pi','cam','pir','ldr')) or (o.location-V((OX,OY,0))).length<1.2 or o.parent or (o.type=='LIGHT' and o.data.type=='AREA'):o.hide_render=True
CAM.dof.use_dof=False;os.makedirs('blender/out',exist_ok=True)
from bpy_extras.object_utils import world_to_camera_view as wc
YP=min(v.co.y for o in COL.objects if o.name.startswith('gp') for v in o.data.vertices)
print('POST',[(o.name,[round(x,2) for x in (min(v.co[i] for v in o.data.vertices) for i in range(3))],[round(x,2) for x in (max(v.co[i] for v in o.data.vertices) for i in range(3))]) for o in COL.objects if o.name.startswith('gp')],flush=True)
for ix in range(-20,21):
    for iy in range(21,58):
        o=bpy.data.objects.new('gk',PA[random.randrange(3)]);o.location=(ix,iy,0);o.rotation_euler=(0,0,random.randrange(4)*pi/2);COL.objects.link(o)
S=float(os.environ.get('SCALE',1));SPP=int(os.environ.get('SPP',36));J={}
def shot(n,loc,tgt,lens,W_,H_,sx=0,sy=0,back=4.5):
    co.location=loc;co.rotation_euler=(V(tgt)-V(loc)).to_track_quat('-Z','Y').to_euler();CAM.sensor_fit='HORIZONTAL';CAM.lens=lens;CAM.shift_x=sx;CAM.shift_y=sy
    SC.render.resolution_x=int(W_*S);SC.render.resolution_y=int(H_*S);c.samples=SPP;bpy.context.view_layer.update()
    # the flight of the ball, projected: from the turf in front of the camera to beyond the right upright
    def path(x1,z1,N=40):
        y0=loc[1]+back;out=[]
        for i in range(N):
            t=i/(N-1);y=y0+(67-y0)*t;x=loc[0]*(1-(y-loc[1])/(56-loc[1]))+x1*t**2.2;z=.16+(z1-.16)*(t*(2.7-1.7*t))
            a=wc(SC,co,V((x,y,z)));b=wc(SC,co,V((x,y,z+.29)));out.append([round(a.x,4),round(1-a.y,4),round(abs(b.y-a.y),4),round(y-YP,1)])
        return out
    J[n]={'wide':path(8.2,7.6),'good':path(.4,7.6)}
    if 'paths' in os.environ.get('DO',''):return   # only the paths of the ball
    t=time.time();SC.render.filepath=os.path.abspath(f'blender/out/kick_{n}.png');bpy.ops.render.render(write_still=True);print(n,round(time.time()-t),flush=True)
if DO & {'bg','paths'}:
    shot('wide',(-2,24,1.15),(-2,56,5.2),30,1920,1080,-.17)
    shot('tall',(0,20,1.5),(.9,56,5.6),88,1080,1920,back=9)
    json.dump(J,open('blender/out/kick.json','w'))
if 'ball' in DO:
    # one half turn end over end is enough: the ball repeats after it, except for the laces, so a full turn is kept
    def leather(t,b,L):
        v=t.nodes.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=190;tc=t.nodes.new('ShaderNodeTexCoord');L.new(tc.outputs['Object'],v.inputs['Vector']);r=t.nodes.new('ShaderNodeBump');r.inputs['Strength'].default_value=.35;r.inputs['Distance'].default_value=.002;L.new(v.outputs[0],r.inputs['Height']);L.new(r.outputs[0],b.inputs['Normal']);setp(b,col=(.20,.062,.024,1),r=.46,coat=.12)
    nmat('leather',leather);nmat('lace',lambda t,b,L:setp(b,col=(.78,.76,.70,1),r=.6))
    A,B=.142,.086;rad=lambda u:B*max(0,1-abs(u/A)**1.9)**.80
    for o in COL.objects:
        if o.type!='LIGHT':o.hide_render=True
    n=48;prof=[(max(rad(-A+2*A*i/n),.0005),-A+2*A*i/n) for i in range(n+1)]
    parts=[lathe('ball',prof,'dark',(0,0,0),64)];parts[0].data.materials[0]=MATS['leather']
    for k in range(4):
        a=k*pi/2+pi/4;q=tube('seam',[(math.cos(a)*(rad(u)+.0004),math.sin(a)*(rad(u)+.0004),u) for u in np.linspace(-A*.96,A*.96,14)],[.0011]*14,'dark',seg=6,steps=30,up=V((math.cos(a),math.sin(a),0)));parts.append(q)
    L_=[tube('lc',[(0,-rad(u)-.0025,u) for u in np.linspace(-.05,.05,8)],[.0034]*8,'dark',seg=8,steps=16,up=V((1,0,0)))]
    for u in np.linspace(-.044,.044,8):L_.append(tube('lx',[(x,-math.sqrt(rad(u)**2-x*x)-.003,u) for x in np.linspace(-.017,.017,5)],[.0034]*5,'dark',seg=8,steps=8,up=V((0,0,1))))
    for q in L_:q.data.materials[0]=MATS['lace']
    e=bpy.data.objects.new('spin',None);COL.objects.link(e)
    for q in parts+L_:q.parent=e
    e.location=(0,40,6);co.location=(0,37,5.55);co.rotation_euler=(V((0,40,6))-co.location).to_track_quat('-Z','Y').to_euler();CAM.shift_x=CAM.shift_y=0;CAM.lens=36*3.03/.31
    for a_,l_,e_ in(((-2.2,37.6,8.4),1.2,60),((2.6,41.5,7.6),1,70)):
        l=bpy.data.lights.new('k','AREA');l.energy=e_;l.size=l_;l.color=(1,.95,.88);o=bpy.data.objects.new('k',l);COL.objects.link(o);o.location=a_;o.rotation_euler=(V((0,40,6))-V(a_)).to_track_quat('-Z','Y').to_euler()
    SC.render.film_transparent=True;SC.render.image_settings.color_mode='RGBA';SC.render.resolution_x=SC.render.resolution_y=240;c.samples=48
    for i in range(24):
        e.rotation_euler=(-2*pi*i/24,.10,.16);SC.render.filepath=os.path.abspath(f'blender/out/ball_{i:02d}.png');bpy.ops.render.render(write_still=True)
print('ALLDONE',flush=True)
