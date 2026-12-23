# Narration, second version: corrected standard-Mandarin readings (pron.py), Kokoro voice at a natural pace.
# Each line keeps its place in the filmed picture; only lines too long for their slot are read slightly faster.
import sys,json,re,numpy as np,soundfile as sf
from kok import kok; from pron import P,CUES; from tone import *; from voices import hear,lazy_pinyin; from scenes_caps import CAPS
from girl import girl; sid=sys.argv[1] # a Kokoro speaker number, or g1, g2, g3 for the girl voices in girl.py
read=(lambda p,v:girl(p,int(sid[1]),v)) if sid[0]=='g' else (lambda p,v:kok(p,int(sid),v)); OUT='girl' if sid[0]=='g' else 'new'; part=sys.argv[2]; r=asr(1)
SHIFT={'b1':-.12,'c4':.2} # seconds a line starts earlier (-) or later (+) than before
C=json.load(open('out/tutorial.json')); c=[(k,t+SHIFT.get(k,0),d) for k,t,d in C['caps']]; S={x['id']:x['say'] for x in CUES}
def trim(x,sr):
    e=np.flatnonzero(abs(x)>.012); a,b=max(0,e[0]-600),min(len(x),e[-1]+2400); y=x[a:b].copy(); y[:240]*=np.linspace(0,1,240); y[-1200:]*=np.linspace(1,0,1200); return y
for i,(k,t,d) in enumerate(c):
    if k[0] not in part: continue
    slot=(c[i+1][1] if i+1<len(c) else C['total']-.5)-t-.14; first=1.03
    for _ in range(4): # as natural as the slot allows
        x,sr=read(P[k],first); x=trim(x.astype(np.float32),sr); n=len(x)/sr
        if n<=slot: break
        first*=n/slot*1.01
    for sp in (first,first*1.02,first*1.04,first*1.06,max(first*.97,.95)): # and clear enough to be recognised
        x,sr=read(P[k],sp); x=trim(x.astype(np.float32),sr); n=len(x)/sr; h=hear(r,x,sr); ok=lazy_pinyin(clean(h))==lazy_pinyin(clean(S[k]))
        if ok and n<=slot+.05: break
    sf.write(f'out/{OUT}_{k}.wav',x,sr)
    s=r.create_stream(); s.accept_waveform(sr,x); r.decode_stream(s); on=[u for q,u in zip(s.result.tokens,s.result.timestamps) if re.match('[一-鿿]',q)]
    w=[len(z)+1.4 for z in CAPS[k]]; tot=sum(w); acc=0;ch=0;dev=[]
    for z,ww in zip(CAPS[k],w): dev.append(round(on[ch]-d*acc/tot,2)); acc+=ww; ch+=len(re.sub('[^一-鿿]','',z))
    print('line',k,'speed %.2f len %.2f slot %.2f'%(sp,n,slot),'OK' if ok else 'DIFF '+h,'voice after caption:',dev,flush=True)
