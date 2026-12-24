# The tree from the picture: fluffy feather branches, baubles that can light, ribbon, bows, star.
import numpy as np
from engine import nrm,smooth,ease,mix,C,D
from shapes import *
AP=8.55; BOT=1.0; RB=3.0; K=1/136.
GOLD=np.array([1.0,.62,.30]); 
def cone(h): return RB*(1-h)**.90+.10
def px(x,y): return (x-467)*K,(1480-y)*K+BOT+.1
PEARLS=[(402,585,21),(395,770,24),(605,832,18),(665,930,19),(349,990,23),(469,987,14),(253,1108,21),(435,1063,14),(731,1138,22),(580,1243,26),(331,1296,18),(182,1355,25),(800,1375,24),(669,1374,14),(238,1475,17),(737,1465,26),(309,810,14),(560,1085,15),(478,1178,17),(520,930,15),(640,1060,16),(690,1225,18),(455,1360,16),(300,1190,14)]
BOWS=[(516,685,50),(588,995,50),(285,998,34),(243,1310,32)]
STARS=[(498,550,20),(531,872,18),(354,1108,19),(629,1168,18),(337,845,16)]
def onsurf(x,y,push=.12):
    X,Y=px(x,y); h=np.clip((Y-BOT)/(AP-BOT),0,1); R=max(cone(h)+push,abs(X)*1.02+.02); return np.array([X,Y,np.sqrt(max(R*R-X*X,0))])
class Tree:
    def __init__(s,nb=430,per=30,seed=3,orn=True):
        g=np.random.default_rng(seed); ph=np.load(D+'assets/photo_lin_small.npy')
        h=np.sort(np.concatenate([1-np.sqrt(g.uniform(0,1,nb-40)),g.uniform(.6,.97,40)])); az=(np.arange(nb)*2.39996+g.normal(0,.25,nb))%(2*np.pi)
        o=np.stack([np.cos(az),0*az,np.sin(az)],1); R=cone(h); y=BOT+h*(AP-BOT); th=np.radians(mix(-20,64,np.clip(h,0,1)**1.9)+g.normal(0,7,nb)); tang=np.stack([-np.sin(az),0*az,np.cos(az)],1)
        out=nrm(o*np.cos(th)[:,None]+np.array([0,1,0])*np.sin(th)[:,None]+tang*g.normal(0,.16,nb)[:,None]); L=(.42*R+.42)*g.uniform(.85,1.2,nb); tip=o*(R*g.uniform(.90,1.10,nb))[:,None]+np.stack([0*y,y,0*y],1); base=tip-out*L[:,None]; 
        t=np.tile(np.linspace(.04,1,per)**.85,nb); b=np.repeat(np.arange(nb),per); N=nb*per; t=np.clip(t+g.normal(0,.02,N),0,1); up=np.array([0,1.,0]); bend=(.20*(t-.4)**2*L[b])[:,None]*up*np.where(h[b]<.6,1.,.2)[:,None]
        p=base[b]+out[b]*(t*L[b])[:,None]+bend; rnd=nrm(g.normal(0,1,(N,3))); side=nrm(rnd-(rnd*out[b]).sum(1,keepdims=True)*out[b]); w=mix(.95,.12,t**1.6)[:,None]; d=nrm(out[b]*.75+side*w+up*.10)
        lam=np.sqrt(np.maximum(L[b],.35)); s.N=N; s.p=p.astype('f4'); s.d=d.astype('f4'); s.len=(.62*lam*mix(1.,.72,t)*g.uniform(.75,1.25,N)).astype('f4'); s.wd=s.len*g.uniform(.50,.68,N); s.c=g.uniform(-.3,1.3,N); s.lay=g.choice([6,7,8,9,0,2],N,p=[.22,.22,.22,.22,.06,.06]); s.ph=g.uniform(0,6.28,N)+az[b]*2
        rad=nrm(p*np.array([1,0,1])+1e-6); s.n=nrm(rad*.85+up*.55+side*.30+g.normal(0,.12,(N,3))); s.ao=mix(.22,.62,t)*g.uniform(.85,1.1,N); 
        X=(p[:,0]/K+467)*1.3109/4; Y=((1480-(p[:,1]-BOT-.1)/K)*1.3109-290)/4; c=ph[np.clip(Y.astype(int),0,ph.shape[0]-1),np.clip(X.astype(int),0,ph.shape[1]-1)]; q=np.clip(c/np.array([.66,.40,.40]),.6,1.4); q[(c[:,0]-c[:,1])<.10]=1.; s.tint=(q*.45+.55)*g.uniform(.88,1.10,(N,1))*mix(.74,1.10,t)[:,None]; s.h=(p[:,1]-BOT)/(AP-BOT); s.t=t
        # a few very soft plumes fill the inside
        m=900; hh=1-np.sqrt(g.uniform(0,1,m)); a=g.uniform(0,6.28,m); oo=np.stack([np.cos(a),0*a,np.sin(a)],1); s.ip=oo*(cone(hh)*.55)[:,None]+np.stack([0*a,BOT+.1+hh*(AP-BOT-.4),0*a],1); s.id=nrm(oo+g.normal(0,.35,(m,3))+up*.2); s.il=mix(1.25,.5,hh); s.iN=nrm(oo+up*.4); s.ily=g.integers(6,10,m)
        s.pearls=[(onsurf(x,y,.30),r*K*1.18) for x,y,r in PEARLS]
        for i in range(12): a=np.pi+g.uniform(.1,np.pi-.1); hq=g.uniform(.08,.8); R1=cone(hq)+.2; s.pearls.append((np.array([np.cos(a)*R1,BOT+hq*(AP-BOT),np.sin(a)*R1]),.14))
        PP=np.array([q[0] for q in s.pearls]); s.order=np.argsort(PP[:24,1]+.35*np.sin(np.arange(24)*2.3))      # lights climb from the bottom up
        f=lambda P:np.stack([1/(1+((P-q)**2).sum(1)*9.)**1.7 for q in PP],1).astype('f4'); s.W=f(s.p+s.d*s.len[:,None]*.5); s.iW=f(s.ip+s.id*s.il[:,None]*.4); sp=np.array([0,AP+.42,0]); s.WS=(1/(1+((s.p-sp)**2).sum(1)*.35)).astype('f4')
        s.bows=[(onsurf(x,y,.55),r*K) for x,y,r in BOWS]; s.stars=[(onsurf(x,y,.45),r*K) for x,y,r in STARS]; s.star=star(1.,.30); s.sstar=star(1.,.30,C['satinpink']*.95); s.sp=sp
        n=230; hq=np.linspace(.03,.84,n); t=(1-hq)/.81; a=np.pi*.25+t*2*np.pi*3.15; Rr=cone(hq)*1.02+.40+.08*np.sin(a*2.3+1); s.rib=np.stack([Rr*np.cos(a),BOT+hq*(AP-BOT)+.42*np.cos(a-.6)*(1-hq),Rr*np.sin(a)],1); s.riba=a
    def draw(s,r,T,lit=None,starlit=0.,fluff=1.,ribbon_out=0.,bows=1.,gold=0.,sway=1.,M=None,shed=None,ornaments=True):
        """lit: brightness per bauble 0..1+ ; gold: overall warm light from the star"""
        A=np.eye(3) if M is None else M[:3,:3]; off=np.zeros(3) if M is None else M[:3,3]; sc=np.cbrt(np.linalg.det(A)); Rn=A/sc; X=lambda p:(p@A.T+off).astype('f4'); V=lambda d:(d@Rn.T).astype('f4')
        np_=len(s.pearls); lit=np.zeros(np_) if lit is None else np.asarray(lit,float); wv=np.stack([np.sin(T*1.1+s.ph),np.sin(T*.9+s.ph*2),np.cos(T*1.+s.ph)],1)*.045*sway
        Lg=((s.W@lit.astype('f4'))[:,None]*GOLD*1.25+(s.WS*starlit)[:,None]*np.array([1.,.70,.44])*.95+gold*np.array([.30,.165,.085])*mix(.55,1.15,s.t)[:,None]); al=np.ones(s.N,'f4'); p=s.p*np.array([fluff,1,fluff]); d=nrm(s.d+wv)
        if shed is not None: p,d,al=shed(p,d,al,s)
        r.feathers(X(p),V(d),V(s.n),s.len*sc*(.6+.4*fluff),s.wd*sc*(.4+.6*fluff),s.c+.12*wv[:,0]/.045,0,s.lay,s.tint,s.ao,al,0.,light=Lg)
        r.feathers(X(s.ip),V(s.id),V(s.iN),s.il*sc,s.il*.8*sc,.3,0,s.ily,np.array([.62,.52,.56]),.5,1.,0.,light=(s.iW@lit.astype('f4'))[:,None]*GOLD*1.1+gold*np.array([.24,.11,.07])+starlit*.05,blur=3.6)
        a=np.linspace(0,2*np.pi,32); hh=np.linspace(0,1,20); rr=(cone(hh)*.46)[:,None]; m=surf(np.stack([rr*np.cos(a)[None],(BOT+.2+hh*(AP-BOT-.6))[:,None]+0*a[None],rr*np.sin(a)[None]],-1),a[None],hh[:,None],C['shadow']*(.55+.5*gold)); m['n']*=-1; MM=lambda q,o:np.block([[A@q,X(np.asarray(o,float)[None])[0][:,None]],[np.zeros((1,3)),np.ones((1,1))]]); r.mesh(m,0,MM(np.eye(3),(0,0,0)),mp=(0,0,0,0))
        for q in range(1):   # trunk
            yy=np.linspace(-.1,1.5,8); rt=.34+.25*np.exp(-yy*2.2); m=surf(np.stack([rt[:,None]*np.cos(a)[None],yy[:,None]+0*a[None],rt[:,None]*np.sin(a)[None]],-1),a[None],yy[:,None],C['satinpink']*.6); m['n']*=-1; r.mesh(m,0,MM(np.eye(3),(0,0,0)),mp=(0,0,0,0))
        # star
        e=starlit; sv=star(1.,.30,mix(C['star']*1.25,np.array([1.45,.98,.52]),min(e,1.))) if e>0 else s.star; r.mesh(sv,1,MM(xf(s=.56*(1+.10*max(e-1,0)),ry=.10*np.sin(T*.7))[:3,:3],s.sp))
        if e>0: 
            r.sprites(X(s.sp[None]+np.array([[0,0,-.3]])),np.array([4.2*sc*(.75+.25*min(e,2))]),np.array([1.15,.80,.50]),np.array([.42*min(e,1.8)]),layer=-3,sort=float(r.depth(X(s.sp[None]))[0])+.3); r.sprites(X(s.sp[None]+np.array([[0,0,-.3]])),np.array([3.0*sc]),np.array([1.,.56,.30]),np.array([.20*min(e,1.6)]),sort=float(r.depth(X(s.sp[None]))[0])+.31)
        if not ornaments: return
        up=V(np.array([[0,1.,0]]))[0]; g=[]
        for i,(p0,R) in enumerate(s.pearls):
            q=X((p0*np.array([fluff,1,fluff])+[.02*np.sin(T*.9+i),0,0])[None])[0]; l=float(lit[i]); r.pearl(q,R*sc*(1+.10*max(l-1,0)),up=up+.0*q,cap=1.,lit=(1.25,.74,.38,min(l,1.)*.93))
            if l>.02: g.append((q,R*sc,l))
        if g: r.sprites(np.array([q+nrm(r.eye-q)*R*1.2 for q,R,_ in g],'f4'),np.array([R*4.2 for _,R,_ in g]),np.array([1.,.56,.26]),np.array([.26*min(l,1.9) for _,_,l in g]))
        if bows>0:
            for i,(p0,R) in enumerate(s.bows): r.mesh(bow(.12),0,MM(xf(s=R*1.05*bows,ry=np.arcsin(np.clip(p0[0]/3,-1,1))*.8)[:3,:3],p0))
        for i,(p0,R) in enumerate(s.stars): r.mesh(s.sstar,1,MM(xf(s=R*1.1,ry=np.arcsin(np.clip(p0[0]/3,-1,1))*.8,rz=.2)[:3,:3],p0))
        if ribbon_out<1:
            k=int(len(s.rib)*(1-ribbon_out)); 
            if k>8:
                P=s.rib[:k]+np.stack([0*s.riba[:k],.04*np.sin(T*1.1+s.riba[:k]),0*s.riba[:k]],1); Tn=nrm(np.gradient(P,axis=0)); S=np.array([0,1.,0])+.18*np.stack([np.cos(s.riba[:k]),0*s.riba[:k],np.sin(s.riba[:k])],1); S=nrm(S-Tn*(S*Tn).sum(1,keepdims=True)); u=np.linspace(0,1,k); ribbon(r,X(P),V(S),.42*sc*np.clip(np.minimum(u,1-u)*22,.05,1),mp=(1,1.2,0,0),col=mix(C['ribbon']*1.18,np.array([1.0,.62,.45]),.35*gold))
