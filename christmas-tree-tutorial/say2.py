# Narration, second version: corrected standard-Mandarin readings (pron.py), Kokoro voice at a natural pace.
# Each line keeps its place in the filmed picture; only lines too long for their slot are read slightly faster.
import sys,json,re,numpy as np,soundfile as sf
from kok import kok; from pron import P,CUES; from tone import *; from voices import hear,lazy_pinyin; from scenes_caps import CAPS
sid=int(sys.argv[1]); part=sys.argv[2]; r=asr(1)
SHIFT={'b1':-.12,'c4':.2} # seconds a line starts earlier (-) or later (+) than before
C=json.load(open('out/tutorial.json')); c=[(k,t+SHIFT.get(k,0),d) for k,t,d in C['caps']]; S={x['id']:x['say'] for x in CUES}
def trim(x,sr):
    e=np.flatnonzero(abs(x)>.012); a,b=max(0,e[0]-600),min(len(x),e[-1]+2400); y=x[a:b].copy(); y[:240]*=np.linspace(0,1,240); y[-1200:]*=np.linspace(1,0,1200); return y
for i,(k,t,d) in enumerate(c):
    if k[0] not in part: continue
    slot=(c[i+1][1] if i+1<len(c) else C['total']-.5)-t-.14; sp=1.03
    for _ in range(5):
        x,sr=kok(P[k],sid,sp); x=trim(x.astype(np.float32),sr); n=len(x)/sr
        if n<=slot: break
        sp*=n/slot*1.01
    sf.write(f'out/new_{k}.wav',x,sr); h=hear(r,x,sr); ok=lazy_pinyin(clean(h))==lazy_pinyin(clean(S[k]))
    s=r.create_stream(); s.accept_waveform(sr,x); r.decode_stream(s); on=[u for q,u in zip(s.result.tokens,s.result.timestamps) if re.match('[一-鿿]',q)]
    w=[len(z)+1.4 for z in CAPS[k]]; tot=sum(w); acc=0;ch=0;dev=[]
    for z,ww in zip(CAPS[k],w): dev.append(round(on[ch]-d*acc/tot,2)); acc+=ww; ch+=len(re.sub('[^一-鿿]','',z))
    print('line',k,'speed %.2f len %.2f slot %.2f'%(sp,n,slot),'OK' if ok else 'DIFF '+h,'voice after caption:',dev,flush=True)
