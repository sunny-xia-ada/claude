import numpy as np
from engine import *; from shapes import *; from bird import Bird
B=.75; BAR=3.
CUTS=[0,4.5,10.5,16.5,22.5,28.5,34.5,40.5,44.25,51.0,55.5,66.0]
PLUM=np.array([.060,.022,.034]); ROSE=C['shadow']; 
def night(r,k=1.): r.u.update(skyA=PLUM*1.0*k,skyB=np.array([.20,.085,.105])*k,skyC=PLUM*.55*k,skyD=C['halo']*.55,haloC=C['halo']*np.array([1.05,.85,.84]))
def day(r,a=.62,b=.80,c=.8): r.u.update(skyA=C['sky_top']*a*np.array([.80,.80,1.02]),skyB=C['sky_low']*b*np.array([1.16,.94,.93]),skyC=C['floor']*c,skyD=C['halo'])
def path(t,keys):
    """catmull-rom through (t,x,y,z..)"""
    k=np.array(keys,float); T=k[:,0]; i=int(np.clip(np.searchsorted(T,t)-1,0,len(T)-2)); u=(t-T[i])/(T[i+1]-T[i]); g=lambda j:k[np.clip(j,0,len(T)-1),1:]; h=T[i+1]-T[i]
    m0=(g(i+1)-g(i-1))/max(T[min(i+1,len(T)-1)]-T[max(i-1,0)],1e-6)*h; m1=(g(i+2)-g(i))/max(T[min(i+2,len(T)-1)]-T[i],1e-6)*h; u=np.clip(u,0,1); return (2*u**3-3*u*u+1)*g(i)+(u**3-2*u*u+u)*m0+(-2*u**3+3*u*u)*g(i+1)+(u**3-u*u)*m1
class Field:
    """A ground made of feathers. Density follows the camera; wind passes through in waves."""
    def __init__(s,n=26000,zn=4,zf=-95,seed=0,hill=1.,size=1.,spread=.62,near=2.2):
        g=np.random.default_rng(seed); u=g.uniform(0,1,n); d=near*((zn-zf+near)/near)**u-near; z=zn-d; x=g.uniform(-1,1,n)*(4.2+d*spread); s.x,s.z,s.n=x.astype('f4'),z.astype('f4'),n; s.hill=hill; s.d=d; k=1+.030*d
        s.len=(g.uniform(1.1,2.3,n)*k*size).astype('f4'); s.w=s.len*g.uniform(.30,.44,n); s.az=g.uniform(0,6.283,n); s.rn=g.normal(0,1,(n,3)).astype('f4'); s.lay=g.choice([0,1,2,3,4,5],n,p=[.2,.2,.2,.15,.15,.1]); s.tint=np.load(D+'assets/tints.npy')[g.integers(0,4096,n)]**.8; s.ph=g.uniform(0,6.28,n); s.rk=g.uniform(0,1,n)
    def h(s,x,z): return s.hill*(.9*np.sin(x*.16+1.3)*np.cos(z*.11)+.55*np.sin(x*.07-z*.09+2)+.25*np.sin(x*.43+z*.31))
    def wave(s,x,z,T): return .5+.5*np.sin(x*.42+z*.55-T*2.3+1.6*np.sin(x*.13+z*.09+T*.35)+.8*np.sin(z*.27-T*.8))
    def draw(s,r,T,wind=(.8,0,.35),amp=1.,tint=1.,ao=.24,lift=None,alpha=1.,breath=.0,glow=.10):
        x,z=s.x,s.z; w=s.wave(x,z,T)*amp; y=s.h(x,z)-.12+breath*np.sin(T*1.2+x*.12+z*.10); p=np.stack([x,y,z],1); W=np.array(wind,'f4')
        d=nrm(np.array([0,1.,0])+W*(.22+.95*w)[:,None]+s.rn*np.array([.30,.10,.30])+.05*np.sin(T*3.1+s.ph)[:,None]*np.array([1,0,.4])); n=nrm(np.stack([np.sin(s.az),0*x+.25,np.cos(s.az)+.6],1)); c=.55+.95*w; a=np.full(s.n,alpha,'f4'); l=s.len
        if lift is not None: p,d,n,a=lift(p,d,n,a,s)
        r.feathers(p,d,n,l,s.w,c,0,s.lay,s.tint*tint,ao,a,glow*w)
def dust(r,rng,n,box,size,col,T,vel=(0,.3,0),alpha=.6,layer=-1,cen=(0,0,0),tw=True,sort=None,spin=False,dofk=1.):
    b=np.array(box,'f4'); p=rng.uniform(-.5,.5,(n,3)); ph=rng.uniform(0,6.28,n); s=size*rng.uniform(.4,1.6,n)**1.5; q=((p*b+np.array(vel)*T*rng.uniform(.6,1.4,(n,1))+np.stack([.15*np.sin(T*.9+ph),0*ph,.15*np.cos(T*.7+ph)],1)+b*50-np.array(cen)+b/2)%b)-b/2+np.array(cen); a=alpha*(rng.uniform(.3,1,n))*((.45+.55*np.sin(T*rng.uniform(1,4,n)+ph)**2) if tw else 1)
    e=np.minimum(1,(.5-np.abs((q-np.array(cen))/b)).min(1)*8); kw={}
    if spin: 
        an=T*rng.uniform(-.8,.8,n)+ph; t=rng.uniform(-.9,.9,(n,2)); A=np.stack([np.cos(an),np.sin(an),t[:,0]],1); A=nrm(A); Z=nrm(np.stack([t[:,0]*-.6,t[:,1]*.6,np.ones(n)],1)); Bv=nrm(np.cross(Z,A)); kw=dict(a=A,b=Bv)
    r.sprites(q.astype('f4'),s,np.asarray(col),a*e,layer if np.ndim(layer) or layer<0 else rng.integers(0,4,n),dofk=dofk,sort=sort,**kw)
# ------------------------------------------------------------------ 0 a single feather, very close
class S0:
    def __init__(s): s.g=np.random.default_rng(5)
    def draw(s,r,t,T,dur):
        r.herotex=True; night(r,1.35); k=t/dur; r.u.update(L=nrm([.35,.75,-.55]),Lc=(.92,.72,.71),amb=(.30,.21,.26),ambLow=(.13,.07,.10),fog=(.004,0),haloDir=nrm([.10,.12,-1]),haloP=(.24,.012,.42,.40)); r.trans=1.15; r.desat=.25
        e=path(t,[(0,-.45,-1.35,.95),(2.2,.02,-.1,1.12),(3.6,.35,1.15,1.55),(4.5,.42,1.75,2.3)]); a=path(t,[(0,-.30,-.95,0),(2.2,.08,.28,0),(3.6,.30,1.35,0),(4.5,.32,1.75,0)]); r.cam(e,a,46,roll=-.10+.06*k); br=.5+.5*np.sin(t*2*np.pi/3-1.3); q=(a[1]+2.6)/5.2; zf=-.35+5.2*(-.16+.13*br)*q*q/2; r.u['dof']=(float(r.depth(np.array([[a[0],a[1],zf]],'f4'))[0]),mix(26,22,k))
        r.begin(); d=nrm(np.array([[.16,1.,.0]])); 
        r.feathers(np.array([[-.62,-2.6,-.35]]),d,np.array([[-.10,0,1.]]),5.2,2.35,-.16+.13*br,.03*np.sin(t*1.1),0,np.array([[1.05,1.,1.]]),.75,1.,.06)
        g=np.random.default_rng(8); n=26; z=g.uniform(-7,-1.6,n); P=np.stack([g.uniform(-3.2,3.2,n)*(1-z*.12),g.uniform(-5.5,1.5,n),z],1); r.feathers(P,nrm(np.stack([g.normal(.1,.5,n),np.ones(n),g.normal(0,.3,n)],1)),nrm(np.stack([g.normal(0,.5,n),0*z,np.ones(n)],1)),g.uniform(3,5,n),g.uniform(1.3,2,n),.3+.15*np.sin(T*1.3+z),0,g.integers(0,2,n),np.array([.8,.72,.78]),.5,.9)
        r.feathers(np.array([[1.15,-2.4,.75],[-1.5,-.4,.8]]),nrm(np.array([[.3,1,.05],[.25,1,-.1]])),np.array([[-.2,0,1.],[.3,0,1.]]),np.array([3.6,3.2]),1.6,np.array([.5,-.4])+.1*br,0,1,np.array([.75,.66,.70]),.6,.55)
        dust(r,np.random.default_rng(1),150,(5,7,5),.008,(1.5,1.1,1.05),T,(.05,.22,0),.8); r.post.update(bloom=.75,vig=.45,sat=1.12,expo=1.12*float(smooth(-.12,.45,t)),con=.35)
# ------------------------------------------------------------------ 1 the plain
class S1:
    def __init__(s): s.f=Field(26000,zn=5,zf=-110,seed=2,hill=1.35)
    def draw(s,r,t,T,dur):
        r.nearz=1.5; day(r,.32,.66,.35); r.u['skyC']=ROSE*.55; r.u.update(L=nrm([.12,.42,-.9]),Lc=(1.0,.76,.72),amb=(.33,.28,.34),ambLow=(.17,.08,.11),fog=(.0125,0),skyH=-.02,haloDir=nrm([.10,mix(.10,.17,t/dur),-1]),haloP=(.155,.007,.62,.30)); r.trans=1.0; k=t/dur; r.cloud=.35
        x=.9*np.sin(t*.5); z=5.2-1.25*t; e=np.array([x,mix(2.35,4.4,float(smooth(0,1,k)))+s.f.h(np.array(x),np.array(z)),z]); r.cam(e,e+np.array([.05*np.cos(t*.5)+.055,mix(.02,-.10,k),-1]),52,roll=.03*np.sin(t*.7)); r.u['dof']=(mix(4.5,11,k),mix(13,8,k))
        r.begin(); s.f.draw(r,T,breath=.16,wind=(.75,0,-.25),glow=.20); g=np.random.default_rng(3); dust(r,g,260,(26,9,40),.02,(1.4,1.15,1.1),T,(1.3,.25,-.2),.75,cen=(e[0],e[1]+1.5,e[2]-19)); 
        n=46; a=T*.8+g.uniform(0,6.28,n); p=np.stack([g.uniform(-9,9,n)+1.2*t,g.uniform(.5,7,n)+.4*np.sin(a),e[2]-g.uniform(4,34,n)],1); r.feathers(p,nrm(np.stack([np.cos(a),np.sin(a*.7)*.6,np.sin(a)],1)),nrm(np.stack([0*a,np.ones(n),np.cos(a*.6)],1)),g.uniform(.4,.8,n),.26,.8,0,g.integers(0,3,n),np.array([1.1,1.05,1.05]),.8)
        r.post.update(bloom=.6,rays=.35,rayC=tuple(np.array([1,1])*r.proj(e+r.u['haloDir']*50)[0]*[1,-1]+[0,1]),vig=.34,con=.38,expo=1.02,sat=1.12)
# ------------------------------------------------------------------ 2 wind you can see
class S2:
    def __init__(s): s.f=Field(20000,zn=6,zf=-100,seed=4,hill=1.5); s.st=star(1.,.3)
    def riv(s,u,T,k):
        z=8-u*92; x=[0,-13,14][k]+[3.1,5,5][k]*np.sin(u*[17.,13.,11.][k]+[.2,2,4][k]-T*.20)*(1-.3*u); y=[6.6,8.5,11.][k]+[1.25,1.4,1.8][k]*np.sin(u*[12.,9,8][k]+1.1-T*.5); return np.stack([x,y,z],-1)
    def draw(s,r,t,T,dur):
        day(r,.30,.62,.35); r.u['skyC']=ROSE*.5; r.u.update(L=nrm([-.30,.60,-.74]),Lc=(1.0,.78,.74),amb=(.36,.31,.39),ambLow=(.20,.10,.14),fog=(.0125,0),haloDir=nrm([.02,.155,-1]),haloP=(.13,.006,.55,.30)); r.trans=.9; r.cloud=.45; r.nearz=1.6
        k=t/dur; z=3.5-3.4*t; at=lambda q:s.riv(np.array([(8-q)/92]),T,0)[0]; dn=float(ease((t-.6)/3.9)); a=at(z-1.); f=at(z-9.); e=np.array([mix(a[0]-1.9,a[0]+.25,dn)-2.4*np.sin(np.pi*dn),mix(a[1]-2.3,a[1]+1.15,dn),z]); r.cam(e,np.array([mix(f[0]*.5,f[0]*.8,dn),mix(f[1]-1.1,f[1]-.1,dn),z-9.]),58,roll=float(np.clip((f[0]-a[0])*-.055,-.22,.22))*dn+.03); r.u['dof']=(mix(12.,7.,dn),8.5)
        r.begin(); s.f.draw(r,T,wind=(.25,0,-.95),amp=1.1,glow=.10,tint=np.array([.74,.66,.78]))
        r.anchor=at(z-7.5)
        for j,w in((0,2.1),(1,2.2),(2,2.6)):
            u=np.linspace(0,1,420 if j==0 else 200); P=s.riv(u,T,j); Tn=nrm(np.gradient(P,axis=0)); tw=.34*np.sin(u*17-T*.8+j)+[.0,.5,-.5][j]; S=np.stack([np.cos(tw),np.sin(tw),0*u],1); S=nrm(S-Tn*(S*Tn).sum(1,keepdims=True)); m=strip(P,S,w,mix(C['ribbon'],C['wool'],.35)*.98,u0=-T*1.6,nv=9,cup=.16)
            for i in range(0,len(P)-1,7):
                jn=min(i+7,len(P)-1); sl=slice(i*9,(jn+1)*9); r.mesh(dict(p=m['p'][sl],n=m['n'][sl],uv=m['uv'][sl],col=m['col'][sl],idx=grid_idx(jn-i+1,9)),2,mp=(1,1.2,1.8,0),sort=float(r.depth(m['p'][sl]).mean()))
            g=np.random.default_rng(20+j); n=130 if j==0 else 50; uu=(g.uniform(0,1,n)+T*.030)%1; q=s.riv(uu,T,j)+np.stack([g.normal(0,w*.30,n),g.normal(.30,.22,n),0*uu],1); a=g.uniform(0,6.28,n)+T*1.5; r.feathers(q,nrm(np.stack([.4*np.sin(a),.3*np.cos(a),-np.ones(n)],1)),nrm(np.stack([np.sin(a*.7),np.ones(n),0*a],1)),g.uniform(.3,.75,n),.22,.6,0,g.integers(0,3,n),np.array([1.15,1.1,1.1]),.9)
            for i in range(9 if j==0 else 3):
                v=((i*.111+.012*(i%3)+T*.030)%1); q=s.riv(np.array([v]),T,j)[0]+np.array([.5*np.sin(i*2.),.42+.1*np.sin(T*2+i),0]); 
                if q[2]<e[2]-1.0: r.mesh(s.st,1,xf(q,.23,ry=T*1.1+i,rx=.35*np.sin(T+i),rz=T*.7+i*2))
        dust(r,np.random.default_rng(6),240,(22,10,40),.018,(1.5,1.2,1.15),T,(.2,.1,-4.5),.8,cen=(e[0],e[1]+2,e[2]-19)); r.post.update(bloom=.6,vig=.36,con=.40,expo=1.02,sat=1.12)
# ------------------------------------------------------------------ 3 knots come alive
class S3:
    def __init__(s):
        s.f=Field(15000,zn=2,zf=-90,seed=6,hill=1.2); g=s.g=np.random.default_rng(12); n=s.n=44; s.o=np.stack([g.uniform(-1,1,n),g.uniform(-1,1,n),g.uniform(0,1,n)],1); s.sz=g.uniform(.36,.75,n); s.sp=g.uniform(7,11,n); s.p=g.uniform(0,6.28,n); s.d=g.uniform(0,1,n)
    def draw(s,r,t,T,dur):
        day(r,.40,.72,.35); r.u['skyC']=ROSE*.7; r.u.update(L=nrm([.5,.62,.45]),Lc=(1.02,.86,.82),amb=(.46,.40,.46),ambLow=(.25,.15,.18),fog=(.013,0),haloDir=nrm([.05,.42,-1]),haloP=(.26,.009,.42,.22)); r.cloud=.4
        kk=float(ease((t-2.6)/2.6)); e=path(t,[(0,.2,5.2,4.6),(2.4,-.1,5.3,3.9),(3.6,.2,5.0,5.2),(6,.5,4.3,9.)]); a=path(t,[(0,0,5.35,0),(2.4,0,5.35,0),(3.6,.1,6.0,-1.),(6,.1,7.3,-4)]); r.cam(e,a,46,roll=.05*np.sin(t)); r.u['dof']=(float(np.linalg.norm(e-np.array([0,5.4,0]))),mix(26,12,kk))
        r.begin(); s.f.draw(r,T,wind=(.8,0,0))
        from shapes import bow_line,CREAM
        P,S,w,part=bow_line(); n=len(P); u=np.linspace(-1,1,n); wv=np.stack([u*3.4,.30*np.sin(u*3.2-T*2.4)-.12*u,.45*np.sin(u*2.4-T*1.9)],1); sv=nrm(np.stack([.15*np.sin(u*3-T*2),np.ones(n),.55*np.sin(u*4-T*2.2)],1)); src=(wv,sv,np.full(n,.62)); m=ease(np.clip((t-.75-.35*np.abs(u))/1.25,0,1)); kn=float(ease((t-1.7)/.55)); pop=float(np.exp(-((t-2.25)/.14)**2)); fly=max(0,t-3.3)
        fl=(.25+.75*np.sin(t*9.2)*smooth(2.3,2.7,t))*smooth(2.2,2.5,t); pos=np.array([.0+.5*np.sin(fly*1.5)*min(fly,1),5.35+.10*np.sin(t*9.2+.6)*float(smooth(2.3,2.8,t))+fly**1.6*.75,-fly*1.2]); mm=m[:,None]; col=mix(C['ribbon']*1.4,CREAM,mm)
        r.anchor=pos+np.array([.0,-.05,.1]); sc=mix(1.,.80+.10*pop,kn); al=float(mix(.72,1.,smooth(.65,1.15,t))); b=bow(fl,.10*np.sin(t*9.2),knot=max(kn,.001)*(1+.22*pop),morph=m,src=src,colmix=col); r.mesh(b,0,xf(pos,sc,ry=.25*np.sin(t*1.1)+.0),alpha=al,sort=None if al>=.995 else 4.)
        if kn<.6: ribbon(r,wv+pos,sv,.64,alpha=1-kn/.6,mp=(1,1.1,0,0)) if m.max()<.05 else None
        app=smooth(2.9,4.4,t+s.d*.6-.3)
        for i in range(s.n):
            z=-1.5-s.o[i,2]*30; q=np.array([s.o[i,0]*(3+abs(z)*.42)+.6*np.sin(T*1.1+s.p[i]),5.0+s.o[i,1]*(1.5+abs(z)*.10)+abs(z)*.30+(1-app[i])*-9+.35*np.sin(T*1.7+s.p[i]*2)+(t-3)*.35,z]); fp=T*s.sp[i]+s.p[i]
            if app[i]>.02: r.mesh(bow(.25+.8*np.sin(fp),.14*np.sin(fp),col=CREAM*(1. if i%4 else 1.)*(C['satinpink']/C['wool'] if i%4==0 else 1.)),0,xf(q+[0,.10*np.sin(fp+.6),0],s.sz[i]*1.0,ry=.7*np.sin(T*.6+s.p[i]),rz=.25*np.sin(T*.9+s.p[i])))
        g=np.random.default_rng(6); dust(r,g,150,(14,10,18),.014,(1.5,1.25,1.2),T,(.5,.5,0),.8,cen=(0,6,-4))
        if pop>.02 or t>2.2:   # glitter shaken off when the knot tightens
            q=t-2.2; g=np.random.default_rng(77); v=g.normal(0,1,(220,3)); v=nrm(v)*g.uniform(.4,2.2,(220,1)); p=np.array([0,5.35,.1])+v*(1-np.exp(-max(q,0)*2.2)); r.sprites(p.astype('f4'),.013,np.array([1.9,1.6,1.5]),np.clip(1.2-q*.7,0,1)*(.4+.6*np.sin(T*9+v[:,0]*20)**2)*(q>0))
        r.post.update(bloom=.55,vig=.34,con=.38,expo=1.02,sat=1.1)
# ------------------------------------------------------------------ 4 sky eggs
class S4:
    def __init__(s):
        g=np.random.default_rng(31); n=58; s.P=np.stack([g.uniform(-1,1,n),g.uniform(-1,1,n),g.uniform(-26,2.5,n)],1); s.R=g.uniform(.25,.8,n)
        for i in range(n):
            q=s.P[i]; rr=1.7+abs(q[2])*.20; q[0]=np.sign(q[0])*(rr*.52+abs(q[0])*rr*.9); q[1]*=2.+abs(q[2])*.13
        s.ph=g.uniform(0,6.28,n); m=7000; z=g.uniform(-34,4,m); x=g.uniform(-1,1,m)*(5+np.abs(z)*.5); s.bp=np.stack([x,4.6+.10*np.abs(z)+.8*np.sin(x*.5+z*.3)+g.uniform(0,1.,m),z],1); s.bd=nrm(np.stack([g.normal(0,.45,m),-np.ones(m),g.normal(0,.45,m)],1)); s.bl=g.uniform(1.,2.3,m)*(1+np.abs(z)*.02); s.lay=g.integers(0,6,m); s.t=np.load(D+'assets/tints.npy')[g.integers(0,4096,m)]; s.bph=g.uniform(0,6.28,m); s.bn=nrm(np.stack([g.normal(0,.6,m),0*z,np.ones(m)],1))
    def draw(s,r,t,T,dur):
        c=np.array([0,.0,-14.]); k=float(smooth(1.6,5.6,t)); nt=float(smooth(1.5,5.4,t)); day(r,mix(.42,.12,nt),mix(.74,.20,nt),.3); r.u['skyC']=mix(ROSE*.8,PLUM,nt); r.u.update(L=nrm([-.35,.45,.65]),Lc=np.array([1.1,.92,.88])*mix(1,.8,nt),amb=np.array([.42,.36,.42])*mix(1,.55,nt),ambLow=np.array([.27,.17,.20])*mix(1,.6,nt),fog=(.017,0),haloDir=nrm([0,.02,-1]),haloP=(.33,.012,.0,.25)); r.cloud=.35
        d=path(t,[(0,14.5),(2.,11.6),(3.6,8.2),(4.8,4.4),(5.5,2.3),(6.,1.2)])[0]; e=c+np.array([.55*np.sin(t*.6)*(1-k),.35*np.cos(t*.7)*(1-k)-.3*(1-k),d]); r.cam(e,mix(np.array([0,.5,-20.]),c,k),50,roll=.05*np.sin(t*.8)*(1-k)); r.u['dof']=(float(max(d,1.)),15.)
        r.begin(); sw=np.stack([.12*np.sin(T*1.1+s.bph),0*s.bph,.12*np.cos(T*.9+s.bph)],1); r.feathers(s.bp,nrm(s.bd+sw),s.bn,s.bl,s.bl*.48,.4+.15*np.sin(T+s.bph),0,s.lay,s.t,.35)
        for i,p in enumerate(s.P):
            q=p+np.array([.10*np.sin(T*.9+s.ph[i]),.05*np.sin(T*1.3+s.ph[i]),0]); r.pearl(q,s.R[i],up=(.05*np.sin(T*.9+s.ph[i]),1,0),inner=.35*float(np.sin(s.ph[i]*3)>.2)*(.6+.4*np.sin(T*1.4+s.ph[i])))
        r.anchor=c+np.array([0,-1.35 if d>6 else -.5,.6]); r.pearl(c,1.55,inner=float(smooth(1.2,3.6,t)),cap=1.); g=np.random.default_rng(4); dust(r,g,240,(16,11,30),.014,(1.5,1.2,1.15),T,(0,.4,0),.8,cen=(0,1,e[2]-14)); r.post.update(bloom=.6,vig=.38,con=.40,expo=1.,sat=1.1)
# ------------------------------------------------------------------ 5 snow falls upward, six feathers at a time
class S5:
    def draw(s,r,t,T,dur):
        night(r,.95); k=t/dur; r.u.update(L=nrm([.25,.55,.8]),Lc=(1.0,.84,.86),amb=(.42,.34,.42),ambLow=(.20,.12,.18),fog=(.015,0),haloDir=nrm([0,.0,-1]),haloP=(.21,.008,.55,.42)); r.trans=1.0; r.desat=.5
        z=-1.9*t-1.05*t**1.35; e=np.array([.16*np.sin(t*.9),.12*np.cos(t*.8),z]); r.cam(e,e+np.array([.02*np.sin(t*.6),.02,-1]),62,roll=.05*t); r.u['dof']=(6.5,13.); r.begin(); 
        def fan(zc,ph,scale,kind,spin,asm):
            P=[];Dv=[];N=[];L=[];W=[];Y=[];A=[];Tn=[]; e_=float(ease(asm)); 
            def add(p,d,l,w,y,a=1.,ti=1.,off=0.): 
                q=float(ease(np.clip(asm*1.5-off,0,1))); sw=(1-q); rot=sw*2.4; dd=np.array([d[0]*np.cos(rot)-d[1]*np.sin(rot),d[0]*np.sin(rot)+d[1]*np.cos(rot),sw*1.3]); P.append(np.array([p[0],p[1]-sw*4.5*scale*.6,zc+sw*3.]) if True else p);P[-1][:2]+=np.array(d[:2])*sw*2.5;Dv.append(dd/np.linalg.norm(dd));N.append([np.sin(rot)*.3,0,1.]);L.append(l);W.append(w);Y.append(y);A.append(a*min(1,q*1.6+.12));Tn.append(ti)
            fl=.04*np.sin(T*2.2+zc)
            for i in range(6):
                a=i*np.pi/3+np.pi/6+spin; d=np.array([np.cos(a),np.sin(a),0]); o=.05*i; r0=.62*scale
                add(d*r0,d,2.5*scale,.80*scale,[3,6,0,4][kind],1,1.08,o)
                for sd in(-1,1):
                    for f,l in(((.32,1.1),(.62,.72)) if kind!=2 else ((.22,.8),(.48,1.05),(.74,.5))):
                        b=a+sd*(np.pi/3.1+fl); add(d*(r0+2.5*scale*f),np.array([np.cos(b),np.sin(b),0]),l*scale,.40*scale,[0,3,5,6][kind],1,1.0,.10+o)
                b=a+np.pi/6; db=np.array([np.cos(b),np.sin(b),0]); add(db*r0*.9,db,(1.15 if kind!=1 else 1.7)*scale,.52*scale,[5,4,3,1][kind],.95,.92,.16+o)
            n=len(P); r.feathers(np.array(P),np.array(Dv),np.array(N),np.array(L),np.array(W),.10+.10*np.sin(T*1.6+zc),0,np.array(Y),np.array(Tn)[:,None]*np.array([1.05,1.05,1.08]),.7,np.array(A),.12)
            if e_>.3:
                for i in range(6):
                    a=i*np.pi/3+np.pi/6+spin; r.pearl(np.array([np.cos(a)*3.32*scale,np.sin(a)*3.32*scale,zc+.05]),.115*scale*e_,cap=0.,alpha=e_)
                    a+=np.pi/6; r.mesh(s_star,1,xf((np.cos(a)*2.35*scale,np.sin(a)*2.35*scale,zc+.05),.15*scale*e_,rz=a-np.pi/2))
        r.anchor=e+np.array([.12,-.10,-1.])*10
        for i in range(9):
            zc=-6.2-i*4.7; dist=z-zc
            if dist<.25 or dist>30: continue
            asm=np.clip(1-(dist-(9.5 if i else 3.8))/9.,0,1) if i else np.clip((t+.25)/1.4,0,1); fan(zc,i,[.62,.85,.78,.95][i%4],i%4,(.22 if i%2 else -.22)*(T*.55)+i*.31,asm)
        g=np.random.default_rng(9); n=420; dust(r,g,n,(20,20,34),.20,(1.,.96,.98),T,(0,1.9,0),.95,layer=1,cen=(0,0,z-15),tw=False,spin=True,sort=None); dust(r,np.random.default_rng(2),260,(14,16,22),.016,(1.7,1.3,1.3),T,(0,2.4,0),.9,cen=(0,0,z-9)); r.post.update(bloom=.85,vig=.42,con=.38,expo=1.06*float(mix(1.,1.5,1-smooth(0,.5,t))),sat=1.08)
s_star=star(1.,.30,C['satinpink']*.95)
BIRD=None; NEST=None
def getbird():
    global BIRD
    if BIRD is None: BIRD=Bird()
    return BIRD
def nest(r,T,fuzz=1.,sc=1.,y=0.):
    global NEST
    if NEST is None: NEST=braid()
    m,(p,o,tt,c)=NEST; r.mesh(m,4,xf((0,y,0),sc)); n=len(p); g=np.random.default_rng(0); d=nrm(o+g.normal(0,.55,(n,3))); r.feathers(p*sc+np.array([0,y,0]),d,nrm(tt+g.normal(0,.3,(n,3))),g.uniform(.10,.24,n)*sc,.10*sc,.8,0,g.integers(0,3,n),c/np.array([.60,.34,.34])*1.02,.85,.55*fuzz)
class Fur:
    """pale short down, for the clearing round the nest"""
    def __init__(s,n=15000,R=16,seed=4,size=.55,r0=0.):
        g=np.random.default_rng(seed); a=g.uniform(0,6.283,n); q=r0+(R-r0)*g.uniform(0,1,n)**.72; s.p=np.stack([q*np.cos(a),.05*np.sin(q*1.7+a*3)-.06,q*np.sin(a)],1); s.n=n; s.rn=g.normal(0,1,(n,3)); s.l=g.uniform(.6,1.3,n)*size*(1+q*.05); s.lay=g.integers(0,5,n); s.az=g.uniform(0,6.28,n); s.ph=g.uniform(0,6.28,n); s.q=q
    def draw(s,r,T,tint=(.80,.90,.93),alpha=1.,gust=0.):
        d=nrm(np.array([0,.8,0])+s.rn*np.array([.55,.15,.55])+.06*np.sin(T*1.4+s.ph)[:,None]+nrm(s.p*np.array([1,0,1])+1e-6)*np.asarray(gust)[...,None]); r.feathers(s.p,d,nrm(np.stack([np.sin(s.az),.4+0*s.az,np.cos(s.az)],1)),s.l,s.l*.62,.9,0,s.lay,np.array(tint),.50,alpha)
def treelight(r,k=0.):
    r.u.update(L=nrm([.42,.62,.66]),Lc=np.array([1.16,.95,.93]),amb=(.33,.28,.36),ambLow=(.13,.075,.115),fog=(.0065,0),skyA=np.array([.062,.034,.060]),skyB=np.array([.27,.145,.18]),skyC=np.array([.16,.09,.12]),skyD=C['halo']*.8,haloC=C['halo']*np.array([1.1,.88,.86])); r.cloud=.35; r.trans=1.0
def halo_at(r,p,rad,w=.010,s=.55,g=.30):
    d=np.asarray(p,float)-r.eye; L=np.linalg.norm(d); r.u['haloDir']=d/L; r.u['haloP']=(float(np.arctan(rad/L)),w,s,g)
# ------------------------------------------------------------------ 6 the only tree
class S6:
    def __init__(s): s.b=getbird(); s.f=Fur(); s.fd=Field(9000,zn=-12,zf=-80,seed=9,hill=.5,spread=.9)
    def draw(s,r,t,T,dur):
        k=float(ease(t/dur*.9+.05)); treelight(r); an=mix(-.42,.10,k); d=mix(16.2,17.0,k); e=np.array([np.sin(an)*d,mix(1.5,6.0,k),np.cos(an)*d]); r.cam(e,(0,mix(4.1,4.3,k),0),mix(43,42,k),roll=mix(-.03,0,k)); r.u['dof']=(d-2.2,mix(26,12,k)); halo_at(r,(0,5.4,-9),5.6+.15*np.sin(t*2.1)); r.begin()
        s.f.draw(r,T); nest(r,T,sc=1.32); br=1+.012*np.sin(T*2.1); s.b.draw(r,0.,T=T,breath=br)
        g=np.random.default_rng(3); n=14; 
        for i in range(8):  # knotlings coming home
            u=np.clip((t-.3-i*.35)/4.2,0,1); q=mix(np.array([(-1)**i*(7+i*.5),3+i*1.1,4.-i*.6]),np.array([(-1)**i*(2.7-.22*i),2.6+i*.72,1.9-.1*i]),ease(u)); fp=T*9+i*1.7; r.mesh(bow(.3+.75*np.sin(fp),.12*np.sin(fp),col=None),0,xf(q+[0,.08*np.sin(fp+.6),0],.40,ry=-.5*(-1)**i,rz=.2*np.sin(T+i)))
        dust(r,np.random.default_rng(14),90,(20,14,18),.17,(1.,.95,.96),T,(0,.8,0),.9,layer=1,cen=(0,7,0),tw=False,spin=True); dust(r,np.random.default_rng(15),220,(16,14,14),.018,(1.7,1.3,1.25),T,(0,.5,0),.85,cen=(0,6,2)); r.post.update(bloom=.7,vig=.42,con=.55,expo=1.08,sat=1.08,rays=.22,rayC=(.5,.6))
# ------------------------------------------------------------------ 7 it looks back
class S7:
    def __init__(s):
        s.b=getbird(); s.hero=[9,8,6,7,17,4,10,3,5]; s.t0={9:.42,8:1.12,6:1.5,7:1.87,17:2.06,4:2.25,10:2.25,3:2.43,5:2.43}
    def draw(s,r,t,T,dur):
        treelight(r); r.u.update(Lc=(1.10,.90,.89),amb=(.30,.24,.31)); b=s.b; h=b.pearls[9][0]; m=np.array([.0,3.7,2.6]); k=float(ease((t-.75)/2.4)); e=path(t,[(0,1.35,3.05,4.7),(.9,1.25,3.05,4.55),(2.4,.85,3.35,6.0),(3.75,.75,3.45,6.4)]); a=mix(h+np.array([-.10,.05,0]),np.array([.25,3.45,1.8]),k); r.cam(e,a,42,roll=mix(.05,0,k)); r.u['dof']=(float(np.linalg.norm(e-h))-.02,mix(26,10,k)); halo_at(r,(0,5.4,-9),5.6); r.begin()
        def eyes(i,p):
            t0=s.t0.get(i,2.45+.09*(i%8)); o=float(smooth(t0,t0+.22,t)); 
            for bt in(t0+.55,): o*=1-.95*np.exp(-((t-bt)/.055)**2)*(1 if i in s.t0 else 0)
            look=float(ease((t-(t0+.62 if i!=9 else 1.0))/.22)); sd=np.array([np.sin(i*2.1),.5*np.cos(i*1.7),1.1]); return o,mix(sd,(r.eye-p),look)/1. if look<1 else r.eye-p
        def eyes2(i,p):
            o,g=eyes(i,p); return o,nrm(g)
        b.draw(r,0.,T=T,eyes=eyes2,breath=1+.010*np.sin(T*2.1)); dust(r,np.random.default_rng(15),120,(8,8,7),.010,(1.7,1.3,1.25),T,(0,.4,0),.8,cen=(0,4,4)); r.post.update(bloom=.5,vig=.50,con=.42,expo=1.02,sat=1.08)
# ------------------------------------------------------------------ 8 not a tree
class S8:
    def __init__(s): s.b=getbird(); s.f=Fur()
    @staticmethod
    def wing(t):
        f=float(ease((t-1.7)/2.3)); ra=path(t,[(0,30),(1.7,20),(3.2,58),(4.4,64),(4.95,60),(5.45,-14),(5.9,8),(6.75,62)])[0]; d=.02; return f,ra
    def draw(s,r,t,T,dur):
        treelight(r); k=float(np.clip((t-.95)/3.2,0,1)); br=1-.05*float(ease(t/.9))*(1-float(smooth(.9,1.15,t))); f,ra=s.wing(t); vel=(s.wing(t+.03)[1]-s.wing(t-.03)[1])/.06/200.; up=float(np.interp(t,[0,4.9,5.3,6.0,6.75],[0,0,.9,3.4,7.0])); sm=float(smooth(4.9,6.75,t)); up=mix(0,7.5,sm**1.5)
        c=ease((t-.7)/3.6); shake=.05*np.exp(-max(t-5.25,0)*4)*(t>5.25); e=np.array([mix(.55,0,c)+shake*np.sin(t*70),mix(3.75,3.1,c)+shake*np.cos(t*61),mix(12.5,25.,c)]); r.cam(e,(0,mix(4.6,7.2,c)+up*.72,0),mix(44,47,c),roll=.02*np.sin(t)); r.u['dof']=(float(e[2]),mix(7,3.5,c)); fl=float(np.exp(-((t-1.05)/.35)**2)); halo_at(r,(0,mix(5.4,8.6,c)+up*.6,-9),mix(5.6,8.6,c),s=.55+.7*fl+.15*c); r.begin()
        gust=(1.6*np.exp(-((s.f.q-(t-5.2)*16)/3.)**2)*(t>5.2))+.6*np.exp(-((s.f.q-(t-1.)*9)/2.5)**2)*(t>1); s.f.draw(r,T,gust=gust); nest(r,T,sc=1.32); M=np.eye(4); M[1,3]=up; rr=.10*np.sin(T*1.1)*c; M[:3,:3]=xf(ry=rr)[:3,:3]
        s.b.draw(r,k,f,ra,vel,T=T,M=M,breath=br,eyes=lambda i,p:(1.,r.eye-p)); g=np.random.default_rng(15); dust(r,g,260,(24,20,16),.024,(1.7,1.3,1.25),T,(0,.6,0),.85,cen=(0,8,2)); r.post.update(bloom=.75+.5*fl,vig=.42,con=.55,expo=1.06+.12*fl,sat=1.08,rays=.30+.35*fl,rayC=(.5,.55))
# ------------------------------------------------------------------ 9 the ground leaves with it
class S9:
    def __init__(s): s.b=getbird(); s.f=Field(23000,zn=5,zf=-85,seed=21,hill=1.1); g=np.random.default_rng(2); n=s.f.n; s.v=np.stack([g.normal(0,.9,n),g.uniform(1.2,3.6,n),-g.uniform(1.5,6.,n)],1); s.r=g.normal(0,1,(n,3))
    def draw(s,r,t,T,dur):
        k=t/dur; r.u.update(skyA=np.array([.085,.050,.080]),skyB=np.array([.42,.25,.28]),skyC=np.array([.34,.22,.25]),skyD=C['halo'],haloC=C['halo']*np.array([1.12,.92,.9]),L=nrm([.05,.45,-.9]),Lc=(.80,.62,.62),amb=(.46,.38,.46),ambLow=(.20,.11,.15),fog=(.006,0)); r.cloud=.45; r.trans=.7; r.nearz=7.
        e=np.array([.3,3.9+1.2*k,6.-3.*k]); bz=-7.5-4.6*t; by=6.0+6.0*k+2.*k*k; r.cam(e,(0,mix(5.2,9.6,float(ease(k))),-14),58,roll=.04*np.sin(t)); r.u['dof']=(18.,7.); halo_at(r,(0,20.,-60),16.,w=.009,s=.55,g=.34); r.begin()
        front=8-46*max(t-.18,0)**1.05; bs,_=r.proj(np.array([0,by+.4,bz])); bs=bs*[2,-2]+[-1,1]
        def lift(p,d,n,a,f):
            q=np.maximum(0,(p[:,2]-front)/24.-f.rk*.35)*1.0; q=np.minimum(q,4.)[:,None]; w=1-np.exp(-q*1.5); side=np.sign(p[:,:1])*np.exp(-np.abs(p[:,:1])/5.)*np.array([1,0,0]); P=p+side*(q*3.+q*q*2.2)+s.v*(q*1.0+q*q*.75)*np.array([1,1,1])+np.stack([.5*np.sin(q[:,0]*4+f.ph),0*f.ph,0*f.ph],1)*w; dd=nrm(d+(s.r*.9+np.array([0,.3,-1.4]))*w); q2=P@r.VPm[:3,:3].T+r.VPm[:3,3]; w2=(P@r.VPm[3,:3]+r.VPm[3,3]); sx=q2[:,0]/np.maximum(w2,.1)-bs[0]; sy=(q2[:,1]/np.maximum(w2,.1)-bs[1])*1.5; a=a*mix(1.,.04+.96*smooth(.30,.95,np.hypot(sx,sy)),smooth(.0,.10,q[:,0])); return P,dd,nrm(n+s.r*.6*w),a
        s.f.draw(r,T,wind=(.1,0,-.9),lift=lift,glow=.0,tint=np.array([.80,.70,.80])); ph=T*2*np.pi/1.5; ra=24+34*np.cos(ph); vel=-np.sin(ph)*.55; M=xf((.4*np.sin(t),by-5.6,bz),1.,rx=-.95+.25*k,rz=.05*np.sin(t*1.4)); s.b.draw(r,1.,1.,ra,vel,T=T,M=M,eyes=lambda i,p:(1.,r.eye-p),glow=.30,starx=.85)
        g=np.random.default_rng(5); dust(r,g,300,(26,18,40),.022,(1.7,1.35,1.3),T,(0,1.5,-3),.85,cen=(0,8,-16)); r.post.update(bloom=.75,vig=.36,con=.38,expo=1.04,sat=1.1,rays=.10,rayC=tuple(r.proj(e+r.u['haloDir']*60)[0]*[1,-1]+[0,1]))
# ------------------------------------------------------------------ 10 two boxes
class S10:
    def __init__(s):
        s.f=Fur(9000,R=2.35,seed=8,size=.34); s.b1=box(C['satinpink']*.92,C['wool']*.98); s.l1=box(C['satinpink']*.92,C['wool']*.98,lid=True); s.b2=box(C['wool']*.95,C['satinpink']*.95); s.l2=box(C['wool']*.95,C['satinpink']*.95,lid=True); s.ff=Fur(17000,R=9.5,seed=18,size=.42,r0=2.95)
    def draw(s,r,t,T,dur):
        k=t/dur; r.u.update(L=nrm([-.40,.72,.45]),Lc=(.95,.82,.80),amb=(.50,.44,.48),ambLow=(.32,.24,.27),skyA=C['sky_top']*.62,skyB=C['sky_low']*.88,skyC=C['floor']*.86,skyD=C['halo'],haloC=C['halo'],fog=(.018,0)); r.cloud=.3; op=float(ease((t-4.4)/1.3)); rise=float(ease((t-5.2)/3.2))
        e=path(t,[(0,.5,7.2,9.6),(2.4,.35,4.7,7.6),(4.4,.42,3.0,5.6),(7.4,.5,2.75,4.7),(10.5,.5,2.75,4.35)]); a=path(t,[(0,0,.2,0),(2.4,.0,.35,0),(4.4,.25,.75,0),(7.4,.42,1.95,0),(10.5,.42,2.1,0)]); r.cam(e,a,46); fy=mix(.35,2.05,rise); fp=np.array([.62,fy,.62*rise+.1]); r.u['dof']=(float(mix(np.linalg.norm(e-np.array([0,.6,.2])),np.linalg.norm(e-fp),smooth(5.2,6.5,t))),mix(10,20,rise)); halo_at(r,(0,mix(3.,4.,k),-14),mix(4.2,5.2,k),w=.020,s=.55,g=.30); r.begin()
        s.f.draw(r,T,tint=(.95,1.13,1.12)); s.ff.draw(r,T,tint=(.95,1.10,1.12),alpha=np.clip(1.15-(s.ff.q-3.2)/6.5,0,1)); nest(r,T)
        r.mesh(s.b2,3,xf((-.72,.13,-.15),1.12,ry=.42),mp=(0,1,0,0)); r.mesh(s.l2,3,xf((-1.42,.14,.95),1.12,ry=.9,rx=-.55),mp=(0,0,0,0)); r.mesh(s.b1,3,xf((.62,.13,.10),1.12,ry=-.30),mp=(0,1,0,0)); lo=op; lp=np.array([.62+1.32*lo,.13+.62*1.12-.02+1.0*np.sin(np.pi*min(lo,1))-.30*lo**2,.10-1.05*lo]); L=xf(lp,1.12,ry=-.30-.35*lo,rz=-1.05*lo); r.mesh(s.l1,3,L); bw=xf((0,.33,0),.42); r.mesh(bow(.12+.03*np.sin(T*2)),0,L@bw)
        gl=op*(1-.55*float(smooth(7,9.5,t))); 
        if gl>0: r.sprites(np.array([[.62,.80,.10]]),np.array([1.0*(.6+.4*gl)]),np.array([1.5,1.05,.95]),np.array([.75*gl]),sort=float(r.depth(np.array([[.62,.8,.3]]))[0])-.5); r.sprites(np.array([fp+[0,.45,0]]),np.array([1.35*rise+.01]),np.array([1.,.72,.68]),np.array([.30*rise]),sort=float(r.depth(fp[None])[0])+.4)
        if op>.25:
            g=np.random.default_rng(4); n=120; q=(g.uniform(0,1,n)+t*.33)%1; r.sprites(np.stack([.62+g.normal(0,.22,n)*(1+q),.7+q*2.6,.1+g.normal(0,.22,n)*(1+q)],1),.010,np.array([2.,1.5,1.4]),np.sin(np.pi*q)*op*(.4+.6*np.sin(T*5+q*30)**2))
            an=(1-float(ease((t-5.4)/3.6)))*5.5; tl=.22*np.sin(t*1.7)*(1-.5*rise); d=nrm(np.array([[np.sin(tl)+.10,1.,.10*np.cos(t*1.3)]])); nn=np.array([[np.sin(an),0,np.cos(an)]])
            r.end_hero=(fp,d,nn,mix(.55,1.55,rise),.22+.12*np.sin(t*1.9),float(smooth(.25,.5,op)))
        else: r.end_hero=None
        dust(r,np.random.default_rng(15),50,(12,9,12),.13,(1.,.97,.98),T,(0,.5,0),.8,layer=1,cen=(0,4,-2),tw=False,spin=True)
        if r.end_hero:
            p,d,nn,l,c,al=r.end_hero; r.hero_one=(p,d,nn,l,l*.46,c,al)
        r.post.update(bloom=.55,vig=.30,con=.36,expo=1.0,sat=1.08,fade=float(smooth(9.55,10.45,t)),fadeC=(.955,.915,.915))
ALL=[S0,S1,S2,S3,S4,S5,S6,S7,S8,S9,S10]
class Film:
    def __init__(s): s.c={}
    def frame(s,r,T,seed=0,text=None):
        i=int(np.clip(np.searchsorted(CUTS,T+1e-6,side='right')-1,0,10)); 
        if i not in s.c: s.c[i]=ALL[i]()
        r.defaults(); r.u['T']=T; r.hero_one=None; r.anchor=None; s.c[i].draw(r,T-CUTS[i],T,CUTS[i+1]-CUTS[i])
        if text is not None: r.text(text(r,T,i))
        return r.end(seed)
