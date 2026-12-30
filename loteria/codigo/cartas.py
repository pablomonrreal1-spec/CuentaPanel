import re,json
from playwright.sync_api import sync_playwright
from PIL import Image
A=open('arte.js').read(); G=open('logo.js').read().replace('const LOGO','const LOGO0=0;const LOGO',1); PZ=open("plaza.js").read(); Lt=open('letras.json').read()
JS=f"const LETRAS={Lt};{A}\n{G}\n{PZ}\n"+r"""
const carta2=i=>{const c=CARTAS[i];return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 116" width="400" height="464" stroke-linejoin="round" stroke-linecap="round">${defs}<defs><radialGradient id="lz" cx=".5" cy=".36" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2b0f33" stop-opacity=".42"/></radialGradient><linearGradient id="br" x1="0" y1="0" x2="1" y2="1"><stop offset=".18" stop-color="#fff" stop-opacity=".22"/><stop offset=".181" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${i}"/><feColorMatrix values="0 0 0 0 .3 0 0 0 0 .15 0 0 0 0 .2 0 0 0 .55 -.2"/></filter></defs>${fondo(c[1],c[2],c[3])}<path d="M0 0h100v116H0z" fill="url(#lz)"/><g filter="url(#vol)">${c[5]}</g><path d="M0 0h100v116H0z" filter="url(#gr)" opacity=".2"/></svg>`};
"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); p=b.new_page(viewport={'width':400,'height':464}); p.on('pageerror',lambda e:print('E',e))
    p.set_content('<body style="margin:0;background:transparent"><div id="z"></div></body><script>'+JS+'</script>')
    for i in range(54):
        p.evaluate(f"z.innerHTML=carta2({i})"); p.screenshot(path='/tmp/c.png'); Image.open('/tmp/c.png').convert('RGB').save(f'sitio/cartas/{i+1:02d}.webp',quality=86,method=6)
    p.set_viewport_size({'width':1280,'height':956}); p.evaluate("z.innerHTML=LOGO();z.firstChild.style.width='1280px'"); p.wait_for_timeout(200); p.screenshot(path='/tmp/l.png',omit_background=True)
    im=Image.open('/tmp/l.png'); bb=im.getbbox(); print(bb); im=im.crop(bb); im.save('logo.png'); im.resize((900,int(im.height*900/im.width)),Image.LANCZOS).save('sitio/logo.webp',quality=90,method=6)
    p.set_viewport_size({'width':512,'height':512}); p.evaluate("z.innerHTML=ICONO()"); p.wait_for_timeout(200); p.screenshot(path='/tmp/i.png'); k=Image.open('/tmp/i.png').convert('RGB'); k.save('sitio/icono-512.png'); [k.resize((n,n),Image.LANCZOS).save(f'sitio/icono-{n}.png') for n in (192,180)]
    q=b.new_page(viewport={'width':430,'height':932},device_scale_factor=2); q.set_content('<body style="margin:0"><div id="z"></div></body><script>'+JS+'</script>'); q.evaluate('z.innerHTML=PLAZA()'); q.wait_for_timeout(200); q.screenshot(path='/tmp/pz.png'); Image.open('/tmp/pz.png').convert('RGB').save('sitio/plaza.webp',quality=84,method=6)
    b.close()
im=Image.open('logo.png'); W=Image.new('RGB',(1900,1000),'#7a2b8a'); r=im.resize((800,int(im.height*800/im.width))); W.paste(r,(10,10),r); W.paste(k.resize((400,400)),(20,590)); W.paste(k.resize((80,80)),(450,700))
for j,i in enumerate([1,3,6,9,14,20,28,37,39,42,46,48,50,53,54,22,26,33]): c=Image.open(f'sitio/cartas/{i:02d}.webp').resize((170,197)); W.paste(c,(830+j%6*177,10+j//6*205))
t=Image.open('/tmp/pz.png').convert('RGB').resize((170,368)); W.paste(t,(640,620)); W.save('q.png')
