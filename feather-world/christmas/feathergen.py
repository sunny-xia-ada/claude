# Grows feathers strand by strand. Output channels (premultiplied): R shade, G ramp position, B thickness, A coverage
import numpy as np,cv2,sys
from numba import njit
@njit(cache=True,fastmath=True)
def splat(img,x,y,r,sh,rp,al):
    H,W,_=img.shape; R=int(r*2+2); x0=int(x);y0=int(y)
    for j in range(max(0,y0-R),min(H,y0+R+1)):
        for i in range(max(0,x0-R),min(W,x0+R+1)):
            d2=(i-x)**2+(j-y)**2; k=al*np.exp(-d2/(r*r))
            if k<.004: continue
            img[j,i,0]=img[j,i,0]*(1-k)+sh*k; img[j,i,1]=img[j,i,1]*(1-k)+rp*k
            img[j,i,2]+=k*.12; img[j,i,3]=img[j,i,3]*(1-k)+k
@njit(cache=True,fastmath=True)
def strand(img,x,y,a,L,curl,wob,r0,r1,s0,s1,p0,p1,al,ph,fuzz,flen,S,seed):
    np.random.seed(seed); n=int(L/.7); a0=a; k=0.
    for i in range(n):
        t=i/n; k=.96*k+.04*np.random.randn()*wob*4; ang=a0+curl*t*t+wob*np.sin(ph+t*7)*t+k*t
        x+=np.cos(ang)*.7; y+=np.sin(ang)*.7
        splat(img,x,y,r0+(r1-r0)*t,s0+(s1-s0)*t,p0+(p1-p0)*t,al*(1-.55*t**3))
        if fuzz>0 and np.random.random()<fuzz*.7:
            sd=1. if np.random.random()<.5 else -1.
            fa=ang+sd*(.55+.5*np.random.random()); fl=flen*(1-.6*t)*(.4+np.random.random()); fx=x;fy=y; m=int(fl/.9); br=.75+.4*np.random.random()
            for q in range(m):
                u=q/m; fa+=-sd*.03; fx+=np.cos(fa)*.9; fy+=np.sin(fa)*.9
                splat(img,fx,fy,.55*S,(s0+(s1-s0)*t)*br,min(1.,p0+(p1-p0)*t+.1),al*.30*(1-u))
def feather(W,H,kind,seed,SS=2):
    rng=np.random.default_rng(seed); w,h=W*SS,H*SS; img=np.zeros((h,w,4),np.float32); S=w/1024
    # root at bottom (y=h), tip at top
    n=dict(fluff=560,marabou=420,plume=460,flight=700,tuft=300)[kind]; bw=dict(fluff=.36,marabou=.37,plume=.36,flight=.40,tuft=.36)[kind]*w
    items=[]
    for i in range(n):
        t=(i+rng.random())/n
        for sd in(-1,1): items.append((t,sd))
    items.sort(key=lambda q:q[0]+rng.normal()*.03)     # tip-most drawn last
    c1,c2=rng.normal()*.03,rng.uniform(0,6)
    rx=lambda t:w*(.5+c1*np.sin(t*3)+.008*np.sin(c2+t*9)); clump=rng.normal(size=(2,40))
    y0,y1=h*.985,h*(.13 if kind!='flight' else .035)
    for t,sd in items:
        x=rx(t); y=y0+(y1-y0)*(.04+.96*t); tipk=max(0,(t-.86)/.14); g=clump[(sd+1)//2,int(t*(22 if kind!='flight' else 14))]
        if kind=='flight':
            asym=.62 if sd<0 else 1.; prof=(min(1,t*5+.25))*np.sqrt(max(0,1-t**5))*asym; L=bw*prof*(1+.012*g)*1.12
            up=.62+.35*(1-t)+.02*g; cur=-.35; wob=.02; fz=.10; fl=9*S; r0,r1=1.25*S,.8*S; al=.8
        elif kind=='plume':
            prof=(.35+.65*np.sin(np.pi*min(1,t*.9+.12))**.7); L=bw*prof*(1.25+.2*rng.normal()); up=.85+.12*g; cur=.55+.25*rng.normal(); wob=.16; fz=.8; fl=34*S; r0,r1=1.1*S,.6*S; al=.7
        elif kind=='tuft':
            prof=.5+.5*(1-t); L=bw*prof*(1.35+.35*rng.normal()); up=.42+.14*g; cur=-.1+.3*rng.normal(); wob=.12; fz=.7; fl=30*S; r0,r1=1.5*S,.6*S; al=.8
        elif kind=='fluff':
            prof=.62+.38*np.sin(np.pi*min(1,t*.9+.12)); L=bw*prof*(1.05+.38*rng.normal()); up=.70+.22*g+.12*rng.normal(); cur=.25+.75*rng.normal(); wob=.30; fz=.95; fl=40*S; r0,r1=1.05*S,.5*S; al=.62
        else:
            prof=.55+.45*np.sin(np.pi*min(1,t*.85+.2)); L=bw*prof*(1.15+.3*rng.normal()); up=.62+.16*g; cur=.1+.45*rng.normal(); wob=.2; fz=.75; fl=34*S; r0,r1=1.2*S,.55*S; al=.72
        a=-np.pi/2+sd*up*(1-.85*tipk**1.3); sh=.70+.16*rng.normal()+.05*g
        strand(img,x,y,a,max(L,20*S),-sd*cur if kind!='plume' else sd*cur,wob,r0,r1,sh*.62,sh*1.28,.25+.1*rng.random(),.82+.15*rng.random(),al,rng.uniform(0,6),fz,fl,S,int(rng.integers(1<<30)))
    ph=0
    for i in range(int((y0-y1)/.7)):   # rachis
        t=i*.7/(y0-y1); splat(img,rx(t),y0+(y1-y0)*t,(3.4*(1-t)+.7)*S,1.12,.93,.75)
    img[...,2]=1-np.exp(-img[...,2])
    out=cv2.resize(img,(W,H),interpolation=cv2.INTER_AREA)
    if kind!='flight':   # soft down underneath the barbs
        q=W/512; d=cv2.GaussianBlur(cv2.resize(out,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),(8. if kind=='fluff' else 4.5)*q); d=cv2.resize(d,(W,H),interpolation=cv2.INTER_LINEAR)*(.85 if kind=='fluff' else .55)
        d[...,0]*=.9 if kind=='fluff' else .86; out=out+d*(1-out[...,3:4])
    xx=np.abs(np.linspace(-1,1,W)); win=np.clip((1-xx)/.10,0,1); win=win*win*(3-2*win); yy=np.linspace(0,1,H); wy=np.clip(yy/.02,0,1)
    out*=(win[None,:]*wy[:,None])[...,None]
    return out
if __name__=='__main__':
    from multiprocessing import Pool
    jobs=[('marabou',1),('marabou',2),('marabou',3),('plume',4),('plume',5),('tuft',6),('fluff',7),('fluff',8),('fluff',9),('fluff',10)]
    a=np.zeros((8,8,1),np.float32); feather(16,48,'tuft',1)
    with Pool(4) as p:
        r=p.starmap(feather,[(512,1536,k,s) for k,s in jobs]+[(1536,4608,'marabou',11,1),(1536,4608,'plume',12,1)])
    np.save('assets/feathers.npy',np.stack(r[:10]).astype(np.float16)); np.save('assets/hero.npy',np.stack(r[10:]).astype(np.float16))
    ramp=np.load('assets/ramp.npy')
    def show(f):
        a=f[...,3:4]; u=f/np.maximum(a,1e-4); c=ramp[np.clip((u[...,1]*255),0,255).astype(int)]*u[...,:1]; bg=np.array([.20,.12,.15]); o=c*a+bg*(1-a); return (np.clip(o,0,1)**(1/2.2)*255).astype(np.uint8)[...,::-1]
    cv2.imwrite('prev/feathers.png',cv2.resize(np.concatenate([show(f) for f in r[:10]],1),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)); cv2.imwrite('prev/hero.png',show(r[10])[1200:2600])
