import sherpa_onnx,re,numpy as np,glob
d="/home/user/w/models/kokoro-multi-lang-v1_1/"
def tts(n=2):
    c=sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=d+"model.onnx",voices=d+"voices.bin",tokens=d+"tokens.txt",data_dir=d+"espeak-ng-data",dict_dir=d+"dict",lexicon=",".join(d+x for x in("lexicon-custom.txt","lexicon-us-en.txt","lexicon-zh.txt"))),num_threads=n),rule_fsts=",".join(d+f for f in("phone-zh.fst","date-zh.fst","number-zh.fst")),max_num_sentences=1)
    return sherpa_onnx.OfflineTts(c)
def asr(n=2):
    s="/home/user/w/models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17/"
    return sherpa_onnx.OfflineRecognizer.from_sense_voice(model=s+"model.int8.onnx",tokens=s+"tokens.txt",use_itn=False,num_threads=n)
def hear(r,x,sr):
    import scipy.signal as S
    st=r.create_stream();st.accept_waveform(sr,x);r.decode_stream(st);return st.result.text
def nz(t): return re.sub(r"[^\u4e00-\u9fff]","",t)
def ne(t): return re.sub(r"[^a-z ]","",t.lower().replace("-"," ")).split()
def ed(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
