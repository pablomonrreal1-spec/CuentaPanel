import subprocess,json,numpy as np,sys,os
from corta import tramos
SR=44100;N='/home/claude/lot/nuevo/';T=json.load(open(N+'codigo/textos.json'))
def pcm(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def trozos(f,gap=.45):
    a=pcm(f);_,s=tramos(f,gap);r=[]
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
