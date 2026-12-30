import base64, json
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
R = 'f/fontsource-ranchers-%s/package/files/ranchers-latin-400-normal.woff2'
import glob
fa = glob.glob('f/fontsource-ranchers*/package/files/ranchers-latin-400-normal.woff2')[0]
ff = lambda n, w, p: "@font-face{font-family:'%s';font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" % (n, w, b64(p))
fonts = ff('Ranchers', 400, fa) + ''.join(ff('Asap Condensed', w, glob.glob(f'f/fontsource-asap-condensed*/package/files/asap-condensed-latin-{w}-normal.woff2')[0]) for w in (500, 600))
lines = open('/home/claude/cuentapanel/expreso/index.html', encoding='utf8').read().split('\n')
i = next(k for k, l in enumerate(lines) if l.startswith('<script>"use strict";var mqtt='))
j = next(k for k in range(i, len(lines)) if lines[k].startswith('</script>'))
mq = '\n'.join(lines[i:j + 1])
U = 'https://pablomonrreal1-spec.github.io/CuentaPanel/loteria/'
D = 'Arma tu tabla con las cartas que quieras y juega en vivo con tus amigos, cada quien en su celular.'
html = f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Lotería</title>
<meta name="claude:search" content="Lotería mexicana en español para celular, con 54 cartas ilustradas, papel picado, mantel de hule y talavera. Cada jugador escoge las 16 cartas de su tabla, la baraja sale al azar, una voz canta cada carta con su dicho y se marca con frijoles, maíz, corcholatas o piedritas hasta gritar ¡Buenas! Se juega solo contra rivales de la casa o en mesas con código y chat de voz. Parecido al bingo.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#e8308c">
<meta name="description" content="{D}"><meta property="og:title" content="¡Lotería! Corre y se va corriendo"><meta property="og:description" content="{D}"><meta property="og:image" content="{U}portada.png"><meta property="og:url" content="{U}">
<link rel="icon" type="image/png" href="icono-192.png"><link rel="apple-touch-icon" href="icono-180.png"><link rel="manifest" href="manifest.json">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Lotería"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<style>{fonts}
{open('estilo.css', encoding='utf8').read()}</style></head><body>
<div id="app"></div><div id="fin" hidden></div><div id="hoja" hidden></div><div id="toast" role="status"></div>
{mq}
<script>{{
{open('arte.js', encoding='utf8').read()}
const TIEMPOS = {open('voz/tiempos.json').read()};
{open('juego.js', encoding='utf8').read()}
}}</script></body></html>'''
open('sitio/index.html', 'w', encoding='utf8').write(html)
json.dump({'name': 'Lotería', 'short_name': 'Lotería', 'description': D, 'lang': 'es', 'start_url': './', 'scope': './', 'display': 'standalone', 'orientation': 'portrait', 'background_color': '#e8308c', 'theme_color': '#e8308c', 'icons': [{'src': 'icono-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icono-512.png', 'sizes': '512x512', 'type': 'image/png'}]}, open('sitio/manifest.json', 'w'), ensure_ascii=False)
print(len(html))
