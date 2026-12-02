// ---- city: a delivery drone flying between night towers, a parcel on a line below it
// P[0..2] drone position, P[3] drone yaw, P[4] drone tilt, P[5] rotor phase, P[6] cable length
const float TMAX=200.;
const float CELL=14.;

float towerH(vec2 c){ float h=hash12(c*1.7+3.1); return 14.+h*h*46.; }

float city(vec3 p, out float hid){
  vec2 c=floor(p.xz/CELL);
  float d=1e5; hid=0.;
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){
    vec2 cc=c+vec2(i,j);
    if(abs(cc.x+0.5)<1.0) continue;               // keep a corridor open along z (x near 0)
    vec2 ctr=(cc+0.5)*CELL;
    float h=towerH(cc);
    vec2 sz=vec2(3.2,3.2)+hash22(cc)*2.2;
    float b=sdBox(p-vec3(ctr.x,h*0.5,ctr.y), vec3(sz.x,h*0.5,sz.y));
    if(b<d){ d=b; hid=hash12(cc); }
  }
  return d;
}

float drone(vec3 p, out float part){
  vec3 q=p-vec3(P[0],P[1],P[2]);
  q.xz*=rot(P[3]);
  q.yz*=rot(P[4]);
  part=0.;
  float bd=length(q)-1.6-P[6];
  if(bd>0.6) return bd;
  float d=sdRBox(q, vec3(0.28,0.07,0.36), 0.06);
  vec3 a=vec3(abs(q.x),q.y,abs(q.z));
  float arm=sdCap(a, vec3(0.1,0.0,0.12), vec3(0.62,0.02,0.62), 0.032);
  d=min(d,arm);
  float motor=sdCylY(a-vec3(0.62,0.05,0.62),0.06,0.05);
  d=min(d,motor);
  float rotor=sdCylY(a-vec3(0.62,0.11,0.62),0.30,0.003);
  if(rotor<d){ d=rotor; part=2.; }
  float cable=sdCap(q, vec3(0.,-0.07,0.), vec3(0.,-0.07-P[6],0.), 0.006);
  if(cable<d){ d=cable; part=1.; }
  float box=sdRBox(q-vec3(0.,-0.07-P[6]-0.16,0.), vec3(0.16,0.14,0.16), 0.02);
  if(box<d){ d=box; part=3.; }
  return d;
}

vec2 map(vec3 p){
  vec2 res=vec2(p.y,1.);
  float hid; float c=city(p,hid);
  if(c<res.x) res=vec2(c,2.+hid*0.5);
  float part; float dr=drone(p,part);
  if(dr<res.x) res=vec2(dr,5.+part);
  return res;
}

float shadowMap(vec3 p){ float part; return drone(p,part); }

vec3 sceneEnv(vec3 rd, float rough){
  vec3 c=mix(vec3(0.03,0.018,0.06),vec3(0.003,0.003,0.008),smoothstep(-0.05,0.5,rd.y));
  c+=vec3(0.25,0.14,0.45)*exp(-abs(rd.y-0.02)*14.)*0.5;
  return c;
}

void sceneMat(vec3 p, vec3 n, float id, out vec3 base, out float metal, out float rough, out vec3 emit, out float refl){
  emit=vec3(0.); refl=1.; metal=0.;
  if(id<1.5){ // streets far below
    base=vec3(0.01); rough=0.2;
    vec2 g=abs(fract(p.xz/CELL)-0.5);
    float road=smoothstep(0.36,0.4,max(g.x,g.y));
    emit=vec3(0.9,0.7,0.5)*road*0.06*(0.6+0.4*sin(p.x*0.7+p.z*0.5));
    emit+=vec3(0.5,0.35,1.0)*smoothstep(0.495,0.5,max(g.x,g.y))*0.12;
    return;
  }
  if(id<4.5){ // towers: glass curtain walls with lit windows
    float hid=(id-2.)*2.;
    base=vec3(0.03,0.03,0.04); metal=0.6; rough=0.18; refl=0.8;
    vec2 w=abs(n.x)>0.5? vec2(p.z,p.y): vec2(p.x,p.y);
    vec2 cell=floor(w*vec2(0.9,0.55));
    vec2 f=fract(w*vec2(0.9,0.55));
    float win=smoothstep(0.08,0.14,f.x)*smoothstep(0.92,0.86,f.x)*smoothstep(0.15,0.22,f.y)*smoothstep(0.85,0.78,f.y);
    float lit=step(0.8,hash12(cell+hid*91.))*step(0.3,hash12(vec2(cell.y,hid*13.)));
    vec3 wc=mix(vec3(0.55,0.42,1.0),vec3(1.0,0.86,0.72),step(0.5,hash12(cell+7.+hid)));
    emit=wc*lit*win*(0.12+0.25*hash12(cell+1.));
    if(n.y>0.5){ emit=vec3(0.); base=vec3(0.02); }
    // rooftop beacon
    return;
  }
  float part=id-5.;
  if(part<0.5){ base=vec3(0.9,0.9,0.95); metal=1.; rough=0.12;               // chrome frame
    vec3 q=p-vec3(P[0],P[1],P[2]); q.xz*=rot(P[3]); q.yz*=rot(P[4]);
    emit=vec3(0.55,0.42,1.0)*1.6*smoothstep(0.012,0.0,abs(q.y+0.02))*step(length(q.xz),0.45); return; }
  if(part<1.5){ base=vec3(0.05); metal=0.; rough=0.5; refl=0.; return; }   // cable
  if(part<2.5){ base=vec3(0.01); metal=0.; rough=0.6; refl=0.05;           // spinning rotor blur
    vec3 q=p-vec3(P[0],P[1],P[2]); q.xz*=rot(P[3]); q.yz*=rot(P[4]);
    vec2 a=vec2(abs(q.x),abs(q.z))-0.62; float r=length(a);
    float ang=atan(a.y,a.x);
    float blades=0.5+0.5*cos(ang*2.0-P[5]);
    emit=vec3(0.55,0.45,1.0)*(0.015+0.05*blades*smoothstep(0.08,0.28,r)+0.9*smoothstep(0.012,0.0,abs(r-0.292)));
    return; }
  base=vec3(0.75,0.72,0.78); metal=0.; rough=0.45; refl=0.2;                // parcel
  emit=vec3(0.55,0.42,1.0)*smoothstep(0.012,0.004,abs(abs(fract(p.y*6.)-0.5)-0.45))*0.0;
}

vec3 sceneExtra(vec3 ro, vec3 rd, float tmax){
  // navigation lights on the four arms
  vec3 c=vec3(0.);
  for(int i=0;i<4;i++){
    vec2 s=vec2(i==0||i==3?1.:-1., i<2?1.:-1.);
    vec3 lp=vec3(s.x*0.62,0.0,s.y*0.62);
    lp.yz*=rot(-P[4]); lp.xz*=rot(-P[3]);
    lp+=vec3(P[0],P[1],P[2]);
    vec3 v=lp-ro; float tl=dot(v,rd);
    if(tl<0.||tl>tmax+0.1) continue;
    float dd=length(v-rd*tl);
    float blink=i<2? 1.0: 0.6+0.4*step(0.5,fract(T*1.2));
    vec3 lc=i<2? vec3(0.75,0.6,1.0): vec3(1.0,0.95,1.0);
    c+=lc*blink*(exp(-dd*dd*9000.)*3.0+exp(-dd*60.)*0.08);
  }
  return c;
}
