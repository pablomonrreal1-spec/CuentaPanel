import subprocess,json,numpy as np,sys,os
from corta import tramos
SR=44100;N='/home/claude/lot/nuevo/';T=json.load(open(N+'codigo/textos.json'))
def pcm(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def trozos(f):
    a=pcm(f);_,s=tramos(f);r=[]
    for x,y in s:
        c=a[max(0,int((x-.05)*SR)):int((y+.14)*SR)].copy();n=int(.012*SR);m=int(.09*SR);c[:n]*=np.linspace(0,1,n);c[-m:]*=np.linspace(1,0,m)
        v=c[np.abs(c)>.02];c*=.15/np.sqrt((v**2).mean());r.append(c)
    return r
def sale(n,p,gap=.24):
    z=[p[0]];
    for q in p[1:]: z+= [np.zeros(int(gap*SR),np.float32),q]
    a=np.concatenate(z+[np.zeros(int(.1*SR),np.float32)]);open('/tmp/x.f32','wb').write(a.astype(np.float32).tobytes())
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','/tmp/x.f32','-af','highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=90:makeup=3,alimiter=limit=0.94','-b:a','64k',N+f'voz/e/{n}.mp3'],check=True)
    return [round(len(p[0])/SR,2),round(len(a)/SR,2)]
M={}
for b in range(6):
    s=trozos(f't{b+1}.mp3');assert len(s)==18,(b,len(s))
    for k in range(9):
        i=b*9+k;M[f'{i+1:02d}']=sale(f'{i+1:02d}',s[2*k:2*k+2])
        for t,c in zip(T[i],s[2*k:2*k+2]):
            v=len(t)/(len(c)/SR-.19)
            if not 8<v<24: print('ritmo raro',i+1,t,round(v,1))
s=trozos('t7.mp3');assert len(s)==8
for n,p in [('inicio',s[:1]),('buenas',s[1:3]),('empate',s[3:5]),('falsa',s[5:7]),('fin',s[7:])]: M[n]=sale(n,p,.12)
json.dump({'e':M},open(N+'codigo/tiempos.json','w'),separators=(',',':'));print(M)
