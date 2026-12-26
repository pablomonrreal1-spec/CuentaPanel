/* ───────── Configuración ───────── */
const BROKERS = /*BROKERS*/['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://demo@demo.tbmq.io:443/mqtt']/*END*/;
const PREFIX = 'quienlotiene-9d3v/v1/';
/* Servidor de apoyo opcional para redes que bloquean la conexión directa: { urls:'turn:…', username:'…', credential:'…' } */
const TURN = [];
const INTRO = 11000, FAST = /[?&]rapido/.test(location.search) ? 1 : 0;

/* ───────── Utilidades ───────── */
const $ = s => document.querySelector(s), app = $('#app');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const rid = (n = 10) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
const store = (area, k, v) => { try { const s = window[area]; if (v === undefined) return JSON.parse(s.getItem('qlt.' + k)); v === null ? s.removeItem('qlt.' + k) : s.setItem('qlt.' + k, JSON.stringify(v)); } catch { return null; } };
const LS = (k, v) => store('localStorage', k, v), SS = (k, v) => store('sessionStorage', k, v);
const money = n => '$' + Number(n).toLocaleString('es-MX');
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
let toastT; const toast = (t, ms = 3400) => { $('#toast').textContent = t; clearTimeout(toastT); toastT = setTimeout(() => $('#toast').textContent = '', ms); };

/* ───────── Sonido: música, efectos y voz del mayordomo ───────── */
const opt = { mus: LS('mus') ?? true, sfx: LS('sfx') ?? true, voz: LS('voz') ?? true, mov: LS('mov') ?? true };
document.documentElement.classList.toggle('calm', !opt.mov);
let ac = null, out = null, hiss = null;
function audioOn() {
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 8; out.connect(ac.destination); hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch {}
  Call.kick();
}
for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(ev, audioOn, { passive: true, capture: true });
const ready = () => ac && ac.state === 'running' && !document.hidden;
function beep(f, d = .1, type = 'triangle', g = .1, w = 0, to = 0, ok = opt.sfx) { if (!ok || !ready()) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + Math.max(0, w); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(g, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v).connect(out); o.start(t); o.stop(t + d + .03); }
function noise(d, g, w = 0, f = 1500, kind = 'bandpass', ok = opt.sfx) { if (!ok || !ready()) return; const b = ac.createBufferSource(), q = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + Math.max(0, w); b.buffer = hiss; b.loop = true; q.type = kind; q.frequency.value = f; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + d); b.connect(q).connect(v).connect(out); b.start(t); b.stop(t + d + .02); }
const sfx = {
  tap: () => beep(560, .06, 'triangle', .07), good: () => { beep(784, .1, 'triangle', .12); beep(1175, .16, 'triangle', .1, .07); }, bad: () => beep(180, .22, 'sawtooth', .05, 0, 110),
  pad: i => beep([262, 330, 392, 523][i], .26, 'triangle', .15), count: n => beep(n ? 440 : 880, .2, 'triangle', .14),
  door: () => { noise(.5, .12, 0, 300, 'lowpass'); beep(90, .5, 'sine', .2, 0, 55); }, paper: () => noise(.22, .09, 0, 4200, 'highpass'),
  gong: () => { [98, 147, 233].forEach((f, i) => beep(f, 2.4, 'sine', .13 - i * .03)); noise(1.2, .03, 0, 900); }, vote: () => { beep(110, .5, 'triangle', .2, 0, 70); noise(.12, .12, 0, 700, 'lowpass'); },
  roll: d => { for (let t = 0; t < d; t += .055) noise(.05, .03 + .09 * t / d, t, 420); }, empty: () => { beep(311, .35, 'triangle', .13); beep(233, .8, 'triangle', .13, .3, 175); },
  rich: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { beep(f, .5, 'triangle', .13, i * .09); noise(.12, .03, i * .09, 7000, 'highpass'); }), join: () => [392, 523, 659].forEach((f, i) => beep(f, .15, 'triangle', .1, i * .08)),
  low: () => beep(700, .05, 'square', .03), emo: () => beep(500 + Math.random() * 300, .1, 'sine', .1, 0, 1000)
};
const MOOD = { lobby: [92, .5], quiz: [96, .5], box: [66, .8], dawn: [84, .6], game: [126, .8], fgame: [138, 1], gres: [88, .6], talk: [76, .45], dinner: [70, .5], vote: [60, .9], reveal: [58, 1], swap: [74, .9], open: [62, 1], end: [112, .7] };
let mT = 0, mN = 0;
function music() {
  if (!opt.mus || !S || !ready() || S.paused) { mT = 0; return; }
  const [bpm, lvl] = MOOD[S.phase] || [80, .5], st = 30 / bpm, now = ac.currentTime; if (!mT || mT < now - .5) mT = now + .1;
  const left = S.t1 ? (S.t1 - nowS()) / 1000 : 99, rush = left < 12 && ['dinner', 'vote', 'game', 'fgame', 'swap'].includes(S.phase);
  while (mT < now + .7) {
    const root = 110 * 2 ** (scn().root / 12), bar = Math.floor(mN / 16) % 4, ch = [0, 8, 5, 7][bar], maj = ch === 8, arp = [0, 7, 12, maj ? 16 : 15, 19, maj ? 16 : 15, 12, 7][mN % 8], w = mT - now, g = lvl * (Call.on ? .5 : 1);
    if (mN % 8 === 0) beep(root / 2 * 2 ** (ch / 12), st * 7, 'sine', .13 * g, w, 0, true);
    if (mN % 2 === 0 || lvl > .75) beep(root * 2 * 2 ** ((ch + arp) / 12), st * 1.7, 'triangle', .028 * g, w, 0, true);
    if (mN % 4 === 2) noise(.04, .02 * g, w, 6500, 'highpass', true);
    if (rush && mN % 2 === 0) beep(70, .12, 'sine', .22 * g, w, 45, true);
    mT += rush ? st * .8 : st; mN++;
  }
}
let vz = null; const loadV = () => { const v = window.speechSynthesis?.getVoices() || []; vz = v.find(x => /es[-_]MX/i.test(x.lang)) || v.find(x => /es[-_](US|419)/i.test(x.lang)) || v.find(x => /^es/i.test(x.lang)) || null; }; try { loadV(); speechSynthesis.onvoiceschanged = loadV; } catch {}
function speak(t) { if (!opt.voz || !t || document.hidden) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/[«»]/g, '')); u.lang = vz?.lang || 'es-MX'; if (vz) u.voice = vz; u.rate = .97; u.pitch = .85; u.volume = .9; speechSynthesis.speak(u); } catch {} }

/* ───────── Red: varios servidores a la vez; todo viaja cifrado con el código de la sala ───────── */
const te = new TextEncoder(), td = new TextDecoder();
const Net = {
  conns: [], seen: new Set(), code: null, upAt: 0, key: null, top: '',
  get up() { return this.conns.some(c => c.connected); },
  async open(code) {
    this.close(); this.code = code; const km = await crypto.subtle.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveBits']), bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode(PREFIX), iterations: 150000 }, km, 384));
    this.key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']); this.top = PREFIX + [...bits.slice(32)].map(b => b.toString(16).padStart(2, '0')).join('') + '/';
    this.upAt = Date.now();
    this.conns = BROKERS.map(full => {
      const user = (full.match(/\/\/(\w+)@/) || [])[1], c = mqtt.connect(full.replace(/\/\/\w+@/, '//'), { protocolVersion: 5, ...(user ? { username: user } : {}), clientId: 'qlt_' + rid(14), clean: true, keepalive: 20, reconnectPeriod: 1500, connectTimeout: 8000, queueQoSZero: false });
      c.on('connect', () => { this.upAt = Date.now(); c.subscribe(['s', 'h', 'a', 'p', 'r', 'v/' + me.id].map(t => this.top + t), { qos: 1 }, () => { if (engine()) push(false, true); raw('a', { k: 'sync', from: me.id }); ping(); }); });
      c.on('message', async (topic, buf, pk) => { try { const u = new Uint8Array(buf), m = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, this.key, u.slice(12)))); if (!pk.retain) { if (this.seen.has(m._)) return; this.seen.add(m._); if (this.seen.size > 1200) this.seen = new Set([...this.seen].slice(-500)); } onMsg(topic.slice(this.top.length).split('/')[0], m, pk.retain); } catch {} });
      c.on('error', () => {}); return c;
    });
  },
  async send(t, m, { retain = false, qos = 1 } = {}) {
    if (!this.key) return; const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, te.encode(JSON.stringify({ ...m, _: rid(12) })))), b = new Uint8Array(12 + c.length); b.set(iv); b.set(c, 12);
    for (const k of this.conns) if (k.connected) k.publish(this.top + t, b, { qos, retain, properties: { messageExpiryInterval: retain ? 21600 : 20 } }, () => {});
  },
  sub(t) { this.conns.forEach(c => c.subscribe(this.top + t, { qos: 1 })); },
  close() { this.conns.forEach(c => c.end(true)); this.conns = []; this.seen.clear(); this.key = null; }
};
const raw = (t, m, o) => Net.send(t, m, o);

/* ───────── Estado ───────── */
let me = { id: null, name: LS('name') || '', av: LS('av') || AVS[Math.floor(Math.random() * AVS.length)] };
let S = null, off = 0, offHost = null, joining = null, lastHost = 0, lastTick = Date.now(), holdUntil = 0, seenAt = {}, live = {}, outbox = [], lastJoin = 0, lastPing = 0, lastHb = 0, pushT = 0, lastK = 0, wasIn = false;
const nowS = () => Date.now() + off, engine = () => !!S && S.hostId === me.id;
const online = id => id === me.id || !!P(id)?.bot || Date.now() - (seenAt[id] || 0) < 11000;
const P = id => S?.players.find(p => p.id === id), boss = () => !!S && (S.owner === me.id || (engine() && !online(S.owner)));
const scn = () => SCN.find(s => s.id === S?.scn) || SCN[0], nm = id => id === '👻' ? 'El palco' : id === '🏠' ? 'La casa' : Core.nm(S, id), mine = () => !!P(me.id)?.alive;
const newer = (a, b) => !b || a.epoch > b.epoch || (a.epoch === b.epoch && (a.hostId === b.hostId ? a.seq > b.seq : a.hostId < b.hostId));
function clock(m) { if (m.hostId === me.id) return; const o = m.now - Date.now(); if (offHost !== m.hostId) { offHost = m.hostId; off = o; } else off = Math.max(off - 2, o); }

/* ───────── Secretos: cada celular tiene su llave y recibe solo lo suyo ───────── */
const b64 = u => { let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); }, unb = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)), EC = { name: 'ECDH', namedCurve: 'P-256' };
const Safe = {
  priv: null, pub: '', keys: {}, pins: {}, lastPub: null, lastPv: null, share: null, bk: null, sent: {}, rec: null, away: 0, tookAt: 0,
  reset() { Object.assign(this, { pins: {}, lastPub: null, lastPv: null, share: null, bk: null, sent: {}, rec: null, tookAt: 0 }); },
  async load(j) { if (j) try { this.priv = await crypto.subtle.importKey('jwk', j.d, EC, false, ['deriveKey']); this.pub = j.p; return j; } catch {} const k = await crypto.subtle.generateKey(EC, true, ['deriveKey']), n = { d: await crypto.subtle.exportKey('jwk', k.privateKey), p: b64(new Uint8Array(await crypto.subtle.exportKey('raw', k.publicKey))) }; this.priv = k.privateKey; this.pub = n.p; return n; },
  key(pub) { return this.keys[pub] ||= crypto.subtle.importKey('raw', unb(pub), EC, false, []).then(k => crypto.subtle.deriveKey({ name: 'ECDH', public: k }, this.priv, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])); },
  async lock(k, o, pad = 0) { let t = JSON.stringify(o); if (pad) t = t.padEnd(Math.ceil((te.encode(t).length + 1) / pad) * pad - (te.encode(t).length - t.length)); const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, te.encode(t))), b = new Uint8Array(12 + c.length); b.set(iv); b.set(c, 12); return b64(b); },
  async open(k, z) { const u = unb(z); return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, k, u.slice(12)))); },
  async tell(id, o) { const p = this.pins[id] || P(id)?.pub; if (p) { const z = await this.lock(await this.key(p), o, 512); raw('a', { k: 'x', from: me.id, to: id, z }); } },
  pin(pl) { for (const p of pl) if (p.pub && this.pins[p.id] && this.pins[p.id] !== p.pub) return false; pl.forEach(p => { if (p.pub) this.pins[p.id] = p.pub; }); return true; },
  mix() { const a = this.lastPub, b = this.lastPv; if (!a || !b || a.k !== b.k || a.epoch !== b.ep || engine()) return; S = Core.compose(a, b); changed(); },
  /* Quien coordina reparte: una parte pública y un sobre cifrado por persona */
  async deal(all) {
    const F = S, hs = F.players.filter(p => !p.bot && p.id !== me.id && p.pub), sig = hs.map(p => p.id).sort().join();
    if (!this.bk || this.bk.sig !== sig) { const raw32 = crypto.getRandomValues(new Uint8Array(32)), t = hs.length < 2 ? 1 : Math.max(2, Math.ceil(hs.length / 2)), sh = hs.length ? Core.split(raw32, hs.length, t) : [], bk = this.bk = { sig, v: rid(6), t, sh: {}, at: 0, seq: -1, key: null }; hs.forEach((p, i) => bk.sh[p.id] = { v: bk.v, t, ...sh[i] }); bk.key = await crypto.subtle.importKey('raw', raw32, 'AES-GCM', false, ['encrypt']); }
    const o = Core.pubView(F); o.now = nowS(); raw('s', o, { retain: true });
    for (const p of hs) { const v = { ...Core.privView(F, p.id), sh: this.bk.sh[p.id] }, j = JSON.stringify(v); if (!all && this.sent[p.id] === j) continue; this.sent[p.id] = j; this.lock(await this.key(p.pub), v, 3072).then(z => raw('v/' + p.id, { from: me.id, z }, { retain: true })); }
    this.backup();
  },
  async backup() { const b = this.bk; if (solo || !engine() || !b?.key) return; const uno = !b.sig || S.phase === 'lobby'; SS('solo', uno ? S : null); if (!b.sig || b.seq === S.seq || (Date.now() - b.at < 2500 && b.k === S.k)) return; b.at = Date.now(); b.seq = S.seq; b.k = S.k; raw('b', { v: b.v, z: await this.lock(b.key, S) }, { retain: true }); },
  /* Si el celular que coordina desaparece, los demás juntan sus partes para seguir */
  recover() { if (!this.share) return; if (!this.rec || this.rec.v !== this.share.v) { this.rec = { v: this.share.v, sh: { [this.share.x]: this.share }, z: null, at: 0 }; Net.sub('b'); } if (Date.now() - this.rec.at > 2000) { this.rec.at = Date.now(); raw('a', { k: 'rec', from: me.id, v: this.rec.v }); } this.tryTake(); },
  async tryTake() { const r = this.rec, l = r && Object.values(r.sh); if (!r?.z || r.busy || l.length < this.share.t) return; r.busy = true; try { const k = await crypto.subtle.importKey('raw', Core.join(l.slice(0, this.share.t)), 'AES-GCM', false, ['decrypt']), F = await this.open(k, r.z); if (Date.now() - lastHost > 7000) this.become(F, S.epoch); } catch { r.busy = false; r.sh = { [this.share.x]: this.share }; } },
  become(F, ep) { this.rec = null; this.bk = null; this.sent = {}; F.epoch = Math.max(F.epoch, ep) + 1; F.hostId = me.id; F.seq = Math.max(F.seq, S?.seq || 0) + 5; if (F.lastT) F.lastT = nowS(); F.players.forEach(p => { if (p.pub) this.pins[p.id] = p.pub; }); S = F; lastHost = this.tookAt = Date.now(); holdUntil = 0; push(true, true); }
};
async function onMsg(t, m, retained) {
  if (!S && !joining) return;
  if (t === 's') {
    if (!Array.isArray(m.players)) return; if (joining) joining.found = true; const cur = engine() ? S : Safe.lastPub, now = Date.now();
    if (cur && !newer(m, cur)) { if (!retained && m.hostId === cur.hostId && m.hostId !== me.id) lastHost = now; return; }
    if (cur && m.hostId !== cur.hostId && !retained) { // nadie puede quitarle el mando a quien sí está presente
      if (engine()) { const others = S.players.some(p => !p.bot && p.id !== me.id && now - (seenAt[p.id] || 0) < 8000); if (!(now - Safe.away < 60000 || (m.epoch === S.epoch && now - Safe.tookAt < 15000) || !others)) return; }
      else if (now - lastHost < 6000 && Safe.heir !== m.hostId) return; }
    if (!Safe.pin(m.players)) return; if (!retained && m.hostId !== me.id) clock(m); if (retained && offHost === null) clock({ hostId: '?', now: m.now }); if (m.hostId !== me.id) lastHost = now; else if (!engine()) { Safe.lastPub = m; return; }
    if (engine()) { S = Core.compose(Core.pubView(S), Core.privView(S, me.id)); S.hostId = m.hostId; } Safe.lastPub = m; Safe.rec = null; Safe.mix(); }
  else if (t === 'v') { const h = Safe.pins[m.from]; if (!h || m.from === me.id || engine()) return; try { const v = await Safe.open(await Safe.key(h), m.z); if (Safe.lastPv && v.ep < Safe.lastPv.ep) return; Safe.lastPv = v; Safe.share = v.sh; Safe.mix(); } catch {} }
  else if (t === 'b') { const r = Safe.rec; if (r && m.v === r.v) { r.z = m.z; Safe.tryTake(); } }
  else if (t === 'h') { const c = engine() ? S : Safe.lastPub; if (m.hostId === me.id || (c && (m.epoch < c.epoch || (m.epoch === c.epoch && m.hostId !== c.hostId)))) return; if (c && m.hostId !== c.hostId) return raw('a', { k: 'sync', from: me.id }, { qos: 0 }); clock(m); lastHost = Date.now(); if (!S || m.epoch > S.epoch || m.seq > S.seq) raw('a', { k: 'sync', from: me.id }, { qos: 0 }); }
  else if (t === 'p') { seenAt[m.id] = Date.now(); if (m.e) { if (m.id !== me.id && EMO.includes(m.e)) fly(m.e, nm(m.id)); return; } live[m.id] = m; }
  else if (t === 'r') { if (m.to === me.id && m.from !== me.id) Call.hear(m); }
  else if (t === 'a' && m.from !== me.id) {
    seenAt[m.from] = Date.now();
    if (m.k === 'rec') { if (!engine() && Safe.share?.v === m.v && P(m.from) && Date.now() - lastHost > 7000) Safe.tell(m.from, { k: 'shr', sh: Safe.share }); return; }
    if (m.k === 'x') { if (m.to !== me.id || !P(m.from)) return; let o; try { o = await Safe.open(await Safe.key(Safe.pins[m.from] || P(m.from).pub), m.z); } catch { return; }
      if (o.k === 'shr') { const r = Safe.rec; if (r && o.sh.v === r.v) { r.sh[o.sh.x] = o.sh; Safe.tryTake(); } return; }
      if (o.k === 'hand') { if (m.from === S.hostId && !engine()) Safe.become(o.S, S.epoch); return; }
      if (o.k === 'heir') { if (m.from === S.hostId) { Safe.heir = o.id; } return; }
      if (engine() && Date.now() > holdUntil) take({ ...o, from: m.from }); return; }
    if (engine() && Date.now() > holdUntil) { if (m.k === 'sync') { delete Safe.sent[m.from]; push(false); } else if (m.k === 'join' && typeof m.pub === 'string' && m.pub.length < 120) { delete Safe.sent[m.from]; take(m); } }
  }
}
function take(m) { if (m._a && S.ack.includes(m._a)) return push(false); const ch = Core.apply(S, m, nowS(), online); if (m._a) { S.ack.push(m._a); S.ack = S.ack.slice(-50); } if (m.k === 'join') Safe.pin(S.players); push(ch); }
function act(k, d = {}) { const m = { k, from: me.id, r: S?.k, _a: rid(8), ...d }; if (engine()) take(m); else { outbox.push({ m, at: Date.now(), last: Date.now() }); Safe.tell(S.hostId, m); } }
let pushAll = false;
function push(bump = true, all = false) { if (bump) S.seq++; if (all) pushAll = true; if (bump) changed(); if (!pushT) pushT = setTimeout(() => { pushT = 0; if (!engine()) return; const a = pushAll; pushAll = false; Safe.deal(a); lastHb = Date.now(); }, 90); }
const ping = () => { if (P(me.id)) raw('p', { ...(['game', 'fgame'].includes(S.phase) && gState === 'play' && !LIVE.includes(S.g.id) ? { g: Math.round(G.cur) } : {}), id: me.id, s: Call.on ? Call.sid : 0, m: Call.muted || !Call.at ? 1 : 0, c: Call.vt ? 1 : 0 }, { qos: 0 }); };

function tick() {
  const t = Date.now(), gap = t - lastTick; lastTick = t;
  if (gap > 4000 || (engine() && !Net.up)) Safe.away = t; if (gap > 4000) { lastHost = t; if (engine()) holdUntil = t + 3000; Net.conns.forEach(c => { if (!c.connected) try { c.reconnect(); } catch {} }); if (S || joining) raw('a', { k: 'sync', from: me.id }, { qos: 0 }); }
  if (joining && !S?.players.some(p => p.id === me.id)) { if (t - lastJoin > 1700) { lastJoin = t; if (Net.up) { raw('a', { k: 'join', from: me.id, name: me.name, av: me.av, pub: Safe.pub }); joining.n++; } if (joining.n > (joining.found ? 26 : 7)) { const f = joining.found, c = joining.code; quit(true); toast(f ? 'No se pudo entrar: la sala está llena o se cerró.' : `No encontré la sala ${c}. Revisa las letras.`); } else if (t - joining.at > 22000 && !Net.up) { quit(true); toast('No hay conexión con la sala. Revisa tu internet.'); } } }
  if (!S) return;
  const bad = !solo && !Net.up && t - Net.upAt > 9000; if ($('#net').hidden === bad) $('#net').hidden = !bad;
  if (t - lastPing > (gState === 'play' ? 1300 : 2500)) { lastPing = t; ping(); }
  outbox = outbox.filter(o => !S.ack.includes(o.m._a) && t - o.at < 12000); for (const o of outbox) if (t - o.last > 1500) { o.last = t; Safe.tell(S.hostId, o.m); }
  if (engine()) { if (t > holdUntil) { if (Core.tick(S, nowS(), online)) push(); else Safe.backup(); if (t - lastHb > 2000) { lastHb = t; raw('h', { epoch: S.epoch, seq: S.seq, hostId: me.id, now: nowS() }, { qos: 0 }); } } }
  else if (P(me.id) && Net.up && t - Net.upAt > 4000) { const r = S.players.filter(p => !p.bot && p.id !== S.hostId && online(p.id)).findIndex(p => p.id === me.id); if (t - lastHost > 9000 + r * 3000) Safe.recover(); }
  if (!engine() && Safe.lastPub && Safe.lastPub.k !== Safe.lastPv?.k && t - (Safe.ask || 0) > 2000) { Safe.ask = t; raw('a', { k: 'sync', from: me.id }); }
  Call.tick(); music(); frame();
}
setInterval(tick, 250);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); wake(); audioOn(); } });
let lock; async function wake() { try { if (S && !document.hidden) lock = await navigator.wakeLock?.request('screen'); } catch {} }

/* ───────── Llamada: audio siempre activo y cámara opcional, directo entre celulares ───────── */
const Call = {
  loud: 0, base: .01, an: null, on: false, sid: '', muted: false, at: null, vt: null, peers: {}, asked: false,
  async start() {
    if (this.on || !window.RTCPeerConnection) return; this.on = true; this.sid = rid(8);
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch {}
    await this.mic(true); ping();
  },
  async mic(first) { try { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); this.at = s.getAudioTracks()[0]; this.at.enabled = !this.muted; this.at.onended = () => { this.at = null; this.route(true); bar(); }; this.route(true); if (!first) toast('Ya te escuchan'); } catch (e) { toast(e?.name === 'NotAllowedError' ? 'Sin permiso de micrófono: por ahora solo escuchas. Toca el micrófono para activarlo.' : 'No encontré un micrófono: solo vas a escuchar.', 5000); } bar(); },
  toggle() { if (!this.on) return this.start(); if (!this.at) return this.mic(); this.muted = !this.muted; this.at.enabled = !this.muted; ping(); bar(); },
  async cam() { if (this.vt) { this.vt.stop(); this.vt = null; } else try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 320 }, height: { ideal: 320 }, frameRate: { ideal: 15, max: 20 } } }); this.vt = s.getVideoTracks()[0]; this.vt.onended = () => { this.vt = null; this.route(true); bar(); }; } catch { toast('No pude encender la cámara. Revisa el permiso del navegador.'); } this.route(true); ping(); bar(); selfCam(); },
  stop() { this.at?.stop(); this.vt?.stop(); this.at = this.vt = null; Object.keys(this.peers).forEach(i => this.drop(i)); this.peers = {}; this.on = false; this.muted = false; },
  drop(id) { const p = this.peers[id]; if (!p) return; try { p.pc.close(); } catch {} p.au.srcObject = null; p.au.remove(); delete this.peers[id]; },
  make(id, sid) {
    const old = this.peers[id], tries = old?.sid === sid ? old.tries : 0; this.drop(id); const pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, ...TURN] }), p = this.peers[id] = { pc, sid, tries, at: Date.now(), st: 'wait', au: document.createElement('audio'), vs: null, sa: null, sv: null, ra: 0, rv: 0 };
    p.au.autoplay = true; p.au.setAttribute('playsinline', ''); $('#air').append(p.au);
    pc.ontrack = e => { const ms = new MediaStream([e.track]); if (e.track.kind === 'audio') { p.au.srcObject = ms; p.au.play().catch(() => {}); } else { p.vs = ms; table(true); } };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'connected') { p.st = 'ok'; p.tries = 0; } else if (['failed', 'closed'].includes(pc.connectionState)) p.st = 'bad'; }; return p;
  },
  ice: pc => new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, 2500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); }),
  async call(id, sid) { const p = this.make(id, sid), pc = p.pc; p.n = rid(8); p.tries++; try { p.sa = pc.addTransceiver('audio', { direction: 'sendrecv' }).sender; p.sv = pc.addTransceiver('video', { direction: 'sendrecv' }).sender; this.route(); await pc.setLocalDescription(await pc.createOffer()); await this.ice(pc); if (this.peers[id] === p) raw('r', { from: me.id, to: id, s: this.sid, ts: sid, t: 'offer', n: p.n, d: pc.localDescription.sdp }); } catch {} },
  async hear(m) { if (!this.on || m.ts !== this.sid || !P(m.from)) return; try {
    if (m.t === 'offer') { const p = this.make(m.from, m.s), pc = p.pc; await pc.setRemoteDescription({ type: 'offer', sdp: m.d }); for (const x of pc.getTransceivers()) { x.direction = 'sendrecv'; if (x.receiver.track.kind === 'audio') p.sa = x.sender; else p.sv = x.sender; } this.route(); await pc.setLocalDescription(await pc.createAnswer()); await this.ice(pc); if (this.peers[m.from] === p) raw('r', { from: me.id, to: m.from, s: this.sid, ts: m.s, t: 'answer', n: m.n, d: pc.localDescription.sdp }); }
    else { const p = this.peers[m.from]; if (p && p.n === m.n && p.pc.signalingState === 'have-local-offer') await p.pc.setRemoteDescription({ type: 'answer', sdp: m.d }); } } catch {} },
  /* Detecta si estás hablando. En mesas grandes solo transmite quien habla, así ningún celular se satura */
  hearMe() {
    if (!this.at || !ac || ac.state !== 'running') { this.an = null; return; }
    if (!this.an || this.an.of !== this.at) { try { const src = ac.createMediaStreamSource(new MediaStream([this.at])), an = ac.createAnalyser(); an.fftSize = 1024; src.connect(an); this.an = { of: this.at, src, an, d: new Float32Array(1024) }; this.loud = Date.now(); } catch { this.an = null; return; } }
    const { an, d } = this.an; an.getFloatTimeDomainData(d); let e = 0; for (const x of d) e += x * x; e = Math.sqrt(e / d.length);
    this.base = e < this.base ? this.base * .8 + e * .2 : Math.min(.03, this.base * 1.002 + 1e-6);
    if (!this.muted && e > Math.max(.005, this.base * 2.6)) { const was = this.speaks(); this.loud = Date.now(); if (!was && S) this.route(); }
  },
  speaks(ms = 1500) { return !this.an || Date.now() - this.loud < ms; },
  /* A cada quien se le manda la voz y la cámara solo si le toca escucharte en este momento */
  route(force) { const t = nowS(), ids = Object.keys(this.peers), n = ids.filter(i => Core.hears(S, me.id, i, t)).length, big = n > 6, va = !big || this.speaks(), vv = !big || this.speaks(5000); for (const id of ids) { const p = this.peers[id], h = Core.hears(S, me.id, id, t), a = h && va && !(big && this.muted) ? this.at : null, v = h && vv ? this.vt : null; if (p.sa && (force || p.ca !== a)) { p.ca = a; p.sa.replaceTrack(a).catch(() => {}); } if (p.sv && (force || p.cv !== v)) { p.cv = v; p.sv.replaceTrack(v).then(() => { if (!v) return; const q = p.sv.getParameters(); if (q.encodings?.[0]) { q.encodings[0].maxBitrate = n > 8 ? 60000 : n > 5 ? 90000 : n > 3 ? 140000 : 240000; p.sv.setParameters(q).catch(() => {}); } }).catch(() => {}); } p.au.muted = !Core.hears(S, id, me.id, t); } },
  kick() { for (const i in this.peers) { const a = this.peers[i].au; if (a.srcObject && a.paused) a.play().catch(() => {}); } },
  tick() { if (!this.on || !S) return; const t = Date.now(); for (const id in this.peers) if (!P(id) || (!online(id) && t - (seenAt[id] || 0) > 14000)) this.drop(id);
    for (const p of S.players) { if (p.bot || p.id === me.id || !online(p.id)) continue; const v = live[p.id]?.s, q = this.peers[p.id]; if (!v) continue; if (me.id < p.id && (!q || q.sid !== v || (q.st !== 'ok' && t - q.at > (q.st === 'bad' ? 2500 : 10000) * Math.min(4, 1 + q.tries * .5)))) { const busy = Object.values(this.peers).filter(x => x !== q && x.st === 'wait' && t - x.at < 10000).length; if (busy < 2) this.call(p.id, v); } if (q) { if (q.st === 'wait' && t - q.at > 30000) q.st = 'bad'; let l = 0; try { for (const r of q.pc.getReceivers()) for (const s of r.getSynchronizationSources?.() || []) l = Math.max(l, s.audioLevel || 0); } catch {} q.talk = l > .02 && !q.au.muted; } } this.route(); }
};

/* ───────── Entrar y salir ───────── */
const chan = 'BroadcastChannel' in window ? new BroadcastChannel('qlt') : null; let probing = null, claimed = false;
if (chan) chan.onmessage = e => { if (e.data.q && e.data.q === me.id) chan.postMessage({ used: me.id }); if (e.data.used && e.data.used === probing) claimed = true; };
async function identity() { if (me.id) return; let id = SS('id'); if (!id) { id = LS('id'); if (id && chan) { probing = id; chan.postMessage({ q: id }); await new Promise(r => setTimeout(r, 180)); probing = null; if (claimed) id = null; } } const old = !!id && id === LS('id'); me.id = id || rid(); const k = await Safe.load(SS('key') || (old ? LS('key') : null)); SS('id', me.id); SS('key', k); if (!claimed) { LS('id', me.id); LS('key', k); } }
const saveMe = () => { me.name = (ui.name ?? me.name).trim().slice(0, 12); if (!me.name) { toast('Escribe tu nombre primero'); $('#name')?.focus(); return false; } LS('name', me.name); LS('av', me.av); return true; };
async function enter(code, create) {
  if (!saveMe()) return; code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!create && code.length !== 5) return toast('El código tiene 5 letras');
  if (!crypto.subtle) return toast('Abre el enlace con https para poder jugar.');
  audioOn(); ui.busy = true; render(); await identity(); Call.start(); Safe.reset(); seenAt = {}; live = {}; off = 0; offHost = null; outbox = [];
  if (create) { code = Array.from(crypto.getRandomValues(new Uint8Array(5)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[b % 24]).join(''); S = Core.room(code, me.id); S.seen = LS('seen') || {}; Core.apply(S, { k: 'join', from: me.id, name: me.name, av: me.av, pub: Safe.pub }, nowS()); }
  else if (SS('solo')?.code === code && SS('solo').hostId === me.id) { S = SS('solo'); S.epoch++; create = true; } else joining = { code, n: 0, at: Date.now(), found: false }; lastJoin = 0; lastHost = Date.now(); wasIn = !!create;
  SS('code', code); history.replaceState(null, '', location.pathname + location.search + '#' + code); await Net.open(code); ui.busy = false; if (create) push(); wake(); changed();
}
function quit(silent) {
  if (solo) return finSolo(); if (S && P(me.id) && !silent) { if (engine()) { const F = S, h = F.players.find(p => !p.bot && p.id !== me.id && online(p.id)); if (h) { F.players.filter(p => !p.bot && ![me.id, h.id].includes(p.id)).forEach(p => Safe.tell(p.id, { k: 'heir', id: h.id })); Core.apply(F, { k: 'leave', from: me.id }, nowS(), online); Safe.tell(h.id, { k: 'hand', S: F }); } } else act('leave'); }
  SS('solo', null); const N = Net.conns; setTimeout(() => { N.forEach(c => c.end(true)); if (Net.conns === N) { Net.conns = []; Net.key = null; } }, silent ? 0 : 900); Call.stop(); S = null; joining = null; outbox = []; wasIn = false; SS('code', null); history.replaceState(null, '', location.pathname + location.search); ui.sheet = null; ui.busy = false; try { speechSynthesis.cancel(); } catch {} theme(); changed(); }

/* ───────── Interfaz ───────── */
const ui = { sheet: null, name: null, code: (location.hash.slice(1) || SS('code') || '').toUpperCase(), q: {}, note: '', why: null, to: null, veto: false, sw: [], em: {}, ghost: null, held: false, seenBox: 0, inboxN: 0, lineK: 0 };
const G = { cur: 0 };
const btn = (a, t, c = '', x = '') => `<button class="btn ${c}" data-a="${a}" ${x}>${t}</button>`;
const lead = (t, d) => `<div><h2>${t}</h2>${d ? `<p class="mu" style="margin-top:6px">${d}</p>` : ''}</div>`;
const LID = (rich, op, cls = '') => `<svg class="box ${op ? 'op' : ''} ${cls}" viewBox="0 0 200 170" role="img" aria-label="${op ? (rich ? 'Caja con el millón' : 'Caja vacía') : 'Caja cerrada'}"><rect x="20" y="76" width="160" height="16" fill="#1c0f08"/><g class="in">${rich ? '<g fill="#8fd39a" stroke="#1d5a33" stroke-width="2.5"><rect x="38" y="46" width="58" height="34" rx="3" transform="rotate(-9 67 63)"/><rect x="104" y="44" width="58" height="34" rx="3" transform="rotate(8 133 61)"/><rect x="70" y="36" width="60" height="42" rx="3"/><circle cx="100" cy="57" r="9" fill="none"/></g><path d="M100 4v18M52 14l9 15M148 14l-9 15" stroke="#e9b44c" stroke-width="5" stroke-linecap="round"/>' : '<path d="M80 60q10-18 22-4t20-6" fill="none" stroke="#c3cdbf" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 8"/>'}</g><rect x="14" y="84" width="172" height="78" rx="7" fill="#7a3b1e"/><path d="M14 104h172M14 142h172" stroke="#e9b44c" stroke-width="5"/><rect x="86" y="92" width="28" height="30" rx="4" fill="#e9b44c"/><circle cx="100" cy="104" r="4.5" fill="#2a1c12"/><path d="M98 105h4l2 11h-8z" fill="#2a1c12"/><g class="lid"><path d="M14 86V62q0-22 22-22h128q22 0 22 22v24z" fill="#8f4826"/><path d="M14 74h172" stroke="#e9b44c" stroke-width="5"/></g></svg>`;
const LOGO = `<svg class="logo" viewBox="10 10 216 198" aria-hidden="true">/*EMBLEMA*/</svg>`;
function theme() { const s = S && S.phase !== 'lobby' ? scn() : SCN[0], r = document.documentElement.style; r.setProperty('--bg', s.bg); r.setProperty('--pn', s.pn); r.setProperty('--ac', s.ac); r.setProperty('--hi', s.hi); $('meta[name=theme-color]').content = s.bg; }

/* Práctica: retos sueltos, a solas desde la portada o con la sala */
let solo = false; const recs = () => LS('rec') || {};
const TIPOS = [['', 'Todos'], ['az', 'Azar'], ['me', 'Memoria'], ['in', 'Ingenio'], ['re', 'Reflejos'], ['gr', 'En grupo']], TIPO = { me: ['falta', 'simon', 'parejas', 'piso', 'mesero', 'mesa'], in: ['trivia', 'refranes', 'cuentas', 'letras', 'codigo', 'orden', 'serie', 'anio', 'botellas', 'billetes', 'balanza'], re: ['intruso', 'reflejos', 'reloj', 'stroop', 'monedas', 'aguja', 'ladrones', 'bolita', 'torre'] };
const libres = () => Object.keys(GAMES).filter(k => k !== 'quien'), delTipo = f => libres().filter(k => !f || (f === 'az' ? GAMES[k].az : f === 'gr' ? GAMES[k].eng : TIPO[f].includes(k)));
function gal() { const r = recs(), f = ui.gf || '', l = delTipo(f); return `<h2>Practicar retos</h2><p class="mu">${S && !solo ? 'Elige uno y lo juega toda la sala. Aquí nadie sale.' : 'Elige uno y juégalo las veces que quieras. En los de grupo te acompañan jugadores de práctica.'}</p><div class="fil" role="group" aria-label="Tipo de reto">${TIPOS.map(([k, t]) => `<button class="chip ${f === k ? 'on' : ''}" data-a="gf" data-v="${k}" aria-pressed="${f === k}">${t}</button>`).join('')}</div>${btn('azar', '‹dice-five› Sorpréndeme')}<div class="gale">${l.map(k => `<button data-a="prac" data-v="${k}"><span class="sll">‹${GI[k]}›</span><b>${GAMES[k].n}</b><small>${r[k] != null ? 'Récord ' + r[k] : 'Sin jugar'}</small></button>`).join('')}</div>`; }
async function aSolas(g) { audioOn(); await identity(); if (S) return; S = Core.room('SOLA', me.id); S.seen = LS('seen') || {}; solo = true; off = 0; offHost = null; holdUntil = 0; lastK = -1; outbox = []; wasIn = true; Core.apply(S, { k: 'join', from: me.id, name: (ui.name ?? me.name) || 'Jugador', av: me.av }, nowS()); Core.apply(S, { k: 'prac', from: me.id, g }, nowS()); wake(); changed(); scrollTo(0, 0); }
function finSolo() { S = null; solo = false; wasIn = false; lastK = 0; ui.sheet = null; try { speechSynthesis.cancel(); } catch {} theme(); changed(); scrollTo(0, 0); }
const detalle = g => { let ex = ''; if (g.id === 'trato' && g.det?.[me.id]) { const d = g.det[me.id]; ex = `<p>Te tocó con <b>${d.o === '*' ? 'el mayordomo' : esc(nm(d.o))}</b>, que eligió <b>${d.his === 'c' ? 'compartir' : 'robar'}</b>. Tú elegiste <b>${d.mine === 'c' ? 'compartir' : 'robar'}</b>.</p>`; } if (g.sub) ex = `<h3>Los lotes</h3>${g.sub.map(x => `<p>${x.e} ${x.v} puntos: ${x.w ? `<b>${esc(nm(x.w))}</b> con ${x.b}` : 'nadie se lo llevó'}</p>`).join('')}`; if (g.bm) ex = `<p>Le explotó a: ${Object.entries(g.bm).map(([i, n]) => `${esc(nm(i))} ${'💥'.repeat(n)}`).join(', ') || 'nadie'}.</p>`; if (g.id === 'unico') ex = `<p>Eligieron: ${g.rank.map(i => `${esc(nm(i))} ${g.ans[i] ?? '—'}`).join(', ')}.</p>`; if (g.id === 'mesa') { const bt = i => Math.round((g.score[i] || 0) * .18); ex = g.teams ? g.teams.map((t, k) => { const l = t.filter(i => g.score[i] != null); return `<div class="eqm ${l.some(i => g.win.includes(i)) ? 'gano' : ''}"><b>Equipo ${k + 1}: ${l.reduce((s, i) => s + bt(i), 0)} botellas en pie</b><p>${l.map(i => `${esc(nm(i))} ${bt(i)}`).join(', ')}</p></div>`; }).join('') + (new Set(g.teams.map(t => t.length)).size > 1 ? '<p class="mu sm">Como los equipos no son del mismo tamaño, gana el mejor promedio por persona.</p>' : '') : g.score[me.id] != null ? `<p class="c">Quedaron en pie ${bt(me.id)} de 18 botellas.</p>` : ''; } if (g.id === 'botin' && g.det?.[me.id]) ex = g.det[me.id].map(([v, n], k) => `<p>Noche ${k + 1}: ${v} puntos ${n > 1 ? `entre ${n} personas` : 'solo para ti'}.</p>`).join(''); if (g.id === 'manos' && g.det?.[me.id]) { const [w, e, l] = g.det[me.id]; ex = `<p>Contra todos: <b>${w}</b> ganadas, <b>${e}</b> empatadas y <b>${l}</b> perdidas.</p>`; } return ex; };
function pracRes() {
  const g = S.g, sc = g.score[me.id], r = ui.rec || {}, b = boss(), many = g.rank.length > 1, ex = detalle(g);
  return `<div class="c resu"><div class="meda">${ic(GI[g.id])}</div><h2>${GAMES[g.id].n}</h2>${sc == null ? '<p class="mu">Entras en el siguiente reto.</p>' : `<p class="punt"><b>${sc}</b> de 100</p><p class="${r.nuevo ? 'ac' : 'mu'}">${r.nuevo ? r.antes == null ? 'Es tu primera marca. ¡A superarla!' : `¡Nuevo récord! Antes tenías ${r.antes}.` : `Tu récord es ${r.antes ?? sc}.`}</p>`}</div>${many ? podio(g) + `<div class="pn">${ex}${tabla(g)}</div>` : ex}${b ? btn('prac', 'Jugar otra vez', '', `data-v="${g.id}"`) + btn('gal', '‹cards-three› Elegir otro reto', 'alt') + btn('pfin', solo ? 'Terminar la práctica' : 'Volver a la sala', 'alt s') : '<p class="mu c">El anfitrión elige el siguiente reto.</p>'}`;
}
const tabla = g => g.rank.map((i, k) => `<div class="row"><b style="width:22px" class="ac">${k + 1}</b><div class="g"><div class="row"><span class="g">${esc(nm(i))}</span><span>${g.score[i]}</span></div><div class="bar"><i style="width:${g.score[i]}%"></i></div></div></div>`).join('');
const FOTOS = /*FOTOS*/{};
const PASOS = [['treasure-chest', 'Abre tu caja en secreto', 'Solo una guarda el millón. Si es la tuya, disimula.'], ['poker-chip', 'Gana el reto del día', 'Los ganadores reciben sobres y uno trae una pista.'], ['door-open', 'Habla en privado', 'Entra a un salón. Solo te oye quien esté contigo.'], ['fork-knife', 'Siéntate a la cena', 'Todos preguntan, acusan y se defienden.'], ['check-square', 'Vota', 'Quien sale abre su caja frente a la mesa. Los tres últimos se juegan el millón.']];
const V = {
  home() {
    const b = ui.busy ? 'disabled' : '';
    return `<section class="port">/*ESCENA*/<div class="cofre">${LOGO}</div></section>
    <div class="tit"><h1>Un Millón<br>de Mentiras</h1><p>Una caja trae el millón. Quien la tiene miente hasta el final.</p></div>
    <section class="acc"><div class="perf"><button class="mia" data-a="avs" aria-label="Cambiar tu figura"><span>${me.av}</span><i>‹pencil-simple›</i></button><div class="g"><label for="name">Tu nombre en la mesa</label><input type="text" id="name" data-i="name" maxlength="12" autocomplete="off" value="${esc(ui.name ?? me.name)}" placeholder="Escríbelo aquí"></div></div>
    ${ui.code ? btn('join', ui.busy ? 'Entrando…' : 'Entrar a la sala ' + esc(ui.code), '', b) + btn('clear', 'Usar otro código', 'alt s') : `${btn('create', ui.busy ? 'Creando…' : 'Crear una sala', '', b)}<div class="o"><span>o entra a una sala</span></div><div class="cod"><input type="text" data-i="ty" aria-label="Código de la sala" placeholder="CÓDIGO" maxlength="5" autocapitalize="characters" autocomplete="off" value="${esc(ui.ty || '')}"><button data-a="join2">Entrar</button></div>`}${btn('gal', '‹dice-five› Practicar los retos', 'alt s')}</section>
    <ul class="dat"><li>‹users-three›<b>4 a 12</b>jugadores</li><li>‹clock›<b>${dur(4, 'normal')} a ${dur(12, 'normal')}</b>minutos</li><li>‹video-camera›<b>En vivo</b>voz y video</li></ul>
    <section class="blk"><h2>Así va la noche</h2><ol class="pasos">${PASOS.map(([i, t, d]) => `<li><span class="sll">‹${i}›</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol></section>
    <section class="blk"><h2>${Object.keys(GAMES).length} retos distintos</h2><p class="mu">De azar, memoria, puntería y sangre fría.</p><div class="fots" tabindex="0" role="group" aria-label="Algunos retos">${Object.entries(FOTOS).map(([k, u]) => `<button data-a="prac" data-v="${k}"><img src="${u}" alt="" loading="lazy"><b>${GAMES[k].n}</b><small>Probar</small></button>`).join('')}</div></section>
    ${btn('rules', '‹book-open› Leer las reglas completas', 'alt s')}<p class="mu sm c">Al entrar, tu navegador pedirá permiso para usar el micrófono.</p>`;
  },
  lobby() {
    const n = S.players.length, b = boss(), url = location.origin + location.pathname + '#' + S.code;
    return `<section class="bole"><div class="g"><p>Código de la sala</p><div class="code">${esc(S.code)}</div><p class="sm">Escaneen el código o manden la invitación.</p></div><div id="qr">${qr(url)}</div></section>${btn('share', '‹share-network› Mandar invitación', b && n >= Core.MINP ? 'alt' : '')}
    <section class="pn"><div class="row"><h3 class="g">En la mesa</h3><span class="mu">${n} de ${Core.MAXP}</span></div><div class="sill" aria-hidden="true">${Array.from({ length: Core.MAXP }, (_, i) => `<i class="${i < n ? 'on' : i < Core.MINP ? 'min' : ''}"></i>`).join('')}</div><div class="lis">${S.players.map(p => `<div class="row"><span class="av2">${p.av}</span><span class="g"><b>${esc(p.name)}</b><small>${p.bot ? 'Jugador de práctica' : p.id === S.owner ? 'Anfitrión' : 'En la sala'}</small></span>${b && p.id !== me.id ? `<button class="qui" data-a="kick" data-v="${p.id}" aria-label="Quitar a ${esc(p.name)}">‹x›</button>` : ''}</div>`).join('')}</div>${b && n < Core.MAXP ? btn('bot', '‹user-plus› Agregar jugador de práctica', 'alt s') : ''}</section>${b ? btn('gal', '‹dice-five› Practicar retos con la sala', 'alt s') : ''}
    ${b ? `<section class="pn"><h3>Ritmo de la partida</h3><div class="seg">${[['rapida', 'Rápida'], ['normal', 'Normal'], ['larga', 'Larga']].map(([k, t]) => `<button class="${S.cfg.pace === k ? 'on' : ''}" data-a="pace" data-v="${k}">${t}</button>`).join('')}</div><p class="mu sm">Con ${Math.max(n, 4)} jugadores dura cerca de ${dur(Math.max(n, 4), S.cfg.pace)} minutos.</p><hr><h3>Preguntas de la Biblia en la trivia</h3><div class="seg"><button class="${S.cfg.bible ? '' : 'on'}" data-a="bib" data-v="">Sin ellas</button><button class="${S.cfg.bible ? 'on' : ''}" data-a="bib" data-v="1">Incluir</button></div></section>` : ''}${btn('rules', '‹book-open› Cómo se juega', 'alt s')}${b ? `<div class="fijo">${btn('start', n < Core.MINP ? `Faltan ${Core.MINP - n} para empezar` : 'Empezar la partida', '', n < Core.MINP ? 'disabled' : '')}</div>` : '<p class="mu c">El anfitrión empezará cuando estén todos.</p>'}`;
  },
  quiz() {
    if (S.rdy[me.id]) return wait('Respuestas guardadas', 'En cuanto terminen los demás se reparten las cajas.');
    const i = S.quiz.findIndex((_, k) => ui.q[k] == null), k = i < 0 ? S.quiz.length : i;
    return `<div class="c"><div class="ev sll gr">${E(scn().em)}</div><h2>${esc(scn().n)}</h2><p class="mu" style="margin-top:8px">${esc(scn().tx)}</p></div><div class="pap"><h3>Cuestionario secreto, ${Math.min(k + 1, 7)} de ${S.quiz.length}</h3>${i >= 0 ? `<p class="mark">${esc(QUIZ[S.quiz[i]][0])}</p>${QUIZ[S.quiz[i]][1].map((o, x) => btn('quiz', esc(o), 'dk s', `data-v="${x}" data-q="${i}"`)).join('')}` : ''}<p class="mu sm">Contesta con la verdad. De aquí salen las pistas sobre el millonario.</p></div>`;
  },
  box() {
    const rich = S.holder === me.id, a = mine();
    if (!a) return lead('Revisan sus cajas', 'Alguien acaba de encontrar algo… o todo sigue igual.') + LID(false, false, 'shake') + ghostBox();
    return lead(S.day ? 'Revisa tu caja otra vez' : 'Tu caja', S.day ? 'El dinero pudo cambiar de lugar.' : 'Solo una trae el millón. Que nadie vea tu pantalla.') + `<button class="pap hold" data-hold="box" style="border:0;font:inherit;padding-top:58px">${LID(rich, ui.held)}<b class="mark c">${ui.held ? (rich ? `¡Tienes ${money(S.pot)}!` : 'Está vacía') : 'Mantén presionado para abrir'}</b>${ui.held ? `<span class="mu c">${rich ? 'Miente, desvía sospechas y llega a la final con la caja en tus manos.' : 'Encuentra al millonario y vota por él en la cena.'}</span>` : ''}</button>` + (S.rdy[me.id] ? wait2() : btn('ready', 'Ya la vi', '', ui.seenBox === S.k ? '' : 'disabled'));
  },
  dawn() {
    const e = EVENTS[S.ev];
    return `<div class="pn c"><p class="mu">Día ${S.day}</p><div class="ev sll gr">${E(e.em)}</div><h2>${e.n}</h2><p>${esc(e.t)}</p>${Core.outs(S) > 1 ? `<p class="ac"><b>Esta noche salen ${Core.outs(S)} personas.</b></p>` : ''}</div>${S.rule ? `<div class="pn row"><span class="sll">‹house-line›</span><p class="g"><b>Regla de la casa para la cena:</b> ${esc(S.rule)}</p></div>` : ''}` + (mine() ? secret() + (S.rdy[me.id] ? wait2() : btn('ready', 'Entendido')) : ghostBox());
  },
  gres() {
    if (S.prac) return pracRes();
    const g = S.g, w = g.win.includes(me.id);
    const ex = detalle(g);
    return lead(g.mode === 'solo' ? 'Ganadores del reto' : g.mode === 'parejas' ? 'Pareja ganadora' : 'Equipo ganador', g.win.map(i => esc(nm(i))).join(', ')) + (w ? `<div class="pap pop"><h3>Tu sobre</h3>${ui.env === S.k ? `<p class="mark">${g.env[me.id] ? esc(g.env[me.id]) : 'Está vacío. Los demás no lo saben.'}</p><p class="mu sm">${g.env[me.id] ? 'Quedó guardada en tu bolsillo. Compártela, cállala o cámbiala.' : 'Puedes decir la verdad o inventar una pista.'}</p>` : btn('env', 'Abrir en privado', 'dk')}</div>` : `<div class="pn"><p>Cada ganador recibió un sobre. ${S.ev === 'dospistas' ? 'Dos traen pista y una de ellas es falsa.' : 'Solo uno trae una pista.'}</p></div>`) + (S.immune ? `<div class="pn row"><span class="sll">‹crown›</span><p class="g"><b>${esc(nm(S.immune))}</b> no puede recibir votos esta noche.</p></div>` : '') + (S.lastv && P(S.lastv)?.alive ? `<div class="pn row"><span class="sll">‹flag-banner›</span><p class="g"><b>${esc(nm(S.lastv))}</b> quedó al último en el tablero y empieza la noche con un voto en contra.</p></div>` : '') +
      podio(g) + `<div class="pn">${ex}${tabla(g)}</div>` + (mine() ? S.rdy[me.id] ? wait2() : btn('ready', 'Listo') : ghostBox());
  },
  talk() {
    const d = S.d, my = d.room[me.id] ?? -1, a = mine(), dark = S.ev === 'apagon', who = r => Object.keys(d.room).filter(i => d.room[i] === r && P(i)?.alive), av = l => l.map(i => P(i).av).join(' ');
    const names = scn().rooms, inR = who(my).filter(i => i !== me.id);
    const cell = (r, t, w) => { const l = who(r), full = r >= 0 && l.length >= d.cap && my !== r; return `<button class="rm ${my === r && a ? 'on' : ''} ${w ? 'wide' : ''}" data-a="room" data-v="${r}" ${!a || full ? 'disabled' : ''}><b>${esc(t)}</b><span class="who">${dark && my !== r ? '‹flashlight›' : av(l)}</span><span class="mu sm">${my === r && a ? 'Estás aquí' : full ? 'Lleno' : r < 0 ? 'Sin límite de personas' : dark ? 'A oscuras' : `${l.length} de ${d.cap}`}</span></button>`; };
    return lead('Pláticas privadas', a ? 'Toca un salón para entrar. Solo te oyen quienes están contigo.' : 'Los demás platican en privado. Tú conversas con el palco.') + `<div class="rooms">${d.open.map(r => cell(r, names[r])).join('')}${cell(-1, 'Pasillo', 1)}</div>` + (a ? `<div class="pn"><p>${inR.length ? `Te escuchan: <b>${inR.map(i => esc(nm(i))).join(', ')}</b>` : 'Ahora mismo nadie te escucha.'}</p><p class="mu sm">Para romper el hielo: ${esc(TALK[(S.day * 3 + Math.floor((nowS() - S.t0) / 40000)) % TALK.length])}</p></div>` + noteBox() : ghostBox()) + board();
  },
  dinner() {
    const s = ((S.paused || nowS()) - S.t0) / 1000, f = Core.floor(S, nowS()), pr = S.din.pr[Math.floor(s / 28) % S.din.pr.length], lines = Object.entries(S.d.pt).filter(([a, b]) => P(a)?.alive && P(b)?.alive), a = mine(), rn = S.players.filter(p => p.alive && S.rdy[p.id]).length;
    return lead('La cena', a ? 'Pregunten, acusen y defiéndanse. Toca a alguien en la mesa para señalarlo.' : 'Escuchas a toda la mesa. Ellos no te oyen.') + (f ? `<div class="pn c"><p class="mu">${S.ev === 'careo' ? 'Careo' : 'Tiene la palabra'}</p><h2>${f.ids.map(i => esc(nm(i))).join(' y ')}</h2><p class="mu sm">Los demás micrófonos están cerrados. Quedan ${Math.max(0, Math.ceil(f.u - s))} s.</p></div>` : `<div class="pap"><h3>El mayordomo pregunta</h3><p class="mark">${esc(pr)}</p></div>`) + ruleBox() + S.say.map(x => `<div class="pn row"><span class="sll">${E(x.em)}</span><p class="g">${esc(x.tx)}</p></div>`).join('') + (lines.length ? `<div class="pn"><h3>Se señalan</h3><p>${lines.map(([x, y]) => `${esc(nm(x))} 👉 ${esc(nm(y))}`).join('<br>')}</p></div>` : '') + `<div class="row" style="justify-content:space-between;gap:2px">${EMO.map(e => `<button class="ico" style="width:38px;height:44px;background:none" data-a="emo" data-v="${e}" aria-label="Reacción ${e}">${e}</button>`).join('')}</div>` + (a ? (S.rdy[me.id] ? wait('Listo para votar', `${rn} de ${Core.alive(S).length} están listos.`) : btn('ready', 'Estoy listo para votar', 'alt')) + `<div class="row">${denBtn()}</div>` + noteBox() : ghostBox()) + board();
  },
  vote() {
    const a = mine(), of = S.offer[me.id], pk = S.items[me.id] || [], tg = Core.targets(S), can = Core.canVote(S, me.id), done = S.votes[me.id];
    if (!a) return lead('Están votando', S.tied ? 'Hubo empate. Votan de nuevo entre los empatados.' : 'Cada quien escribe un nombre en secreto.') + ghostBox() + openVotes();
    return lead(S.tied ? 'Desempate' : '¿Quién tiene el millón?', S.tied ? `Entre ${S.tied.map(i => esc(nm(i))).join(' y ')}.` : Core.outs(S) > 1 ? `Salen las ${Core.outs(S)} personas con más votos.` : 'La persona con más votos sale de la partida.') +
      witBox() + (S.den?.[me.id]?.res === 'mal' ? '<p class="pn">‹siren› Por tu denuncia fallida, tu voto de esta noche no contará. Vota de todos modos para disimular.</p>' : '') +
      (of ? `<div class="pap pop"><h3>Te ganaste una ventaja. Elige una</h3>${of.map(i => btn('take', `${E(ITEMS[i].em)} ${ITEMS[i].n}<br><span style="font-weight:500;font-size:15px">${ITEMS[i].t}</span>`, 'dk s', `data-v="${i}"`)).join('')}</div>` : '') +
      (pk.some(i => ITEMS[i]) ? `<div class="pap"><h3>Tu bolsillo, por si lo necesitas</h3>${items(pk)}</div>` : '') +
      (S.immune && !S.tied ? `<p class="mu">‹crown› ${esc(nm(S.immune))} tiene inmunidad.</p>` : '') +
      (!can ? wait('Hoy no votas en el desempate', 'Tu nombre está en juego.') : done && !ui.revote ? `<div class="pap c"><p class="mark">Tu voto: ${esc(nm(done))}</p>${btn('revote', 'Cambiarlo', 'dk s')}</div>` : tg.filter(i => i !== me.id).map(i => `<button class="pick ${ui.to === i ? 'on' : ''}" data-a="to" data-v="${i}"><span class="e">${P(i).av}</span><span>${esc(nm(i))}</span></button>`).join('') + (ui.to ? `<h3>¿Por qué? (se leerá sin tu nombre)</h3><div class="chips">${REASONS.map((r, k) => `<button class="chip ${ui.why === k ? 'on' : ''}" data-a="why" data-v="${k}">${r}</button>`).join('')}</div>` + btn('vote', 'Votar por ' + esc(nm(ui.to))) : '')) + openVotes();
  },
  reveal() {
    const r = S.rv, s = ((S.paused || nowS()) - S.t0) / 1000, n = Math.max(0, Math.min(r.list.length, Math.floor((s - 3) / 1.9) + 1)), after = s - 4 - r.list.length * 1.9;
    let h = '';
    if (after < 0 || r.tie) { h = lead('Los votos', !r.list.length ? '' : n ? `Van ${n} de ${r.list.length}.` : 'El mayordomo está abriendo la urna.') + r.list.slice(0, n).map((v, i) => `<div class="vt ${v.del ? 'del' : ''}" ${i < n - 1 ? 'style="animation:none"' : ''}><b>${esc(nm(v.to))}</b><span>${v.del ? 'Borrado por un escudo' : v.x2 ? 'Voto doble' : esc(v.why || '')}${S.ev === 'abierta' ? `<br>de ${esc(nm(v.by))}` : ''}</span></div>`).join('') + (r.tie && after > 0 ? `<div class="pn c pop"><h2>Empate</h2><p>${r.tie.map(i => esc(nm(i))).join(' y ')} tienen los mismos votos. Se vota otra vez.</p></div>` : ''); if (!r.list.length && !r.tie) h += '<p class="mu">Nadie votó. La suerte decidirá.</p>'; }
    else { const k = Math.min(r.out.length - 1, Math.floor(after / 9)), id = r.out[k], z = after - k * 9, rich = r.rich === id, op = z > 5.2; if (!id) return lead('Sin eliminados esta noche');
      h = `<div class="c"><p class="mu">${r.luck || r.lk?.includes(id) ? 'La suerte rompió el empate.' : `Con ${r.cnt[id] || 0} ${r.cnt[id] === 1 ? 'voto' : 'votos'}`}</p><h2>Sale ${esc(nm(id))}</h2></div><div class="pn c" style="padding-top:62px"><div class="${op && rich ? 'rayos' : ''}">${LID(rich, op, op ? 'now' : 'shake')}</div><p class="mark">${op ? rich ? `¡Tenía ${money(S.pot)}!` : 'La caja está vacía.' : 'Abre tu caja…'}</p>${op ? `<p class="mu">${rich ? 'El dinero vuelve a esconderse en otra caja.' : `Era inocente. El millonario sigue aquí y el premio sube a ${money(S.pot + (S.ev === 'bolsa' ? 750000 : 250000))}.`}</p>` : ''}</div>`; }
    return h;
  },
  swap() {
    const f = S.fin, my = f.turn === me.id, a = Core.alive(S), rich = S.holder === me.id && f.step === 0;
    return lead('Las tres cajas', `Turno de <b class="ac">${esc(nm(f.turn))}</b>, ${['primer lugar', 'segundo lugar', 'tercer lugar'][f.rank.indexOf(f.turn)] || ''} del último reto. Puede intercambiar dos cajas o dejarlas como están.`) + f.log.map(l => `<p class="pn">${esc(nm(l.by))} ${l.a ? `cambió la caja de ${esc(nm(l.a))} por la de ${esc(nm(l.b))}` : 'dejó las cajas en su lugar'}.</p>`).join('') + `<div class="row">${a.map(i => `<button class="pick ${ui.sw.includes(i) ? 'on' : ''}" style="flex-direction:column;text-align:center" ${my ? '' : 'disabled'} data-a="sw" data-v="${i}"><span class="e">${P(i).av}</span><span class="cfs">${cofre(0, i)}</span><span class="sm">${esc(nm(i))}</span></button>`).join('')}</div>` + (my ? btn('swap', ui.sw.length === 2 ? `Cambiar ${esc(nm(ui.sw[0]))} por ${esc(nm(ui.sw[1]))}` : 'Elige dos cajas', '', ui.sw.length === 2 ? '' : 'disabled') + btn('noswap', 'Dejarlas como están', 'alt') : '<p class="mu c">Hablen. Convénzanlo de mover, o de no mover nada.</p>') + (a.includes(me.id) ? `<div class="pap"><p>${S.fin.from === me.id ? 'Al empezar la final, el millón estaba en tu caja.' : 'Al empezar la final, tu caja estaba vacía.'}</p>${f.log.length ? '<p class="mu sm">Lleva la cuenta: las cajas ya pudieron moverse.</p>' : ''}</div>` : '');
  },
  open() {
    const s = ((S.paused || nowS()) - S.t0) / 1000, o = S.fin.open || [S.winner];
    return lead('Se abren las cajas') + `<div style="display:grid;gap:12px">${o.map((id, k) => { const op = s > 2.5 + k * 3.2, nw = op && !(s > 2.5 + (k + 1) * 3.2); return `<div class="pn row" style="padding:26px 16px 14px"><div class="mini">${LID(id === S.winner, op, op ? nw ? 'now' : '' : s > .9 + k * 3.2 ? 'shake' : '')}</div><div class="g"><h2>${esc(nm(id))}</h2><p class="${op && id === S.winner ? 'ac' : 'mu'}">${op ? id === S.winner ? money(S.pot) : 'Vacía' : '…'}</p></div></div>`; }).join('')}</div>`;
  },
  end() {
    const rk = [...S.players].filter(p => !p.late).sort((a, b) => (S.pts[b.id] || 0) - (S.pts[a.id] || 0)), aw = awards();
    return `<div class="c gana1"><div class="rayos"><div class="meda gan">${P(S.winner)?.av || ic('trophy')}</div></div><h1>${esc(nm(S.winner))}</h1><p class="mu">se lleva</p><p class="premio">${money(S.pot)}</p></div>${boss() ? btn('start', 'Jugar otra partida') + btn('lobby', 'Volver a la sala', 'alt s') : '<p class="mu c">El anfitrión puede empezar otra partida.</p>'}
    <div class="pn"><h3>Por dónde pasó el dinero</h3><p>${S.chain.map(c => esc(nm(c.id))).join(' → ')}${S.fin?.log.filter(l => l.a).length ? ' → intercambio final' : ''}</p></div>
    ${aw.length ? `<div class="pn">${aw.map(([e, t, n]) => `<div class="li"><span class="sll">${e}</span><p class="g"><b>${t}</b><br>${esc(n)}</p></div>`).join('')}</div>` : ''}
    <div class="pn"><h3>Puntos de astucia</h3><div class="rk">${rk.map((p, i) => `<b class="ac">${i + 1}</b><span style="font-size:23px">${p.av}</span><span>${esc(p.name)}</span><b>${S.pts[p.id] || 0}</b>`).join('')}</div></div>
    <h2>El expediente</h2>${S.hist.map(h => `<details><summary>Día ${h.d}: ${EVENTS[h.ev]?.n || ''}</summary><p>Millonario: <b>${esc(nm(h.holder))}</b>.${h.out?.length ? ` Salió ${h.out.map(i => esc(nm(i))).join(' y ')}.` : ''}</p>${(h.clues || []).map(c => `<p>‹key› ${c.to === 'todos' ? 'Para todos' : esc(nm(c.to))}: ${esc(c.tx)} ${c.ok ? '' : '<b>(falsa)</b>'}</p>`).join('')}${Object.entries(h.mis || {}).map(([i, m]) => `<p>${m.done ? '‹check-circle›' : '‹x-circle›'} ${esc(nm(i))}: ${esc(m.tx)}${m.bust ? ' <span class="mu">(descubierta)</span>' : m.wit ? ` <span class="mu">(testigo: ${esc(nm(m.wit))}${m.done ? '' : ', no la confirmó'})</span>` : ''}</p>`).join('')}${h.votes?.length ? `<p class="mu">Votos: ${h.votes.filter(v => !v.x2).map(v => `${esc(nm(v.by))} → ${esc(nm(v.to))}`).join(', ')}.</p>` : ''}</details>`).join('')}`;
  }
};
const podio = g => { const l = g.rank.slice(0, 3), o = [l[1], l[0], l[2]], h = [92, 122, 66], c = ['#d9dee6', '#ffd766', '#d99a5b']; return `<div class="podio">${o.map((i, k) => i ? `<div><span>${P(i)?.av || ''}</span><b>${esc(nm(i))}</b><i style="height:${h[k]}px;--c:${c[k]};animation-delay:${[.15, .4, 0][k]}s">${[2, 1, 3][k]}</i></div>` : '').join('')}</div>`; };
const wait = (t, d) => `<div class="pn c"><h3>${t}</h3><p class="mu">${d}</p></div>`;
const wait2 = () => { const a = Core.alive(S).filter(i => !S.rdy[i] && !P(i).bot && online(i)); return wait('Listo', a.length ? 'Faltan: ' + a.map(i => esc(nm(i))).join(', ') : 'Un momento…'); };
const dur = (n, p) => { let d = 0; for (let k = n; k > 3; k -= k > 8 ? 2 : 1) d++; const m = { rapida: .8, normal: 1, larga: 1.25 }[p]; return Math.round((5 + d * 8.6) * m); };
const chk = () => engine() ? Core.check(S, me.id) : S.chk;
function secret() { const m = S.mis[me.id]; if (!m) return ''; return `<div class="pap"><h3>${m.big ? 'Misión del millonario' : m.prize ? 'Encargo con premio' : 'Encargo secreto'}</h3><p class="mark">${esc(m.tx)}</p><p class="mu sm">${m.auto ? 'El juego revisa solo si la cumpliste.' : 'Cuando la cumplas, marca «Lo logré» en tu bolsillo y elige un testigo.'} Tienes hasta que termine la cena. ${m.big ? 'Si la cumples eliges una ventaja. Si fallas, la siguiente pista será más precisa.' : m.prize ? 'Si la cumples eliges una ventaja.' : 'Vale puntos de astucia.'}</p></div>`; }
function claimBox(m) {
  if (m.bust) return '<p class="pn"><b>‹siren› Descubrieron tu misión. Hoy ya no cuenta.</b></p>';
  if (m.claim) return `<div class="pn"><p>‹check-circle› Marcada como cumplida. Testigo: <b>${esc(nm(m.claim))}</b>.</p><p class="mu sm">Al empezar la votación le preguntaré en privado si es verdad, sin decirle que fuiste tú.</p>${btn('unclaim', 'Quitar la marca', 'alt s')}</div>`;
  return ui.cl ? `<div class="pn"><p><b>¿Quién puede confirmarlo?</b></p><div class="chips">${Core.alive(S).filter(i => i !== me.id).map(i => `<button class="chip" data-a="claim" data-v="${i}">${P(i).av} ${esc(nm(i))}</button>`).join('')}</div></div>` : btn('cl', 'Lo logré', 'alt s');
}
const witBox = () => (S.wq?.[me.id] || []).slice(0, 1).map(q => `<div class="pap pop"><h3>Eres testigo</h3><p>Alguien dice que hoy cumplió esta misión y que tú lo sabes:</p><p class="mark">${esc(q.tx)}</p><div class="row">${btn('wit', 'Es verdad', 'dk s', `data-n="${q.n}" data-v="1"`)}${btn('wit', 'No pasó', 'dk s', `data-n="${q.n}" data-v=""`)}</div><p class="mu sm">Nadie sabrá lo que contestes. Si no respondes a tiempo, se da por buena.</p></div>`).join('');
const denBtn = () => { const d = S.den?.[me.id]; return !d ? btn('den', '‹siren› Denunciar una misión', 'alt s') : d.res == null ? btn('den', '‹siren› Terminar tu denuncia', 'alt s') : `<p class="pn">‹siren› ${{ bien: 'Acertaste. En la votación eliges tu ventaja.', mal: 'Fallaste. Tu voto de esta noche no contará.', tarde: 'Alguien se te adelantó con esa denuncia.' }[d.res]}</p>`; };
function items(pk) { return pk.map((i, k) => `<div class="li"><span class="sll">${E(ITEMS[i].em)}</span><div class="g"><b>${ITEMS[i].n}</b><p class="mu sm">${ITEMS[i].t}</p>${i === 'veto' && ui.veto ? `<div class="chips" style="margin-top:6px">${Core.alive(S).filter(x => x !== me.id).map(x => `<button class="btn dk s" style="width:auto" data-a="use" data-v="veto" data-t="${x}">${esc(nm(x))}</button>`).join('')}</div>` : ''}</div>${['escudo', 'doble', 'veto', 'espia'].includes(i) && S.phase !== 'vote' ? '<span class="mu sm">En la<br>votación</span>' : i === 'veto' ? `<button class="btn dk s" style="width:auto" data-a="veto">Usar</button>` : `<button class="btn dk s" style="width:auto" data-a="use" data-v="${i}">Usar</button>`}</div>`).join(''); }
const ruleBox = () => { if (!S.rule) return ''; const c = S.cat, f = Object.entries(S.falls || {}); return `<div class="pn"><p>‹house-line› <b>Regla de la casa:</b> ${esc(S.rule)}</p>${f.length ? `<p class="mu sm">Faltas: ${f.map(([i, n]) => `${esc(nm(i))} ${n}`).join(', ')}</p>` : ''}${c ? `<p><b>${esc(nm(c.by))}</b> dice que cachó a <b>${esc(nm(c.to))}</b>.</p>${mine() && ![c.by, c.to].includes(me.id) ? `<div class="row">${btn('catok', 'Sí, lo oí', 's', `data-n="${c.n}" data-v="1"`)}${btn('catok', 'No fue así', 'alt s', `data-n="${c.n}" data-v=""`)}</div>` : '<p class="mu sm">Falta que alguien más lo confirme.</p>'}` : mine() ? btn('cat', '¡Te caché!', 'alt s') : ''}</div>`; };
const noteLeft = () => (S.ev === 'cartero' ? 3 : 1) - (S.d.nc[me.id] || 0);
const noteBox = () => noteLeft() > 0 ? btn('note', '‹envelope-simple› Escribir nota anónima', 'alt s') : '';
const board = () => S.d.notes.length ? `<h3>Notas en el tablero</h3>${S.d.notes.slice().reverse().map(n => `<div class="pap" style="padding:12px 14px"><p>${esc(n.tx)}</p>${n.by && S.ev === 'firma' && ['dinner', 'vote', 'reveal'].includes(S.phase) ? `<p class="mu sm">Letra de ${esc(nm(n.by))}</p>` : ''}</div>`).join('')}` : '';
const openVotes = () => S.ev === 'abierta' && Object.keys(S.votes).length ? `<div class="pn"><h3>Votos a la vista</h3><p>${Object.entries(S.votes).map(([a, b]) => `${esc(nm(a))} → ${esc(nm(b))}`).join('<br>')}</p></div>` : '';
function ghostBox() {
  if (P(me.id)?.alive || !P(me.id) || S.prac) return ''; const a = Core.alive(S), p = P(me.id); let h = `<h3>Estás en el palco</h3>`;
  if (p.late) h += '<p class="mu">Llegaste con la partida empezada. Juegas desde el palco y entras en la siguiente.</p>';
  if (!S.fin && !['fgame', 'reveal'].includes(S.phase)) h += `<p>¿Quién crees que tiene el dinero? Si aciertas ganas puntos.</p><div class="chips">${a.map(i => `<button class="chip ${S.bet[me.id] === i ? 'on' : ''}" data-a="bet" data-v="${i}">${esc(nm(i))}</button>`).join('')}</div>`;
  if (S.phase === 'talk') { const v = S.gv[me.id]; h += `<p>Voten por una travesura para la cena:</p>${S.gc.map(c => `<button class="pick ${(ui.ghost || v?.c) === c ? 'on' : ''}" data-a="gh" data-v="${c}" style="background:${(ui.ghost || v?.c) === c ? '' : 'var(--bg)'}"><span class="sll">${E(GHOST[c].em)}</span><span>${GHOST[c].n}<br><span class="sm" style="font-weight:500">${GHOST[c].t}</span></span></button>`).join('')}${ui.ghost && GHOST[ui.ghost].x ? `<p>¿Para quién?</p><div class="chips">${a.map(i => `<button class="chip ${v?.c === ui.ghost && v?.t === i ? 'on' : ''}" data-a="ght" data-v="${i}">${esc(nm(i))}</button>`).join('')}</div>` : ''}`; }
  if (!p.late && !S.wish[me.id] && !S.fin && S.phase !== 'reveal' && a.length > 3) h += `<p>Último deseo: déjale un escudo a alguien.</p><div class="chips">${a.map(i => `<button class="chip" data-a="wish" data-v="${i}">${esc(nm(i))}</button>`).join('')}</div>`;
  return `<div class="pn">${h}</div>`;
}
function awards() {
  const o = [], c = {}, m = {}, r = {}; for (const h of S.hist) { for (const v of h.votes || []) if (P(v.by)) { if (v.to === h.holder) c[v.by] = (c[v.by] || 0) + 1; r[v.to] = (r[v.to] || 0) + 1; } for (const i in h.mis || {}) if (h.mis[i].done) m[i] = (m[i] || 0) + 1; }
  const top = x => { const k = Object.keys(x).sort((a, b) => x[b] - x[a]); return k.length ? [k.filter(i => x[i] === x[k[0]]).map(nm).join(', '), x[k[0]]] : null; };
  const a = top(c), b = top(m), d = top(r); if (a) o.push(['‹magnifying-glass›', 'Mejor olfato', `${a[0]}: ${a[1]} ${a[1] > 1 ? 'votos' : 'voto'} por el millonario`]); if (b) o.push(['‹detective›', 'Agente secreto', `${b[0]}: ${b[1]} ${b[1] > 1 ? 'misiones cumplidas' : 'misión cumplida'}`]); if (d) o.push(['‹target›', 'Más sospechoso', `${d[0]}: ${d[1]} ${d[1] > 1 ? 'votos recibidos' : 'voto recibido'}`]); return o;
}
const RULES = [['‹target› El objetivo', 'Una caja trae un millón. Quien la tiene es el millonario y debe ocultarlo hasta la final. Los demás ganan si lo descubren, porque el dinero pasa a otra caja y puede tocarles.'], ['‹treasure-chest› Las cajas', 'Mantén presionada tu caja para mirar adentro. Cuando alguien sale, abre su caja frente a todos. Si tenía el dinero, se esconde de nuevo y todos revisan la suya.'], ['‹envelope-simple› La misión secreta', 'Cada mañana recibes una misión en privado. El juego revisa algunas. Las otras se marcan en el bolsillo con un testigo, que confirma en privado al empezar la votación. El testigo también puede mentir.'], ['‹siren› La denuncia', 'Durante la cena puedes denunciar a alguien una vez al día. Verás cinco misiones y eliges la que crees verdadera. Si aciertas, la anulas y ganas una ventaja. Si fallas, tu voto de esa noche no cuenta.'], ['‹flag-checkered› El reto', 'Uno de 54 juegos rápidos, por equipos, en parejas o individual. Unos son de habilidad y otros de puro azar. Los ganadores reciben sobres y uno trae una pista sobre el millonario. Nadie más sabe quién la recibió.'], ['‹door-open› Las pláticas', 'Entra a un salón para hablar en privado. Tu voz y tu cámara llegan solo a quienes están contigo. En el pasillo se oyen entre todos los que se quedaron ahí.'], ['‹fork-knife› La cena', 'Todos juntos. El mayordomo lanza preguntas, tocas a alguien para señalarlo y cada quien puede dejar una nota anónima al día.'], ['‹house-line› La regla de la casa', 'Algunos días hay una regla para toda la mesa durante la cena, como no decir «sí». Si cachas a alguien, usa el botón «¡Te caché!»; otra persona tiene que confirmarlo. Quien más la rompa empieza la votación con un voto en contra.'], ['‹check-square› La votación', 'Sale quien reciba más votos. Con más de ocho en la mesa salen dos por noche. Si hay empate se vota otra vez entre los empatados. Las ventajas que ganaste se usan aquí: escudo, voto doble, sobre lacrado y mirilla.'], ['‹ghost› El palco', 'Al salir sigues jugando: apuestas quién lo tiene, eliges travesuras para la cena y dejas un último deseo.'], ['‹trophy› La final', 'Con tres personas se juega el último reto. Después cada quien puede intercambiar dos cajas o dejarlas igual: empieza el tercer lugar, sigue el segundo y cierra el primero. Se abren las tres y quien tenga el dinero gana.'], ['‹lightbulb› Consejos', 'Usen audífonos si están en el mismo cuarto. Cuiden su cara al abrir la caja. Una pista que nadie más vio puede ser verdad, mentira o invento.']];
const SHEET = {
  gal,
  avs: () => `<h2>Elige tu figura</h2><div class="avs" role="group" aria-label="Figuras">${AVS.map(x => `<button class="chip ${x === me.av ? 'on' : ''}" data-a="av" data-v="${x}" aria-label="Figura ${x}">${x}</button>`).join('')}</div>`,
  rules: () => `<h2>Cómo se juega</h2>${RULES.map(([t, d]) => `<div class="pn"><h3>${t}</h3><p>${d}</p></div>`).join('')}`,
  menu: () => `<h2>Opciones</h2>${boss() && !['lobby', 'end'].includes(S.phase) && !(S.prac && S.phase === 'gres') ? `<div class="pn"><h3>${solo ? 'Este reto' : 'Control del anfitrión'}</h3>${btn('pause', S.paused ? 'Reanudar' : 'Pausar la partida', 's')}${S.prac ? '' : btn('more', 'Dar 30 segundos más', 'alt s')}${btn('next', S.prac ? 'Terminar este reto' : 'Terminar esta fase', 'alt s')}</div>` : ''}<div class="pn"><h3>Sonido</h3>${[['mus', 'Música'], ['sfx', 'Efectos'], ['voz', 'Voz del mayordomo'], ['mov', 'Animaciones']].map(([k, t]) => `<div class="row"><span class="g">${t}</span><button class="chip ${opt[k] ? 'on' : ''}" data-a="opt" data-v="${k}" aria-pressed="${opt[k]}">${opt[k] ? 'Encendida' : 'Apagada'}</button></div>`).join('').replace('Efectos</span>', 'Efectos</span>')}</div>${solo ? '' : `<div class="pn"><h3>Conexión de voz</h3>${S.players.filter(p => !p.bot && p.id !== me.id).map(p => `<div class="row"><span class="g">${esc(p.name)}</span><span class="mu sm">${!online(p.id) ? 'Sin conexión' : Call.peers[p.id]?.st === 'ok' ? 'Conectado' : Call.peers[p.id]?.st === 'bad' ? 'Su red no permite la llamada' : 'Conectando…'}</span>${boss() && !['lobby'].includes(S.phase) ? `<button class="chip" data-a="kick" data-v="${p.id}">Retirar</button>` : ''}</div>`).join('') || '<p class="mu">Todavía no hay nadie más en la llamada.</p>'}</div>`}${S.prac && !solo && boss() ? btn('pfin', 'Terminar la práctica y volver a la sala', 'alt s') : ''}${btn('rules', 'Cómo se juega', 'alt s')}${btn('quit', ui.sure ? 'Toca otra vez para salir' : solo ? 'Terminar la práctica' : 'Salir de la partida', 'alt s')}`,
  bol: () => { const pk = S.items[me.id] || [], m = S.mis[me.id], inb = (S.inbox[me.id] || []).slice().reverse(), rich = S.holder === me.id, a = mine(); return `<h2>Tu bolsillo</h2>${a && !S.fin ? `<button class="pap hold" data-hold="peek" style="border:0;font:inherit"><b class="c mark">${ui.held ? (rich ? `‹treasure-chest› Tienes ${money(S.pot)}` : '‹treasure-chest› Tu caja está vacía') : '‹treasure-chest› Mantén presionado para ver tu caja'}</b></button>` : ''}${a && m && S.day && !S.fin ? secret() + (m.auto ? `<p class="${chk() ? 'ac' : 'mu'}">${chk() ? '‹check-circle› Va cumplida' : 'Todavía no se cumple.'}</p>` : ['dawn', 'game', 'gres', 'talk', 'dinner'].includes(S.phase) ? claimBox(m) : '') : ''}${a && pk.length ? `<div class="pap"><h3>Ventajas</h3>${items(pk)}</div>` : ''}<h3>Tu libreta</h3>${inb.length ? inb.map(x => `<div class="pn li"><span class="sll">${E(x.em)}</span><p class="g">${esc(x.tx)} <span class="mu sm">Día ${x.d}</span></p></div>`).join('') : '<p class="mu">Aquí se guardan las pistas y los mensajes que solo tú recibes.</p>'}`; },
  den: () => { const d = S.den?.[me.id]; if (S.phase !== 'dinner') return '<h2>Denuncia</h2><p>Solo se puede denunciar durante la cena.</p>';
    return d ? d.res != null ? `<h2>Denuncia</h2>${denBtn()}` : `<h2>¿Cuál es la misión de ${esc(nm(d.t))}?</h2><p class="mu">Una es verdadera y las otras son inventadas.</p>${d.o.map((o, i) => `<button class="pap" data-a="denp" data-v="${i}" style="border:0;font:inherit;text-align:left;font-weight:600">${esc(o)}</button>`).join('')}<p class="mu sm">Si aciertas, esa misión se anula y tú eliges una ventaja. Si fallas, tu voto de esta noche no cuenta.</p>` : `<h2>Denunciar una misión</h2><p class="mu">¿Notaste a alguien raro? Verás cinco misiones posibles y tendrás que elegir la verdadera. Tienes una denuncia al día y nadie sabrá que fuiste tú.</p>${Core.alive(S).filter(i => i !== me.id).map(i => `<button class="pick" data-a="dent" data-v="${i}"><span class="e">${P(i).av}</span><span>${esc(nm(i))}</span></button>`).join('')}`; },
  cat: () => S.phase !== 'dinner' ? '<h2>Ya terminó la cena</h2>' : `<h2>¿Quién rompió la regla?</h2><p class="mu">${esc(S.rule)} Otra persona tendrá que confirmarlo. Puedes acusar tres veces por cena.</p>${Core.alive(S).filter(i => i !== me.id).map(i => `<button class="pick" data-a="catw" data-v="${i}"><span class="e">${P(i).av}</span><span>${esc(nm(i))}</span></button>`).join('')}`,
  note: () => `<h2>Nota anónima</h2><p class="mu">Todos la leerán y nadie sabrá que fue tuya. Te ${noteLeft() === 1 ? 'queda 1' : 'quedan ' + noteLeft()} hoy.</p><input type="text" data-i="note" maxlength="110" aria-label="Texto de la nota" placeholder="Escribe algo…" value="${esc(ui.note)}"><div class="chips">${ui.sug.map(n => `<button class="chip" style="text-align:left;background:var(--pn)" data-a="sug" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div>${btn('sendnote', 'Dejarla en el tablero')}`
};
function qr(u) { try { const q = qrcode(0, 'M'); q.addData(u); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } catch { return ''; } }

let htmlA = '', htmlS = '', gameK = -1;
let quK = -1; const setH = (el, h) => { if (el === app) { el.classList.toggle('quiet', quK === S?.k); quK = S?.k; } const f = document.activeElement, i = f?.dataset?.i, a = f?.selectionStart; const st = el.scrollTop, av = el.querySelector('.avs')?.scrollTop; el.innerHTML = icons(h); el.scrollTop = st; if (av) { const n = el.querySelector('.avs'); if (n) n.scrollTop = av; } if (i) { const n = el.querySelector(`[data-i="${i}"]`); if (n) { n.focus({ preventScroll: true }); try { n.setSelectionRange(a, a); } catch {} } } };
const strip = h => h.replace(/ value="[^"]*"/g, '');
function render() {
  const inn = !!S && !!P(me.id), ph = !inn ? 'home' : S.phase, gm = ['game', 'fgame'].includes(ph);
  if (gm) gameView(); else {  if (gameK >= 0) { stopGame(); htmlA = ''; } let h; if (joining && !inn && ph === 'home') h = `<div class="c" style="padding-top:60px">${LOGO}<h2>Entrando a la sala ${esc(joining.code)}…</h2></div>${btn('cancel', 'Cancelar', 'alt s')}`; else h = V[ph](); if (strip(h) !== strip(htmlA)) { setH(app, h); } htmlA = h; }
  const sh = $('#sheet'), s = ui.sheet && (inn || ['rules', 'avs', 'gal'].includes(ui.sheet)) ? `<div class="row"><div class="g"></div><button class="ico" data-a="close" aria-label="Cerrar">‹x›</button></div>` + SHEET[ui.sheet]() : ''; if (strip(s) !== strip(htmlS)) { if (sh.hidden !== !s) sh.hidden = !s; setH(sh.firstElementChild, s); if (!htmlS || shK !== ui.sheet) sh.firstElementChild.scrollTop = 0; shK = ui.sheet; } htmlS = s;
  $('#hud').hidden = !inn; if (inn) { const lb = S.phase === 'lobby', t = `<span class="sll">${lb ? '‹treasure-chest›' : S.prac ? '‹dice-five›' : E(scn().em)}</span><div class="g"><b>${lb ? 'Un Millón de Mentiras' : S.prac ? 'Práctica' : esc(scn().n)}</b>${lb ? 'Sala de espera' : S.prac ? GAMES[S.g.id].n : S.phase === 'end' ? 'Fin de la partida' : S.day ? `Día ${S.day} <em>${money(S.pot)}</em>` : 'Primera noche'}</div>`; if (hudH !== t) { $('#ttl').innerHTML = icons(t); hudH = t; } } else hudH = '';
  const R = $('#rumbo'), fin = ['fgame', 'swap', 'open'].includes(ph), sig = fin ? FINAL : DIA, at = sig.findIndex(x => x[1].includes(ph)), rh = inn && !S.prac && at >= 0 && gState !== 'play' ? sig.map(([n], i) => `<li class="${i < at ? 'ya' : i === at ? 'on' : ''}">${n}</li>`).join('') : ''; if (rumH !== rh) { R.innerHTML = rh; R.hidden = !rh; rumH = rh; }
  table(); bar();
}
let shK = null, hudH = '', rumH = ''; const DIA = [['Mañana', ['dawn', 'box']], ['Reto', ['game', 'gres']], ['Pláticas', ['talk']], ['Cena', ['dinner']], ['Votación', ['vote', 'reveal']]], FINAL = [['Último reto', ['fgame']], ['Las tres cajas', ['swap']], ['El millón', ['open']]];
let mesaK = '';
function table(force) {
  const el = $('#mesa'); if (!S || !P(me.id)) { if (mesaK) el.replaceChildren(); mesaK = ''; return; }
  const ph = S.phase, t = nowS(), small = ['quiz', 'box', 'dawn', 'game', 'fgame', 'swap', 'vote', 'end', 'gres'].includes(ph) && !Object.values(live).some(x => x.c) && !Call.vt || ['game', 'fgame', 'quiz'].includes(ph), a = mine(), dark = ph === 'talk' && S.ev === 'apagon';
  let ps = (ph === 'lobby' || solo) && S.players.length < 2 ? [] : [...S.players]; if (ph === 'talk') ps.sort((x, y) => Core.hears(S, y.id, me.id, t) - Core.hears(S, x.id, me.id, t));
  const cls = small ? (ps.length > 8 ? 'many' : '') : 'grid' + (ps.length <= 6 ? ' few' : ''); if (el.className !== cls) el.className = cls;
  const key = ps.map(p => p.id).join(); if (key !== mesaK) { for (const p of ps) { let n = document.getElementById('t-' + p.id); if (!n) { n = document.createElement('button'); n.id = 't-' + p.id; n.dataset.a = 'tile'; n.dataset.v = p.id; n.innerHTML = '<span class="av"></span><video muted playsinline autoplay></video><span class="nm"></span><span class="bd"></span><span class="st"></span>'; } el.append(n); } [...el.children].forEach(n => { if (!ps.some(p => 't-' + p.id === n.id)) n.remove(); }); mesaK = key; }
  const cnt = {}; if (ph === 'dinner') Object.values(S.d.pt).forEach(i => cnt[i] = (cnt[i] || 0) + 1);
  for (const p of ps) { const n = document.getElementById('t-' + p.id), q = Call.peers[p.id], my = p.id === me.id, h = my || Core.hears(S, p.id, me.id, t), l = live[p.id], vid = n.children[1], cam = my ? !!Call.vt : h && l?.c && q?.vs && q.st === 'ok';
    if (cam) { const src = my ? selfStream() : q.vs; if (vid.srcObject !== src) { vid.srcObject = src; vid.play().catch(() => {}); } }
    const c = 't' + (my ? ' me' : '') + (cam ? ' cam' : '') + (q?.talk && h ? ' talk' : '') + (!p.alive ? ' out' : '') + (!h && p.alive ? ' far' : '') + (ph === 'dinner' && S.d.pt[me.id] === p.id ? ' sel' : ''); if (n.className !== c) n.className = c;
    const T = [p.av, null, p.name + (my ? ' (tú)' : ''), cnt[p.id] ? '👉' + cnt[p.id] : ['game', 'fgame'].includes(ph) && p.alive && !GAMES[S.g.id].eng && t - S.t0 > INTRO ? String(S.g.score[p.id] != null ? '✓' : my ? Math.round(G.cur) : l?.g ?? '') : '', (!p.bot && !online(p.id) ? '‹wifi-slash›' : !p.bot && !my && l?.m ? '‹microphone-slash›' : S.immune === p.id && p.alive ? '‹crown›' : '')]; [0, 2, 3].forEach(i => { if (n.children[i].textContent !== T[i]) n.children[i].textContent = T[i]; }); if (n._st !== T[4]) { n._st = T[4]; n.children[4].innerHTML = icons(T[4]); } const lab = p.name + (p.alive ? '' : ', eliminado'); if (n.getAttribute('aria-label') !== lab) n.setAttribute('aria-label', lab); }
}
let selfS = null; const selfStream = () => { if (!selfS || selfS.getTracks()[0] !== Call.vt) selfS = new MediaStream([Call.vt]); return selfS; }; const selfCam = () => table(true);
let barH = ''; function bar() { const b = $('#bar'); if (!S || !P(me.id)) { b.hidden = true; barH = ''; return; } b.hidden = false; const inb = (S.inbox?.[me.id] || []).length, n = Math.max(0, inb - ui.inboxN), pl = !S.prac && !['lobby', 'quiz', 'end'].includes(S.phase); const h = `${solo ? '' : `<button class="ico ${Call.at && !Call.muted ? 'on' : 'off'}" data-a="mic" aria-label="${Call.at && !Call.muted ? 'Silenciar micrófono' : 'Activar micrófono'}">${Call.at && !Call.muted ? '‹microphone›' : '‹microphone-slash›'}</button><button class="ico ${Call.vt ? 'on' : ''}" data-a="cam" aria-label="${Call.vt ? 'Apagar cámara' : 'Encender cámara'}">${Call.vt ? '‹video-camera›' : '‹video-camera-slash›'}</button>`}${pl ? `<button class="bol" data-a="bol">‹notebook›Mi bolsillo${n ? `<i>${n}</i>` : ''}</button>` : S.prac && S.phase !== 'gres' && boss() ? '<button class="bol" data-a="gal">‹cards-three›Elegir otro reto</button>' : '<span style="flex:1"></span>'}<button class="ico" data-a="menu" aria-label="Opciones">‹gear-six›</button>`; if (h !== barH) { b.firstElementChild.innerHTML = icons(h); barH = h; } }

/* Reto en pantalla */
const LIVE = ['camino', 'pulso', 'bomba'];
let gTimers = [], gFrame = null, gState = '';
function stopGame() { gTimers.forEach(clearTimeout); gTimers = []; gFrame = null; gameK = -1; gState = ''; app.onclick = null; }
function gameView() {
  const g = S.g, d = GAMES[g.id], t = (S.paused || nowS()) - S.t0, a = mine(), sent = g.score[me.id] != null || g.ans[me.id] != null || G.sent === S.k;
  if (gameK !== S.k) { stopGame(); gameK = S.k; }
  const st = LIVE.includes(g.id) && t >= INTRO ? 'play' : !a ? 'see' : t < INTRO ? 'intro' : sent ? 'done' : t > INTRO + g.s * 1000 ? 'late' : S.paused ? 'pause' : 'play';
  const grp = g.teams ? g.teams.map((x, i) => `<div class="pn" style="padding:12px;${x.includes(me.id) ? 'box-shadow:inset 0 0 0 3px var(--ac)' : ''}"><b>${g.mode === 'parejas' ? 'Pareja' : 'Equipo'} ${i + 1}</b><p>${x.map(j => esc(nm(j))).join(', ')}</p></div>`).join('') : '';
  if (st === 'late' && gState === 'play' && !G.sent) { G.end(); }
  if (st === gState && st !== 'done' && st !== 'see') return; const left = Core.alive(S).filter(i => g.score[i] == null && g.ans[i] == null);
  const head = `<div class="c"><div class="rayos"><div class="meda">${ic(GI[g.id])}</div></div><h2 style="margin-top:14px">${g.fin ? 'Último reto: ' : ''}${d.n}</h2></div>`;
  let h = null;
  if (st === 'intro') h = `${head}<p class="c"><span class="tipo">${d.az ? 'Azar: manda la suerte' : d.eng ? 'Juegan contra la mesa' : 'Habilidad'}</span></p><div class="pn"><p class="mark">${d.t}</p><p class="mu">${S.prac ? `Es práctica, así que nadie sale.${S.players.length > 1 ? '' : ' Busca tu mejor marca.'}` : g.fin ? 'El primer lugar será el último en mover las cajas.' : MODES[g.mode].n + '. ' + MODES[g.mode].t}</p></div>${S.prac && boss() ? btn('ya', 'Empezar ya') : ''}${grp}`;
  else if (st === 'done' || st === 'see') h = `${head}${wait(a ? 'Terminaste' : S.prac ? 'Entras en el siguiente reto' : 'Juegan los que siguen en la partida', left.length ? 'Faltan: ' + left.map(i => esc(nm(i))).join(', ') : 'Contando los puntos…')}${a ? '' : ghostBox()}${grp}`;
  else if (st === 'pause') h = head + wait('Partida en pausa', 'El reto continúa en un momento.');
  if (st !== 'play') { if (gState === 'play' && st !== 'pause') { gTimers.forEach(clearTimeout); gTimers = []; gFrame = null; } if (h !== null && h !== htmlA && !(gState === 'play' && st === 'pause')) { app.innerHTML = icons(h); htmlA = h; } if (!(gState === 'play' && st === 'pause')) gState = st; return; }
  gState = 'play'; htmlA = ''; app.innerHTML = `<div class="pts"><div class="bar"><i id="gb" style="width:100%"></i></div>${LIVE.includes(g.id) || d.eng ? '' : '<b id="gs">0</b>'}</div><div id="g"></div>`; racha = 0; anim($('#g'), [{ transform: 'scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380); Fx.text([innerWidth / 2, innerHeight * .4], '¡Ya!', '#ffe08a', 84); const k = S.k, el = $('#g');
  Object.assign(G, { cur: 0, lock: false, sent: false, part: null, try: 0, wait: (ms, f) => gTimers.push(setTimeout(() => { if (gameK === k) f(); }, ms)), frame: f => gFrame = f,
    end: v => { if (G.sent) return; G.sent = k; if (d.eng) act('ans', { a: v ?? G.part ?? (g.id === 'trato' ? 'c' : null) }); else act('score', { s: Math.round(G.cur) }); gTimers.forEach(clearTimeout); gTimers = []; render(); } });
  Mini[g.id](el, g.id === 'trato' ? null : g.data, G);
}

/* Reloj, tensión y momentos */
let lastLow = -1, revN = -1, ptPh = 0;
function frame() {
  if (!S || !P(me.id)) return; const n = $('#clk'), t = S.paused || nowS(); let s = S.t1 ? Math.max(0, Math.ceil((S.t1 - t) / 1000)) : null; if (['game', 'fgame'].includes(S.phase)) { const g = t - S.t0; s = g < INTRO ? Math.ceil((INTRO - g) / 1000) : Math.max(0, Math.ceil(S.g.s - (g - INTRO) / 1000)); if (g < INTRO && s <= 3 && s !== lastLow) { lastLow = s; sfx.count(1); Fx.text([innerWidth / 2, innerHeight * .4], String(s), '#fff', 92); } const gs = $('#gs'); if (gs) { const v = Math.round(G.cur), o = +gs.textContent; if (v !== o) { gs.textContent = Math.abs(v - o) < 3 ? v : Math.round(o + (v - o) * .55); if (v > o) anim(gs, [{ transform: 'scale(1.35)' }, { transform: 'none' }], 220); } } const b = $('#gb'); if (b) b.style.width = Math.max(0, 100 - (g - INTRO) / S.g.s / 10) + '%'; }
  const show = s != null && !['lobby', 'end', 'reveal', 'open'].includes(S.phase), tx = S.paused ? 'Pausa' : show ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : ''; if (n.textContent !== tx) n.textContent = tx; const low = show && s <= 10; n.classList.toggle('low', low); if (low && s !== lastLow && s > 0 && ['dinner', 'vote', 'talk', 'swap'].includes(S.phase)) { lastLow = s; sfx.low(); }
  gFrame?.();
  if (S.phase === 'reveal') { const e = (t - S.t0) / 1000, r = S.rv, L = r.list.length, c = Math.floor((e - 3) / 1.9) + 1, af = e - 4 - L * 1.9; let m = e < 3 ? 0 : af < 0 ? Math.min(c, L) : r.tie ? 900 : 1000 + Math.floor(af / 9) * 10 + (af % 9 > 5.2 ? 2 : 1); if (m !== revN) { const o = revN; revN = m; if (m > 0 && m < 900 && m <= L) { sfx.vote(); buzz(40); speak(nm(r.list[m - 1].to)); } else if (m === 900) { sfx.gong(); speak('Empate.'); } else if (m >= 1000) { const k = Math.floor((m - 1000) / 10), id = r.out[k]; if (id && m % 10 === 1) { sfx.roll(4.6); speak(`${nm(id)}, abre tu caja.`); buzz([80, 60, 80]); } else if (id && o !== m) { r.rich === id ? (sfx.rich(), Fx.coins([innerWidth / 2, innerHeight * .45], 46), Fx.confetti(60)) : sfx.empty(); buzz(250); speak(r.rich === id ? '¡Ahí está el millón!' : 'Está vacía. Votaron por un inocente.'); } } } }
  if (S.phase === 'open') { const e = (t - S.t0) / 1000, o = S.fin.open || [], m = 5000 + o.filter((_, k) => e > 2.5 + k * 3.2).length; if (m !== revN) { const p = revN; revN = m; if (m > 5000 && p >= 5000) { const id = o[m - 5001]; id === S.winner ? (sfx.rich(), speak(`¡${nm(id)} se lleva el millón!`), confetti()) : sfx.empty(); buzz(200); } } }
  render();
}
function changed() {
  if (S && P(me.id)) { if (joining) { joining = null; sfx.join(); } wasIn = true; } else if (S && wasIn && !joining) { quit(true); return toast('Saliste de la partida.'); }
  if (S && S.k !== lastK && P(me.id)) { const first = !lastK, ph = S.phase; lastK = S.k; Object.assign(ui, { q: ph === 'quiz' ? {} : ui.q, to: null, why: null, veto: false, sw: [], ghost: null, held: false, revote: false, cl: false, em: {} }); revN = -1; lastLow = -1; theme(); scrollTo({ top: 0 }); if (ui.sheet && !(['rules', 'gal'].includes(ui.sheet) && ph === 'lobby')) ui.sheet = null; if (ph === 'quiz') { ui.inboxN = 0; if (S.seen) LS('seen', S.seen); }
    if (ph !== 'lobby') { ({ box: sfx.door, dawn: sfx.gong, gres: () => { if (S.prac) { const v = S.g.score[me.id], r = recs(), o = r[S.g.id]; ui.rec = { antes: o, nuevo: v != null && (o == null || v > o) }; if (ui.rec.nuevo) { r[S.g.id] = v; LS('rec', r); } sfx.good(); if (v >= 80 || (ui.rec.nuevo && o != null)) { sfx.rich(); Fx.confetti(90); } return; } sfx.good(); if (S.g?.win?.includes(me.id)) { sfx.rich(); Fx.confetti(90); } }, talk: sfx.door, dinner: sfx.gong, vote: sfx.gong, swap: sfx.gong }[ph] || sfx.paper)(); let l = S.line; if (ph === 'quiz') l = scn().tx + ' ' + l; if (ph === 'dawn') l += ' ' + EVENTS[S.ev].n + '.'; if (ph === 'game' || ph === 'fgame') l += ' ' + GAMES[S.g.id].n + '.'; if (ph === 'talk' && S.ev !== 'calma') l = l; speak(l); } }
  if (S?.phase === 'end' && S.seen) LS('seen', S.seen); render();
}
function fly(e, n) { const s = document.createElement('span'); s.innerHTML = `${e}<small>${esc(n || '')}</small>`; s.style.left = 10 + Math.random() * 74 + '%'; $('#fly').append(s); sfx.emo(); setTimeout(() => s.remove(), 2600); }
function confetti() { Fx.confetti(140); Fx.coins([innerWidth / 2, innerHeight * .5], 50); }

/* Toques */
document.addEventListener('input', e => { const i = e.target.dataset?.i; if (i) ui[i] = e.target.value; });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.sheet) { ui.sheet = null; render(); } if (e.key === 'Enter' && e.target.dataset?.i === 'ty') enter(ui.ty); if ([' ', 'Enter'].includes(e.key) && e.target.dataset?.hold && !e.repeat) { e.preventDefault(); hold(true, e.target.dataset.hold); } });
document.addEventListener('keyup', e => { if (ui.held && [' ', 'Enter'].includes(e.key)) hold(false); });
function hold(v, k) { if (ui.held === v) return; ui.held = v; if (v) { if (k === 'box') { ui.seenBox = S.k; sfx.door(); buzz(20); } } const b = document.querySelector('.hold svg.box'); if (b && ui.sheet == null) { b.classList.toggle('op', v); setTimeout(() => { htmlA = ''; render(); }, v ? 380 : 0); } else render(); }
document.addEventListener('pointerdown', e => { const h = e.target.closest?.('[data-hold]'); if (h) hold(true, h.dataset.hold); });
for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, () => { if (ui.held) hold(false); });
document.addEventListener('contextmenu', e => { if (e.target.closest?.('.hold')) e.preventDefault(); });
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') { ui.sheet = null; render(); } });
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-a]'); if (!b || b.closest('#g')) return; const v = b.dataset.v, a = b.dataset.a; if (a !== 'tile') sfx.tap(); if (a !== 'quit') ui.sure = false;
  const A = {
    av: () => { me.av = v; LS('av', v); ui.sheet = null; }, avs: () => ui.sheet = 'avs', create: () => enter(null, true), join: () => enter(ui.code), join2: () => enter(ui.ty), clear: () => { ui.code = ''; SS('code', null); history.replaceState(null, '', location.pathname + location.search); }, cancel: () => quit(true),
    gal: () => ui.sheet = 'gal', gf: () => ui.gf = v, prac: () => { ui.sheet = null; S && P(me.id) ? act('prac', { g: v }) : aSolas(v); }, azar: () => { const l = delTipo(ui.gf || '').filter(k => k !== S?.g?.id), g = l[Math.floor(Math.random() * l.length)]; ui.sheet = null; S && P(me.id) ? act('prac', { g }) : aSolas(g); }, ya: () => act('ya'), pfin: () => { ui.sheet = null; solo ? finSolo() : act('lobby'); },
    rules: () => ui.sheet = 'rules', menu: () => ui.sheet = 'menu', close: () => ui.sheet = null, bol: () => { ui.sheet = 'bol'; ui.inboxN = (S.inbox[me.id] || []).length; },
    share: async () => { const u = location.origin + location.pathname + '#' + S.code, d = { title: 'Un Millón de Mentiras', text: `Te espero en la mesa. Una caja trae un millón y alguien va a mentir. Código: ${S.code}`, url: u }; try { if (navigator.share) return await navigator.share(d); await navigator.clipboard.writeText(d.text + ' ' + u); toast('Invitación copiada'); } catch {} },
    kick: () => act('kick', { id: v }), bot: () => act('bot'), pace: () => act('cfg', { pace: v }), bib: () => act('cfg', { bible: !!v }), start: () => act('start'), lobby: () => act('lobby'), pause: () => act('pause'), more: () => { act('more'); toast('30 segundos más'); }, next: () => { act('next'); ui.sheet = null; },
    quiz: () => { ui.q[b.dataset.q] = +v; if (S.quiz.every((_, i) => ui.q[i] != null)) act('quiz', { a: S.quiz.map((_, i) => ui.q[i]) }); }, ready: () => act('ready'), env: () => { ui.env = S.k; sfx.paper(); ui.inboxN = (S.inbox[me.id] || []).length; },
    room: () => { act('room', { to: +v }); sfx.door(); }, note: () => { ui.note = ''; ui.sug = [...NOTES].sort(() => Math.random() - .5).slice(0, 4).map(n => n.replaceAll('{X}', nm(Core.alive(S).filter(i => i !== me.id)[Math.floor(Math.random() * (Core.alive(S).length - 1))]))); ui.sheet = 'note'; }, sug: () => { ui.note = v; const i = $('[data-i=note]'); if (i) i.value = v; }, sendnote: () => { if (!ui.note.trim()) return toast('Escribe algo primero'); act('note', { tx: ui.note }); ui.sheet = null; toast('Nota en el tablero'); },
    emo: () => { fly(v, ''); raw('p', { id: me.id, e: v }, { qos: 0 }); if (mine() && S.phase === 'dinner' && (v === '👀' || !ui.em[v])) { ui.em[v] = 1; act('eyes', { e: v }); } }, cat: () => ui.sheet = 'cat', catw: () => { act('catch', { to: v }); ui.sheet = null; }, catok: () => act('catok', { n: +b.dataset.n, ok: !!v }), cl: () => ui.cl = true, claim: () => { act('claim', { to: v }); ui.cl = false; }, unclaim: () => act('claim'), wit: () => act('wit', { n: +b.dataset.n, ok: !!v }), den: () => { ui.sheet = 'den'; ui.dt = null; }, dent: () => act('den', { to: v }), denp: () => { act('denp', { i: +v }); ui.sheet = null; }, take: () => act('take', { it: v }), veto: () => ui.veto = !ui.veto, use: () => { act('use', { it: v, to: b.dataset.t }); ui.veto = false; toast(ITEMS[v].n + ': en uso'); },
    to: () => ui.to = ui.to === v ? null : v, why: () => ui.why = ui.why === +v ? null : +v, vote: () => { act('vote', { to: ui.to, why: ui.why }); ui.revote = false; ui.to = null; }, revote: () => ui.revote = true,
    bet: () => act('bet', { to: v }), wish: () => { act('wish', { to: v }); toast('Escudo enviado'); }, gh: () => { ui.ghost = v; if (!GHOST[v].x) act('ghost', { c: v }); }, ght: () => act('ghost', { c: ui.ghost, t: v }),
    sw: () => { ui.sw = ui.sw.includes(v) ? ui.sw.filter(x => x !== v) : [...ui.sw, v].slice(-2); }, swap: () => act('swap', { a: ui.sw[0], b: ui.sw[1] }), noswap: () => act('swap', {}),
    tile: () => { if (S.phase === 'dinner' && mine() && v !== me.id && P(v)?.alive) { act('point', { to: v }); sfx.tap(); } }, mic: () => Call.toggle(), cam: () => Call.cam(), opt: () => { opt[v] = !opt[v]; LS(v, opt[v]); document.documentElement.classList.toggle('calm', !opt.mov); if (v === 'voz' && !opt.voz) try { speechSynthesis.cancel(); } catch {} }, quit: () => { if (!ui.sure) { ui.sure = true; return; } quit(); ui.code = ''; }
  }; A[a]?.(); render();
});
render();
/* Instalado en iPhone: si la página queda debajo de la hora y el sistema no avisa cuánto mide esa franja, se aparta a mano */
function franja() { const r = document.documentElement, d = document.createElement('i'); d.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden'; document.body.append(d); const e = d.offsetHeight; d.remove(); const x = navigator.standalone && innerHeight > innerWidth && innerHeight >= screen.height - 2 && screen.height >= 800 && e < 20; r.style.setProperty('--sat', x ? '59px' : 'env(safe-area-inset-top,0px)'); }
franja(); addEventListener('resize', franja); setTimeout(franja, 800);
/* Los ojos del logo se mueven con el reloj, sin depender de las animaciones del celular */
const eye0 = Date.now();
setInterval(() => { const e = document.querySelector('.logo .pup'); if (!e || document.hidden) return; const t = ((Date.now() - eye0) % 8000) / 1000, k = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }; e.setAttribute('transform', `translate(${(-14 * (k((t - 1.5) / 1.8) - k((t - 5.5) / 1.8))).toFixed(2)} 0)`); }, 33);
setInterval(() => { if (Call.on && Call.at) Call.hearMe(); }, 50);
