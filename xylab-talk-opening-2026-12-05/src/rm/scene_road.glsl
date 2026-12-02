// ---- road: a driverless car on a wet street at night, its lidar sweeping the road
// P[0] car z, P[1] lidar spin, P[2] ring pulse amount, P[3] car x
const float TMAX=180.;

float car(vec3 p, out float part){
  vec3 q=p-vec3(P[3],0.,P[0]);
  part=0.;
  float bd=length(q-vec3(0,0.8,0))-3.2;
  if(bd>0.5) return bd;
  float body=sdRBox(q-vec3(0.,0.62,0.), vec3(0.92,0.28,2.15), 0.22);
  float cabin=sdRBox(q-vec3(0.,1.05,-0.15), vec3(0.78,0.24,1.15), 0.24);
  cabin=max(cabin, -(q.y-0.78));
  float d=smin(body,cabin,0.18);
  vec3 w=vec3(abs(q.x)-0.86, q.y-0.36, abs(q.z)-1.35);
  float wheel=max(length(w.yz)-0.36, abs(w.x)-0.13);
  if(wheel<d){ d=wheel; part=2.; }
  float glass=sdRBox(q-vec3(0.,1.06,-0.15), vec3(0.80,0.21,1.12), 0.22);
  glass=max(glass, -(q.y-0.9));
  if(glass<d+0.004 && glass<d){ d=glass; part=1.; }
  float puck=sdCylY(q-vec3(0.,1.42,-0.1),0.16,0.07);
  if(puck<d){ d=puck; part=3.; }
  return d;
}

float street(vec3 p, out float part){
  // buildings both sides of a 14 m street, repeated along z
  vec3 q=p; part=0.;
  float side=sign(q.x); q.x=abs(q.x);
  float cz=floor(q.z/12.);
  q.z=mod(q.z,12.)-6.;
  float h=12.+hash12(vec2(cz,side))*26.;
  float b=sdBox(q-vec3(13.,h*0.5,0.), vec3(4.,h*0.5,5.2));
  float walk=sdBox(p-vec3(sign(p.x)*8.6,0.075,p.z), vec3(1.6,0.075,1e3));
  float d=min(b,walk);
  if(walk<b) part=1.;
  // street lamps
  vec3 lq=vec3(abs(p.x)-7.6, p.y, mod(p.z,18.)-9.);
  float pole=sdCap(lq, vec3(0.), vec3(0.,5.2,0.), 0.06);
  pole=min(pole, sdCap(lq, vec3(0.,5.2,0.), vec3(-0.9,5.4,0.), 0.05));
  if(pole<d){ d=pole; part=2.; }
  return d;
}

vec2 map(vec3 p){
  vec2 res=vec2(p.y,1.);
  float sp; float s=street(p,sp);
  if(s<res.x) res=vec2(s,2.+sp);
  float cp; float c=car(p,cp);
  if(c<res.x) res=vec2(c,6.+cp);
  return res;
}

float shadowMap(vec3 p){ float cp; return car(p,cp); }

vec3 sceneEnv(vec3 rd, float rough){
  vec3 c=mix(vec3(0.03,0.02,0.06),vec3(0.003,0.003,0.008),smoothstep(0.,0.4,rd.y));
  c+=vec3(0.22,0.12,0.4)*exp(-abs(rd.y)*12.)*0.5;
  return c;
}

void sceneMat(vec3 p, vec3 n, float id, out vec3 base, out float metal, out float rough, out vec3 emit, out float refl){
  emit=vec3(0.); refl=1.; metal=0.;
  if(id<1.5){ // wet asphalt
    float puddle=smoothstep(0.42,0.6,fbm(p.xz*0.25+3.));
    base=vec3(0.012,0.012,0.014); rough=mix(0.32,0.03,puddle);
    // lane markings
    float dash=step(fract(p.z/6.),0.55)*smoothstep(0.09,0.06,abs(p.x));
    float edge=smoothstep(0.08,0.05,abs(abs(p.x)-6.4));
    base+=vec3(0.35)*(dash+edge)*(1.-puddle*0.6);
    // street-lamp pools
    vec2 lq=vec2(abs(p.x)-6.7, mod(p.z,18.)-9.);
    emit=vec3(0.95,0.8,1.0)*exp(-dot(lq,lq)*0.09)*0.03;
    // lidar rings sweeping out from the car
    vec2 cq=p.xz-vec2(P[3],P[0]);
    float r=length(cq);
    float ring=0.;
    for(int i=0;i<3;i++){
      float rr=mod(T*9.0+float(i)*4.0, 12.0);
      ring+=smoothstep(0.16,0.0,abs(r-rr))*(1.-rr/12.)*smoothstep(1.2,1.8,r);
    }
    float fan=0.5+0.5*cos(atan(cq.x,cq.y)*24.0+P[1]*3.0);
    emit+=vec3(0.55,0.42,1.0)*ring*(0.5+0.5*fan)*P[2]*2.2;
    return;
  }
  if(id<2.5){ // facades: glass with lit windows
    base=vec3(0.03,0.03,0.035); metal=0.5; rough=0.2; refl=0.7;
    vec2 w=vec2(p.z,p.y);
    vec2 cell=floor(w*vec2(1.1,0.62));
    vec2 f=fract(w*vec2(1.1,0.62));
    float win=smoothstep(0.1,0.16,f.x)*smoothstep(0.9,0.84,f.x)*smoothstep(0.2,0.26,f.y)*smoothstep(0.8,0.74,f.y);
    float lit=step(0.78,hash12(cell+sign(p.x)*37.));
    vec3 wc=mix(vec3(0.55,0.42,1.0),vec3(1.0,0.86,0.72),step(0.55,hash12(cell+5.)));
    emit=wc*lit*win*0.22*step(0.5,abs(n.x));
    // shop fronts at street level
    emit+=vec3(0.6,0.45,1.0)*smoothstep(3.2,2.6,p.y)*step(0.3,p.y)*step(0.5,abs(n.x))*0.25*(0.5+0.5*sin(floor(p.z/12.)*2.1));
    return;
  }
  if(id<3.5){ base=vec3(0.05); rough=0.6; refl=0.3; return; }            // sidewalk
  if(id<4.5){ base=vec3(0.05); metal=0.8; rough=0.3;                     // lamp poles
    if(p.y>5.15) emit=vec3(1.0,0.9,1.0)*3.0*step(p.y,5.3)*step(abs(abs(p.x)-6.9),0.4);
    return; }
  float part=id-6.;
  vec3 q=p-vec3(P[3],0.,P[0]);
  if(part<0.5){ // body: white pearl paint with a violet light line
    base=vec3(0.82,0.82,0.86); metal=0.2; rough=0.12; refl=1.;
    emit=vec3(0.55,0.42,1.0)*smoothstep(0.02,0.0,abs(q.y-0.66))*1.2;
    if(q.z>2.05 && abs(q.x)>0.35 && q.y>0.5 && q.y<0.78) emit+=vec3(1.0,0.98,1.0)*6.0;     // headlights
    if(q.z<-2.05 && q.y>0.55 && q.y<0.72) emit+=vec3(0.9,0.2,0.45)*3.0;                     // tail light bar
    return; }
  if(part<1.5){ base=vec3(0.02); metal=0.; rough=0.04; refl=1.; return; }  // glass
  if(part<2.5){ base=vec3(0.03); rough=0.5; refl=0.3; return; }            // wheels
  base=vec3(0.05); metal=0.6; rough=0.2;                                   // lidar puck
  float a=atan(q.x,q.z-(-0.1))+P[1]*6.0;
  emit=vec3(0.6,0.45,1.0)*(0.6+0.4*sin(a*2.0))*2.0*smoothstep(0.03,0.,abs(q.y-1.42));
}

vec3 sceneExtra(vec3 ro, vec3 rd, float tmax){ return vec3(0.); }
