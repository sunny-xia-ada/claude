import json,subprocess,sys,numpy as np
from voices import asr,hear,clean,lazy_pinyin
r=asr(2); S={c['id']:c['say'] for c in json.load(open('src/script.json'))}; J=json.load(open(f'out/{sys.argv[1]}.json'))
ld=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32)
x=ld(f'out/{sys.argv[1]}.mp4'); b=[(c,h) for c,t,d in J['caps'] for h in [hear(r,x[int((t-.1)*16000):int((t+d+.1)*16000)],16000)] if lazy_pinyin(clean(h))!=lazy_pinyin(clean(S[c]))]; print('final mix lines ok',23-len(b),b,'min gap %.2f'%min(J['caps'][i+1][1]-J['caps'][i][1]-J['caps'][i][2] for i in range(22)))
y=ld(f'out/{sys.argv[2]}.mp3'); n=len(y)/16000; print('%.1f'%n); [print(hear(r,y[int(i*n/3*16000):int((i+1)*n/3*16000)],16000)) for i in range(3)]
