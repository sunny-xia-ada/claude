# six-fold flakes assembled from the grown feathers (sprite versions for distance)
import numpy as np,cv2
f=np.load('assets/feathers.npy').astype(np.float32); out=[]
def put(dst,src,ang,x,y,ln,wd,S):
    h,w=src.shape[:2]; c,s=np.cos(ang),np.sin(ang); d=np.array([c,s]);n=np.array([-s,c])
    p0=np.array([x,y])*S; A=np.float32([[w/2,h],[w/2,0],[0,h]]); B=np.float32([p0,p0+d*ln*S,p0+n*wd*S*.5]); M=cv2.getAffineTransform(A,B); q=cv2.warpAffine(src,M,(dst.shape[1],dst.shape[0]),flags=cv2.INTER_AREA); dst[:]=q+dst*(1-q[...,3:4])
for k,(a,b,l2,off) in enumerate([(3,0,.42,.45),(5,1,.36,.5),(6,3,.34,.55),(0,5,.5,.38)]):
    S=1024; im=np.zeros((S,S,4),np.float32); sa=[cv2.resize(cv2.GaussianBlur(f[i],(0,0),1.2),(170,512),interpolation=cv2.INTER_AREA) for i in(a,b)]
    for i in range(6):
        t=i*np.pi/3-np.pi/2; dx,dy=np.cos(t),np.sin(t)
        for sd in(-1,1):
            for o,sc in((off,1.),(off*.55,.7)): put(im,sa[1],t+sd*np.pi/3.2,.5+dx*.47*o,.5+dy*.47*o,l2*.42*sc,.085*sc,S)
        put(im,sa[0],t,.5+dx*.015,.5+dy*.015,.47,.13,S)
    out.append(cv2.resize(im,(512,512),interpolation=cv2.INTER_AREA))
o=np.stack(out).astype(np.float16); np.save('assets/flakes.npy',o)
v=np.concatenate(list(o.astype(np.float32)),1); cv2.imwrite('prev/flakes.png',np.clip(v[...,:1]*1.5+.12*(1-v[...,3:4]),0,1)**(1/2.2)*255)
