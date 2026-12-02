// ---- portal: a floating AI chat bubble; streams of light run from it to a doorway (the store)
// P[0] typing dots phase, P[1] stream amount, P[2] door glow, P[3] bubble glow
const float TMAX=90.;
const vec3 BC=vec3(-2.2,2.0,0.);
const vec3 DC=vec3(5.2,1.6,-9.);

float bubble(vec3 p){
  vec3 q=p-BC;
  q.xz*=rot(0.35);
  float b=sdRBox(q, vec3(1.25,0.75,0.16), 0.32);
  float tail=sdRCone(q, vec3(-0.55,-0.6,0.), vec3(-0.95,-1.15,0.), 0.32, 0.05);
  return smin(b,tail,0.12);
}
float dots(vec3 p){
  vec3 q=p-BC; q.xz*=rot(0.35);
  float d=1e5;
  for(int i=0;i<3;i++){
    float x=-0.55+0.55*float(i);
    float hop=0.06*max(0.,sin(P[0]*6.2831-float(i)*0.9));
    d=min(d, length(q-vec3(x,hop,0.42))-0.12);
  }
  return d;
}
float door(vec3 p){
  vec3 q=p-DC;
  float fr=sdRBox(q, vec3(1.25,1.9,0.12), 0.06);
  fr=max(fr, -sdBox(q, vec3(1.05,1.72,0.5)));
  return fr;
}

vec2 map(vec3 p){
  vec2 res=vec2(p.y,1.);
  float b=bubble(p); if(b<res.x) res=vec2(b,2.);
  float dd=dots(p); if(dd<res.x) res=vec2(dd,3.);
  float dr=door(p); if(dr<res.x) res=vec2(dr,4.);
  return res;
}

float shadowMap(vec3 p){ return min(bubble(p),door(p)); }

vec3 sceneEnv(vec3 rd, float rough){
  float w=0.03+rough*0.3;
  vec3 c=vec3(0.003,0.002,0.007)+vec3(0.025,0.015,0.05)*smoothstep(-0.1,0.6,rd.y);
  c+=vec3(1.)*smoothstep(0.86-w,0.9+w,rd.y)*1.2;
  float az=atan(rd.x,-rd.z);
  c+=vec3(0.55,0.42,1.0)*smoothstep(0.1+w,0.05,abs(az+1.6))*smoothstep(-0.2,0.3,rd.y)*1.6;
  return c;
}

vec3 bezier(float s){
  vec3 a=BC+vec3(0.9,-0.2,0.5), b=BC+vec3(4.0,-1.8,1.5), c=DC+vec3(-2.5,-1.0,2.5), d=DC;
  float u=1.-s;
  return u*u*u*a+3.*u*u*s*b+3.*u*s*s*c+s*s*s*d;
}

void sceneMat(vec3 p, vec3 n, float id, out vec3 base, out float metal, out float rough, out vec3 emit, out float refl){
  emit=vec3(0.); refl=1.; metal=0.;
  if(id<1.5){ base=vec3(0.01,0.01,0.014); rough=0.1;
    vec2 g=abs(fract(p.xz*0.5)-0.5);
    base+=vec3(0.02,0.015,0.04)*smoothstep(0.49,0.499,max(g.x,g.y));
    // light pool under the door
    vec2 dq=p.xz-DC.xz-vec2(0.,1.2);
    emit=vec3(0.6,0.45,1.0)*exp(-dot(dq,dq)*0.4)*0.25*P[2];
    return; }
  if(id<2.5){ // dark glass bubble with a lit rim
    base=vec3(0.02,0.015,0.04); metal=0.0; rough=0.06; refl=1.;
    float fres=pow(1.-abs(dot(n,normalize(camPos-p))),3.);
    emit=vec3(0.6,0.45,1.0)*(fres*2.4+0.04)*P[3];
    return; }
  if(id<3.5){ base=vec3(1.); refl=0.; emit=vec3(0.85,0.78,1.0)*3.0*P[3]; return; }  // typing dots
  base=vec3(0.05); metal=0.8; rough=0.25;                                            // door frame
  vec3 q=p-DC;
  emit=vec3(0.65,0.5,1.0)*2.2*P[2]*smoothstep(0.08,0.0,abs(sdBox(q, vec3(1.15,1.81,0.5))));
}

vec3 sceneExtra(vec3 ro, vec3 rd, float tmax){
  // the light inside the doorway and particles streaming along a curve into it
  vec3 c=vec3(0.);
  if(P[1]>0.){
    for(int i=0;i<90;i++){
      float fi=float(i);
      float s=fract(fi*0.6180339+T*0.22);
      vec3 pp=bezier(s)+0.18*vec3(sin(fi*3.1+T),cos(fi*2.3+T*1.3),sin(fi*1.7))*(1.-s);
      vec3 v=pp-ro; float tl=dot(v,rd);
      if(tl<0.||tl>tmax) continue;
      float dd=length(v-rd*tl);
      float fade=smoothstep(0.,0.08,s)*smoothstep(1.,0.85,s);
      c+=mix(vec3(0.6,0.45,1.0),vec3(1.0),fract(fi*0.37)*0.6)*fade*(exp(-dd*dd*3000.)*2.6+exp(-dd*24.)*0.06);
    }
    c*=P[1];
  }
  // doorway fill
  vec3 q0=ro-DC;
  if(abs(rd.z)>1e-3){
    float tp=(DC.z-ro.z)/rd.z;
    if(tp>0.&&tp<tmax+0.5){
      vec3 q=ro+rd*tp-DC;
      float inside=step(abs(q.x),1.05)*step(abs(q.y),1.72);
      c+=vec3(0.7,0.58,1.0)*inside*P[2]*(0.6+0.4*smoothstep(-1.7,1.7,q.y));
    }
  }
  return c;
}
