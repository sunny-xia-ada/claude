// English edition only (english.html): a copy of gongbi.js with the painted title in English.
/* Winter album. The painting and its video use one canvas. Branches,
 * lights and hanging keepsakes move in the same 3-D space as app.js. */
(() => {
  'use strict';
  const TAU = 2 * Math.PI, { sin, cos, min, max, abs, pow, floor, sqrt } = Math;
  const clamp = t => max(0, min(1, t));
  const smooth = t => (t = clamp(t), t*t*(3-2*t));
  const rng = seed => () => (seed = seed*16807 % 2147483647) / 2147483647;
  function surface(w,h) {
    const c = document.createElement('canvas');
    c.width = Math.round(w); c.height = Math.round(h);
    return c.getContext('2d');
  }
  function load(url) {
    const im = new Image();
    im.src = url;
    return im;
  }
  const fauna = load('plum-deer.webp'), evergreen = load('pine-knot.webp');
  // Keep just the gold vehicle from the original sprite on this layer.
  // The open spaces beneath its seat allow moving legs to show through.
  const carriage=load('stag-sleigh.webp');
  // The airborne team has its own fine-line painting. Let the tree load first.
  const flightArt=new Image();
  flightArt.fetchPriority='low';
  flightArt.src='sleigh-gongbi.webp';
  const outline=new Path2D(
    'M414 984 C420 928 478 911 517 959 L535 974 Q599 932 693 921 C772 881 742 719 844 704 '+
    'C921 695 948 706 1003 644 Q1090 548 1182 588 L1244 592 L1244 1236 L455 1236 L451 1062 '+
    'L510 1005 L480 980 Q467 985 479 1005 Q450 1033 414 1012 Z '+
    'M632 1044 L562 1019 Q479 1064 534 1146 Q564 1181 624 1171 Z '+
    'M665 1093 Q701 1057 740 1084 Q765 1090 762 1154 L663 1166 Z '+
    'M812 1091 L823 1072 L889 1060 Q924 1065 914 1130 L809 1147 Z '+
    'M952 1063 L976 1040 L1044 1037 L1062 1027 Q1106 1047 1100 1102 L951 1122 Z');
  function paintSleigh(g,x,base,size,opacity){
    if(!carriage.naturalWidth)return;
    g.save();g.globalAlpha=opacity;
    g.translate(x-size*.65,base-size*.976);g.scale(size/1254,size/1254);
    g.clip(outline,'evenodd');g.drawImage(carriage,0,0,1254,1254);g.restore();
  }
  let wakeRequest=null;
  function piece(im, x, y, w, h, scale = 1) {
    const p = surface(w*scale,h*scale);
    p.imageSmoothingQuality = 'high';
    p.drawImage(im,x,y,w,h,0,0,p.canvas.width,p.canvas.height);
    return p.canvas;
  }
  // Translucent silk ground with layered ink washes, warp and weft.
  function silk(w,h) {
    const p = surface(w,h), d = p.createImageData(w,h), pix = d.data;
    const r = rng(913), ink = new Float32Array(w*h);
    function wash(sx,sy,strength) {
      const cols = Math.ceil(w/sx)+2, rows = Math.ceil(h/sy)+2;
      const f = Float32Array.from({length:cols*rows},()=>r()-0.5);
      const ix = new Int32Array(w), fx = new Float32Array(w);
      for(let x=0;x<w;x++){ix[x]=floor(x/sx);fx[x]=smooth(x/sx-ix[x]);}
      for(let y=0, k=0;y<h;y++){
        const j=floor(y/sy), t=smooth(y/sy-j);
        for(let x=0;x<w;x++,k++){
          const a=j*cols+ix[x], b=a+cols, u=fx[x];
          ink[k]+=strength*((1-t)*(f[a]+u*(f[a+1]-f[a]))+t*(f[b]+u*(f[b+1]-f[b])));
        }
      }
    }
    const u=h/1100;
    for(const [sz,a] of [[176,27],[80,18],[33,12],[14,10],[6,8],[2,7]]) wash(max(sz*u,1),max(sz*u,1),a);
    wash(max(3*u,1),h*0.21,8);
    wash(w*0.14,max(7*u,1),5);
    const warp=Float32Array.from({length:w},(_,x)=>(r()-.5)*5+1.8*sin(x*2.55));
    for(let y=0,i=0;y<h;y++){
      const v=y/h, row=(r()-.5)*5 + 1.4*sin(y*3);
      for(let x=0;x<w;x++,i++){
        const xx=x/w-.46, k=i*4, off=xx*xx*1.5+(v-.54)**2;
        const n=ink[i]+(r()-.5)*13+warp[x]+row - 46*off + 12*v;
        pix[k]=151+n; pix[k+1]=116+n*.94; pix[k+2]=94+n*.85; pix[k+3]=255;
      }
    }
    p.putImageData(d,0,0);
    // Broken edges of old folds, not a repeating wallpaper pattern.
    for(let i=0;i<27;i++){
      const x=r()*w, y=r()*h, a=r()*h*.52;
      p.fillStyle=i%3?'rgba(53,28,16,.065)':'rgba(255,226,181,.07)';
      p.fillRect(x,y,1+r()*2*u,a);p.fillRect(x+3*u,y-a*.22,.8,a*.86);
    }
    for(let i=0;i<1800;i++){
      const x=r()*w,y=r()*h;
      p.fillStyle=i%5?'rgba(56,38,27,.13)':'rgba(248,211,154,.27)';
      p.fillRect(x,y,.4+r()*1.7*u,1+r()*2*u);
    }
    return p.canvas;
  }
  function flare(star) {
    const p=surface(128,128);p.translate(64,64);
    const f=p.createRadialGradient(0,0,0,0,0,64);
    for(const [k,v] of [[0,'#fffffa'],[.09,'#fffdeb'],[.14,'#fff6cddd'],[.26,'#ffe59477'],[.5,'#ffcf6233'],[1,'#ffc54a00']])f.addColorStop(k,v);
    p.fillStyle=f;p.fillRect(-64,-64,128,128);
    if(star)for(let i=0;i<8;i++){
      p.rotate(Math.PI/4);
      p.fillStyle=i%2?'#fff9dcf5':'#fff2bba0';
      p.beginPath();p.moveTo(-3.4,0);p.lineTo(0,i%2?-57:-35);p.lineTo(3.4,0);p.fill();
    }
    return p.canvas;
  }
  const gleam=flare(true), bulb=flare(false);
  // Change pigment on the two sprigs only. Fine outlines and gilt highlights
  // stay intact. Work is done once per palette change, never in the frame loop.
  function pigment(c,key) {
    const p=c.getContext('2d'), im=p.getImageData(0,0,c.width,c.height), a=im.data;
    const lut={
      pine:[[24,30,27],[89,94,78],[249,234,208]],
      jade:[[8,29,32],[53,121,110],[232,239,204]],
      snow:[[42,53,54],[157,170,165],[255,249,232]],
      peach:[[82,32,31],[191,106,107],[255,233,205]]
    };
    const [lo,mid,hi]=lut[key]||lut.pine;
    for(let i=0;i<a.length;i+=4)if(a[i+3]){
      const z=(a[i]*.29+a[i+1]*.58+a[i+2]*.13)/255, light=clamp((z-.39)/.52);
      for(let j=0;j<3;j++){
        const t=z<.39?lo[j]+(mid[j]-lo[j])*clamp((z-.13)/.26):mid[j]+(hi[j]-mid[j])*light;
        a[i+j]=t*.9+a[i+j]*.1;
      }
    }
    p.putImageData(im,0,0);return c;
  }
  // Polar whorls. Each arm bears a different number of shoots, including
  // small upright shoots between tiers to soften the silhouette as it turns.
  function grow() {
    const r=rng(1529), leaves=[], lamps=[];
    function sprig(a,y,rad,h,angle,depth){
      leaves.push({a,y,rad,h,angle,depth,n:r(),img:r()>.5?0:1});
    }
    for(let k=0;k<10;k++){
      const t=k/10, n=13-k, y0=-3.55+t*8.35, radius=3.88*pow(1-t,1.04);
      const offset=k*2.39996+r()*.15;
      for(let j=0;j<n;j++){
        const a=offset+(j+(r()-.5)*.42)*TAU/n;
        const len=radius*(.91+.17*r()), yy=y0+(r()-.5)*.53;
        const m=2+Math.round(len*1.13), up=.22+r()*.52+t*.44;
        for(let z=0;z<m;z++){
          const f=(z+.35)/m, root=len*f, lift=(f*f-.75*f)*.52;
          const sy=yy+lift+.28*(r()-.5);
          const h=(1.08+r()*.55)*(1-.24*t)*(1-.12*f);
          const aa=a+(r()-.5)*.46;
          sprig(aa,sy,root,h,1.64-up+(r()-.5)*.8,f);
          if(z===m-1 || r()<.25) sprig(aa+.14,sy-.18,root-.15,h*.76,1.72-up+r()*.66,f);
          for(let l=0;l<4;l++) {
            const bright=r();
            lamps.push({a:aa+(r()-.5)*.48,rad:root+h*(.05+r()*.63),y:sy+h*(r()*.91-.18),
              seed:r(),size:.011+pow(r(),2)*.021, bright});
          }
        }
      }
    }
    sprig(0,4.12,0,1.15,0,1);
    const dust=Array.from({length:110},()=>[r(),r(),r(),r()]);
    return {leaves,lamps,dust};
  }
  function init() {
    const g=surface(1,1), cv=g.canvas, world=grow();
    let w=1,h=1,dpr=1, paper, plum, presents, pine, knot, drop, palette;
    let cx,cy,unit,distance,compression;
    const proj=new THREE.Vector3(), herd=window.SilkFawn.install();
    let floorY=0,pan=0,panTarget=0,elevation=0,elevationTarget=0;
    let down=null, canWake=false;
    const giftZones=[];
    const stage=document.getElementById('stage');
    function parallax(e) {
      panTarget=clamp(e.clientX/w)*2-1;
      elevationTarget=clamp(e.clientY/h)*2-1;
    }
    stage.addEventListener('pointerdown',e=>{
      down=[e.clientX,e.clientY]; wakeRequest=null;
      parallax(e);
    });
    stage.addEventListener('pointermove',parallax);
    function settle(){panTarget=elevationTarget=0;down=null}
    stage.addEventListener('pointerleave',settle);
    stage.addEventListener('pointercancel',settle);
    stage.addEventListener('pointerup',e=>{
      if(down && canWake && Math.hypot(e.clientX-down[0],e.clientY-down[1])<6){
        const nx=e.clientX/w*2-1,ny=1-e.clientY/h*2;
        if(!giftZones.some(([x,y])=>Math.hypot(nx-x,(ny-y)*.8)<.16))
          wakeRequest=()=>herd.wake(e.clientX,e.clientY);
      }
      settle();
    },true);
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    function setSize(W,H) {
      w=W; h=H;
      const controls=document.querySelector('.tools').getBoundingClientRect().height || 0;
      floorY=min(h*.9,h-controls+(h>580?3:-5));
      const Wp=Math.round(w*dpr), Hp=Math.round(h*dpr);
      if(cv.width===Wp && cv.height===Hp && paper)return;
      cv.width=Wp;cv.height=Hp;
      const sc=min(1,1920/max(Wp,Hp));
      paper=silk(Math.round(Wp*sc),Math.round(Hp*sc));
    }
    function compose(camera,group,mix) {
      // Use one off-axis camera for the ink, the cards and the pointer rays.

      const k=smooth(mix);
      pan+=(panTarget-pan)*.111;
      elevation+=(elevationTarget-elevation)*.111;
      if(media.matches)pan=elevation=0;
      cx=w/2-(min(w*.115,h*.11)-pan*min(h,w)*.012)*(1-k);
      cy=h*(.441+k*.045+elevation*.006*(1-k));
      unit=min(.067*h,.14*w);
      compression=min(1,.076*w/unit);
      distance=h/(2*Math.tan(Math.PI/8)*unit);
      camera.position.set(0,0,distance);camera.lookAt(0,0,0);
      camera.setViewOffset(w,h,w/2-cx,h/2-cy,w,h);
      camera.updateMatrixWorld();
      group.position.y=0; group.scale.set(compression+(1-compression)*k,1,compression+(1-compression)*k);
    }
    function assets(theme) {
      if(!plum && fauna.naturalWidth) {
        plum=[piece(fauna,0,0,604,625),piece(fauna,666,0,588,633)];
        presents=piece(fauna,0,737,638,483);
      }
      if(palette!==theme && evergreen.naturalWidth) {
        // Prelight six values of the same brushwork. Each twig moves
        // from the cool shadow side of the crown into the warm key light.
        pine=[0,627].map(x=>{
          const source=pigment(piece(evergreen,x,0,627,556,.44),theme);
          return Array.from({length:6},(_,j)=>{
            const f=surface(source.width,source.height);
            f.drawImage(source,0,0);
            const im=f.getImageData(0,0,source.width,source.height),a=im.data;
            for(let i=0;i<a.length;i+=4){
              const v=1-(i/4/source.width|0)/source.height;
              const amount=.47+.096*j+.18*v+.155*smooth((v-.54)*2.3);
              a[i]=a[i]*amount+.82*j;
              a[i+1]=a[i+1]*amount+1.95;
              a[i+2]=a[i+2]*amount+3.7;
            }
            f.putImageData(im,0,0);return f.canvas;
          });
        });
        knot=piece(evergreen,155,558,344,690,.65);
        drop=piece(evergreen,828,580,204,590,.6);
        palette=theme;
      }
    }
    function stamp(img,x,y,width,height,alpha=1) {
      if(width<=0 || height<=0 || alpha<=0)return;
      g.globalAlpha=clamp(alpha);
      g.drawImage(img,x-width*.5,y-height*.5,width,height);
    }
    function bed(time,mix,night) {
      g.globalAlpha=1;g.drawImage(paper,0,0,w,h);
      const dusk=max(night*.82,mix*.75);
      if(dusk>0) {
        const f=g.createLinearGradient(0,0,0,h);
        f.addColorStop(0,'#111820');f.addColorStop(.62,'#302b34');f.addColorStop(1,'#573e31');
        g.globalAlpha=dusk;g.fillStyle=f;g.fillRect(0,0,w,h);
      }
      if(plum){
        const l=min(w*.315,h*.33), r=min(w*.355,h*(w/h<1.23?.254:.366));
        stamp(plum[0],l*(.455-pan*.036),l*(.45-elevation*.031),l,l*1.035,1-dusk*.65);
        stamp(plum[1],w-r*(.475+pan*.036),r*(.505-elevation*.028),r,r*1.073,1-dusk*.65);
      }
      const u=min(w,h);
      for(const [a,b,c,d] of world.dust) {
        let x=w*a+sin(.46*time+TAU*d)*u*.018;
        const y=h*((b+time*(.008+c*.019))%1);
        const s=(.6+u*.0018*d)*(.6+.4*c);
        g.globalAlpha=(.2+.38*d)*(.74+sin(c*89+time)*.24);
        if(d<.12){
          g.fillStyle='#ffdcce';
          g.beginPath();g.ellipse(x,y,s*2.4,s*(.3+abs(sin(time*.9+c*52))),time*.56+b*16,0,TAU);g.fill();
        }else{
          g.fillStyle='#ffefc7';g.fillRect(x,y,s,s*1.15);
        }
      }
      g.globalAlpha=1;
    }

    function canopy(time,spin,opening,mix,gal) {
      const k=smooth(mix), u=unit, r=compression, strength=1-smooth(mix*1.32);
      const fade=smooth(opening*2.8);
      if(strength>0){
        const wt=u*r;
        const halo=g.createRadialGradient(cx,cy,0,cx,cy,5.9*u);
        halo.addColorStop(0,'#ffd3837a');halo.addColorStop(.58,'#ffdd9c35');halo.addColorStop(1,'#ffdeae00');
        g.save();g.translate(cx,cy);g.scale(r,1);g.translate(-cx,-cy);
        g.globalAlpha=strength*fade;g.fillStyle=halo;g.fillRect(cx-6*u,cy-6*u,12*u,12*u);g.restore();
        g.save();g.translate(cx,cy);g.scale(wt,u);
        g.globalAlpha=strength*fade;
        // Ink strokes in the exposed trunk.
        for(let j=0;j<21;j++){
          g.strokeStyle=['#33281c','#4d3c2c','#382d21','#967657','#3c342a'][j%5];g.lineWidth=j%5===3?.009:.042;
          g.beginPath();g.moveTo((j-10)*.021,5.4);g.bezierCurveTo((j-10)*.01,4.56,.27+(j-10)*.018,4.36,(j-10)*.014,2.64);g.stroke();
        }
        g.restore();
        for(const b of world.leaves){
          b.side=cos(b.a-spin);b.z=sin(b.a-spin)*b.rad*r;
        }
        world.leaves.sort((a,b)=>a.z-b.z);
        const grad=smooth(opening);
        for(const b of world.leaves){
          const draw=smooth((grad*1.26-(b.y+4)*.098)*3.1);
          if(draw<.005)continue;
          const s=distance/(distance-b.z), x=cx+b.side*b.rad*wt*s, y=cy-u*b.y*s;
          const sy=b.h*s*u*(.75+.25*draw);
          const angle=b.side*b.angle+(b.n-.5)*.65;
          const lit=.26+.27*sin(b.a-spin)+.385*b.depth-.215*b.side+.12*b.n;
          const value=min(5,max(0,Math.round(5*lit)));
          const c=cos(angle),sn=sin(angle), p=sy*.85*r*(.85+.3*b.n);
          const opacity=strength*draw*(.82+.18*b.n);
          g.setTransform(c*dpr,sn*dpr,-sn*dpr,c*dpr,x*dpr,y*dpr);
          g.globalAlpha=opacity;
          if(pine)g.drawImage(pine[b.img][value],-p*.5,-sy*.94,p,sy);
          else {
            g.fillStyle='#414637';g.beginPath();g.ellipse(0,-sy*.38,p*.37,sy*.42,0,0,TAU);g.fill();
          }
        }
        g.setTransform(dpr,0,0,dpr,0,0);
      }
      const lamps=world.lamps;
      for(let i=0;i<lamps.length;i++){
        const l=lamps[i], a=l.a-spin, idx=i*3;
        const t=smooth((mix-l.seed*.17)*1.22);
        const light=smooth((opening*1.4-(l.y+4)*.099)*3);
        if(!light)continue;
        let x=cos(a)*l.rad*r, z=sin(a)*l.rad*r, y=l.y;
        if(t>0){
          const sa=sin(spin*.64+time*.047), ca=cos(spin*.64+time*.047);
          const q=min(w/unit*.035,.91);
          x+=(q*(gal[idx]*ca+gal[idx+2]*sa)-x)*t;
          z+=((gal[idx+2]*ca-gal[idx]*sa)*.6-z)*t;
          y+=(gal[idx+1]*.49-y)*t;
        }
        const s=u*distance/(distance-z);
        x=cx+s*x;y=cy-s*y;
        if(x<0||x>w||y<0||y>h)continue;
        const tw=.5+.5*cos(l.seed*451+time*(1.25+l.seed*1.9)), p=pow(tw,3);
        const op=light*(.49+.52*tw)*max(k,.17+.83*smooth(z*1.45+.45));
        const d=max(.53,s*l.size*(1+.29*p))*(1-.17*k);
        if(l.bright>.835){
          const size=d*(l.bright>.962?19:15)*(.73+.56*p);
          stamp(l.bright>.962?gleam:bulb,x,y,size,size,op);
        }
        g.globalAlpha=op; g.fillStyle=l.seed<.3?'#ffe59f':'#fffdeb';
        g.beginPath();g.ellipse(x,y,d*.86,d*(1.05+l.seed*.48),l.seed*TAU,0,TAU);g.fill();
      }
      if(strength>0){
        const y=cy-5.18*u, s=u*(1+.11*sin(time*2.4)), a=strength*smooth((opening-.66)*3.4);
        stamp(bulb,cx,y,s*1.37,s*1.37,a*.7);
        stamp(gleam,cx,y,s*.77,s*.96,a);
        g.strokeStyle='#ffedb3';g.lineWidth=max(.6,u*.017);g.globalAlpha=a*.88;
        for(let j=-3;j<=3;j++){
          const len=u*(.43+.09*cos(j*4));
          const x=cx+sin(j*.27)*len, yy=y-cos(j*.29)*len;
          g.beginPath();g.moveTo(cx,y);g.lineTo(x,yy);g.stroke();
          stamp(bulb,x,yy,u*.12,u*.12,a*.8);
        }
      }
    }
    function foreground(k,show,state) {
      const size=min(.35*h,w*.433), span=min(w,1.14*h);
      const dx=w*.5+span*.349+pan*size*.032, gx=w*.5-span*.285+pan*span*.016;
      const width=min(.46*w,.32*h);
      const ground=floorY-h*(.035-elevation*.008);
      const alpha=(1-k*.76)*show;
      for(const [x,y,r] of [[gx,ground-.026*h,width*.59],[dx,ground,size*.39]]) {
        g.save(); g.translate(x,y);g.scale(r,r*.14);
        const fill=g.createRadialGradient(0,0,0,0,0,1);
        fill.addColorStop(0,'#35180895');fill.addColorStop(1,'#36170500');
        g.globalAlpha=alpha*.67;g.fillStyle=fill;g.fillRect(-1,-1,2,2);g.restore();
      }
      if(presents)stamp(presents,gx,ground-width*.378-.018*h,width,width*.757,alpha);
      // Only taps on landed gift boxes should take priority over the deer.
      giftZones.length=0;
      for(const box of state.gifts)if(box.landed && !box.open) {
        proj.set(box.tx,box.ty+.55*box.sc,box.tz).project(state.camera);
        giftZones.push([proj.x,proj.y]);
      }
      const active=k<.05 && !state.cards.some(c=>c.g>.01) && !state.held.m
        && document.getElementById('letter').hidden;
      canWake=active && !state.fly.on;
      herd.draw(g,{w,h,dpr,time:state.time,ground:floorY,pan,elevation},active,media.matches,alpha,
        ()=>paintSleigh(g,dx,ground,size,alpha));
    }
    function inscription(k) {
      // Leave a margin for plum blossoms above and the stag's antlers below.
      const ratio=w/h, small=ratio<1.23;
      const size=min(w*.094,h*(small ? .05 : .064));
      const x=w*.5+min(.28*w,.32*h);
      const y=small?min(.273*h,max(.248*h,.347*w))-h*.028*smooth((ratio-.72)/.18):.153*h;
      if(window.XTREE_EN){latin(k,x,y-size*.4,size);credit(k);return;}
      g.save();g.globalAlpha=1-k;g.fillStyle='#ffe8b0';g.textAlign='center';g.textBaseline='middle';
      g.shadowColor='rgba(42,22,11,.43)';g.shadowBlur=2;g.shadowOffsetY=1;
      g.font=size+'px "Ma Shan Zheng","STKaiti","KaiTi",serif';
      [...'圣诞快乐'].forEach((a,j)=>g.fillText(a,x,y+j*size*1.02));
      g.shadowBlur=0;g.shadowOffsetY=0;
      const fs=size*.275, xx=x-size*.79, yy=y+size*.12;
      g.fillStyle='#fff0d2';g.font=fs+'px "Songti SC","Noto Serif CJK SC",serif';
      [...'松间灯火岁岁平安'].forEach((a,j)=>g.fillText(a,xx,yy+fs*(j*1.25+(j>=4?.41:0))));
      const sy=yy+fs*10.56;
      g.translate(xx,sy);g.rotate(-.036);
      g.fillStyle='#a33020';g.fillRect(-fs*.7,0,fs*1.4,fs*2.43);
      g.lineWidth=fs*.043;g.strokeStyle='#ffd6a8';g.strokeRect(-fs*.58,fs*.1,fs*1.16,fs*2.2);
      g.fillStyle='#ffdfb6';
      g.fillText('如',0,fs*.72);g.fillText('意',0,fs*1.72);
      g.restore();
      credit(k);
    }
    // English page: two lines of script, a quiet line under them and a small seal.
    function latin(k,x,y,size) {
      const {title,line,seal}=window.XTREE_EN.painting, {script,serif}=window.XTREE_EN;
      g.save();g.globalAlpha=1-k;g.textAlign='center';g.textBaseline='middle';
      g.shadowColor='rgba(42,22,11,.5)';g.shadowBlur=3;g.shadowOffsetY=1;
      let fs=size*1.42;g.font=fs+'px '+script;
      const room=2*(w-x-max(12,w*.03)), wide=max(...title.map(a=>g.measureText(a).width));
      if(wide>room){fs*=room/wide;g.font=fs+'px '+script;}
      g.fillStyle='#ffe8b0';
      title.forEach((a,j)=>g.fillText(a,x,y+j*fs*.98));
      g.shadowBlur=2;g.shadowOffsetY=0;
      const ls=max(12,fs*.3);let yy=y+title.length*fs*.98-fs*.16;
      g.font='italic '+ls+'px '+serif;g.fillStyle='#fff0d2';
      line.forEach((a,j)=>g.fillText(a,x,yy+j*ls*1.32));
      yy+=line.length*ls*1.32+ls*.6;
      g.shadowBlur=0;g.translate(x,yy+ls*.3);g.rotate(-.036);
      const sw=ls*2.5, sh=ls*1.85;
      g.fillStyle='#a33020';g.fillRect(-sw/2,-sh/2,sw,sh);
      g.lineWidth=ls*.055;g.strokeStyle='#ffd6a8';g.strokeRect(-sw/2+ls*.14,-sh/2+ls*.14,sw-ls*.28,sh-ls*.28);
      g.font=ls*1.12+'px '+script;g.fillStyle='#ffdfb6';g.fillText(seal,ls*.03,ls*.08);
      g.restore();
    }
    function credit(k) {
      g.save();g.globalAlpha=(1-k)*.82;g.textAlign='center';g.textBaseline='top';
      g.font=Math.max(10,Math.min(14,w*.026))+'px Georgia, serif';g.fillStyle='#fff0d2';
      g.shadowColor='rgba(42,22,11,.55)';g.shadowBlur=3;
      g.fillText('Designed and Created by Yurong & Yidan',w*.5,Math.max(62,h*.074));g.restore();
    }
    function drawMesh(m,camera,angle=0,alpha=1) {
      if(!m || !m.visible || !m.material.map || alpha<=0)return;
      const v=proj.setFromMatrixPosition(m.matrixWorld);
      const d=unit*distance/(distance-v.z);
      v.project(camera);
      const e=m.matrixWorld.elements, s=d*Math.hypot(e[0],e[1],e[2]);
      const l=m.isSprite?s:s*1.2, ht=m.isSprite?d*m.scale.y:s*1.44;
      g.save();g.translate((v.x+1)*w*.5,(1-v.y)*h*.5);
      g.rotate(-angle);
      stamp(m.material.map.image,0,m.isSprite?(m.center.y-.5)*ht:0,l,ht,alpha*m.material.opacity);
      g.restore();
    }
    function charms(state,large) {
      const {camera, cards, mix, time, photoCount,opening}=state;
      const spread=smooth(mix*2.5);
      cards.forEach((c,i)=>{
        if((c.g>.005)!==large || !c.m.material.map)return;
        const p=proj.copy(c.world),z=p.z, scale=distance/(distance-z);
        const front=smooth(z*1.74+.14);
        const alpha=max(spread,c.g,front)*smooth((opening-.5)*2);
        c.m.visible=alpha>.06;
        if(!c.m.visible)return;
        p.project(camera);
        const x=(1+p.x)*w*.5, y=(1-p.y)*h*.5;
        if(i>=photoCount && spread<1 && !large){
          const main=i===0||i===6||i===10||i===15;
          const size=unit*scale*min(1,compression*1.42)*(main?(i?1.45:1.99):(.6+(i%3)*.16));
          g.save();g.translate(x,y-size*.35);g.rotate(.046*sin(time*1.36+i*7));
          g.globalAlpha=alpha*(1-spread);g.strokeStyle='#d5b271';g.lineWidth=max(.6,unit*.013);
          g.beginPath();g.moveTo(0,-size*.31);g.lineTo(0,0);g.stroke();
          if(main && knot)stamp(knot,0,size*.45,size*.5,size,alpha*(1-spread));
          else if(drop)stamp(drop,0,size*.4,size*.32,size*.92,alpha*(1-spread));
          g.restore();
        }
        if(i<photoCount||large||spread>0)drawMesh(c.m,camera,c.roll*(1-c.g),alpha*(i<photoCount||large?1:spread));
      });
    }
    function flightAt(u) {
      // Keep the whole team in view at the nearest point, even on a tall phone.
      // Map this arc back to world space so the cards, falling gifts and trail follow it.
      const v=1-u, z=-7*v*v+22*u*v+3*u*u, scale=unit*distance/(distance-z);
      const landscape=smooth((w/h-.58)/1.05), start=.66+.19*landscape;
      const x=start+(1-2*start)*u-(1.45-start)*u**5, y=.187+(.91-.19*landscape)*u*v;
      return [(x*w-cx)/scale,(cy-y*h)/scale,z];
    }
    function paintFlight(d,t) {
      const alpha=smooth((t-.08)/.94), phase=media.matches?0:t*5.3;
      const top=-1.44-.084*sin(phase), low=.16-.097*sin(phase-1.46);
      g.save();
      g.scale(d,d);
      g.imageSmoothingQuality='high';
      g.globalAlpha=alpha;
      // The two collars are the pivots. Each red silk trace follows its own bell.
      function trace(x,y,bend) {
        g.beginPath();g.moveTo(x,y);
        g.bezierCurveTo(x*.67,y+bend,x*.26,-.39+bend,.26,-.06);
        g.lineWidth=max(.028,1.25/d);g.strokeStyle='#992e1e';g.stroke();
        g.lineWidth=max(.011,.52/d);g.strokeStyle='#ffe3a0';g.stroke();
      }
      function deer(sx,sy,sw,sh,bx,by,x,y,width,angle) {
        g.save();g.translate(x,y);g.rotate(angle);g.scale(width/sw,width/sw);
        g.drawImage(flightArt,sx,sy,sw,sh,-bx,-by,sw,sh);
        g.restore();
      }
      const lead=-3.56+.043*cos(phase), near=-2.26+.054*cos(phase-1.46);
      deer(638,0,418,352,100,215,lead,top,2.63,.043*cos(phase));
      trace(lead,top,.11+.045*sin(phase));
      deer(650,352,406,282,89,125,near,low,2.63,.051*cos(phase-1.46));
      trace(near,low,.58+.06*sin(phase-1.46));
      // Align the runners to the three original hanging points.
      g.drawImage(flightArt,0,32,638,660,0,-2.89,3.78,3.78*660/638);
      g.restore();
    }
    function effects(s) {
      const {camera,sleigh,fly,hangPhoto,hangGift,hangWish,held,gifts,sparks,mtPos,mtA}=s;
      if(s.night>0) {
        g.fillStyle='#fff7cd';
        for(let i=0;i<mtA.length;i++)if(mtA[i]>.01){
          g.globalAlpha=mtA[i]; g.fillRect(w*mtPos[3*i],h*(1-mtPos[3*i+1]),2,2);
        }
      }
      if(sparks.visible){
        const attrs=sparks.geometry.attributes, a=attrs.aAlpha.array, xyz=attrs.position.array;
        for(let i=0;i<a.length;i++)if(a[i]>.008){
          const j=i*3, z=xyz[j+2],d=unit*distance/(distance-z);
          const x=cx+xyz[j]*d,y=cy-xyz[j+1]*d,ss=d*attrs.aSize.array[i]*1.47;
          stamp(bulb,x,y,ss,ss,a[i]);
        }
      }
      if(fly.on){
        const d=unit*distance/(distance-sleigh.position.z)*sleigh.scale.x;
        proj.copy(sleigh.position).project(camera);
        g.save();g.translate((proj.x+1)*w*.5,(1-proj.y)*h*.5);
        g.rotate(-sleigh.rotation.z);
        g.lineWidth=max(.65,d*.014);
        g.strokeStyle='#ecd190';g.globalAlpha=hangPhoto.material.opacity;
        for(const m of [hangPhoto,hangWish,hangGift])if(m.visible){
          const x=m.position.x*d, end=-m.position.y+(m === hangGift ? .38 : 0);
          g.beginPath();g.moveTo(x,.85*d);g.lineTo(x,end*d);g.stroke();
        }
        if(flightArt.naturalWidth)paintFlight(d,fly.t);
        g.restore();
        for(const m of [hangPhoto,hangWish,hangGift])drawMesh(m,camera,m.rotation.z+sleigh.rotation.z);
      }
      for(const {sp,pop} of gifts){
        drawMesh(sp,camera,sp.material.rotation);drawMesh(pop,camera,pop.material.rotation);
      }
      if(held.m)drawMesh(held.m,camera);
    }
    function render(s) {
      s.scene.updateMatrixWorld();
      assets(s.theme);
      const k=smooth(s.mix),time=media.matches?0:s.time;
      g.setTransform(dpr,0,0,dpr,0,0);
      bed(time,k,s.night);
      canopy(time,s.spin,s.opening,s.mix,s.gal);
      if(k<.5)charms(s,false);
      foreground(k,smooth(s.opening*2),s);
      if(k>=.5)charms(s,false);
      // Let the inscription recede as the team passes through its column.
      const pass=s.fly.on?smooth(s.fly.t/.6)*(1-smooth((s.fly.t-5.35)/.9)):0;
      if(pass<1 && k<1)inscription(max(k,pass));
      effects(s);
      charms(s,true);
    }
    return {domElement:cv, setPixelRatio(v){dpr=v;}, setSize,compose,render,flightAt,flightArt,reduce:media.matches};
  }
  window.Gongbi={init, takeWake(){const fn=wakeRequest;wakeRequest=null;return fn;}};
})();

/* The Chinese edition opens on the painting. A personalised link still opens
 * its letter first, and the same letter can be reopened from the toolbar. */
window.Gongbi.controls=function({T,closeSheets,openGift,intro,release,fireworks,santa}) {
  const byId=id=>document.getElementById(id);
  Object.assign(T.zh,{
    scoreLabel:'配乐',sparkleVoice:'原创配乐',snowSong:'松间听雪 · 平安夜',snowVoice:'古琴与箫',candleSong:'灯影 · 圣诞树',candleVoice:'钢琴与弦乐',bellSong:'铃儿响叮当',bellVoice:'八音盒',
    read:'贺笺',scatter:'玩卡片',gather:'回到松树',color:'换色',more:'更多',photoNote:'照片仅在本机显示，不会随链接发给朋友。',addPhotos:'选择照片',photoShareNote:'链接不含照片。想分享照片效果，可以录制「只录圣诞树」视频再发送。',modelFail:'手势没加载成功，可以点「玩卡片」继续，无需摄像头。',camFail:'摄像头没打开。你仍可点「玩卡片」继续玩。',fire:'放礼花',sleigh:'唤雪橇',view:'只看画',help:'玩法',
    letter:'谨以此画，献给世界各地的华人。\n愿灯火常明，愿平安相伴。\n\nA holiday wish for Chinese communities around the world.\nWe stand with all Chinese Americans.',letterGo:'点亮松枝',
    fallback:'轻点前面的小鹿，它会起身散步。后面两只鹿在原地歇息，点它们会抬头望你。轻触挂饰看祝福，点一下收起。拖动松树旋转，双击空白处散开或聚拢。轻点空白处放礼花、唤雪橇，点雪橇落下的礼盒拆礼物。'
  });
  Object.assign(T.en,{
    scoreLabel:'Music',sparkleVoice:'Original score',snowSong:'Silent Night',snowVoice:'Guqin & xiao',candleSong:'O Christmas Tree',candleVoice:'Piano & strings',bellSong:'Jingle Bells',bellVoice:'Music box',
    read:'Letter',scatter:'Play cards',gather:'Back to tree',photoNote:'Photos only appear on this device and are not included in the share link.',addPhotos:'Choose photos',photoShareNote:'The link does not include photos. To share the photo effect, record a tree-only video and send it.',modelFail:'Gestures could not load. Tap Play cards to keep playing without a camera.',camFail:'The camera did not start. You can still tap Play cards.',color:'Tint',more:'More',fire:'Fireworks',sleigh:'Sleigh',
    music:'Music',musicOn:'Mute',view:'Hide controls',help:'How to play',
    letter:'A holiday wish for Chinese communities around the world.\nMay light and peace be with you.\n\nWe stand with all Chinese Americans.',letterGo:'Light the pine',
    fallback:'Tap the fawn to start its walk. The two adults rest in place. Tap either one to catch its eye. Tap an ornament to read a wish. Tap again to close. Drag to rotate or double-tap the background to scatter and gather. Tap an empty spot for fireworks or a sleigh, then open the gifts it drops.'
  });
  const letter=byId('letter'),more=byId('more'),hint=byId('hint'),btn=byId('moreBtn');
  const tools=document.querySelector('.tools');
  function menus(open=false) {
    hint.hidden=true;more.hidden=!open;
    btn.setAttribute('aria-expanded',String(open));
  }
  function clean(on) {
    document.body.classList.toggle('clean',on);
    tools.inert=on;byId('cam').inert=on;
  }
  function shut() {
    if(letter.hidden)return;
    if(!intro.opened)openGift();
    else letter.hidden=true;
    tools.inert=false;byId('cam').inert=false;
  }
  if(!intro.opened){
    letter.hidden=false;
    byId('unfold').focus();
  }
  window.Gongbi.dismiss=()=>{
    const wake=window.Gongbi.takeWake();
    if(document.body.classList.contains('clean')){clean(false);return true;}
    const opened=!!document.querySelector('.sheet:not([hidden])');
    menus();closeSheets();return opened || (wake && wake());
  };
  letter.addEventListener('click',shut);
  byId('mailBtn').addEventListener('click',()=>{
    release();closeSheets();
    letter.classList.remove('out');letter.hidden=false;tools.inert=true;byId('cam').inert=true;
    byId('unfold').focus();
  });
  btn.addEventListener('click',()=>{closeSheets();menus(more.hidden)});
  for(const b of [tools,more])b.addEventListener('click',e=>{
    if(!e.target.closest('button') || e.target===btn || e.target.closest('[data-score]'))return;
    if(e.target!==byId('hintBtn'))menus();
    if([byId('toggle'),byId('musicBtn')].includes(e.target))closeSheets();
  });
  byId('hintBtn').addEventListener('click',()=>{menus();hint.hidden=false});
  byId('bloom').addEventListener('click',fireworks);
  byId('sleigh').addEventListener('click',santa);
  byId('hideUI').addEventListener('click',()=>clean(true));
  byId('stopTape').addEventListener('click',()=>byId('recBtn').click());
  const recorder=byId('recBtn'),stop=byId('stopTape');
  new MutationObserver(()=>{
    stop.hidden=!recorder.classList.contains('rec');
    stop.textContent=recorder.textContent;
  }).observe(recorder,{attributes:true,attributeFilter:['class'],childList:true});
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'){clean(false);shut();menus();closeSheets();}
  });
};
