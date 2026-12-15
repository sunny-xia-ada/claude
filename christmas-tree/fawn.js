/* Articulated sika family for the Chinese album.
 * +Y is up; the nose points down -X. The ground plane is XZ. Stand, walk
 * and turn all use the same skeleton. A local depth buffer draws the animal
 * even on devices where a WebGL context is unavailable. */
(() => {
  'use strict';
  const {sin,cos,sqrt,min,max,abs,PI,pow,hypot,exp,floor}=Math, tau=PI*2;
  const clamp=x=>min(1,max(0,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const S=x=>(x=clamp(x),x*x*(3-2*x));
  const ramp=(v,a,b)=>S((v-a)/(b-a));
  const blend=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)];
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const unit=v=>{const l=hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l]};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const yaw=(v,a)=>[v[0]*cos(a)+v[2]*sin(a),v[1],v[2]*cos(a)-v[0]*sin(a)];
  const tilt=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[1]*cos(a)+v[0]*sin(a),v[2]];
  const mul=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];
  const ivory=[255,242,222], cream=[244,220,193], umber=[130,79,47];
  const brown=[92,55,38], dark=[40,25,22], gold=[231,185,133];
  const white=[255,255,248];

  // Four-beat walk. Feet sample the position of the body at mid-stance;
  // the arc of each swing connects consecutive ground contacts.
  const period=19.8;
  function route(t,span,kind) {
    if(kind!=='fawn'){
      // The doe follows the little one. The stag walks at an angle to the
      // viewer and begins his turn early to clear the right-hand margin.
      const buck=kind==='stag';
      const out=ramp(t,2.31,buck?5.65:6.1), turn=ramp(t,buck?6.32:7.15,buck?9.36:10.17);
      const home=ramp(t,buck?8.99:10.02,buck?13.08:14.18);
      const back=ramp(t,buck?10.82:12.4,buck?14.32:15.8);
      const yaw0=buck?.56:.27;
      const heading=yaw0+(PI-yaw0-.12)*(turn-back);
      const x=-span*(out-home)-(buck?.12:.17)*sin(PI*turn)+.042*sin(PI*back);
      const z=(buck?.62:.27)*(out-home)+.09*sin(turn*PI);
      return {x,z,a:heading-(buck?.19:.12)*sin(PI*out)};
    }
    const start=ramp(t,2.3,5.95),home=ramp(t,10.3,13.96);
    const turn=ramp(t,7.38,10.34),back=ramp(t,13.9,16.83);
    const yawAngle=PI*(turn-back)+.09+.1*sin(PI*start)-.2*sin(PI*home);
    const x=-span*(start-home)-.27*sin(turn*PI)+.26*sin(back*PI);
    const z=.2*sin(start*PI)+.42*turn-.42*back+.07*sin(home*PI);
    return {x,z,a:yawAngle};
  }
  function pose(t,span,look,kind,age) {
    const young=kind==='fawn', buck=kind==='stag';
    const walk=(ramp(t,2.18,2.89)-ramp(t,buck?5.19:5.49,buck?5.85:6.17))
      +(ramp(t,buck?6.25:7.09,buck?6.95:7.96)-ramp(t,buck?13.88:young?16.01:15.3,buck?14.49:young?16.98:16.04));
    const stepTime=young?1.08:buck?1.31:1.18;
    const phase=(t-2.34)/stepTime+(buck?.37:young?0:.61), u=phase*tau;
    const emerge=min(t,period-t);
    const hind=ramp(emerge,.44,1.7), fore=ramp(emerge,.95,2.07);
    const stand=(hind+fore)*.5, lean=hind-fore;
    const path=route(t,span,kind);
    const pitch=lean*.47+.016*walk*cos(u*2);
    const y=.254+.617*stand+.012*cos(2*u-.65)*walk+.006*cos(age*2.45);
    const ox=-.068*lean, oz=.021*sin(u)*walk;
    const dip=(a,b,c,d)=>ramp(t,a,b)-ramp(t,c,d);
    const sniff=young?dip(5.45,6.33,6.61,7.45)
      :buck?.49*dip(4.6,5.85,6.21,7.45)+.69*dip(14.63,15.51,16,17.1)
      :.88*dip(2.12,2.61,2.73,3.8)+.69*dip(5.56,6.42,6.85,7.76);
    const glance=young?(1-ramp(emerge,.08,1.37))*1.29+.59*dip(1.99,2.45,2.45,3.48)
      +.41*dip(4.1,4.7,4.7,5.35)-.68*dip(11,12,12,13.26)
      :buck?.95*(1-ramp(t,2.2,3.55)+ramp(t,14.1,15.88))-.37*dip(8,8.78,9.15,10.44)
      :.26+.45*dip(3.54,4.59,4.97,5.74)-.72*dip(8.82,10.71,11.32,12.8)+.75*ramp(t,15,18.6)+.75*(1-ramp(t,.49,1.94));
    const headAngle=mix(glance+.071*sin(1.77*age),1.55-path.a,look);
    const body=v=>add([ox,y,oz],tilt(v,pitch));
    const foot=(front,side)=>{
      const off=side===1?0:.5;
      const c=phase+off+(front?.26:0), q=c-floor(c);
      const when=t+(.32-q)*stepTime;
      const anchor=tt=>{
        const pt=route(tt,span,kind);
        const [x,,z]=yaw([(front?-.445:.461)+side*(front?.047:-.055),0,.139*side],pt.a);
        return yaw([pt.x+x-path.x,.088,pt.z+z-path.z],-path.a);
      };
      const f=clamp((q-.64)/.36), lift=sin(PI*f);
      const p=blend(anchor(when),anchor(when+stepTime),S(f));
      p[1]+=(young?.115:buck?.087:.101)*walk*lift;
      return {p,lift:lift*walk};
    };
    const lengthen=ramp(emerge,.34,1.3);
    const lift=(young?0:buck?.047:.029)+.026*sin(age*2)+.012*cos(u*2)*walk+.056*lengthen-.13*lean;
    const neckBase=body([-.396,.07,0]);
    const nod=.041*cos(age*2.14)-.105*look+.033*walk*sin(u*2)-.14*ramp(emerge,0,.48)+.14*lengthen+.41*sniff;
    const pivot=add(neckBase,[-.305+.106*cos(1.5*PI+headAngle)-.214*sniff,.45+lift-.354*sniff,.155*sin(headAngle)]);
    const head=v=>add(pivot,yaw(tilt(mul(v,young?1.047:buck?1:.989),nod),headAngle));
    const blink=1-powBell((age+1.2)%3.8-.14,.062);
    const ear=sin(age*4)*.045+.37*powBell((age+.25)%4.6-.45,.105);
    return {path,stand,emerge,body,foot,neckBase,head,blink,ear,t:age,kind};
  }
  function powBell(x,w){return exp(-x*x/(w*w))}

  // Gouraud shading and per-pixel occlusion on a small transparent film.
  // Static allocations are reused across all poses.
  function brush(n) {
    const tile=typeof window==='undefined' ? new OffscreenCanvas(n,n) : document.createElement('canvas');
    tile.width=tile.height=n;
    const ctx=tile.getContext('2d'), image=ctx.createImageData(n,n), rgba=image.data;
    const zbuf=new Float32Array(n*n), grain=new Int8Array(n*n);
    for(let i=0;i<grain.length;i++)grain[i]=((i*1493%307)*.031-5)+(Math.random()-.5)*10;
    const x=new Float32Array(4400),y=new Float32Array(4400),z=new Float32Array(4400);
    const red=new Float32Array(4400),green=new Float32Array(4400),blue=new Float32Array(4400);
    const size=n/2.54, base=n*.884;
    let ca,sa,feather=0;
    function soften(v){feather=v*size}
    const dy=.111, dz=Math.sqrt(1-dy*dy);
    function begin(a) {
      ca=cos(a);sa=sin(a);
      rgba.fill(0);zbuf.fill(-10000);
    }
    function triangle(a,b,c) {
      const ax=x[a],ay=y[a],bx=x[b],by=y[b],cx=x[c],cy=y[c];
      const x0=max(0,Math.ceil(min(ax,bx,cx))),x1=min(n-1,floor(max(ax,bx,cx)));
      const y0=max(0,Math.ceil(min(ay,by,cy))),y1=min(n-1,floor(max(ay,by,cy)));
      if(x0>x1||y0>y1)return;
      const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
      if(abs(det)<.001)return;
      const ux=(cy-ay)/det,uy=(ax-cx)/det,vx=(ay-by)/det,vy=(bx-ax)/det;
      const z0=z[a],zu=z[b]-z0,zv=z[c]-z0;
      for(let j=y0;j<=y1;j++){
        let u=(x0-ax)*ux+(j-ay)*uy, v=(x0-ax)*vx+(j-ay)*vy;
        for(let i=x0,idx=j*n+i;i<=x1;i++,idx++,u+=ux,v+=vx){
          const f=1-u-v;
          if(u<-.0001||v<-.0001||f<-.0001)continue;
          const depth=z0+zu*u+zv*v;
          if(depth<=zbuf[idx])continue;
          // Soften the coat along overlapping shoulder and hip surfaces.
          const k=idx*4, t=feather ? min(1,(depth-zbuf[idx])/feather) : 1;
          zbuf[idx]=depth;
          rgba[k]=mix(rgba[k],red[a]*f+red[b]*u+red[c]*v,t);
          rgba[k+1]=mix(rgba[k+1],green[a]*f+green[b]*u+green[c]*v,t);
          rgba[k+2]=mix(rgba[k+2],blue[a]*f+blue[b]*u+blue[c]*v,t);
          rgba[k+3]=255;
        }
      }
    }
    function grid(rows,cols,make,unlit=false) {
      const stride=cols+1,N=(rows+1)*stride;
      for(let i=0,k=0;i<=rows;i++){
        const section=make(i/rows,i);
        for(let j=0;j<=cols;j++,k++){
          const [v,color]=section(j*tau/cols,j);
          const X=ca*v[0]+sa*v[2],Z=ca*v[2]-sa*v[0];
          x[k]=n*.5+size*X;
          y[k]=base-size*(dz*v[1]-dy*Z);
          z[k]=size*(dy*v[1]+dz*Z);
          red[k]=color[0];green[k]=color[1];blue[k]=color[2];
        }
      }
      if(!unlit)for(let i=0;i<N;i++){
        const j=i%stride, l=j===0?i+cols-1:i-1, r=j===cols?i-cols+1:i+1;
        const a=i<stride?i:i-stride,b=i>=N-stride?i:i+stride;
        const ux=x[r]-x[l],uy=y[r]-y[l],uz=z[r]-z[l];
        const vx=x[b]-x[a],vy=y[b]-y[a],vz=z[b]-z[a];
        const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
        const f=(nz<0?-1:1)/sqrt(nx*nx+ny*ny+nz*nz+1e-10);
        const lambert=clamp((-.51*nx-.63*ny+.59*nz)*f);
        const rim=powBell(nz*f,.22);
        const light=.78+.291*lambert-.078*rim;
        red[i]*=light+.024;green[i]*=light;blue[i]*=light-.012;
      }
      for(let i=0;i<rows;i++)for(let j=0,q=i*stride;j<cols;j++,q++){
        triangle(q,q+stride,q+1);triangle(q+1,q+stride,q+stride+1);
      }
    }
    function finish(){
      for(let i=n;i<zbuf.length-n;i++)if(zbuf[i]>-9999){
        const k=i*4,d=zbuf[i]-min(zbuf[i+1],zbuf[i-1],zbuf[i+n],zbuf[i-n]);
        const ink=d>size*.079?.67:1;
        const fx=grain[i]*1.23+(grain[i+n]+grain[i-n])*.56;
        rgba[k]=rgba[k]*ink+fx;rgba[k+1]=rgba[k+1]*ink+fx;rgba[k+2]=rgba[k+2]*ink+fx;
      }
      ctx.putImageData(image,0,0);
      return tile;
    }
    return {begin,grid,finish,soften};
  }

  // A loft interpolates the sections of each anatomical form. Profiles
  // carry a centre and two radii; body, neck and head have distinct contours.
  function profile(p,u){
    const k=u*(p.length-1), j=min(p.length-2,floor(k)), f=k-j;
    const a=p[max(j-1,0)],b=p[j],c=p[j+1],d=p[min(j+2,p.length-1)];
    return b.map((v,i)=>v+.5*f*(c[i]-a[i]+f*(2*a[i]-5*v+4*c[i]-d[i]+f*(-a[i]+3*v-3*c[i]+d[i]))));
  }
  const barrel=[
    [-.634,.025,.01,.01],[-.606,.01,.13,.107],[-.521,.004,.230,.173],
    [-.392,-.007,.268,.201],[-.246,-.009,.261,.214],[-.063,-.008,.256,.215],
    [.12,.002,.232,.188],[.259,.025,.214,.181],[.407,.013,.246,.211],
    [.53,.012,.212,.179],[.61,.009,.149,.139],[.647,.02,.072,.067],[.657,.027,.012,.009]
  ];
  const face=[
    [-.274,-.093,.016,.033],[-.248,-.094,.043,.059],[-.185,-.068,.062,.072],
    [-.127,-.039,.09,.099],[-.076,-.012,.127,.123],[.0,.008,.141,.133],
    [.072,.006,.12,.11],[.115,.009,.089,.093],[.141,.012,.01,.015]
  ];
  // Bind the coat and facial markings once in local coordinates. Each
  // subsequent frame only needs to move vertices and relight the surfaces.
  const patterns=new Map();
  function sculpt(brush,P){
    const {grid}=brush;
    const {body,head,t,kind}=P;
    const buck=kind==='stag',young=kind==='fawn';
    const fur=buck?[201,142,93]:young?[216,169,121]:[225,181,137];
    function skin(id,rows,cols,map,generate){
      let samples=patterns.get(id);
      if(!samples){
        samples=Array.from({length:rows+1},(_,i)=>{
          const section=generate(i/rows);
          return Array.from({length:cols+1},(_,j)=>section(j*tau/cols));
        });
        patterns.set(id,samples);
      }
      grid(rows,cols,(u,i)=>(a,j)=>{
        const pair=samples[i][j];return [map(pair[0]),pair[1]];
      });
    }
    function oval(map,x,y,z,rx,ry,rz,color,cols=12,rows=8,fixed=false) {
      grid(rows,cols,u=>{
        const a=PI*(u-.5),f=cos(a);
        return b=>[map([x+rx*f*cos(b),y+ry*sin(a),z+rz*f*sin(b)]),color];
      },fixed);
    }
    function tube(list,paint,cols=12,res=2) {
      const sections=(list.length-1)*res;
      grid(sections,cols,u=>{
        const [x,y,z,rx,rz]=profile(list,u);
        const f=unit(sub(profile(list,min(1,u+.01)),profile(list,max(0,u-.01))));
        const r=unit(cross(f,abs(f[2])<.94?[0,0,1]:[1,0,0])), s=cross(r,f);
        return a=>{
          const co=cos(a),si=sin(a);
          const p=add([x,y,z],add(mul(r,rx*co),mul(s,rz*si)));
          return [p,typeof paint==='function'?paint(u,co,si):paint];
        };
      });
    }
    const knot=(v,rx,rz=rx)=>[...v,rx,rz];

    skin(kind,77,55,body,u=>{
      const [x,y,ry,rz]=profile(barrel,u);
      return a=>{
        const q=cos(a), Y=y+ry*q*(buck?1.055:young?.95:.929);
        let col=blend(ivory,fur,ramp(q,-.81,.18)*(1-.87*ramp(x,-.39,-.615)));
        col=blend(col,umber,(.28+.19*powBell(x,.44))*ramp(q,.73,1));
        col=blend(col,ivory,ramp(x,.52,.64)*ramp(q,.65,-.08));
        // Three offset rows of softly edged white dapples wrap the flanks.
        if(x>-.39 && x<.56 && q>-.18 && q<.99){
          let d=0;
          for(let row=0;row<3;row++){
            const fx=x*(young?9.6:10.6)+row*.47, j=Math.round(fx);
            const X=fx-j+.105*cos(row*7+j*12.5+1.6*j);
            const Y0=(q-.805+row*.403+.056*sin(j*9.2+row*6.1))*.314;
            const radius=(young?.023:.02)+.005*sin(1.25*j+row*2);
            d=max(d,clamp(1.58-(X*X*.011+Y0*Y0)/(radius*radius)));
          }
          col=blend(col,ivory,.9*d);
        }
        return [[x,Y,sin(a)*rz],col];
      };
    });
    const base=P.neckBase, top=head([.012,-.05,0]);
    brush.soften(.042);
    tube([knot(body([-.45,-.16,0]),.112),knot(base,buck?.244:.213,buck?.194:.176),
          knot(add(blend(base,top,.36),[-.037,0,0]),buck?.185:.159,buck?.16:.135),
          knot(blend(base,top,.75),buck?.129:.114,buck?.108:.096),knot(top,.12,.1),knot(head([.015,.052,0]),.066)],
      (u,co,si)=>blend(ivory,fur,ramp(co,-.62,.97)*.89),26,4);
    brush.soften(0);
    // White, moving tail.
    const sw=.06*sin(t*2.75)+.22*powBell((t+.6)%3.24-.75,.13);
    tube([knot(body([.52,.129,0]),.043),knot(body([.629,.106,sw*.23]),.073,.053),
          knot(body([.683,.037+sw*.22,sw*.47]),.051,.047),knot(body([.67,-.062+sw*.56,sw*.69]),.006)],
      (u,v)=>blend(ivory,fur,ramp(u,.76,.05)*.69));
    skin(kind+'-face',32,32,head,u=>{
      const [x,y,ry,rz]=profile(face,u);
      return a=>{
        const co=cos(a), yy=y+co*ry;
        let col=blend(ivory,fur,ramp(co,-.8,.76));
        col=blend(col,umber,.36*ramp(co,.4,.91));
        col=blend(col,ivory,ramp(x,-.20,-.27)*.55);
        return [[x,yy,sin(a)*rz],col];
      };
    });
    oval(head,-.262,-.083,0,.028,.03,.055,brown);
    oval(head,-.27,-.072,0,.019,.013,.037,[125,86,64]);
    // Jaw, almond-shaped eyelids, tear ducts and ear interiors.
    for (const s of [-1,1]) {
      oval(head,-.281,-.077,.025*s,.009,.011,.018,dark);
      tube([knot(head([-.272,-.116,.011*s]),.002),knot(head([-.242,-.119,.05*s]),.0031),
            knot(head([-.195,-.111,.055*s]),.002),knot(head([-.175,-.10,.059*s]),.0008)],brown,6);
      const eyelid=v=>head(add([-.099,.015,s*.104],yaw(v,-s*.47)));
      const blink=max(.055,P.blink);
      oval(eyelid,0,.001,0,.049,.04*blink,.013,cream);
      oval(eyelid,-.001,.002,.009*s,.041,.027*blink,.012,dark,16,10);
      oval(eyelid,-.005,.0,.018*s,.03,.022*blink,.009,[105,66,41]);
      oval(eyelid,-.008,.003,.024*s,.02,.019*blink,.005,[24,19,19]);
      if(blink>.45)oval(eyelid,-.017,.012,.029*s,.0075,.0075,.005,white,8,5,true);
      tube([knot(eyelid([-.049,-.012,.009*s]),.0015),knot(eyelid([-.02,.023*blink,.022*s]),.004),
            knot(eyelid([.017,.027*blink,.018*s]),.0045),knot(eyelid([.049,.017*blink,.006*s]),.001)],dark,7);
      // The ear is a cupped, tapered shell with a buff rim.
      const ev=.14+s*P.ear*.16, ez=.228-s*P.ear*.025;
      grid(17,18,u=>{
        const width=.065*sin(PI*pow(u,.81))**.85;
        return a=>{
          const v=cos(a),d=sin(a),inside=ramp(-d,.36,.85)*ramp(u,.15,.44)*ramp(u,.95,.73);
          const X=.055+.077*u+width*(.67*d+.38*inside*(1-v*v))-.026*sin(PI*u);
          const Y=.064+ev*u+width*v;
          const Z=s*(.076+ez*u-width*v*.68);
          let col=blend(ivory,[194,126,111],inside*.91);
          col=blend(col,umber,.6*ramp(u,.84,1)+.16*(1-inside));
          return [head([X,Y,Z]),col];
        };
      });
      if(kind==='doe')continue;
      // The mature antlers have an arcing main beam with four tines.
      // All the tines follow head and ear motion through the turn.
      const horn=(x,y,z,r)=>knot(head([x,y,z*s]),r);
      if(buck){
        const bone=u=>blend([149,89,50],[255,214,152],.28+.72*u);
        tube([horn(.003,.105,.067,.042),horn(.039,.198,.113,.034),
              horn(.098,.244,.23,.029),horn(.134,.328,.323,.024),
              horn(.166,.469,.379,.019),horn(.148,.584,.386,.011),
              horn(.115,.659,.359,.001)],bone,12,3);
        tube([horn(.053,.204,.132,.022),horn(-.005,.273,.173,.017),
              horn(-.065,.345,.18,.009),horn(-.077,.408,.168,.001)],bone,10,3);
        tube([horn(.129,.321,.319,.017),horn(.067,.394,.39,.014),
              horn(.014,.47,.445,.011),horn(.011,.534,.451,.001)],bone,10,3);
        tube([horn(.165,.459,.377,.017),horn(.094,.512,.335,.012),
              horn(.065,.564,.288,.008),horn(.05,.601,.277,.001)],bone,10,3);
        continue;
      }
      tube([horn(-.003,.099,.063,.029),horn(.006,.17,.092,.019),horn(.047,.245,.139,.014),
        horn(.052,.318,.153,.01),horn(.029,.378,.164,.001)],(u)=>blend([154,99,60],gold,u),10,3);
      tube([horn(.037,.218,.119,.013),horn(-.01,.264,.157,.009),horn(-.036,.327,.176,.001)],gold,9,3);
      tube([horn(.049,.282,.144,.011),horn(.089,.32,.18,.008),horn(.105,.35,.19,.001)],gold,8);
    }
    // The carpus bends towards the chest, the hock in the opposite
    // direction. Use the law of cosines for each weight-bearing chain.
    function bend(a,b,l1,l2,sign){
      const d=sub(b,a), D=max(.001,hypot(...d)), f=(D*D+l1*l1-l2*l2)/(2*D);
      const h=sqrt(max(0,l1*l1-f*f))*sign;
      return add(blend(a,b,clamp(f/D)),mul(unit([-d[1],d[0],0]),h));
    }
    for (const side of [-1,1])for(const front of [false,true]){
      const c=P.foot(front,side), e=P.emerge-(side===1?.13:0);
      const unfold=front?ramp(e,.84,1.88):ramp(e,.24,1.28);
      const z=side*.141;
      const hoof=blend([front?-.345:.17,.048,z],c.p,unfold);
      hoof[1]+=(front?.066:.021)*sin(PI*unfold);
      const step=c.lift;
      const joint=body([front?-.416:.406,.037,z*.655]);
      const j1=body([front?-.401:.263,front?-.165:-.195,z]);
      j1[0]+=(hoof[0]-((front?-.445:.461)+side*(front?.047:-.055)))*.39*P.stand;
      j1[1]+=(front?.046:.076)*step;
      const j2=bend(j1,hoof,front?.314:.329,front?.309:.333,front?-1:1);
      const elbow=blend([front?-.366:.164,.107,z],j1,ramp(e,front?.69:.31,front?1.72:1.29));
      const knee=blend([front?-.663:.467,.061,z],j2,unfold);
      knee[1]=max(.052,knee[1]);
      const coat=(u,co)=>blend(cream,fur,clamp((front?.8:1.04)-.67*u+.26*co));
      brush.soften(.054);
      tube([knot(body([front?-.39:.42,.165,z*.6]),.061),
            knot(joint,front?.137:.172,front?.091:.11),
            knot(blend(joint,elbow,.62),front?.091:.124,front?.079:.088),
            knot(elbow,front?.057:.087,front?.053:.064),
            knot(blend(elbow,knee,.5),front?.043:.053,.04),
            knot(knee,.036,.035)],coat,14,3);
      brush.soften(0);
      tube([knot(blend(elbow,knee,.9),.03),knot(knee,.038),knot(blend(knee,hoof,.28),.026),
            knot(blend(knee,hoof,.82),.021),knot(hoof,.03)],(u,v)=>blend(cream,fur,.46+.28*v),10);
      const curl=(1-unfold)*1.23+step*.87;
      const toe=add(hoof,[.043*sin(curl),-.052*cos(curl),0]);
      toe[1]=max(.036,toe[1]);
      tube([knot(hoof,.026),knot(toe,.024)],cream,9);
      const hoofSpace=v=>add(toe,tilt(v,curl));
      oval(hoofSpace,-.017,-.004,0,.052,.031,.036,[81,53,42],10,6);
    }
  }

  // Each deer has its own gait clock, armature and depth buffer. They
  // follow separate lanes, with different speeds over the same 25 seconds.
  const cast=[
    {kind:'stag',speed:1.095,delay:4.87,age:2.11,width:.198,height:.161,home:.339,depth:.686,travel:.172},
    {kind:'doe',speed:.872,delay:3.07,age:5.13,width:.18,height:.148,home:.148,depth:.489,travel:.201},
    {kind:'fawn',speed:1,delay:1.8,age:0,width:.165,height:.137,home:.055,depth:0,travel:.308}
  ];
  // Draw the models off the UI thread where supported. At most one
  // pending frame per animal, so slower devices skip stale poses.
  if(typeof window==='undefined'){
    const films=new Map();
    self.onmessage=({data:{size,args}})=>{
      const kind=args[3];
      if(!films.has(kind))films.set(kind,brush(size));
      const film=films.get(kind), model=pose(...args);
      film.begin(model.path.a);sculpt(film,model);
      const image=film.finish().transferToImageBitmap();
      self.postMessage({kind,image},[image]);
    };
    return;
  }
  const script=document.currentScript?.src;
  function compositor(){
    const pending=new Map();
    let worker;
    if(script && typeof Worker!=='undefined' && typeof OffscreenCanvas!=='undefined'
       && OffscreenCanvas.prototype.transferToImageBitmap){
      try {
        worker=new Worker(script);
        worker.onmessage=({data:{kind,image}})=>{
          const done=pending.get(kind);pending.delete(kind);
          if(done)done(image);else image.close();
        };
        worker.onerror=()=>{
          worker.terminate();worker=null;
          for(const done of pending.values())done(null);
          pending.clear();
        };
      } catch(e){worker=null;}
    }
    return (size,args,done)=>{
      if(!worker)return false;
      if(!pending.has(args[3])){
        pending.set(args[3],done);
        worker.postMessage({size,args});
      }
      return true;
    };
  }
  function deer(config,submit) {
    const {kind,speed,delay,home,depth,travel}=config, young=kind==='fawn';
    let atlas, frame, started=false, clock=young?0:2.1, wait=delay, flash=0;
    let x=0,y=0,hit=null,layer=null,p,age=config.age;
    function draw(g,stage,dt,reduce,alpha) {
      const {w,h,dpr}=stage, range=min(w,1.14*h);
      if(dt>0){
        wait-=dt;flash=max(0,flash-dt);
        if(!reduce && wait<=0 && !started)started=true;
        if(!reduce || started)age+=dt;
        if(started)clock+=dt*speed;
        if(clock>=period){clock=0;started=false;wait=25-period/speed;}
      }
      const size=min(w*config.width,h*config.height);
      const span=min(young?2.5:1.75,range*travel/size);
      const fps=started?(young?30:24):10;
      const key=floor(age*fps)+':'+w+':'+h+':'+started;
      if(key!==frame){
        const resolution=min(496,max(268,Math.round(size*dpr*3.04)));
        const glance=.92*sin(PI*clamp(flash/1.4))**2;
        const args=[clock,span,glance,kind,age];
        const complete=image=>{
          if(!image){frame=null;return;}
          if(layer && layer!==image && layer.close)layer.close();
          p=pose(...args);layer=image;frame=key;
        };
        // Paint a first frame right away, including on file:// and on
        // browsers without a transferable 2D canvas.
        if(!layer || !submit(resolution,args,complete)){
          if(!atlas)atlas=brush(resolution);
          p=pose(...args);
          atlas.begin(p.path.a);sculpt(atlas,p);
          complete(atlas.finish());
        }
      }
      const path=p.path, stand=p.stand, k=size*(1+path.z*.06);
      x=w*.5+range*home+size*path.x+stage.pan*range*depth*.014;
      y=stage.ground+size*(.111*path.z-depth+.028*depth*stage.elevation);
      const face=yaw(p.head([-.09,.02,0]),path.a);
      hit=[x+k*face[0],y-k*(face[1]-.111*face[2]),k,stand,abs(cos(path.a))];
      const shade=(dx,dy,rx,ry,opacity)=>{
        g.save();g.globalAlpha=opacity*alpha;
        g.translate(x+dx*k,y+dy*k);g.scale(rx*k,ry*k);
        const wash=g.createRadialGradient(0,0,0,0,0,1);
        wash.addColorStop(0,'#2b1009');wash.addColorStop(.58,'#39190e70');wash.addColorStop(1,'#48230c00');
        g.fillStyle=wash;g.fillRect(-1,-1,2,2);g.restore();
      };
      const side=abs(cos(path.a));
      shade(.067,-.015,.48+side*.51,.115,.34-.13*stand);
      if(stand<1)shade(0,-.02,.78,.073,.53*(1-stand));
      if(stand>.03){
        for(const front of [false,true]) for(const side of [-1,1]){
          const contact=p.foot(front,side),v=yaw(contact.p,path.a);
          shade(v[0],v[2]*.111,.112,.032,.63*stand*(1-contact.lift*.94));
        }
      }
      const dim=2.54*k;
      g.save();g.globalAlpha=alpha;
      g.drawImage(layer,x-dim*.5,y-dim*.884,dim,dim);
      g.restore();
    }
    function score(px,py){
      if(!hit)return -1;
      const [hx,hy,k,stand,side]=hit;
      const head=hypot(px-hx,py-hy)/max(19,.42*k);
      const body=hypot((px-x)/(k*(.39+.37*side)),(py-y+k*(.26+.606*stand))/(k*.43));
      if(head<1)return 3-head;
      if(body<1)return 2-body;
      return abs(px-x)<k*(.33+.24*side) && py>y-k*stand && py<y+.07*k ? 0 : -1;
    }
    function wake(){
      if(!started){started=true;wait=0;}
      else flash=1.4;
    }
    return {draw,wake,score};
  }
  function install(){
    const submit=compositor(), herd=cast.map(c=>deer(c,submit));
    let last=-1;
    function draw(g,stage,active,reduce,alpha,sleigh) {
      const dt=last<0||!active?0:min(.165,max(0,stage.time-last));
      last=stage.time;
      herd[0].draw(g,stage,dt,reduce,alpha);
      sleigh();
      herd[1].draw(g,stage,dt,reduce,alpha);
      herd[2].draw(g,stage,dt,reduce,alpha);
    }
    function wake(x,y){
      let target=null,best=-1;
      for(const member of herd){
        const value=member.score(x,y);
        if(value>=0 && value>=best){target=member;best=value;}
      }
      if(!target)return false;
      target.wake();
      return true;
    }
    return {draw,wake};
  }
  window.SilkFawn={install};
})();
