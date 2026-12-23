import numpy as np,soundfile as sf,subprocess
from kok import kok; from pron import P; from g2p import G
out=[]; sr=24000; gap=lambda s:np.zeros(int(s*sr),np.float32)
def norm(x): x=x.astype(np.float32); e=np.flatnonzero(abs(x)>.012); x=x[max(0,e[0]-600):e[-1]+2400]; return x*.1/np.sqrt((x[abs(x)>.01]**2).mean())
for n,(sid,num) in enumerate([(33,'第一种声音。'),(10,'第二种声音。'),(25,'第三种声音。')],1):
    out+=[norm(kok(G(num)[0],sid)[0]),gap(.6)]; print(n,sid,'at %.1f s'%(sum(map(len,out))/sr))
    for k in ('b2','c5','f3'): out+=[norm(kok(P[k],sid,1.03)[0]),gap(.5)]
    out.append(gap(.7))
x=np.concatenate(out); x=np.clip(x,-.98,.98); sf.write('out/samples.wav',x,sr); subprocess.run(['ffmpeg','-y','-v','error','-i','out/samples.wav','-b:a','128k','out/samples.mp3'])
