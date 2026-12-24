# One set of feathers with two poses: the "tree" and the bird it always was.
import numpy as np
from engine import nrm,smooth,ease,mix,C,D
from shapes import *
AP=8.55; BOT=1.25; RB=3.0; K=1/136.
def cone(h): return RB*(1-h)**.92+.10
def px(x,y): return (x-467)*K,(1480-y)*K+BOT-.15      # photo coordinates -> tree units
PEARLS=[(402,585,21),(395,770,24),(605,832,18),(665,930,19),(349,990,23),(469,987,12),(253,1108,21),(435,1063,12),(731,1138,22),(580,1243,26),(331,1296,18),(182,1355,25),(800,1375,24),(669,1374,11),(238,1485,15),(737,1503,26),(309,810,12),(560,1085,14),(515,775,12),(478,1178,17),(395,1195,13),(520,930,15),(425,890,13),(640,1060,16),(690,1225,18),(455,1330,16),(300,1190,14)]
BOWS=[(516,685,50),(588,995,50),(285,998,32),(243,1338,30)]
STARS=[(498,550,20),(531,872,18),(354,1108,19),(629,1168,18),(337,845,16)]
def onsurf(x,y,push=.12):
    X,Y=px(x,y); h=np.clip((Y-BOT)/(AP-BOT),0,1); R=cone(h)+push; R=max(R,abs(X)*1.02+.02); return np.array([X,Y,np.sqrt(max(R*R-X*X,0))])
class Bird:
    def __init__(s,N=7600,seed=3):
        g=np.random.default_rng(seed); s.N=N; ph=np.load(D+'assets/photo_lin_small.npy')
        h=1-np.sqrt(g.uniform(0.0,1,N)); h=np.clip(h*1.0,0,.995); h[:500]=g.uniform(.55,.99,500); az=g.uniform(0,2*np.pi,N); tier=(h*13+.35*np.sin(az*3)+.25*np.sin(az*7+1))%1; R=cone(h)*(.74+.30*(1-tier)); rr=R*g.uniform(.80,1.0,N)
        o=np.stack([np.cos(az),0*az,np.sin(az)],1); s.o=o; y=BOT+h*(AP-BOT); s.tp=(o*rr[:,None]+np.stack([0*y,y-.28*(1-tier)*(1-h),0*y],1)).astype('f4')
        th=np.radians(mix(-16,62,h**2.2)+g.normal(0,17,N)); tang=np.stack([-np.sin(az),0*az,np.cos(az)],1); s.td=nrm(o*np.cos(th)[:,None]+np.array([0,1,0])*np.sin(th)[:,None]+tang*g.normal(0,.38,N)[:,None]); s.tn=nrm(np.array([0,1.,0])+g.normal(0,.45,(N,3))); s.tl=(mix(1.12,.42,h**.8)*g.uniform(.65,1.25,N)).astype('f4'); s.tw=s.tl*g.uniform(.36,.52,N); s.tc=g.uniform(.1,1.1,N); s.lay=g.choice([0,1,2,2,5,3],N); s.h=h; s.az=az; s.ph=g.uniform(0,6.28,N)
        X=(s.tp[:,0]/K+467)*1.3109/4; Y=((1480-(s.tp[:,1]-BOT+.15)/K)*1.3109-290)/4; c=ph[np.clip(Y.astype(int),0,ph.shape[0]-1),np.clip(X.astype(int),0,ph.shape[1]-1)]; m=np.array([.66,.40,.40]); t=c/m; lum=t.mean(1,keepdims=True); s.tint=np.clip(t,.55,1.45); bad=(c[:,0]-c[:,1])<.10; s.tint[bad]=1.; s.tint=(s.tint*.7+.3)*np.where(tier[:,None]>.6,.80,1.05)
        s.tao=(.30+.35*(rr/np.maximum(R,.01)-.8)/.2).astype('f4')
        # ---- roles in the bird
        s.role=np.zeros(N,int)  # 0 body,1 wing,2 tail,3 shed
        free=g.permutation(N); s.w=[]
        rows=[(46,0.,1.,.40,(6,7),.0),(62,.10,.56,.34,(6,7),.06),(92,.16,.36,.27,(3,4),.11),(340,None,.22,.28,(0,1,2,5),.17),(150,-.06,.16,.20,(0,1,2),.14)]
        used=np.zeros(N,bool)
        for sd in(1,-1):
            cand=[i for i in free if s.tp[i,0]*sd>.05 and not used[i]]; k=0
            for n,ch,lf,wd,lays,z in rows:
                ix=np.array(cand[k:k+n]);k+=n;used[ix]=True;s.role[ix]=1; u=(np.arange(n)+.5)/n if n<100 else g.uniform(0,1,n); c_=np.full(n,ch) if ch is not None else g.uniform(.02,.62,n)*(1-.55*u); s.w.append(dict(ix=ix,sd=sd,u=u,ch=c_,lf=lf*(g.uniform(.96,1.04,n) if n<100 else g.uniform(.8,1.3,n)),wd=wd,lay=np.array(lays)[g.integers(0,len(lays),n)],z=z+g.uniform(0,.03,n),big=n<100))
        rest=free[~used[free]]; s.tail=rest[:210]; s.role[s.tail]=2; s.body=rest[210:3300]; s.shed=rest[3300:]; s.role[s.shed]=3
        nb=len(s.body); v=g.uniform(0,1,nb)**.8; a=g.uniform(0,2*np.pi,nb); bo=np.stack([np.cos(a),0*a,np.sin(a)*.85],1); prof=.15+.62*np.sin(np.pi*np.clip(v*.95+.03,0,1)**1.35)**.9; s.by=mix(7.75,2.9,v); s.bp=bo*prof[:,None]+np.stack([0*v,s.by,0*v],1); s.bd=nrm(bo*(.55-.25*v)[:,None]+np.array([0,-1.,0])*(.35+.75*v)[:,None]+g.normal(0,.13,(nb,3))); s.bn=nrm(bo+g.normal(0,.2,(nb,3))); s.bl=mix(.42,.95,v)*g.uniform(.8,1.2,nb)
        nt=len(s.tail); q=np.linspace(-1,1,nt)+g.normal(0,.06,nt); s.tq=q; s.tL=(4.6-1.9*q*q)*g.uniform(.55,1.12,nt); s.tZ=g.uniform(-.25,.25,nt)
        s.delay=g.uniform(0,.10,N); 
        for w in s.w: s.delay[w['ix']]=.04+.24*w['u']
        s.delay[s.tail]+=.16; s.g=g; s.sv=nrm(g.normal(0,1,(N,3))+np.array([0,.5,0])+s.o*1.2)*g.uniform(1.5,6,(N,1)); s.sr=g.normal(0,1.5,(N,3))
        s.pearls=[(onsurf(x,y,.50),r*K*1.22) for x,y,r in PEARLS]; 
        for i in range(12): 
            a=np.pi+g.uniform(0,np.pi); hh=g.uniform(.1,.8); s.pearls.append((np.array([np.cos(a)*cone(hh),BOT+hh*(AP-BOT),np.sin(a)*cone(hh)]),.13))
        s.bows=[(onsurf(x,y,.62),r*K) for x,y,r in BOWS]; s.stars=[(onsurf(x,y,.16),r*K) for x,y,r in STARS]
        s.star=star(1.,.30); s.sstar=star(1.,.30,C['satinpink']*.95)
        # where each pearl-eye sits on the wings: (side,u,chord)
        s.eyeslots=[((1 if i%2 else -1),.12+.80*((i//2)/15.),.10+.16*((i//2)%2)) for i in range(len(s.pearls))]
    def wingframe(s,sd,f,ra):
        """bone curve. f 0 folded..1 open, ra raise angle (deg)"""
        an=np.radians(np.array([mix(-84,ra-14,f),mix(66,ra+16,f),mix(-72,ra+2,f)])); L=np.array([1.65,2.25,2.0]); p=np.array([.30,6.55]); K_=[p]
        for a,l in zip(an,L): p=p+l*np.array([np.cos(a),np.sin(a)]); K_.append(p)
        return np.array(K_),an
    def wingpts(s,sd,u,ch,f,ra,z):
        P,an=s.wingframe(sd,f,ra); kn=np.array([0,.30,.66,1.]); x=np.interp(u,kn,P[:,0]);y=np.interp(u,kn,P[:,1])
        ab=np.interp(u,[0,.15,.30,.48,.66,.83,1.],[an[0],an[0],(an[0]+an[1])/2,an[1],(an[1]+an[2])/2,an[2],an[2]]); tr=ab-np.pi/2; x=x+np.cos(tr)*ch;y=y+np.sin(tr)*ch
        phi=np.radians(mix(104,9,np.clip(u,0,1)**1.25)); fa=ab-phi; return np.stack([x*sd,y,z],1),fa,ab
    def pose(s,k,f,ra,vel=0.,T=0.,sway=1.):
        """k: morph clock 0..1 ; returns dict of instance arrays (tree->bird)"""
        N=s.N; e=ease(np.clip((k-s.delay)/.62,0,1))[:,None].astype('f4'); p=s.tp.copy();d=s.td.copy();n=s.tn.copy();l=s.tl.copy();w=s.tw.copy();c=s.tc+.10*np.sin(T*1.7+s.ph)*sway; ao=s.tao.copy(); al=np.ones(N,'f4')
        d=nrm(d+.045*sway*np.stack([np.sin(T*1.3+s.ph),np.sin(T*1.1+s.ph*2),np.cos(T*1.2+s.ph)],1)); lay=s.lay.copy(); bp=p.copy();bd=d.copy();bn=n.copy();bl=l.copy();bw=w.copy();bc=c.copy();ba=ao.copy(); extra=[]
        for W in s.w:
            i=W['ix']; q,fa,ab=s.wingpts(W['sd'],W['u'],W['ch'],f,ra,W['z']-.35*W['u']*vel); bp[i]=q; dz=-.10-.30*vel*W['u']+.02*np.sin(T*3+s.ph[i]); bd[i]=nrm(np.stack([np.cos(fa)*W['sd'],np.sin(fa),dz+0*fa],1)); bn[i]=[0,0,1.]; Lf=mix(1.8,4.3,smooth(.30,.86,W['u']))*(1-.10*smooth(.93,1.,W['u']))*(.55+.45*f); bl[i]=Lf*W['lf']; bw[i]=np.maximum(W['wd']*1.22*(1.35 if W['big'] else 1),bl[i]*.13); bc[i]=-.18-.55*vel*W['u']; ba[i]=.62 if W['big'] else .7
            if W['big'] and k>0: m=smooth(.25,.7,e[i,0]); extra.append((i,W['lay'],m)); al[i]=1-m
        i=s.body; bp[i]=s.bp; bd[i]=s.bd; bn[i]=s.bn; bl[i]=s.bl; bw[i]=s.bl*.46; bc[i]=.35; ba[i]=.45
        i=s.tail; q=s.tq; a=np.radians(-90+q*24); bp[i]=np.stack([q*.42,3.35-.25*np.abs(q),s.tZ-.1],1); bd[i]=nrm(np.stack([np.cos(a),np.sin(a),.12*np.sin(T*1.5+q*3)-.1],1)); bn[i]=nrm(np.stack([q*.3,0*q,1+0*q],1)); bl[i]=s.tL; bw[i]=.62; bc[i]=.35*np.sin(T*1.9+q*2.5)-.2*vel; ba[i]=.6; 
        if k>0: m=smooth(.3,.8,e[i,0]); extra.append((i,np.where(np.arange(len(i))%3==0,4,3),m)); al[i]=1-m
        i=s.shed; ks=max(0.,k*3.2-.25); tt=np.maximum(ks-s.delay[i]*3,0)[:,None]; bp[i]=p[i]+s.sv[i]*(1-np.exp(-tt*.9))*1.6+np.array([0,.5,0])*tt; bd[i]=nrm(d[i]+s.sr[i]*np.minimum(tt,1.4)); al[i]=np.clip(1.25-tt[:,0]*.42,0,1)
        arc=(np.sin(np.pi*e)*np.where((s.role==1)|(s.role==2),1.0,.25)[:,None])*(s.o+np.array([0,.25,.35])); e2=np.where((s.role==3)[:,None],1.,e) if k>0 else e
        P=mix(p,bp,e2)+arc; d=nrm(mix(d,bd,e2)+1e-5); n=nrm(mix(n,bn,e2)+1e-5); l=mix(l,bl,e2[:,0]);w=mix(w,bw,e2[:,0]);c=mix(c,bc,e2[:,0]);ao=mix(ao,ba,e2[:,0])
        out=[dict(pos=P,dir=d,nor=n,ln=l,wd=w,curl=c,layer=lay,tint=s.tint,ao=ao,alpha=al)]
        for i,L,m in extra: out.append(dict(pos=P[i],dir=d[i],nor=n[i],ln=l[i],wd=w[i],curl=c[i],layer=L,tint=s.tint[i]*.5+.62,ao=ao[i],alpha=m))
        return out,e
    def draw(s,r,k=0.,f=0.,ra=52.,vel=0.,T=0.,M=None,eyes=None,ribbonk=None,breath=1.,glow=0.,ornaments=1.,sway=1.,starx=0.):
        A,rot=(np.eye(3),0) if M is None else (M[:3,:3],1); off=np.zeros(3) if M is None else M[:3,3]; sc=np.cbrt(np.linalg.det(A)); Rn=A/sc; X=lambda p:(p@A.T+off).astype('f4'); V=lambda d:(d@Rn.T).astype('f4')
        fs,e=s.pose(k,f,ra,vel,T,sway)
        for q in fs:
            p=q['pos']*np.array([breath,1,breath]) if breath!=1 else q['pos']; r.feathers(X(p),V(q['dir']),V(q['nor']),q['ln']*sc,q['wd']*sc,q['curl'],0,q['layer'],q['tint'],q['ao'],q['alpha'],glow)
        kk=float(ease((k-.12)/.6))
        # core so the tree is not see-through
        if k<.45:
            z=1-smooth(0,.42,k); a=np.linspace(0,2*np.pi,40); hh=np.linspace(0,1,24); rr=(cone(hh)*.70*z*breath)[:,None]; m=surf(np.stack([rr*np.cos(a)[None],(BOT+.15+hh*(AP-BOT-.5))[:,None]+0*a[None],rr*np.sin(a)[None]],-1),a[None],hh[:,None],C['shadow']*.62); m['n']*=-1; r.mesh(m,0,np.block([[A,off[:,None]],[np.zeros((1,3)),np.ones((1,1))]]),mp=(0,0,0,0))
        up=V(np.array([[0,1.,0]]))[0]; hy=mix(AP+.42,8.02,kk); r.mesh(s.star,1,np.block([[A@xf(s=mix(.46,.56,kk),ry=.0+.12*np.sin(T*.7),rx=starx)[:3,:3],X(np.array([[0,hy,.06]]))[0][:,None]],[np.zeros((1,3)),np.ones((1,1))]]))
        for i,(p,R) in enumerate(s.pearls):
            sd,u,ch=s.eyeslots[i]; q,_,_=s.wingpts(sd,np.array([u]),np.array([ch*(1.6-u)*1.2]),f,ra,np.array([.24])); pp=mix(p*np.array([breath,1,breath]),q[0],kk)+np.array([0,.3,1.])*np.sin(np.pi*kk)*.5
            eo,gz=(0.,(0,0,1)) if eyes is None else eyes(i,X(pp[None])[0]); Rr=mix(R,.12+.06*(1-abs(u-.45)),kk)
            if ornaments>0: r.pearl(X(pp[None])[0],Rr*sc,up=up,eyeo=eo,pupil=.24,gaze=gz,cap=1.-smooth(.1,.4,kk))
        for i,(p,R) in enumerate(s.bows):
            if kk<.98:
                v=np.array([1.5*np.sign(p[0]),2.5+i,3.])*max(0,k*2.6-.2)**1.4; r.mesh(bow(.12+.9*abs(np.sin(T*7+i))*smooth(.05,.2,k)),0,np.block([[A@xf(s=R*.92,ry=np.arcsin(np.clip(p[0]/3,-1,1))*.8)[:3,:3],X((p+v)[None])[0][:,None]],[np.zeros((1,3)),np.ones((1,1))]]))
        for i,(p,R) in enumerate(s.stars):
            v=nrm(p*np.array([1,.2,1]))*5*max(0,k*2.-.2)**1.3; 
            if kk<.98: r.mesh(s.sstar,1,np.block([[A@xf(s=R*(1-.6*kk),ry=np.arcsin(np.clip(p[0]/3,-1,1))*.8+k*9,rz=.2)[:3,:3],X((p+v)[None])[0][:,None]],[np.zeros((1,3)),np.ones((1,1))]]))
        # ribbon: helix -> two streaming trails
        n=230; h=np.linspace(.03,.86,n); t=(1-h)/.83; a=np.pi*.25+t*2*np.pi*3.15; Rr=cone(h)*1.03+.36+.10*np.sin(a*2.3+1); hp=np.stack([Rr*np.cos(a),BOT+h*(AP-BOT)+.42*np.cos(a-.6)*(1-h)+.05*np.sin(T*1.1+a),Rr*np.sin(a)],1)*np.array([breath,1,breath])
        uu=np.linspace(0,1,n); half=np.abs(uu-.5)*2; sd=np.sign(uu-.5+1e-6); tp=np.stack([sd*(.25+half*1.7+.55*np.sin(half*6-T*2.6)*half),4.6-half*8.2,-.35-.9*np.sin(half*5-T*2.1)*half],1); q=ease(np.clip((k-.05-.18*(1-half))/.6,0,1))[:,None]; P=mix(hp,tp,q)+np.sin(np.pi*q)*np.stack([np.cos(a),0*a+.3,np.sin(a)],1)*1.6
        Tn=nrm(np.gradient(P,axis=0)); Sh=np.array([0,1.,0])+.18*np.stack([np.cos(a),0*a,np.sin(a)],1); Sv=np.stack([np.cos(half*4-T),0*half+.1,np.sin(half*4-T)],1); S=mix(Sh,Sv,q); S=nrm(S-Tn*(S*Tn).sum(1,keepdims=True)); ribbon(r,X(P),V(S),mix(.40,.46,q[:,0])*sc*np.clip(np.minimum(uu,1-uu)*22,0.05,1),mp=(1,1.,0,0))
