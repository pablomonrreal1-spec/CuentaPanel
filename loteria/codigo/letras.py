import json,glob
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
f=TTFont(glob.glob('f/fontsource-ranchers*/package/files/ranchers-latin-400-normal.woff2')[0]); gs=f.getGlyphSet(); cm=f.getBestCmap(); o={}
for c in set('¡Lotería!Corre y se va corriendo'):
    g=cm[ord(c)]; p=SVGPathPen(gs,lambda v:str(round(v))); gs[g].draw(p); o[c]=[p.getCommands(),gs[g].width]
json.dump({'u':f['head'].unitsPerEm,'g':o},open('letras.json','w')); print(f['head'].unitsPerEm)
