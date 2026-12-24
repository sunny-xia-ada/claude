# "Silent Night" (F. X. Gruber, 1818) into "We Wish You a Merry Christmas" (trad.), both public domain.
# Own arrangement, played by recorded instruments: MuseScore_General soundfont (MIT, parts CC0/PD).
import numpy as np, mido, subprocess, soundfile as sf, sys
from scipy.signal import fftconvolve, butter, sosfilt, sosfiltfilt, resample_poly
from concurrent.futures import ThreadPoolExecutor
SF='/usr/share/sounds/sf2/MuseScore_General_Full.sf2'; SR=48000; DUR=64.0
rng=np.random.default_rng(4)
N0={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def P(s):
    a={'#':1,'b':-1}.get(s[1],0) if len(s)>2 else 0; return N0[s[0]]+a+12*(int(s[-1])+1)
A0=3.6; BA=1.8; B0=45.0; BB=1.0
def ta(b,q=0.): return A0+(b-1)*BA+q*BA/3                    # Silent Night, bar 1.. (3/4 at 100)
def tb(b,q=0.): return B0+(b-1)*BB+q*BB/3                    # We Wish You, bar 1.. (3/4 at 180)
parts={}   # name -> dict(prog,bank,notes[(t,dur,pitch,vel)],cc[(t,val)])
def part(n,prog,gain,pan,wet,drum=False): parts[n]=dict(prog=prog,g=gain,pan=pan,wet=wet,drum=drum,n=[],cc=[])
part('celesta',8,2.1,.18,.42); part('harp',46,1.25,-.32,.40); part('violins',48,.62,-.18,.38); part('violas',48,.62,.10,.38); part('celli',48,.62,.28,.34); part('bass',43,.60,.30,.25)
part('flute',73,.40,.10,.42); part('horn',60,.50,-.25,.48); part('trumpet',56,.26,.22,.46); part('choir',52,.50,0.,.55); part('glock',9,.60,.30,.48); part('bells',14,.42,-.10,.55); part('pizz',45,1.35,-.08,.34); part('timp',47,.55,.05,.45); part('perc',0,.62,.12,.40,True); part('clar',71,.46,-.12,.4)
def note(n,t,d,p,v,hum=.006): 
    p=P(p) if isinstance(p,str) else p; parts[n]['n'].append((max(0,t+rng.normal(0,hum)),d,p,int(np.clip(v+rng.normal(0,2.5),12,120))))
def cc(n,*kv): parts[n]['cc']+=list(kv)      # (time,value) expression points, interpolated
def mel(n,tf,bar,seq,v,oc=0,leg=1.0,hum=.006):
    q=0.
    for p,d in seq:
        if p: 
            b,x=divmod(q,3); note(n,tf(bar+int(b),x),(tf(1,d)-tf(1,0))*leg,P(p)+12*oc,v+(4 if x==0 else 0),hum)
        q+=d
S=lambda s:[((None if a=='-' else a),float(b)) for a,b in (x.split(':') for x in s.split())]
SN1=S('G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3'); SN2=S('D5:2 D5:1 B4:3 C5:2 C5:1 G4:3'); SN3=S('A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3'); SN5=S('D5:2 D5:1 F5:1.5 D5:.5 B4:1'); SN6=S('C5:3 E5:3'); SN7=S('C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:3')
H1=S('E4:1.5 F4:.5 E4:1 C4:3 E4:1.5 F4:.5 E4:1 C4:3'); H2=S('B4:2 B4:1 G4:3 G4:2 G4:1 E4:3'); H3=S('F4:2 F4:1 A4:1.5 G4:.5 F4:1 E4:1.5 F4:.5 E4:1 C4:3'); H5=S('B4:2 B4:1 D5:1.5 B4:.5 G4:1'); H6=S('G4:3 C5:3'); H7=S('G4:1 E4:1 C4:1 D4:1.5 D4:.5 B3:1 C4:3')
ch={**{b:'C' for b in(-1,1,2,3,4,7,8,11,12,15,16,19,20,21,23)},0:'C',5:'G',6:'G',17:'G',18:'G',22:'G',9:'F',10:'F',13:'F',14:'F'}
LOW={'C':('C3','G3','E3'),'G':('G2','D3','F3'),'F':('F2','C3','A3')}; ARP={'C':'C3 G3 C4 E4 G4 E4','G':'G2 D3 G3 B3 F4 B3','F':'F2 C3 F3 A3 C4 A3'}; BS={'C':'C2','G':'G1','F':'F1'}
# harp all the way through the carol, quieter under the melody
for b in range(-1,24):
    if b in(19,20): continue
    v=46 if b<1 else 42 if b<9 else 50 if b<17 else 62 if b<19 else 40
    if b==23: 
        for i,p in enumerate(('C3','G3','C4','E4','G4','C5')): note('harp',ta(b)+i*.09,2.6,p,42)
        continue
    for i,p in enumerate(ARP[ch[b]].split()): note('harp',ta(b,i*.5),1.5,p,v-(0 if i==0 else 7))
# music-box opening
for b,s in((-1,'E5:1 G5:1 C6:1'),(0,'B5:1 G5:1 D5:1')): mel('celesta',ta,b,S(s),44,0,2.2)
mel('celesta',ta,1,SN1,58,1,1.6); mel('celesta',ta,5,SN2,52,1,1.6)
mel('flute',ta,5,SN2,60,0,.97); mel('clar',ta,5,H2,52,0,.97)
mel('violins',ta,9,SN3+SN3,66,0,1.03); mel('violas',ta,9,H3+H3,56,0,1.03); mel('flute',ta,13,SN3,50,1,.95)
mel('violins',ta,17,SN5+SN6,84,0,1.03); mel('violins',ta,17,SN5+SN6,78,1,1.03); mel('violas',ta,17,H5+H6,80,0,1.03); mel('horn',ta,17,H5+H6,74,0,1.0); mel('trumpet',ta,19,SN6,66,0,1.0); mel('flute',ta,17,SN5+SN6,66,1,.98)
mel('violins',ta,21,SN7,58,0,1.03); mel('violas',ta,21,H7,50,0,1.03); mel('celesta',ta,21,SN7,50,1,1.6); 
for b in range(-1,24):   # sustained low strings, joined where the chord stays
    if b>-1 and ch[b]==ch[b-1] and b not in(9,17,19,21): continue
    e=b
    while e+1<24 and ch[e+1]==ch[b] and e+1 not in(9,17,19,21): e+=1
    d=(e-b+1)*BA; v=40 if b<5 else 50 if b<17 else 78 if b<21 else 46
    for p in LOW[ch[b]]: note('celli',ta(b),d*1.02,p,v,.003)
    if b>=5: note('bass',ta(b),d,P(BS[ch[b]])+12,v,.003)
cc('celli',(0,50),(3.6,70),(18,84),(32,92),(35.7,122),(37,127),(39.4,104),(43,74),(44.8,40),(45,96))
cc('violins',(0,90),(18,84),(20,100),(25,96),(27,106),(32.2,96),(34,116),(36,127),(38,122),(39.5,98),(42,86),(44.6,50),(45,104)); cc('violas',(18,80),(32,96),(36,124),(39.5,96),(44.6,48),(45,104))
# baubles light up: one glockenspiel note each (bars 13-18)
BAUB=[]
for b,c in((13,'A5 C6 F5'),(14,'C6 A5 F6'),(15,'G5 C6 E6'),(16,'E6 G6 C7'),(17,'D6 G6 B6 D6 F6 G6'),(18,'F6 G6 B6 D7 F7 G7')):
    c=c.split(); st={2:(1.,2.),3:(0.,1.,2.)}.get(len(c),tuple(np.arange(6)*.5))
    for x,p in zip(st,c): BAUB.append(ta(b,x)); note('glock',ta(b,x),1.2,p,44+3*(b-12),.002)
# the star: bar 19
for i,p in enumerate('C3 E3 G3 C4 E4 G4 C5 E5 G5 C6 E6 G6 C7'.split()): note('harp',ta(18,2.)+i*.044,1.8,p,58+i*2,.002); 
for i,p in enumerate('C3 G3 C4 E4 G4 C5 E5 G5 C6'.split()): note('harp',ta(19)+i*.018,3.4,p,76,.001)
for b,s in((19,'C4 E4 G4 C5'),(20,'C4 G4 C5 E5')): [note('choir',ta(b),BA*1.03,p,78,.002) for p in s.split()]
for b,s in((21,'G4 C5'),(22,'G4 B4'),(23,'G4 C5')): [note('choir',ta(b),BA*(1.0 if b<23 else .8),p,46) for p in s.split()]
cc('choir',(35.9,70),(36.6,112),(38.8,116),(39.6,80),(43.5,60),(44.8,20))
for b,q,p,v in((19,0,'C5',92),(19,1.5,'G4',70),(20,0,'C5',84),(20,1.5,'G4',66),(21,0,'E4',52)): note('bells',ta(b,q),3.2,p,v,.001)
for i,p in enumerate('C6 E6 G6 C7 G6 E6 C7 G6 E6 C6 G6 E6'.split()): note('glock',ta(19,i*.5),1.2,p,64-2*i,.002); note('celesta',ta(19,i*.5+.25),1.,p,58-2*i,.002)
for i in range(24): note('timp',ta(18,1.5)+i*.0375*1.0,.09,'G2',26+int(i*2.4),.001)
note('timp',ta(19),2.,'C3',92,.001); note('timp',ta(20),1.5,'C3',62)
note('perc',ta(19),3.5,49,70,.001)
for i in range(30): note('perc',ta(18,.6)+i*.048,.3,59,14+int(i*1.35),.002)
# ---- We Wish You a Merry Christmas, F major
W=S('F4:1 F4:.5 G4:.5 F4:.5 E4:.5 D4:1 D4:1 D4:1 G4:1 G4:.5 A4:.5 G4:.5 F4:.5 E4:1 C4:1 C4:1 A4:1 A4:.5 Bb4:.5 A4:.5 G4:.5 F4:1 D4:1 C4:.5 C4:.5 D4:1 G4:1 E4:1 F4:2')
WH=S('A3:1 A3:.5 C4:.5 A3:.5 C4:.5 Bb3:1 Bb3:1 Bb3:1 B3:1 B3:.5 D4:.5 B3:.5 B3:.5 C4:1 G3:1 G3:1 E4:1 E4:.5 G4:.5 E4:.5 C#4:.5 D4:1 A3:1 A3:.5 A3:.5 Bb3:1 Bb3:1 Bb3:1 A3:2')
CH=['F','Bb','G7','C','A7','Dm','C7','F']; BASS={'F':'F2','Bb':'Bb2','G7':'B2','C':'C3','A7':'C#3','Dm':'D3','C7':'C3'}; OFF={'F':'A3 C4 F4','Bb':'Bb3 D4 F4','G7':'G3 D4 F4','C':'G3 C4 E4','A7':'G3 A3 E4','Dm':'A3 D4 F4','C7':'Bb3 C4 E4'}; ALT={'F':'C2','Bb':'F2','G7':'G2','C':'G2','A7':'A2','Dm':'A2','C7':'G2'}
for r,b0 in((0,1),(1,9)):
    note('celesta' if r==0 else 'violins',tb(b0,-1),.3,'C5' if r==0 else 'C5',62); 
    if r==0: note('flute',tb(1,-1),.28,'C5',66); note('pizz',tb(1,-1),.3,'C4',60)
    else: note('trumpet',tb(9,-1),.28,'C4',62); note('horn',tb(9,-1),.28,'C4',62)
    if r==0:
        mel('flute',tb,b0,W,72,1,.80); mel('celesta',tb,b0,W,66,1,1.4); mel('glock',tb,b0,W,40,1,1.2); mel('clar',tb,b0,WH,62,1,.8); mel('pizz',tb,b0,W,64,0,.8)
    else:
        mel('violins',tb,b0,W,84,1,.92); mel('violins',tb,b0,W,72,0,.92); mel('flute',tb,b0,W,66,2,.85); mel('trumpet',tb,b0,W,70,0,.82); mel('horn',tb,b0,WH,72,0,.9); mel('violas',tb,b0,WH,72,1,.92); mel('glock',tb,b0,W,46,1,1.2)
    for i,c in enumerate(CH):
        b=b0+i; last=(r==1 and i==7)
        if last: continue
        note('pizz',tb(b),.5,BASS[c],80); note('bass',tb(b),.5 if r==0 else .9,BASS[c],62 if r==0 else 78); 
        for q in(1,2):
            if r==0 and i==7 and q==2: continue
            for p in OFF[c].split(): note('pizz',tb(b,q),.3,p,54+6*r)
        for k,p in enumerate(OFF[c].split()): note('celli',tb(b),.97,P(p)-(12 if k==0 else 0),44+22*r,.003)
        note('harp',tb(b),.8,BASS[c],56); [note('harp',tb(b,.5+k*.5),.6,p,46+6*r) for k,p in enumerate((OFF[c].split()*2)[:5])]
        if r==1: [note('choir',tb(b),.98,p,58,.002) for p in OFF[c].split()]; note('timp',tb(b),.5,{'F':'F2','Bb':'Bb2','G7':'G2','C':'C3','A7':'A2','Dm':'D3','C7':'C3'}[c],54)
        if r==1 and i in(0,2,4,6): note('bells',tb(b),2.,{0:'F4',2:'G4',4:'A4',6:'G4'}[i],58)
for b in range(-1,16):       # sleigh bells: one shake to a beat, lighter in between
    for q in(0,1,2): note('perc',tb(b,q) if b>0 else tb(b,q),.3,83,(50 if q==0 else 36)+(6 if b>8 else 0)-(16 if b<1 else 0),.003)
note('perc',tb(9),2.5,49,54,.001); note('perc',tb(16),3.5,49,66,.001)
for i in range(18): note('timp',tb(15,.6)+i*.045,.09,'C3',34+int(i*2.6),.001)
# last chord
for p in 'F2 C3 F3 A3 C4 F4'.split(): note('celli',tb(16),2.6,p,72,.002)
for p in 'F5 A5 C6 F6'.split(): note('violins',tb(16),2.6,p,70,.002)
for p in 'F3 A3 C4 F4'.split(): note('horn',tb(16),2.2,p,66,.002)
for p in 'F4 A4 C5 F5'.split(): note('choir',tb(16),2.7,p,66,.002)
note('bass',tb(16),2.6,'F2',78); note('timp',tb(16),2.,'F2',88); note('bells',tb(16),3.8,'F4',80); note('bells',tb(16)+.06,3.6,'C5',60)
for i,p in enumerate('F2 C3 F3 A3 C4 F4 A4 C5 F5 A5 C6 F6'.split()): note('harp',tb(16)+i*.03,3.4,p,72,.001)
for i,p in enumerate('F5 A5 C6 F6 A6 C7 F7'.split()): note('celesta',61.0+i*.17,2.4,p,54-3*i,.002); note('glock',61.0+i*.17,2.2,p,36-2*i,.002)
cc('choir',(45,70),(53,96),(60,112),(61.2,84),(62.8,40)); cc('violins',(53,112),(60,118),(61,92),(62.7,40)); cc('celli',(53,108),(60,116),(61,90),(62.7,40)); cc('violas',(53,110),(60,110)); cc('horn',(30,96),(35.7,116),(38.9,110),(39.5,80),(53,100),(60,108),(62.2,50))
def render(n):
    p=parts[n]; ev=[]
    chn=9 if p['drum'] else 0
    for t,d,k,v in p['n']: ev+=[(t,1,mido.Message('note_on',channel=chn,note=k,velocity=v)),(t+d,0,mido.Message('note_off',channel=chn,note=k))]
    if p['cc']:
        T,V=zip(*sorted(p['cc'])); g=np.arange(0,DUR,.05); last=-1
        for t,v in zip(g,np.interp(g,T,V)):
            if int(v)!=last: last=int(v); ev.append((t,-1,mido.Message('control_change',channel=chn,control=11,value=last)))
    ev.sort(key=lambda e:(e[0],e[1])); m=mido.MidiFile(ticks_per_beat=480); tr=mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.Message('control_change',channel=chn,control=91,value=0)); tr.append(mido.Message('control_change',channel=chn,control=93,value=0)); tr.append(mido.Message('program_change',channel=chn,program=p['prog'],time=0)); c=0
    for t,_,e in ev: k=int(round(t*960)); e.time=max(0,k-c); c=max(c,k); tr.append(e)
    m.save(f'mus/{n}.mid'); subprocess.run(['fluidsynth','-ni','-R','0','-C','0','-g','0.6','-r',str(SR),'-T','wav','-O','float','-F',f'mus/{n}.wav',SF,f'mus/{n}.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    x,_=sf.read(f'mus/{n}.wav',always_2d=True); L=int((DUR+4)*SR); y=np.zeros((L,2)); k=min(L,len(x)); y[:k]=x[:k]; return y
if __name__=='__main__':
    with ThreadPoolExecutor(4) as ex: st=dict(zip(parts,ex.map(render,parts)))
    # hall: smooth diffuse tail, highs die first
    L=int(2.9*SR); t=np.arange(L)/SR; r2=np.random.default_rng(9); ir=np.zeros((L,2))
    for lo,hi,rt in((90,350,2.3),(350,1400,2.1),(1400,4000,1.5),(4000,9000,.8)): ir+=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),r2.normal(0,1,(L,2)),axis=0)*np.exp(-6.9*t/rt)[:,None]
    ir*=np.clip((t-.018)/.03,0,1)[:,None]; ir/=np.sqrt((ir**2).sum(0))
    dry=0;wet=0
    for n,p in parts.items():
        x=st[n]; e=np.sqrt((x**2).mean()); print(f'{n:9s} rms {20*np.log10(e+1e-9):6.1f} peak {np.abs(x).max():.3f} notes {len(p["n"])}')
        mid=x.mean(1,keepdims=True); x=mid+(x-mid)*.7; a=(p['pan']+1)*np.pi/4; x=x*np.array([np.cos(a),np.sin(a)])*1.414*p['g']; dry=dry+x*(1-p['wet']*.45); wet=wet+x*p['wet']
    w=np.stack([fftconvolve(wet[:,c],ir[:,c])[:len(wet)] for c in(0,1)],1); y=(dry+w*1.15)[:int(DUR*SR)]
    y=sosfiltfilt(butter(2,32,'high',fs=SR,output='sos'),y,axis=0); y=y-.22*sosfilt(butter(1,5200,'high',fs=SR,output='sos'),y,axis=0)
    # gentle ride: lifts the music-box opening so it is audible on a phone
    e=np.sqrt(np.convolve((y**2).mean(1),np.hanning(SR*3)/(SR*1.5),'same')+1e-8); g=(np.median(e)/e)**.38; y*=np.clip(g,.55,2.2)[:,None]; pk=np.abs(y).max(); y=y/pk; y=np.where(np.abs(y)>.5,np.sign(y)*(.5+.5*np.tanh((np.abs(y)-.5)/.5)),y)
    k=int(.03*SR); y[:k]*=np.linspace(0,1,k)[:,None]; k=int(1.3*SR); y[-k:]*=(np.cos(np.linspace(0,np.pi/2,k))**1.3)[:,None]
    y*=.89/np.abs(y).max(); sf.write('out/carol.wav',y,SR,subtype='PCM_24')
    np.save('assets/baub_t.npy',np.array(BAUB))
    print('crest',round(20*np.log10(np.abs(y).max()/np.sqrt((y**2).mean())),1)); 
    for a in range(0,64,4): s=y[a*SR:(a+4)*SR]; print(a,round(20*np.log10(np.sqrt((s**2).mean())+1e-9),1),end=' | ')
