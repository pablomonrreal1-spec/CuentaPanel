/* ───────── Utilidades ───────── */
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const mem = z => (k, v) => { try { const s = window[z]; if (v === undefined) return JSON.parse(s.getItem('lot_' + k)); v === null ? s.removeItem('lot_' + k) : s.setItem('lot_' + k, JSON.stringify(v)); } catch { return null; } };
const LS = mem('localStorage'), SS = mem('sessionStorage');
const azar = n => { const a = new Uint32Array(1), top = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(a); while (a[0] >= top); return a[0] % n; };
const baraja = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = azar(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const TODAS = CARTAS.map((_, i) => i), alAzar = () => baraja(TODAS).slice(0, 16);
const rid = k => R(k, () => 'abcdefghjkmnpqrstuvwxyz23456789'[azar(31)]);
const uri = s => 'data:image/svg+xml,' + encodeURIComponent(s);
/* Los Safari anteriores a iPadOS 14 no abren WebP: ahí se usan copias en JPG y PNG */
const W = u => document.documentElement.classList.contains('sinwebp') ? u.replace('.webp', /marco|reverso|logo/.test(u) ? '.png' : '.jpg') : u;
const art = i => W(`cartas/${String(i + 1).padStart(2, '0')}.webp`);
const carta = i => `<span class="ct"><img src="${art(i)}" alt="" draggable="false"><b>${i + 1}</b><i${CARTAS[i][0].length > 11 ? ' class="lg"' : ''}>${CARTAS[i][0]}</i></span>`;
const ico = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" ${x}>${d}</svg>`;
const IC = { cor: ico('<path d="M3.500 18L2.500 7l5.500 4.500L12 4.500l4 7L21.500 7l-1 11z" fill="currentColor"/>'), x: ico('<path d="M5 5l14 14M19 5L5 19"/>'), mic: ico('<rect x="9" y="2.500" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.500"/>'), nomic: ico('<rect x="9" y="2.500" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.500M3 3l18 18"/>'), son: ico('<path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16.500 8.500a5 5 0 0 1 0 7M19.500 5.500a9 9 0 0 1 0 13"/>'), noson: ico('<path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/>'), men: ico('<path d="M4 6.500h16M4 12h16M4 17.500h16"/>'), pau: ico('<path d="M8 5v14M16 5v14" stroke-width="4.500"/>'), pla: ico('<path d="M7 4l13 8-13 8z" fill="currentColor"/>'), gen: ico('<circle cx="9" cy="8" r="4" fill="currentColor"/><path d="M2 21c0-9 14-9 14 0M17 5a3.500 3.500 0 0 1 0 6.500M19.500 15q2.500 2 2.500 6"/>'), com: ico('<path d="M12 15V3M7 7.500L12 3l5 4.500M5 12v8.500h14V12"/>'), dad: ico('<rect x="3.500" y="3.500" width="17" height="17" rx="4"/><path d="M8.500 8.500h.1M15.500 8.500h.1M12 12h.1M8.500 15.500h.1M15.500 15.500h.1" stroke-width="3.500"/>'), gir: ico('<path d="M20 11a8 8 0 0 0-14.500-4L3 9.500M3 4v5.500h5.500M4 13a8 8 0 0 0 14.500 4L21 14.500M21 20v-5.500h-5.500"/>'), pue: ico('<path d="M13 4H5v16h8M10 12h11M17 8l4 4-4 4"/>') };

/* ───────── Adornos: papel picado, mantel, talavera, fichas ───────── */
const picado = (() => { let n = 0; const H = { flor: R(8, i => `<ellipse cx="50" cy="29" rx="4.600" ry="10" transform="rotate(${i * 45} 50 43)"/>`) + '<circle cx="50" cy="43" r="3"/>', sol: '<circle cx="50" cy="43" r="8"/>' + R(12, i => `<path d="M47.500 31l2.500-9 2.500 9z" transform="rotate(${i * 30} 50 43)"/>`), cor: '<path d="M50 61Q30 46 33 34Q37 24 50 34Q63 24 67 34Q70 46 50 61z"/>', est: R(5, i => `<path d="M50 40l-6-7 6-13 6 13z" transform="rotate(${i * 72} 50 43)"/>`), ave: '<path d="M27 42Q38 28 48 38Q60 22 74 26Q66 32 64 42Q58 56 44 54L32 62L36 50z"/>' };
  return (n0, cs) => { const k = Object.keys(H); return `<div class="pp">${R(n0, i => { const id = 'pp' + n++; return `<svg viewBox="0 0 100 87"><mask id="${id}"><path d="M0 0h100v74l-10 11-10-11-10 11-10-11-10 11-10-11-10 11-10-11-10 11L0 74z" fill="#fff"/><g fill="#000">${H[k[i % k.length]]}${R(6, j => `<path d="M${12 + j * 15.200} 6.500l4 4.500-4 4.500-4-4.500zM${12 + j * 15.200} 66l3 4-3 4-3-4z"/>`)}${[22, 36, 50].map(y => `<path d="M9 ${y}q7 4 0 9zM91 ${y}q-7 4 0 9z"/>`).join('')}<path d="M19 21q8 0 8 8-8 0-8-8zM81 21q-8 0-8 8 8 0 8-8zM19 63q8 0 8-8-8 0-8 8zM81 63q-8 0-8-8 8 0 8 8z"/></g></mask><path d="M0 0h100v87H0z" fill="${cs[i % cs.length]}" mask="url(#${id})"/><path d="M0 1.500h100" stroke="#2b1433" stroke-width="3"/></svg>`; })}</div>`; }; })();
const PPC = ['#fbbd23', '#16a7a2', '#fff4da', '#f07a1c', '#37a04f', '#5a8fe0', '#d8273b'];
const sv = (w, h, s) => `url("${uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`)}")`;
const MANTEL = () => `url(${W('tex/mantel.webp')}) 50% 0/150px`, CEMPA = () => `url(${W('tex/cempa.webp')}) 50% 0/120px`, TALA = () => `url(${W('tex/talavera.webp')}) 50% 0/104px`;
const PAL = sv(24, 24, '<circle cx="12" cy="12" r="11" fill="#37a04f" stroke="#2b1433" stroke-width="2"/><path d="M7 12.500l3.500 3.500 7-8" fill="none" stroke="#fff" stroke-width="3"/>');
const svf = s => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" stroke-linejoin="round" stroke-linecap="round"><defs><radialGradient id="g" cx=".35" cy=".28" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient></defs>${s}</svg>`);
const FICHAS = [
  ['Frijol', svf((() => { const d = 'M9 22Q14 6 34 10Q54 15 53 34Q50 52 34 50Q26 48 27 40Q26 33 18 33Q8 32 9 22z'; return P(d, '#b5653a', 2.500) + [[20, 18, 4, 2], [32, 17, 5, 2.500], [43, 25, 4, 3], [36, 29, 3, 2], [46, 37, 3, 4], [37, 42, 4, 2.500], [26, 25, 2.500, 1.500]].map(q => E(q[0], q[1], q[2], q[3], '#6d3218', 0, 25)).join('') + F(d, 'url(#g)') + E(24, 36, 2.500, 4.500, '#fff4da', 1.300, -30); })())],
  ['Maíz', svf((() => { const d = 'M30 5Q50 6 50 26Q49 44 38 54Q30 58 22 54Q11 44 10 26Q10 6 30 5z'; return P(d, '#ffc928', 2.500) + F('M22 53Q22 40 30 38Q38 40 38 53Q30 58 22 53z', '#fff4da') + F(d, 'url(#g)') + L('M22 16Q30 11 38 16', '#d98a00', 2.500); })())],
  ['Corcholata', svf(P(R(42, i => { const a = i * Math.PI / 21, r = i % 2 ? 24.500 : 28; return `${i ? 'L' : 'M'}${(30 + r * Math.cos(a)).toFixed(1)} ${(30 + r * Math.sin(a)).toFixed(1)}`; }) + 'z', '#d8273b', 2) + O(30, 30, 20, '#e94458', 1.500) + estre(30, 31, 13, '#fff4da', 1.500) + O(30, 30, 28, 'url(#g)', 0))],
  ['Piedrita', svf((() => { const d = 'M12 20Q20 6 36 9Q54 14 53 32Q51 50 34 52Q14 53 8 38Q6 28 12 20z'; return P(d, '#1fb7ae', 2.500) + L('M16 30l8 4 6-7 9 5M30 27l-2-9M39 32l3 10', '#6b4a2e', 1.600) + F(d, 'url(#g)'); })())]
];
const MARCOS = ['#d8273b', '#e8308c', '#743c9c', '#2757b0', '#1c8a55', '#f07a1c'];

/* ───────── Formas de ganar ───────── */
const cu4 = f => [0, 1, 2, 3].map(f);
const MODOS = {
  fila: ['Fila', cu4(r => cu4(c => r * 4 + c))], columna: ['Columna', cu4(c => cu4(r => r * 4 + c))], diagonal: ['Diagonal', [[0, 5, 10, 15], [3, 6, 9, 12]]],
  esquinas: ['Esquinas', [[0, 3, 12, 15]]], cuadro: ['Cuadrito', [0, 1, 2, 4, 5, 6, 8, 9, 10].map(i => [i, i + 1, i + 4, i + 5])], llena: ['Tabla llena', [[...Array(16).keys()]]]
};
const CON = { fila: 'una fila', columna: 'una columna', diagonal: 'una diagonal', esquinas: 'las cuatro esquinas', cuadro: 'un cuadrito', llena: 'la tabla llena' };
const mini = k => { const s = { fila: MODOS.fila[1][1], columna: MODOS.columna[1][1], cuadro: MODOS.cuadro[1][4] }[k] || MODOS[k][1][0]; return `<span class="mi">${R(16, i => `<u${s.includes(i) ? ' class="s"' : ''}></u>`)}</span>`; };
const gana = (ok, modos) => { for (const k of ['llena', ...Object.keys(MODOS)]) if (modos.includes(k)) for (const c of MODOS[k][1]) if (c.every(ok)) return { k, c }; return null; };
const faltan = (ok, modos) => Math.min(...modos.flatMap(k => MODOS[k][1].map(c => c.filter(i => !ok(i)).length)));
const VEL = { lenta: ['Tranquila', 7200], normal: ['Normal', 5400], rapida: ['Rápida', 3000] };

/* ───────── Sonido y gritón ───────── */
const Snd = {
  x: null, buf: {}, src: null,
  /* iPhone solo activa el audio con toque terminado (touchend o click), y el interruptor lateral lo calla si la página no se declara como reproductor */
  sesion() { try { if (navigator.audioSession) navigator.audioSession.type = Voz.on ? 'play-and-record' : 'playback'; } catch {} },
  get listo() { return this.x?.state === 'running'; },
  abre(toque) {
    this.sesion();
    if (!this.x) try { const x = this.x = new (window.AudioContext || webkitAudioContext)(); this.m = x.createGain(); this.m.gain.value = .8; this.m.connect(x.destination); const n = x.sampleRate * .5 | 0; this.nb = x.createBuffer(1, n, x.sampleRate); const d = this.nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; x.onstatechange = () => avisoSon(); } catch {}
    if (!toque || !this.x) return;
    if (this.x.state !== 'running') { this.x.resume().then(avisoSon, () => {}); const s = this.x.createBufferSource(); s.buffer = this.x.createBuffer(1, 1, 22050); s.connect(this.x.destination); s.start(0); }
    if (!this.el) { const e = this.el = new Audio(); e.playsInline = true; e.setAttribute('playsinline', ''); e.src = MUDO; const p = e.play(); p?.catch(() => { this.el = null; });
      if (!navigator.audioSession && /iP(hone|ad|od)|Macintosh.*Mobile/.test(navigator.userAgent)) { const f = this.fondo = new Audio(MUDO); f.loop = true; f.playsInline = true; f.setAttribute('x-webkit-airplay', 'deny'); f.play().catch(() => {}); } }
  },
  nota(h, at = 0, d = .5, v = .2, ty = 'sine') { if (!this.x || !op.fx) return; const x = this.x, o = x.createOscillator(), g = x.createGain(), t = x.currentTime + at; o.type = ty; o.frequency.value = h; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(this.m); o.start(t); o.stop(t + d + .05); },
  mar(h, at = 0, v = .2) { this.nota(h, at, .55, v); this.nota(h * 3.93, at, .12, v * .35); },
  ras(at, d, f, v) { if (!this.x || !op.fx) return; const x = this.x, s = x.createBufferSource(), q = x.createBiquadFilter(), g = x.createGain(), t = x.currentTime + at; s.buffer = this.nb; q.type = 'bandpass'; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q).connect(g).connect(this.m); s.start(t, Math.random() * .2); s.stop(t + d + .02); },
  carta() { this.ras(0, .09, 2600, .9); this.ras(.07, .05, 900, 1.200); }, tic() { this.ras(0, .03, 2000, .7); }, ficha() { this.ras(0, .03, 1500, 1); this.mar(660 + azar(4) * 110, 0, .1); }, no() { this.nota(165, 0, .16, .12, 'square'); this.nota(130, .12, .2, .12, 'square'); },
  baraja() { for (let i = 0; i < 14; i++) this.ras(i * .045, .04, 1800 + i * 90, .6); },
  gana() { [[523, 0], [659, .13], [784, .26], [1047, .39], [784, .56], [1047, .69], [1319, .86], [1047, 1.050], [1319, 1.180], [1568, 1.350]].forEach(([h, t]) => { this.mar(h, t, .22); this.mar(h * .75, t, .12); }); [0, .39, .86, 1.350].forEach(t => this.nota(131, t, .5, .25, 'triangle')); },
  trae(k, f) { const u = `voz/${k}/${f}.mp3`; return this.buf[u] ||= fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ({ b })).catch(e => { delete this.buf[u]; throw e; }); },
  async di(f, corto) {
    if (!op.voz || document.hidden) return; const k = 'e', n = this.tur = (this.tur || 0) + 1; this.calla(); this.abre(); if (this.x && !this.listo) await Promise.race([this.x.resume().catch(() => {}), new Promise(z => setTimeout(z, 250))]);
    try { if (!this.listo) { const e = this.el; if (!e) throw 0; e.src = `voz/${k}/${f}.mp3`; await e.play(); clearTimeout(this.ct); if (corto) this.ct = setTimeout(() => e.pause(), TIEMPOS[k][f][0] * 1000); return; }
      const o = await this.trae(k, f); const a = o.a ||= await new Promise((s, e) => this.x.decodeAudioData(o.b.slice(0), s, e)); if (n !== this.tur) return; const s = this.src = this.x.createBufferSource(), g = this.x.createGain(); g.gain.value = 1.250; s.buffer = a; s.connect(g).connect(this.x.destination); corto ? s.start(0, 0, TIEMPOS[k][f][0]) : s.start(0); }
    catch { if (n !== this.tur || !window.speechSynthesis) return; const i = +f - 1, tx = CARTAS[i] ? CARTAS[i][0] + (corto ? '' : '. ' + CARTAS[i][4]) : { inicio: '¡Corre y se va corriendo!', buenas: '¡Buenas! ¡Tenemos lotería!', empate: '¡Buenas! ¡Hay empate!', falsa: '¡Falsa alarma!', fin: '¡Se acabó la baraja!' }[f], u = new SpeechSynthesisUtterance(tx), v = speechSynthesis.getVoices(); u.lang = 'es-MX'; u.voice = v.find(q => /es[-_]MX/i.test(q.lang)) || v.find(q => /^es/i.test(q.lang)) || null; u.rate = 1.050; speechSynthesis.speak(u); }
  },
  calla() { try { this.src?.stop(); } catch {} this.src = null; try { if (this.el && this.el.src !== MUDO) this.el.pause(); } catch {} try { speechSynthesis.cancel(); } catch {} },
  async precarga() { if (this.ims) return; this.ims = []; ['cartas/marco', 'cartas/reverso'].forEach(u => { const e = new Image(); e.src = W(u + '.webp'); this.ims.push(e); }); TODAS.forEach(i => { const e = new Image(); e.src = art(i); this.ims.push(e); }); for (let i = 1; i <= 54; i++) try { await this.trae('e', String(i).padStart(2, '0')); } catch { return; } }
};
for (const e of ['touchend', 'click', 'keydown']) addEventListener(e, () => Snd.abre(true), { capture: true, passive: true });
const MUDO = (() => { const n = 2205, b = new Uint8Array(44 + n * 2), d = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0)); w(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 22050, true); d.setUint32(28, 44100, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 2, true); return 'data:audio/wav;base64,' + btoa(String.fromCharCode(...b)); })();
/* Si la partida sigue y el audio está dormido (página recargada, llamada), se pide un toque */
const avisoSon = () => { const q = S?.fase === 'juego' && op.voz && Snd.x && !Snd.listo && !Snd.el, e = $('#son'); if (e) e.hidden = !q; };

/* ───────── Estado ───────── */
const op = Object.assign({ voz: true, fx: true, ficha: 0, marco: 0 }, LS('op')), guardaOp = () => LS('op', op);
const me = { id: LS('id') || rid(10), n: LS('n') || '', av: LS('av') ?? azar(54) }; LS('id', me.id); LS('av', me.av);
const vale = t => Array.isArray(t) && t.length === 16 && new Set(t).size === 16 && t.every(i => Number.isInteger(i) && i >= 0 && i < 54);
const tablas = (Array.isArray(LS('tablas')) ? LS('tablas') : []).slice(0, 3).map(t => Array.isArray(t) && t.length === 16 ? t.map(i => Number.isInteger(i) && i >= 0 && i < 54 ? i : null) : Array(16).fill(null)); while (tablas.length < 3) tablas.push(Array(16).fill(null));
let cual = LS('cual') || 0, vista = 'inicio', S = null, mazo = [], prox = 0, pend = null, ultS = 0, uniendo = null, marcas = new Set(), marcaK = '', bloq = 0, vistas = 0, clave = '', lev = -1;
const EN_MARCO = /claudeusercontent|claude\.ai/.test(location.hostname);
const host = () => !!S && S.host === me.id, yo = () => S?.jug.find(p => p.id === me.id), J = id => S?.jug.find(p => p.id === id);
/* Cuenta lo que ve este celular y también lo que ve quien lleva la mesa: dos jugadores pueden estar en servidores distintos */
const enLinea = id => id === me.id || /^bot/.test(id) || !!Net.peers[id] || !!S?.solo || !!S && !host() && (id === S.host || !!J(id)?.on);
const BOTS = [['Doña Lupe', 2], ['Don Chuy', 25], ['Tía Cata', 40]];
const nueva = (solo, pz) => ({ due: me.id, pz, code: solo ? '' : Net.code, solo: solo ? 1 : 0, host: me.id, ep: 1, sq: 0, fase: 'sala', ronda: 0, cfg: { modos: ['fila', 'columna', 'diagonal', 'esquinas'], vel: 'normal', ayuda: false, bots: solo ? 3 : 0 }, modos: [], jug: [{ id: me.id, n: me.n, av: me.av, t: null, l: 0, pts: 0 }], sal: [], pausa: false, gan: [] });

/* ───────── Clave de anfitrión: la misma de Basta. Cada mesa y cada ronda van firmadas y todos los celulares revisan la firma ───────── */
const PUB = { kty: 'EC', crv: 'P-256', x: 'QHOm4gCvUrWoEQGTZrw7H2Ht1YCLzCBJJD2vEUmXhVI', y: 'bnBjYGxel6wmiji8qdXdJhY15jyyr0UhxvwHJQIh5jU' }, ECD = { name: 'ECDSA', namedCurve: 'P-256' }, SGN = { name: 'ECDSA', hash: 'SHA-256' };
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), unb = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
let llave = LS('llave'), privK = null; const vistos = new Map(), textoPase = (c, r, g, at) => new TextEncoder().encode(['loteria', c, r, g, at].join('|'));
/* Permiso temporal: el anfitrión general firma una llave nueva con hora de vencimiento. Quien la recibe abre mesas hasta esa hora y no puede prestar permisos */
let perm = LS('permiso'), permK = null, limSolo = perm?.e || 0;
const puede = () => !!llave || !!perm && Date.now() < perm.e, hora = t => new Date(t).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' });
const textoPermiso = p => new TextEncoder().encode(['loteria-permiso', p.x, p.y, p.e].join('|')), pubDe = p => ({ kty: 'EC', crv: 'P-256', x: p.x, y: p.y }), abreK = (j, u) => crypto.subtle.importKey('jwk', j, ECD, false, [u]);
async function pase(c, r) {
  const g = rid(8), at = Date.now(), t = textoPase(c, r, g, at);
  if (llave) { privK ||= await abreK({ ...PUB, d: llave }, 'sign'); return { g, at, f: b64(await crypto.subtle.sign(SGN, privK, t)) }; }
  permK ||= await abreK({ ...pubDe(perm), d: perm.d }, 'sign'); return { g, at, f: b64(await crypto.subtle.sign(SGN, permK, t)), c: { x: perm.x, y: perm.y, e: perm.e, f: perm.f } };
}
const permisoBueno = async p => crypto.subtle.verify(SGN, await abreK(PUB, 'verify'), unb(p.f), textoPermiso(p));
const revisa = async (c, r, z) => (!z.c || await permisoBueno(z.c)) && crypto.subtle.verify(SGN, await abreK(z.c ? pubDe(z.c) : PUB, 'verify'), unb(z.f), textoPase(c, r, z.g, z.at));
/* Una ronda que empezó a tiempo puede terminar: hay una hora de tolerancia después del vencimiento */
async function firmada(z) { const p = z.pz; if (typeof p?.f !== 'string' || !(Math.abs(Date.now() - p.at) < 1296e5) || p.c && !(p.at <= p.c.e && Date.now() < p.c.e + 36e5)) return false; const k = [z.code, z.ronda, p.g, p.at, p.f, p.c?.x, p.c?.e, p.c?.f].join('|'); if (!vistos.has(k)) vistos.set(k, await revisa(z.code, z.ronda, p).catch(() => false)); return vistos.get(k); }
const Permiso = {
  async llaves(c) { const te = new TextEncoder(), k = await crypto.subtle.importKey('raw', te.encode('permiso/' + c), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('loteria-permiso'), iterations: 300000 }, k, 384)); return { k: await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']), t: 'loteria54-mx/v1/permiso/' + [...b.slice(32)].map(x => x.toString(16).padStart(2, '0')).join('') }; },
  async nuevo(h) { const j = await crypto.subtle.exportKey('jwk', (await crypto.subtle.generateKey(ECD, true, ['sign', 'verify'])).privateKey), p = { x: j.x, y: j.y, d: j.d, e: Date.now() + h * 36e5 }; privK ||= await abreK({ ...PUB, d: llave }, 'sign'); p.f = b64(await crypto.subtle.sign(SGN, privK, textoPermiso(p))); const c = R(8, () => 'ABCDEFGHJKMNPQRSTVWXYZ23456789'[azar(30)]), o = { c, p }; LS('permisos', [o, ...this.lista()].slice(0, 6)); return o; },
  lista: () => (Array.isArray(LS('permisos')) ? LS('permisos') : []).filter(o => o?.p?.e > Date.now()),
  /* deja el permiso cifrado en los servidores para que baste con escribir el código */
  async deja(o) { const q = await this.llaves(o.c), iv = crypto.getRandomValues(new Uint8Array(12)), z = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, q.k, new TextEncoder().encode(JSON.stringify(o.p)))), m = new Uint8Array(12 + z.length); m.set(iv); m.set(z, 12); const seg = Math.max(60, (o.p.e - Date.now()) / 1000 | 0);
    return new Promise(si => { let n = 0; const cs = BROKERS.map(u => { const k = conecta(u); k.on('error', () => {}); k.on('connect', () => k.publish(q.t, m, { qos: 1, retain: true, properties: { messageExpiryInterval: seg } }, e => { if (!e) { n++; si(true); } })); return k; }); setTimeout(() => { si(n > 0); cs.forEach(k => k.end(true)); }, 12000); }); },
  async busca(c) { const q = await this.llaves(c); return new Promise(si => { let cs = []; const fin = p => { clearTimeout(t); si(p); cs.forEach(k => k.end(true)); }, t = setTimeout(() => fin(null), 13000);
    cs = BROKERS.map(u => { const k = conecta(u); k.on('error', () => {}); k.on('connect', () => k.subscribe(q.t, { qos: 1 })); k.on('message', async (_, b) => { try { const z = new Uint8Array(b); fin(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: z.slice(0, 12) }, q.k, z.slice(12))))); } catch {} }); return k; }); }); },
  async pon(p) { if (llave) return 'Este celular ya es el anfitrión general'; try { if (!p || !(p.e > Date.now())) return 'Ese permiso ya venció'; if (!await permisoBueno(p)) return 'Ese permiso no es válido'; const antes = perm; perm = p; limSolo = p.e; permK = null; const z = await pase('AAAA', 0); if (!await revisa('AAAA', 0, z)) { perm = antes; permK = null; return 'Ese permiso no es válido'; } LS('permiso', p); return ''; } catch { return 'Ese permiso no es válido'; } },
  liga: o => location.origin + location.pathname + '#permiso=' + btoa(JSON.stringify(o.p)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  bonito: c => c.slice(0, 4) + '-' + c.slice(4)
};
setInterval(() => { if (!llave && perm && Date.now() >= perm.e) { perm = permK = null; LS('permiso', null); toast('Tu permiso de anfitrión terminó'); if (vista === 'inicio') clave = ''; if (S || vista === 'inicio') pinta(); } }, 5000);
async function pruebaLlave(d) { const antes = llave; llave = d; privK = null; try { const z = await pase('AAAA', 0); if (await revisa('AAAA', 0, z)) { LS('llave', d); LS('sinllave', null); return true; } } catch {} llave = antes; privK = null; return false; }
async function ponClave(t) { const te = new TextEncoder(), k = await crypto.subtle.importKey('raw', te.encode(t.toUpperCase().replace(/[^A-Z0-9]/g, '')), 'PBKDF2', false, ['deriveBits']); return pruebaLlave(b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('basta-anfitrion'), iterations: 300000 }, k, 256)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')); }

/* ───────── Quien coordina la mesa ───────── */
const marcaOn = () => S.jug.forEach(p => { p.on = enLinea(p.id) ? 1 : 0; });
function empuja() { if (!host()) return; S.sq++; marcaOn(); SS('host', { S, mazo, at: Date.now() }); if (!S.solo) Net.send('s', { S }); cambio(); }
function manda(k, d = {}) { const m = { k, from: me.id, ...d }; if (host()) aplica(m); else Net.send('a', m); }
function ponBots() { S.jug = S.jug.filter(p => !/^bot/.test(p.id)); for (let i = 0; i < S.cfg.bots; i++) S.jug.push({ id: 'bot' + i, n: BOTS[i][0], av: BOTS[i][1], t: alAzar(), l: 1, pts: S.bp?.[i] || 0, m: [0, 2, 3][i] }); }
function aplica(m) {
  if (!S) return; const p = J(m.from), jefe = m.from === S.host;
  if (m.k === 'entra') { if (S.fuera?.includes(m.from)) { if (!m.v) return; S.fuera = S.fuera.filter(i => i !== m.from); } const n = String(m.n || 'Jugador').slice(0, 14), av = (m.av | 0) % 54; if (p) { p.n = n; p.av = av; } else { if (S.jug.filter(q => !/^bot/.test(q.id)).length >= 20) return; S.jug.splice(S.jug.length - S.cfg.bots, 0, { id: String(m.from).slice(0, 12), n, av, t: null, l: 0, pts: 0, e: S.fase === 'juego' ? 1 : 0 }); } const q = J(m.from); if (q && vale(m.t) && (S.fase !== 'juego' || q.e)) { q.t = m.t; q.m = (m.m | 0) % MARCOS.length; q.l = 1; } }
  else if (m.k === 'sync') { if (!host()) return; }
  else if (!p) return;
  else if (m.k === 'tabla') { if (S.fase === 'juego' && !p.e || !vale(m.t)) return; p.t = m.t; p.m = (m.m | 0) % MARCOS.length; p.l = 1; }
  else if (m.k === 'edita') { if (S.fase === 'juego' && !p.e) return; p.l = 0; }
  else if (m.k === 'sale') { S.jug = S.jug.filter(q => q !== p); }
  else if (m.k === 'buenas') return grito(p);
  else if (!jefe) return;
  else if (m.k === 'cfg') { if (S.fase === 'juego') return; Object.assign(S.cfg, m.c); if ('bots' in m.c) ponBots(); }
  else if (m.k === 'quita') { S.fuera = [...(S.fuera || []), m.id].slice(-20); S.jug = S.jug.filter(q => q.id !== m.id); }
  else if (m.k === 'empieza') { if (!listos() || !m.pz && !S.solo) return; S.pz = m.pz; S.jug.forEach(q => { q.aus = enLinea(q.id) ? 0 : (q.aus || 0) + 1; }); S.jug = S.jug.filter(q => q.aus < 4); S.jug.forEach(q => { q.e = 0; if (!vale(q.t)) q.t = alAzar(); if (/^bot/.test(q.id)) q.t = alAzar(); }); S.ronda++; S.modos = [...S.cfg.modos]; mazo = baraja(TODAS); Object.assign(S, { fase: 'juego', sal: [], gan: [], pausa: false }); prox = Date.now() + 4300; }
  else if (m.k === 'sigue') { if (S.fase !== 'fin' || !mazo.length) return; Object.assign(S, { fase: 'juego', modos: ['llena'], gan: [], pausa: false }); prox = Date.now() + 2600; }
  else if (m.k === 'pausa') { S.pausa = !S.pausa; prox = Math.max(prox, Date.now() + 900); }
  else if (m.k === 'mesa') { S.fase = 'sala'; S.sal = []; S.gan = []; pend = null; }
  empuja();
}
const listos = () => S.jug.filter(p => enLinea(p.id)).every(p => p.l && vale(p.t));
/* El grito se anuncia al momento en todos los celulares; quien lleva la mesa solo espera un instante por si hubo empate */
let gritando = 0, cantado = ''; const falsas = {};
function anuncia(p) {
  const k = S.ronda + '/' + S.modos.length, e = $('#canto'), nue = cantado !== k; if (nue) { cantado = k; anuncia.l = []; } if (anuncia.l.includes(p.id)) return; anuncia.l.push(p.id);
  const yoG = anuncia.l.includes(me.id), otros = anuncia.l.filter(i => i !== me.id).map(i => esc(J(i)?.n || ''));
  e.className = yoG ? '' : 'otro'; e.innerHTML = `<div><b>¡Buenas!</b><span>${yoG ? (otros.length ? `También gritó ${otros.join(' y ')}` : 'Revisando tu tabla') : `${otros.join(' y ')}. Si también la tienes, grita`}</span></div>`; e.hidden = false; clearTimeout(anuncia.t); anuncia.t = setTimeout(() => { e.hidden = true; }, 9000);
  Snd.mar(784, 0, .25); Snd.mar(1047, .1, .25); if (!nue) return;
  $$('.gran').forEach(x => x.remove()); const a = $('#act>div'); if (a) a.style.opacity = ''; Snd.calla(); Snd.di('buenas'); $('.tie i')?.getAnimations?.().forEach(x => x.pause());
}
/* Empate: completar con la misma carta vale igual para todos. Tras el primer grito se espera hasta 3.5 segundos a quien también la tenga completa; si nadie más la tiene, el resultado sale de inmediato */
const completa = p => vale(p?.t) && !p.e && gana(i => S.sal.includes(p.t[i]), S.modos);
const pendientes = () => S.jug.filter(p => !/^bot/.test(p.id) && enLinea(p.id) && !pend.some(g => g.id === p.id) && completa(p)).length;
let pendT = 0, pendR = '', finAt = 0;
function cierraGrito() {
  clearTimeout(pendT); const g = pend; pend = null; if (!g || !S || S.fase !== 'juego' || pendR !== S.code + S.ronda + '/' + S.modos.length) return;
  S.gan = g; g.forEach(x => { const q = J(x.id); if (q) q.pts++; }); S.bp = S.jug.filter(q => /^bot/.test(q.id)).map(q => q.pts); S.fase = 'fin'; finAt = Date.now(); empuja();
}
function grito(p) {
  const w = completa(p), fila = () => ({ id: p.id, t: [...p.t], m: p.m || 0, ...w });
  /* un grito que venía en camino cuando salió el resultado también cuenta */
  if (S.fase === 'fin') { if (w && S.gan.length && Date.now() - finAt < 2000 && !S.gan.some(g => g.id === p.id)) { S.gan.push(fila()); p.pts++; S.bp = S.jug.filter(q => /^bot/.test(q.id)).map(q => q.pts); empuja(); } return; }
  if (S.fase !== 'juego' || p.e) return;
  if (!w) { if (Date.now() - (falsas[p.id] || 0) < 4500) return; falsas[p.id] = Date.now(); falsa(p.id); if (!S.solo) Net.send('f', { id: p.id }); return; }
  if (pend?.some(g => g.id === p.id)) return;
  if (!S.solo) Net.send('b', { id: p.id }); anuncia(p);
  if (!pend) { pend = []; pendR = S.code + S.ronda + '/' + S.modos.length; clearTimeout(pendT); pendT = setTimeout(cierraGrito, 3500); }
  pend.push(fila()); if (!pendientes()) { clearTimeout(pendT); pendT = setTimeout(cierraGrito, 400); }
}
function saca() {
  if (!mazo.length) { S.fase = 'fin'; S.gan = []; return empuja(); }
  const c = mazo.pop(); S.sal.push(c); const k = String(c + 1).padStart(2, '0'), v = S.cfg.vel, dur = TIEMPOS.e[k][v === 'rapida' ? 0 : 1] * 1000;
  prox = Date.now() + (mazo.length ? Math.max(VEL[v][1], dur + 900) : 9000); S.dur = prox - Date.now(); empuja();
  const n = S.sal.length, r = S.ronda; S.jug.filter(p => /^bot/.test(p.id)).forEach(p => { if (gana(i => S.sal.includes(p.t[i]), S.modos)) setTimeout(() => host() && S.ronda === r && S.fase === 'juego' && !S.pausa && grito(p), 2100 + azar(3200)); });
}
const retoma = () => { mazo = baraja(TODAS.filter(i => !S.sal.includes(i))); S.host = me.id; S.ep++; S.sq = 0; prox = Date.now() + 4000; ultS = Date.now(); };
let tic = Date.now();
setInterval(() => {
  const salto = Date.now() - tic; tic = Date.now(); if (!S) return; if (salto > 6000 && !S.solo) { for (const k in Net.peers) Net.peers[k].at = tic; Net.ping(1); prox = Math.max(prox, tic + 2500); ultS = Math.max(ultS, tic - 9000); Net.send('a', { k: 'sync', from: me.id }); }
  if (host()) { if (S.fase === 'juego' && !S.pausa && !pend && Date.now() >= prox) saca(); }
  else if (!S.solo && Date.now() - ultS > (gritando ? 7000 : 15000) && Net.up) { const f = S.jug.find(p => p.id !== S.host && !/^bot/.test(p.id) && enLinea(p.id)); if (f?.id === me.id) { retoma(); toast('Te toca cantar mientras vuelve el anfitrión'); empuja(); } }
}, 150);
setInterval(() => { if (host() && !S.solo) { S.sq++; marcaOn(); Net.send('s', { S }); } }, 4000);

/* ───────── Red: los mensajes viajan cifrados con el código de la sala ───────── */
const BROKERS = /*BROKERS*/['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://demo@demo.tbmq.io:443/mqtt']/*END*/;
const conecta = u => { const user = (u.match(/\/\/(\w+)@/) || [])[1]; return mqtt.connect(u.replace(/\/\/\w+@/, '//'), { protocolVersion: 5, ...(user ? { username: user } : {}), clientId: 'lot_' + rid(14), clean: true, keepalive: 20, reconnectPeriod: 1800, connectTimeout: 8000, queueQoSZero: false }); };
const Net = {
  code: '', conns: [], key: null, top: '', peers: {}, seen: new Set(), hb: 0,
  get up() { return this.conns.some(k => k.connected); },
  async join(code) {
    this.leave(); this.code = code; const te = new TextEncoder(), base = await crypto.subtle.importKey('raw', te.encode('loteria/' + code), 'PBKDF2', false, ['deriveBits']);
    const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('corre-y-se-va'), iterations: 60000 }, base, 384));
    this.key = await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']); if (this.code !== code) return;
    this.top = 'loteria54-mx/v1/' + [...b.slice(32)].map(x => x.toString(16).padStart(2, '0')).join('') + '/';
    this.conns = BROKERS.map(u => {
      const k = conecta(u);
      k.on('connect', () => k.subscribe(['s', 'p', 'a', 'b', 'f', 'r'].map(x => this.top + x), { qos: 1 }, () => { this.ping(); if (host()) empuja(); else this.entra(); }));
      k.on('error', () => {});
      k.on('message', async (tp, buf) => { try { const z = new Uint8Array(buf), m = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: z.slice(0, 12) }, this.key, z.slice(12)))); if (this.code !== code || this.seen.has(m._)) return; this.seen.add(m._); if (this.seen.size > 900) this.seen = new Set([...this.seen].slice(-400)); const t = tp.slice(this.top.length); if (host() && t !== 's' && t !== 'a') for (const o of this.conns) if (o !== k && o.connected) o.publish(tp, buf, { qos: 1 }, () => {}); this.got(t, m); } catch {} });
      return k;
    });
    clearInterval(this.hb); this.hb = setInterval(() => { this.ping(); let ch; for (const k in this.peers) if (Date.now() - this.peers[k].at > 35000) { delete this.peers[k]; Voz.drop(k); ch = 1; } if (ch) cambio(); }, 5000);
  },
  entra(v) { if (!S && !uniendo) return; this.send('a', { k: 'entra', from: me.id, n: me.n, av: me.av, v: v ? 1 : 0, ...(miT && vista !== 'armar' ? miT : {}) }); },
  leave() { clearInterval(this.hb); if (this.code) this.send('p', { id: me.id, bye: 1 }); const c = this.conns; setTimeout(() => c.forEach(k => k.end(true)), 400); this.conns = []; this.code = ''; this.peers = {}; Voz.fin(); },
  async send(tp, m, n = 0) { if (!this.key || !this.code) return; if (!this.up) { const c = this.code; if (tp === 'a' && n < 15) setTimeout(() => this.code === c && this.send(tp, m, n + 1), 700); return; } const top = this.top, cs = this.conns, iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, new TextEncoder().encode(JSON.stringify({ ...m, _: rid(12) })))), b = new Uint8Array(12 + c.length); b.set(iv); b.set(c, 12); for (const k of cs) if (k.connected) k.publish(top + tp, b, { qos: 1, properties: { messageExpiryInterval: 20 } }, () => {}); },
  ping(q) { this.send('p', { q: q ? 1 : 0, id: me.id, v: Voz.on ? 1 : 0, m: Voz.on && !Voz.mute ? 1 : 0 }); },
  async got(tp, m) {
    if (!S && !uniendo) return; const de = m.from || (tp === 'b' ? m.id : ''); if (de && this.peers[de]) this.peers[de].at = Date.now();
    if (tp === 'p' && m.id !== me.id) { if (m.bye) { delete this.peers[m.id]; Voz.drop(m.id); return cambio(); } const nue = !this.peers[m.id], a = this.peers[m.id]; this.peers[m.id] = { v: m.v, m: m.m, at: Date.now() }; if (nue || m.q) this.ping(); Voz.see(m.id, m.v); if (nue || a.v !== m.v || a.m !== m.m) cambio(); }
    if (tp === 'a' && host() && m.from !== me.id) { this.peers[m.from] ||= { at: Date.now() }; aplica(m); }
    if (tp === 'f') falsa(m.id);
    if (tp === 'b' && S?.fase === 'juego' && J(m.id)) anuncia(J(m.id));
    if (tp === 'a' && m.k === 'buenas' && !host() && S?.fase === 'juego') { const p = J(m.from); if (p?.t && !p.e && gana(i => S.sal.includes(p.t[i]), S.modos)) anuncia(p); }
    if (tp === 's' && m.S && (m.S.host !== me.id || S && !host() && m.S.ep > S.ep) && m.S.code === this.code) { const cod = this.code; if (await firmada(m.S)) { if (this.code === cod && (S || uniendo)) recibe(m.S); } else if (uniendo) { clearTimeout(uniendo); uniendo = null; this.leave(); SS('code', null); toast('Esa mesa no la abrió el anfitrión del juego'); } }
    if (tp === 'r' && m.to === me.id) Voz.sig(m);
  }
};
function recibe(z) {
  if (!Array.isArray(z.jug) || !Array.isArray(z.sal) || !z.cfg || !z.jug.every(p => typeof p.id === 'string' && /^\w+$/.test(p.id)) || !z.sal.every(i => CARTAS[i])) return;
  z.jug.forEach(p => { p.n = String(p.n).slice(0, 14); p.av = (p.av | 0) % 54; p.pts |= 0; p.m = (p.m | 0) % MARCOS.length; if (p.t && !vale(p.t)) p.t = null; });
  if (S && (z.ep < S.ep || z.ep === S.ep && (z.host === S.host ? z.sq <= S.sq : z.host > S.host))) return;
  ultS = Date.now(); const antes = !!S && !!yo(), pide = !!uniendo; S = z; SS('host', null); if (S.host === me.id) { mazo = baraja(TODAS.filter(i => !S.sal.includes(i))); prox = Date.now() + 3500; pend = null; if (yo()) { toast('Ahora tú llevas la mesa'); return empuja(); } }
  if (uniendo) { clearTimeout(uniendo); uniendo = null; const p = yo(); if (p?.t && p.l) { miT = { t: p.t, m: p.m }; vista = 'sala'; } else vista = 'armar'; }
  if (puede() && S.due === me.id && yo()) { retoma(); return empuja(); }
  const y = yo(); if (y && miT && vista !== 'armar' && (S.fase !== 'juego' || y.e) && (!y.l || !y.t || y.t.join() !== miT.t.join())) { if (Date.now() - (recibe.r || 0) > 1500) { recibe.r = Date.now(); Net.send('a', { k: 'tabla', from: me.id, ...miT }); } y.t = miT.t; y.m = miT.m; y.l = 1; }
  if (!yo()) { if (!pide && S.fuera?.includes(me.id)) { sal(true); return toast('Te sacaron de la mesa'); } if (pide || Date.now() - (recibe.t || 0) > 2500) { recibe.t = Date.now(); Net.entra(pide); } }
  cambio();
}
/* Chat de voz: cada celular se conecta directo con los demás */
const Voz = {
  on: false, mute: false, st: null, pc: {},
  async toggle() { if (this.on) { this.mute = !this.mute; this.st.getAudioTracks().forEach(k => k.enabled = !this.mute); Net.ping(); toast(this.mute ? 'Micrófono en silencio' : 'Ya te escuchan'); return cambio(); }
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; this.st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch { return toast('El celular no dio permiso para usar el micrófono'); }
    this.on = true; this.mute = false; Snd.sesion(); Net.ping(); for (const k in Net.peers) this.see(k, Net.peers[k].v); cambio(); toast('Micrófono encendido. Ya pueden platicar'); },
  see(id, v) { if (!v) { if (this.pc[id]) this.drop(id); return; } if (this.on && !this.pc[id] && me.id < id) this.call(id); },
  make(id) { const pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }), o = this.pc[id] = { pc, q: [] };
    this.st.getTracks().forEach(k => pc.addTrack(k, this.st)); pc.onicecandidate = e => e.candidate && Net.send('r', { to: id, from: me.id, c: e.candidate.toJSON() });
    pc.ontrack = e => { let a = document.getElementById('au_' + id); if (!a) { a = document.createElement('audio'); a.id = 'au_' + id; a.autoplay = true; a.playsInline = true; document.body.append(a); } a.srcObject = e.streams[0]; a.play().catch(() => {}); };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' && this.pc[id]?.pc === pc) { this.drop(id); setTimeout(() => this.see(id, Net.peers[id]?.v), 1500); } }; return o; },
  async call(id) { const { pc } = this.make(id); await pc.setLocalDescription(await pc.createOffer()); Net.send('r', { to: id, from: me.id, d: pc.localDescription.toJSON() }); },
  async sig(m) { if (!this.on) return; try { let o = this.pc[m.from]; if (m.d) { if (m.d.type === 'offer') { if (o) this.drop(m.from); o = this.make(m.from); await o.pc.setRemoteDescription(m.d); await o.pc.setLocalDescription(await o.pc.createAnswer()); Net.send('r', { to: m.from, from: me.id, d: o.pc.localDescription.toJSON() }); } else if (o) await o.pc.setRemoteDescription(m.d); if (o) { for (const k of o.q) await o.pc.addIceCandidate(k); o.q = []; } } else if (m.c && o) o.pc.remoteDescription ? await o.pc.addIceCandidate(m.c) : o.q.push(m.c); } catch {} },
  drop(id) { this.pc[id]?.pc.close(); delete this.pc[id]; document.getElementById('au_' + id)?.remove(); },
  fin() { Object.keys(this.pc).forEach(k => this.drop(k)); this.st?.getTracks().forEach(k => k.stop()); this.on = false; this.st = null; Snd.sesion(); }
};

/* ───────── Pantallas ───────── */
const app = $('#app'), hojaE = $('#hoja'), finE = $('#fin');
let tt; const toast = t => { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => e.className = '', 2900); };
const av = i => `style="background-image:url(&quot;${art(i)}&quot;)"`;
const btnMic = () => S?.solo ? '' : `<button class="rd ${Voz.on ? Voz.mute ? 'no' : 'si' : ''}" data-a="mic" aria-label="${Voz.on ? Voz.mute ? 'Encender micrófono' : 'Silenciar micrófono' : 'Entrar al chat de voz'}">${Voz.on && !Voz.mute ? IC.mic : IC.nomic}</button>`;
const btnVoz = () => `<button class="rd ${op.voz ? '' : 'no'}" data-a="voz" aria-label="${op.voz ? 'Callar al gritón' : 'Escuchar al gritón'}">${op.voz ? IC.son : IC.noson}</button>`;
const nom = p => p.id === me.id ? 'Tú' : esc(p.n);
function cambio() {
  if (S && vista !== 'armar') vista = S.fase === 'sala' || yo()?.e ? 'sala' : 'juego';
  if (S && vista === 'armar' && S.fase === 'juego' && yo() && !yo().e) vista = 'juego';
  pinta();
}
function pinta() {
  if (vista === 'inicio') { if (clave !== 'inicio') inicio(); clave = 'inicio'; finE.hidden = true; return; }
  if (vista === 'armar') { if (clave !== 'armar') armar(); clave = 'armar'; finE.hidden = true; return; }
  if (vista === 'sala') { sala(); clave = 'sala'; finE.hidden = true; return; }
  juego();
}
function inicio() {
  const F0 = R(11, i => { const x = 2 + i * 9.600, y = 14 + 22 * Math.sin((i % 5.500) / 5.500 * Math.PI); return `<circle cx="${x}%" cy="${y.toFixed(1)}" r="9" fill="#ffcf4a" opacity=".35"/><circle cx="${x}%" cy="${y.toFixed(1)}" r="4.500" fill="#fff6c9" stroke="#e39a12" stroke-width="1.500"/>`; });
  app.innerHTML = `<div class="pan" id="ini">${picado(24, PPC)}<div class="foc"><svg>${F0}</svg></div><div class="cen"><h1 class="logo"><img src="${W('logo.webp')}" alt="¡Lotería! Corre y se va corriendo" width="900" height="672"></h1>
  <div class="pz"><div class="yo"><button class="av edi" data-a="av" aria-label="Elegir tu personaje" ${av(me.av)}></button><input class="in" id="nombre" maxlength="14" placeholder="¿Cómo te llamas?" autocomplete="off" value="${esc(me.n)}" aria-label="Tu nombre"></div>
  ${puede() ? `<button class="b" data-a="crear">${IC.gen}Abrir una mesa</button><div class="dos"><button class="b tu" data-a="entrar">${IC.pue}Entrar</button><button class="b rs" data-a="solo">${IC.dad}Jugar solo</button></div>` : `<button class="b" data-a="entrar">${IC.pue}Entrar a la mesa</button>`}<button class="lig" data-a="clave">${IC.cor}${llave ? 'Dar permiso de anfitrión' : puede() ? `Eres anfitrión hasta las ${hora(perm.e)}` : 'Soy el anfitrión'}</button></div></div></div>`;
}
const tb = () => tablas[cual], llenas = () => tb().filter(x => x !== null).length;
function armar() {
  lev = -1; app.innerHTML = `<div class="pan" id="arm" style="background:radial-gradient(120% 60% at 50% 0,#fff3b0b0,#fff0 60%),linear-gradient(#fff0 30%,#b3480066),${esc(CEMPA())};--pal:${esc(PAL)}"><header><h2>Arma tu tabla</h2><div class="pes" role="group" aria-label="Tus tablas guardadas">${[0, 1, 2].map(i => `<button data-a="cual" data-i="${i}" aria-label="Tabla ${i + 1}">${i + 1}</button>`).join('')}</div></header>
  <div class="mesa"><div class="tab"></div><div class="lat"><div class="n"></div><button class="b rs" data-a="azar">Al azar</button><button class="b cr" data-a="revuelve">Revolver</button><button class="b cr" data-a="vacia">Vaciar</button><div class="sw"><button data-a="ficha" aria-label="Cambiar ficha"><img alt=""></button><button data-a="marco" aria-label="Cambiar color de la tabla"><span></span></button></div></div></div>
  <div class="est">${TODAS.map(i => `<button data-a="pon" data-i="${i}" aria-label="${CARTAS[i][0]}">${carta(i)}</button>`).join('')}</div><div class="abajo"><button class="b" data-a="listo"></button></div></div>`; armarV();
}
function armarV() {
  const t = tb(), n = llenas(), e = $('#arm'); if (!e) return; $('.tab', e).style.setProperty('--m', MARCOS[op.marco]);
  $('.tab', e).innerHTML = t.map((c, i) => `<button class="hue${lev === i ? ' lv' : ''}" data-a="hue" data-i="${i}" aria-label="${c === null ? 'Lugar vacío' : CARTAS[c][0]}">${c === null ? '' : carta(c)}</button>`).join('');
  $('.n', e).innerHTML = `${n}<small>de 16 cartas</small>`; $$('.est button', e).forEach(b => b.classList.toggle('ya', t.includes(+b.dataset.i))); $$('.pes button', e).forEach((b, i) => b.classList.toggle('on', i === cual));
  $('.sw img', e).src = FICHAS[op.ficha][1]; $('.sw span', e).style.background = MARCOS[op.marco];
  const b = $('.abajo .b', e); b.disabled = n < 16; b.textContent = n < 16 ? `Te ${16 - n === 1 ? 'falta 1 carta' : `faltan ${16 - n} cartas`}` : 'Con esta juego'; LS('tablas', tablas); LS('cual', cual);
}
function vuela(de, a) { if (!de || !a || !a.animate) return; const p = de.getBoundingClientRect(), q = a.getBoundingClientRect(), v = document.createElement('div'); v.className = 'vue'; v.style.cssText = `left:${q.left}px;top:${q.top}px;width:${q.width}px`; v.append(de.cloneNode(true)); document.body.append(v); a.style.opacity = 0; v.animate([{ transform: `translate(${p.left - q.left}px,${p.top - q.top}px) scale(${p.width / q.width})` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.300,.5,1)' }).onfinish = () => { v.remove(); a.style.opacity = ''; }; }
function sala() {
  const y = yo(), C = S.cfg, ho = host(), faltan = S.jug.filter(p => enLinea(p.id) && !(p.l && p.t)), dis = ho ? '' : 'disabled', st = $('#sal')?.scrollTop || 0;
  const h = `<div class="cen">${S.solo ? '' : `<div class="pz"><div class="cod"><div><p>Código de la mesa</p><b>${esc(S.code)}</b></div>${btnMic()}</div><div style="margin-top:10px"><button class="b tu ch" data-a="invita">${IC.com}Invitar a jugar</button></div>${llave ? `<button class="lig" data-a="clave">${IC.cor}Prestar anfitrión</button>` : ''}</div>`}
  ${y?.e ? '<p class="esp">Esta partida ya empezó. Entras en la que sigue.</p>' : ''}
  <div class="pz"><h2>${S.solo ? 'Tu mesa' : 'En la mesa'}</h2><div class="gen">${S.jug.map(p => { const r = Net.peers[p.id], vz = p.id === me.id ? Voz.on && !Voz.mute : r?.m; return `<div class="${enLinea(p.id) ? '' : 'of'}">${p.id === me.id ? `<button class="av edi" data-a="av" aria-label="Cambiar tu personaje" ${av(p.av)}></button>` : `<span class="av" ${av(p.av)}></span>`}<p>${nom(p)}<small>${/^bot/.test(p.id) ? 'Rival de la casa' : !enLinea(p.id) ? 'Se desconectó' : p.l && p.t ? 'Tabla lista' : 'Armando su tabla'}${p.id === S.host && !S.solo ? ', lleva la mesa' : ''}</small></p>${vz ? IC.mic : ''}${ho && p.id !== me.id && !/^bot/.test(p.id) ? `<button class="x" data-a="quita" data-i="${p.id}" aria-label="Sacar a ${esc(p.n)}">${IC.x}</button>` : ''}</div>`; }).join('')}</div>
  <div style="margin-top:12px"><button class="b cr ch" data-a="edita">Cambiar mi tabla</button></div></div>
  <div class="pz"><div class="op" style="margin-top:0"><h3>Se gana con</h3><div class="fl">${Object.keys(MODOS).map(k => `<button class="cp ${C.modos.includes(k) ? 'on' : ''}" data-a="modo" data-i="${k}" aria-pressed="${C.modos.includes(k)}" ${dis}>${mini(k)}${MODOS[k][0]}</button>`).join('')}</div></div>
  <div class="op"><h3>Ritmo del gritón</h3><div class="fl">${Object.keys(VEL).map(k => `<button class="cp ${C.vel === k ? 'on' : ''}" data-a="vel" data-i="${k}" aria-pressed="${C.vel === k}" ${dis}>${VEL[k][0]}</button>`).join('')}</div></div>
  <div class="op"><h3>Rivales de la casa</h3><div class="fl">${[0, 1, 2, 3].slice(S.solo ? 1 : 0).map(k => `<button class="cp ${C.bots === k ? 'on' : ''}" data-a="bots" data-i="${k}" aria-pressed="${C.bots === k}" ${dis}>${k || 'Ninguno'}</button>`).join('')}</div></div>
  <div class="op"><h3>Ayuda</h3><div class="fl"><button class="cp ${C.ayuda ? 'on' : ''}" data-a="ayuda" aria-pressed="${C.ayuda}" ${ho ? '' : 'disabled'}>Avisar qué cartas te faltó marcar</button>${!ho && !C.ayuda ? '<p>Sin avisos: hay que poner atención</p>' : ''}</div></div><p class="cre">Voz del gritón: elevenlabs.io</p></div>
  ${ho ? `<button class="b" data-a="empieza" ${faltan.length || !puede() ? 'disabled' : ''}>${!puede() ? 'Solo el anfitrión empieza' : faltan.length ? (faltan.length === 1 ? `Falta la tabla de ${faltan[0].id === me.id ? 'ti' : esc(faltan[0].n)}` : `Faltan ${faltan.length} tablas`) : '¡Corre y se va!'}</button>` : `<p class="esp">${y?.e ? 'Espera la siguiente ronda' : `Esperando a que ${esc(J(S.host)?.n || 'la mesa')} empiece`}</p>`}
  <button class="b cr ch" data-a="salir">Salir</button></div>`;
  if (clave !== 'sala') app.innerHTML = `<div class="pan" id="sal" style="background:radial-gradient(120% 60% at 50% 0,#fff9,#fff0 60%),linear-gradient(#0b1f5a26,#0b1f5a99),${esc(TALA())}">${picado(24, ['#e8308c', '#fbbd23', '#16a7a2', '#f07a1c', '#37a04f'])}<div id="salc"></div></div>`; const q = $('#salc'); if (q.dataset.h !== h) { q.innerHTML = h; q.dataset.h = h; $('#sal').scrollTop = st; }
}
function juego() {
  const y = yo(); if (!y?.t) return; const k = 'juego' + S.code + S.ronda, enc = i => S.sal.includes(y.t[i]);
  if (marcaK !== k) { marcaK = k; const g = SS('marcas'); marcas = new Set(g?.k === k ? g.m : []); vistas = g?.k === k ? S.sal.length : 0; bloq = 0; if (!S.sal.length) { Snd.baraja(); setTimeout(() => Snd.di('inicio'), 750); } Snd.precarga(); try { navigator.wakeLock?.request('screen').catch(() => {}); } catch {} }
  if (clave !== k) { clave = k; hojaE.hidden = true;
    app.innerHTML = `<div class="pan" id="jue" style="background:radial-gradient(110% 70% at 50% 0,#eafff799,#fff0 60%),radial-gradient(circle at 50% 45%,#fff0 45%,#04333599),${esc(MANTEL())}"><div class="son" id="son" hidden><button class="b">${IC.son}Toca para oír al gritón</button></div><div class="hud"><button class="rd" data-a="menu" aria-label="Opciones">${IC.men}</button><div class="q"></div><span id="hb" style="display:flex;gap:9px"></span></div><div class="lla"><div class="pil"><div class="maz"><span class="ct rev"><img src="${W('cartas/reverso.webp')}" alt=""></span></div><div id="act"></div></div><div class="can"><h2></h2><p></p><div class="ult"></div><div class="tie"><i></i></div></div></div><div class="riv"></div><div class="tab" style="--m:${MARCOS[y.m || 0]}">${y.t.map((c, i) => `<button class="cas" data-a="cas" data-i="${i}" aria-label="${CARTAS[c][0]}">${carta(c)}</button>`).join('')}</div><div class="pie"><button class="b ro bue" data-a="buenas">¡Buenas!</button></div></div>`; $('#act').dataset.n = -1;
  }
  $('.hud .q').textContent = S.pausa ? 'En pausa' : S.modos.length === 1 ? 'Gana: ' + MODOS[S.modos[0]][0].toLowerCase() : `Ronda ${S.ronda}`;
  const hb = (host() ? `<button class="rd" data-a="pausa" aria-label="${S.pausa ? 'Seguir' : 'Pausar'}">${S.pausa ? IC.pla : IC.pau}</button>` : '') + btnMic() + btnVoz(); if ($('#hb').dataset.h !== hb) { $('#hb').innerHTML = hb; $('#hb').dataset.h = hb; }
  const n = S.sal.length, ac = $('#act'), u = S.sal[n - 1];
  if (+ac.dataset.n !== n) { const nue = n > vistas && S.fase === 'juego'; ac.dataset.n = n; vistas = n; ac.innerHTML = n ? `<div>${carta(u)}</div>` : ''; if (nue) muestra(u, ac.firstChild); $('.can h2').textContent = n ? CARTAS[u][0] : '¡Corre!'; $('.can p').textContent = n ? CARTAS[u][4] : 'Y se va corriendo con la primera carta. Ten listas tus fichas.';
    $('.ult').innerHTML = S.sal.slice(-5, -1).reverse().map(carta).join('') + `<button class="mas" data-a="salidas" aria-label="Ver las cartas que ya salieron">${n} de 54</button>`;
    if (nue) { Snd.carta(); setTimeout(() => Snd.di(String(u + 1).padStart(2, '0'), S.cfg.vel === 'rapida'), 160); const b = $('.tie i'); if (b.getAnimations) { b.getAnimations().forEach(a => a.cancel()); b.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: S.dur || 5400, fill: 'forwards' }); } else { b.style.transition = 'none'; b.style.transform = 'none'; void b.offsetWidth; b.style.transition = `transform ${S.dur || 5400}ms linear`; b.style.transform = 'scaleX(0)'; } } }
  const riv = S.jug.filter(p => p.id !== me.id && p.t && !p.e && enLinea(p.id)).map(p => { const f = faltan(i => S.sal.includes(p.t[i]), S.modos), r = Net.peers[p.id]; return `<div class="${f <= 1 ? 'una' : ''}"><span class="av" ${av(p.av)}></span>${esc(p.n)}${r?.m ? IC.mic : ''}${f <= 1 ? '<em>a una</em>' : ''}</div>`; }).join(''); const re = $('.riv'); if (re.dataset.h !== riv) { re.innerHTML = riv; re.dataset.h = riv; }
  $$('#jue .cas').forEach((b, i) => { const m = marcas.has(i), f = $('.fi', b); if (m && !f) b.insertAdjacentHTML('beforeend', `<img class="fi" alt="" src="${FICHAS[op.ficha][1]}" style="--r:${(i * 67) % 90 - 45}deg">`); if (!m && f) f.remove(); b.classList.toggle('pis', S.cfg.ayuda && !m && enc(i) && y.t[i] !== u); b.setAttribute('aria-pressed', m); });
  avisoSon(); if (S.fase === 'fin') final(); else { finE.hidden = true; finE.dataset.k = ''; }
}
/* La carta nueva aparece en grande al centro y vuela a su lugar. Se espera a que la imagen esté lista (Safari la prepara tarde) y, con «Reducir movimiento», aparece y se desvanece sin volar */
async function muestra(c, fin) {
  $$('.gran').forEach(e => e.remove()); if (document.hidden) return; const g = document.createElement('div'), n = S.sal.length; g.className = 'gran'; g.innerHTML = carta(c); g.style.opacity = 0; document.body.append(g); fin.style.opacity = 0;
  const ya = () => { g.remove(); fin.style.opacity = ''; }, im = $('img', g); setTimeout(ya, 2200);
  await Promise.race([im.decode ? im.decode().catch(() => {}) : 0, new Promise(z => setTimeout(z, 350))]); if (!g.isConnected || S?.sal.length !== n) return ya();
  const a = g.getBoundingClientRect(), b = fin.getBoundingClientRect(), calma = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches, e = b.width / a.width, x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
  if (!g.animate) { g.classList.add('sola'); g.style.opacity = ''; return setTimeout(ya, 1000); }
  const k = calma ? [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .75 }, { opacity: 0 }] : [{ opacity: 0, transform: 'translate(0,60px) rotate(14deg) scale(.15,1.2)' }, { opacity: 1, transform: 'translate(0,0) rotate(-3deg) scale(1.08)', offset: .24, easing: 'ease-out' }, { opacity: 1, transform: 'translate(0,0) rotate(-1.5deg) scale(1)', offset: .34 }, { opacity: 1, transform: 'translate(0,0) rotate(-1deg) scale(1)', offset: .66, easing: 'cubic-bezier(.5,0,.3,1)' }, { opacity: 1, transform: `translate(${x}px,${y}px) rotate(0deg) scale(${e})` }];
  g.animate(k, { duration: 1250, fill: 'both' }).onfinish = ya;
}
function falsa(id) { const p = J(id); if (!p) return; if (id === me.id) { clearInterval(gritando); gritando = 0; } if (!anuncia.l || anuncia.l.every(i => i === id)) { $('#canto').hidden = true; cantado = ''; } Snd.no(); Snd.di('falsa'); toast(id === me.id ? 'Todavía no completas la jugada' : `Falsa alarma de ${p.n}`); }
function final() {
  clearInterval(gritando); gritando = 0; $('#canto').hidden = true;
  const emp = S.gan.length > 1, k = S.ronda + '/' + S.gan.map(g => g.id).join() + S.modos.length, ho = host(), nuevo = finE.dataset.k !== k || finE.hidden, g = S.gan[0], p = g && J(g.id), mio = S.gan.some(x => x.id === me.id), faltan = S.jug.filter(q => enLinea(q.id) && !(q.l && q.t));
  const h = `${nuevo && g ? R(34, i => `<i class="cf" style="left:${i * 3}%;--x:${(i * 53) % 90 - 45}px;background:${PPC[i % 7]};animation-duration:${3 + (i * 7) % 5 * .5}s;animation-delay:${-(i * 13) % 30 / 10}s"></i>`) : $$('.cf', finE).map(e => e.outerHTML).join('')}<div class="pz"><div class="tit">${emp ? '¡Empate!' : g ? '¡Buenas!' : 'Se acabó'}</div><p class="quien">${!g ? 'Se terminó la baraja y nadie gritó' : S.gan.length > 1 ? (l => mio ? `Empataste con ${l}` : `Empataron ${l}`)(S.gan.filter(x => x.id !== me.id).map(x => esc(J(x.id)?.n || '')).join(', ').replace(/, ([^,]*)$/, ' y $1')) : `${mio ? 'Ganaste' : `Ganó ${esc(p?.n)}`} con ${CON[g.k]}`}</p>
  ${g ? `<div class="${emp ? 'emp' : ''}">${S.gan.map(g => `<div>${emp ? `<p>${g.id === me.id ? 'Tú' : esc(J(g.id)?.n || '')}<small>${CON[g.k]}</small></p>` : ''}<div class="tab" style="--m:${MARCOS[(g.m | 0) % 6]}">${g.t.map((c, i) => `<span class="cas ${g.c.includes(i) ? 'gana' : ''}">${carta(c)}${g.c.includes(i) ? `<img class="fi" alt="" src="${FICHAS[op.ficha][1]}" style="--r:${(i * 67) % 90 - 45}deg">` : ''}</span>`).join('')}</div></div>`).join('')}</div>` : ''}
  <div class="mar">${[...S.jug].sort((a, b) => b.pts - a.pts).slice(0, 6).map(q => `<div><span class="av" ${av(q.av)}></span>${nom(q)}<b>${q.pts}</b></div>`).join('')}</div>
  <div class="lis">${ho ? `<button class="b" data-a="empieza" ${faltan.length || !puede() ? 'disabled' : ''}>${!puede() ? 'Solo el anfitrión empieza' : faltan.length ? 'Alguien cambia su tabla' : 'Otra ronda'}</button>${puede() && g && g.k !== 'llena' && S.sal.length < 54 ? '<button class="b tu ch" data-a="sigue">Seguir hasta tabla llena</button>' : ''}<div class="dos"><button class="b cr ch" data-a="edita">Mi tabla</button><button class="b cr ch" data-a="mesa">Opciones</button></div>` : `<p class="esp">Esperando a que ${esc(J(S.host)?.n || 'la mesa')} siga</p><button class="b cr ch" data-a="edita">Cambiar mi tabla</button>`}</div></div>`;
  if (finE.dataset.h !== h || finE.hidden) { finE.innerHTML = h; finE.dataset.h = h; if (!nuevo) $('.pz', finE).style.animation = 'none'; } finE.hidden = false;
  if (nuevo) { finE.dataset.k = k; if (g) { Snd.gana(); if (S.gan.length > 1 || cantado !== S.ronda + '/' + S.modos.length) setTimeout(() => Snd.di(S.gan.length > 1 ? 'empate' : 'buenas'), 250); } else Snd.di('fin'); }
}
const abre = h => { hojaE.innerHTML = `<div class="pz"><button class="rd cie" data-a="cierra" aria-label="Cerrar">${IC.x}</button>${h}</div>`; hojaE.hidden = false; };
const reglas = () => abre(`<h2>Cómo se juega</h2><p>Escoge las 16 cartas de tu tabla. La baraja se revuelve sola y el gritón va cantando una por una.</p><p>Cuando salga una carta que tengas, tócala para ponerle tu ficha. Si se te pasó, todavía la puedes marcar.</p><p>Al completar una jugada, toca <b>¡Buenas!</b> antes que los demás. Si otro jugador también la tiene completa y grita enseguida, es empate y los dos ganan punto.</p><div class="jug6">${Object.keys(MODOS).map(k => `<div>${mini(k)}<br>${MODOS[k][0]}</div>`).join('')}</div>`);
/* Mesa de un permiso temporal: al vencer se cierra en todos los celulares. Si hay una ronda en curso se deja terminar (15 minutos como máximo) y el resultado queda 25 segundos a la vista */
let finVisto = 0, avisoFin = 0;
setInterval(() => {
  if (!S) { finVisto = avisoFin = 0; return; } const e = S.solo ? (llave ? 0 : limSolo) : S.pz?.c?.e; if (!e) return; const t = Date.now();
  finVisto = S.fase === 'fin' ? finVisto || t : 0;
  if (t < e) { if (e - t < 3e5 && avisoFin !== e) { avisoFin = e; toast(`El permiso vence a las ${hora(e)} y la mesa se cerrará`); } return; }
  if (S.fase === 'juego' && t < e + 9e5 || finVisto && t - finVisto < 25000) return;
  sal(true); toast('Se terminó el tiempo del anfitrión y la mesa se cerró');
}, 1000);
/* El enlace trae ?mesa=; se borra al entrar y al salir para que recargar la página no regrese a una mesa que ya se dejó */
const quitaLiga = () => { try { if (location.search || location.hash) history.replaceState(null, '', location.pathname); } catch {} };
let miT = null;
function sal(cierre) { if (S && !S.solo && !cierre) { if (host()) { const o = S.jug.find(p => p.id !== me.id && !/^bot/.test(p.id) && enLinea(p.id)); S.jug = S.jug.filter(p => p.id !== me.id); if (o) { S.host = o.id; S.ep++; S.sq = 0; Net.send('s', { S }); } } else Net.send('a', { k: 'sale', from: me.id }); } S = null; mazo = []; pend = null; marcaK = ''; SS('host', null); SS('code', null); SS('marcas', null); Snd.calla(); miT = null; clearTimeout(uniendo); uniendo = null; quitaLiga(); setTimeout(() => !S && !uniendo && Net.leave(), 150); vista = 'inicio'; $('#canto').hidden = true; hojaE.hidden = finE.hidden = true; pinta(); }

/* ───────── Toques ───────── */
const nombre = () => { const e = $('#nombre'); if (e) me.n = e.value.trim().slice(0, 14); if (!me.n) { toast('Escribe tu nombre para entrar'); e?.focus(); return false; } LS('n', me.n); return true; };
const sinRed = () => EN_MARCO && (toast('Las mesas con amigos se abren desde el enlace del juego. Aquí puedes jugar solo'), true);
async function entra(c) { c = c.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== 4) return toast('El código tiene cuatro letras'); if (!nombre()) return; hojaE.hidden = true; S = null; clearTimeout(uniendo); quitaLiga(); toast('Buscando la mesa…'); SS('code', c); uniendo = setTimeout(() => { uniendo = null; Net.leave(); SS('code', null); toast(`No encontré la mesa ${c}. Revisa el código`); }, 14000); await Net.join(c); }
const A = {
  av() { const e = $('#nombre'); if (e) me.n = e.value.trim().slice(0, 14); abre(`<h2>Elige tu personaje</h2><div class="per">${TODAS.map(i => `<button class="${i === me.av ? 'on' : ''}" data-a="ponav" data-i="${i}" aria-label="${CARTAS[i][0]}" aria-pressed="${i === me.av}"><span class="av" ${av(i)}></span>${CARTAS[i][0].replace(/^(El|La|Las) (.)/, (_, x, c) => c.toUpperCase())}</button>`).join('')}</div>`); $('.per .on')?.scrollIntoView({ block: 'center' }); },
  ponav(b) { me.av = +b.dataset.i; LS('av', me.av); hojaE.hidden = true; Snd.carta(); const e = $('#ini .av'); if (e) e.style.backgroundImage = `url("${art(me.av)}")`; if (S) { const p = yo(); if (p) p.av = me.av; manda('entra', { n: me.n, av: me.av }); if (!host()) cambio(); } },
  async crear() { if (!puede()) return A.clave(); if (sinRed() || !nombre()) return; const c = R(4, () => 'BCDFGHJKLMNPRSTVXZ'[azar(18)]); await Net.join(c); S = nueva(false, await pase(c, 0)); vista = 'armar'; SS('code', c); empuja(); setTimeout(() => S && !S.solo && !Net.up && toast('Sin conexión. Revisa tu internet'), 9000); },
  entrar() { if (sinRed() || !nombre()) return; abre(`<h2>Entrar a una mesa</h2><p>Escribe las cuatro letras del código.</p><input class="in" id="cod" maxlength="4" autocapitalize="characters" autocomplete="off" aria-label="Código" style="text-transform:uppercase;text-align:center;font:400 42px/1 var(--t);letter-spacing:10px;margin:14px 0;height:74px"><button class="b" data-a="va">Entrar</button>`); $('#cod').focus(); },
  va() { entra($('#cod').value); },
  solo() { if (!puede()) return A.clave(); if (!nombre()) return; S = nueva(true); ponBots(); vista = 'armar'; empuja(); },
  cual(b) { cual = +b.dataset.i; lev = -1; Snd.tic(); armarV(); },
  pon(b) { const c = +b.dataset.i, t = tb(), i = t.indexOf(c); lev = -1; if (i >= 0) { t[i] = null; Snd.tic(); return armarV(); } const h = t.indexOf(null); if (h < 0) return toast('Tu tabla está llena. Toca una carta de arriba para quitarla'); t[h] = c; Snd.carta(); armarV(); vuela($('.ct', b), $$('#arm .hue .ct').find(e => e.parentNode.dataset.i == h)); },
  hue(b) { const i = +b.dataset.i, t = tb(); if (lev < 0) { if (t[i] === null) return; lev = i; if (!LS('tip')) { toast('Toca otro lugar para moverla o tócala otra vez para quitarla'); LS('tip', 1); } } else if (lev === i) { t[i] = null; lev = -1; } else { [t[i], t[lev]] = [t[lev], t[i]]; lev = -1; } Snd.tic(); armarV(); },
  azar() { const t = tb(), llena = !t.includes(null), r = baraja(TODAS.filter(i => llena || !t.includes(i))); tablas[cual] = llena ? r.slice(0, 16) : t.map(c => c ?? r.pop()); lev = -1; Snd.baraja(); armarV(); },
  revuelve() { tablas[cual] = baraja(tb()); lev = -1; Snd.baraja(); armarV(); }, vacia() { tablas[cual] = Array(16).fill(null); lev = -1; Snd.tic(); armarV(); },
  ficha() { op.ficha = (op.ficha + 1) % 4; guardaOp(); Snd.ficha(); toast('Marcas con ' + ['frijoles', 'granos de maíz', 'corcholatas', 'piedritas'][op.ficha]); armarV(); }, marco() { op.marco = (op.marco + 1) % MARCOS.length; guardaOp(); Snd.tic(); armarV(); },
  listo() { if (llenas() < 16) return; const p = yo(); miT = { t: [...tb()], m: op.marco }; if (p && !host()) Object.assign(p, { t: [...tb()], m: op.marco, l: 1 }); vista = 'sala'; manda('tabla', { t: [...tb()], m: op.marco }); if (!host()) cambio(); },
  edita() { const p = yo(); if (p) p.l = 0; vista = 'armar'; finE.hidden = true; manda('edita'); pinta(); },
  quita(b) { manda('quita', { id: b.dataset.i }); },
  modo(b) { const k = b.dataset.i, m = S.cfg.modos, n = m.includes(k) ? m.filter(x => x !== k) : [...m, k]; if (!n.length) return toast('Deja al menos una forma de ganar'); manda('cfg', { c: { modos: n } }); },
  vel(b) { manda('cfg', { c: { vel: b.dataset.i } }); }, bots(b) { S.bp = null; manda('cfg', { c: { bots: +b.dataset.i } }); }, ayuda() { manda('cfg', { c: { ayuda: !S.cfg.ayuda } }); },
  async empieza() { if (!puede()) return toast('Solo el anfitrión puede empezar'); if (!S) return; const c = S.code, n = S.ronda + 1, pz = S.solo ? null : await pase(c, n); if (S?.code === c && S.ronda === n - 1) manda('empieza', { pz }); }, sigue() { if (puede()) manda('sigue'); },
  clave() {
    const e = $('#nombre'); if (e) { me.n = e.value.trim().slice(0, 14); LS('n', me.n); } const l = Permiso.lista();
    if (llave) return abre(`<h2>Prestar anfitrión</h2><p>Crea un código para que otra persona abra mesas y empiece partidas desde su celular. Al vencer, sus mesas se cierran solas.</p><div class="tres">${[1, 3, 6].map(h => `<button class="b ${h === 3 ? '' : 'cr'} ch" data-a="presta" data-i="${h}">${h} ${h > 1 ? 'horas' : 'hora'}</button>`).join('')}</div>${l.length ? `<div class="pms">${l.map((o, i) => `<div><p><b>${Permiso.bonito(o.c)}</b><small>Vale hasta las ${hora(o.p.e)}</small></p><button class="b tu ch" data-a="mandap" data-i="${i}">${IC.com}Enviar</button></div>`).join('')}</div>` : ''}<button class="lig" data-a="sinclave">Quitar mi clave de este celular</button>`);
    if (puede()) return abre(`<h2>Eres anfitrión</h2><p>Puedes abrir mesas, empezar partidas y jugar solo hasta las ${hora(perm.e)}.</p><button class="b cr ch" data-a="sinclave" style="margin-top:14px">Dejar de ser anfitrión</button>`);
    abre('<h2>Código de anfitrión</h2><p>Escribe el código que te prestaron o tu clave general.</p><input class="in cla" id="clave" maxlength="20" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX" aria-label="Código de anfitrión"><button class="b" data-a="ponclave">Activar</button>'); $('#clave')?.focus();
  },
  async presta(b) { if (!llave) return; $$('[data-a=presta]').forEach(x => x.disabled = true); let o; try { o = await Permiso.nuevo(+b.dataset.i); } catch { toast('No se pudo crear el código'); return A.clave(); } const bien = await Permiso.deja(o); if (!hojaE.hidden) A.clave(); toast(bien ? `Código listo: ${Permiso.bonito(o.c)}` : 'Código creado. Sin conexión solo sirve si mandas el enlace'); },
  async mandap(b) { const o = Permiso.lista()[+b.dataset.i]; if (!o) return A.clave(); Permiso.deja(o); const t = `Te presto el anfitrión de la Lotería hasta las ${hora(o.p.e)}. Abre este enlace o escribe el código ${Permiso.bonito(o.c)} en «Soy el anfitrión».`, u = Permiso.liga(o); try { if (navigator.share) return await navigator.share({ title: 'Anfitrión de Lotería', text: t, url: u }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(t + ' ' + u); toast('Mensaje copiado. Pégalo en el chat'); } catch { toast('Dile el código: ' + Permiso.bonito(o.c)); } },
  async ponclave(b) {
    const t = $('#clave').value.toUpperCase().replace(/[^A-Z0-9]/g, ''), listo = m => { hojaE.hidden = true; clave = ''; pinta(); toast(m); }; b.disabled = true; b.textContent = 'Revisando…'; let mal = 'Ese código no es correcto';
    if (t.length === 8) { const p = await Permiso.busca(t).catch(() => null); mal = p ? await Permiso.pon(p) : 'No encontré ese código. Revísalo o pide que te manden el enlace'; if (!mal) return listo(`¡Listo! Eres anfitrión hasta las ${hora(perm.e)}`); }
    else if (await ponClave(t).catch(() => false)) return listo('¡Listo! Eres el anfitrión general');
    if (b.isConnected) { b.disabled = false; b.textContent = 'Activar'; } toast(mal);
  },
  sinclave() { if (llave) { llave = null; privK = null; LS('llave', null); LS('sinllave', 1); } else { perm = permK = null; LS('permiso', null); } hojaE.hidden = true; clave = ''; pinta(); }, mesa() { manda('mesa'); }, pausa() { manda('pausa'); if (!hojaE.hidden) hojaE.hidden = true; },
  mic() { if (sinRed()) return; Voz.toggle(); }, voz() { op.voz = !op.voz; guardaOp(); if (!op.voz) Snd.calla(); toast(op.voz ? 'El gritón vuelve a cantar' : 'Gritón en silencio'); pinta(); },
  async invita() { const u = location.origin + location.pathname + '?mesa=' + S.code, t = `Vamos a jugar Lotería. Entra a mi mesa con el código ${S.code}`; try { if (navigator.share) return await navigator.share({ title: 'Lotería', text: t, url: u }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(t + ' ' + u); toast('Invitación copiada. Pégala en el chat'); } catch { toast('Diles el código: ' + S.code); } },
  cas(b) { if (S.fase !== 'juego') return; const i = +b.dataset.i, c = yo().t[i]; if (marcas.has(i)) marcas.delete(i), Snd.tic(); else if (S.sal.includes(c)) { marcas.add(i); Snd.ficha(); try { navigator.vibrate?.(12); } catch {} } else { b.classList.remove('mal'); void b.offsetWidth; b.classList.add('mal'); Snd.no(); return; } SS('marcas', { k: marcaK, m: [...marcas] }); juego(); },
  buenas(b) { if (S.fase !== 'juego') return; if (S.pausa) return toast('La partida está en pausa'); const y = yo(), en = i => S.sal.includes(y.t[i]);
    if (!gana(i => marcas.has(i), S.modos)) { if (gana(en, S.modos)) return toast('Te falta poner fichas en tu tabla'); b.disabled = true; bloq = setTimeout(() => { const e = $('.bue'); if (e) e.disabled = false; }, 5000); }
    if (gritando) return; const r = S.ronda, f = S.modos.length; if (gana(i => marcas.has(i) && en(i), S.modos)) anuncia(y); manda('buenas');
    /* si la señal falla, se repite hasta que respondan */
    if (!host()) { let n = 0; gritando = setInterval(() => { if (!S || S.fase !== 'juego' || S.ronda !== r || S.modos.length !== f || ++n > 14) { clearInterval(gritando); gritando = 0; return; } manda('buenas'); }, 900); } },
  salidas() { abre(`<h2>Ya salieron ${S.sal.length}</h2><div class="sal54">${TODAS.map(i => `<div class="${S.sal.includes(i) ? '' : 'no'}">${carta(i)}</div>`).join('')}</div>`); },
  menu() { abre(`<h2>Opciones</h2><div class="lis">${host() ? `<button class="b" data-a="pausa">${S.pausa ? 'Seguir jugando' : 'Pausar'}</button>` : ''}<button class="b cr" data-a="av">Cambiar mi personaje</button><button class="b cr" data-a="reglas">Cómo se juega</button><button class="b cr" data-a="fx">Efectos: ${op.fx ? 'sí' : 'no'}</button>${S.solo ? '' : `<button class="b tu" data-a="invita">Invitar</button>`}<button class="b ro" data-a="salir">Salir de la mesa</button></div>`); },
  fx() { op.fx = !op.fx; guardaOp(); A.menu(); }, reglas, cierra() { hojaE.hidden = true; }, salir() { sal(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a]?.(b); else if (e.target === hojaE) hojaE.hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') hojaE.hidden = true; if (e.key === 'Enter' && e.target.id === 'cod') A.va(); if (e.key === 'Enter' && e.target.id === 'clave') $('[data-a=ponclave]')?.click(); if (e.key === 'Enter' && e.target.id === 'nombre') e.target.blur(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (S && !S.solo) { Net.ping(1); if (host()) prox = Math.max(prox, Date.now() + 2500); Net.send('a', { k: 'sync', from: me.id }); } if (S?.fase === 'juego') try { navigator.wakeLock?.request('screen').catch(() => {}); } catch {} });
addEventListener('pagehide', () => { if (!S?.solo) Net.send('p', { id: me.id, bye: 1 }); });

/* ───────── Arranque: retoma la partida si se recargó la página ───────── */
(async () => {
  if (!llave && !LS('sinllave')) try { const d = JSON.parse(localStorage.getItem('basta.llave')); if (typeof d === 'string') await pruebaLlave(d); } catch {}
  const mp = location.hash.match(/^#permiso=([\w-]+)/); if (mp) { history.replaceState(null, '', location.pathname + location.search); let m; try { m = await Permiso.pon(JSON.parse(atob(mp[1].replace(/-/g, '+').replace(/_/g, '/')))); } catch { m = 'Ese enlace no es válido'; } setTimeout(() => toast(m || `¡Listo! Eres anfitrión hasta las ${hora(perm.e)}`), 400); }
  if (perm && Date.now() >= perm.e) { perm = null; LS('permiso', null); }
  const g = SS('host'), c = SS('code'), q = (new URLSearchParams(location.search).get('mesa') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  if (g?.S?.jug && Date.now() - g.at < 12e5 && me.n && (g.S.solo ? puede() : (!q || q === c) && await firmada(g.S))) { if (!g.S.solo) await Net.join(g.S.code); S = g.S; mazo = g.mazo || []; prox = Date.now() + 2500; vista = yo()?.l ? 'sala' : 'armar'; return empuja(); }
  pinta(); if (c && me.n && (!q || q === c)) return entra(c);
  if (q.length === 4) { if (me.n) entra(q); else { SS('inv', q); toast(`Escribe tu nombre y toca Entrar a la mesa ${q}`); const b = $('[data-a=entrar]'); b.dataset.a = 'inv'; A.inv = () => entra(q); $('.b[data-a=inv]').lastChild.textContent = 'Entrar a la mesa ' + q; } }
})();
