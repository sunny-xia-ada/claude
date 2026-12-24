# frame-difference spikes (pops/flicker): second difference of neighbouring frames relative to local motion
import cv2,numpy as np,sys,os
from multiprocessing import Pool
def g(i):
    p=f'out/{i:05d}.png'
    if not os.path.exists(p): return None
    im=cv2.imread(p,cv2.IMREAD_REDUCED_COLOR_2); return cv2.GaussianBlur(im.astype(np.float32).mean(2),(0,0),1.5)[::2,::2]
a,b=int(sys.argv[1]),int(sys.argv[2])
with Pool(2) as P: F=P.map(g,range(a,b),chunksize=8)
m=[(np.abs(F[k]-F[k-1]).mean() if F[k] is not None and F[k-1] is not None else np.nan) for k in range(1,len(F))]; m=np.array(m)
br=[(f.mean() if f is not None else np.nan) for f in F]
for k in range(2,len(m)-2):
    l=np.nanmedian(np.r_[m[max(0,k-6):k],m[k+1:k+7]])
    if m[k]>l*1.45+.25: print('spike',a+k+1,round((a+k+1)/24,2),round(float(m[k]),2),'vs',round(float(l),2))
print('mean diff per second',[round(float(np.nanmean(m[i:i+24])),1) for i in range(0,len(m),24)])
