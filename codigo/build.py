import base64,re,sys,json
r=lambda p:open(p,encoding='utf8').read()
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
f="@font-face{font-family:Limelight;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}@font-face{font-family:'Albert Sans';font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"%(b('node_modules/@fontsource/limelight/files/limelight-latin-400-normal.woff2'),b('node_modules/@fontsource-variable/albert-sans/files/albert-sans-latin-wght-normal.woff2'))
js='\n'.join(r('src/'+x) for x in ['icons.js','content.js','misiones.js','core.js','arca.js','fx.js','games1.js','games2.js','games3.js','app.js'])
js=re.sub(r"^if \(typeof module.*$","",js,flags=re.M)
if len(sys.argv)>2: js=re.sub(r"/\*BROKERS\*/.*?/\*END\*/",json.dumps([sys.argv[2]]),js,flags=re.S)
_src=r('src/icons.js')+r('src/app.js')
_n=sorted(set(re.findall(r"'([a-z]+(?:-[a-z]+)*)'",r('src/icons.js')+'\n'.join(l for l in r('src/app.js').split('\n') if re.match(r"  (box|dawn|gres|salon|talk|dinner|vote|swap): \['|const TITC|function noticia|.*noticia\(",l))))|set(re.findall(r"‹([a-z-]+)›",_src))|set(re.findall(r"ic\('([a-z-]+)'",_src)))
_d='node_modules/@phosphor-icons/core/assets/duotone/'
import os
_o={x:re.sub(r'^<svg[^>]*>|</svg>$','',r(_d+x+'-duotone.svg').strip()) for x in _n if os.path.exists(_d+x+'-duotone.svg')}
js=js.replace('/*ICONOS*/{}',json.dumps(_o)).replace('/*ESCENA*/',r('src/escena.svg'))
_f={k:'data:image/webp;base64,'+b('src/fotos/%s.webp'%k) for k in ['ruleta','loteria','carrera','veintiuna','botellas','subasta'] if os.path.exists('src/fotos/%s.webp'%k)}
js=js.replace('/*FOTOS*/{}',json.dumps(_f))
js=js.replace('/*EMBLEMA*/',r('src/emblema.svg'))
safe=lambda s:s.replace('</script','<\\/script')
js=js.replace('/*VOCES*/{}',open('voces.json').read() if os.path.exists('voces.json') else '{}')
import glob
HOOK='''if(/[?&]prueba/.test(location.search))window.__t={Safe,quit,get S(){return S},Core,Call,G,get me(){return me},ui,go(p){Core.apply(S,{k:'next',from:S.owner,r:S.k},nowS());push()},push};'''
qr=[p for p in glob.glob('node_modules/qrcode-generator/dist/*.js') if not p.endswith('.mjs')]; qr=[p for p in qr if p.endswith('qrcode.js')][0]
base='https://raw.githack.com/pablomonrreal1-spec/CuentaPanel/quien-lo-tiene/millon/'
html=f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Un Millón de Mentiras</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0f2a24">
<meta name="description" content="Un cofre trae un millón y alguien va a mentir hasta el final. Juega con tus amigos desde el celular.">
<meta property="og:title" content="Un Millón de Mentiras: te invitaron a la mesa"><meta property="og:description" content="Un cofre trae un millón y alguien va a mentir hasta el final.">
<meta property="og:image" content="{base}portada.png">
<link rel="icon" type="image/png" sizes="192x192" href="https://cdn.jsdelivr.net/gh/pablomonrreal1-spec/CuentaPanel@quien-lo-tiene/logo-app-192.png"><link rel="apple-touch-icon" sizes="180x180" href="https://cdn.jsdelivr.net/gh/pablomonrreal1-spec/CuentaPanel@quien-lo-tiene/logo-app-180.png"><link rel="manifest" href="instalar.json">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Un Millón"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<style>{f}{r('src/style.css')}</style></head><body>
<div id="wrap"><header id="hud" hidden><div class="g" id="ttl"></div><div id="clk" role="timer"></div></header><ol id="rumbo" hidden aria-label="Fases del día"></ol><p id="net" class="pn" hidden>Sin conexión con la sala. Reintentando…</p><section id="mesa" aria-label="Jugadores en la mesa"></section><div id="tira" hidden></div><main id="app"></main></div>
<nav id="bar" hidden><div></div></nav><div id="sheet" hidden role="dialog" aria-modal="true"><div></div></div><div id="guia" hidden role="dialog"></div><div id="carta" hidden role="dialog" aria-modal="true"></div><div id="franja" role="status"></div><div id="fly" aria-hidden="true"></div><div id="toast" role="status"></div><div id="air" hidden></div><canvas id="fxc" aria-hidden="true"></canvas>
<script>{safe(r('node_modules/mqtt/dist/mqtt.min.js'))}</script><script>{safe(r(qr))}</script>
<script>(()=>{{'use strict';
{safe(js)}
{HOOK if len(sys.argv)>2 else ''}
}})();</script></body></html>'''
open(sys.argv[1],'w',encoding='utf8').write(html); print(len(html)//1024,'KB')
