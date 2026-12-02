// ---- stage: chrome robots on a glossy dark stage, haze, spotlights, a dark LED wall
// P[0] wall z, P[1] wall glow, P[2] wall hue shift, P[3] floor grid amount, P[4] floor ring glow (kung fu)
const float TMAX=70.;

vec2 map(vec3 p){
  float part, which;
  vec2 res=vec2(p.y,1.);
  float dr=sdRobots(p,part,which);
  if(dr<res.x) res=vec2(dr,10.+which*3.+part);
  float wz=p.z-P[0];
  if(abs(wz)<res.x) res=vec2(abs(wz),2.);
  return res;
}

float shadowMap(vec3 p){ float a,b; return sdRobots(p,a,b); }

vec3 sceneEnv(vec3 rd, float rough){
  float w=0.02+rough*0.25;
  vec3 c=vec3(0.004,0.003,0.008)+vec3(0.03,0.02,0.06)*smoothstep(-0.2,0.5,rd.y);
  // overhead softboxes
  float top=smoothstep(0.82-w,0.86+w,rd.y);
  float strips=0.6+0.4*smoothstep(0.3,0.5,abs(sin(atan(rd.z,rd.x)*3.0)));
  c+=vec3(1.0,0.97,1.05)*top*strips*2.4;
  // tall side bars (violet / white) for chrome edges
  float az=atan(rd.x,-rd.z);
  float barL=smoothstep(0.06+w,0.03,abs(az+1.25))*smoothstep(-0.1,0.25,rd.y);
  float barR=smoothstep(0.06+w,0.03,abs(az-1.30))*smoothstep(-0.1,0.25,rd.y);
  float barB=smoothstep(0.05+w,0.02,abs(abs(az)-2.6))*smoothstep(0.0,0.3,rd.y);
  c+=vec3(0.55,0.40,1.0)*barL*3.0+vec3(0.9,0.88,1.0)*barR*2.2+vec3(0.45,0.32,0.95)*barB*1.5;
  return c;
}

void sceneMat(vec3 p, vec3 n, float id, out vec3 base, out float metal, out float rough, out vec3 emit, out float refl){
  emit=vec3(0.); refl=1.;
  if(id<1.5){ // floor: black lacquer stage with faint panel seams
    base=vec3(0.012,0.011,0.016); metal=0.; rough=0.14;
    vec2 g=abs(fract(p.xz*0.5)-0.5);
    float seam=smoothstep(0.497,0.4995,max(g.x,g.y));
    base+=vec3(0.03,0.025,0.05)*seam*P[3];
    rough+=0.25*fbm(p.xz*1.7)*0.6;
    // glowing ring on the floor (kung fu formation)
    float rr=length(p.xz-vec2(0.,0.3));
    emit+=vec3(0.5,0.35,1.0)*P[4]*(smoothstep(0.03,0.0,abs(rr-2.6))*1.2+smoothstep(0.02,0.0,abs(rr-2.75))*0.6);
    return;
  }
  if(id<2.5){ // LED wall: dark, faint violet gradient and fine scan lines
    base=vec3(0.01); metal=0.; rough=0.6; refl=0.;
    float sl=0.75+0.25*sin(p.y*120.0);
    float g=exp(-pow((p.y-2.2)*0.45,2.))*(0.6+0.4*sin(p.x*0.35+T*0.4+P[2]));
    vec3 hue=mix(vec3(0.35,0.22,0.85),vec3(0.75,0.6,1.0),0.5+0.5*sin(p.x*0.2-T*0.3));
    emit=hue*g*sl*P[1];
    // vertical LED strips far behind (out of focus)
    float sx=abs(fract(p.x/1.6+0.5)-0.5)*1.6;
    float strip=smoothstep(0.035,0.0,sx)*smoothstep(0.0,0.6,p.y)*smoothstep(6.0,2.5,p.y);
    float flick=0.7+0.3*sin(floor(p.x/1.6)*1.7+T*0.8);
    emit+=mix(vec3(0.45,0.3,1.0),vec3(0.85,0.8,1.0),0.3)*strip*flick*P[5];
    return;
  }
  float k=floor((id-10.)/3.+0.01);
  float part=id-10.-k*3.;
  robotMat(p,n,part,int(k),base,metal,rough,emit);
}

vec3 sceneExtra(vec3 ro, vec3 rd, float tmax){
  // glare from the spotlight lamps themselves
  vec3 c=vec3(0.);
  for(int i=0;i<MAXL;i++){
    if(i>=nL) break;
    vec3 v=Lpos[i]-ro; float dl=length(v);
    if(dl>tmax) continue;
    float a=max(dot(normalize(v),rd),0.);
    float face=max(dot(-normalize(v),Ldir[i]),0.);
    c+=Lcol[i]*0.02*pow(a,4000.)*face*40.0+Lcol[i]*0.004*pow(a,300.)*face;
  }
  return c;
}
