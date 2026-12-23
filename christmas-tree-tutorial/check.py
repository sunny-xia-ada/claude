import cv2,json,subprocess,numpy as np
from voices import asr,hear,clean,lazy_pinyin
f='out/tutorial.mp4'; q=cv2.QRCodeDetector(); 
def fr(t,p): subprocess.run(['ffmpeg','-y','-v','error','-ss',str(t),'-i',f,'-frames:v','1',p]); return cv2.imread(p)
for t in (122.0,134.0):
    im=fr(t,'out/q.png'); print(t,q.detectAndDecode(im)[0], '| at 390px wide:', q.detectAndDecode(cv2.resize(im,(390,693),interpolation=cv2.INTER_AREA))[0])
J=json.load(open('out/tutorial.json')); S={c['id']:c['say'] for c in json.load(open('src/script.json'))}
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32); r=asr(4); bad=0
for c,t,d in J['caps']:
    h=hear(r,x[int((t-.1)*16000):int((t+d+.1)*16000)],16000)
    if lazy_pinyin(clean(h))!=lazy_pinyin(clean(S[c])): bad+=1; print(c,h)
print('narration lines heard with music under them:',len(J['caps'])-bad,'/',len(J['caps']))
c=cv2.VideoCapture(f); p=None; same=run=mx=0; n=0
while True:
    ok,im=c.read()
    if not ok: break
    g=cv2.resize(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),(270,480)); n+=1
    if p is not None: s=np.abs(g.astype(int)-p).max()<3; run=run+1 if s else 0; mx=max(mx,run); same+=s
    p=g.astype(int)
print('frames',n,'still pairs',same,'longest still run',mx)
