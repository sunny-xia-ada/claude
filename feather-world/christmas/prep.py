# Cuts colour, light and texture out of the one source picture.
import cv2,numpy as np,sys
im=cv2.imread(sys.argv[1])[290:2380,:,:3]           # crops phone bars and the X / 1-5 overlay
rgb=im[:,:,::-1].astype(np.float32)/255
lin=np.where(rgb<=.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
H,W=rgb.shape[:2]; k=1206/920
P=lambda x,y:(int(x*k),int(y*k)-290)
# tree mask: inside cone + pink
yy,xx=np.mgrid[0:H,0:W]
top=P(467,390);bot=P(467,1500)
t=(yy-top[1])/(bot[1]-top[1]); cone=(t>0)&(t<1)&(abs(xx-top[0])<20+t*480)
sat=rgb[...,0]-rgb[...,1:].min(-1)
m=cone&(sat/rgb.max(-1)>.17)
px=lin[m]; lum=px@np.array([.2126,.7152,.0722]); o=np.argsort(lum); px=px[o]
n=256; ramp=np.stack([px[int(len(px)*(i/n)):max(int(len(px)*((i+1)/n)),1)].mean(0) for i in range(n)])
ramp=cv2.GaussianBlur(ramp.astype(np.float32),(1,31),6)
np.save('assets/ramp.npy',ramp)
# tint cloud: 4096 random tree pixels, relative to mean
rng=np.random.default_rng(1); s=cv2.GaussianBlur(lin,(0,0),6)[m]; s=s[rng.integers(0,len(s),4096)]
np.save('assets/tints.npy',(s/s.mean(0)).astype(np.float32))
np.save('assets/photo_lin_small.npy',cv2.resize(cv2.GaussianBlur(lin,(0,0),3),(W//4,H//4),interpolation=3).astype(np.float32))
np.save('assets/photo_lin.npy',lin.astype(np.float32))
# pearl matcap
cx,cy=P(737,1503); r=34; c=lin[cy-r:cy+r,cx-r:cx+r]; cv2.imwrite('prev/pearl.png',cv2.resize(im[cy-60:cy+60,cx-60:cx+60],None,fx=5,fy=5,interpolation=3))
c=cv2.resize(c,(512,512),interpolation=3); c=cv2.GaussianBlur(c,(0,0),7); np.save('assets/pearl.npy',c.astype(np.float32))
def avg(x0,y0,x1,y1):
    a,b=P(x0,y0);c_,d=P(x1,y1);v=lin[b:d,a:c_].reshape(-1,3).mean(0);return v
cols=dict(sky_top=avg(300,230,440,280),sky_mid=avg(560,470,660,540),sky_low=avg(20,560,80,700),halo=avg(130,560,145,600),floor=avg(700,1700,860,1760),
 cream=avg(480,660,500,690),satinpink=avg(320,1570,345,1600),wool=avg(170,1660,200,1680),woolpink=avg(385,1590,410,1605),star=avg(450,340,480,370),ribbon=avg(420,1125,560,1150),shadow=avg(455,1190,480,1240))
for a,b in cols.items(): print(a,b.round(3))
np.savez('assets/cols.npz',**cols)
v=(np.clip(ramp,0,1)**(1/2.2)*255).astype(np.uint8)[None].repeat(40,0)[...,::-1]; cv2.imwrite('prev/ramp.png',cv2.resize(v,(1024,60)))
