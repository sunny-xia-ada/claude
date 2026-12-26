import sys,os,json,subprocess
from eng import *;import soundfile as sf
os.makedirs('wav',exist_ok=True)
lang=sys.argv[1];sid={'zh':36,'en':0}[lang];only=sys.argv[2:]
g=json.load(open('guide.json'));t=tts(2);r=asr(1)
for m in g:
    for s in m['stops']:
        if only and s['id'] not in only: continue
        out=[];rep=[]
        for p in s['text']:
            a=t.generate(p[lang],sid=sid,speed=1.0);x=np.array(a.samples,dtype=np.float32)
            h=hear(r,x,24000)
            A,B=(nz(p[lang]),nz(h)) if lang=='zh' else (ne(p[lang]),ne(h))
            rep.append((round(ed(A,B)/len(A),3),p[lang],h));out+= [x,np.zeros(int(24000*.55),dtype=np.float32)]
        w=f"wav/{m['id']}-{s['id']}-{lang}.wav";sf.write(w,np.concatenate(out),24000)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af','loudnorm=I=-17:TP=-1.5:LRA=11','-ar','24000','-ac','1','-b:a','56k',f"site/audio/{m['id']}-{s['id']}-{lang}.mp3"],check=True)
        json.dump(rep,open(f"wav/{m['id']}-{s['id']}-{lang}.json",'w'),ensure_ascii=False)
        print(m['id'],s['id'],lang,round(sum(map(len,out))/24000),[q[0] for q in rep],flush=True)
print('DONE',lang)
