# How closely does the pitch of a reading follow standard Mandarin tones (sandhi and neutral tones included)?
import re,numpy as np,sys
from voices import asr,clean
T={1:(5,5,5),2:(2.6,3.4,4.6),3:(2.2,1.3,1.2),4:(5,3.6,1.8)}
def f0(x,sr,h=.01):
    w=int(.04*sr); H=int(h*sr); o=[]; e0=np.sqrt((x**2).mean()); n=4096 if sr<30000 else 8192
    for i in range(0,len(x)-w,H):
        y=x[i:i+w]
        if np.sqrt((y**2).mean())<.18*e0: o.append(np.nan); continue
        y=(y-y.mean())*np.hanning(w); a=np.fft.irfft(abs(np.fft.rfft(y,n))**2)[:w]; q=np.hanning(w); b=np.fft.irfft(abs(np.fft.rfft(q,n))**2)[:w]; r=a/a[0]/(b/b[0]+1e-6)
        lo,hi=int(sr/650),min(int(sr/75),int(w*.75)); k=np.arange(lo,hi); c=r[lo:hi]-.02*np.log2(k/lo); j=int(c.argmax()); 
        o.append(sr/k[j] if r[k[j]]>.55 else np.nan)
    f=np.array(o); s=12*np.log2(f); m=np.nanmedian(s); s=s-m
    for i in range(1,len(s)-1): # octave slips
        while s[i]>11: s[i]-=12
        while s[i]<-11: s[i]+=12
    return s
def tones(ph): return [int(c) for c in ph if c.isdigit()]
def score(r,x,sr,ph,text):
    s=r.create_stream(); s.accept_waveform(sr,x); r.decode_stream(s); tk=[(t,u) for t,u in zip(s.result.tokens,s.result.timestamps) if re.match('[一-鿿]',t)]
    tt=tones(ph); n=len(clean(text))
    if len(tk)!=n or len(tt)!=n: return None
    p=f0(x,sr); on=[u for _,u in tk]+[tk[-1][1]+.3]; A=[];B=[];ok=0;N=0;bad=[]
    for i in range(n):
        if tt[i]==5: continue
        a,b=on[i]-.02,min(on[i+1]-.02,on[i]+.32); seg=p[int(a*100):int(b*100)]; seg=seg[~np.isnan(seg)]
        if len(seg)<6: continue
        seg=seg[len(seg)//4:]; q=[seg[:len(seg)//3].mean(),seg[len(seg)//3:2*len(seg)//3].mean(),seg[2*len(seg)//3:].mean()]
        A.append(q); B.append(T[tt[i]]); bad.append((tk[i][0],tt[i],[round(float(v),1) for v in q]))
    return A,B,bad
def corr(A,B): # range-normalised fit of measured pitch to the tone targets
    a=np.array(A); b=np.array(B); lv=np.corrcoef(a.ravel(),b.ravel())[0,1]; sl=np.corrcoef(a[:,2]-a[:,0],b[:,2]-b[:,0])[0,1]; return lv,sl
