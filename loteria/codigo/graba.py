from piper import PiperVoice,SynthesisConfig
import json,numpy as np,subprocess,os,glob
T=json.load(open('voz/textos.json'))
FR={'inicio':['¡Corre, y se va corriendo!',''],'buenas':['¡Buenas!','¡Tenemos lotería!'],'empate':['¡Buenas!','¡Hay empate en la mesa!'],'falsa':['¡Ay, ay, ay!','¡Falsa alarma!'],'fin':['¡Se acabó la baraja!','']}
def arr(x): return x.replace('p’al','pal').replace('pa’','pa').replace('violoncello','violonchelo')
def trim(a,sr):
    th=.012; i=np.where(np.abs(a)>th)[0]; return a[max(0,i[0]-int(.02*sr)):i[-1]+int(.09*sr)]
meta={}
for k,m in [('a','es_MX-claude-high'),('o','es_MX-ald-medium')]:
    d=f'voz/m_{m}/vits-piper-{m}'
    t=PiperVoice.load(f'{d}/{m}.onnx')
    os.makedirs(f'sitio/voz/{k}',exist_ok=True); meta[k]={}
    def di(x,v):
        w=np.concatenate([c.audio_float_array for c in t.synthesize(x,SynthesisConfig(length_scale=1/v,noise_scale=.6,noise_w_scale=.7))]); return trim(w,22050),22050
    items=[(f'{i+1:02d}',f'¡{n}!',g+'.') for i,(n,g) in enumerate(T)]+[(a,*b) for a,b in FR.items()]
    for f,n,g in items:
        a,sr=di(arr(n),.88); a=a/np.abs(a).max()*.95; seg=[a]
        t1=len(a)/sr
        if g: b,_=di(arr(g),1.06); seg+=[np.zeros(int(.26*sr),np.float32),b/np.abs(b).max()*.8]
        w=np.concatenate(seg); 
        import soundfile as sf; sf.write('/tmp/x.wav',w,sr)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/x.wav','-af','highpass=f=90,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=4,aecho=0.9:0.5:38|71:0.13|0.07,alimiter=limit=0.95,apad=pad_dur=0.12','-ar','24000','-ac','1','-b:a','48k',f'sitio/voz/{k}/{f}.mp3'],check=True)
        meta[k][f]=[round(t1+.05,2),round(len(w)/sr+.15,2)]
json.dump(meta,open('voz/tiempos.json','w'),separators=(',',':'))
for k in meta: print(k,max(v[1] for v in meta[k].values()),sum(v[1] for v in meta[k].values()))
