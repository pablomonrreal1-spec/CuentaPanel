import subprocess,numpy as np,sys
def tramos(f,gap=.45,th=.018):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','24000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    n=240;r=np.sqrt((a[:len(a)//n*n].reshape(-1,n)**2).mean(1));v=r>th*max(1,1) ;s=[];i=0
    idx=np.where(v)[0];ini=idx[0];ant=idx[0]
    for k in idx[1:]:
        if k-ant>gap*100: s.append((ini,ant));ini=k
        ant=k
    s.append((ini,ant)); return a,[(x/100,y/100+.01) for x,y in s if y-x>12]
if __name__=='__main__':
    for f in sys.argv[1:]:
        a,s=tramos(f);print(f,round(len(a)/24000,1),len(s),[round(y-x,2) for x,y in s])
