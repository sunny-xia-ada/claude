import numpy as np, soundfile as sf, carol as c
NM='C C# D Eb E F F# G Ab A Bb B'.split()
# 1 written notes: semitone rubs that sound together for more than 0.25 s
ev=[(t,t+d,p,n) for n,q in c.parts.items() if not q['drum'] and n not in('harp','glock','celesta','timp','bells') for t,d,p,v in q['n']]
seen=set()
for i,a in enumerate(ev):
    for b in ev[i+1:]:
        o=min(a[1],b[1])-max(a[0],b[0])
        if o>.25 and abs(a[2]-b[2])%12 in(1,11): seen.add((round(max(a[0],b[0]),1),NM[a[2]%12]+NM[b[2]%12],a[3],b[3],round(o,2)))
print('rubs',sorted(seen))
# 2 heard pitches: strongest pitch classes in each bar of the mix against the written chord
x,sr=sf.read('out/carol.wav'); m=x.mean(1)
def chroma(a,b):
    s=m[int(a*sr):int(b*sr)]; N=1<<17; F=np.abs(np.fft.rfft(s*np.hanning(len(s)),N))**2; f=np.fft.rfftfreq(N,1/sr); k=(f>60)&(f<2200); pc=np.round(69+12*np.log2(f[k]/440)).astype(int)%12; h=np.bincount(pc,F[k],12); return h/h.sum()
CH={'C':(0,4,7),'G':(7,11,2,5),'F':(5,9,0),'Bb':(10,2,5),'G7':(7,11,2,5),'A7':(9,1,4,7),'Dm':(2,5,9),'C7':(0,4,7,10)}
bad=0
for b in range(-1,24):
    h=chroma(c.ta(b)+.1,c.ta(b)+1.75); s=sum(h[list(CH[c.ch[b]])]); 
    if s<.85: print('bar',b,c.ch[b],round(s,2),[(NM[i],round(h[i],2)) for i in h.argsort()[::-1][:5]])
for b in range(1,17):
    k=c.CH[(b-1)%8]; h=chroma(c.tb(b)+.05,c.tb(b)+.98); s=sum(h[list(CH[k])])
    if s<.7: print('W',b,k,round(s,2),[(NM[i],round(h[i],2)) for i in h.argsort()[::-1][:5]])
# tuning
F=np.abs(np.fft.rfft(m[int(36.2*sr):int(37.6*sr)]*np.hanning(int(37.6*sr)-int(36.2*sr)),1<<18)); f=np.fft.rfftfreq(1<<18,1/sr)
for p in (60,64,67,72): f0=440*2**((p-69)/12); k=(f>f0*.97)&(f<f0*1.03); q=f[k][F[k].argmax()]; print(p,round(1200*np.log2(q/f0),1),'cents',end=' ')
from scipy.signal import welch
print(); 
for a,b,n in((0,12,'open'),(12,32,'carol'),(32,40,'star'),(45,53,'wish1'),(53,64,'wish2')):
    fr,p=welch(m[int(a*sr):int(b*sr)],sr,nperseg=8192); t=p.sum(); g=lambda l,h:round(10*np.log10(p[(fr>=l)&(fr<h)].sum()/t),1); print(n,'<100',g(20,100),'100-300',g(100,300),'300-1k',g(300,1000),'1-3k',g(1000,3000),'3-6k',g(3000,6000),'6k+',g(6000,20000))
# onsets
e=np.array([np.abs(m[i:i+240]).max() for i in range(0,len(m),240)]); 
for t in(0,3.6,36.,45.,53.,60.): i=int(t*200); d=np.diff(np.log(e[max(0,i-20):i+25]+1e-4)); print(t,'attack',round((max(0,i-20)+d.argmax()+1)/200,3),end=' | ')
