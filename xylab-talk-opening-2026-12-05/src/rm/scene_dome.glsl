// ---- dome: a giant LED sphere at night above a wet plaza
// P[0] reveal (0..1) of the picture on the sphere, P[1] sphere brightness, P[2] picture drift
const float TMAX=160.;
const vec3 SC=vec3(0.,5.4,0.);
const float SR=7.0;

float towers(vec3 p){
  float d=1e5;
  d=min(d, sdBox(p-vec3(-26.,14.,-30.), vec3(4.,14.,4.)));
  d=min(d, sdBox(p-vec3(-15.,9.,-42.), vec3(3.5,9.,3.5)));
  d=min(d, sdBox(p-vec3(22.,18.,-36.), vec3(4.5,18.,4.)));
  d=min(d, sdBox(p-vec3(34.,11.,-20.), vec3(3.,11.,5.)));
  d=min(d, sdBox(p-vec3(9.,7.,-52.), vec3(6.,7.,3.)));
  d=min(d, sdBox(p-vec3(-38.,20.,-14.), vec3(4.,20.,4.)));
  return d;
}

vec2 map(vec3 p){
  vec2 res=vec2(p.y,1.);
  float s=length(p-SC)-SR;
  if(s<res.x) res=vec2(s,2.);
  float tw=towers(p);
  if(tw<res.x) res=vec2(tw,3.);
  // the low ring of the venue's base
  float base=sdTorus(p-vec3(0.,0.25,0.), vec2(6.2,0.35));
  if(base<res.x) res=vec2(base,4.);
  return res;
}

float shadowMap(vec3 p){ return 1e3; }

vec3 picture(vec3 n){
  // the image on the sphere: drifting violet aurora with an emerald field and a soft rainbow arc
  float th=atan(n.x,n.z), ph=acos(clamp(n.y,-1.,1.));
  vec2 uv=vec2(th*1.6+P[2], ph*2.2);
  float f=fbm(uv*1.3+vec2(T*0.05,0.));
  float g=fbm(uv*2.7-vec2(0.,T*0.08)+f*1.4);
  vec3 c=mix(vec3(0.20,0.10,0.55),vec3(0.62,0.48,1.0),smoothstep(0.35,0.75,g));
  c=mix(c, vec3(0.10,0.75,0.45), smoothstep(0.58,0.8,f)*0.75);               // emerald city glow
  float arc=ph-1.15-0.15*sin(th*1.3+T*0.15);
  vec3 rb=0.5+0.5*cos(6.2831*(vec3(0.0,0.33,0.67)+arc*2.4));
  c=mix(c, rb*1.2, smoothstep(0.22,0.0,abs(arc))*0.55);                       // rainbow band
  c+=vec3(1.0,0.95,1.0)*pow(smoothstep(0.7,0.95,g),3.)*0.8;
  return c;
}

vec3 sceneEnv(vec3 rd, float rough){
  vec3 c=mix(vec3(0.012,0.008,0.03),vec3(0.002,0.002,0.006),smoothstep(0.,0.6,rd.y));
  c+=vec3(0.12,0.07,0.25)*exp(-abs(rd.y)*9.)*0.6;     // city glow on the horizon
  vec2 st=floor(rd.xz/(rd.y+0.02)*180.);
  c+=vec3(0.8)*step(0.9985,hash12(st))*smoothstep(0.1,0.3,rd.y)*0.5;  // a few stars
  return c;
}

void sceneMat(vec3 p, vec3 n, float id, out vec3 base, out float metal, out float rough, out vec3 emit, out float refl){
  emit=vec3(0.); refl=1.; metal=0.;
  if(id<1.5){ // wet plaza
    base=vec3(0.015,0.014,0.018); rough=0.08+0.35*smoothstep(0.45,0.65,fbm(p.xz*0.35));
    vec2 g=abs(fract(p.xz*0.25)-0.5);
    base+=vec3(0.01)*smoothstep(0.49,0.499,max(g.x,g.y));
    // light spilling from the sphere onto the plaza
    float dd=length(p.xz-SC.xz);
    emit=picture(normalize(vec3(p.x,0.2,p.z)-SC))*0.10*P[1]*P[0]*exp(-max(dd-SR,0.)*0.18);
    return;
  }
  if(id<2.5){ // LED sphere
    base=vec3(0.02); rough=0.25; refl=0.35;
    vec3 sn=normalize(p-SC);
    float th=atan(sn.x,sn.z), ph=acos(clamp(sn.y,-1.,1.));
    vec2 px=fract(vec2(th*64., ph*44.));
    float led=smoothstep(0.5,0.25,length(px-0.5));
    led=mix(0.75, led, smoothstep(34.,14.,length(p-camPos)));   // LED pitch only reads up close
    float rev=smoothstep(P[0]*3.4, P[0]*3.4-0.35, ph);          // picture fills in from the top
    vec3 pic=picture(sn);
    vec3 idle=vec3(0.05,0.035,0.12);
    emit=mix(idle, pic, rev)*(0.55+0.45*led)*P[1];
    emit*=1.0+2.5*smoothstep(0.07,0.0,abs(ph-(P[0]*3.4-0.17)))*step(P[0],0.995); // bright fill edge
    return;
  }
  if(id<3.5){ // dark towers with a few lit windows
    base=vec3(0.02,0.02,0.025); rough=0.4; refl=0.3; metal=0.2;
    vec2 w=vec2(p.x+p.z, p.y);
    vec2 cell=floor(w*vec2(1.2,0.9));
    float lit=step(0.88,hash12(cell));
    vec2 f=fract(w*vec2(1.2,0.9));
    float win=step(0.2,f.x)*step(f.x,0.8)*step(0.25,f.y)*step(f.y,0.75);
    emit=mix(vec3(0.5,0.4,1.0),vec3(1.0,0.85,0.7),hash12(cell+3.))*lit*win*0.35;
    return;
  }
  base=vec3(0.6,0.6,0.65); metal=1.; rough=0.2;  // base ring
  emit=vec3(0.5,0.35,1.0)*0.4*smoothstep(0.1,0.3,p.y);
}

vec3 sceneExtra(vec3 ro, vec3 rd, float tmax){
  // halo of light around the sphere in the haze
  vec3 oc=SC-ro; float tc=dot(oc,rd);
  float dmin=length(oc-rd*tc);
  float halo=exp(-max(dmin-SR,0.)*0.35)*step(0.,tc);
  if(tmax<tc) halo*=0.5;
  return vec3(0.35,0.22,0.8)*halo*0.08*P[1]*(0.4+0.6*P[0]);
}
