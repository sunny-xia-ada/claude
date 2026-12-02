// ---- house: a modern house at night; through the big window a home robot at work
// P[0] interior light level, P[1] window frame glow, P[2] path light level
const float TMAX=120.;

float house(vec3 p, out float part){
  // outer shell 8 x 3.2 x 6, floor at y=0.3, open window on the front (+z) face
  vec3 q=p-vec3(0.,1.9,0.);
  float outer=sdBox(q, vec3(4.,1.6,3.));
  float inner=sdBox(q-vec3(0.,0.,0.), vec3(3.8,1.42,2.8));
  float shell=max(outer,-inner);
  float win=sdBox(q-vec3(-0.6,0.05,3.0), vec3(2.6,1.1,0.4));
  shell=max(shell,-win);
  part=0.;
  float roof=sdBox(p-vec3(0.3,3.62,0.4), vec3(4.6,0.12,3.6));
  float d=min(shell,roof);
  float plinth=sdBox(p-vec3(0.,0.15,0.4), vec3(4.4,0.15,3.6));
  d=min(d,plinth);
  // thin window mullions
  float mull=sdBox(q-vec3(-0.6,0.05,2.98), vec3(2.6,1.1,0.02));
  mull=max(mull, -sdBox(q-vec3(-0.6,0.05,2.98), vec3(2.55,1.05,0.05)));
  vec3 mq=q-vec3(-0.6,0.05,2.98); mq.x=abs(mq.x)-1.3;
  mull=min(mull, sdBox(mq, vec3(0.02,1.08,0.02)));
  if(mull<d){ d=mull; part=1.; }
  // interior: sofa block and a low table
  float sofa=sdRBox(p-vec3(-1.9,0.62,-1.6), vec3(1.2,0.32,0.45), 0.08);
  float table=sdRBox(p-vec3(0.9,0.62,-0.4), vec3(0.6,0.03,0.4), 0.01);
  table=min(table, sdCylY(p-vec3(0.9,0.45,-0.4),0.05,0.17));
  float furn=min(sofa,table);
  if(furn<d){ d=furn; part=2.; }
  // pendant lamp
  float lamp=sdSphere(p-vec3(-0.2,2.55,-0.6),0.18);
  if(lamp<d){ d=lamp; part=3.; }
  return d;
}

vec2 map(vec3 p){
  vec2 res=vec2(p.y,1.);
  float part; float h=house(p,part);
  if(h<res.x) res=vec2(h,2.+part);
  float rp, rw; float dr=sdRobots(p,rp,rw);
  if(dr<res.x) res=vec2(dr,10.+rp);
  // a few slender trees as dark cylinders + crowns
  vec3 t1=p-vec3(-7.5,0.,3.5), t2=p-vec3(6.8,0.,4.8);
  float tr=min(sdCap(t1,vec3(0),vec3(0,3.5,0),0.08), sdCap(t2,vec3(0),vec3(0,4.2,0),0.09));
  tr=min(tr, min(sdSphere(t1-vec3(0,3.8,0),1.1), sdSphere(t2-vec3(0,4.4,0),1.3)));
  if(tr<res.x) res=vec2(tr,8.);
  return res;
}

float shadowMap(vec3 p){ return 1e3; }   // soft interior light, no hard shadows

vec3 sceneEnv(vec3 rd, float rough){
  vec3 c=mix(vec3(0.02,0.014,0.045),vec3(0.002,0.002,0.007),smoothstep(-0.02,0.5,rd.y));
  c+=vec3(0.18,0.1,0.35)*exp(-abs(rd.y)*10.)*0.4;
  vec2 st=floor(rd.xz/(rd.y+0.05)*220.);
  c+=vec3(0.9)*step(0.997,hash12(st))*smoothstep(0.05,0.3,rd.y)*0.6;
  return c;
}

void sceneMat(vec3 p, vec3 n, float id, out vec3 base, out float metal, out float rough, out vec3 emit, out float refl){
  emit=vec3(0.); refl=1.; metal=0.;
  if(id<1.5){ // dark lawn and a stone path with low path lights
    float path=smoothstep(0.9,0.8,abs(p.x-1.6))*step(3.6,p.z);
    base=mix(vec3(0.008,0.012,0.01),vec3(0.05,0.05,0.055),path); rough=mix(0.8,0.3,path); refl=mix(0.15,0.6,path);
    vec2 lp=vec2(abs(p.x-1.6)-1.1, mod(p.z-4.,2.2)-1.1);
    float pl=step(4.,p.z)*exp(-dot(lp,lp)*14.);
    emit=vec3(0.9,0.75,1.0)*pl*0.5*P[2];
    // window light thrown on the lawn
    float wl=smoothstep(2.4,1.2,abs(p.x+0.6))*smoothstep(10.,3.2,p.z)*step(3.1,p.z);
    emit+=vec3(1.0,0.85,0.95)*wl*0.05*P[0];
    return;
  }
  if(id<2.5){ // concrete shell; inside walls catch the warm interior light
    base=vec3(0.18,0.17,0.19); rough=0.7; refl=0.2;
    float inside=step(abs(p.x),3.85)*step(abs(p.z),2.85)*step(p.y,3.4)*step(0.31,p.y);
    if(inside>0.5){ base=vec3(0.55,0.5,0.52); emit=vec3(0.32,0.26,0.4)*0.10*P[0]; }
    return;
  }
  if(id<3.5){ base=vec3(0.05); metal=0.8; rough=0.3;
    emit=vec3(0.6,0.45,1.0)*0.7*P[1]; return; }               // window frame
  if(id<4.5){ base=vec3(0.22,0.18,0.3); rough=0.6; refl=0.2; return; }   // furniture
  if(id<5.5){ base=vec3(1.); emit=vec3(1.0,0.9,0.85)*8.*P[0]; refl=0.; return; }  // lamp
  if(id<8.5 && id>7.5){ base=vec3(0.01,0.012,0.012); rough=0.9; refl=0.; return; } // trees
  float part=id-10.;
  robotMat(p,n,part,0,base,metal,rough,emit);
}

vec3 sceneExtra(vec3 ro, vec3 rd, float tmax){ return vec3(0.); }
