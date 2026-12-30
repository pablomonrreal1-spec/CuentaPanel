R=lambda p:open(p,encoding='utf8').read();N='/home/claude/lot/nuevo/';V='/home/claude/lot/loteria/';h=R(V+'index.html')
for a,b in [('estilo.css',R(N+'codigo/estilo.css')+R(N+'codigo/acabado.css')),('arte.js',R(N+'codigo/arte.js')),('juego.js',R(N+'codigo/juego.js')),('tiempos.json',R(N+'codigo/tiempos.json'))]:
    o=R(V+'codigo/'+a);assert h.count(o)==1;h=h.replace(o,b)
h=h.replace('width="900" height="672"','width="900" height="697"');open(N+'index.html','w',encoding='utf8').write(h)
