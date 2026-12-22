import math
src=open('blender/scene.py').read();i=src.index("OX,OY=0,-6.0");exec(src[:i])
def nmat(n,fn):
    m=bpy.data.materials.new(n);m.use_nodes=True;MATS[n]=m;t=m.node_tree;fn(t,t.nodes['Principled BSDF'],t.links);return m
exec(src[src.index("def setp("):src.index("IMG=")])
def wal(t,b,L):
    no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.4;no.inputs['Detail'].default_value=8;L.new(no.outputs[0],b.inputs['Roughness']);setp(b,col=(.035,.043,.060,1))
nmat('w',wal);nmat('fab',lambda t,b,L:setp(b,col=(.13,.105,.080,1),r=.95));nmat('br',lambda t,b,L:setp(b,col=(.60,.40,.17,1),r=.27,m=1));nmat('fl',lambda t,b,L:setp(b,col=(.02,.022,.027,1),r=.13));nmat('le',lambda t,b,L:setp(b,col=(0,0,0,1),em=(1,.80,.56,1),es=60))
def b(c,s,m,r=.004):o=rbox('b',c,s,'dark',r,2);o.data.materials[0]=MATS[m];return o
W,H=2.4,3.0;nw,nh,cz=1.62,1.24,1.62
for k in range(-2,3):
    x=k*W
    b((x,.15,(cz+nh/2+H+.2)/2),(W+.002,.3,H+.2-(cz+nh/2)),'w',.0005);b((x,.15,(cz-nh/2)/2),(W+.002,.3,cz-nh/2),'w',.0005)
    for s in(-1,1):b((x+s*(nw/2+(W-nw)/4),.15,cz),((W-nw)/2+.001,.3,nh+.01),'w',.0005);b((x+s*nw/2,-.005,cz),(.022,.03,nh+.044),'br');b((x,-.005,cz+s*nh/2),(nw+.044,.03,.022),'br')
    b((x,.31,cz),(nw+.1,.03,nh+.1),'fab');b((x,.20,cz+nh/2-.018),(nw-.06,.03,.012),'le');b((x,-.012,cz-nh/2-.17),(.62,.018,.13),'br',.006)
    l=bpy.data.lights.new('s','SPOT');l.energy=420;l.spot_size=1.25;l.spot_blend=1;l.color=(1,.84,.62);l.shadow_soft_size=.12;o=bpy.data.objects.new('s',l);COL.objects.link(o);o.location=(x,-1.0,3.3);o.rotation_euler=(V((x,.1,1.35))-o.location).to_track_quat('-Z','Y').to_euler()
b((0,-3,-.05),(20,6.4,.1),'fl');b((0,-.02,.07),(20,.03,.14),'br',.004)
wd=bpy.data.worlds.new('w');SC.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.05,.066,.10,1)
C=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',C);COL.objects.link(co);SC.camera=co;C.type='ORTHO';C.ortho_scale=3.0;co.location=(0,-6,1.72);co.rotation_euler=(math.pi/2-.035,0,0)
SC.render.engine='CYCLES';c=SC.cycles;c.device='CPU';c.samples=70;c.use_denoising=True;SC.view_settings.view_transform='AgX';SC.view_settings.look='AgX - Medium High Contrast';SC.render.resolution_x=960;SC.render.resolution_y=1200;SC.render.filepath=__import__('os').path.abspath('blender/v_hall.png');bpy.ops.render.render(write_still=True);print('HALL')
