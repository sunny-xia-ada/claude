# contact sheet:  python3 sheet.py out.png W t1 t2 ...
import sys,numpy as np,cv2,time
from multiprocessing import Pool
def one(a):
    global r,f
    W,t=a
    if 'r' not in globals():
        from engine import R; from scenes import Film
        r=R(W,W*16//9); f=Film()
    try:
        from captions import Cap; tx=Cap(W,W*16//9).draw
    except ImportError: tx=None
    q=time.time(); im=f.frame(r,t,int(t*30),tx).copy(); return im,time.time()-q
if __name__=='__main__':
    W=int(sys.argv[2]); ts=[float(x) for x in sys.argv[3:]]
    with Pool(4) as p: o=p.map(one,[(W,t) for t in ts],chunksize=1)
    ims=[i for i,_ in o]; n=len(ims); c=min(n,6); ims+=[ims[0]*0]*((-n)%c); cv2.imwrite(sys.argv[1],np.concatenate([np.concatenate(ims[i:i+c],1) for i in range(0,len(ims),c)],0)[...,::-1]); print([round(b,1) for _,b in o])
