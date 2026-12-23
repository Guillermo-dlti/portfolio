"""The walk through the tunnel, out to where the flight to the Smart Mirror starts.
python blender/walk.py renders the key frames to blender/out/walk/, and the depth of every frame of the site,
193 in all. blender/walk_post.py makes the ones in between from their two keys and the depth, which takes
seconds instead of 40 s each. About 90 minutes on 2 cores."""
import os
src=open('blender/views.py').read()
def cut(s,a,b):i,j=s.index(a),s.index(b);return s[:i]+s[j:]
# The scene of views.py without its lit seats and big screen, and with the parts of the mirror in place
src=cut(src,'for o in list(COL.objects):','CAM.dof.use_dof=False;from bpy_extras');src=cut(src,'# ---- commits:','# ---- the tunnel under');exec(src[:src.index('F=(pi/2,0,0)')])
pose(0);P1,R1,L1=co.location.copy(),co.rotation_euler.copy(),CAM.lens;CAM.dof.use_dof=False
LAST=192;Y0_,OUT=-91,-59
def walk(t):
    """Camera at t, from 0 (in the tunnel) to 1 (start of the flight): steady, and slowing at the end"""
    e=.22;v=1/(1-e/2);u=t*v if t<1-e else 1-v*(1-t)**2/(2*e);y=mx(Y0_,P1.y,u);k=sm((y-OUT)/(P1.y-OUT))
    return V((mx(0,P1.x,k),y,mx(1.62,P1.z,k))),(mx(pi/2,R1.x,k),0,mx(0,R1.z,k)),mx(25,L1,k)
if __name__=='__main__':
    import json,numpy as np
    os.makedirs('blender/out/walk',exist_ok=True);SC.render.use_persistent_data=True;SC.render.resolution_x,SC.render.resolution_y=1280,720;c.samples=8
    lamps=[o for o in COL.objects if o.type=='LIGHT' and o.data.type=='AREA']
    # Every frame near the way out, where the most shows, every other one in the rest of the tunnel and every fourth outside
    order=[i for i in range(LAST+1) if (i%2==0 or i>60 if i<=104 else i%4==0)]
    json.dump([[*p,*r,l] for p,r,l in(walk(i/LAST) for i in range(LAST+1))],open('blender/out/walk/path.json','w'))
    for i in order:
        f=os.path.abspath(f'blender/out/walk/k{i:03d}.png')
        if os.path.exists(f):continue
        p,r,l=walk(i/LAST);co.location,co.rotation_euler,CAM.lens=p,r,l
        # The mirror's own lights would show on the tunnel's floor
        for o in lamps:o.hide_render=p.y<-57
        SC.render.filepath=f;bpy.ops.render.render(write_still=True);print('KEY',i,flush=True)
    c.samples=1;c.use_denoising=False;c.max_bounces=0;vl.use_pass_z=True
    im=SC.render.image_settings;im.media_type='MULTI_LAYER_IMAGE';im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='32'
    for i in range(LAST+1):
        f=os.path.abspath(f'blender/out/walk/z{i:03d}.exr')
        if os.path.exists(f):continue
        p,r,l=walk(i/LAST);co.location,co.rotation_euler,CAM.lens=p,r,l;SC.render.filepath=f;bpy.ops.render.render(write_still=True)
    print('WALKDONE',flush=True)
