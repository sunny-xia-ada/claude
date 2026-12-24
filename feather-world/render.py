# python3 render.py [t0 t1]   resumable: skips frames already on disk
import sys,os,cv2
from multiprocessing import Process
FPS=30; N=66*FPS
def work(k,n,a,b):
    from engine import R; from scenes import Film,CUTS; from captions import Cap
    r=R(1080,1920); f=Film(); tx=Cap(1080,1920).draw
    # contiguous blocks of 12 frames, spread over workers
    for i in range(a,b):
        if (i//12)%n!=k: continue
        p=f'out/{i:05d}.png'
        if os.path.exists(p): continue
        im=f.frame(r,i/FPS,i,tx); cv2.imwrite('out/tmp%d.png'%k,im[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,1]); os.replace('out/tmp%d.png'%k,p)
if __name__=='__main__':
    os.environ['LP_NUM_THREADS']='1'
    a,b=(int(float(sys.argv[1])*FPS),int(float(sys.argv[2])*FPS)) if len(sys.argv)>2 else (0,N)
    ps=[Process(target=work,args=(k,4,a,b)) for k in range(4)]; [p.start() for p in ps]; [p.join() for p in ps]
