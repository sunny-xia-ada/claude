# Three little-girl readings. All are synthetic. 1: a stock Kokoro voice whose pitch and resonances are already child-like.
# 2: the same voice made a little smaller. 3: a clear adult voice moved into a child's range. Pitch and formants move together.
import numpy as np, pyworld as pw
from kok import kok
def shift(x,sr,formant,pitch):
    x=x.astype(np.float64); f,t=pw.harvest(x,sr,f0_floor=130,f0_ceil=650,frame_period=5); f=pw.stonemask(x,f,t,sr)
    sp=pw.cheaptrick(x,f,t,sr,f0_floor=130); ap=pw.d4c(x,f,t,sr); n=sp.shape[1]; k=np.arange(n)/formant; i=np.clip(k.astype(int),0,n-2); w=k-i
    warp=lambda a:(a[:,i]*(1-w)+a[:,i+1]*w).copy(order='C') # move the resonances up; the pitch curve keeps its shape, so the tones survive
    return pw.synthesize(f*pitch,warp(sp),warp(ap),sr,5).astype(np.float32),sr
VOICES={1:(23,None),2:(23,(1.08,1.10)),3:(43,(1.15,1.16))}
def girl(ph,n,speed=1.0):
    sid,sh=VOICES[n]; x,sr=kok(ph,sid,speed); x=x.astype(np.float32)
    return shift(x,sr,*sh) if sh else (x,sr)
