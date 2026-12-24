import numpy as np
from engine import *; from shapes import *; from tree import Tree,GOLD,AP,BOT,cone
import carol
CUTS=[0,7.2,12.6,19.8,25.2,32.4,39.6,45.0,53.0,64.0]
def path(t,keys):
    k=np.array(keys,float); T=k[:,0]; i=int(np.clip(np.searchsorted(T,t)-1,0,len(T)-2)); u=(t-T[i])/(T[i+1]-T[i]); g=lambda j:k[np.clip(j,0,len(T)-1),1:]; h=T[i+1]-T[i]
    m0=(g(i+1)-g(i-1))/max(T[min(i+1,len(T)-1)]-T[max(i-1,0)],1e-6)*h; m1=(g(i+2)-g(i))/max(T[min(i+2,len(T)-1)]-T[i],1e-6)*h; u=np.clip(u,0,1); return (2*u**3-3*u*u+1)*g(i)+(u**3-2*u*u+u)*m0+(-2*u**3+3*u*u)*g(i+1)+(u**3-u*u)*m1
A3=lambda *v:np.array(v,float)
def sky(r,a,b,c,L,Lc,amb,low,cloud=.3): r.u.update(skyA=A3(*a),skyB=A3(*b),skyC=A3(*c),L=nrm(L),Lc=A3(*Lc),amb=A3(*amb),ambLow=A3(*low)); r.cloud=cloud; r.trans=.75
def light(r,k,warm=0.):
    """k: 0 blue dusk, 1 blue evening, 2 deep night ; warm: glow of the tree in the air"""
    X=[((.050,.110,.235),(.50,.36,.40),(.30,.30,.42),(.74,.74,.92),(.40,.40,.55),(.22,.19,.29)),((.020,.055,.140),(.15,.20,.34),(.13,.17,.30),(.55,.60,.84),(.29,.31,.46),(.14,.13,.22)),((.007,.014,.048),(.052,.056,.135),(.05,.055,.125),(.27,.32,.52),(.150,.165,.275),(.075,.07,.13))]
    i=int(min(k,1.999)); f=k-i; q=[A3(*a)*(1-f)+A3(*b)*f for a,b in zip(X[i],X[i+1])]; w=A3(.075,.034,.016)*warm; sky(r,q[0],q[1]+w*A3(.50,.45,.62),q[2]+w*A3(.45,.42,.6),(.35,.72,.62),q[3],q[4]+w*.7,q[5]+w*.6); r.u.update(haloC=A3(.75,.66,.72),skyD=A3(.6,.5,.6),haloP=(.27,.01,0.,0.),fog=(.0075,0),fogMax=.92)
def stars(r,k,seed=5,n=520):
    g=np.random.default_rng(seed); d=nrm(np.stack([g.normal(0,1,n),np.abs(g.normal(.2,.6,n))+.02,-np.abs(g.normal(.9,.6,n))-.1],1)); r.sprites((r.eye+d*300).astype('f4'),.42*g.uniform(.5,1.5,n)**2,A3(1.,.97,.95),k*g.uniform(.2,1.,n)*(.7+.3*np.sin(r.u['T']*g.uniform(1,3,n)+d[:,0]*50)),dofk=0.,sort=1e6)
class Snow:
    """the ground: short white down, thick near the camera"""
    def __init__(s,n=13000,zn=6,zf=-60,seed=0,near=2.4,spread=.60,hill=.5,clear=None):
        g=np.random.default_rng(seed); d=near*((zn-zf+near)/near)**g.uniform(0,1,n)-near; s.z=zn-d; s.x=g.uniform(-1,1,n)*(3.6+d*spread); s.hill=hill; k=1+.045*d; s.l=g.uniform(.34,.62,n)*k; s.az=g.uniform(0,6.28,n); s.rn=g.normal(0,1,(n,3)); s.lay=g.integers(6,10,n); s.ph=g.uniform(0,6.28,n); s.n=n; s.shade=g.uniform(.86,1.10,(n,1)); a=np.linspace(-1,1,60); b=np.linspace(0,1,70)**2; X=a[None]*(6+90*b[:,None]); Z=(zn+4-(zn+4-zf)*1.3*b)[:,None]+0*a[None]; s.m=surf(np.stack([X,s.h(X,Z)-.10,Z],-1),X,Z,np.array([.62,.60,.66])); s.m['n']*=np.sign(s.m['n'][:,1:2]); s.m['static']=True
    def h(s,x,z): return s.hill*(.55*np.sin(x*.20+1.3)*np.cos(z*.16)+.35*np.sin(x*.09-z*.12+2)-.35)*np.clip((np.hypot(x,z)-3.2)/5,0,1)
    def draw(s,r,T,light=None,tint=(.88,1.40,1.50)):
        p=np.stack([s.x,s.h(s.x,s.z)-.10,s.z],1); d=nrm(A3(.25,.62,.1)+s.rn*A3(.55,.16,.55)+.03*np.sin(T*1.3+s.ph)[:,None]); n=nrm(np.stack([.35*np.sin(s.az),0*s.az+1.,.35*np.cos(s.az)+.3],1)); r.mesh(s.m,3,mp=(0,0,0,0)); Lg=None if light is None else light(p); r.feathers(p,d,n,s.l,s.l*.95,.9,0,s.lay,A3(*tint)*s.shade,.62,1.,0.,light=Lg)
def treelight(pos,k,rad=5.5,wave=None):
    def f(p):
        d=np.hypot(p[:,0]-pos[0],p[:,2]-pos[2]); q=1/(1+(d/rad)**2)
        if wave is not None: q=q*smooth(wave+2,wave-1,d)+1.5*np.exp(-((d-wave)/1.6)**2)*(wave>0)*np.exp(-wave/26)
        return (q[:,None]*np.array([.95,.50,.24])*k*.42).astype('f4')
    return f
def snowfall(r,T,n=230,box=(16,14,16),cen=(0,5,3),seed=2,size=.05,sp=1.1,alpha=.9,flakes=60,fs=.17):
    g=np.random.default_rng(seed); b=A3(*box); 
    def pos(m,v):
        p=g.uniform(-.5,.5,(m,3)); ph=g.uniform(0,6.28,m); q=((p*b+A3(.25,-v,.05)*T*g.uniform(.7,1.3,(m,1))+np.stack([.22*np.sin(T*.8+ph),0*ph,.2*np.cos(T*.7+ph)],1)+b*40-A3(*cen)+b/2)%b)-b/2+A3(*cen); return q,ph,np.minimum(1,(.5-np.abs((q-A3(*cen))/b)).min(1)*9)
    q,ph,e=pos(n,sp); r.sprites(q.astype('f4'),size*g.uniform(.4,1.2,n),A3(1.,1.,1.05)*.85,alpha*e*.85)
    if flakes:
        q,ph,e=pos(flakes,sp*.8); an=T*g.uniform(-.8,.8,flakes)+ph; t=g.uniform(-.8,.8,(flakes,2)); A=nrm(np.stack([np.cos(an),np.sin(an),t[:,0]],1)); Z=nrm(np.stack([t[:,0]*-.6,t[:,1]*.6,np.ones(flakes)],1)); r.sprites(q.astype('f4'),fs*g.uniform(.6,1.3,flakes),A3(1.05,1.08,1.2),alpha*e,g.integers(0,4,flakes),a=A,b=nrm(np.cross(Z,A)))
TREE=None; NEST=None; MINI=None; BOX=None
def tree():
    global TREE
    if TREE is None: TREE=Tree()
    return TREE
def mini():
    global MINI
    if MINI is None: MINI=[Tree(nb=95,per=9,seed=30+i) for i in range(3)]
    return MINI
def boxes():
    global BOX
    if BOX is None:
        w=C['wool']*1.0;p=C['satinpink']*.92;d=C['star']*1.0; BOX=[(box(a,b,h),box(a,b,h,lid=True),h) for a,b,h in((p,w,.62),(w,p,.55),(d,w,.80),(w,d,.70),(p,w*.98,.45))]
    return BOX
def nest(r,T,sc=1.32,warm=0.,pos=(0,0,0)):
    global NEST
    if NEST is None: NEST=braid()
    m,(p,o,tt,c)=NEST; r.mesh(m,4,xf(pos,sc)); g=np.random.default_rng(0); n=len(p); d=nrm(o+g.normal(0,.55,(n,3))); r.feathers(p*sc+A3(*pos),d,nrm(tt+g.normal(0,.3,(n,3))),g.uniform(.12,.26,n)*sc,.13*sc,.8,0,g.integers(6,10,n),c/A3(.60,.42,.40)*1.0,.85,.6,0.,light=np.tile(np.array([[.5,.26,.12]])*warm,(n,1)))
def present(r,p,s,k,ry=0.,rx=0.,rz=0.,bw=1.,flap=0.,lift=0.,lidup=0.,squash=1.,bowoff=None,bs=1.,big=0.):
    b,l,h=boxes()[k%5]; M=xf(p,s,ry=ry,rx=rx,rz=rz); M[:3,:3]=M[:3,:3]@np.diag([1/np.sqrt(squash),squash,1/np.sqrt(squash)]); r.mesh(b,3,M,mp=(0,.5,0,0)); L=M@xf((0,h-.03+lidup,0),1.,rx=-lidup*2.6); r.mesh(l,3,L,mp=(0,0,0,0))
    if bw>0:
        o=xf((0,.33+.22*big,0),.50*bs*(1+big)); 
        if bowoff is not None: o[:3,3]+=bowoff
        r.mesh(bow(flap,lift,col=WARMC if k%2==0 else C['satinpink']*1.02),0,L@o)
    return M
def mt(r,p,k,rad): r.u['ptp']=(p[0],p[1],p[2],1/rad**2); r.u['ptc']=tuple(A3(1.,.56,.28)*k)
WARMC=CREAM*np.array([1.22,1.10,.92])
G0=dict(bloom=.45,vig=.30,sat=1.14,con=.30,expo=1.12)
def sides(r,T,k=0.):
    for j,(p,s) in enumerate((((-7.6,-.1,-9.5),.92),((7.9,-.1,-10.5),.98))): mini()[j].draw(r,T+j*3,M=xf(p,s),ornaments=False,ribbon_out=1,gold=.25*k)
# 0 the tree, blue dusk -------------------------------------------------------
class A:
    def __init__(s): s.t=tree(); s.g=Snow(13000,zn=9,zf=-60,seed=1)
    def draw(s,r,t,T,dur):
        k=float(ease(t/dur*.92+.04)); light(r,.05+.25*k); an=mix(-.16,.10,k); d=mix(12.4,17.2,k); e=A3(np.sin(an)*d,mix(5.4,3.6,k),np.cos(an)*d); r.cam(e,(0,mix(5.0,4.35,k),0),mix(42,41,k)); r.u['dof']=(d-2.4,9.); q=A3(0,5.6,-9)-r.eye; r.u['haloDir']=nrm(q); r.u['haloP']=(float(np.arctan(5.4/np.linalg.norm(q))),.013,.30,.22); r.begin(); s.g.draw(r,T); nest(r,T); sides(r,T)
        def shed(p,d,al,b):
            g=np.random.default_rng(1); rk=g.uniform(0,1,b.N); m=(rk<.055)&(b.p[:,2]>-1); q=np.clip(t-2.6-g.uniform(0,3.4,b.N),0,9)*m; p=p+np.stack([.55*np.sin(q*2.1+b.ph)*np.minimum(q,1)+.35*q,-.75*q-.10*q*q,.5*q+.3*np.cos(q*1.7+b.ph)*np.minimum(q,1)],1); d=nrm(d+np.stack([np.sin(q*1.9+b.ph),.4*np.sin(q*1.3),np.cos(q*1.6+b.ph)],1)*np.minimum(q,1)[:,None]*1.4); return p,d,al
        s.t.draw(r,T,shed=shed if t>2.5 else None); snowfall(r,T,120,alpha=.6*float(smooth(3.5,7,t)),flakes=16,cen=(0,6,5)); r.post.update(G0,expo=1.12*float(smooth(-.9,.7,t)),vig=.36)
# 1 feathers become snow ------------------------------------------------------
class Bs:
    def __init__(s): s.t=tree(); s.g=Snow(9000,zn=9,zf=-60,seed=1)
    def draw(s,r,t,T,dur):
        k=t/dur; light(r,.45+.25*k); e=A3(3.6-.5*k,4.4-.35*k,8.6); r.cam(e,(2.6-.5*k,4.15-.35*k,0),44,roll=.03*np.sin(t)); fz=5.4; r.u['dof']=(e[2]-fz,17.); r.begin(); s.g.draw(r,T); sides(r,T)
        def shed(p,d,al,b):
            g=np.random.default_rng(7); rk=g.uniform(0,1,b.N); m=(rk<.10)&(b.p[:,2]>-.5); q=((t+1.6+g.uniform(0,6,b.N))%6)*m; p=p+np.stack([.6*np.sin(q*2.1+b.ph)*np.minimum(q,1)+.25*q,-.95*q,.75*q],1); d=nrm(d+np.stack([np.sin(q*1.9+b.ph),.4*np.sin(q*1.3),np.cos(q*1.6+b.ph)],1)*np.minimum(q,1)[:,None]*1.4); return p,d,al*np.where(m,np.clip(q*3,0,1)*np.clip((5.8-q)*2,0,1),1.)
        s.t.draw(r,T,shed=shed)
        # six feathers, one snowflake
        asm=np.clip((t-.35)/2.5,0,1); c=A3(e[0]-.62,mix(5.1,4.25,float(ease(t/3.)))-.16*max(t-2.6,0),fz); spin=.35*t+.5; P=[];Dv=[];N=[];L=[];W=[];Y=[];Al=[]; sc=.36
        for i in range(6):
            q=float(ease(np.clip(asm*1.35-.06*i,0,1))); a=i*np.pi/3+np.pi/6+spin; d=A3(np.cos(a),np.sin(a),0); st=A3([-1.3,-.7,-.1,.55,1.1,1.5][i],[.75,1.0,.45,1.05,.6,.9][i],-.5+.2*i)+A3(.25*np.sin(t*2+i),-.25*t,0); rot=(1-q)*(2.2 if i%2 else -2.0); dd=A3(d[0]*np.cos(rot)-d[1]*np.sin(rot),d[0]*np.sin(rot)+d[1]*np.cos(rot),(1-q)*.8*np.sin(t*2+i)); pp=d*.16*sc; P.append(c+pp+st*(1-q)); Dv.append(nrm(dd)); N.append([.4*(1-q),0,1.]); L.append(2.5*sc); W.append(1.0*sc); Y.append([7,3,9,7,3,9][i] if False else 3); Al.append(1.)
            gq=float(ease(np.clip((t-2.35-.05*i)/1.0,0,1)))
            if gq>0:
                for sd in(-1,1):
                    for f,l in((.34,1.05),(.62,.70)): b=a+sd*np.pi/3.1; P.append(c+d*(.16+2.5*f)*sc); Dv.append(A3(np.cos(b),np.sin(b),.0)); N.append([0,0,1.]); L.append(l*sc*gq); W.append(.44*sc*gq); Y.append(0); Al.append(gq)
        n=len(P); r.feathers(np.array(P),np.array(Dv),np.array(N),np.array(L),np.array(W),.10,0,np.array(Y),A3(1.12,1.32,1.42),.85,np.array(Al),.10+.25*float(smooth(2.4,3.4,t)))
        fl=float(np.exp(-((t-2.75)/.30)**2)); r.sprites((c+A3(0,0,-.05))[None].astype('f4'),np.array([1.1]),A3(.75,.85,1.2),np.array([.20*float(smooth(2.2,3.,t))+.45*fl]),sort=float(r.depth(c[None])[0])+.05)
        kf=float(smooth(1.4,4.2,t)); snowfall(r,T,260,box=(13,11,10),cen=(3,4.3,2.5),alpha=.35+.6*kf,flakes=int(40+0*110*kf),fs=.20,sp=.95); r.post.update(G0,expo=1.14)
# 2 ribbon to bows ------------------------------------------------------------
class Cs:
    def __init__(s):
        s.t=tree(); s.g=Snow(12000,zn=7,zf=-70,seed=3); g=np.random.default_rng(12); n=s.n=26; s.d=g.uniform(0,1,n); s.sz=g.uniform(.42,.75,n); s.sp=g.uniform(7,10,n); s.p=g.uniform(0,6.28,n); s.o=np.stack([g.uniform(-1,1,n),g.uniform(-1,1,n),g.uniform(0,1,n)],1)
        k=A3([0,-3.2,8.2,-14.4],[.10,-.9,7.7,-12.6],[.20,-3.4,6.9,-11.2],[.34,1.6,7.9,-9.2],[.50,3.6,6.4,-6.6],[.66,-1.2,5.9,-4.6],[.80,-3.1,5.2,-2.0],[.90,-1.7,5.15,-.4],[1.,0,5.1,0]); s.k=k
    def draw(s,r,t,T,dur):
        light(r,.85+.3*t/dur); kk=float(ease((t-3.4)/3.2)); e=path(t,[(0,.5,4.7,7.4),(2.,.1,5.05,5.6),(3.6,.0,5.1,4.9),(7.2,.7,5.0,7.6)]); a=path(t,[(0,-.4,5.4,-4),(2.,-.05,5.2,0),(3.6,0,5.2,0),(7.2,.6,5.3,-2)]); r.cam(e,a,48,roll=.03*np.sin(t)); r.u['dof']=(mix(12.,float(np.linalg.norm(e-A3(0,5.1,0))),float(smooth(.3,1.7,t))),9.); r.begin(); s.g.draw(r,T); stars(r,.35)
        s.t.draw(r,T,M=xf((-3.2,-.1,-15),1.),ribbon_out=float(smooth(0,4.,t))); 
        # the ribbon in the air
        u=np.linspace(0,1,190); hd=float(ease(t/1.7)); tl=float(ease((t-2.0)/2.6)); uu=tl+(hd-tl)*u; P=np.array([path(q,s.k) for q in uu]); P=P+np.stack([.12*np.sin(uu*14-T*2),.16*np.sin(uu*17-T*2.4),0*uu],1)*np.sin(np.pi*np.clip(uu,0,1))[:,None]; Tn=nrm(np.gradient(P,axis=0)+1e-6); tw=.5*np.sin(uu*12-T*1.4); S=np.stack([.25*np.sin(tw),np.cos(tw),np.sin(tw)],1); S=nrm(S-Tn*(S*Tn).sum(1,keepdims=True)); 
        from shapes import bow_line
        B,Sb,w,part=bow_line(); n=len(B); v=np.linspace(-1,1,n); wv=np.stack([v*3.2,.26*np.sin(v*3.2-T*2.2),.35*np.sin(v*2.4-T*1.8)],1); sv=nrm(np.stack([.15*np.sin(v*3-T*2),np.ones(n),.45*np.sin(v*4-T*2.2)],1)); src=(wv,sv,np.full(n,.60)); m=ease(np.clip((t-1.55-.30*np.abs(v))/1.2,0,1)); kn=float(ease((t-2.45)/.5)); pop=float(np.exp(-((t-2.95)/.13)**2)); fly=max(0,t-3.7); ap=float(smooth(.95,1.6,t))
        if hd-tl>.02 and tl<.98: ribbon(r,P,S,np.clip(np.minimum(u,1-u)*14,.05,1)*.58,mp=(1,1.3,0,0),alpha=float(1-smooth(1.5,3.6,t)*.0))
        fl=(.25+.75*np.sin(t*9.2)*smooth(3.0,3.4,t))*smooth(2.9,3.2,t); pos=A3(.4*np.sin(fly*1.4)*min(fly,1)+.15*fly,5.1+.08*np.sin(t*9.2+.6)*float(smooth(3.0,3.4,t))+fly**1.4*.22,-fly*.9); col=mix(C['ribbon']*1.4,WARMC,m[:,None])
        if ap>0: r.mesh(bow(fl,.10*np.sin(t*9.2),knot=max(kn,.001)*(1+.2*pop),morph=m,src=src,colmix=col),0,xf(pos,mix(1.,.80+.10*pop,kn),ry=.22*np.sin(t*1.1)),alpha=ap,sort=None if ap>=.995 else 4.)
        app=smooth(3.5,5.0,t+s.d*.9-.5)
        for i in range(s.n):
            z=-1.2-s.o[i,2]*13; fp=T*s.sp[i]+s.p[i]; en=path(float(np.clip(.25+.55*s.d[i],0,1)),s.k); tg=A3(s.o[i,0]*(2.4+abs(z)*.36)+.5*np.sin(T*1.1+s.p[i]),5.2+s.o[i,1]*(1.5+abs(z)*.17)+.3*np.sin(T*1.7+s.p[i]*2),z); q=mix(en,tg,float(app[i]))
            if app[i]>.01: r.mesh(bow(.25+.8*np.sin(fp),.14*np.sin(fp),col=WARMC if i%3 else C['satinpink']*1.06),0,xf(q+A3(0,.10*np.sin(fp+.6),0),s.sz[i]*float(app[i]),ry=.7*np.sin(T*.6+s.p[i]),rz=.2*np.sin(T*.9+s.p[i])))
        if t>2.9: q=t-2.9; g=np.random.default_rng(77); v=nrm(g.normal(0,1,(200,3)))*g.uniform(.4,2.,(200,1)); r.sprites((A3(0,5.1,.1)+v*(1-np.exp(-q*2.2))-A3(0,.25,0)*q*q).astype('f4'),.014,A3(1.9,1.7,1.6),np.clip(1.2-q*.7,0,1)*(.4+.6*np.sin(T*9+v[:,0]*20)**2))
        snowfall(r,T,220,cen=(0,6,0),box=(18,12,16),flakes=36,alpha=.8); r.post.update(G0,expo=1.2)
# 3 bows tie the presents ------------------------------------------------------
SPOT=[(-.15,0,2.3,1.25,0,.25),(-1.75,0,1.2,1.05,1,-.3),(1.55,0,1.35,1.15,2,-.25),(.2,0,.0,1.0,3,.5),(-2.9,0,-.7,1.1,0,.3),(2.95,0,-.45,1.0,1,.2),(-1.25,0,-1.4,.95,4,-.4),(1.55,0,-1.6,1.05,0,.35),(-.1,0,-2.9,1.1,1,.1),(-3.3,0,-3.1,1.,2,.2),(3.2,0,-3.,1.05,3,-.3)]
class Ds:
    def __init__(s): s.t=tree(); s.g=Snow(12000,zn=7.5,zf=-55,seed=5,hill=.3)
    def draw(s,r,t,T,dur):
        k=t/dur; light(r,1.2+.15*k); e=A3(mix(-.9,.7,k),mix(3.3,2.8,k),mix(8.3,7.5,k)); r.cam(e,(mix(-.15,.1,k),.95,0),44); r.u['dof']=(6.3,9.); r.begin(); s.g.draw(r,T); s.t.draw(r,T,M=xf((0,-.1,-11),1.15),ribbon_out=1.,bows=0.); stars(r,.3); ln=[.55,.95,1.35,1.75,2.1,2.4,2.7,3.0,3.3,3.55,3.8]
        for i,(x,y,z,sz,kd,ry) in enumerate(SPOT):
            y=float(s.g.h(np.array(x),np.array(z)))-.04; tl=ln[i]; q=np.clip((t-tl+1.5)/1.5,0,1); im=t-tl; sq=1-.16*np.exp(-max(im,0)*7)*np.cos(max(im,0)*22)*(im>0); st=A3((-1)**i*(3.2+i*.2)-x*.2,4.6+.3*(i%3),1.5+.2*i); off=st*(1-ease(q)); fp=T*10+i*1.7; fl=(.3+.8*np.sin(fp))*(1-float(smooth(-.05,.35,im)))+.12*float(smooth(0,.35,im)); 
            present(r,(x,y,z),sz,kd,ry=ry,squash=float(sq),flap=float(fl),lift=.12*np.sin(fp)*(im<0),bowoff=(np.linalg.inv(xf(ry=ry)[:3,:3])@off)/sz+A3(0,.06*np.sin(fp+.6)*(im<0),0) if im<0 else None,bw=1. if q>0 else 0.)
            if im>0:
                g=np.random.default_rng(i); v=nrm(g.normal(0,1,(50,3))*A3(1,.6,1)+A3(0,.7,0))*g.uniform(.3,1.3,(50,1)); b=boxes()[kd%5][2]; r.sprites((A3(x,y+b*sz+.3,z)+v*(1-np.exp(-im*3))-A3(0,.5,0)*im*im).astype('f4'),.016,A3(1.9,1.65,1.4),np.clip(1.1-im*.9,0,1)*np.ones(50))
        snowfall(r,T,220,cen=(0,4,0),box=(15,10,15),flakes=40,alpha=.85); r.post.update(G0,expo=1.24)
def bauble_levels(t,T):
    """brightness of each bauble at film time T, one per glockenspiel note"""
    o=tree().order; lv=np.zeros(36); tb=np.array(carol.BAUB[:24]); 
    for j,i in enumerate(o): q=T-tb[min(j,len(tb)-1)]; lv[i]=float(smooth(0,.10,q))*(1+1.0*np.exp(-max(q,0)*3.2)) if q>0 else 0.
    for j in range(24,36): q=T-tb[(j-24)*2]; lv[j]=float(smooth(0,.2,q))
    return lv
# 4 baubles light one by one ---------------------------------------------------
class Es:
    def __init__(s): s.t=tree(); s.g=Snow(9000,zn=9,zf=-60,seed=1)
    def draw(s,r,t,T,dur):
        lv=bauble_levels(t,T); k=float(ease(t/dur)); light(r,1.55+.3*k,warm=.10*lv.mean()); an=mix(.34,-.22,k); d=mix(8.0,9.6,k); e=A3(np.sin(an)*d,mix(2.3,3.6,k),np.cos(an)*d); r.cam(e,(mix(.35,0,k),mix(2.0,3.35,k),0),44); r.u['dof']=(d-2.7,11.); mt(r,(0,3.4,4.),.35*lv.mean(),5.); r.begin(); s.g.draw(r,T,light=treelight((0,0,0),.55*lv.mean())); stars(r,.5); s.t.draw(r,T,lit=lv,ribbon_out=0.,bows=0.); nest(r,T,warm=.3*lv.mean()); snowfall(r,T,150,cen=(0,4,4),box=(12,10,9),flakes=22,alpha=.7); r.post.update(G0,expo=1.26,bloom=.55)
# 5 the star -------------------------------------------------------------------
class Fs:
    def __init__(s): s.t=tree(); s.g=Snow(14000,zn=10,zf=-70,seed=1)
    def draw(s,r,t,T,dur):
        h=t-3.6; lv=bauble_levels(t,T); on=float(smooth(0,.12,h)); fl=float(np.exp(-max(h,0)*1.7))*on; go=float(smooth(-.05,1.2,h)); light(r,1.95,warm=.10*lv.mean()*(1-on)+(.55*go+.5*fl)); k1=float(ease(t/3.5)); k2=float(ease((h)/3.4)); e=A3(mix(-.9,0,k1),mix(mix(1.5,1.7,k1),4.0,k2),mix(mix(14.6,12.6,k1),18.6,k2)); r.cam(e,(0,mix(mix(4.6,6.3,k1),5.0,k2),0),mix(46,43,k2)); r.u['dof']=(float(e[2])-1.5,6.); q=A3(0,AP+.42,-.5)-r.eye; r.u['haloDir']=nrm(q); rad=.03+.42*float(1-np.exp(-max(h,0)*1.3)); r.u['haloP']=(rad,.012+.03*fl,on*(.22+.45*fl),on*(.045+.20*fl)); r.u['haloC']=A3(1.,.74,.52); r.u['skyD']=A3(1.,.62,.36)
        mt(r,(0,7.5,3.5),.25*lv.mean()+.8*go+.3*fl,7.); r.begin(); s.g.draw(r,T,light=treelight((0,0,0),.6*lv.mean()+1.15*go,rad=mix(5.5,9.,go),wave=max(h,0)*13 if h>0 else None) if h<3 else treelight((0,0,0),1.75,rad=9.)); stars(r,.5+.5*go); sides(r,T,go); s.t.draw(r,T,lit=lv*(1+.12*fl),starlit=on*(1.0+.45*fl),gold=.75*go+.35*fl,fluff=1+.045*fl); nest(r,T,warm=.3*lv.mean()+.8*go)
        for i,(x,y,z,sz,kd,ry) in enumerate(SP2): present(r,(x,y,z),sz,kd,ry=ry,flap=.12)
        if h>0: g=np.random.default_rng(8); v=nrm(g.normal(0,1,(420,3)))*g.uniform(.6,6.5,(420,1)); r.sprites((A3(0,AP+.42,0)+v*(1-np.exp(-h*1.6))-A3(0,.32,0)*h*h).astype('f4'),.028,A3(2.,1.45,.95),np.clip(1.25-h*.34,0,1)*(.35+.65*np.sin(T*8+v[:,0]*20)**2))
        snowfall(r,T,260,cen=(0,6,6),box=(18,15,18),flakes=46,alpha=.75); r.post.update(G0,expo=1.24+.10*fl,bloom=.50+.12*fl,rays=.18*go+.25*fl,rayC=tuple(r.proj(A3(0,AP+.42,0))[0]*[1,-1]+[0,1]))
SP2=[(-2.1,.05,4.9,.95,0,.3),(2.2,.05,4.8,1.,1,-.3),(-3.6,.0,4.0,.85,2,.2),(3.7,.0,3.9,.9,3,-.4),(.1,.05,5.5,1.05,4,.1),(-4.7,0,2.6,.8,1,.4),(4.8,0,2.6,.85,0,-.2)]
# 6 the presents wake up --------------------------------------------------------
class Gs:
    def __init__(s): s.t=tree(); s.g=Snow(13000,zn=11,zf=-60,seed=1)
    def draw(s,r,t,T,dur):
        k=float(ease(t/dur)); light(r,1.8,warm=.6); e=A3(mix(-1.3,.5,k),mix(3.3,2.9,k),mix(12.6,13.2,k)); r.cam(e,(.35*(1-k),mix(-.35,3.0,float(ease((t-2.0)/3.3))),2.),42); r.u['dof']=(6.8,8.); mt(r,(0,5.,6.5),.9,6.); r.begin(); s.g.draw(r,T,light=treelight((0,0,0),1.75,rad=9.)); stars(r,1.); sides(r,T,1); s.t.draw(r,T,lit=np.ones(36),starlit=1.05,gold=.75); nest(r,T,warm=1.)
        for i,(x,y,z,sz,kd,ry) in enumerate(SP2):
            x*=.70; wk=[1.0,1.5,2.0,2.3,.6,2.6,2.8][i]; up=[3.0,3.3,3.5,3.7,2.7,3.9,4.1][i]; a=float(smooth(wk,wk+.5,t)); q=max(t-up,0); hop=abs(np.sin((t-wk)*7.))*.10*a*(q<=0)*float(smooth(up,up-.4,t)); sp=mix(5.,10.,float(smooth(wk+.4,up,t))); fp=(t-wk)*sp+i; fl=.12+a*(.18+.80*np.sin(fp)); Y=y+hop+1.0*q**1.7; X=x*(1+.10*q)+.25*np.sin(q*2+i)*min(q,1); present(r,(X,Y,z+.35*q),sz,kd,ry=ry+.25*np.sin(q*1.5),rz=.10*np.sin(T*3+i)*min(q,1),flap=float(fl),lift=.12*np.sin(fp)*a,squash=float(1-.10*hop*8*np.cos((t-wk)*14)*(q<=0)),big=.55*float(smooth(up-.7,up+.2,t)))
            if q>0: g=np.random.default_rng(i); m=40; w=g.uniform(0,1,m); r.sprites(np.stack([X+g.normal(0,.25,m)*sz,Y-w*np.minimum(Y,2.2),z+.35*q+g.normal(0,.25,m)*sz],1).astype('f4'),.020,A3(1.9,1.35,.85),(1-w)*(.3+.7*np.sin(T*9+w*30)**2)*min(q*2,1))
        snowfall(r,T,220,cen=(0,5,5),box=(15,12,14),flakes=36,alpha=.8); r.post.update(G0,expo=1.22,bloom=.55)
# 7 out into the world -----------------------------------------------------------
class Hs:
    def __init__(s):
        g=np.random.default_rng(21); s.g=Snow(15000,zn=6,zf=-130,seed=9,hill=1.6,near=4.5,spread=.62); q=g.uniform(0,1,9500); s.g.z[:9500]=8-58*q; s.g.x[:9500]=g.uniform(-9.5,9.5,9500); s.g.l[:9500]=g.uniform(.75,1.15,9500); n=s.n=30; z=-g.uniform(0,1,n)**1.3*46-3.5; s.o=np.stack([g.uniform(-1,1,n)*(1.8+np.abs(z)*.30),g.uniform(-1,1,n)*(1.0+np.abs(z)*.10),z],1); s.k=g.integers(0,5,n); s.p=g.uniform(0,6.28,n); s.sz=g.uniform(.75,1.1,n); s.o[:3]=[(-1.35,-.35,-6.0),(1.45,.65,-8.),(.1,-1.3,-10.5)]
        s.tr=[]; 
        for i in range(17): zz=-12-i*5.8+g.uniform(-2,2); xx=(-1)**i*(3.6+g.uniform(0,1)*(4+i*1.1)); s.tr.append((xx,zz,g.uniform(.50,.78)*(1+.012*i),i%3))
    def draw(s,r,t,T,dur):
        light(r,1.72,warm=.30); z0=-4.2*t; e=A3(.5*np.sin(t*.45),mix(7.6,6.4,float(ease(t/dur))),7+z0); r.cam(e,(e[0]*.6,e[1]-1.55,z0-9),55,roll=.04*np.sin(t*.7)); r.u['dof']=(14.,8.); r.u['fog']=(.0095,0); d=A3(.05,.045,-1); r.u.update(haloDir=nrm(d),haloP=(.10,.01,0.,.11),skyD=A3(1.,.50,.26)); mt(r,(e[0],e[1]-3.5,z0-1),.85,9.); r.begin(); stars(r,1.,n=800)
        def Lg(p):
            q=np.zeros(len(p)); 
            for x,z,sc,_ in s.tr: q+=1/(1+((p[:,0]-x)**2+(p[:,2]-z)**2)/(sc*4.2)**2)**1.4
            return (q[:,None]*np.array([1.05,.56,.27])*.75).astype('f4')
        s.g.draw(r,T,light=Lg); M=mini()
        for j,(x,z,sc,k) in enumerate(s.tr):
            if z<e[2]-1:
                y=float(s.g.h(np.array(x),np.array(z)))-.35*sc; tm=M[k]; m=xf((x,y-.3*sc,z),sc,ry=j*1.3); tm.draw(r,T+j,M=m,ornaments=False,ribbon_out=1,gold=1.25,starlit=.55); P=np.array([q[0] for q in tm.pearls]); P=P@m[:3,:3].T+m[:3,3]; r.sprites(P.astype('f4'),.26*sc*1.6,A3(1.5,.90,.45),np.full(len(P),.75)*(.75+.25*np.sin(T*2+np.arange(len(P))+j)),sort=float(r.depth(np.array([[x,y+3*sc,z]]))[0])-2.2*sc)
        for i in range(s.n):
            o=s.o[i]; adv=-.55*t*(1 if i>2 else .35); fp=T*(8.5+.5*np.sin(s.p[i]))+s.p[i]; en=float(1-ease((t+.9-.03*i)/1.8)); p=A3(o[0]+.35*np.sin(T*.9+s.p[i]),e[1]-.75+o[1]+.22*np.sin(fp+.7)+.25*np.sin(T*.8+s.p[i]*2)-en*4.5,z0+7+o[2]+adv); present(r,p,s.sz[i],int(s.k[i]) if i>2 else [0,1,2][i],ry=.4*np.sin(T*.5+s.p[i]),rz=.12*np.sin(T*1.6+s.p[i]),rx=.10*np.sin(fp),flap=.25+.85*np.sin(fp),lift=.14*np.sin(fp),big=.62)
            if i<16: g=np.random.default_rng(i); m=34; w=g.uniform(0,1,m); r.sprites(np.stack([p[0]+g.normal(0,.22,m)*(1+w),p[1]-.1-.5*w+g.normal(0,.12,m),p[2]+.3+w*3.2],1).astype('f4'),.022,A3(1.9,1.35,.85),(1-w)*(.3+.7*np.sin(T*9+w*40)**2))
        snowfall(r,T,260,cen=(e[0],e[1],e[2]-9),box=(20,14,20),flakes=40,alpha=.75); r.post.update(G0,expo=1.30,bloom=.6)
# 8 this one is for you, merry christmas ----------------------------------------
class Is:
    def __init__(s): s.t=tree(); s.g=Snow(15000,zn=9,zf=-70,seed=11,hill=.35)
    def draw(s,r,t,T,dur):
        k=float(ease((t-3.4)/3.2)); light(r,1.72,warm=.85); e=path(t,[(0,.35,2.3,7.4),(2.2,.25,2.0,6.3),(3.3,.2,2.0,6.1),(6.4,.0,5.0,6.6),(11,.0,5.15,7.3)]); a=path(t,[(0,.05,2.7,-1),(2.2,.05,1.45,0),(3.3,.05,1.5,0),(6.4,0,3.5,-4),(11,0,3.6,-4)]); r.cam(e,a,mix(46,50,k)); tz=-13.; r.u['dof']=(mix(float(e[2]),14.,k),mix(12.,5.,k)); q=A3(0,5.6,tz-8)-r.eye; r.u['haloDir']=nrm(q); r.u['haloP']=(float(np.arctan(6.0/np.linalg.norm(q))),.009,.30*k,.05); r.u['haloC']=A3(1.,.78,.62); r.u['skyD']=A3(.9,.52,.34); mt(r,(0,3.6,2.4),.8,5.5); r.begin(); stars(r,1.); s.g.draw(r,T,light=lambda p:treelight((0,0,tz),1.9,rad=8.)(p)+treelight((0,0,.6),.35+.7*float(smooth(2.9,3.8,t)),rad=2.4)(p)); s.t.draw(r,T,M=xf((0,-.1,tz),1.),lit=np.ones(36)*(1+.10*np.sin(T*2+np.arange(36)*1.7)),starlit=1.05,gold=.8); nest(r,T,warm=1.,pos=(0,-.05,tz))
        for j,(p,sc) in enumerate((((-7.4,-.1,tz-7),.85),((7.8,-.1,tz-8),.9))): mini()[j].draw(r,T,M=xf(p,sc),ornaments=False,ribbon_out=1,gold=1.,starlit=.4)
        ld=2.0; q=float(np.clip(t/ld,0,1)); im=t-ld; y=5.6*(1-q)**1.5; sq=1-.15*np.exp(-max(im,0)*6)*np.cos(max(im,0)*20)*(im>0); fp=T*(9 if im<0 else 5); f=float(1-smooth(-.1,.7,im)); op=float(ease((t-2.9)/.9)); sway=(1-q); present(r,(.0+.8*np.sin(t*1.6)*sway,y+.02,.9-1.2*sway),1.15,0,ry=-.35+.5*sway,rz=.12*np.sin(T*3)*sway,flap=.14+(.12+.80*np.sin(fp))*f,lift=.12*np.sin(fp)*f,squash=float(sq),lidup=.13*op,big=.62*f+.10)
        if op>0:
            c=np.array([[.0,.98,1.0]]); r.sprites(c.astype('f4'),np.array([1.0]),A3(1.3,.78,.42),np.array([.42*op]),sort=float(r.depth(c)[0])-.75); g=np.random.default_rng(4); m=170; w=(g.uniform(0,1,m)+t*.22)%1; r.sprites(np.stack([g.normal(0,.40,m)*(1+1.6*w)+.15*np.sin(T+w*9),.95+w*4.6,.9+g.normal(0,.40,m)*(1+w)],1).astype('f4'),.020,A3(2.,1.45,.9),np.sin(np.pi*w)*op*(.35+.65*np.sin(T*5+w*30)**2))
        for i in range(9):  # others settling around the big tree
            g=np.random.default_rng(50+i); ld2=3.4+i*.42; x=(-1)**i*(2.6+.55*i); z=-6.5-.6*(i%4)-.35*i; qq=float(np.clip((t-ld2+2.4)/2.4,0,1)); 
            if qq>0: im2=t-ld2; f2=float(1-smooth(-.1,.6,im2)); fp=T*9+i; present(r,(x+.6*np.sin(t+i)*(1-qq),7.*(1-qq)**1.4+float(s.g.h(np.array(x),np.array(z)))-.05,z),.92,i+1,ry=.4*np.sin(i*2.),flap=.14+(.1+.8*np.sin(fp))*f2,squash=float(1-.12*np.exp(-max(im2,0)*6)*np.cos(max(im2,0)*20)*(im2>0)),big=.6*f2)
        snowfall(r,T,300,cen=(0,5,1),box=(17,14,17),flakes=60,alpha=.85); r.post.update(G0,expo=1.26,bloom=.55,fade=float(smooth(10.1,10.98,t)),fadeC=(.02,.02,.05))
ALL=[A,Bs,Cs,Ds,Es,Fs,Gs,Hs,Is]
class Film:
    def __init__(s): s.c={}
    def frame(s,r,T,seed=0,text=None):
        i=int(np.clip(np.searchsorted(CUTS,T+1e-6,side='right')-1,0,8)); 
        if i not in s.c: s.c[i]=ALL[i]()
        r.defaults(); r.u['T']=T; r.hero_one=None; r.anchor=None; s.c[i].draw(r,T-CUTS[i],T,CUTS[i+1]-CUTS[i])
        if text is not None: r.text(text(r,T,i))
        return r.end(seed)
