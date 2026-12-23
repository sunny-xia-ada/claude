import sys,numpy as np,time
from tone import *; from pron import P,CUES; from kok import kok
r=asr(1); L=[c for c in CUES if c['id'] in ('b2','c5','f3')]
for sid in map(int,sys.argv[1:]):
    A=[];B=[];miss=0;d=0
    for c in L:
        x,sr=kok(P[c['id']],sid); d+=len(x)/sr; s=score(r,x.astype(np.float32),sr,P[c['id']],c['say'])
        if s is None: miss+=1; continue
        A+=s[0];B+=s[1]
    lv,sl=corr(A,B) if A else (0,0); print(sid,'level %.3f slope %.3f miss %d dur %.1f'%(lv,sl,miss,d),flush=True)
