import time
exec(open('blender/scene.py').read())
# Run with SPP=8 in the environment, the quality of the frames on the site
N1,N2=45,73;t0=time.time()
def rend(p,f,crop=None):
    if os.path.exists(f):return
    pose(p);SC.render.use_border=bool(crop);SC.render.use_crop_to_border=False
    if crop:SC.render.border_min_x,SC.render.border_max_x,SC.render.border_min_y,SC.render.border_max_y=crop
    SC.render.filepath=os.path.abspath(f);bpy.ops.render.render(write_still=True);print(f,round(time.time()-t0),flush=True)
rend(1,'blender/out/z_end.png')
# Extra frames where the camera moves far on screen: MOVE is the largest shift in pixels between frame i and i+1, at 1440 wide
MOVE=[2,5,9,12,16,20,25,29,35,40,39,44,51,58,65,74,60,70,82,96,49,55,62,70,78,89,79,97,118,144,126,150,55,64,70,68,63,51,35,18,11,7,4,2,1];n=0
for i,d in enumerate(MOVE):
    m=max(1,round(d/22))
    for k in range(m):rend(.5*(i+k/m)/N1,f'blender/out/a{n:03d}.png');n+=1
rend(.5,'blender/out/b000.png')
for i in range(1,N2):rend(.5+.5*i/(N2-1),f'blender/out/b{i:03d}.png',(.34,1,0,.92))
SC.render.use_border=False;SC.render.resolution_x=1920;SC.render.resolution_y=1080;c.samples=26
rend(1,'blender/out/hi_end.png');rend(0,'blender/out/hi_start.png');print('ALLDONE',flush=True)
