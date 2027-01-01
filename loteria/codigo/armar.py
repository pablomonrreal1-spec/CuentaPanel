"""Arma index.html con codigo/*.js y *.css, y lo deja compatible con Safari desde iPadOS 12.
Uso, desde la carpeta loteria:  npm i esbuild  &&  python3 codigo/armar.py [ruta de esbuild]"""
import re, subprocess, sys, glob, os
from PIL import Image
L = lambda f: open('codigo/' + f, encoding='utf8').read()
h = open('index.html', encoding='utf8').read()
fuentes = ''.join(re.findall(r'@font-face\{[^}]*\}', h[:h.index('</style>')]))
def casa(s, i):
    n = 0
    for k in range(i, len(s)):
        n += (s[k] == '(') - (s[k] == ')')
        if not n: return k
def lado(s):
    v, n, a = [], 0, ''
    for c in s.strip():
        n += (c == '(') - (c == ')')
        if c == ' ' and not n: v.append(a); a = ''
        else: a += c
    return v + [a]
def viejo(s):
    def cuatro(m):
        v = lado(m[2]); v = v * 4 if len(v) == 1 else v * 2 if len(v) == 2 else v + [v[1]] if len(v) == 3 else v
        return m[1] + ';'.join(f'{a}:{b}' for a, b in zip(('top', 'right', 'bottom', 'left'), v))
    s = re.sub(r'([{;])inset:([^;}]+)', cuatro, s)
    for p, (a, b) in {'padding-inline': ('padding-left', 'padding-right'), 'padding-block': ('padding-top', 'padding-bottom'), 'border-block': ('border-top', 'border-bottom')}.items():
        s = re.sub(r'([{;])' + p + r':([^;}]+)', lambda m: f'{m[1]}{a}:{m[2]};{b}:{m[2]}', s)
    s = s.replace('overflow:hidden auto', 'overflow-x:hidden;overflow-y:auto')
    while 'clamp(' in s:
        i = s.index('clamp('); j = casa(s, i + 5); q, n, a = [], 0, ''
        for c in s[i + 6:j]:
            n += (c == '(') - (c == ')')
            if c == ',' and not n: q.append(a); a = ''
            else: a += c
        q.append(a); s = f'{s[:i]}max({q[0]},min({q[1]},{q[2]})){s[j + 1:]}'
    s = re.sub(r'(?<![\w.])([\d.]+)dvh', r'calc(var(--dvh)*\1)', s)
    return re.sub(r'(?<![\w.])([\d.]+)cqw', r'calc(var(--q)*\1)', s)
css = ':root{--dvh:1vh}@supports(height:1dvh){:root{--dvh:1dvh}}\n' + viejo(L('estilo.css') + L('acabado.css')) + L('compat.css')
js = f"(function () {{\n{L('arte.js')}\nconst TIEMPOS = {L('tiempos.json')};\n{L('juego.js')}\naddEventListener('sinwebp', () => {{ clave = ''; pinta(); }});\n}})();"
viejojs = lambda t: subprocess.run([sys.argv[1] if len(sys.argv) > 1 else 'esbuild', '--target=safari11.1', '--charset=utf8', '--supported:template-literal=true', '--supported:destructuring=true'], input=t, capture_output=True, text=True, check=True).stdout.replace('</script', '<\\/script')
js = viejojs(js)
i, j = h.index('<style>'), h.index('</style>'); cab = re.sub(r'<script>\(function COMPAT.*?</script>\n?', '', h[:i], flags=re.S); cab = re.sub(r'<script>/\* Arreglos.*?</script>\n?', '', cab, flags=re.S)
k = h.rindex('<script>', 0, h.rindex('</script>')); medio = re.sub(r'<script>(.*?)</script>', lambda m: '<script>' + viejojs(m[1]) + '</script>', h[j:k], flags=re.S)
open('index.html', 'w', encoding='utf8').write(f"{cab}<script>{L('compat.js')}</script>\n<style>{fuentes}\n{css}{medio}<script>{js}</script></body></html>")
for f in glob.glob('cartas/*.webp') + glob.glob('tex/*.webp') + ['plaza.webp', 'logo.webp']:
    png = re.search('marco|reverso|logo', f); o = f[:-5] + ('.png' if png else '.jpg')
    if os.path.exists(o) and os.path.getmtime(o) >= os.path.getmtime(f): continue
    m = Image.open(f)
    if png: m = m.convert('RGBA'); m.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG).save(o, optimize=True)
    else: m.convert('RGB').save(o, quality=84, optimize=True)
print('listo', len(css), len(js))
