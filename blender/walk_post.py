"""Makes public/scenes/walk/ from what blender/walk.py rendered. Needs OpenEXR, OpenCV and Pillow."""
import json,os,sys,cv2,numpy as np,OpenEXR
from PIL import Image
sys.path.insert(0,'blender');from post import grade
D='blender/out/walk/';OUT='public/scenes/walk/';W,H=1280,720;P=json.load(open(D+'path.json'));N=len(P)
xs,ys=np.meshgrid(np.arange(W)+.5-W/2,H/2-np.arange(H)-.5)
def rot(x,y,z):
    c,s=np.cos,np.sin;X=np.array([[1,0,0],[0,c(x),-s(x)],[0,s(x),c(x)]]);Z=np.array([[c(z),-s(z),0],[s(z),c(z),0],[0,0,1]]);return Z@X
def depth(i):
    f=OpenEXR.File(f'{D}z{i:03d}.exr');return np.minimum(next(c.pixels for p in f.parts for k,c in p.channels.items() if k.endswith('Depth.Z')),4000).astype(np.float32)
KEYS=sorted(int(f[1:4]) for f in os.listdir(D) if f[0]=='k')
key=lambda i:cv2.imread(f'{D}k{i:03d}.png')
def seen(world,i,image,z):
    """What a key shows at each of these points, and whether it sees them"""
    *l,rx,ry,rz,lens=P[i];q=(world-np.array(l))@rot(rx,ry,rz);f=lens/36*W;d=np.maximum(-q[...,2],1e-3)
    u=(q[...,0]/d*f+W/2-.5).astype(np.float32);v=(H/2-q[...,1]/d*f-.5).astype(np.float32)
    zz=cv2.remap(z,u,v,cv2.INTER_NEAREST,borderMode=cv2.BORDER_REPLICATE)
    ok=(abs(zz-d)<.04*d+.02)&(u>-1)&(u<W)&(v>-1)&(v<H)
    ok=cv2.erode(ok.astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32)
    # It counts less towards its borders, so where a key ends does not show in what the floor mirrors
    e=np.clip(np.minimum(np.minimum(u/W,1-u/W),np.minimum(v/H,1-v/H))/.3,0,1);ok*=.002+e*e*(3-2*e)
    return cv2.remap(image,u,v,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32),cv2.GaussianBlur(ok,(0,0),.8)
def between(i,a,b):
    """Frame i, from the keys at frames a and b"""
    *l,rx,ry,rz,lens=P[i];f=lens/36*W;z=depth(i);ray=np.stack([xs/f,ys/f,-np.ones_like(xs)],-1)*z[...,None]
    world=ray@rot(rx,ry,rz).T+np.array(l);t=(i-a)/(b-a)
    A,oa=seen(world,a,key(a),depth(a));B,ob=seen(world,b,key(b),depth(b));wa=((1-t)*oa+1e-6)[...,None];wb=(t*ob+1e-6)[...,None]
    out=(A*wa+B*wb)/(wa+wb)
    # What the tunnel's floor mirrors does not move with the floor: it stays about where it was in the view
    floor=lambda w:((w[...,2]<.06)&(w[...,1]<-57.3)).astype(np.float32)
    def at(k):
        *m,qx,qy,qz,n=P[k];g=n/36*W;d=depth(k);return key(k).astype(np.float32),floor((np.stack([xs/g,ys/g,-np.ones_like(xs)],-1)*d[...,None])@rot(qx,qy,qz).T+np.array(m))
    soft=lambda m,n:cv2.GaussianBlur(cv2.erode(m,np.ones((n,n),np.uint8)),(0,0),n/4)[...,None]
    (a_,fa),(b_,fb)=at(a),at(b);fa=(1-t)*soft(fa,5)+1e-6;fb=t*soft(fb,5)+1e-6;m=soft(floor(world)*np.maximum(fa[...,0]>.01,fb[...,0]>.01),5)
    out=out*(1-m)+(a_*fa+b_*fb)/(fa+fb)*m
    return np.clip(out+.5,0,255).astype(np.uint8)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for i in range(N):
        im=grade(key(i) if i in KEYS else between(i,max(k for k in KEYS if k<i),min(k for k in KEYS if k>i)))
        Image.fromarray(im[...,::-1]).save(f'{OUT}{i:03d}.webp',quality=74,method=6)
