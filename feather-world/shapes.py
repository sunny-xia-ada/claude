# Geometry that re-grows the parts of the tree: ribbon, bow, star, box, wool braid, feather cones, the bird.
import numpy as np
from engine import nrm,smooth,ease,mix,C
def grid_idx(a,b):
    i=np.arange(a-1)[:,None]*b+np.arange(b-1)[None]; i=i.ravel(); return np.stack([i,i+1,i+b,i+1,i+b+1,i+b],1).ravel()
def grid_normals(P):
    du=np.gradient(P,axis=0);dv=np.gradient(P,axis=1); return nrm(np.cross(du,dv))
def surf(P,U,V,col,N=None):
    a,b=P.shape[:2]; N=grid_normals(P) if N is None else N
    return dict(p=P.reshape(-1,3).astype('f4'),n=N.reshape(-1,3).astype('f4'),uv=np.stack([np.broadcast_to(U,(a,b)),np.broadcast_to(V,(a,b))],-1).reshape(-1,2).astype('f4'),col=np.broadcast_to(np.asarray(col,'f4'),(a,b,3)).reshape(-1,3).astype('f4') if np.ndim(col)==1 else col.reshape(-1,3).astype('f4'),idx=grid_idx(a,b))
def merge(ms):
    o=0;ix=[]
    for m in ms: ix.append(m['idx']+o);o+=len(m['p'])
    return dict(p=np.concatenate([m['p'] for m in ms]),n=np.concatenate([m['n'] for m in ms]),uv=np.concatenate([m['uv'] for m in ms]),col=np.concatenate([m['col'] for m in ms]),idx=np.concatenate(ix))
def strip(P,S,w,col,u0=0.,nv=7,cup=0.):
    v=np.linspace(-1,1,nv); w=np.broadcast_to(w,(len(P),)); d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))])/max(float(np.mean(w)),1e-5)
    Q=P[:,None]+S[:,None]*(v[None,:,None]*w[:,None,None]*.5)
    if cup:
        N=nrm(np.cross(np.gradient(P,axis=0),S)); Q=Q+N[:,None]*((v**2)[None,:,None]*w[:,None,None]*cup)
    return surf(Q,(d+u0)[:,None],v[None],col)
def ribbon(r,P,S,w,col=None,mp=(1,1,0,0),chunk=6,alpha=1.,nv=7,cup=0.):
    """sheer ribbon, cut into chunks so it sorts correctly among feathers"""
    col=C['ribbon']*1.18 if col is None else col; m=strip(P,S,w,col,nv=nv,cup=cup); b=nv; n=len(P)
    for i in range(0,n-1,chunk):
        j=min(i+chunk,n-1); sl=slice(i*b,(j+1)*b); q=dict(p=m['p'][sl],n=m['n'][sl],uv=m['uv'][sl],col=m['col'][sl],idx=grid_idx(j-i+1,b))
        r.mesh(q,2,mp=mp,alpha=alpha,sort=float(r.depth(q['p']).mean()))
def star(R=1.,depth=.32,col=None):
    col=C['star']*1.25 if col is None else col; a=np.pi/2+np.arange(10)*np.pi/5; rr=np.where(np.arange(10)%2==0,1.,.46)*R; rim=np.stack([np.cos(a)*rr,np.sin(a)*rr,0*a],1); p=[];n=[]
    for s in(1,-1):
        c=np.array([0,0,s*depth*R])
        for i in range(10):
            t=np.array([c,rim[i],rim[(i+1)%10]]); m=nrm(np.cross(t[1]-t[0],t[2]-t[0])); m=m*np.sign(m[2]*s); p.append(t);n.append(np.repeat(m[None],3,0))
    p=np.concatenate(p).astype('f4'); return dict(p=p,n=np.concatenate(n).astype('f4'),uv=p[:,:2].copy(),col=np.repeat(np.asarray(col,'f4')[None],len(p),0),idx=np.arange(len(p)),static=True)
def bow_line(m=150,L=1.,D=.34,tail=1.15):
    """one strip: tail - knot - loop - knot - loop - knot - tail. returns centre, side, width, part, pinch"""
    def tl(sd,n):
        s=np.linspace(1,0,n); x=sd*(.08+.62*s**1.1)*tail*.9; y=-(.05+1.05*s)*tail; z=.05+.14*np.sin(s*5)*s; P=np.stack([x,y,z],1); T=nrm(np.gradient(P,axis=0)); S=nrm(np.cross(T,np.array([0,0,1.]))); return P,-S*sd if sd>0 else S,.16+.36*np.clip(s*1.6,0,1)**.8
    def lp(sd,n):
        s=np.linspace(0,1,n); k=np.sin(np.pi*s); x=sd*L*(k**.75)*(1.); z=D*np.sin(2*np.pi*s)*(.35+.65*k)+.0; y=.20*k; P=np.stack([x,y,z],1); S=np.repeat(np.array([[-.10*sd,1.,0]]),n,0); return P,nrm(S),.17+.62*k**.75
    a=tl(-1,m//5);b=lp(-1,m*3//10);c=lp(1,m*3//10);d=tl(1,m//5); d=tuple(q[::-1] for q in d); P=np.concatenate([a[0],b[0],c[0],d[0]]); S=np.concatenate([a[1],b[1],c[1],d[1]]); w=np.concatenate([a[2],b[2],c[2],d[2]]); part=np.concatenate([np.full(len(q[0]),i) for i,q in enumerate((a,b,c,d))])
    return P,S,w,part
_bl=None
CREAM=C['wool']*np.array([.98,1.0,.98],'f4')
def bow(flap=0.,lift=0.,col=None,knot=1.,morph=1.,src=None,colmix=None):
    global _bl
    if _bl is None: _bl=bow_line()
    P,S,w,part=_bl; col=CREAM if col is None else col; P=P.copy();S=S.copy(); 
    for i,sd in((1,-1),(2,1)):
        m=part==i; a=flap*sd; ca,sa=np.cos(a),np.sin(a); R=np.array([[ca,0,sa],[0,1,0],[-sa,0,ca]]); b=lift*sd; R=np.array([[np.cos(b),-np.sin(b),0],[np.sin(b),np.cos(b),0],[0,0,1]])@R; P[m]=P[m]@R.T;S[m]=S[m]@R.T
    for i in(0,3):
        m=part==i; P[m,2]+=.12*np.sin(flap*2+P[m,1]*3)*np.abs(P[m,1])
    W=w.copy()
    if src is not None: P=mix(src[0],P,morph[:,None]);S=nrm(mix(src[1],S,morph[:,None])+1e-6);W=mix(src[2],w,morph); P[(part==0)|(part==3),2]-=.45*np.sin(np.pi*morph[(part==0)|(part==3)])
    nv=13; v=np.linspace(-1,1,nv); Q=P[:,None]+S[:,None]*(v[None,:,None]*W[:,None,None]*.5)
    T=np.gradient(P,axis=0); N=nrm(np.cross(T,S)+1e-9); pin=np.clip(1-np.abs(P[:,0])/.55,0,1)*(1 if src is None else morph); Q=Q+N[:,None]*((.030*np.cos(v*8)[None]*pin[:,None]+.02*np.cos(v*3.1)[None])[...,None])
    if src is None or morph.min()>.98:  # swallow-tail notch
        for i,rev in((0,False),(3,True)):
            k=np.where(part==i)[0]; k=k if not rev else k[::-1]; e=k[:5]; d=nrm(P[k[0]]-P[k[4]]); g=np.linspace(1,0,5); Q[e]+=(d[None,None]*((np.abs(v)-.6)[None,:,None]*.26*g[:,None,None]))
    K=np.asarray(col,'f4') if colmix is None else colmix
    d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]); K=np.broadcast_to(K[:,None] if np.ndim(K)==2 else K,(len(P),nv,3)); m=surf(Q,(np.abs(P[:,0])+.02)[:,None],v[None],np.array(K))
    if knot>.01:
        th=np.linspace(0,2*np.pi,25); yy=np.linspace(-1,1,9); rx=.115*knot; rz=.12*knot; bul=1+.10*np.cos(yy*2.6); X=np.stack([rx*np.cos(th)[:,None]*bul+0*yy, .19*knot*yy[None]+0*th[:,None], rz*np.sin(th)[:,None]*bul+.02],-1); kk=surf(X,.6+0*th[:,None],yy[None]*.8,np.array(np.asarray(K[0,0],'f4'))*1.02); kk['n']=nrm(np.stack([np.cos(th)[:,None]+0*yy,.25*yy[None]+0*th[:,None],np.sin(th)[:,None]+0*yy],-1)).reshape(-1,3).astype('f4'); m=merge([m,kk])
    return m
def xf(p=(0,0,0),s=1.,ry=0.,rx=0.,rz=0.):
    cy,sy,cx,sx,cz,sz=np.cos(ry),np.sin(ry),np.cos(rx),np.sin(rx),np.cos(rz),np.sin(rz); M=np.eye(4); M[:3,:3]=(np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]]))*s; M[:3,3]=p; return M
def quadbox(x0,x1,y0,y1,z0,z1,col,faces='fblrtd',bev=.02):
    F={'f':([x0,y0,z1],[x1-x0,0,0],[0,y1-y0,0]),'b':([x1,y0,z0],[x0-x1,0,0],[0,y1-y0,0]),'l':([x0,y0,z0],[0,0,z1-z0],[0,y1-y0,0]),'r':([x1,y0,z1],[0,0,z0-z1],[0,y1-y0,0]),'t':([x0,y1,z1],[x1-x0,0,0],[0,0,z0-z1]),'d':([x0,y0,z0],[x1-x0,0,0],[0,0,z1-z0])}
    ms=[]; k=9; t=np.array([0,.012,.03,.2,.5,.8,.97,.988,1.])
    for f in faces:
        o,a,b=[np.array(q,float) for q in F[f]]; P=o+t[:,None,None]*a+t[None,:,None]*b; n=nrm(np.cross(a,b)); e=lambda q:np.where(q<.02,-1.,np.where(q>.98,1.,0.)); N=nrm(n+.7*(e(t)[:,None,None]*nrm(a)+e(t)[None,:,None]*nrm(b))); ms.append(surf(P,t[:,None],t[None],np.asarray(col),N))
    return merge(ms)
def box(col,rib,h=.62,w=1.,lid=False):
    a=w/2; g=.018
    if not lid:
        m=[quadbox(-a,a,0,h,-a,a,col,'fblr'),quadbox(-a*.96,a*.96,.02,h,-a*.96,a*.96,np.asarray(col)*.55,'d')]
        # inner walls
        q=quadbox(-a*.96,a*.96,.02,h,-a*.96,a*.96,np.asarray(col)*.62,'fblr'); q['n']=-q['n']; m.append(q)
        for s in(1,-1): m.append(quadbox(-.09,.09,0,h,-a-g,a+g,rib,'f' if s>0 else 'b'));m.append(quadbox(-a-g,a+g,0,h,-.09,.09,rib,'r' if s>0 else 'l'))
    else:
        b=a*1.05; H=.22; m=[quadbox(-b,b,0,H,-b,b,col,'fblrt'),quadbox(-b*.97,b*.97,H*.9,H*.91,-b*.97,b*.97,np.asarray(col)*.6,'d')]
        m+=[quadbox(-.09,.09,-.0,H+g,-b-g,b+g,rib,'fbt'),quadbox(-b-g,b+g,-.0,H+g*1.2,-.09,.09,rib,'lrt')]
    m=merge(m); m['static']=True; return m
def braid(R=2.7,rs=.30,A=.36,B=.24,turns=13,seg=1500,nr=72,cols=None):
    th=np.linspace(0,2*np.pi,seg); ms=[];roots=[]
    cols=cols or [C['wool']*1.02,C['satinpink']*.92,C['wool']*.95]
    for k in range(3):
        ph=turns*th+2*np.pi*k/3; rad=R+A*np.sin(ph); y=B*np.sin(2*ph)+.36; c=np.stack([rad*np.cos(th),y,rad*np.sin(th)],1); T=nrm(np.gradient(c,axis=0)); U=nrm(np.cross(T,np.array([0,1.,0])));Vv=np.cross(U,T); ps=np.linspace(0,2*np.pi,nr)
        tw=ps[None]+th[:,None]*26; yarn=np.abs(np.sin(tw*5.5))**.8; rr=rs*(1+.12*yarn+.02*np.sin(tw*23+3*np.sin(th[:,None]*90))); P=c[:,None]+(U[:,None]*np.cos(ps)[None,:,None]+Vv[:,None]*np.sin(ps)[None,:,None])*rr[...,None]
        K=np.asarray(cols[k])[None,None]*(.42+.62*yarn[...,None]**.6); ms.append(surf(P,th[:,None]*20,tw,K)); N=ms[-1]['n'].reshape(seg,nr,3); O=nrm(P-c[:,None]); fl=np.sign((N*O).sum(-1,keepdims=True)); N*=fl; ms[-1]['n']=N.reshape(-1,3).astype('f4'); rng=np.random.default_rng(k); i=rng.integers(0,seg,3200);j=rng.integers(0,nr,3200); roots.append((P[i,j],O[i,j],T[i],np.repeat(np.asarray(cols[k])[None],3200,0)))
    m=merge(ms); m['static']=True; return m,tuple(np.concatenate(q) for q in zip(*roots))
