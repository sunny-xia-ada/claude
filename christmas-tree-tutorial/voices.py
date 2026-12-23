import sherpa_onnx, numpy as np, sys, re, glob, difflib
from pypinyin import lazy_pinyin, Style
m='/home/claude/tut/models/kokoro-multi-lang-v1_1'
S=['点树上的红挂饰，读一句祝福，再点一下收起来。','拇指和食指捏住，抓起一张卡片；松开，放回去。','长按图片发给朋友。朋友识别二维码，就能打开写着名字的圣诞树。']
def tts(n):
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=m+'/model.onnx',voices=m+'/voices.bin',tokens=m+'/tokens.txt',data_dir=m+'/espeak-ng-data',dict_dir=m+'/dict',lexicon=m+'/lexicon-us-en.txt,'+m+'/lexicon-zh.txt'),num_threads=n),rule_fsts=','.join(f'{m}/{x}-zh.fst' for x in('phone','date','number'))))
def asr(n):
    d=glob.glob('/home/claude/tut/models/sherpa-onnx-sense-voice*')[0]
    return sherpa_onnx.OfflineRecognizer.from_sense_voice(model=glob.glob(d+'/model*.onnx')[0],tokens=d+'/tokens.txt',num_threads=n,language='zh',use_itn=False)
clean=lambda s:re.sub(r'[^\u4e00-\u9fffA-Za-z0-9]','',s)
def hear(r,x,sr):
    s=r.create_stream(); s.accept_waveform(sr,x); r.decode_stream(s); return s.result.text
def f0(x,sr):
    w,h=1200,480; o=[]; e0=max(np.sqrt((x[i:i+w]**2).mean()) for i in range(0,len(x)-w,h))
    for i in range(0,len(x)-w,h):
        y=x[i:i+w]; 
        if np.sqrt((y**2).mean())<.25*e0: continue
        y=y-y.mean(); a=np.fft.irfft(abs(np.fft.rfft(y,4096))**2)[:w]; lo,hi=int(sr/450),int(sr/80); k=lo+int(a[lo:hi].argmax())
        if a[k]>.45*a[0]: o.append(sr/k)
    return np.array(o)
def work(ids):
    t,r=tts(1),asr(1); out=[]
    for sid in ids:
        ok=0;n=0;f=[];dur=0
        for s in S:
            g=t.generate(s,sid=sid,speed=1.0); x=np.array(g.samples,dtype=np.float32); h=hear(r,x,g.sample_rate)
            a,b=lazy_pinyin(clean(s),style=Style.TONE3),lazy_pinyin(clean(h),style=Style.TONE3)
            ok+=sum(z.size for z in difflib.SequenceMatcher(None,a,b,False).get_matching_blocks()); n+=max(len(a),len(b)); dur+=len(x)/g.sample_rate
            f.append(f0(x,g.sample_rate))
        f=np.concatenate(f); st=12*np.log2(f/np.median(f)); out.append((sid,ok/n,float(np.median(f)),float(st.std()),dur))
    return out
if __name__=='__main__':
    for sid in map(int,sys.argv[1:]):
        for x in work([sid]): print('%d acc=%.3f f0=%.0f st=%.2f dur=%.1f'%x,flush=True)
