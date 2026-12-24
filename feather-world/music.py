# Original score and sound for the film, synthesised from scratch. Cues follow scenes.CUTS (80 bpm, cuts on the grid).
import numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt, sosfiltfilt
from numba import njit
@njit(fastmath=True,cache=True)
def harm(ph,amp,p0):
    o=np.zeros(len(ph)); H=len(amp)
    ca=np.cos(p0)*amp; sa=np.sin(p0)*amp
    for i in range(len(ph)):
        c=np.cos(ph[i]); s=np.sin(ph[i]); x=c; y=s; a=0.
        for h in range(H):
            a+=y*ca[h]+x*sa[h]; t=x*c-y*s; y=x*s+y*c; x=t
        o[i]=a
    return o
SR=48000; DUR=66.0; n=int(SR*DUR); rng=np.random.default_rng(7); dry=np.zeros((n+SR*8,2)); wet=np.zeros_like(dry)
f0=lambda m:440*2**((m-69)/12)
NM={c:i for i,c in enumerate(['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'])}
def N(s): return NM[s[:-1]]+12*(int(s[-1])+1)
def put(x,t,g=1.,pan=0.,rev=.3):
    if x.ndim==1: a=(pan+1)*np.pi/4; x=np.stack([x*np.cos(a),x*np.sin(a)],1)*1.2
    i=int(t*SR); 
    if i<0: x=x[-i:];i=0
    e=min(i+len(x),len(dry)); x=x[:e-i]*g; dry[i:e]+=x*(1-rev*.5); wet[i:e]+=x*rev
def env(m,a,r,cur=1.): t=np.arange(m)/SR; d=m/SR; return np.clip(t/a,0,1)**cur*np.clip((d-t)/r,0,1)**1.3
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x,axis=0)
def lp(x,c,o=2): return sosfilt(butter(o,c,'low',fs=SR,output='sos'),x,axis=0)
def pad(notes,t,d,g=.05,bright=1400,a=1.1,r=1.4,rev=.6,vib=.12):
    m=int((d+r)*SR); T=np.arange(m)/SR
    for k,q in enumerate(notes):
        L=np.zeros((m,2))
        for j in range(5):
            f=f0(q)*2**(rng.normal(0,5.5)/1200); ph=2*np.pi*f*T+vib*f/200*np.sin(2*np.pi*(4.2+j*.13)*T+j); h=np.arange(1,14); h=h[f*h<9000]; s=harm(ph,np.exp(-(f*h/bright)**1.15)/h,rng.uniform(0,6.28)*h)
            pn=(j-2)/2.6; an=(pn+1)*np.pi/4; L+=s[:,None]*np.array([np.cos(an),np.sin(an)])
        put(L*env(m,a,r)[:,None],t,g*(1.15 if k==0 else 1)*.45,0,rev)
def choir(notes,t,d,g=.05,a=1.2,r=1.6,vow=((620,90,1.),(1080,110,.55),(2600,170,.22))):
    m=int((d+r)*SR); T=np.arange(m)/SR
    for q in notes:
        L=np.zeros((m,2))
        for j in range(4):
            f=f0(q)*2**(rng.normal(0,8)/1200); ph=2*np.pi*np.cumsum(f*(1+.0045*np.sin(2*np.pi*(5+.3*j)*T+j*2)*np.clip(T/1.2,0,1)))/SR; h=np.arange(1,int(min(30,6000/f))); s=harm(ph,sum(w*np.exp(-((f*h-c)/b/1.6)**2) for c,b,w in vow)+.10/h,rng.uniform(0,6,len(h)))
            pn=(j-1.5)/2; an=(pn+1)*np.pi/4; L+=s[:,None]*np.array([np.cos(an),np.sin(an)])
        put(L*env(m,a,r)[:,None],t,g*.5,0,.75)
def pluck(q,t,g=.12,pan=0.,dec=1.6,br=1.,rev=.45):
    m=int(SR*dec*2.4); T=np.arange(m)/SR; f=f0(q); s=np.zeros(m)
    for h in range(1,11):
        fh=f*h*(1+.00035*h*h); 
        if fh>12000: break
        s+=np.sin(2*np.pi*fh*T+rng.uniform(0,.4))*np.exp(-T*(1.1+.75*h)/dec*2.2)/h**(1.35/br)
    s*=np.clip(T/.004,0,1); s+=lp(rng.normal(0,1,m)*np.exp(-T*130),2600)*.10; put(s,t,g,pan,rev)
def felt(q,t,g=.2,pan=0.,dec=2.6): 
    m=int(SR*dec*2); T=np.arange(m)/SR; f=f0(q); s=np.zeros(m)
    for dt in(-.6,.5):
        for h in range(1,8): s+=np.sin(2*np.pi*f*2**(dt/1200)*h*(1+.0002*h*h)*T)*np.exp(-T*(.9+.5*h)*1.6/dec*1.4)/h**1.9
    s*=np.clip(T/.009,0,1); s+=lp(rng.normal(0,1,m)*np.exp(-T*60),700)*.22; put(s,t,g*.6,pan,.42)
def bell(q,t,g=.05,pan=0.,dec=2.4):
    m=int(SR*dec*2); T=np.arange(m)/SR; f=f0(q); s=np.sin(2*np.pi*f*T+1.6*np.exp(-T*5)*np.sin(2*np.pi*f*3.501*T))*np.exp(-T*2.6/dec)+.35*np.sin(2*np.pi*f*2.756*T)*np.exp(-T*6/dec); put(s*np.clip(T/.002,0,1),t,g,pan,.7)
def sub(q,t,d,g=.2,a=.05,r=.6): m=int((d+r)*SR);T=np.arange(m)/SR;f=f0(q);put((np.sin(2*np.pi*f*T)+.22*np.sin(4*np.pi*f*T))*env(m,a,r),t,g,0,.05)
def boom(t,g=.8,f1=95,f2=32,dec=1.6): m=int(SR*dec*2);T=np.arange(m)/SR;f=f2+(f1-f2)*np.exp(-T*16);s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-T*2.6/dec);s+=lp(rng.normal(0,1,m)*np.exp(-T*22),420)*.8;put(np.tanh(s*1.3),t,g*.6,0,.35)
def wind(t,d,c0,c1,g=.1,a=1.,r=1.,w=.6,pan0=0,pan1=0,rev=.4,gust=0.):
    m=int(d*SR); T=np.arange(m)/m; x=rng.normal(0,1,m); B=2048; out=np.zeros(m+B*2); win=np.hanning(B)
    fr=np.fft.rfftfreq(B,1/SR); xp=np.pad(x,(0,2*B))
    for i in range(0,m,B//2):
        u=min(i/m,1); c=c0*(c1/c0)**u; H=np.exp(-(np.log2(np.maximum(fr,20)/c)/w)**2); out[i:i+B]+=np.fft.irfft(np.fft.rfft(xp[i:i+B]*win)*H,B)
    s=out[:m]; s/=np.sqrt(np.mean(s**2))+1e-9; s*=env(m,a,r)*(1+gust*np.sin(2*np.pi*T*d*.45+1)*np.sin(2*np.pi*T*d*.17)); p=pan0+(pan1-pan0)*T; an=(p+1)*np.pi/4; put(np.stack([s*np.cos(an),s*np.sin(an)],1),t,g*.5,0,rev)
def whoosh(t,g=.4,d=.8,lo=140,hi=900): # peak at t
    m=int(d*SR); T=np.linspace(0,1,m); e=np.where(T<.45,(T/.45)**2.2,np.exp(-(T-.45)*7)); s=rng.normal(0,1,(m,2)); s=bp(s,lo,hi); s/=s.std(); put(s*e[:,None],t-.45*d,g*.35,0,.35)
def flutter(t,k,rate,g=.05,pan=0):
    for i in range(k): m=int(.09*SR); T=np.linspace(0,1,m); s=bp(rng.normal(0,1,m),700,3800)*np.sin(np.pi*T)**2; put(s,t+i/rate+rng.normal(0,.006),g*(1-.5*i/k),pan+.2*np.sin(i),.4)
def glitter(t,d,k,g=.012,lo=84,hi=103):
    sc=[0,2,4,7,9]; 
    for _ in range(k): q=rng.integers(lo,hi); q=q-(q-2)%12+sc[rng.integers(0,5)]; bell(q,t+rng.uniform(0,d),g*rng.uniform(.4,1.2),rng.uniform(-.9,.9),1.1)
V=lambda s:[N(x) for x in s.split()]
# ---- 0  one feather
wind(0,6.0,420,260,.055,1.2,2.,.9,-.3,.3,.5,.4); choir(V('A4 D5'),.0,4.0,.026,1.4,1.6); pad(V('D3 A3 E4'),0.,4.2,.045,900,1.2,1.5)
for t,q in((0.75,'A4'),(1.5,'D5'),(2.25,'E5'),(3.0,'Gb5'),(3.75,'A5')): felt(N(q),t,.17,(t-2.2)*.15)
wind(3.3,1.4,500,2400,.10,1.1,.25,.7,-.2,.2,.5)
# ---- 1  the plain
sub(N('G1'),4.5,2.7,.17); sub(N('D2'),7.5,2.7,.15); pad(V('G2 D3 B3 Gb4'),4.5,2.8,.062,1700,.5); pad(V('Gb2 D3 A3 E4'),7.5,2.8,.062,1700,.6); choir(V('B4 D5 Gb5'),4.5,2.6,.024,.5); choir(V('A4 D5 E5'),7.5,2.6,.024,.6); boom(4.5,.28,70,36,1.4)
wind(4.5,7,380,520,.10,.4,1.5,.8,-.6,.6,.35,.6); wind(4.5,7,1600,2300,.022,.6,1.5,.6,.6,-.6,.35,.7)
for i,q in enumerate(V('G3 D4 B4 Gb5 D5 B4 A4 Gb4  Gb3 D4 A4 E5 D5 A4 Gb4 E4')): pluck(q,4.5+i*.375,.085 if i%8 else .12,.5*np.sin(i*1.3))
glitter(5.6,2.,10)
# ---- 2  wind river : flowing sixteenths
ch=['B2 Gb3 D4 A4 Db5 D5','G2 D3 B3 Gb4 A4 D5']
for j,c in enumerate(ch):
    t0=10.5+3*j; v=V(c); sub(v[0]-12 if v[0]>40 else v[0],t0,2.8,.17); pad(v[:5],t0,2.8,.050,2100,.35); choir([v[3]+12,v[4]+12 if j==0 else v[3]+12],t0,2.6,.020,.6)
    pat=[0,1,2,3,4,5,4,3,1,2,3,4,5,4,3,2]
    for i,p in enumerate(pat): pluck(v[p]+12,t0+i*.1875,.070*(1.25 if i%4==0 else .8),.7*np.sin(i*.8+j),1.1)
wind(10.3,6.6,700,1500,.10,.4,.6,.55,.8,-.7,.4,.5); wind(12.2,4.2,1500,500,.06,1.4,1.4,.5,-.8,.5,.4)
glitter(11,5,26,.010)
# ---- 3  knots
for j,c in enumerate(['E2 B2 G3 D4 Gb4','A2 E3 A3 D4 G4']):
    t0=16.5+3*j; v=V(c); sub(v[0],t0,2.8,.16); pad(v,t0,2.8,.050,1500,.4)
    for i in range(8): pluck(v[1+(i*2)%4]+12,t0+i*.375,.085 if i%2==0 else .06,.5*(-1)**i,.55)
wind(16.9,1.95,300,1700,.06,1.7,.1,.6); bell(N('D6'),18.75,.075,0,2.4); bell(N('A6'),18.78,.04,.2,2.); pluck(N('D5'),18.75,.16,0,1.4); boom(18.75,.16,120,60,.5); glitter(18.8,1.,14,.013)
for i in range(6): flutter(18.97+i*.683,3,24,.075*(.9 if i>2 else 1.2),.3*np.sin(i))
for i in range(26): flutter(19.8+rng.uniform(0,2.5),4,rng.uniform(17,28),.026,rng.uniform(-.9,.9))
for t,q in((19.5,'A5'),(19.875,'B5'),(20.25,'D6'),(21.,'E6'),(21.375,'Gb6'),(21.75,'A6')): bell(N(q),t,.040,rng.uniform(-.4,.4),1.6)
# ---- 4  sky eggs : colder, floating
for t0,c,s in((22.5,'Gb2 Db3 A3 E4 Ab4','Gb1'),(25.5,'Bb2 F3 D4 A4 C5','Bb1')): v=V(c); sub(N(s),t0,2.8,.17,.3); pad(v,t0,2.9,.050,1100,.8); choir([v[3]+12,v[4]],t0,2.8,.030,.9)
for i,(t,q) in enumerate(((22.5,'Db6'),(23.25,'A5'),(24.,'E6'),(24.75,'Ab5'),(25.5,'F6'),(26.25,'D6'),(27.,'A6'),(27.375,'C7'))): bell(N(q),t,.052,(-1)**i*.5,2.6)
wind(25.5,3.05,220,1500,.13,2.8,.08,.8,0,0,.5); wind(25.8,2.75,3000,7000,.03,2.6,.06,.5)
# ---- 5  snow, upwards
for t0,c,s in((28.5,'Eb3 Bb3 D4 G4 A4','Eb2'),(31.5,'Bb2 F3 C4 D4 A4','Bb1')): v=V(c); sub(N(s),t0,2.8,.19,.03); pad(v,t0,2.9,.055,2300,.25); choir([v[2]+12,v[3]+12,v[4]+12],t0,2.7,.030,.3)
boom(28.5,.42,90,36,1.8); up=V('Bb4 D5 F5 G5 A5 C6 D6 F6 G6 A6 C7 D7')
for b in range(8):
    for i in range(6): bell(up[(b%4)+i],28.5+b*.75+i*.125,.030+.004*i,-.8+.32*i,1.3)
for i,q in enumerate(V('G4 A4 D5 Bb4 A4 D5 F5 A5')): pluck(q,28.5+i*.75,.13,.3*(-1)**i,2.)
wind(28.5,6.2,600,2600,.055,.3,1.6,.7,-.5,.5,.5)
# ---- 6  the only tree : low, wide
for t0,c,s in((34.5,'G2 D3 Bb3 F4 A4','G1'),(37.5,'D2 A2 F3 D4 E4','D1')): v=V(c); sub(N(s)+(12 if s=='D1' else 0),t0,2.9,.20,.1); pad(v,t0,3.0,.062,1200,.7); choir([v[2],v[3],v[4]+12],t0,2.9,.034,.8)
boom(34.5,.45,80,32,2.2); wind(34.5,6,260,200,.075,.6,1.2,.8,-.4,.4,.4,.5)
for t,q in((34.5,'D5'),(35.25,'F5'),(36.,'E5'),(37.5,'A4'),(38.25,'D5'),(39.,'E5'),(39.75,'F5')): felt(N(q),t,.20,0,3.)
for i in range(10): flutter(35.4+i*.42,3,22,.022,(-1)**i*.7)
# ---- 7  it looks back : almost nothing
sub(N('D1')+12,40.5,3.3,.13,.4,.4); pad(V('D3 Eb3'),40.5,3.2,.026,520,1.2,.5); wind(40.5,3.7,190,170,.05,.5,.3,.7)
for t in(40.5,41.25,42.,42.75,43.5): boom(t,.24,62,38,.32); boom(t+.21,.15,56,36,.28)
for i,(t,q) in enumerate(((.42,'A5'),(1.12,'Bb5'),(1.5,'D6'),(1.87,'Eb6'),(2.06,'F6'),(2.25,'A6'),(2.43,'Bb6'))):
    bell(N(q),40.5+t,.060,(-1)**i*.45,1.2); m=int(.05*SR); put(bp(rng.normal(0,1,m)*np.exp(-np.arange(m)/SR*120),1500,6000),40.5+t,.10,(-1)**i*.45,.3)
for i in range(18): bell(rng.integers(82,96),43.0+i*.045,.014,rng.uniform(-.9,.9),.7)
# ---- 8  not a tree
wind(44.05,1.15,260,3200,.22,1.1,.04,.8,0,0,.4); boom(45.2,1.0,130,30,2.8)
for t0,d,c,s in((45.2,1.35,'D2 A2 D3 Gb3 A3 E4','D1'),(46.5,1.55,'Bb1 F2 D3 A3 C4 F4','Bb0'),(48.,1.45,'C2 G2 E3 B3 D4 G4','C1'),(49.45,1.6,'G1 D3 B3 D4 Gb4 A4','G0')): v=V(c); sub(N(s)+12,t0,d,.24,.03,.4); pad(v,t0,d+.1,.066,2600,.18,.9); choir([v[3]+12,v[4]+12,v[5]+12],t0,d+.1,.044,.25,1.1)
wind(45.2,4.5,500,1800,.13,.1,1.2,.8,-.7,.7,.4,.6)
for i in range(40): flutter(45.3+rng.uniform(0,3.)**1.1,3,rng.uniform(16,26),.030,rng.uniform(-1,1))
for k in range(5):
    for i,q in enumerate(V('D5 Gb5 A5 D6 E6 A6')): pluck(q+[0,0,-4,-4,-2][k],45.2+k*.75+i*.09,.060,-.7+.28*i,1.2)
for t in(46.5,47.25,48.,48.375,48.75,49.125): boom(t,.34 if t<48.3 else .24,85,42,.7)
whoosh(49.42,.95,1.1,70,900); boom(49.45,.95,120,30,2.2); whoosh(50.55,.5,.8,100,900)
for t,q in((46.5,'A5'),(47.25,'C6'),(48.,'B5'),(48.75,'D6'),(49.45,'Gb6')): choir([N(q)-12,N(q)],t,.6,.034,.12,.7)
# ---- 9  the ground leaves
for t0,d,c,s in((51.,1.5,'D2 A2 Gb3 A3 E4 A4','D1'),(52.5,1.5,'B1 Gb2 D3 A3 Db4 Gb4','B0'),(54.,1.5,'G1 D3 B3 Gb4 A4 D5','G0')): v=V(c); sub(N(s)+12,t0,d,.25,.03,.3); pad(v,t0,d+.1,.070,2800,.15,1.); choir([v[3]+12,v[4]+12,v[5]+12],t0,d+.1,.048,.2,1.4); boom(t0,.5,95,38,1.2)
for t in(51.375,52.875,54.375): whoosh(t,.75,1.0,80,1000)
for i in range(24): boom(51+i*.1875,.10 if i%4 else .20,90,55,.25)
for i in range(36): v=V('D4 A4 Gb5 A5 D5 E5' if i<12 else ('B3 Gb4 D5 A5 Db5 Gb5' if i<24 else 'G3 D4 B4 Gb5 A5 D6')); pluck(v[i%6]+12,51+i*.125,.066,.8*np.sin(i*.9),1.)
wind(51,4.9,450,3000,.17,.2,1.0,.9,-.8,.8,.35,.6)
# ---- 10 two boxes : nearly empty, one piano
wind(55.5,10,300,240,.030,.8,3,.8,-.3,.3,.5,.4)
pad(V('G2 D3 B3'),55.8,2.6,.030,700,1.2,1.6); pad(V('E2 B2 G3 D4'),58.5,2.5,.030,800,1.,1.6)
for t,q in((56.25,'D5'),(57.,'B4'),(57.75,'Gb4'),(58.5,'G4'),(59.25,'D5')): felt(N(q),t,.21,0,3.4)
m=int(.12*SR); put(lp(rng.normal(0,1,m)*np.exp(-np.arange(m)/SR*45),900),59.98,.5,.2,.3); wind(59.9,1.4,700,1700,.045,.8,.5,.6,.2,.5)
pad(V('G2 D3 Gb4 A4'),60.75,2.2,.038,1500,1.2,1.4); choir(V('B4 D5 A5'),60.75,2.0,.026,1.4,1.4); glitter(60.7,3.4,30,.011)
for i,q in enumerate(V('G4 B4 D5 Gb5 A5 B5 D6 Gb6')): pluck(q,60.75+i*.28,.060+.004*i,-.4+.11*i,2.)
sub(N('D2'),63.,2.2,.16,.1,.8); pad(V('D3 A3 E4 Gb4'),63.,2.0,.050,1700,.5,1.0); choir(V('A4 D5 Gb5'),63.,1.9,.032,.6,1.1)
felt(N('A5'),63.,.24,0,3.2); felt(N('D5'),63.,.17,-.1,3.2); felt(N('E5'),63.75,.17,.1,3.); felt(N('D6'),64.5,.18,0,3.)
# ---- room, balance
L=int(3.6*SR); t=np.arange(L)/SR; ir=rng.normal(0,1,(L,2))*np.exp(-t*1.75)[:,None]*np.clip(t/.02,0,1)[:,None]; ir=lp(ir,5200); ir[:int(.012*SR)]=0; ir/=np.sqrt((ir**2).sum(0))
w=np.stack([fftconvolve(wet[:,c],ir[:,c])[:len(wet)] for c in(0,1)],1); x=(dry+w*.95)[:n]
x=sosfiltfilt(butter(2,28,'high',fs=SR,output='sos'),x,axis=0)
# tilt towards what a phone speaker can play
x=x-.52*lp(x,85,1)-.12*lp(x,160,1); hi=sosfilt(butter(1,2200,'high',fs=SR,output='sos'),x,axis=0); x=x+.75*hi
# slow leveller so quiet field notes stay audible on a phone without flattening the wing beat
e=np.sqrt(np.convolve((x**2).mean(1),np.hanning(SR*2)/SR,'same')+1e-7); tgt=np.median(e); g=(tgt/e)**.10; g=np.clip(g,.6,1.9); x*=g[:,None]
x/=np.abs(x).max(); x=np.tanh(x*1.35)/np.tanh(1.35)
fo=np.ones(n); k=int(.04*SR); fo[:k]=np.linspace(0,1,k); k=int(1.0*SR); fo[-k:]=np.cos(np.linspace(0,np.pi/2,k))**1.2; x*=fo[:,None]; x*=.80/np.abs(x).max()
sf.write('out/score.wav',x,SR,subtype='PCM_24')
for a in range(0,66,3): s=x[a*SR:(a+3)*SR]; print(a,round(20*np.log10(np.sqrt((s**2).mean())+1e-9),1),round(np.abs(s).max(),2),end=' | ')
