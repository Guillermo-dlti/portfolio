import time
exec(open('blender/scene.py').read())
N1,N2=15,25;t0=time.time()
def rend(p,f,crop=None):
    if os.path.exists(f):return
    pose(p);SC.render.use_border=bool(crop);SC.render.use_crop_to_border=False
    if crop:SC.render.border_min_x,SC.render.border_max_x,SC.render.border_min_y,SC.render.border_max_y=crop
    SC.render.filepath=os.path.abspath(f);bpy.ops.render.render(write_still=True);print(f,round(time.time()-t0),flush=True)
rend(1,'blender/out/z_end.png')
for i in range(N1):rend(.5*i/N1,f'blender/out/a{i:02d}.png')
rend(.5,'blender/out/b00.png')
for i in range(1,N2):rend(.5+.5*i/(N2-1),f'blender/out/b{i:02d}.png',(.34,1,0,.92))
SC.render.use_border=False;SC.render.resolution_x=1920;SC.render.resolution_y=1080;c.samples=26
rend(1,'blender/out/hi_end.png');rend(0,'blender/out/hi_start.png');print('ALLDONE',flush=True)
