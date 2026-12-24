# Large, plain captions in Chinese and English, and the closing greeting.
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
N='/usr/share/fonts/opentype/noto/NotoSerifCJK-%s.ttc'; G='/usr/share/fonts/opentype/ebgaramond/EBGaramond12-%s.otf'
LIGHT=(255,250,242); GOLD=(255,226,170); NAVY=np.array([14,17,44],np.float32)/255
CAPS=[(.5,6.7,['圣诞节，','是从这棵树上长出来的。'],['Christmas grows','on this tree.']),
 (7.6,12.3,['它的羽毛落下来，','就成了雪。'],['Its feathers fall','and turn into snow.']),
 (13.0,19.4,['它的丝带飞出去，','打成一只只蝴蝶结。'],['Its ribbon flies off','and ties itself into bows.']),
 (20.1,24.9,['蝴蝶结飞来，','把礼物一个个系好。'],['The bows fly down','and tie up the presents.']),
 (25.7,31.9,['彩球一颗接一颗，','亮了起来。'],['One by one,','the lights come on.']),
 (32.8,35.7,['快到零点了……'],['Almost midnight...']),
 (36.7,39.3,['星星亮了！'],['The star is shining!']),
 (40.1,44.6,['礼物醒了，','准备出发。'],['The presents wake up,','ready to go.']),
 (45.5,52.6,['蝴蝶结带着它们，','飞向每一个人。'],['The bows carry them','to everyone, everywhere.']),
 (53.7,57.0,['这一份，是给你的。'],['This one is for you.'])]
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
class Cap:
    def __init__(s,W,H):
        s.W,s.H=W,H; k=s.k=W/1080; f=lambda p,z,i=0:ImageFont.truetype(p,max(int(round(z*k)),6),index=i)
        s.cn=f(N%'Bold',78,2); s.en=f(G%'Regular',66); s.items=[s.build(c) for c in CAPS]
        s.big=f(N%'Bold',196,2); s.mer=f(G%'Regular',118); s.sm=f(N%'SemiBold',46,2); s.sme=f(G%'Regular',46); s.gr=s.greet()
    def mask(s,items):
        im=Image.new('L',(s.W,s.H),0); d=ImageDraw.Draw(im)
        for x,y,t,f,sp,an in items:
            w=sum(d.textlength(c,font=f)+sp for c in t)-sp; x=x-w/2 if an=='m' else x
            if sp:
                for c in t: d.text((x,y),c,font=f,fill=255,anchor='ls'); x+=d.textlength(c,font=f)+sp
            else: d.text((x,y),t,font=f,fill=255,anchor='ls')
        return np.asarray(im,np.float32)/255
    def fin(s,L,y0,y1,k,scr=.62):
        tot=np.clip(sum(L),0,1); sh=np.clip(cv2.GaussianBlur(tot,(0,0),16*k)*1.5+cv2.GaussianBlur(tot,(0,0),4*k)*.8,0,1); yy=np.arange(s.H)/k; mid=(y0+y1)/2; hh=(y1-y0)/2; g=np.exp(-np.clip(np.abs(yy-mid)-hh*.5,0,None)**2/(2*170.**2)); return dict(L=L,sh=sh,scr=(g[:,None]*np.ones((1,s.W))*scr).astype(np.float32))
    def build(s,c):
        k=s.k; n=len(c[2]); y0=1330 if n==2 else 1400; y=(y0+78)*k; L=[]
        for t in c[2]: L.append(s.mask([(84*k,y,t,s.cn,3*k,'l')])); y+=104*k
        y-=8*k
        for t in c[3]: L.append(s.mask([(86*k,y,t,s.en,0,'l')])); y+=74*k
        return s.fin(L,y0,y/k-60,k)
    def greet(s):
        k=s.k; c=540*k; L=[s.mask([(c,1470*k,'圣诞快乐',s.big,20*k,'m')]),s.mask([(c,1605*k,'Merry Christmas',s.mer,1*k,'m')]),s.mask([(c-8*k,1700*k,'平安夜 · Christmas Eve 2026',s.sm,2*k,'m')])]; return s.fin(L,1300,1700,k,.50)
    def draw(s,r,T,i):
        W,H,k=s.W,s.H,s.k; xs=np.arange(W,dtype=np.float32)/k; it=[(c[0],c[1],b,False) for c,b in zip(CAPS,s.items) if c[0]<=T<=c[1]]
        if T>=57.6: it=[(57.6,99,s.gr,True)]
        if not it: 
            if not hasattr(s,'z'): s.z=np.zeros((H,W,4),np.uint8)
            return s.z
        t0,t1,b,big=it[0]; t=T-t0; out=float((1-sm(t1-.35,t1,T)) if not big else 1-sm(63.1,63.95,T)); inn=float(sm(0,.6,t)); a=b['scr']*inn*out; C=NAVY*a[...,None]; A=a; a=b['sh']*.55*inn*out; C=NAVY*a[...,None]+C*(1-a[...,None]); A=a+A*(1-a)
        for j,l in enumerate(b['L']):
            if big: w=float(sm(.1+.55*j,1.1+.55*j,t))
            else: q=t-.05-.20*j; w=sm(0,170,(-120+q*1700)-(xs-84)+170) if q<1.4 else 1.
            m=np.clip(l*w,0,1)*out; col=np.array(GOLD if big and j==1 else LIGHT,np.float32)/255; C=col*m[...,None]+C*(1-m[...,None]); A=m+A*(1-m)
        return (np.dstack([C,A])*255+.5).clip(0,255).astype(np.uint8)
