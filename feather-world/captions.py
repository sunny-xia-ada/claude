# Field notes, Chinese and English, with a leader line that follows its subject.
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
N='/usr/share/fonts/opentype/noto/NotoSerifCJK-%s.ttc'; G='/usr/share/fonts/opentype/ebgaramond/EBGaramond12-%s.otf'
LIGHT=(255,246,243); DARK=(84,36,50)
# start,end,(name cn,en),cn lines,en lines,colour,y of block top,scrim
CAPS=[
 (.8,4.25,None,['第一天。这里没有鸟。'],['Day one. There are no birds here.'],LIGHT,1380,.55),
 (7.95,10.40,None,['只有羽毛，长满整片大地。'],['Only feathers, all the way to the horizon.'],LIGHT,1380,.60),
 (11.2,16.25,('风河','WIND RIVER'),['风在这里看得见。','有岸，也有流向。'],['Here you can see the wind.','It has banks, and a current.'],LIGHT,1300,.62),
 (18.6,22.25,('结','KNOTLING'),['风打了个结，','结就活了。'],['The wind tied a knot,','and the knot woke up.'],LIGHT,1330,.60),
 (22.95,27.3,('天卵','SKY EGG'),['蛋里没有雏鸟，','只有一片还没用过的天。'],['No chick inside.','Only a sky no one has used yet.'],LIGHT,1300,.50),
 (29.5,34.2,('升雪','UPSNOW'),['雪往上落。','六根羽毛抱成一片，练习飞。'],['Snow falls upward here:','six feathers at a time, learning to fly.'],LIGHT,1330,.55),
 (35.1,40.1,None,['第九天。','我们找到了唯一的一棵树。'],['Day nine.','We found the only tree.'],LIGHT,1360,.66),
 (42.2,45.12,None,['是它先看见了我们。'],['It had seen us first.'],LIGHT,1400,.66),
 (47.5,50.6,None,['它从来不是树。'],['It was never a tree.'],LIGHT,1450,.62),
 (52.3,55.3,None,['它是第一只鸟。','整片大地都跟着它飞走了。'],['It was the first bird,','and the whole ground left with it.'],LIGHT,1330,.40),
 (56.2,59.8,None,['巢里留下两只盒子。','一只早就空了。'],['Two boxes in the nest.','One was already empty.'],DARK,1370,0),
 (62.9,65.75,None,['轮到你了。'],['Your turn.'],DARK,1430,0)]
CAPS[10]=CAPS[10][:5]+(LIGHT,1370,.62); CAPS[11]=CAPS[11][:5]+(LIGHT,1340,.62)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
class Cap:
    def __init__(s,W,H):
        s.W,s.H=W,H; k=s.k=W/1080; f=lambda p,z,i=0:ImageFont.truetype(p,max(int(round(z*k)),6),index=i)
        s.cn=f(N%'SemiBold',64,2); s.en=f(G%'Italic',48); s.cb=f(N%'SemiBold',100,2); s.eb=f(G%'Italic',66); s.hc=f(N%'Bold',42,2); s.he=f(G%'Regular',35); s.tc=f(N%'Medium',150,2); s.te=f(G%'Regular',45); s.items=[s.build(c) for c in CAPS]
    def mask(s,items):
        im=Image.new('L',(s.W,s.H),0); d=ImageDraw.Draw(im)
        for x,y,t,f,sp in items:
            if sp:
                for ch in t: d.text((x,y),ch,font=f,fill=255,anchor='ls'); x+=d.textlength(ch,font=f)+sp
            else: d.text((x,y),t,font=f,fill=255,anchor='ls')
        return np.asarray(im,np.float32)/255
    def build(s,c):
        k=s.k; y=c[6]*k; x=92*k; L=[]; hy=None
        if c[2]: hy=y; y+=58*k; L.append(s.mask([(x,y-8*k,c[2][0],s.hc,5*k),(x+(len(c[2][0])*47+22)*k,y-9*k,c[2][1],s.he,4*k)])); y+=18*k
        big=c[3][0]=='轮到你了。'; y+=(100 if big else 66)*k
        for t in c[3]: L.append(s.mask([(x,y,t,s.cb if big else s.cn,2.5*k)])); y+=(104 if big else 88)*k
        y-=(14 if not big else 12)*k
        for t in c[4]: L.append(s.mask([(x,y,t,s.eb if big else s.en,0)])); y+=57*k
        tot=np.clip(sum(L),0,1); sh=cv2.GaussianBlur(tot,(0,0),14*k)*1.5+cv2.GaussianBlur(tot,(0,0),4*k)*.7
        yy=np.arange(s.H)/k; mid=(c[6]+(y/k))/2; hh=(y/k-c[6])/2; g=np.exp(-np.clip(np.abs(yy-mid)-hh*.55,0,None)**2/(2*150.**2)); xx=np.arange(s.W)/k; gx=1-.45*sm(560,1080,xx)
        return dict(L=L,sh=np.clip(sh,0,1),scr=(g[:,None]*gx[None]).astype(np.float32),hy=hy)
    def draw(s,r,T,i):
        W,H,k=s.W,s.H,s.k; A=np.zeros((H,W),np.float32); C=np.zeros((H,W,3),np.float32); xs=np.arange(W,dtype=np.float32)/k; any_=False
        for c,b in zip(CAPS,s.items):
            if not c[0]<=T<=c[1]: continue
            any_=True; t=T-c[0]; out=1-sm(c[1]-.38,c[1],T); dark=c[5]==DARK; inn=sm(0,.6,t)
            pl=np.array([50,17,30],np.float32)/255; a=b['scr']*c[7]*inn*out; C[:]=pl*a[...,None]; A[:]=a
            if not dark: a=b['sh']*.42*inn*out; C=pl*a[...,None]+C*(1-a[...,None]); A=a+A*(1-a)
            m=np.zeros((H,W),np.float32)
            for j,l in enumerate(b['L']):
                t0=.05+.22*j; w=sm(0,150,(-120+(t-t0)*1500)-(xs-92)+150) if t<t0+1.4 else 1.; m+=l*w
            if b['hy'] is not None and getattr(r,'anchor',None) is not None:
                (ax,ay),_=r.proj(np.asarray(r.anchor,float)); ax=np.clip(ax*W,110*k,W-70*k); ay=np.clip(ay*H,90*k,b['hy']-60*k); hy=b['hy']; p=sm(0,1.0,t); lay=np.zeros((H,W),np.uint8); q=16; x1=92*k+(ax-92*k)*min(p*2,1); cv2.line(lay,(int(92*k*q),int(hy*q)),(int(x1*q),int(hy*q)),235,max(1,int(round(2.2*k))),cv2.LINE_AA,4)
                if p>.5: y1=hy+(ay+13*k-hy)*(p-.5)*2; cv2.line(lay,(int(ax*q),int(hy*q)),(int(ax*q),int(y1*q)),235,max(1,int(round(2.2*k))),cv2.LINE_AA,4)
                if p>.96: cv2.circle(lay,(int(ax*q),int(ay*q)),int(12*k*q),255,max(1,int(round(2.6*k))),cv2.LINE_AA,4)
                m=np.maximum(m,lay.astype(np.float32)/255)
            m=np.clip(m,0,1)*out; col=np.array(c[5],np.float32)/255; C=col*m[...,None]+C*(1-m[...,None]); A=m+A*(1-m)
        if 5.5<=T<=8.2 and i==1:   # title inside the ring of light
            t=T-5.5; o=1-sm(2.2,2.7,t); (cx,cy),_=r.proj(r.eye+r.u['haloDir']*50); cx*=W;cy*=H; im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im); any_=True
            tw=3*150*k+2*18*k; x=cx-tw/2
            for j,ch in enumerate('先羽纪'): d.text((x+j*168*k,cy+18*k),ch,font=s.tc,fill=int(255*sm(.05+.22*j,.75+.22*j,t)),anchor='ls')
            e='BEFORE BIRDS'; sp=8*k; ew=sum(d.textlength(ch,font=s.te)+sp for ch in e)-sp; x=cx-ew/2
            for ch in e: d.text((x,cy+96*k),ch,font=s.te,fill=int(255*sm(.8,1.5,t)),anchor='ls'); x+=d.textlength(ch,font=s.te)+sp
            m=np.asarray(im,np.float32)/255*o; g=np.clip(cv2.GaussianBlur(m,(0,0),22*k)*1.1,0,1)*.55; pl=np.array([60,24,38],np.float32)/255; C=pl*g[...,None]+C*(1-g[...,None]);A=g+A*(1-g); C=np.array(LIGHT,np.float32)/255*m[...,None]+C*(1-m[...,None]);A=m+A*(1-m)
        if not any_: 
            if not hasattr(s,'z'): s.z=np.zeros((H,W,4),np.uint8)
            return s.z
        return (np.dstack([C,A])*255+.5).clip(0,255).astype(np.uint8)
