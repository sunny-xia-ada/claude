import sys,numpy as np,soundfile as sf
from tone import *; from voices import hear,lazy_pinyin; from pron import P,CUES
r=asr(1)
for v in sys.argv[1:]:
    A=[];B=[];m=0;d=0;bad=[]
    for c in CUES:
        if v=='old': x,sr=sf.read(f"out/say_{c['id']}.wav",dtype='float32')
        elif v=='melo':
            from melo import melo; x,sr=melo(c)
        else:
            from kok import kok; x,sr=kok(P[c['id']],int(v)); x=x.astype(np.float32)
        if v!='old': sf.write(f"out/v2/{v}_{c['id']}.wav",x,sr)
        d+=len(x)/sr; h=hear(r,x,sr)
        if lazy_pinyin(clean(h))!=lazy_pinyin(clean(c['say'])): bad.append(c['id']+':'+h)
        s=score(r,x,sr,P[c['id']],c['say'])
        if s is None: m+=1; continue
        A+=s[0];B+=s[1]
    lv,sl=corr(A,B); print('voice',v,'level %.3f slope %.3f miss %d dur %.1f n %d'%(lv,sl,m,d,len(A)),bad,flush=True)
