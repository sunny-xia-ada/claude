import numpy as np, onnxruntime as ort, re
from pron import P,CUES
M='/home/claude/tut/models/vits-melo-tts-zh_en/'
TK={l.rsplit(' ',1)[0]:int(l.rsplit(' ',1)[1]) for l in open(M+'tokens.txt',encoding='utf8') if l.strip()}
LX={}
for l in open(M+'lexicon.txt',encoding='utf8'):
    w=l.split(' ',1)[0]
    if len(w)==1 and '一'<=w<='鿿': LX.setdefault(w,l.split()[1:])
OV={'长':['ch','ang'],'着':['zh','e'],'了':['l','e'],'的':['d','e'],'还':['h','ai'],'乐':['l','e'],'只':['zh','ir'],'和':['h','e'],'么':['m','e'],'会':['h','ui'],'重':['ch','ong']}
def seq(c,liao=()):
    T=[int(d) for d in P[c['id']] if d.isdigit()]; i=0; ph=[];tn=[]
    for ch in re.sub('[「」]','',c['say']):
        if ch in LX:
            e=OV.get(ch) or LX[ch][:len(LX[ch])//2]
            if ch=='乐' and '换音乐' in c['say']: e=['y','ve']
            if ch=='了' and '存不了' in c['say'] : e=['l','iao']
            ph+=e; tn+=[T[i]]*len(e); i+=1
        else: ph.append({'，':',','。':'.','！':'!'}[ch]); tn.append(0)
    assert i==len(T); return ph,tn
S=None
def melo(c,speed=1.0):
    global S
    if S is None:
        o=ort.SessionOptions(); o.intra_op_num_threads=2; S=ort.InferenceSession(M+'model.onnx',o)
    ph,tn=seq(c); a=[0]; b=[0]
    for p,t in zip(['_']+ph+['_'],[0]+tn+[0]): a+=[TK[p],0]; b+=[t,0]
    np.random.seed(1); r=S.run(None,{'x':np.array([a]),'x_lengths':np.array([len(a)]),'tones':np.array([b]),'sid':np.array([1]),'noise_scale':np.array([.6],np.float32),'length_scale':np.array([1/speed],np.float32),'noise_scale_w':np.array([.6],np.float32)})[0]
    return r.reshape(-1).astype(np.float32),44100
if __name__=='__main__':
    import soundfile as sf
    from tone import *
    o=ort.InferenceSession(M+'model.onnx'); print([i.name for i in o.get_inputs()], o.get_modelmeta().custom_metadata_map)
    for c in CUES: print(c['id'],*[f'{x}{y}' for x,y in zip(*seq(c))])
    r=asr(2);A=[];B=[];m=0
    for c in CUES:
        x,sr=melo(c); s=score(r,x,sr,P[c['id']],c['say']); h=hear(r,x,sr) if 0 else ''
        if s is None: m+=1; continue
        A+=s[0];B+=s[1]
    print('melo',corr(A,B),'miss',m)
