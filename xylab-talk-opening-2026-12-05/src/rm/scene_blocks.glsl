// ---- blocks: a field of blocks, one per job; some sink away, more rise up lit
// P[0] change (0..1), P[1] new-block glow
const float TMAX=120.;
const float S=1.1;

float hgt(vec2 c, out float kind){
  float r=hash12(c*0.37+11.);
  float base=0.35+0.55*fbm(c*0.15);
  kind=0.;
  float k=smoothstep(0.,1.,clamp(P[0]*1.25-hash12(c+5.)*0.25,0.,1.));
  if(r<0.22){ kind=-1.; return base*(1.-k)+0.02; }            // these jobs fade out
  if(r>0.58){ kind=1.; return base+k*(0.6+1.6*hash12(c+9.)); }  // these grow
  return base;
}

vec2 map(vec3 p){
  vec2 res=vec2(p.y,1.);
  vec2 c=floor(p.xz/S);
  float d=1e5; float kd=0.;
  for(int i=0;i<=1;i++) for(int j=0;j<=1;j++){
    vec2 cc=c+vec2(i,j)-0.5+0.5*sign(fract(p.xz/S)-0.5)*vec2(0.);
    cc=floor(p.xz/S)+vec2(i,j)-vec2(step(fract(p.x/S),0.5),step(fract(p.z/S),0.5));
    float kind; float h=hgt(cc,kind);
    vec3 q=p-vec3((cc.x+0.5)*S, h*0.5, (cc.y+0.5)*S);
    float b=sdRBox(q, vec3(0.43*S, h*0.5, 0.43*S), 0.04);
    if(b<d){ d=b; kd=kind; }
  }
  if(d<res.x) res=vec2(d, 3.+kd);
  return res;
}

float shadowMap(vec3 p){ return map(p).x; }

vec3 sceneEnv(vec3 rd, float rough){
  float w=0.03+rough*0.3;
  vec3 c=vec3(0.003,0.002,0.007)+vec3(0.03,0.02,0.06)*smoothstep(-0.1,0.6,rd.y);
  c+=vec3(0.35,0.3,0.5)*smoothstep(0.86-w,0.9+w,rd.y)*0.35;
  return c;
}

void sceneMat(vec3 p, vec3 n, float id, out vec3 base, out float metal, out float rough, out vec3 emit, out float refl){
  emit=vec3(0.); refl=0.8; metal=0.;
  if(id<1.5){ base=vec3(0.01); rough=0.2; return; }
  float kind=id-3.;
  base=vec3(0.03,0.03,0.04); metal=0.3; rough=0.35; refl=0.5;
  float top=smoothstep(0.6,0.95,n.y);
  vec2 cc=floor(p.xz/S); vec2 fq=abs(fract(p.xz/S)-0.5);
  float edge=smoothstep(0.405,0.425,max(fq.x,fq.y))*top;
  if(kind>0.5){ // new work: lit violet tops and edges
    base=vec3(0.10,0.08,0.2);
    float on=smoothstep(0.,0.3,P[0]);
    emit=vec3(0.6,0.45,1.0)*(top*0.55+edge*2.2+0.05)*P[1]*on;
    emit+=vec3(0.75,0.6,1.0)*smoothstep(0.03,0.0,abs(fract(p.y*1.6-T*0.4)-0.5)-0.47)*0.5*on*(1.-top);
  } else if(kind<-0.5){ // work that goes away: cold grey, dimming
    base=vec3(0.05);
    emit=vec3(0.5,0.52,0.6)*top*0.25*(1.-P[0]);
  } else {
    emit=vec3(0.75,0.72,0.85)*top*0.05;
  }
}

vec3 sceneExtra(vec3 ro, vec3 rd, float tmax){ return vec3(0.); }
