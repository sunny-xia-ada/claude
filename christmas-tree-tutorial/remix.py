# New narration under the same picture: rebuilds only the sound track, then swaps it in (the video stream is copied untouched)
import json,subprocess,sys,numpy as np,soundfile as sf
KIND=sys.argv[1] if len(sys.argv)>1 else 'new'; NAME={'new':'tutorial2','girl':'tutorial3'}[KIND]; SR=48000; X=.3; J=json.load(open('out/tutorial.json')); total=J['total']; SHIFT={'b1':-.12,'c4':.2}
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout; return np.frombuffer(r,np.float32).reshape(-1,2).copy()
N=int(total*SR); v=np.zeros((N,2),np.float32); caps=[]
for c,t,d in J['caps']:
    t+=SHIFT.get(c,0)
    if 1:
        a=load(f'out/{KIND}_{c}.wav'); a*=.13/np.sqrt((a[abs(a[:,0])>.01]**2).mean()); i=int(t*SR); m=min(len(a),N-i); v[i:i+m]+=a[:m]; caps.append((c,t,m/SR))
m=load('out/music.wav')[:N]; m*=.10/np.sqrt((m**2).mean())
env=(np.convolve(abs(v[:,0]),np.ones(2400)/2400,'same')>.004).astype(np.float32); k=int(.35*SR); env=np.convolve(np.pad(env,(k//2,k//2),'edge')[::48],np.ones(k//48)/(k//48),'same'); env=np.interp(np.arange(N),np.arange(len(env))*48-k//2,env)
g=.75-.47*np.clip(env*1.6,0,1); f=np.ones(N); f[:SR]=np.linspace(0,1,SR); f[-int(2.2*SR):]*=np.linspace(1,0,int(2.2*SR))
o=v+m*(g*f)[:,None].astype(np.float32); o=np.tanh(o*1.05)/1.05; print('peak',abs(o).max()); sf.write('out/mix2.wav',o*.95/max(.95,abs(o).max()),SR)
subprocess.run(['ffmpeg','-y','-v','error','-i','out/tutorial.mp4','-i','out/mix2.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','128k','-ar','48000','-movflags','+faststart','-t','%.3f'%total,f'out/{NAME}.mp4'],check=True); json.dump({'total':total,'caps':caps},open(f'out/{NAME}.json','w'))
