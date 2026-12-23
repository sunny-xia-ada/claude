# re-reads lines that the recogniser misheard under the music, and keeps the reading that survives best
import sys,json,re,subprocess,numpy as np,soundfile as sf
from pron import P,CUES; from tone import *; from voices import hear,lazy_pinyin; from girl import girl
k=sys.argv[1]; r=asr(1); C=json.load(open('out/tutorial.json'))['caps']; SH={'b1':-.12,'c4':.2}; c=[(a,t+SH.get(a,0)) for a,t,d in C]; i=[a for a,_ in c].index(k); t=c[i][1]; slot=c[i+1][1]-t-.12
say=lazy_pinyin(clean({x['id']:x['say'] for x in CUES}[k])); m,_=sf.read('out/music.wav',dtype='float32'); m=m.mean(1); m=np.interp(np.arange(0,len(m)/44100,1/24000),np.arange(len(m))/44100,m); m*=.10*.28/np.sqrt((m**2).mean())
V=[P[k]]; 
if k=='c4': V+=[P[k].replace('ㄕㄨ4ㄏ为4','ㄕㄨ4/ㄏ为4')]
if k=='c2': V+=[P[k].replace('ㄐㄩ4ㄏ为2','ㄐㄩ4/ㄏ为2'),P[k].replace(', 又4/',', 又4')]
if k=='b2': V+=[P[k].replace('ㄉ言3/ㄕㄨ4','ㄉ言3ㄕㄨ4')]
best=None
for v,p in enumerate(V):
    for sp in (.98,1.0,1.03,1.05,1.08,1.11,1.14):
        x,sr=girl(p,1,sp); e=np.flatnonzero(abs(x)>.012); x=x[max(0,e[0]-600):e[-1]+2400].copy(); x[:240]*=np.linspace(0,1,240); x[-1200:]*=np.linspace(1,0,1200)
        if len(x)/sr>slot: continue
        y=x*.13/np.sqrt((x[abs(x)>.01]**2).mean()); n=0
        for g in (0,1,1.5,2):
            for off in (0,1200): z=np.concatenate([np.zeros(2400),y,np.zeros(2400)]); a=int(t*sr)+off; h=hear(r,(z+g*m[a:a+len(z)]).astype(np.float32),sr); n+=lazy_pinyin(clean(h))==say
        if best is None or n>best[0]: best=(n,v,sp,x,len(x)/sr)
print(k,'passes %d/8 variant %d speed %.2f len %.2f slot %.2f'%(*best[:3],best[4],slot)); sf.write(f'out/girl_{k}.wav',best[3],24000)
