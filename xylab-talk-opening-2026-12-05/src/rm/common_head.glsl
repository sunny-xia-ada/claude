#version 330
// ---- shared header: uniforms, hashing, SDF helpers, the chrome robot
out vec4 fragColor;
uniform vec2 R;
uniform float T;
uniform vec2 jit;
uniform float seed;
uniform vec3 camPos;
uniform vec3 camTa;
uniform float camF;
uniform float camRoll;

#define MAXL 4
uniform int nL;
uniform vec3 Lpos[MAXL];
uniform vec3 Ldir[MAXL];
uniform vec3 Lcol[MAXL];
uniform vec2 Lcone[MAXL];
uniform float Lvol[MAXL];
uniform float fogD;
uniform vec3 fogC;
uniform float volShadow;
uniform float P[16];          // free per-shot parameters

#define PI 3.14159265

float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float hash13(vec3 p3){ p3=fract(p3*.1031); p3+=dot(p3,p3.zyx+31.32); return fract((p3.x+p3.y)*p3.z); }
vec2 hash22(vec2 p){ vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); p3+=dot(p3,p3.yzx+33.33); return fract((p3.xx+p3.yz)*p3.zy); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*vnoise(p); p=p*2.03+17.1; a*=.5; } return s; }

float sdSphere(vec3 p, float r){ return length(p)-r; }
float sdBox(vec3 p, vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float sdRBox(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float sdRCone(vec3 p, vec3 a, vec3 b, float r1, float r2){
  vec3 ba=b-a; float l2=dot(ba,ba); float rr=r1-r2; float a2=l2-rr*rr; float il2=1./l2;
  vec3 pa=p-a; float y=dot(pa,ba); float z=y-l2; vec3 xv=pa*l2-ba*y; float x2=dot(xv,xv);
  float y2=y*y*l2; float z2=z*z*l2; float k=sign(rr)*rr*rr*x2;
  if(sign(z)*a2*z2>k) return sqrt(x2+z2)*il2-r2;
  if(sign(y)*a2*y2<k) return sqrt(x2+y2)*il2-r1;
  return (sqrt(x2*a2*il2)+y*rr)*il2-r1; }
float sdTorus(vec3 p, vec2 t){ vec2 q=vec2(length(p.xz)-t.x,p.y); return length(q)-t.y; }
float sdCylY(vec3 p, float r, float h){ vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float smin(float a, float b, float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }

// ---- chrome humanoid robots (joints come from Python)
uniform int nRob;
uniform vec3 J[48];
uniform vec4 robB[3];      // bounding sphere
uniform vec3 robFwd[3];    // facing direction
uniform float robS[3];     // scale

float robPart;  // set by sdRobot: 0 chrome, 1 dark joint, 2 head

float sdRobot(vec3 p, int k){
  vec4 b=robB[k];
  float bd=length(p-b.xyz)-b.w;
  if(bd>0.15) return bd;
  int o=k*16; float s=robS[k];
  vec3 pel=J[o], che=J[o+1], nek=J[o+2], hed=J[o+3];
  vec3 up=normalize(che-pel);
  float body=sdRCone(p, pel-up*0.02*s, che+up*0.06*s, 0.125*s, 0.19*s);
  body=smin(body, sdCap(p, J[o+4], J[o+7], 0.085*s), 0.06*s);
  body=smin(body, sdCap(p, J[o+10], J[o+13], 0.10*s), 0.07*s);
  float limbs=sdCap(p, che, nek, 0.055*s);
  limbs=min(limbs, sdRCone(p, J[o+4], J[o+5], 0.078*s, 0.064*s));
  limbs=min(limbs, sdRCone(p, J[o+5], J[o+6], 0.062*s, 0.052*s));
  limbs=min(limbs, sdRCone(p, J[o+7], J[o+8], 0.078*s, 0.064*s));
  limbs=min(limbs, sdRCone(p, J[o+8], J[o+9], 0.062*s, 0.052*s));
  limbs=min(limbs, sdRCone(p, J[o+10], J[o+11], 0.10*s, 0.078*s));
  limbs=min(limbs, sdRCone(p, J[o+11], J[o+12], 0.078*s, 0.058*s));
  limbs=min(limbs, sdRCone(p, J[o+13], J[o+14], 0.10*s, 0.078*s));
  limbs=min(limbs, sdRCone(p, J[o+14], J[o+15], 0.078*s, 0.058*s));
  vec3 fw=robFwd[k];
  limbs=min(limbs, sdCap(p, J[o+12]+vec3(0,-0.035,0)*s-fw*0.03*s, J[o+12]+(vec3(0,-0.045,0)+fw*0.14)*s, 0.05*s));
  limbs=min(limbs, sdCap(p, J[o+15]+vec3(0,-0.035,0)*s-fw*0.03*s, J[o+15]+(vec3(0,-0.045,0)+fw*0.14)*s, 0.05*s));
  float chrome=min(body, limbs);
  float joints=length(p-J[o+5])-0.08*s;
  joints=min(joints, length(p-J[o+8])-0.08*s);
  joints=min(joints, length(p-J[o+11])-0.092*s);
  joints=min(joints, length(p-J[o+14])-0.092*s);
  joints=min(joints, length(p-J[o+6])-0.066*s);
  joints=min(joints, length(p-J[o+9])-0.066*s);
  joints=min(joints, length(p-J[o+4])-0.105*s);
  joints=min(joints, length(p-J[o+7])-0.105*s);
  vec3 hu=normalize(hed-nek);
  float head=sdRCone(p, hed-hu*0.06*s, hed+hu*0.05*s, 0.11*s, 0.118*s);
  float d=chrome; robPart=0.;
  if(joints<d){ d=joints; robPart=1.; }
  if(head<d){ d=head; robPart=2.; }
  return d;
}

float sdRobots(vec3 p, out float part, out float which){
  float d=1e5; part=0.; which=0.;
  for(int k=0;k<3;k++){ if(k>=nRob) break;
    float dk=sdRobot(p,k); if(dk<d){ d=dk; part=robPart; which=float(k); } }
  return d;
}

// robot material: chrome body, graphite joints, chrome head with a violet visor and a chest core
void robotMat(vec3 p, vec3 n, float part, int k, out vec3 base, out float metal, out float rough, out vec3 emit){
  emit=vec3(0.); base=vec3(0.92,0.92,0.97); metal=1.; rough=0.10;
  int o=k*16; float s=robS[k]; vec3 fw=robFwd[k];
  if(part>0.5 && part<1.5){ base=vec3(0.10,0.09,0.12); metal=0.8; rough=0.32; }
  if(part>1.5){
    vec3 hed=J[o+3], hu=normalize(hed-J[o+2]);
    vec3 q=p-hed; float fwd=dot(q,fw); float upc=dot(q,hu);
    float band=smoothstep(0.022*s,0.012*s,abs(upc-0.012*s))*smoothstep(0.03*s,0.07*s,fwd);
    emit=vec3(0.62,0.45,1.0)*band*6.0;
    base=mix(base, vec3(0.02), band); rough=mix(rough,0.05,band);
  }
  // chest core light
  vec3 che=J[o+1], pel=J[o];
  vec3 c0=mix(pel,che,0.78)+fw*0.15*s;
  float cr=length(p-c0);
  emit+=vec3(0.55,0.42,1.0)*smoothstep(0.035*s,0.02*s,cr)*5.0;
}
