// ---- scan: a figure on a turntable, a laser plane sweeps down and a garment forms above it
// P[0] scan height (world y), P[1] scan glow, P[2] garment reveal alpha, P[3] turntable angle
const float TMAX=60.;

float garment(vec3 p){
  // a long coat-dress: shell around the torso plus a flared skirt to below the knee
  int o=0;
  vec3 pel=J[o], che=J[o+1];
  vec3 up=normalize(che-pel);
  float top=sdRCone(p, pel-up*0.02, che+up*0.07, 0.15, 0.215);
  top=smin(top, sdCap(p, J[o+4], J[o+7], 0.11), 0.06);
  vec3 kn=(J[o+11]+J[o+14])*0.5;
  float skirt=sdRCone(p, pel+vec3(0.,0.04,0.), kn-vec3(0.,0.16,0.), 0.17, 0.29);
  float sl=min(sdRCone(p, J[o+4], J[o+5], 0.10, 0.085), sdRCone(p, J[o+7], J[o+8], 0.10, 0.085));
  float g=smin(smin(top,skirt,0.08),sl,0.04);
  g=abs(g)-0.008;                       // a thin shell
  return max(g, P[0]-p.y);              // only above the scan plane
}

vec2 map(vec3 p){
  vec2 res=vec2(p.y,1.);
  float tt=sdCylY(p-vec3(0.,0.05,0.),1.1,0.05);
  if(tt<res.x) res=vec2(tt,2.);
  float part, which;
  float dr=sdRobots(p,part,which);
  if(dr<res.x) res=vec2(dr,10.+part);
  float g=garment(p);
  if(g<res.x) res=vec2(g,4.);
  return res;
}

float shadowMap(vec3 p){ float a,b; return min(sdRobots(p,a,b), garment(p)); }

vec3 sceneEnv(vec3 rd, float rough){
  float w=0.03+rough*0.3;
  vec3 c=vec3(0.004,0.003,0.008)+vec3(0.02,0.015,0.04)*smoothstep(-0.1,0.6,rd.y);
  c+=vec3(1.)*smoothstep(0.85-w,0.9+w,rd.y)*1.6;
  float az=atan(rd.x,-rd.z);
  c+=vec3(0.55,0.42,1.0)*smoothstep(0.08+w,0.04,abs(az-1.9))*smoothstep(-0.2,0.2,rd.y)*1.8;
  c+=vec3(0.9,0.9,1.0)*smoothstep(0.06+w,0.03,abs(az+1.7))*smoothstep(-0.2,0.2,rd.y)*1.2;
  return c;
}

void sceneMat(vec3 p, vec3 n, float id, out vec3 base, out float metal, out float rough, out vec3 emit, out float refl){
  emit=vec3(0.); refl=1.; metal=0.;
  float scan=exp(-pow((p.y-P[0])*90.,2.))*P[1];
  if(id<1.5){ base=vec3(0.012,0.011,0.016); rough=0.12;
    float r=length(p.xz);
    emit=vec3(0.5,0.35,1.0)*smoothstep(0.02,0.,abs(r-1.35))*0.5;
    return; }
  if(id<2.5){ base=vec3(0.05,0.05,0.06); metal=0.7; rough=0.25;
    float r=length(p.xz);
    float a=atan(p.z,p.x)+P[3];
    emit=vec3(0.6,0.45,1.0)*smoothstep(0.03,0.0,abs(r-1.08))*(1.2+0.6*sin(a*12.));
    return; }
  if(id<4.5){ // garment: deep violet satin with a fading lattice of light
    base=vec3(0.30,0.20,0.62); metal=0.15; rough=0.32; refl=0.6;
    vec3 q=p*vec3(14.,9.,14.);
    float lat=smoothstep(0.08,0.0,abs(fract(q.y+0.5*q.x)-0.5)-0.42)+smoothstep(0.08,0.0,abs(fract(q.y-0.5*q.z)-0.5)-0.42);
    float age=clamp((p.y-P[0])*2.5,0.,1.);
    emit=vec3(0.65,0.5,1.0)*lat*(1.-age)*1.4*P[2]+vec3(0.9,0.85,1.0)*scan*3.;
    return; }
  // the figure: matte porcelain, faceless
  base=vec3(0.78,0.77,0.80); metal=0.; rough=0.38; refl=0.5;
  emit=vec3(0.75,0.6,1.0)*scan*2.5;
}

vec3 sceneExtra(vec3 ro, vec3 rd, float tmax){
  // the laser plane itself: a thin sheet of light in the haze around the figure
  if(abs(rd.y)<1e-4) return vec3(0.);
  float tp=(P[0]-ro.y)/rd.y;
  if(tp<0.||tp>tmax) return vec3(0.);
  vec3 q=ro+rd*tp;
  float r=length(q.xz);
  float sheet=smoothstep(1.3,0.2,r)*0.06/(abs(rd.y)*12.+0.25);
  return vec3(0.6,0.45,1.0)*sheet*P[1];
}
