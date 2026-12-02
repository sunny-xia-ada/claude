// ---- shared tail: marching, lighting, reflections, haze, volumetric light, camera
// The scene file above defines:
//   vec2 map(vec3 p)                     distance, material id
//   float shadowMap(vec3 p)              distance used for shadows
//   vec3 sceneEnv(vec3 rd, float rough)  sky / surroundings
//   void sceneMat(vec3 p, vec3 n, float id, out vec3 base, out float metal, out float rough, out vec3 emit, out float refl)
//   vec3 sceneExtra(vec3 ro, vec3 rd, float tmax)   added light along the view ray (glows)
//   float TMAX

vec3 calcNormal(vec3 p, float t){
  float e=0.0006*max(1.,t*0.4);
  vec2 k=vec2(1,-1);
  return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);
}

vec2 march(vec3 ro, vec3 rd, float tmax, int steps){
  float t=0.0; float id=-1.;
  for(int i=0;i<220;i++){
    if(i>=steps) break;
    vec2 h=map(ro+rd*t);
    if(h.x<0.00035*t+0.0002){ id=h.y; break; }
    t+=h.x*0.92;
    if(t>tmax){ break; }
  }
  if(t>tmax) id=-1.;
  return vec2(t,id);
}

float softShadow(vec3 ro, vec3 rd, float tmax){
  float res=1., t=0.02, ph=1e10;
  for(int i=0;i<64;i++){
    float h=shadowMap(ro+rd*t);
    float y=h*h/(2.*ph);
    float d=sqrt(max(h*h-y*y,0.));
    res=min(res, 10.*d/max(t-y,1e-4));
    ph=h;
    t+=clamp(h,0.012,0.3);
    if(res<0.003 || t>tmax) break;
  }
  return clamp(res,0.,1.);
}

vec3 lightUp(vec3 p, vec3 n, vec3 rd, vec3 base, float metal, float rough, bool shadows){
  vec3 col=vec3(0.);
  vec3 F0=mix(vec3(0.04),base,metal);
  for(int i=0;i<MAXL;i++){
    if(i>=nL) break;
    vec3 Lv=Lpos[i]-p; float dist=length(Lv); vec3 L=Lv/dist;
    float cone=smoothstep(Lcone[i].x,Lcone[i].y,dot(-L,Ldir[i]));
    if(cone<=0.) continue;
    float ndl=max(dot(n,L),0.);
    if(ndl<=0.) continue;
    float att=cone/(1.+0.015*dist*dist);
    float sh=shadows? softShadow(p+n*0.004,L,dist-0.1):1.;
    vec3 h=normalize(L-rd); float ndh=max(dot(n,h),0.);
    float a=max(rough*rough,0.003); float a2=a*a; float dd=ndh*ndh*(a2-1.)+1.;
    float D=a2/(PI*dd*dd);
    vec3 F=F0+(1.-F0)*pow(1.-max(dot(h,-rd),0.),5.);
    vec3 spec=D*F*0.25;
    vec3 diff=base*(1.-metal)/PI;
    col+=Lcol[i]*att*sh*ndl*(diff+spec);
  }
  return col;
}

vec3 haze(vec3 col, float t){
  return mix(col, fogC, 1.-exp(-fogD*t));
}

vec3 volume(vec3 ro, vec3 rd, float tmax, float jt){
  vec3 acc=vec3(0.);
  float tm=min(tmax,40.);
  const int N=36;
  float dt=tm/float(N);
  for(int k=0;k<N;k++){
    float s=(float(k)+jt)*dt;
    vec3 q=ro+rd*s;
    float trans=exp(-fogD*s);
    for(int i=0;i<MAXL;i++){
      if(i>=nL) break;
      if(Lvol[i]<=0.) continue;
      vec3 Lv=Lpos[i]-q; float dist=length(Lv); vec3 L=Lv/dist;
      float cone=smoothstep(Lcone[i].x,Lcone[i].y,dot(-L,Ldir[i]));
      if(cone<=0.) continue;
      float att=cone/(1.+0.015*dist*dist);
      float g=0.55; float cs=dot(L,-rd);
      float ph=(1.-g*g)/pow(1.+g*g-2.*g*cs,1.5)*0.25;
      float occ=1.;
      if(volShadow>0.){
        float tt=0.05;
        for(int j=0;j<10;j++){ float h=shadowMap(q+L*tt); if(h<0.003){ occ=0.; break; } tt+=max(h,0.06); if(tt>dist) break; }
      }
      acc+=Lcol[i]*Lvol[i]*att*ph*occ*trans*dt;
    }
  }
  return acc;
}

vec3 shadeSecond(vec3 ro, vec3 rd, vec2 h){
  if(h.y<0.) return haze(sceneEnv(rd,0.3), 60.);
  vec3 p=ro+rd*h.x;
  vec3 n=calcNormal(p,h.x);
  vec3 base, emit; float metal, rough, refl;
  sceneMat(p,n,h.y,base,metal,rough,emit,refl);
  vec3 col=emit+lightUp(p,n,rd,base,metal,rough,false);
  vec3 r=reflect(rd,n);
  vec3 F0=mix(vec3(0.04),base,metal);
  vec3 F=F0+(1.-F0)*pow(1.-max(dot(n,-rd),0.),5.)*(1.-rough);
  col+=sceneEnv(r,rough)*F*refl;
  return haze(col,h.x);
}

void main(){
  vec2 fc=gl_FragCoord.xy+jit;
  vec2 q=(fc-0.5*R)/R.y;
  vec3 f=normalize(camTa-camPos);
  vec3 r=normalize(cross(f,vec3(0,1,0)));
  vec3 u=cross(r,f);
  float cr=cos(camRoll), sr=sin(camRoll);
  vec3 r2=r*cr+u*sr, u2=-r*sr+u*cr;
  vec3 rd=normalize(f*camF+r2*q.x+u2*q.y);
  vec3 ro=camPos;
  float jt=hash12(fc+seed*91.7);

  vec2 h=march(ro,rd,TMAX,200);
  vec3 col; float depth=1000.;
  if(h.y<0.){
    col=haze(sceneEnv(rd,0.),TMAX*1.5);
  } else {
    depth=h.x;
    vec3 p=ro+rd*h.x;
    vec3 n=calcNormal(p,h.x);
    vec3 base, emit; float metal, rough, refl;
    sceneMat(p,n,h.y,base,metal,rough,emit,refl);
    col=emit+lightUp(p,n,rd,base,metal,rough,true);
    vec3 F0=mix(vec3(0.04),base,metal);
    float ndv=max(dot(n,-rd),0.);
    vec3 F=F0+(1.-F0)*pow(1.-ndv,5.)*(1.-rough*0.8);
    if(refl>0.){
      // glossy: jitter the reflection with roughness (averaged across subsamples)
      vec2 hh=hash22(fc*1.37+seed*13.1)-0.5;
      vec3 rr=normalize(reflect(rd,n)+vec3(hh.x,0.,hh.y)*rough*0.2);
      if(dot(rr,n)<0.) rr=reflect(rd,n);
      vec2 h2=march(p+n*0.006,rr,TMAX,110);
      vec3 rc=shadeSecond(p+n*0.006,rr,h2);
      if(h2.y>=0.) rc*=exp(-h2.x*rough*1.6);
      rc=min(rc,vec3(6.));
      col+=rc*F*refl;
    }
    col=haze(col,h.x);
  }
  col+=volume(ro,rd,depth,jt);
  col+=sceneExtra(ro,rd,depth);
  if(any(isnan(col))||any(isinf(col))) col=vec3(0.);
  col=min(col,vec3(48.));
  fragColor=vec4(col,depth);
}
