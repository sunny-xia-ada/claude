import json,sys,numpy as np,soundfile as sf
sys.argv=sys.argv[:1]+sys.argv[1:]
from voices import tts,asr,hear,clean,lazy_pinyin
sid=int(sys.argv[1]); sp=float(sys.argv[2]); part=sys.argv[3:]
t,r=tts(1),asr(1); fix={'「':'','」':'','更多里':'更多，里'}
for c in json.load(open('src/script.json')):
    if part and c['id'][0] not in part: continue
    s=c['say']
    for a,b in fix.items(): s=s.replace(a,b)
    g=t.generate(c.get('tts',s),sid=sid,speed=sp); x=np.array(g.samples,dtype=np.float32); sr=g.sample_rate
    e=np.flatnonzero(abs(x)>.012); x=x[max(0,e[0]-600):e[-1]+1500]
    sf.write(f"out/say_{c['id']}.wav",x,sr); h=hear(r,x,sr)
    print(c['id'],'%.2f'%(len(x)/sr),'OK' if lazy_pinyin(clean(h))==lazy_pinyin(clean(s)) else 'DIFF '+h,flush=True)
