import numpy as np,soundfile as sf,subprocess
from girl import girl; from pron import P; from g2p import G
out=[]; sr=24000; gap=lambda s:np.zeros(int(s*sr),np.float32)
def norm(x): e=np.flatnonzero(abs(x)>.012); x=x[max(0,e[0]-600):e[-1]+2400]; return x*.1/np.sqrt((x[abs(x)>.01]**2).mean())
for n,num in enumerate('一二三',1):
    print(n,'at %.1f s'%(sum(map(len,out))/sr)); out+=[norm(girl(G(f'第{num}种声音。')[0],n)[0]),gap(.6)]
    for k in ('b2','c5','f3'): out+=[norm(girl(P[k],n,1.03)[0]),gap(.5)]
    out.append(gap(.7))
x=np.clip(np.concatenate(out),-.98,.98); sf.write('out/samples_girl.wav',x,sr); subprocess.run(['ffmpeg','-y','-v','error','-i','out/samples_girl.wav','-b:a','128k','out/samples_girl.mp3'])
