import re,json,shutil
from playwright.sync_api import sync_playwright
P='/home/claude/cuentapanel/';e=open('src/emblema.svg').read()
def svg(k): # k = tamaño del cofre dentro del cuadro
    s=512*k/190;return f'''<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 512 512" style="display:block"><defs><radialGradient id="q" cx=".5" cy=".45" r=".62"><stop offset="0" stop-color="#3f8a6c"/><stop offset=".55" stop-color="#1c4a3b"/><stop offset="1" stop-color="#0f2a24"/></radialGradient></defs><rect width="512" height="512" fill="url(#q)"/><ellipse cx="256" cy="{256+78*s}" rx="{100*s}" ry="{9*s}" fill="#07140f" opacity=".5"/><g transform="translate({256-120*s} {256-117*s}) scale({s})">{e}</g></svg>'''
with sync_playwright() as p:
    b=p.chromium.launch()
    for n,z,k in [('logo-app-180',180,.8),('logo-app-192',192,.8),('logo-app-512',512,.8),('logo-app-redondo-512',512,.6)]:
        x=b.new_page(viewport={'width':z,'height':z});x.set_content(f'<body style="margin:0">{svg(k)}');x.screenshot(path=f'{P}{n}.png')
    b.close()
C='https://cdn.jsdelivr.net/gh/pablomonrreal1-spec/CuentaPanel@quien-lo-tiene/'
m={"id":"un-millon-de-mentiras","name":"Un Millón de Mentiras","short_name":"Un Millón","lang":"es","start_url":"./index.html","scope":"./","display":"standalone","background_color":"#0f2a24","theme_color":"#0f2a24","icons":[{"src":C+"logo-app-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":C+"logo-app-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":C+"logo-app-redondo-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}
for d in ['','jugar/','millon/','juego/']: json.dump(m,open(f'{P}{d}instalar.json','w'),ensure_ascii=False)
b=open('build.py').read()
o='<link rel="icon" type="image/png" href="icono-192.png"><link rel="apple-touch-icon" href="icono-180.png"><link rel="manifest" href="manifest.json">';assert o in b
b=b.replace(o,f'<link rel="icon" type="image/png" sizes="192x192" href="{C}logo-app-192.png"><link rel="apple-touch-icon" sizes="180x180" href="{C}logo-app-180.png"><link rel="manifest" href="instalar.json">').replace('apple-mobile-web-app-title" content="Un Millón de Mentiras"','apple-mobile-web-app-title" content="Un Millón"')
open('build.py','w').write(b)
from PIL import Image,ImageDraw
W=Image.new('RGB',(1060,520),'#888');W.paste(Image.open(P+'logo-app-512.png').convert('RGB'),(4,4));i=Image.open(P+'logo-app-redondo-512.png').convert('RGB');k=Image.new('L',i.size);ImageDraw.Draw(k).ellipse((0,0,511,511),fill=255);W.paste(i,(540,4),k);W.save('t/ico.png')
