# joins the scenes with short cross-fades, lays the narration at the filmed times, ducks the music under it
import json,subprocess,numpy as np,soundfile as sf
ORDER=['intro','open','touch','hand','dress','rec','card','end']; X=.3; SR=48000
J={n:json.load(open(f'out/{n}.json')) for n in ORDER}; F=lambda n:round(J[n]['len']*30)/30
t=0; off={}; 
for n in ORDER: off[n]=t; t+=F(n)-X
total=t+X; print('total %.2f'%total); [print(n,'%d:%05.2f'%divmod(off[n],60)) for n in ORDER]
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout; return np.frombuffer(r,np.float32).reshape(-1,2).copy()
N=int(total*SR); v=np.zeros((N,2),np.float32); caps=[]
for n in ORDER:
    for c,x in J[n]['cues'].items():
        a=load(f'out/say_{c}.wav'); a*=.13/np.sqrt((a[abs(a[:,0])>.01]**2).mean()); i=int((off[n]+x['t'])*SR); m=min(len(a),N-i); v[i:i+m]+=a[:m]; caps.append((c,off[n]+x['t'],x['d']))
m=load('out/music.wav')[:N]; m*=.10/np.sqrt((m**2).mean())
env=(np.convolve(abs(v[:,0]),np.ones(2400)/2400,'same')>.004).astype(np.float32); k=int(.35*SR); env=np.convolve(np.pad(env,(k//2,k//2),'edge')[::48],np.ones(k//48)/(k//48),'same'); env=np.interp(np.arange(N),np.arange(len(env))*48-k//2,env)
g=.75-.47*np.clip(env*1.6,0,1); f=np.ones(N); f[:SR]=np.linspace(0,1,SR); f[-int(2.2*SR):]*=np.linspace(1,0,int(2.2*SR))
o=v+m*(g*f)[:,None].astype(np.float32); o=np.tanh(o*1.05)/1.05; print('peak',abs(o).max()); sf.write('out/mix.wav',o*.95/max(.95,abs(o).max()),SR)
fc=''; last='0:v'
for i,n in enumerate(ORDER[1:],1): fc+=f'[{last}][{i}:v]xfade=transition=fade:duration={X}:offset={off[n]:.4f}[x{i}];'; last=f'x{i}'
cmd=['ffmpeg','-y','-v','error']+sum([['-i',f'out/{n}.mp4'] for n in ORDER],[])+['-i','out/mix.wav','-filter_complex',fc+f'[{last}]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]','-map','[v]','-map',f'{len(ORDER)}:a','-c:v','libx264','-preset','medium','-crf','24','-maxrate','1380k','-bufsize','5000k','-profile:v','high','-level','4.1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','128k','-ar','48000','-movflags','+faststart','-t','%.3f'%total,'out/tutorial.mp4']
subprocess.run(cmd,check=True); json.dump({'total':total,'off':off,'caps':caps},open('out/tutorial.json','w'))
