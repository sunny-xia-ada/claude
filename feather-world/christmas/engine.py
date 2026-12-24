# Small HDR renderer for feathers, sheer ribbon, pearls and soft meshes (moderngl, headless).
import moderngl, numpy as np, cv2, os
D=os.path.dirname(os.path.abspath(__file__))+'/'
C=dict(np.load(D+'assets/cols.npz')); C={k:v.astype(np.float32) for k,v in C.items()}
def nrm(v): v=np.asarray(v,np.float32); return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-8)
def smooth(a,b,x): t=np.clip((np.asarray(x,np.float32)-a)/(b-a),0,1); return t*t*(3-2*t)
def ease(x): x=np.clip(x,0,1); return x*x*x*(x*(x*6-15)+10)
def mix(a,b,t): return a+(b-a)*t
def lookat(eye,at,up=(0,1,0),roll=0.):
    eye=np.asarray(eye,np.float64);f=np.asarray(at,np.float64)-eye;f/=np.linalg.norm(f);r=np.cross(f,up);r/=np.linalg.norm(r);u=np.cross(r,f)
    c,s=np.cos(roll),np.sin(roll);r,u=r*c+u*s,-r*s+u*c
    m=np.eye(4);m[0,:3]=r;m[1,:3]=u;m[2,:3]=-f;m[:3,3]=-m[:3,:3]@eye;return m
def persp(fovy,asp,n=.02,f=900.):
    t=1/np.tan(np.radians(fovy)/2);m=np.zeros((4,4));m[0,0]=t/asp;m[1,1]=t;m[2,2]=(f+n)/(n-f);m[2,3]=2*f*n/(n-f);m[3,2]=-1;return m
COMMON='''#version 430
uniform mat4 VP; uniform mat4 V; uniform vec3 eye; uniform vec3 L; uniform vec3 Lc; uniform vec3 amb; uniform vec3 ambLow; uniform float T; uniform vec2 res; uniform float pxs;
uniform vec3 skyA,skyB,skyC,skyD; uniform float skyH; uniform vec3 haloDir; uniform vec4 haloP; uniform vec3 haloC; uniform vec2 fog; uniform vec2 dof; uniform float fogMax;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);} float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3-2*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 sky(vec3 d){ // four colours sampled from the photo, plus its ring of light
  float y=d.y-skyH; vec3 c=y>0?mix(skyB,skyA,1-exp(-y*3.2)):mix(skyB,skyC,1-exp(y*5.));
  float a=acos(clamp(dot(d,haloDir),-1,1)); float r=(a-haloP.x)/haloP.y; float ring=exp(-r*r)+.35*exp(-abs(r)*.55);
  c+=haloC*haloP.z*ring; c+=skyD*haloP.w*exp(-a*2.6); c+=haloC*haloP.z*.12*smoothstep(haloP.x,haloP.x*.4,a); return c;}
vec3 dofog(vec3 c,vec3 p){vec3 d=p-eye;float l=length(d);float f=min(fogMax,1-exp(-pow(l*fog.x,1.6)));f=max(f,min(fogMax,(1-exp(-max(0,fog.y>0?(fog.y-p.y)*.9:0)))*smoothstep(0.,30.,l)));return mix(c,sky(d/l),f);}
float coc(float z){return dof.y*abs(z-dof.x)/max(z,.05);} // pixels at 1080 wide
'''
FV=COMMON+'''
layout(std430,binding=0) buffer B{float d[];}; uniform int base; in vec2 q; out vec2 uv; out vec3 P,N; out vec4 fgv; flat out vec4 lgt; flat out float lay; flat out vec3 tint; flat out vec4 mm; out vec3 LA,LB,LF; out vec2 cz; uniform float nearz;
void main(){int i=(gl_InstanceID+base)*24; vec3 p=vec3(d[i],d[i+1],d[i+2]),a=vec3(d[i+3],d[i+4],d[i+5]),n=vec3(d[i+6],d[i+7],d[i+8]); float len=d[i+9],w=d[i+10],c=d[i+11],sb=d[i+12];
 lay=d[i+13]; tint=vec3(d[i+14],d[i+15],d[i+16]); mm=vec4(d[i+17],d[i+18],d[i+19],0); lgt=vec4(d[i+20],d[i+21],d[i+22],d[i+23]);
 float t=q.y; if(abs(c)<1e-3)c=1e-3; vec3 s=cross(a,n); float x=sin(c*t)/c,y=(1-cos(c*t))/c;
 P=p+len*(a*x+n*y+s*sb*t*t)+s*q.x*w*.5 - n*(q.x*q.x*w*.10);
 N=normalize(n*cos(c*t)-a*sin(c*t)+s*q.x*.35); uv=vec2(q.x*.5+.5,1-t); gl_Position=VP*vec4(P,1);
 vec3 D=P-eye; float Ld=length(D); float f=min(fogMax,1-exp(-pow(Ld*fog.x,1.6))); fgv=vec4(f>.004?sky(D/Ld):vec3(0),f);
 vec3 v=-D/Ld; vec3 m=N; if(dot(m,v)<0)m=-m; float nl=dot(m,L); float wrap=pow(clamp(nl*.5+.5,0,1),1.5); LA=mix(ambLow,amb,m.y*.5+.5)+Lc*wrap*.85; LB=Lc*clamp(.5-nl*.5,0,1); LF=Lc*pow(clamp(dot(-v,L),0,1),6.);
 float z=-(V*vec4(P,1)).z; float cc=coc(z); cz=vec2(cc*pxs, smoothstep(nearz*.2,nearz,z)*mix(1.,smoothstep(0.,.45,abs(dot(N,v))),smoothstep(10.,40.,cc))); } '''
FF=COMMON+'''
uniform sampler2DArray tex; uniform sampler2D ramp; uniform vec2 ts; uniform float trans,desat; in vec2 uv; in vec3 LA,LB,LF; in vec2 cz; in vec4 fgv; flat in vec4 lgt; flat in float lay; flat in vec3 tint; flat in vec4 mm; out vec4 o;
void main(){ vec2 dx=dFdx(uv)*ts,dy=dFdy(uv)*ts; float rho=min(max(length(dx),length(dy)),4*min(length(dx),length(dy))+.001);
 float cc=cz.x; float lod=max(log2(max(rho,1e-4))-.35, log2(max(cc*rho*.9,1e-4))); lod=max(lod,lgt.w); vec4 t=textureLod(tex,vec3(uv,lay),max(lod,0)); t.r*=1.6; vec2 eg=vec2(exp2(max(lod,0)))/ts*vec2(1.3,1.6); if(lod>2.){t*=smoothstep(0,eg.x,uv.x)*smoothstep(0,eg.x,1-uv.x)*smoothstep(0,eg.y,uv.y)*smoothstep(0,eg.y*.5,1-uv.y);} if(t.a<.004)discard;
 vec3 u=t.rgb/t.a; float tt=1-uv.y; vec3 alb=texture(ramp,vec2(clamp(u.g*.72+.26,0,1),.5)).rgb*u.r*1.62*tint; alb=mix(alb,vec3(dot(alb,vec3(.3,.5,.2)))*vec3(1.10,1.00,1.03),desat); alb*=mix(vec3(.74,.70,.80),vec3(1.38,1.36,1.36),smoothstep(.35,.95,u.g+.12*(tt-.5)));
 vec3 sat=alb*alb/ max(dot(alb,vec3(.33)),.05); float ao=mix(mm.x,1.,smoothstep(0.,.75,tt));
 vec3 c=alb*LA*ao + sat*LB*(1-u.b*.55)*trans*.72*mix(ao,1,.35) + (alb*.5+.5*sat)*LF*(1-t.a*.75)*trans*.75; c+=alb*mm.z+(alb*.75+sat*.45)*lgt.rgb*mix(ao,1.,.35);
 c=mix(c,fgv.rgb,fgv.a); o=vec4(c,1)*t.a*mm.y*cz.y; }'''
MV=COMMON+'''
in vec3 p; in vec3 n; in vec2 uv; in vec3 col; uniform mat4 M; out vec3 P,N; out vec2 U; out vec3 K;
void main(){vec4 w=M*vec4(p,1);P=w.xyz;N=mat3(M)*n;U=uv;K=col;gl_Position=VP*w;}'''
MF=COMMON+'''
uniform int mat; uniform float alpha; uniform vec4 ptp; uniform vec3 ptc; uniform vec4 mp; in vec3 P,N; in vec2 U; in vec3 K; out vec4 o; uniform sampler2D photo;
void main(){ vec3 n=normalize(N),v=normalize(eye-P); float fr0=dot(n,v); if(fr0<0)n=-n; float nv=abs(fr0); float nl=dot(n,L); vec3 h=normalize(L+v); float nh=max(dot(n,h),0); vec3 c; float a=1;
 vec3 am=mix(ambLow,amb,n.y*.5+.5); float z=-(V*vec4(P,1)).z;
 if(mat==0){ // satin
   float w=clamp(nl*.6+.4,0,1); float weave=.97+.05*vn(U*vec2(9,220)); float folds=1+.10*(fbm(vec2(U.x*2.,U.y*5.))-.5);
   c=K*weave*folds*(am+Lc*w*.8)+Lc*K*.35*pow(nh,14.)+Lc*.25*K*clamp(-nl,0,1); c+=sky(reflect(-v,n))*.10*pow(1-nv,3.); float e=smoothstep(.90,.93,abs(U.y))*(1-smoothstep(.95,.98,abs(U.y))); c*=1-.16*e*mp.x; c*=mix(1.,.62,mp.y*exp(-abs(U.x)*6.));
 } else if(mat==1){ // facet (star)
   float w=clamp(nl*.55+.45,0,1); c=K*(am+Lc*w*.9)+Lc*.22*pow(nh,40.)+sky(reflect(-v,n))*(.05+.22*pow(1-nv,4.)); c*=.96+.06*fbm(P.xy*30.);
 } else if(mat==2){ // sheer ribbon
   float fold=fbm(vec2(U.x*.9,U.y*1.2+3.)); float str=.5+.5*sin(U.y*160.)*smoothstep(1.2,.3,fwidth(U.y)*160.); a=mix(.30,.52,fold); a=1-pow(1-a,1./max(nv,.16)); float ed=abs(U.y);
   float hem=smoothstep(.945,.965,ed); a=mix(a,.92,hem); vec3 base=K*(.90+.25*fold)*(.97+.05*str); float w=.45+.55*abs(nl); c=base*(am+Lc*w*.75)+K*K*Lc*.55*clamp(-dot(v,L)*.5+.5,0,1)*(1-hem*.5);
   c+=Lc*.30*pow(max(dot(normalize(n+.25*vec3(fold-.5)),h),0),22.);
   float px=max(fwidth(U.x),fwidth(U.y))*1.2; float g=0; for(int k=0;k<2;k++){ float sc=(k==0?90.:46.)*(1.+mp.z); vec2 gp=vec2(U.x,U.y*.5)*sc; vec2 id=floor(gp),f=fract(gp)-.5; float r=h21(id+k*17.); float band=k==0?smoothstep(.86,.95,U.y*mp.x):.055; 
     float on=step(1-band*(k==0?.75:1.),r); float tw=pow(.5+.5*sin(T*(2.+5.*h21(id+3.))+r*90.+dot(v.xy,vec2(60,40))*h21(id+9.)),6.); float sz=.22+.2*h21(id+5.); float aa=clamp(px*sc,.02,2.); g+=on*(.25+2.6*tw)*smoothstep(sz+aa*.5,sz-aa*.5-.05,length(f+.3*(vec2(h21(id+1.),h21(id+2.))-.5)))/(1.+aa*.8);} 
   g*=mp.y; vec3 silver=mix(vec3(.80,.78,.80),vec3(1.,.90,.86),.4); c=mix(c,silver*(am+Lc*.6),smoothstep(.87,.93,U.y*mp.x)*.65); a=mix(a,.9,smoothstep(.87,.93,U.y*mp.x)*.7); c+=silver*g*Lc*1.1; a=clamp(a+g*.8,0,1);
 } else if(mat==3){ // paper box
   float w=clamp(nl*.6+.4,0,1); if(fr0<0){w=.8;am=amb;nh=0;} c=K*(am+Lc*w*.85)*(.98+.04*fbm(U*40.))+Lc*.06*pow(nh,20.); c*=mix(1.,.72,mp.y*(1-smoothstep(0.,.35,U.y)));
 } else if(mat==4){ // yarn: K tone, U.x along, U.y across
   float w=clamp(nl*.5+.5,0,1); float ed=pow(1-nv,2.); float fib=vn(vec2(U.x*14.,U.y*26.))*.5+vn(vec2(U.x*40.,U.y*70.))*.5; c=K*(am*.9+Lc*w*.85)*(.72+.56*fib)+K*Lc*ed*.55; 
 } else { c=K*mp.x; } 
 vec3 pd=ptp.xyz-P; float pl=dot(pd,pd); if(mat!=5) c+=K*ptc/(1.+ptp.w*pl)*(.35+.65*max(dot(n,normalize(pd)),0.));
 c=dofog(c,P); a*=alpha; o=vec4(c*a,a);} '''
PV=COMMON+''' in vec2 q; uniform vec3 pc; uniform float pr; uniform vec3 upv; out vec2 u; out float cz; 
void main(){ vec4 c=V*vec4(pc,1); vec3 up=mat3(V)*upv; vec2 y=normalize(up.xy+1e-5); vec2 x=vec2(y.y,-y.x); u=vec2(q.x*1.35,mix(-1.35,1.95,q.y)); c.xy+=(x*u.x+y*u.y)*pr; cz=-c.z; vec3 wp=(inverse(V)*c).xyz; gl_Position=VP*vec4(wp,1);} '''
PF=COMMON+''' in vec2 u; in float cz; out vec4 o; uniform vec3 pc; uniform float pr; uniform vec3 upv; uniform sampler2D mcap; uniform sampler2D photo; uniform vec4 eyep; uniform vec3 gaze; uniform vec3 ptint; uniform float capA; uniform float inner; uniform float palpha; uniform vec4 lit;
float star5(vec2 p,float r){float a=atan(p.x,p.y);float s=6.2831853/5.;a=mod(a+s*.5,s)-s*.5;p=length(p)*vec2(cos(a),abs(sin(a)));vec2 A=vec2(r,0),B=.45*r*vec2(cos(s*.5),sin(s*.5));vec2 e=B-A,w=p-A;vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0,1);return length(b)*(w.x*e.y-w.y*e.x<0?-1.:1.);}
void main(){ float zz=cz; float cc=coc(zz)*pxs; float s=(cc*.5+.9)*zz/(pr*res.y*VP_f()); }'''
PF=PF.replace('''void main(){ float zz=cz; float cc=coc(zz)*pxs; float s=(cc*.5+.9)*zz/(pr*res.y*VP_f()); }''','''
void main(){ float pu=length(vec2(dFdx(u.x),dFdy(u.x))); float s=(coc(cz)*pxs*.6+.8)*pu; float r=length(u); float a=smoothstep(1+s,1-s,r);
 vec2 k=u/max(1.,r+.0001); float zc=sqrt(max(0,1-dot(k,k))); vec3 up=mat3(V)*upv; vec2 y=normalize(up.xy+1e-5),x=vec2(y.y,-y.x); vec3 nv=vec3(k.x*x+k.y*y,zc); vec3 n=transpose(mat3(V))*nv; vec3 P=pc+n*pr; vec3 v=normalize(eye-P);
 vec3 m=texture(mcap,k*vec2(.47,-.47)+.5).rgb; vec3 rf=reflect(-v,n); vec3 env=sky(rf); vec2 pt=vec2(.5+rf.x*.35,.5-rf.y*.32); vec3 ph=textureLod(photo,pt,1.5).rgb; float fr=pow(1-zc,2.5);
 vec3 c=m*ptint*(mix(ambLow,amb,n.y*.5+.5)*.75+Lc*(.35+.5*clamp(dot(n,L)*.5+.5,0,1)))*1.15; c=mix(c,(ph*.45+env*.75),.18+.45*fr); c+=Lc*.9*pow(max(dot(n,normalize(L+v)),0),90.); c+=vec3(.9,.55,.6)*Lc*.10*fr; 
 if(inner>0){ float q=length(k); vec3 dd=normalize(P-eye); vec3 ic=mix(vec3(.33,.125,.155),vec3(.085,.032,.050),smoothstep(-.1,1.,q)); ic+=haloC*(.9*exp(-pow((q-.60)/.030,2.))+.25*exp(-abs(q-.60)/.07)); ic+=vec3(.25,.12,.14)*pow(fbm(k*2.6+vec2(T*.15,-T*.25)),2.); vec2 sg=k*9.+vec2(0,-T*.9); vec2 si=floor(sg); float sp=h21(si); vec2 sf=fract(sg)-.5-.3*vec2(sin(sp*40.),cos(sp*70.)); ic+=vec3(1.3,1.,1.)*step(.55,sp)*smoothstep(.07,.0,length(sf))*(.5+.5*sin(T*2.+sp*50.)); c=mix(c,ic+env*fr*.6,inner*(1-fr*.6)); }
 if(eyep.x>0.001){ vec3 g=normalize(gaze); vec3 rr=normalize(cross(vec3(0,1,0),g)); vec3 uu=cross(g,rr); vec3 e=vec3(dot(n,rr),dot(n,uu),dot(n,g)); 
   float op=eyep.x; float lx=e.x/.86; float lid=op*.62*sqrt(max(0.,1-lx*lx)); float inn=(e.z>0)?smoothstep(-.02,.02,lid-abs(e.y))*step(abs(lx),1.):0.; 
   vec2 ip=e.xy; float ir=length(ip); float ang=atan(ip.y,ip.x); float fib=fbm(vec2(ang*9.,ir*5.))*.6+.4*fbm(vec2(ang*34.,ir*3.));
   vec3 scl=vec3(1.0,.92,.90); vec3 iris=mix(vec3(.17,.020,.045),vec3(.95,.34,.38),smoothstep(.22,1.05,fib*1.15+ir*.45)); iris*=mix(1.,.28,smoothstep(.44,.545,ir)); iris+=vec3(1.,.55,.42)*.6*exp(-pow((ir-.27)/.05,2.))*fib;
   float pd=star5(ip,eyep.y); vec3 ec=mix(iris,vec3(.016,.004,.010),smoothstep(.012,-.012,pd)); ec=mix(ec,scl,smoothstep(.55,.585,ir)); 
   ec*=(amb+Lc*.75)*mix(.35,1.,smoothstep(0.,.16,lid-abs(e.y))); vec3 hv=normalize(L+v); ec+=Lc*3.0*smoothstep(.9965,.9985,dot(n,normalize(hv+uu*.10)))+env*.10+haloC*1.1*smoothstep(.05,.0,abs(length(ip-vec2(-.17,.20))-.10)); 
   float rim=smoothstep(.07,.0,abs(lid-abs(e.y)))*step(abs(lx),1.)*step(0.,e.z)*smoothstep(0.,.05,op); c=mix(c,ec,inn); c=mix(c,vec3(.50,.20,.22)*(amb+Lc*.4),rim*.65); }
 if(lit.w>0.){ float q=length(k); vec3 g=lit.rgb*(1.25*exp(-q*q*1.6)+.42)*(.86+.28*fbm(k*3.+pc.xy*7.)); c=mix(c,c*.35+g,lit.w); }
 vec4 O=vec4(dofog(c,P),1)*a; 
 if(capA>0){ vec2 q=u-vec2(0,1.); float w=.26; float bx=max(abs(q.x)-w,abs(q.y-.10)-.17-.012*cos(q.x*60.)*step(q.y,-.0)); float cs=smoothstep(s,-s,bx); float sh=.35+.65*pow(abs(cos(q.x/w*1.9+.4)),1.5); sh*=.8+.3*step(.5,fract(q.x*22.)); vec3 cc=vec3(.62,.57,.57)*sh*(amb+Lc*.7)*(.7+.3*step(-.0,q.y-.06));
   float rg=abs(length((q-vec2(0,.36))*vec2(1.15,1.))-.10)-.022; float rs=smoothstep(s,-s,rg); vec4 cap=vec4(dofog(cc,pc),1)*cs; vec4 ring=vec4(dofog(vec3(.6,.55,.55)*(amb+Lc*.6),pc),1)*rs; O=O+ring*(1-O.a); O=cap*(1-a*step(q.y,-.03))+O*(1-cs*(1-a*step(q.y,-.03))); 
   float th=smoothstep(s+.012,0.,abs(u.x))*step(1.44,u.y)*.35; O+=vec4(vec3(.7,.6,.6)*amb,1)*th*(1-O.a); }
 o=O*palpha*smoothstep(.03,.2,cz); }''')
SV=COMMON+''' in vec2 q; layout(std430,binding=1) buffer B{float d[];}; uniform int base; out vec2 uv; flat out vec4 c; flat out float lay; out vec3 P;
void main(){int i=(gl_InstanceID+base)*16; vec3 p=vec3(d[i],d[i+1],d[i+2]); vec3 a=vec3(d[i+3],d[i+4],d[i+5]),b=vec3(d[i+6],d[i+7],d[i+8]); float s=d[i+9]; c=vec4(d[i+10],d[i+11],d[i+12],d[i+13]); lay=d[i+14]; float z=-(V*vec4(p,1)).z;
 if(dot(a,a)<.01){ a=vec3(V[0][0],V[1][0],V[2][0]); b=vec3(V[0][1],V[1][1],V[2][1]); float r0=s; s=s+coc(z)*pxs*.5*z/(res.y*.5)*d[i+15]; float mn=1.1*z/(res.y*.5)*d[i+15]; float s2=max(s,mn); c.a*=pow(r0/s2,1.35); s=s2; }
 P=p+(a*q.x+b*(q.y*2-1))*s; uv=vec2(q.x*.5+.5,1-q.y); gl_Position=VP*vec4(P,1);} '''
SF=COMMON+''' uniform sampler2DArray flake; in vec2 uv; flat in vec4 c; flat in float lay; in vec3 P; out vec4 o; uniform sampler2D ramp;
void main(){ float z=-(V*vec4(P,1)).z; float nr=smoothstep(.1,.6,z); if(lay<-2.5){ vec2 q=uv*2-1; float r=length(q); vec2 aq=abs(q); float f=exp(-r*7.)*1.2+.55*exp(-aq.x*46.)*exp(-aq.y*4.2)+.55*exp(-aq.y*46.)*exp(-aq.x*4.2)+.16*exp(-abs(q.x-q.y)*30.)*exp(-r*7.)+.16*exp(-abs(q.x+q.y)*30.)*exp(-r*7.); f*=smoothstep(1.,.5,r); o=vec4(c.rgb*f*c.a*nr,0); return; }
 if(lay<0){ float r=length(uv*2-1); float d=lay<-1.5?smoothstep(1.,.86,r)*(.75+.35*smoothstep(.5,1.,r)):exp(-r*r*5.)*smoothstep(1.,.7,r); vec3 k=dofog(c.rgb,P); o=vec4(k*d*c.a,lay<-1.5?d*c.a*.35:d*c.a*.15)*nr; return; }
 vec2 dx=dFdx(uv)*512,dy=dFdy(uv)*512; float rho=max(length(dx),length(dy)); vec4 t=textureLod(flake,vec3(uv,lay),max(0,max(log2(rho)-.3,log2(max(coc(z)*pxs*rho*.9,1e-4))))); t.r*=1.6; if(t.a<.004)discard; vec3 u=t.rgb/t.a; vec3 k=mix(texture(ramp,vec2(u.g,.5)).rgb*u.r*1.5,vec3(1),.35)*c.rgb*(amb+Lc*.7); o=vec4(dofog(k,P),1)*t.a*c.a*nr; }'''
QV='''#version 430
in vec2 q; out vec2 uv; void main(){uv=vec2(q.x*.5+.5,q.y);gl_Position=vec4(q.x,q.y*2-1,0,1);}'''
BG=COMMON+''' in vec2 uv; out vec4 o; uniform mat4 iVP; uniform float cloud; void main(){vec4 a=iVP*vec4(uv*2-1,1,1);vec3 d=normalize(a.xyz/a.w-eye);vec3 c=sky(d); float f=fbm(vec2(atan(d.x,-d.z)*2.2,d.y*5.)+vec2(T*.01,0)); c*=1+cloud*(f-.47); o=vec4(c,1);}'''
DOWN='''#version 430
in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float th; void main(){vec3 c=vec3(0);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture(t,uv+vec2(i,j)*px).rgb*(i==0?2.:1.)*(j==0?2.:1.);c/=16.; if(th>0){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th+.7,l);} o=vec4(c,1);}'''
BLUR='''#version 430
in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 dir; void main(){vec3 c=vec3(0);float w=0;for(int i=-6;i<7;i++){float g=exp(-i*i/12.);c+=texture(t,uv+dir*i).rgb*g;w+=g;}o=vec4(c/w,1);}'''
FIN='''#version 430
in vec2 uv; out vec4 o; uniform sampler2D t,b1,b2,b3; uniform sampler2D txt; uniform float bloom,expo,vig,seed,sat,fade,rays; uniform vec3 lift,gain,fadeC; uniform vec2 rayC; uniform float con; uniform vec2 res;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 tm(vec3 x){vec3 y=x; vec3 k=vec3(.62); return mix(y,k+(1-k)*(1-exp(-(y-k)/(1-k))),step(k,y));}
void main(){ vec2 d=uv-.5; vec2 ca=d*dot(d,d)*.004; vec3 c=vec3(texture(t,uv+ca).r,texture(t,uv).g,texture(t,uv-ca).b);
 vec3 bl=texture(b1,uv).rgb*.40+texture(b2,uv).rgb*.35+texture(b3,uv).rgb*.35; if(rays>0){vec3 r=vec3(0);vec2 s=(rayC-uv)/22.;vec2 p=uv+s*h(gl_FragCoord.xy+seed);float w=1;for(int i=0;i<20;i++){r+=texture(b1,p).rgb*w;p+=s;w*=.93;}c+=r/12.*rays;}
 c+=bl*bloom; c*=expo; c=c*gain+lift; float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,sat),0.); c=tm(c); c=pow(c,vec3(1/2.2)); c=mix(c,c*c*(3-2*c),con);
 float v=dot(d*vec2(1.,.82),d*vec2(1.,.82)); c*=1-vig*vec3(.92,1.08,1.0)*smoothstep(.10,.55,v); c=mix(c,fadeC,fade);
 vec4 x=texelFetch(txt,ivec2(uv.x*textureSize(txt,0).x,(1-uv.y)*textureSize(txt,0).y),0); 
 c+=(h(gl_FragCoord.xy+seed*7.13)+h(gl_FragCoord.xy*1.3+seed*3.1)-1)*.016; c=c*(1-x.a)+x.rgb; o=vec4(c,1);}'''
AA='''#version 430
in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 px; float Y(vec2 p){return sqrt(dot(textureLod(t,p,0).rgb,vec3(.299,.587,.114)));}
void main(){ // edge smoothing: find the edge, walk along it to both ends, shift the sample by how far along we are
 vec3 m=textureLod(t,uv,0).rgb; float C=sqrt(dot(m,vec3(.299,.587,.114))),D=Y(uv+vec2(0,-1)*px),U=Y(uv+vec2(0,1)*px),Lf=Y(uv+vec2(-1,0)*px),Rt=Y(uv+vec2(1,0)*px);
 float mx=max(C,max(max(D,U),max(Lf,Rt))),mn=min(C,min(min(D,U),min(Lf,Rt))),R=mx-mn; if(R<max(.030,mx*.055)){o=vec4(m,1);return;}
 float dl=Y(uv+vec2(-1,-1)*px),ur=Y(uv+px),ul=Y(uv+vec2(-1,1)*px),dr=Y(uv+vec2(1,-1)*px); float du=D+U,lr=Lf+Rt,lc=dl+ul,dc=dl+dr,rc=dr+ur,uc=ur+ul;
 float eh=abs(-2*Lf+lc)+abs(-2*C+du)*2+abs(-2*Rt+rc),ev=abs(-2*U+uc)+abs(-2*C+lr)*2+abs(-2*D+dc); bool H=eh>=ev; float l1=H?D:Lf,l2=H?U:Rt,g1=l1-C,g2=l2-C; bool s1=abs(g1)>=abs(g2); float gs=.25*max(abs(g1),abs(g2)); float st=H?px.y:px.x; float la; if(s1){st=-st;la=.5*(l1+C);}else la=.5*(l2+C);
 vec2 c=uv; if(H)c.y+=st*.5;else c.x+=st*.5; vec2 of=H?vec2(px.x,0):vec2(0,px.y); vec2 a=c-of,b=c+of; float ea=Y(a)-la,eb=Y(b)-la; bool ra=abs(ea)>=gs,rb=abs(eb)>=gs;
 for(int i=0;i<14;i++){ if(ra&&rb)break; float q=i<5?1.:i<9?1.5:i<12?3.:8.; if(!ra){a-=of*q;ea=Y(a)-la;ra=abs(ea)>=gs;} if(!rb){b+=of*q;eb=Y(b)-la;rb=abs(eb)>=gs;} }
 float d1=H?uv.x-a.x:uv.y-a.y,d2=H?b.x-uv.x:b.y-uv.y; bool f=d1<d2; float off=-min(d1,d2)/(d1+d2)+.5; bool cs=C<la; bool ok=((f?ea:eb)<0)!=cs; float fo=ok?off:0.;
 float av=(1./12.)*(2*(du+lr)+lc+rc); float sb=clamp(abs(av-C)/R,0,1); sb=(-2*sb+3)*sb*sb; fo=max(fo,sb*sb*.55); vec2 r=uv; if(H)r.y+=fo*st;else r.x+=fo*st; o=vec4(textureLod(t,r,0).rgb,1); }'''
class R:
    def __init__(s,W=1080,H=1920,msaa=4):
        s.W,s.H=W,H; g=s.g=moderngl.create_context(standalone=True,backend='egl',require=430)
        s.pg={k:g.program(vertex_shader=v,fragment_shader=f) for k,(v,f) in dict(f=(FV,FF),m=(MV,MF),p=(PV,PF),s=(SV,SF),bg=(QV,BG),dn=(QV,DOWN),bl=(QV,BLUR),fin=(QV,FIN),aa=(QV,AA)).items()}
        s.msaa=msaa; s.cm=g.renderbuffer((W,H),4,samples=msaa,dtype='f2'); s.dm=g.depth_renderbuffer((W,H),samples=msaa); s.fm=g.framebuffer([s.cm],s.dm)
        s.ct=g.texture((W,H),4,dtype='f2'); s.ct.repeat_x=s.ct.repeat_y=False; s.fr=g.framebuffer([s.ct])
        s.b=[]
        for d in(4,8,32):
            z=[]
            for _ in(0,1):
                t=g.texture((max(W//d,2),max(H//d,2)),4,dtype='f2');t.repeat_x=t.repeat_y=False;z.append((t,g.framebuffer([t])))
            s.b.append(z)
        s.ot=g.texture((W,H),4,dtype='f1'); s.of=g.framebuffer([s.ot]); s.o2=g.texture((W,H),4,dtype='f1'); s.oa=g.framebuffer([s.o2]); s.ot.repeat_x=s.ot.repeat_y=False; s.txt=g.texture((W,H),4); s.txt.filter=(moderngl.NEAREST,moderngl.NEAREST); s.txt.write(np.zeros((H,W,4),np.uint8))
        s.qb=g.buffer(np.array([[-1,0],[1,0],[-1,1],[1,1]],np.float32)); s.qv={k:g.vertex_array(s.pg[k],[(s.qb,'2f','q')]) for k in('bg','dn','bl','fin','aa','p','s')}
        n=9; st=np.array([[x,i/n] for i in range(n+1) for x in(-1,0,1)],np.float32); ix=[]
        for i in range(n):
            for j in(0,1): a=i*3+j; ix+=[a,a+1,a+3,a+1,a+4,a+3]
        s.fvb=g.buffer(st); s.fib=g.buffer(np.array(ix,np.int32)); s.fv=g.vertex_array(s.pg['f'],[(s.fvb,'2f','q')],s.fib)
        s.sb=g.buffer(reserve=96*70000); s.ssb=g.buffer(reserve=64*30000)
        s.tex=s.arr(np.load(D+'assets/feathers.npy').astype(np.float32)); s.hero=s.arr(np.load(D+'assets/hero.npy').astype(np.float32))
        if os.path.exists(D+'assets/flakes.npy'): s.flk=s.arr(np.load(D+'assets/flakes.npy').astype(np.float32))
        r=np.load(D+'assets/ramp.npy'); s.ramp=g.texture((256,1),3,r.astype(np.float32).tobytes(),dtype='f4')  # placeholder 2D
        s.ramp1=s.ramp; ph=np.load(D+'assets/photo_lin_small.npy'); s.photo=g.texture(ph.shape[1::-1],3,ph.astype(np.float32).tobytes(),dtype='f4'); s.photo.build_mipmaps()
        pl=np.load(D+'assets/pearl.npy'); s.mcap=g.texture(pl.shape[1::-1],3,pl.astype(np.float32).tobytes(),dtype='f4'); s.meshes={}; s.tints=np.load(D+'assets/tints.npy')
        s.defaults()
    def arr(s,a):
        n,h,w,_=a.shape; L=int(np.log2(w))-2; t=s.g.texture_array((w,h,n),4,dtype='f1'); a=a.copy(); a[...,0]/=1.6; t.build_mipmaps(0,L); 
        cur=a
        for l in range(L+1):
            t_w,t_h=w>>l,h>>l
            if l: cur=np.stack([cv2.resize(cv2.GaussianBlur(x,(0,0),.85),(t_w,t_h),interpolation=cv2.INTER_AREA) for x in cur]); 
            x=cur.copy()
            if l>=3: x[:,:, :1]=0; x[:,:,-1:]=0; x[:,:1]=0
            s.wlevel(t,(np.clip(x,0,1)*255+.5).astype(np.uint8),l)
        t.filter=(moderngl.LINEAR_MIPMAP_LINEAR,moderngl.LINEAR); t.repeat_x=t.repeat_y=False; return t
    def wlevel(s,t,x,l):
        import ctypes
        if not hasattr(R,'gl'): R.gl=ctypes.CDLL('libGL.so.1')
        t.use(0); b=x.tobytes(); R.gl.glPixelStorei(0x0CF5,1); f=R.gl.glTexSubImage3D; f.argtypes=[ctypes.c_uint]+[ctypes.c_int]*7+[ctypes.c_uint,ctypes.c_uint,ctypes.c_char_p]; f(0x8C1A,l,0,0,0,x.shape[2],x.shape[1],x.shape[0],0x1908,0x1401,b)
    def defaults(s):
        s.u=dict(L=nrm([.3,.5,-.8]),Lc=(1.,.9,.88),amb=(.5,.46,.5),ambLow=(.36,.26,.29),T=0.,skyA=C['sky_top'],skyB=C['sky_low'],skyC=C['floor'],skyD=C['halo'],skyH=0.,haloDir=nrm([0,.2,-1]),haloP=(.35,.03,.3,.3),haloC=C['halo'],ptp=(0,0,0,1),ptc=(0,0,0),fog=(.02,0.),fogMax=1.,dof=(5.,0.))
        s.post=dict(bloom=.5,expo=1.,vig=.3,sat=1.1,fade=0.,fadeC=(1,1,1),lift=(0,0,0),gain=(1,1,1),rays=0.,rayC=(.5,.5),con=.25); s.cloud=.06; s.trans=.8; s.desat=.42; s.nearz=.5; s.herotex=False
    def cam(s,eye,at,fov=40,roll=0.,up=(0,1,0)):
        s.eye=np.asarray(eye,np.float32); s.Vm=lookat(eye,at,up,roll); s.Pm=persp(fov,s.W/s.H); s.VPm=s.Pm@s.Vm
    def proj(s,p):
        q=s.VPm@np.append(p,1.); return np.array([(q[0]/q[3]*.5+.5),(.5-.5*q[1]/q[3])]),q[3]
    def setu(s,pn,**k):
        p=s.pg[pn]; b=dict(VP=s.VPm.T.astype('f4').tobytes(),V=s.Vm.T.astype('f4').tobytes(),eye=tuple(s.eye),res=(s.W,s.H),pxs=s.W/1080.); b.update(s.u); b.update(k)
        for n,v in b.items():
            if n in p:
                if isinstance(v,bytes): p[n].write(v)
                elif isinstance(v,(int,float,np.floating)): p[n].value=v
                else: p[n].value=tuple(float(x) for x in v)
    def begin(s):
        g=s.g; s.fm.use(); s.fm.depth_mask=True; s.fm.clear(0,0,0,1); g.disable(moderngl.DEPTH_TEST|moderngl.BLEND); s.setu('bg',iVP=np.linalg.inv(s.VPm).T.astype('f4').tobytes(),cloud=s.cloud); s.qv['bg'].render(moderngl.TRIANGLE_STRIP); s.objs=[]; s.ops=[]; s.F=[]
    # meshes: dict(p,n,uv,col,idx)
    def mesh(s,m,mat=0,M=None,mp=(1,0,0,0),alpha=1.,sort=None): 
        (s.ops if sort is None else s.objs).append((sort,('m',m,mat,np.eye(4) if M is None else M,mp,alpha)))
    def pearl(s,p,r,up=(0,1,0),eyeo=0.,pupil=.2,gaze=(0,0,1),tint=(1,1,1),cap=1.,inner=0.,alpha=1.,lit=(1,.8,.5,0)):
        s.objs.append((s.depth(np.asarray(p,np.float32)[None])[0]-r*.6,('p',p,r,up,(eyeo,pupil,0,0),gaze,tint,cap,inner,alpha,lit)))
    def depth(s,P): return -(P@s.Vm[2,:3].astype(np.float32)+np.float32(s.Vm[2,3]))
    def feathers(s,pos,dir,nor,ln,wd,curl=0.,side=0.,layer=0,tint=None,ao=.55,alpha=1.,glow=0.,light=None,blur=0.):
        n=len(pos); a=np.zeros((n,24),np.float32); a[:,0:3]=pos; a[:,3:6]=dir; b=nor-(nor*dir).sum(1,keepdims=True)*dir; a[:,6:9]=nrm(b)
        for i,v in((9,ln),(10,wd),(11,curl),(12,side),(13,layer),(17,ao),(18,alpha),(19,glow)): a[:,i]=v
        a[:,14:17]=1 if tint is None else tint; a[:,23]=blur
        if light is not None: a[:,20:23]=light
        s.F.append(a)
    def sprites(s,p,size,col,alpha=1.,layer=-1,a=None,b=None,dofk=1.,sort=None):
        n=len(p); x=np.zeros((n,16),np.float32); x[:,:3]=p; x[:,9]=size; x[:,10:13]=col; x[:,13]=alpha; x[:,14]=layer; x[:,15]=dofk
        if a is not None: x[:,3:6]=a; x[:,6:9]=b
        s.objs.append((sort if sort is not None else -1e9,('s',x)))
    def dop(s,o):
        g=s.g
        if o[0]=='m':
            _,m,mat,M,mp,al=o; key=id(m); c=s.meshes.get(key)
            if c is not None:
                s.setu('m',M=np.asarray(M).T.astype('f4').tobytes(),mat=mat,mp=mp,alpha=al); c[0].render(); return
            v=np.concatenate([m['p'],m['n'],m['uv'],m['col']],1).astype('f4'); vb=g.buffer(v.tobytes()); ib=g.buffer(m['idx'].astype('i4').tobytes()); va=g.vertex_array(s.pg['m'],[(vb,'3f 3f 2f 3f','p','n','uv','col')],ib)
            s.setu('m',M=np.asarray(M).T.astype('f4').tobytes(),mat=mat,mp=mp,alpha=al); va.render()
            if m.get('static'): s.meshes[key]=(va,vb,ib,m)
            else: va.release();vb.release();ib.release()
        elif o[0]=='p':
            _,p,r,up,ep,gz,ti,cap,inn,al,lt=o; s.mcap.use(3); s.photo.use(4); s.pg['p']['mcap'].value=3; s.pg['p']['photo'].value=4
            s.setu('p',pc=p,pr=float(r),upv=nrm(up),eyep=ep,gaze=nrm(gz),ptint=ti,capA=float(cap),inner=float(inn),palpha=float(al),lit=lt); s.qv['p'].render(moderngl.TRIANGLE_STRIP)
        elif o[0]=='h':
            a=o[1]; s.ssb.orphan(); s.ssb.write(a.tobytes()); s.ssb.bind_to_storage_buffer(0); p=s.pg['f']; s.hero.use(1); p['tex'].value=1; s.ramp1.use(2); p['ramp'].value=2; s.setu('f',base=0,ts=(s.hero.size[0],s.hero.size[1]),trans=s.trans,desat=s.desat,nearz=s.nearz); s.fv.render(instances=1)
        elif o[0]=='s':
            x=o[1]; s.ssb.orphan(); s.ssb.write(x.tobytes()); s.ssb.bind_to_storage_buffer(1)
            if hasattr(s,'flk'): s.flk.use(5); s.pg['s']['flake'].value=5
            s.ramp1.use(2); s.pg['s']['ramp'].value=2; s.setu('s',base=0); s.qv['s'].render(moderngl.TRIANGLE_STRIP,instances=len(x))
    def flush(s):
        g=s.g; g.enable(moderngl.DEPTH_TEST); g.disable(moderngl.BLEND); s.fm.depth_mask=True
        for _,o in s.ops: s.dop(o)
        g.enable(moderngl.BLEND); g.blend_func=(moderngl.ONE,moderngl.ONE_MINUS_SRC_ALPHA); s.fm.depth_mask=False
        objs=sorted(s.objs,key=lambda q:-q[0]); n=0; dz=np.zeros(0)
        if s.F:
            a=np.concatenate(s.F); mid=a[:,:3]+a[:,3:6]*a[:,9:10]*.5+a[:,6:9]*(a[:,9]*np.sin(a[:,11]*.5)*.5)[:,None]; z=s.depth(mid)
            # cull
            q=mid@s.VPm[:3,:3].T.astype(np.float32)+s.VPm[:3,3].astype(np.float32); m=a[:,9]*2.2+.01; f=s.Pm[1,1]
            keep=(z>-a[:,9])&(np.abs(q[:,0])<np.maximum(z,0)+m*s.Pm[0,0])&(np.abs(q[:,1])<np.maximum(z,0)+m*f)&(a[:,18]>.003); a=a[keep]; z=z[keep]
            o=np.argsort(-z,kind='stable'); a=a[o]; dz=z[o]; n=len(a); s.sb.orphan(max(96*max(n,1),s.sb.size)); s.sb.write(np.ascontiguousarray(a).tobytes()) if n else None
        s.nF=n; p=s.pg['f']; cur=0
        def draw(a0,a1):
            if a1<=a0: return
            s.sb.bind_to_storage_buffer(0); (s.hero if s.herotex else s.tex).use(1); p['tex'].value=1; s.ramp1.use(2); p['ramp'].value=2; t=s.hero if s.herotex else s.tex
            s.setu('f',base=int(a0),ts=(t.size[0],t.size[1]),trans=s.trans,desat=s.desat,nearz=s.nearz); s.fv.render(instances=int(a1-a0))
        for d,o in objs:
            e=int(np.searchsorted(-dz,-d)) if d>-1e8 else n
            if e>cur: draw(cur,e); cur=e
            s.dop(o)
        draw(cur,n)
    def text(s,img): s.txt.write(img.tobytes())
    def end(s,seed=0.):
        if getattr(s,'hero_one',None):
            p,d,n,l,w,c,al=s.hero_one; F=s.F; s.F=[]; s.feathers(p[None],d,n,l,w,c,0,0,np.array([[1.08,1.05,1.05]]),.8,al,.12); a=s.F[0]; s.F=F; s.objs.append((float(s.depth((p+d[0]*l*.5)[None])[0])-.3,('h',a)))
        g=s.g; s.flush(); g.copy_framebuffer(s.fr,s.fm); g.disable(moderngl.DEPTH_TEST|moderngl.BLEND); src=s.ct
        for i,((t0,f0),(t1,f1)) in enumerate(s.b):
            f0.use(); src.use(0); s.pg['dn']['t'].value=0; s.pg['dn']['px'].value=(1.2/src.size[0]*(4 if i==2 else 1),1.2/src.size[1]*(4 if i==2 else 1)); s.pg['dn']['th'].value=.72 if i==0 else 0.; s.qv['dn'].render(moderngl.TRIANGLE_STRIP)
            for ta,fb,d in((t0,f1,(1.4/t0.size[0],0)),(t1,f0,(0,1.4/t0.size[1]))): fb.use(); ta.use(0); s.pg['bl']['t'].value=0; s.pg['bl']['dir'].value=d; s.qv['bl'].render(moderngl.TRIANGLE_STRIP)
            src=t0
        s.of.use(); s.ct.use(0); [s.b[i][0][0].use(i+1) for i in range(3)]; s.txt.use(5); p=s.pg['fin']
        for k,v in dict(t=0,b1=1,b2=2,b3=3,txt=5).items(): p[k].value=v
        s.setu('fin',seed=float(seed%997),**s.post); s.qv['fin'].render(moderngl.TRIANGLE_STRIP); of=s.of
        if not s.msaa: s.oa.use(); s.ot.use(0); s.pg['aa']['t'].value=0; s.pg['aa']['px'].value=(1/s.W,1/s.H); s.qv['aa'].render(moderngl.TRIANGLE_STRIP); of=s.oa
        return np.frombuffer(of.read(components=3),np.uint8).reshape(s.H,s.W,3)[::-1]
