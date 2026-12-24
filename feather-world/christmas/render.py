# python3 render.py [t0 t1]   resumable: skips frames already on disk
# picture at 900x1600, scaled up to 1080x1920, captions drawn on top at full size
import sys,os,cv2,numpy as np
from multiprocessing import Process
FPS=24; DUR=64; N=DUR*FPS; RW,RH=900,1600; W,H=1080,1920
def up(im):
    x=cv2.resize(im.astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); return x+.35*(x-cv2.GaussianBlur(x,(0,0),1.3))
def lay(x,t):
    t=t.astype(np.float32); a=t[...,3:]/255; return (x*(1-a)+t[...,:3]+.5).clip(0,255).astype(np.uint8)
def work(k,n,a,b):
    from engine import R; from scenes import Film; from captions import Cap
    r=R(RW,RH,msaa=0); f=Film(); tx=Cap(W,H).draw
    for i in range(a,b):
        if (i//12)%n!=k: continue
        p=f'out/{i:05d}.png'
        if os.path.exists(p): continue
        T=i/FPS; im=lay(up(f.frame(r,T,i)),tx(None,T,0)); cv2.imwrite('out/tmp%d.png'%k,im[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,1]); os.replace('out/tmp%d.png'%k,p)
if __name__=='__main__':
    os.environ['LP_NUM_THREADS']='1'
    a,b=(int(float(sys.argv[1])*FPS),int(float(sys.argv[2])*FPS)) if len(sys.argv)>2 else (0,N)
    ps=[Process(target=work,args=(k,4,a,b)) for k in range(4)]; [p.start() for p in ps]; [p.join() for p in ps]
