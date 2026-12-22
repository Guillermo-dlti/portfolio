import cv2,numpy as np
def grade(im,glow=1.0):
    h,w=im.shape[:2];s=cv2.resize(im,(w//4,h//4),interpolation=cv2.INTER_AREA);b=cv2.subtract(s,np.full_like(s,205));b=cv2.multiply(b,np.full_like(b,1),scale=4.5)
    g=cv2.addWeighted(cv2.GaussianBlur(b,(0,0),w/420),.55*glow,cv2.GaussianBlur(b,(0,0),w/75),.95*glow,0);g=cv2.addWeighted(g,1,cv2.GaussianBlur(b,(0,0),w/26),1.1*glow,0)
    g=cv2.LUT(cv2.resize(g,(w,h),interpolation=cv2.INTER_LINEAR),np.stack([np.clip(np.arange(256)*k,0,255) for k in(1.0,.95,.90)],1).astype(np.uint8)[None])
    return cv2.add(im,g)
