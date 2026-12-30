# Junta el nombre ya grabado (t1–t6) con el verso nuevo (v1–v5)
import json,sys
import arma0 as A
from corta import tramos
def partes(f,n):
    for g in (.45,.55,.65,.75,.85,.95):
        s=A.trozos(f,g)
        if len(s)==n: return s
    raise SystemExit(f'{f}: no salen {n} tramos')

N=[11,11,11,11,10];V=[]
for i,n in enumerate(N,1): V+=partes(f'v{i}.mp3',n)
nom=[]
for b in range(1,7): nom+=partes(f't{b}.mp3',18)[0::2]
assert len(V)==len(nom)==54
M=json.load(open(A.N+'codigo/tiempos.json'))['e']
for i in range(54):
    k=f'{i+1:02d}';M[k]=A.sale(k,[nom[i],V[i]]);r=len(A.T[i][1])/(len(V[i])/A.SR-.19)
    print(k,M[k],round(r,1),'<<<' if not 9<r<24 else '')
json.dump({'e':M},open(A.N+'codigo/tiempos.json','w'),separators=(',',':'))
