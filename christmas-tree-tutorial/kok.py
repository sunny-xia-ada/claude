import numpy as np, onnxruntime as ort, sys
M='/home/claude/tut/models/kokoro-multi-lang-v1_1/'
V={}
for l in open(M+'tokens.txt',encoding='utf8'):
    l=l.rstrip('\n'); k,i=l.rsplit(' ',1); V[k if k else ' ']=int(i)
V[' ']=V.get(' ',16)
o=ort.SessionOptions(); o.intra_op_num_threads=1
S=None
def kok(ph,sid,speed=1.0):
    global S,ST
    if S is None: S=ort.InferenceSession(M+'model.onnx',o); ST=np.fromfile(M+'voices.bin',np.float32).reshape(-1,510,1,256)
    miss=[c for c in ph if c not in V]; assert not miss,miss
    ids=[V[c] for c in ph]
    n={i.name:i.type for i in S.get_inputs()}
    f={k:v for k,v in zip(n,[np.array([[0]+ids+[0]],np.int64),ST[sid,len(ids)],np.array([speed],np.float32)])}
    return S.run(None,f)[0].reshape(-1),24000
if __name__=='__main__':
    from pron import P; import soundfile as sf
    x,sr=kok(P['f3'],3); print([ (i.name,i.shape,i.type) for i in S.get_inputs()],[ (i.name,i.shape) for i in S.get_outputs()], len(x)/sr); sf.write('out/k3.wav',x,sr)
