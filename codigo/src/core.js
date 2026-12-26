/* Motor del juego: reglas puras, sin pantalla ni red. Lo ejecuta el celular que coordina la sala. */
const C = typeof require !== 'undefined' && typeof window === 'undefined' ? { ...require('./content.js'), ...require('./misiones.js') } : { MIS,PREG,ACUS,SCN,QUIZ,WORDS,ITEMS,EVENTS,GHOST,REASONS,DINNER,TALK,NOTES,TRIVIA,BIBLE,REFR,ORDER,MAJOR,SCR,EMOJI,ODD,GAMES,MODES,LOTE,RULE,YEARS,HOST,EMO,AVS,BOTS };
const Core = (() => {
  const R = n => Math.floor(Math.random() * n), pick = a => a[R(a.length)];
  const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const PACE = { rapida: .65, normal: 1, larga: 1.45 };
  const MAXP = 12, MINP = 4;
  const P = (S, id) => S.players.find(p => p.id === id);
  const alive = S => S.players.filter(p => p.alive).map(p => p.id);
  const ghosts = S => S.players.filter(p => !p.alive).map(p => p.id);
  /* Cuántas personas salen esta noche: en mesas grandes salen más para que no se alargue */
  const outs = S => { const n = alive(S).length, k = (n > 8 ? 2 : 1) + (S.ev === 'doble' && n >= 6 ? 1 : 0); return S.tied ? 1 : k; };
  const nm = (S, id) => P(S, id)?.name || (S.gone?.[id]) || '—';
  const gname = (S, x) => S.gone?.[x] || 'Alguien';
  const plain = w => String(w || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  /* Elige sin repetir: primero lo que esta mesa no ha visto en partidas anteriores */
  function fresh(S, k, n, len, ok = () => true) {
    const seen = S.seen[k] || (S.seen[k] = []), now = S.used[k] || (S.used[k] = []);
    let all = shuf([...Array(len).keys()].filter(ok));
    all.sort((a, b) => (now.includes(a) * 1000 + seen.lastIndexOf(a) + 1) - (now.includes(b) * 1000 + seen.lastIndexOf(b) + 1));
    const out = all.slice(0, n); out.forEach(i => { now.push(i); const j = seen.indexOf(i); if (j >= 0) seen.splice(j, 1); seen.push(i); });
    return out;
  }
  const freshKey = (S, k, n, keys, ok = () => true) => { const all = keys.all; return fresh(S, k, n, all.length, i => ok(all[i])).map(i => all[i]); };

  function room(code, me) {
    return { v: 1, code, epoch: 1, seq: 0, k: 0, hostId: me, owner: me, phase: 'lobby', t0: 0, t1: 0, paused: 0, day: 0, cfg: { pace: 'normal', bible: false }, scn: 'casona', players: [], seen: {}, used: {}, ack: [], rdy: {}, gone: {} };
  }
  const blankDay = () => ({ room: {}, visit: {}, sec: {}, notes: [], nc: {}, pt: {}, log: [], inv: {}, pac: [], bri: [] });
  /* Bitácora del día: de aquí salen la revisión de misiones y los pactos */
  const logD = (S, t, e) => { e.t = t; e.ph = S.phase; e.s = (t - S.t0) / 1000; S.d.log.push(e); return e; };

  /* ── Empezar ── */
  function start(S, t) {
    const [si] = fresh(S, 'scn', 1, C.SCN.length); S.used = {}; S.scn = C.SCN[si].id;
    S.players = S.players.slice(0, MAXP); S.players.forEach(p => { p.alive = true; });
    Object.assign(S, { day: 0, quiz: fresh(S, 'quiz', 7, C.QUIZ.length), q: {}, holder: null, chain: [], pot: 1000000, items: {}, inbox: {}, mis: {}, offer: {}, fx: {}, falsa: false, clues: [], pts: {}, hist: [], d: blankDay(), prev: null, votes: {}, tied: null, rv: null, fin: null, g: null, ev: null, wish: {}, bet: {}, gv: {}, moved: false, winner: null, line: '', gone: {}, order: [], prac: null, immune: null, lastv: null, rule: '', say: [], sal: null, gp: {}, oye: {}, mvd: null });
    S.players.forEach(p => { S.pts[p.id] = 0; S.inbox[p.id] = []; S.items[p.id] = []; if (p.bot) S.q[p.id] = S.quiz.map(i => R(C.QUIZ[i][1].length)); });
    go(S, 'quiz', t);
  }
  /* ── Práctica: un reto suelto, sin cofres ni eliminados. Los que son contra la mesa se completan con jugadores de práctica ── */
  function addBot(S, tmp) { const nme = C.BOTS.find(n => !S.players.some(q => q.name === n)); if (!nme) return false; S.players.push({ id: 'bot' + R(1e9).toString(36), name: nme, av: pick(C.AVS.filter(x => !S.players.some(q => q.av === x))), alive: true, bot: true, ...(tmp ? { tmp: 1 } : {}) }); return true; }
  function unprac(S) { S.players = S.players.filter(p => !p.tmp); S.players.forEach(q => { q.alive = true; q.late = false; }); S.prac = null; S.paused = 0; }
  function practice(S, id, t) {
    const first = !S.prac; unprac(S); if (first) S.scn = pick(C.SCN).id; if (C.GAMES[id].eng) while (S.players.length < MINP && addBot(S, 1));
    Object.assign(S, { prac: id, day: 0, quiz: [], q: {}, holder: null, pot: 0, items: {}, inbox: {}, mis: {}, offer: {}, pts: {}, hist: [], clues: [], d: blankDay(), votes: {}, tied: null, rv: null, fin: null, ev: null, wish: {}, bet: {}, gv: {}, sal: null, gp: {}, oye: {}, immune: null, lastv: null, rule: '', cat: null, falls: {}, say: [], winner: null });
    S.players.forEach(p => { S.pts[p.id] = 0; S.inbox[p.id] = []; S.items[p.id] = []; }); S.force = id; go(S, 'game', t); S.force = null; S.line = '';
  }
  const mult = S => PACE[S.cfg.pace] || 1;
  function setT(S, t, s) { S.t0 = t; S.t1 = t + Math.round(s * 1000); }
  function say(S, k) { S.line = pick(C.HOST[k] || ['']); }
  function note(S, id, em, tx) { (S.inbox[id] || (S.inbox[id] = [])).push({ d: S.day, em, tx }); }

  function newHolder(S) { const a = alive(S).filter(i => i !== S.holder); S.holder = pick(a.length ? a : alive(S)); S.chain.push({ id: S.holder, d: S.day + 1 }); S.moved = true; }

  function go(S, ph, t) {
    S.phase = ph; S.rdy = {}; S.k = (S.k || 0) + 1; say(S, ph === 'vote' && S.tied ? 'tie' : ph);
    const m = mult(S);
    switch (ph) {
      case 'quiz': setT(S, t, 100); break;
      case 'box': if (!S.holder) newHolder(S); setT(S, t, S.day ? 25 : 40); break;
      case 'dawn': dawn(S); setT(S, t, 45); break;
      case 'game': mkGame(S, false); setT(S, t, 11 + S.g.s + 2); break;
      case 'fgame': mkGame(S, true); setT(S, t, 11 + S.g.s + 2); break;
      case 'gres': if (S.prac) { S.t0 = t; S.t1 = 0; S.line = ''; break; } winners(S); setT(S, t, 32); break;
      case 'salon': salon(S); setT(S, t, 42); break;
      case 'talk': S.d.room = {}; alive(S).forEach(i => { S.d.room[i] = -1; S.d.visit[i] = []; S.d.sec[i] = { solo: 0, hall: 0, crowd: 0, w: {} }; }); S.gc = shuf(Object.keys(C.GHOST)).slice(0, 3); S.gv = {}; S.oye = {}; S.lastT = t; setT(S, t, 180 * m); break;
      case 'dinner': dinner(S, t, m); break;
      case 'vote': if (!S.tied) settle(S); S.votes = {}; S.why = {}; setT(S, t, S.tied ? 40 : 50); break;
      case 'reveal': tally(S); setT(S, t, revealLen(S)); break;
      case 'swap': S.fin.step = S.fin.step ?? 0; setT(S, t, 60 * Math.min(1.2, m)); break;
      case 'open': finish(S); setT(S, t, 14 + S.fin.log.length * 3); break;
      case 'end': S.t0 = t; S.t1 = 0; break;
    }
    if (S.day <= 1 && !S.prac && ['box', 'dawn', 'gres', 'salon', 'talk', 'dinner', 'vote'].includes(ph)) S.t1 += 12000; // la primera noche va guiada
  }

  /* ── Amanecer: suceso del día y misiones ── */
  const evKeys = { all: Object.keys(C.EVENTS) }, gameKeys = { all: Object.keys(C.GAMES) };
  function dawn(S) {
    S.day++; if (S.d) S.prev = { visit: S.d.visit, nc: S.d.nc }; S.d = blankDay(); S.fx = { esc: {}, dob: {}, veto: {}, esp: {} }; S.offer = {}; S.sal = null; S.gp = {}; S.mvd = null; S.tied = null; S.votes = {}; S.din = null; S.immune = null; S.lastv = null; S.say = []; S.cat = null; S.cats = {}; S.falls = {}; S.rule = Math.random() < .65 ? C.RULE[fresh(S, 'rule', 1, C.RULE.length)[0]] : '';
    const a = alive(S), n = a.length, gh = ghosts(S).length;
    const ok = k => ({ doble: n >= 6, palco: gh > 0, mueve: false, careo: n >= 5, dospistas: n >= 5, calma: S.day > 1, inmune: n >= 5, pares: n >= 4, mudez: n >= 5, carterista: a.filter(i => S.items[i].length).length > 0 && S.day > 1 }[k] ?? true);
    S.ev = S.pre || freshKey(S, 'ev', 1, evKeys, ok)[0]; S.pre = null;
    S.d.open = S.ev === 'cerrado' ? shuf([0, 1, 2, 3]).slice(0, 2).sort() : n <= 4 ? shuf([0, 1, 2, 3]).slice(0, 3).sort() : [0, 1, 2, 3];
    S.d.cap = S.ev === 'pares' ? 2 : n >= 10 ? 4 : 3;
    S.mis = { [S.holder]: mission(S, S.holder) };
    if (S.ev === 'carterista') { const all = shuf(a.flatMap(i => S.items[i])); a.forEach(i => S.items[i] = []); shuf(a).forEach((i, k) => { if (all[k]) S.items[i].push(all[k]); }); all.slice(n).forEach(x => S.items[pick(a)].push(x)); a.forEach(i => note(S, i, '🧤', S.items[i].length ? `En tu bolsillo apareció: ${S.items[i].map(x => C.ITEMS[x].n).join(', ')}.` : 'Tu bolsillo amaneció vacío.')); }
    if (S.ev === 'regalo') { const id = pick(a), it = pick(['escudo', 'doble', 'veto', 'espia']); S.items[id].push(it); note(S, id, '🎁', `Encontraste un regalo sin remitente: ${C.ITEMS[it].n}. Está en tu bolsillo.`); }
    const seenW = S.hist.length ? null : 0; S.hist.push({ d: S.day, ev: S.ev, holder: S.holder, out: [], clues: [], w: seenW });
  }
  /* Solo el millonario recibe misión: una al día, con premio a elegir y castigo */
  const VX = S => { const n = alive(S).length; return n >= 9 ? 3 : n >= 6 ? 2 : 1; }, PN = S => alive(S).length >= 9 ? 2 : 1;
  function mission(S, id, late) { const m = task(S, id, late), o = ['votos', pick(['mover', 'mover', 'escudo'])]; return { ...m, op: o, sel: o[0], n: VX(S), pen: PN(S) }; }
  function task(S, id, late) {
    const a = alive(S), n = a.length, o = shuf(a.filter(i => i !== id)), x = o[0], y = o[1], z = pick(S.d.open), M = Math.min(n - 1, n >= 8 ? 4 : n >= 5 ? 3 : 2), rooms = Math.min(3, S.d.open.length);
    const ok = m => n >= (m.n || 0) && S.d.cap >= (m.cap || 0) && S.d.open.length >= (m.open || 0) && (!m.y || o.length > 1) && (!m.regla || S.rule) && (!late || m.w === 'c' && !['salsenala', 'salpregunta', 'pacacusado', 'hablaacusa', 'noteacusa', 'brinhabla', 'traicion', 'pacacusa', 'acusreto', 'acusult'].includes(m.id));
    const m = C.MIS[fresh(S, 'mis', 1, C.MIS.length, i => ok(C.MIS[i]))[0]], w = m.pal ? C.WORDS[fresh(S, 'word', 1, C.WORDS.length)[0]] : null, e = m.e ? pick(C.EMO) : null, tx = m.t.replaceAll('{X}', nm(S, x)).replaceAll('{Y}', nm(S, y)).replace('{Z}', lugar(S, z)).replace('{R}', rooms).replace('{M}', M).replace('{W}', w).replace('{E}', e);
    return { m: m.id, tx, x: m.x ? x : null, y: m.y ? y : null, z: m.z ? z : null, w, e, R: rooms, M, fin: m.fin || 0, seg: m.seg || 0 };
  }
  const lugar = (S, z) => C.SCN.find(s => s.id === S.scn)?.rooms[z] || '';
  /* Avance de la misión: [lleva, necesita]. Todo sale de lo que ya pasó en el juego */
  function prog(S, id) {
    const m = S.mis?.[id], q = m && C.MIS.find(o => o.id === m.m); if (!q) return [0, 1]; const d = S.d, g = S.g?.day === S.day ? S.g : null;
    const all = k => d.log.filter(e => e.k === k), K = { id, x: m.x, y: m.y, z: m.z, w: m.w, e: m.e, R: m.R, M: m.M, n: alive(S).length, all, my: k => all(k).filter(e => e.by === id), to: k => all(k).filter(e => e.to === id), s: d.sec[id] || { solo: 0, hall: 0, crowd: 0, w: {} }, visit: d.visit[id] || [], pt: Object.fromEntries(Object.entries(d.pt).filter(([i, j]) => P(S, i)?.alive && P(S, j)?.alive)), rank: g?.rank || [], win: g?.win || [], sal: S.sal?.id || null, nm: i => nm(S, i), room: r => lugar(S, r) };
    const r = q.f(K); return Array.isArray(r) ? [Math.min(+r[0], r[1]), r[1]] : [r ? 1 : 0, 1];
  }
  const cierre = S => ['vote', 'reveal'].includes(S.phase) || S.phase === 'dinner';
  function check(S, id) { const m = S.mis?.[id]; if (!m) return false; if (m.done != null) return m.done; const [a, b] = prog(S, id); return a >= b && (!m.fin || cierre(S)); }
  function settle(S) { // termina el plazo: el juego decide si la misión se cumplió
    for (const id in S.mis) if (P(S, id)?.alive) close(S, id, check(S, id));
  }
  const prizes = () => shuf(['escudo', 'doble', 'veto', 'espia']).slice(0, 2);
  function close(S, id, ok) {
    const m = S.mis[id], h = S.hist.at(-1); if (!m || m.done != null) return; m.done = !!ok; (h.mis = h.mis || {})[id] = { tx: m.tx, done: m.done, sel: m.sel, n: m.n, pen: m.pen };
    if (ok) { S.pts[id] = (S.pts[id] || 0) + 3; if (m.sel === 'escudo') S.fx.esc[id] = 1; if (m.sel === 'mover') S.mvd = { by: id, to: null }; }
  }
  const flush = S => { for (const id in S.mis || {}) if (P(S, id)?.alive) close(S, id, check(S, id)); };
  function grant(S) { for (const id in S.offer || {}) if (P(S, id)) S.items[id].push(pick(S.offer[id])); S.offer = {}; }
  /* ── Pistas ── */
  function preds(S) {
    const a = alive(S), out = [], add = (tx, f) => out.push({ tx, set: a.filter(f) });
    S.quiz.forEach((qi, i) => C.QUIZ[qi][1].forEach((op, o) => add(`En el cuestionario, a la pregunta «${C.QUIZ[qi][0]}» contestó «${op}».`, id => S.q[id]?.[i] === o)));
    for (const l of 'aeiourslnmdc') { add(`Su nombre lleva la letra ${l.toUpperCase()}.`, id => plain(nm(S, id)).includes(l)); add(`Su nombre no lleva la letra ${l.toUpperCase()}.`, id => !plain(nm(S, id)).includes(l)); }
    const len = id => plain(nm(S, id)).replace(/[^a-zñ]/g, '').length; add('Su nombre tiene cinco letras o menos.', id => len(id) <= 5); add('Su nombre tiene más de cinco letras.', id => len(id) > 5);
    if (S.g?.rank && S.g.day === S.day) { const r = S.g.rank, h = Math.ceil(r.length / 2); add('En el reto de hoy quedó en la mitad de arriba.', id => r.indexOf(id) < h); add('En el reto de hoy quedó en la mitad de abajo.', id => r.indexOf(id) >= h); }
    if (S.prev?.visit) { const sc = C.SCN.find(s => s.id === S.scn); sc.rooms.forEach((r, i) => add(`Ayer entró a: ${r}.`, id => S.prev.visit[id]?.includes(i))); add('Ayer escribió al menos una nota anónima.', id => S.prev.nc[id] > 0); add('Ayer no mandó ninguna nota anónima.', id => !S.prev.nc[id]); }
    const k = Math.max(2, Math.ceil(a.length / 2)); for (let j = 0; j < 4; j++) { const g = shuf(a).slice(0, k); add(`Está en este grupo: ${g.map(i => nm(S, i)).join(', ')}.`, id => g.includes(id)); }
    return out;
  }
  function clue(S, truth = true) {
    const n = alive(S).length, usedT = S.clues; let c = preds(S).filter(p => !usedT.includes(p.tx) && p.set.length && p.set.length < n);
    c = truth ? c.filter(p => p.set.includes(S.holder) && p.set.length >= 2) : c.filter(p => !p.set.includes(S.holder));
    let good = c.filter(p => p.set.length <= Math.ceil(n * .65)); if (good.length) c = good;
    const q = c.filter(p => p.tx.startsWith('En el')), o = c.filter(p => !p.tx.startsWith('En el'));
    const p = pick(q.length && (Math.random() < .55 || !o.length) ? q : o.length ? o : [{ tx: 'Sigue sentado a la mesa.' }]);
    S.clues.push(p.tx); return p.tx;
  }
  function giveClue(S, id, truth = true) { if (S.falsa && truth) { truth = false; S.falsa = false; } const tx = clue(S, truth); note(S, id, '🗝️', 'Pista sobre el millonario: ' + tx); S.hist.at(-1)?.clues.push({ to: id, tx, ok: truth }); return tx; }

  /* ── Retos ── */
  function mkGame(S, fin) {
    const a = alive(S), n = a.length, [id] = S.force ? [S.force] : freshKey(S, 'game', 1, gameKeys, k => fin ? !C.GAMES[k].eng && !C.GAMES[k].az && k !== 'quien' : S.day % 3 === 2 ? C.GAMES[k].az : k !== 'trato' || n >= 4);
    let mode = id === 'pulso' || (id === 'mesa' && !fin && n > 1) ? 'equipos' : S.prac || fin || C.GAMES[id].eng ? 'solo' : pick(n >= 6 && n % 2 === 0 ? ['equipos', 'equipos', 'parejas', 'solo'] : n >= 4 ? ['equipos', 'equipos', 'solo'] : ['solo']);
    const s = shuf(a), teams = mode === 'equipos' ? (k => Array.from({ length: k }, (_, i) => s.filter((_, j) => j % k === i)))(n >= 9 && id !== 'pulso' ? 3 : 2) : mode === 'parejas' ? Array.from({ length: n / 2 }, (_, i) => s.slice(i * 2, i * 2 + 2)) : null;
    S.g = { id, mode, teams, day: S.day, fin, s: C.GAMES[id].s, data: gen(S, id), score: {}, ans: {}, rank: null, win: null, ...(id === 'camino' ? { pos: Object.fromEntries(a.map(i => [i, 0])), rl: {}, go: [], log: '' } : {}), ...(id === 'pulso' ? { tp: {} } : {}), ...(id === 'bomba' ? { bo: { h: null, n: 0, ex: null, r: 0 }, bm: {}, ps: {}, boom: 0 } : {}) };
  }
  const opts = (r, n = 4) => { const o = shuf(r.slice(1, 1 + n)); return { q: r[0], o, a: o.indexOf(r[1]) }; };
  function gen(S, id) {
    switch (id) {
      case 'trivia': { const b = S.cfg.bible ? fresh(S, 'bib', 3, C.BIBLE.length).map(i => opts(C.BIBLE[i])) : []; return shuf([...b, ...fresh(S, 'tri', 8 - b.length, C.TRIVIA.length).map(i => opts(C.TRIVIA[i]))]); }
      case 'refranes': return fresh(S, 'ref', 7, C.REFR.length).map(i => opts(C.REFR[i], 3));
      case 'falta': return Array.from({ length: 6 }, (_, r) => { const e = shuf(C.EMOJI), k = 5 + r, on = e.slice(0, k), out = R(k); return { on, out, o: shuf([on[out], ...shuf(on.filter((_, i) => i !== out)).slice(0, 0), ...e.slice(k, k + 3)]) }; });
      case 'simon': return Array.from({ length: 16 }, () => R(4));
      case 'cuentas': return Array.from({ length: 30 }, (_, i) => { const lv = Math.floor(i / 6), k = R(3); let a, b, v, s; if (k < 2 || lv < 1) { a = 3 + R(12 + lv * 15); b = 2 + R(9 + lv * 12); if (k) { v = a + b; s = `${a} + ${b}`; } else { [a, b] = [Math.max(a, b), Math.min(a, b)]; v = a - b; s = `${a} − ${b}`; } } else { a = 2 + R(7 + lv); b = 2 + R(8); v = a * b; s = `${a} × ${b}`; } const w = new Set([v]); while (w.size < 4) w.add(Math.max(0, v + pick([-10, -3, -2, -1, 1, 2, 3, 10]))); const o = shuf([...w]); return { q: s, o, a: o.indexOf(v) }; });
      case 'letras': return fresh(S, 'scr', 7, C.SCR.length).map(i => C.SCR[i]).sort((a, b) => a.length - b.length).map(w => { let l; do l = shuf([...w]); while (l.join('') === w); return { w, l }; });
      case 'intruso': return Array.from({ length: 14 }, (_, r) => { const n = r < 3 ? 3 : r < 7 ? 4 : 5, [a, b] = Math.random() < .5 ? pick(C.ODD) : [...pick(C.ODD)].reverse(); return { n, a, b, at: R(n * n) }; });
      case 'reflejos': return Array.from({ length: 5 }, () => 1500 + R(3800));
      case 'quien': { const a = alive(S), c = shuf(S.quiz.flatMap((qi, i) => a.map(id => ({ qi, i, id, o: S.q[id]?.[i] })).filter(x => x.o != null && a.filter(j => S.q[j]?.[i] === x.o).length <= Math.max(1, a.length - 2)))), out = []; for (const x of c) { const w = a.filter(j => S.q[j]?.[x.i] !== x.o); if (w.length < 2 || out.length >= 6) continue; const o = shuf([x.id, ...shuf(w).slice(0, 2)]); out.push({ q: `¿Quién contestó «${C.QUIZ[x.qi][1][x.o]}» a «${C.QUIZ[x.qi][0]}»?`, o: o.map(j => nm(S, j)), a: o.indexOf(x.id) }); } return out.length >= 4 ? out : fresh(S, 'tri', 6, C.TRIVIA.length).map(i => opts(C.TRIVIA[i])); }
      case 'reloj': return shuf([4, 5, 6, 7, 8, 9, 10]).slice(0, 3).map(x => x + pick([0, .5]));
      case 'trato': { const s = shuf(alive(S)), pr = {}; for (let i = 0; i + 1 < s.length; i += 2) { pr[s[i]] = s[i + 1]; pr[s[i + 1]] = s[i]; } if (s.length % 2) pr[s.at(-1)] = '*'; return pr; }
      case 'mayoria': return fresh(S, 'maj', 6, C.MAJOR.length).map(i => ({ q: C.MAJOR[i][0], o: C.MAJOR[i].slice(1) }));
      case 'codigo': return Array.from({ length: 3 }, () => { const b = shuf(C.EMOJI).slice(0, 5); return { b, c: shuf([0, 1, 2, 3, 4]).slice(0, 3) }; });
      case 'orden': return fresh(S, 'ord', 4, C.ORDER.length).map(i => { const [q, o] = C.ORDER[i]; let l; do l = shuf(o); while (l.join() === o.join()); return { q, o, l }; });
      case 'stroop': return Array.from({ length: 40 }, () => { const w = R(4); let c = R(4); if (c === w && Math.random() < .7) c = (c + 1 + R(3)) % 4; return [w, c]; });
      case 'billetes': return Array.from({ length: 4 }, (_, i) => 6 + i * 5 + R(7));
      case 'loteria': return shuf([...Array(C.LOTE.length).keys()]);
      case 'pulso': case 'bomba': case 'ladrones': case 'veintiuna': return 1;
      case 'subasta': { const e = shuf(['🏺', '💍', '🖼️', '🎻', '👑', '🗿', '📿', '🪞']); return shuf([50, 35, 25, 15]).map((v, i) => [v, e[i]]); }
      case 'anio': return fresh(S, 'yr', 6, C.YEARS.length);
      case 'piso': return Array.from({ length: 6 }, (_, r) => { const w = 4 + (r > 2), h = 4 + (r > 1) + (r > 4), p = []; let x = R(w); for (let y = 0; y < h; y++) { p.push(x); x = Math.max(0, Math.min(w - 1, x + pick([-1, 0, 1]))); } return { w, h, p }; });
      case 'serie': return Array.from({ length: 9 }, (_, i) => { const k = i % 5, a = 2 + R(9), b = 2 + R(5 + i), sq = []; let q, v; if (k === 0) { for (let j = 0; j < 6; j++) sq.push(a + j * b); } else if (k === 1) { let z = 1 + R(3); const f = 2 + R(2); for (let j = 0; j < 6; j++) { sq.push(z); z *= f; } } else if (k === 2) { let z = a; for (let j = 0; j < 6; j++) { sq.push(z); z += b + j; } } else if (k === 3) { let z = a + 30; const c = 1 + R(b); for (let j = 0; j < 6; j++) { sq.push(z); z += j % 2 ? c : -b; } } else { let x = 1 + R(4), y = x + R(4); for (let j = 0; j < 6; j++) { sq.push(x); [x, y] = [y, x + y]; } } v = sq.pop(); const w = new Set([v]); while (w.size < 4) w.add(Math.max(0, v + pick([-b, b, -1, 1, 2, -2, 5, -5, 10]))); const o = shuf([...w]); q = sq.join(', ') + ', …'; return { q, o, a: o.indexOf(v) }; });
      case 'botellas': return Array.from({ length: 7 }, (_, r) => { const c = R(4), k = 2 + (r > 1) + (r > 4), n = Math.min(9, 5 + r), v = () => 2 + R(8 + r * 6), b = shuf([...Array.from({ length: k }, () => [c, v()]), ...Array.from({ length: n - k }, () => [(c + 1 + R(3)) % 4, v()])]); return { c, b, a: b.filter(x => x[0] === c).reduce((s, x) => s + x[1], 0) }; });
      case 'monedas': return Array.from({ length: 10 }, (_, i) => [.2 + Math.random() * .72, .1 - i * .0055]);
      case 'aguja': return Array.from({ length: 16 }, () => .2 + Math.random() * .6);
      case 'camino': { const p = shuf(Array.from({ length: 21 }, (_, i) => i + 2)), q = {}; ['⏩', '⏩', '⏩', '⏩', '⏪', '⏪', '⏪', '⏪', '🔄', '🔄', '🎁', '🎁'].forEach((e, i) => q[p[i]] = e); return q; }
      case 'carrera': return [0, 1].map(() => { const pw = shuf([5, 3.5, 2.5, 1.6, 1]), left = [0, 1, 2, 3, 4], ord = []; while (left.length) { let r = Math.random() * left.reduce((s, i) => s + pw[i], 0), i = 0; while ((r -= pw[left[i]]) > 0 && i < left.length - 1) i++; ord.push(left.splice(i, 1)[0]); } return { pw, ord, wob: Array.from({ length: 5 }, () => [Math.random() * 6, 1 + Math.random() * 2, Math.random()]) }; });
      case 'volados': case 'dados': case 'mayor': case 'ruleta': case 'cofres': case 'oferta': return 1;
      case 'mesa': case 'caidas': case 'traga': case 'clavos': case 'cubilete': case 'poker': case 'fortuna': case 'raspa': case 'bolita': case 'torre': return 1;
      case 'globo': return Array.from({ length: 6 }, () => Math.min(9, Math.max(1.08, Math.round(97 / (1 - Math.random())) / 100)));
      case 'sorteo': return Array.from({ length: 3 }, () => shuf([...Array(24).keys()]).slice(0, 8).map(x => x + 1));
      case 'mesero': return [3, 4, 5, 5, 6].map((n, r) => { const f = shuf(['🍕', '🌮', '🍔', '🍜', '🍣', '🥗', '🍝', '🍰', '🍩', '🥘', '🍤', '🌭', '🥪', '🍦']), p = shuf(['🤠', '👵', '🧔', '👩‍🎤', '🕵️', '🤴', '👸', '🧙', '🤡', '👨‍🚀']).slice(0, n), on = f.slice(0, n); return { p, f: on, q: shuf([...Array(n).keys()]).slice(0, r < 2 ? 2 : 3).map(i => ({ i, o: shuf([on[i], ...shuf(on.filter((_, j) => j !== i)).slice(0, 2), f[n]]) })) }; });
      case 'balanza': return [3, 3, 4, 4, 5, 5, 5].map(n => { const e = shuf(['🍎', '🔑', '💎', '📕', '🧸', '🎩', '🏺', '🕯️', '⏰', '🥾']).slice(0, n), c = []; for (let i = 0; i + 1 < n; i++) c.push([e[i], e[i + 1]]); const m = R(2); return { c: shuf(c), o: shuf(e), m, a: m ? e[0] : e[n - 1] }; });
      case 'botin': return Array.from({ length: 3 }, () => shuf([60, 40, 28, 18]));
      case 'manos': return 1;
      case 'parejas': { const e = shuf(C.EMOJI).slice(0, 8); return shuf([...e, ...e]); }
    }
    return {};
  }
  function rankGame(S) {
    const g = S.g, a = alive(S); g.det = {};
    if (g.id === 'trato') a.forEach(i => { const o = g.data[i], mine = g.ans[i] || 'c', his = o === '*' ? pick(['c', 'r']) : g.ans[o] || 'c'; g.score[i] = mine === 'c' ? (his === 'c' ? 70 : 0) : his === 'c' ? 100 : 10; g.det[i] = { o, mine, his }; });
    if (g.id === 'pulso') { const mx = Math.max(1, ...a.map(i => g.tp[i] || 0)); a.forEach(i => { g.score[i] = (g.tp[i] || 0) / mx * 100; }); }
    if (g.id === 'bomba') a.forEach(i => { g.score[i] = 75 - 35 * (g.bm[i] || 0) + Math.min(25, 5 * (g.ps[i] || 0)); });
    if (g.id === 'subasta') { a.forEach(i => { g.score[i] = 0; }); g.sub = g.data.map(([v, e], k) => { const b = a.map(i => [i, g.ans[i]?.[k] || 0]).sort((x, y) => y[1] - x[1]), w = b[0][1] > 0 && b[0][1] !== b[1]?.[1] ? b[0][0] : null; if (w) g.score[w] += v; return { v, e, w, b: b[0][1] }; }); a.forEach(i => { const u = (g.ans[i] || []).reduce((x, y) => x + y, 0); g.score[i] += (100 - Math.min(100, u)) * .1; }); }
    if (g.id === 'camino') a.forEach(i => { const k = g.go.indexOf(i); g.score[i] = k >= 0 ? Math.max(76, 100 - k * 4) : (g.pos[i] || 0) * 3; });
    if (g.id === 'mayoria') { const c = g.data.map((_, k) => { const v = [0, 0]; a.forEach(i => { const x = g.ans[i]?.[k]; if (x === 0 || x === 1) v[x]++; }); return v; }); a.forEach(i => { let s = 0; c.forEach((v, k) => { const x = g.ans[i]?.[k]; if (x != null && v[x] >= v[1 - x]) s++; }); g.score[i] = Math.round(s / c.length * 100); }); g.maj = c; }
    if (g.id === 'unico') { const f = {}; a.forEach(i => { const v = g.ans[i]; if (v) f[v] = (f[v] || 0) + 1; }); const u = a.filter(i => f[g.ans[i]] === 1).sort((x, y) => g.ans[x] - g.ans[y]); a.forEach(i => { const k = u.indexOf(i); g.score[i] = k < 0 ? 0 : Math.max(20, 100 - k * 20); }); }
    if (g.id === 'botin') { a.forEach(i => { g.score[i] = 0; g.det[i] = []; }); g.data.forEach((x, k) => { const c = [0, 0, 0, 0]; a.forEach(i => { const v = g.ans[i]?.[k]; if (c[v] != null) c[v]++; }); a.forEach(i => { const v = g.ans[i]?.[k]; if (c[v] == null) return; g.score[i] += x[v] / c[v]; g.det[i].push([x[v], c[v]]); }); }); a.forEach(i => { g.score[i] *= .75; }); }
    if (g.id === 'manos') a.forEach(i => { const t = [0, 0, 0]; a.forEach(j => { if (j !== i) for (let k = 0; k < 5; k++) { const x = g.ans[i]?.[k], y = g.ans[j]?.[k]; t[x == null ? (y == null ? 1 : 2) : y == null ? 0 : x === y ? 1 : (x - y + 3) % 3 === 1 ? 0 : 2]++; } }); g.det[i] = t; g.score[i] = (t[0] + t[1] / 2) / Math.max(1, t[0] + t[1] + t[2]) * 100; });
    a.forEach(i => { g.score[i] = Math.max(0, Math.min(100, Math.round(g.score[i] || 0))); });
    g.rank = shuf(a).sort((x, y) => g.score[y] - g.score[x]);
    if (g.teams) { const avg = g.teams.map(t => { const l = t.filter(i => a.includes(i)); return l.length ? l.reduce((s, i) => s + g.score[i], 0) / l.length : -1; }); g.avg = avg.map(x => Math.round(x)); let b = 0; avg.forEach((v, i) => { if (v > avg[b] || (v === avg[b] && Math.random() < .5)) b = i; }); g.win = g.teams[b].filter(i => a.includes(i)); }
    else g.win = g.rank.slice(0, a.length >= 7 ? 3 : 2);
    g.win.forEach(i => S.pts[i] += 1);
  }
  function winners(S) {
    const g = S.g; S.gp = {}; S.sal = null; if (S.ev === 'inmune' || g.id === 'camino') { S.immune = g.rank[0]; } if (g.id === 'camino') S.lastv = g.rank.at(-1);
    S.hist.at(-1).game = g.id; S.hist.at(-1).win = g.win;
  }
  /* Los ganadores mandan a una sola persona al Salón de la Moneda. Toda la mesa sabe quién entró, pero no qué encontró */
  function chosen(S) { const w = S.g.win.filter(i => P(S, i)?.alive); if (!w.length) return null; const c = {}; for (const i of w) if (w.includes(S.gp[i])) c[S.gp[i]] = (c[S.gp[i]] || 0) + 1; const m = Math.max(0, ...Object.values(c)), l = Object.keys(c).filter(i => c[i] === m); return pick(l.length ? l : w); }
  function salon(S) {
    const id = S.sal.id, h = S.hist.at(-1), k = S.ev === 'dospistas' ? 'dos' : Math.random() < .72 ? 'pista' : 'ventaja'; S.sal.kind = k;
    if (k === 'pista') { const f = S.falsa; S.sal.tx = [giveClue(S, id)]; h.sal = { id, kind: f ? 'falsa' : k }; }
    if (k === 'dos') { S.sal.tx = shuf([giveClue(S, id), giveClue(S, id, false)]); h.sal = { id, kind: k }; }
    if (k === 'ventaja') { S.offer[id] = prizes(); h.sal = { id, kind: k }; }
  }

  /* ── Cena ── */
  function dinner(S, t, m) {
    let secs = (130 + 14 * alive(S).length) * m; if (S.ev === 'expres') secs *= .5; if (S.ev === 'larga') secs *= 1.4;
    const a = alive(S), gv = Object.values(S.gv); S.say = [];
    if (gv.length) { const cnt = {}; gv.forEach(v => { const k = v.c + '|' + (v.t || ''); cnt[k] = (cnt[k] || 0) + 1; }); const [c, x] = pick(Object.keys(cnt).filter(k => cnt[k] === Math.max(...Object.values(cnt)))).split('|');
      if (c === 'voto' && a.includes(x)) { S.gvote = x; S.say.push({ em: '👻', tx: 'El palco mandó un voto fantasma. Su destino se sabrá más tarde.' }); }
      if (c === 'ayuda' && a.includes(x)) { S.items[x].push('escudo'); note(S, x, '🤝', 'El palco te mandó un escudo. Está en tu bolsillo.'); S.say.push({ em: '🤝', tx: 'El palco le regaló un escudo a alguien de esta mesa.' }); }
      if (c === 'susurro') { const tx = clue(S); S.say.push({ em: '💬', tx: 'Susurro del palco: ' + tx }); S.hist.at(-1).clues.push({ to: 'todos', tx, ok: true }); }
      if (c === 'reloj') { secs *= .67; S.say.push({ em: '⏳', tx: 'El palco rompió el reloj. La cena será más corta.' }); } }
    if (S.ev === 'publica') { const tx = clue(S); S.say.push({ em: '📣', tx: 'Pista para todos: ' + tx }); S.hist.at(-1).clues.push({ to: 'todos', tx, ok: true }); }
    if (S.ev === 'aire') a.forEach(id => { const i = R(S.quiz.length), o = S.q[id]?.[i]; if (o != null) S.say.push({ em: '💨', tx: `${nm(S, id)} contestó «${C.QUIZ[S.quiz[i]][1][o]}» a «${C.QUIZ[S.quiz[i]][0]}».` }); });
    if (S.ev === 'quiza') { const ok = Math.random() < .5, tx = clue(S, ok); S.say.push({ em: '❔', tx: 'Pista dudosa: ' + tx }); S.hist.at(-1).clues.push({ to: 'todos', tx, ok }); }
    if (S.ev === 'juez') { const j = pick(a); S.fx.dob[j] = 1; S.say.push({ em: '⚖️', tx: `Esta noche ${nm(S, j)} hace de juez. Su voto vale doble.` }); }
    let turns = [];
    if (S.ev === 'careo') { const [x, y] = shuf(a); turns = [{ ids: [x, y], f: 0, u: 45 }]; secs += 45; }
    if (S.ev === 'ronda') { turns = shuf(a).map((id, i) => ({ ids: [id], f: i * 12, u: i * 12 + 12 })); secs += a.length * 6; }
        const mute = S.ev === 'mudez' ? shuf(a).slice(0, 2) : []; if (mute.length) S.say.push({ em: '🤐', tx: `${mute.map(i => nm(S, i)).join(' y ')} no pueden hablar durante el primer minuto.` });
    S.din = { turns, mute, c: 0, q: [], cur: null, nx: t + 1000 * ((turns.at(-1)?.u || 0) + 9), pre: {}, acu: {}, tu: {}, res: null, bl: [], sec: 0 }; setT(S, t, secs);
  }
  /* La cena va por tiempos: preguntas, acusaciones y el postre, donde todos señalan a escondidas y se destapa al mismo tiempo */
  const maxPreg = S => alive(S).length <= 6 ? 2 : 1;
  function mesa(S, t) {
    const D = S.din, T = S.t1 - S.t0, f = (t - S.t0) / T, c = f < .4 ? 0 : f < .76 ? 1 : 2, vivo = i => P(S, i)?.alive; let ch = false;
    if (c > D.c) { D.c = c; ch = true; if (c === 2) { S.d.pt = {}; D.sec = t + 18000; } }
    if (D.sec && t >= D.sec) { D.sec = 0; D.vis = 1; ch = true; }
    const q = D.cur;
    if (q && (t >= q.u || q.fin || !vivo(q.to) || (q.by && !vivo(q.by)))) { const v = Object.values(q.cr), si = v.filter(x => x).length, no = v.length - si; logD(S, t, { k: 'res', kind: q.k, by: q.by, to: q.to, si, no, cr: q.cr }); D.res = { k: q.k, by: q.by, to: q.to, si, no }; D.cur = null; D.nx = t + 10000; ch = true; }
    if (!D.cur && t >= D.nx && t < S.t1 - 12000 && !D.sec) {
      let e = null; while (D.q.length && !e) { e = D.q.shift(); if (!vivo(e.by) || !vivo(e.to)) e = null; ch = true; }
      if (!e && c < 2 && t - D.nx > 13000) { const early = t - S.t0 < 60000, a = alive(S).filter(i => !(early && D.mute.includes(i))), mn = Math.min(...a.map(i => D.tu[i] || 0)), to = pick(a.filter(i => (D.tu[i] || 0) === mn)); if (to) { const [i] = fresh(S, 'din', 1, C.DINNER.length, i => C.DINNER[i].startsWith('{X},') && !C.DINNER[i].includes('{X} y')); e = { k: 'may', by: null, to, tx: C.DINNER[i].replaceAll('{X}', nm(S, to)).replaceAll('{Y}', nm(S, pick(alive(S).filter(j => j !== to)))) }; } }
      if (e) { D.cur = { ...e, n: R(1e9), at: t, u: t + (e.k === 'preg' ? 24000 : 28000), cr: {} }; D.tu[e.to] = (D.tu[e.to] || 0) + 1; D.res = null; if (e.by) logD(S, t, { k: e.k, by: e.by, to: e.to }); ch = true; } }
    return ch;
  }
  /* Quién tiene la palabra en este momento (null = todos) */
  function floor(S, t) { if (S.phase !== 'dinner' || !S.din) return null; const s = ((S.paused || t) - S.t0) / 1000; const c = S.din.turns.find(x => s >= x.f && s < x.u); if (c) return c; const q = S.din.cur, n = S.paused || t; return q && n < q.u ? { ids: [q.by, q.to].filter(Boolean), q, f: (q.at - S.t0) / 1000, u: (q.u - S.t0) / 1000 } : null; }
  const canVote = (S, id) => !!P(S, id)?.alive && !(S.tied && S.tied.includes(id) && alive(S).some(i => !S.tied.includes(i)));
  const targets = S => (S.tied || alive(S)).filter(i => i !== S.immune && P(S, i)?.alive);

  /* ── Escrutinio ── */
  function tally(S) {
    const a = alive(S), list = [], no = S.fx?.veto || {};
    for (const by in S.votes) { if (!a.includes(by) || no[by]) continue; const v = { by, to: S.votes[by], why: S.why[by] }; list.push(v); if (S.fx.dob[by]) list.push({ ...v, x2: true }); }
    if (S.ev === 'palco') { const c = {}; ghosts(S).forEach(g => { const x = S.bet[g]; if (a.includes(x) && x !== S.immune) c[x] = (c[x] || 0) + 1; }); const k = Object.keys(c); if (k.length) list.push({ by: '👻', to: pick(k.filter(x => c[x] === Math.max(...Object.values(c)))), why: 'Voto del palco' }); }
    if (!S.tied) for (const i in S.mis || {}) { const m = S.mis[i], w = () => pick(C.REASONS); if (!a.includes(i)) continue; if (m.done && m.sel === 'votos' && a.includes(S.votes[i])) for (let k = 0; k < m.n; k++) list.push({ by: '?', to: S.votes[i], why: w() }); if (m.done === false && i !== S.immune) for (let k = 0; k < m.pen; k++) list.push({ by: '?', to: i, why: w() }); }
    if (S.gvote && a.includes(S.gvote) && S.gvote !== S.immune && !S.tied) list.push({ by: '👻', to: S.gvote, why: 'Voto fantasma' });
    if (S.lastv && a.includes(S.lastv) && !S.tied) list.push({ by: '🏠', to: S.lastv, why: 'Quedó al último en el tablero' });
    const fl = Object.entries(S.falls || {}).filter(([i]) => a.includes(i)).sort((x, y) => y[1] - x[1]); if (fl.length && fl[0][1] > (fl[1]?.[1] || 0) && !S.tied && fl[0][0] !== S.immune) list.push({ by: '🏠', to: fl[0][0], why: 'Rompió la regla de la casa' });
    const l = shuf(list), er = {}; l.forEach(v => { if (S.fx.esc[v.to] && (er[v.to] || 0) < 2) { er[v.to] = (er[v.to] || 0) + 1; v.del = true; } });
    const cnt = {}; l.forEach(v => { if (!v.del) cnt[v.to] = (cnt[v.to] || 0) + 1; });
    const cand = targets(S), k = outs(S), mx = Math.max(0, ...cand.map(i => cnt[i] || 0)), top = cand.filter(i => (cnt[i] || 0) === mx);
    const rv = S.rv = { list: l, cnt, out: [], tie: null, luck: false };
    if (k === 1 && top.length > 1 && !S.tied) rv.tie = top;
    else if (k === 1) { rv.luck = top.length > 1; rv.out = [pick(top)]; }
    else { const o = shuf(cand).sort((x, y) => (cnt[y] || 0) - (cnt[x] || 0)), v = i => cnt[o[i]] || 0; rv.out = o.slice(0, k); if (o.length > k && v(k) === v(k - 1)) rv.lk = rv.out.filter(i => (cnt[i] || 0) === v(k)); }
    rv.rich = rv.out.includes(S.holder) ? S.holder : null;
    for (const v of l) if (v.to === S.holder && P(S, v.by) && !v.x2) S.pts[v.by] += 2;
    if (!rv.tie) { ghosts(S).forEach(g => { if (S.bet[g] === S.holder) S.pts[g] += 2; }); const h = S.hist.at(-1); h.votes = [...(h.votes || []), ...l]; h.out = rv.out; h.rich = rv.rich; h.holder = S.holder; }
    else S.hist.at(-1).votes = l;
    for (const id in S.fx.esp) { const w = l.filter(v => v.to === id).map(v => v.by === '👻' ? 'el palco' : v.by === '🏠' ? 'la casa' : v.by === '?' ? 'un voto secreto' : nm(S, v.by)); note(S, id, '🔍', w.length ? `Votaron por ti: ${[...new Set(w)].join(', ')}.` : 'Nadie votó por ti.'); }
  }
  const revealLen = S => { const r = S.rv; return 4 + r.list.length * 1.9 + (r.tie ? 6 : 4 + r.out.length * 9 + 4); };
  function pactos(S) { const h = S.hist.at(-1); h.pac = []; for (const q of S.d.pac) if (q.ok) { const va = S.votes[q.by], vb = S.votes[q.to], rA = q.q === 'no' ? va === q.to : va !== vb, rB = q.q === 'no' ? vb === q.by : va !== vb; h.pac.push({ by: q.by, to: q.to, q: q.q, ra: rA, rb: rB }); const di = (i, o, r) => note(S, i, r ? '💔' : '🫂', q.q === 'no' ? (r ? `${nm(S, o)} rompió su pacto y votó por ti.` : `${nm(S, o)} cumplió su pacto y no votó por ti.`) : (r ? `Pactaste votar igual que ${nm(S, o)}, pero sus votos fueron distintos.` : `Tú y ${nm(S, o)} cumplieron el pacto y votaron por la misma persona.`)); if (P(S, q.by)) di(q.by, q.to, rB); if (P(S, q.to)) di(q.to, q.by, rA); if (!rA && !rB) { S.pts[q.by] += 1; S.pts[q.to] += 1; } } }
  function afterReveal(S, t) {
    const r = S.rv; if (r.tie) { S.tied = r.tie; return go(S, 'vote', t); }
    pactos(S); S.tied = null; S.gvote = null; r.out.forEach(id => { const p = P(S, id); if (p) { p.alive = false; S.order.unshift(id); S.pts[id] += S.day; } });
    if (r.rich) { newHolder(S); S.clues = []; S.falsa = false; } else { if (S.mvd?.to && S.mvd.by === S.holder && P(S, S.mvd.to)?.alive) { S.hist.at(-1).paso = S.mvd.to; S.holder = S.mvd.to; S.chain.push({ id: S.holder, d: S.day + 1 }); S.clues = []; S.pre = 'mueve'; S.pts[S.mvd.by] += 3; S.pts[S.holder] -= 3; } S.pot += S.ev === 'bolsa' ? 750000 : 250000; S.pts[S.holder] += 3; S.moved = S.pre === 'mueve'; }
    S.bet = {}; if (alive(S).length <= 3) { S.tofin = true; return go(S, 'box', t); }
    // A veces la madrugada mueve el dinero sin que haya salido el millonario
    if (!r.rich && !S.pre && S.day >= 1 && !(S.used.ev || []).includes(evKeys.all.indexOf('mueve')) && Math.random() < .22) { (S.used.ev = S.used.ev || []).push(evKeys.all.indexOf('mueve')); S.pre = 'mueve'; if (Math.random() < .6) { newHolder(S); S.clues = []; } }
    go(S, r.rich || S.pre ? 'box' : 'dawn', t);
  }

  /* ── Final ── */
  function startSwap(S, t) { const r = S.g.rank; S.fin = { rank: r, ord: [...r].reverse(), step: 0, log: [], from: S.holder, turn: r.at(-1) }; go(S, 'swap', t); }
  function nextSwap(S, t) { const f = S.fin; if (f.step + 1 < f.ord.length) { f.step++; f.turn = f.ord[f.step]; go(S, 'swap', t); } else go(S, 'open', t); }
  function finish(S) { const w = S.winner = S.holder, a = alive(S); a.forEach(i => S.pts[i] += i === w ? 12 : 4); S.fin.open = [...shuf(a.filter(i => i !== w)), w]; }

  /* ── Avance del tiempo ── */
  function end(S, t) {
    const n = alive(S).length; if (S.prac) { if (S.phase === 'game') { rankGame(S); go(S, 'gres', t); } return; } if (S.phase !== 'end' && S.phase !== 'lobby' && n <= 1) { if (!S.holder) newHolder(S); S.fin = S.fin || { rank: alive(S), log: [], step: 1 }; S.holder = alive(S)[0] || S.holder; if (S.phase !== 'open') return go(S, 'open', t); }
    switch (S.phase) {
      case 'quiz': S.players.forEach(p => { const q = S.q[p.id] || (S.q[p.id] = []); S.quiz.forEach((qi, i) => { if (q[i] == null) q[i] = R(C.QUIZ[qi][1].length); }); }); return go(S, 'box', t);
      case 'box': return go(S, n <= 3 ? 'fgame' : 'dawn', t);
      case 'dawn': return go(S, 'game', t);
      case 'game': rankGame(S); return go(S, 'gres', t);
      case 'fgame': rankGame(S); return startSwap(S, t);
      case 'gres': { const id = chosen(S); if (!id) return go(S, 'talk', t); S.sal = { id, dice: null }; return go(S, 'salon', t); }
      case 'salon': grant(S); S.sal.dice = S.sal.dice || 'nada'; return go(S, 'talk', t);
      case 'talk': return go(S, 'dinner', t);
      case 'dinner': if (n <= 3) { settle(S); flush(S); grant(S); return go(S, S.moved ? 'box' : 'fgame', t); } return go(S, 'vote', t);
      case 'vote': flush(S); grant(S); return go(S, 'reveal', t);
      case 'reveal': return afterReveal(S, t);
      case 'swap': return nextSwap(S, t);
      case 'open': return go(S, 'end', t);
    }
  }
  const actors = S => S.phase === 'quiz' || S.phase === 'end' ? S.players.map(p => p.id) : alive(S);
  function tick(S, t, on = () => true) { // regresa true si algo cambió
    if (S.phase === 'lobby' || S.phase === 'end' || S.paused || (S.prac && S.phase === 'gres')) return false; let ch = false;
    if (S.phase === 'talk' && t - S.lastT >= 1000) {
      const dt = Math.min(5, (t - S.lastT) / 1000); S.lastT = t; const d = S.d, by = {}; for (const i in d.room) if (P(S, i)?.alive) (by[d.room[i]] = by[d.room[i]] || []).push(i);
      for (const r in by) for (const i of by[r]) { const s = d.sec[i]; if (!s) continue; if (+r < 0) { s.hall += dt; continue; } const o = by[r].filter(x => x !== i); (s.r = s.r || {})[r] = (s.r[r] || 0) + dt; s.rx = s.rx || {}; o.forEach(x => s.rx[r + '|' + x] = (s.rx[r + '|' + x] || 0) + dt); if (o.length > 1) { s.t3 = s.t3 || {}; o.forEach((x, k) => o.slice(k + 1).forEach(y => { const q = [x, y].sort().join('|'); s.t3[q] = (s.t3[q] || 0) + dt; })); } if (!o.length) s.solo += dt; if (o.length === 1) { s.w2 = s.w2 || {}; s.w2[o[0]] = (s.w2[o[0]] || 0) + dt; } if (o.length >= 2) s.crowd += dt; o.forEach(x => s.w[x] = (s.w[x] || 0) + dt); }
      if (Math.floor(t / 5000) !== Math.floor((t - 1000 * dt) / 5000)) ch = true;
    }
    if (S.phase === 'dinner' && S.cat && t - S.cat.at > 20000) { S.cat = null; ch = true; }
    if (S.phase === 'talk') for (const i in S.d.inv) if (t - S.d.inv[i].at > 25000) { delete S.d.inv[i]; ch = true; }
    if (S.d) { for (const q of S.d.pac) if (q.ok == null && (S.phase !== 'talk' || t - q.at > 30000)) { q.ok = 0; q.vence = 1; ch = true; } const b = S.d.bri.filter(q => t - q.at < 20000); if (b.length !== S.d.bri.length) { S.d.bri = b; ch = true; } }
    if (S.phase === 'dinner' && S.din && mesa(S, t)) ch = true;
    for (const i in S.mis || {}) { const q = S.mis[i]; if (q.done == null && !q.av && !q.fin && P(S, i)?.alive && check(S, i)) { q.av = 1; note(S, i, '🎯', `Misión cumplida: ${q.tx} Tu premio de esta noche: ${{ votos: q.n === 1 ? 'un voto extra' : q.n + ' votos extra', mover: 'pasarle el dinero a alguien si sobrevives a la votación', escudo: 'un escudo', falsa: 'una pista falsa' }[q.sel]}.`); ch = true; } }
    if (S.phase === 'game' && t - S.t0 >= 11000) { const g = S.g;
      if (g.id === 'pulso' && t - (g.pt || 0) > 900) { g.pt = t; ch = true; }
      if (g.id === 'bomba') { const al = alive(S), nx = () => { const mn = Math.min(...al.map(i => g.bm[i] || 0)); g.bo.h = pick(al.filter(i => i !== g.bo.h && (g.bm[i] || 0) === mn).concat(al.length > 1 ? [] : al)) || pick(al.filter(i => i !== g.bo.h)); g.boom = t + 8000 + R(9000); }; if (!g.bo.h || !al.includes(g.bo.h)) { nx(); ch = true; } else if (t >= g.boom) { const x = g.bo.h; g.bm[x] = (g.bm[x] || 0) + 1; g.bo.ex = x; g.bo.r++; nx(); ch = true; } } }
    for (const p of S.players) if (p.bot && bot(S, p.id, t)) ch = true;
    const real = actors(S).filter(i => on(i));
    const all = f => real.length && real.every(f);
    if (S.phase === 'gres' && t - S.t0 > 10000) { const w = S.g.win.filter(i => P(S, i)?.alive && (P(S, i).bot || on(i))); if (w.length && w.every(i => S.gp[i])) { end(S, t); return true; } }
    if (['quiz', 'box', 'dawn', 'gres', 'dinner'].includes(S.phase) && all(i => S.rdy[i] || P(S, i).bot) && S.players.some(p => !p.bot && S.rdy[p.id]) && t - S.t0 > 3000) { end(S, t); return true; }
    if (['game', 'fgame'].includes(S.phase) && all(i => S.g.score[i] != null || S.g.ans[i] != null && C.GAMES[S.g.id].eng) && t - S.t0 > 13000) { end(S, t); return true; }
    if (S.phase === 'salon' && t - S.t0 > 3500 && (S.rdy[S.sal.id] || !P(S, S.sal.id)?.alive || !on(S.sal.id) && t - S.t0 > 12000)) { end(S, t); return true; }
    if (S.phase === 'vote' && real.filter(i => canVote(S, i)).every(i => S.votes[i]) && t - S.t0 > 4000) { end(S, t); return true; }
    if (t >= S.t1) { end(S, t); return true; }
    return ch;
  }
  /* Jugadores de práctica */
  function bot(S, id, t) {
    if (!P(S, id).alive) return false; const s = (t - S.t0) / 1000, L = (S.t1 - S.t0) / 1000, a = alive(S), z = p => Math.random() < p, act = o => apply(S, { from: id, r: S.k, ...o }, t);
    if (S.phase === 'game' && s > 11) { if (S.g.id === 'pulso') { S.g.tp[id] = (S.g.tp[id] || 0) + (z(.75) ? 1 : 0); return false; } if (S.g.id === 'bomba') return S.g.bo.h === id && z(.07) ? act({ k: 'pass', to: pick(a.filter(i => i !== id)) }) : false; }
    switch (S.phase) {
      case 'quiz': case 'box': case 'dawn': case 'gres': if (S.phase === 'gres' && S.g.win.includes(id) && !S.gp[id] && s > 3 && z(.05)) return act({ k: 'manda', to: pick(S.g.win) }); if (!S.rdy[id] && s > 4 && z(.05)) { S.rdy[id] = 1; if (S.phase === 'gres' || S.phase === 'dawn') { const pk = S.items[id]; if (pk.includes('falsa')) act({ k: 'use', it: 'falsa' }); } return true; } return false;
      case 'game': case 'fgame': if (S.g.score[id] == null && S.g.ans[id] == null && (s > 18 && z(.02) || S.prac && s > 12 && S.players.every(q => q.bot || !q.alive || S.g.score[q.id] != null || S.g.ans[q.id] != null))) { if (S.g.id === 'camino') return act({ k: 'roll' }); if (S.g.id === 'subasta') { let r = 100; return act({ k: 'ans', a: S.g.data.map(() => { const b = R(Math.max(1, r)); r -= b; return b; }) }); } if (S.g.id === 'trato') return act({ k: 'ans', a: pick(['c', 'r']) }); if (S.g.id === 'mayoria') return act({ k: 'ans', a: S.g.data.map(() => R(2)) }); if (S.g.id === 'unico') return act({ k: 'ans', a: 1 + R(9) }); if (S.g.id === 'botin') return act({ k: 'ans', a: [R(4), R(4), R(4)] }); if (S.g.id === 'manos') return act({ k: 'ans', a: [0, 0, 0, 0, 0].map(() => R(3)) }); return act({ k: 'score', s: 15 + R(75) }); } return false;
      case 'salon': if (S.sal.id === id && s > 6 && z(.06)) { if (S.offer[id]) return act({ k: 'take', it: pick(S.offer[id]) }); return act({ k: 'dice', d: pick(['pista', 'pista', 'ventaja', 'nada']) }); } return false;
      case 'talk': { const d = S.d, iv = d.inv[id], pc = d.pac.find(q => q.to === id && q.ok == null), r = d.room[id], ju = a.filter(i => i !== id && d.room[i] === r); if (iv && t - iv.at > 3000 && z(.03)) return act({ k: 'invok', n: iv.n, ok: z(.7) }); if (pc && t - pc.at > 3000 && z(.03)) return act({ k: 'pacok', n: pc.n, ok: z(.65) }); if (r >= 0 && z(.0025)) return act({ k: 'inv', to: pick(a) }); if (r >= 0 && ju.length && z(.004)) return act({ k: 'pac', to: pick(ju), q: pick(['no', 'jun']) }); if (z(.012)) return act({ k: 'room', to: pick([-1, ...S.d.open]) }); } if (z(.0015)) return act({ k: 'note', tx: pick(C.NOTES).replaceAll('{X}', nm(S, pick(a.filter(i => i !== id)))) }); return false;
      case 'dinner': { if (S.cat && ![S.cat.by, S.cat.to].includes(id) && z(.02)) return act({ k: 'catok', n: S.cat.n, ok: z(.7) }); if (S.rule && !S.cat && z(.0006)) return act({ k: 'catch', to: pick(a.filter(i => i !== id)) }); const D = S.din, o = a.filter(i => i !== id), br = S.d.bri.find(q => q.to === id); if (br && t - br.at > 2500 && z(.03)) return act({ k: 'brok', n: br.n, ok: z(.8) }); if (D.cur && D.cur.to !== id && D.cur.cr[id] == null && t - D.cur.at > 6000 && z(.025)) return act({ k: 'cre', n: D.cur.n, ok: z(.5) }); if (D.cur?.to === id && t - D.cur.at > 12000 && z(.02)) return act({ k: 'fin' }); if (z(.0022)) return act({ k: 'preg', to: pick(o), i: R(C.PREG.length) }); if (D.c && z(.0015)) return act({ k: 'acus', to: pick(o), i: R(C.ACUS.length) }); if (z(.0015)) return act({ k: 'brin', to: pick(o) }); if (z(.002)) act({ k: 'eyes', e: pick(C.EMO) }); if (z(.006)) return act({ k: 'point', to: pick(a.filter(i => i !== id)) }); if (!S.rdy[id] && s > L * .84 && z(.02)) return act({ k: 'ready' }); return false; }
      case 'vote': { if (S.mvd?.by === id && !S.mvd.to && z(.01)) return act({ k: 'pasa', to: pick(a.filter(i => i !== id)) }); const u = S.items[id].find(i => ['escudo', 'doble', 'espia'].includes(i)); if (u && !S.votes[id] && z(.02)) return act({ k: 'use', it: u }); if (canVote(S, id) && !S.votes[id] && s > 5 && z(.03)) { const tg = targets(S).filter(i => i !== id), pt = S.d.pt[id]; if (tg.length) return act({ k: 'vote', to: tg.includes(pt) && z(.6) ? pt : pick(tg), why: R(C.REASONS.length) }); } return false; }
      case 'swap': if (S.fin.turn === id && s > 12 && z(.02)) { const [x, y] = shuf(a); return act({ k: 'swap', a: z(.75) ? x : null, b: y }); } return false;
    }
    return false;
  }

  function mueve(S, id, to, t) { const d = S.d, fr = d.room[id], en = r => Object.keys(d.room).filter(i => i !== id && d.room[i] === r && P(S, i)?.alive); logD(S, t, { k: 'room', by: id, to, fr, w: to >= 0 ? en(to) : [], lf: fr >= 0 ? en(fr) : [] }); d.room[id] = to; if (to >= 0 && !d.visit[id].includes(to)) d.visit[id].push(to); delete d.inv[id]; }
  /* ── Acciones de los jugadores ── */
  function apply(S, m, t, on = () => true) {
    const id = m.from, p = P(S, id), a = !!p?.alive, boss = id === S.owner || (id === S.hostId && !on(S.owner)), ph = S.phase, clean = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
    if (m.k === 'join') {
      let name = clean(m.name, 12) || 'Jugador'; const av = C.AVS.includes(m.av) ? m.av : C.AVS[0];
      if (p && p.pub !== m.pub) return false; if (p) { if (p.name === name && p.av === av) return false; if (ph !== 'lobby') return false; }
      else if (S.players.length >= 16 || (ph === 'lobby' && S.players.length >= MAXP)) return false;
      let base = name, i = 2; while (S.players.some(q => q.id !== id && plain(q.name) === plain(name))) name = base.slice(0, 10) + ' ' + i++;
      if (p) { p.name = name; p.av = av; } else { S.players.push({ id, name, av, pub: m.pub, alive: ph === 'lobby', late: ph !== 'lobby' }); if (S.inbox) { S.inbox[id] = []; S.items[id] = []; S.pts[id] = 0; } } return true;
    }
    if (!p) return false;
    const drop = x => { const q = P(S, x); if (!q) return false; const was = q.alive; S.gone[x] = q.name; S.players = S.players.filter(r => r.id !== x); if (S.owner === x) S.owner = (S.players.find(r => !r.bot && on(r.id)) || S.players.find(r => !r.bot) || S.players[0])?.id;
      if (!S.players.length || ph === 'lobby' || ph === 'end') return true;
      if (was) { if (S.d) { delete S.d.room[x]; delete S.d.pt[x]; for (const i in S.d.pt) if (S.d.pt[i] === x) delete S.d.pt[i]; } for (const i in S.votes) if (S.votes[i] === x) delete S.votes[i]; delete S.votes[x]; if (S.tied) S.tied = S.tied.filter(i => i !== x); if (S.tied && S.tied.length < 2) S.tied = null; if (S.holder === x) { S.clues = []; newHolder(S); S.mis = S.day && ['dawn', 'game', 'gres', 'salon', 'talk'].includes(ph) ? { [S.holder]: mission(S, S.holder, ph !== 'dawn') } : {}; S.mvd = null; alive(S).forEach(i => note(S, i, '👣', `${q.name} se fue de la partida. Su cofre se repartió otra vez: revisa el tuyo en el bolsillo.`)); } else for (const i in S.mis || {}) { const q = S.mis[i]; if (q.done == null && [q.x, q.y].includes(x)) S.mis = ['dawn', 'game', 'gres', 'salon', 'talk'].includes(ph) ? { [i]: mission(S, i, ph !== 'dawn') } : {}; if (S.mis[i] && S.mis[i] !== q) note(S, i, '📜', `${gname(S, x)} se fue de la partida, así que tu misión cambió: ${S.mis[i].tx}`); }
        if (S.fin) { S.fin.rank = S.fin.rank.filter(i => i !== x); if (S.fin.ord) { const k = S.fin.ord.indexOf(x); S.fin.ord = S.fin.ord.filter(i => i !== x); if (k >= 0 && k < S.fin.step) S.fin.step--; if (S.fin.turn === x) { S.fin.step = Math.min(S.fin.step, S.fin.ord.length - 1); S.fin.turn = S.fin.ord[S.fin.step]; } } } if (S.rv) S.rv.out = S.rv.out.filter(i => i !== x); if (alive(S).length <= 1) end(S, t); } return true; };
    if (m.k === 'leave') return drop(id);
    if (boss) switch (m.k) {
      case 'kick': return m.id !== S.owner && drop(m.id);
      case 'cfg': if (ph !== 'lobby') return false; if (PACE[m.pace]) S.cfg.pace = m.pace; if (typeof m.bible === 'boolean') S.cfg.bible = m.bible; return true;
      case 'bot': { if (ph !== 'lobby' || S.players.length >= MAXP) return false; return addBot(S); }
      case 'prac': if (!C.GAMES[m.g] || m.g === 'quien' || !(ph === 'lobby' || S.prac)) return false; practice(S, m.g, t); return true;
      case 'ya': { const d = 8000 - (t - S.t0); if (!S.prac || ph !== 'game' || S.paused || d < 300) return false; S.t0 -= d; S.t1 -= d; return true; }
      case 'start': if (!['lobby', 'end'].includes(ph) || S.players.length < MINP) return false; start(S, t); return true;
      case 'lobby': if (ph === 'lobby') return false; S.phase = 'lobby'; S.k++; unprac(S); S.players.forEach(q => { q.alive = true; q.late = false; }); return true;
      case 'next': if (m.r !== S.k || ['lobby', 'end'].includes(ph)) return false; if (S.paused) { S.paused = 0; } end(S, t); return true;
      case 'more': if (!S.t1 || ['lobby', 'end', 'reveal', 'open', 'game', 'fgame'].includes(ph)) return false; S.t1 += 30000; return true;
      case 'pause': if (['lobby', 'end'].includes(ph)) return false; if (S.paused) { const g = t - S.paused; S.t0 += g; S.t1 += g; if (S.lastT) S.lastT += g; if (S.din && ph === 'dinner') { S.din.nx += g; if (S.din.sec) S.din.sec += g; if (S.din.cur) { S.din.cur.at += g; S.din.cur.u += g; } } S.paused = 0; } else S.paused = t; return true;
    }
    if (m.r !== S.k) return false;
    switch (m.k) {
      case 'quiz': if (ph !== 'quiz' || !Array.isArray(m.a)) return false; S.q[id] = S.quiz.map((qi, i) => Number.isInteger(m.a[i]) && m.a[i] >= 0 && m.a[i] < C.QUIZ[qi][1].length ? m.a[i] : null); S.rdy[id] = 1; return true;
      case 'ready': if (!a) return false; if (!S.rdy[id] && ph === 'dinner') logD(S, t, { k: 'ready', by: id }); S.rdy[id] = 1; return true;
      case 'score': if (!a || !['game', 'fgame'].includes(ph) || S.g.score[id] != null || C.GAMES[S.g.id].eng) return false; S.g.score[id] = Math.max(0, Math.min(100, +m.s || 0)); return true;
      case 'tap': if (!a || S.paused || ph !== 'game' || S.g.id !== 'pulso' || t - S.t0 < 11000) return false; S.g.tp[id] = (S.g.tp[id] || 0) + Math.max(0, Math.min(24, m.n | 0)); return false;
      case 'pass': { const g = S.g; if (!a || S.paused || ph !== 'game' || g.id !== 'bomba' || g.bo.h !== id || m.to === id || !P(S, m.to)?.alive) return false; g.bo.h = m.to; g.bo.n++; g.ps[id] = (g.ps[id] || 0) + 1; return true; }
      case 'catch': if (!a || ph !== 'dinner' || !S.rule || S.cat || m.to === id || !P(S, m.to)?.alive || (S.cats[id] || 0) >= 3) return false; S.cats[id] = (S.cats[id] || 0) + 1; S.cat = { by: id, to: m.to, at: t, n: R(1e9) }; logD(S, t, { k: 'catch', by: id, to: m.to }); return true;
      case 'catok': { const c = S.cat; if (!a || ph !== 'dinner' || !c || c.n !== m.n || [c.by, c.to].includes(id)) return false; S.cat = null; logD(S, t, { k: 'cat', by: c.by, to: c.to, ok: !!m.ok }); if (m.ok) S.falls[c.to] = (S.falls[c.to] || 0) + 1; return true; }
      case 'roll': { const g = S.g; if (S.paused || !a || ph !== 'game' || g.id !== 'camino' || t - S.t0 < 11000 || g.go.includes(id) || t - (g.rl[id] || 0) < 3600) return false; g.rl[id] = t; const d = 1 + R(6), al = alive(S), cl = x => Math.max(0, Math.min(24, x)); let p = cl(g.pos[id] + d), tx = `${nm(S, id)} sacó ${d}`; const e = g.data[p];
        if (e === '⏩') { p = cl(p + 3); tx += ' y avanzó 3 más'; } if (e === '⏪') { p = cl(p - 3); tx += ' y retrocedió 3'; } if (e === '🎁') { g.rl[id] = 0; tx += ' y vuelve a tirar'; }
        if (e === '🔄') { const o = al.filter(i => i !== id && !g.go.includes(i)).sort((x, y) => g.pos[y] - g.pos[x])[0]; if (o && g.pos[o] !== p) { const z = g.pos[o]; g.pos[o] = p; p = z; tx += ` y cambió de lugar con ${nm(S, o)}`; } }
        g.pos[id] = p; if (p >= 24) { g.go.push(id); g.ans[id] = 1; tx = g.go.length === 1 ? `¡${nm(S, id)} llegó primero!` : `${nm(S, id)} llegó a la meta`; } g.log = tx; return true; }
      case 'ans': if (['camino', 'bomba', 'pulso'].includes(S.g?.id)) return false; if (!a || !['game', 'fgame'].includes(ph) || !C.GAMES[S.g.id].eng) return false; S.g.ans[id] = m.a; return true;
      case 'room': { if (!a || ph !== 'talk') return false; const to = m.to | 0, d = S.d; if (to !== -1 && (!d.open.includes(to) || Object.keys(d.room).filter(i => i !== id && d.room[i] === to && P(S, i)?.alive).length >= d.cap)) return false; if (d.room[id] === to) return false; mueve(S, id, to, t); return true; }
      case 'note': { const tx = clean(m.tx, 110); if (!a || !tx || !['talk', 'dinner', 'gres', 'dawn'].includes(ph) || (S.d.nc[id] || 0) >= (S.ev === 'cartero' ? 3 : 2)) return false; logD(S, t, { k: 'note', by: id, tx }); S.d.nc[id] = (S.d.nc[id] || 0) + 1; S.d.notes.push({ by: id, tx }); return true; }
      case 'manda': if (!a || ph !== 'gres' || S.prac || !S.g.win.includes(id) || !S.g.win.includes(m.to) || !P(S, m.to)?.alive) return false; S.gp[id] = m.to; return true;
      case 'dice': if (ph !== 'salon' || S.sal.id !== id || S.offer[id] || !['pista', 'ventaja', 'nada'].includes(m.d)) return false; S.sal.dice = m.d; S.rdy[id] = 1; return true;
      case 'oir': if (a || ph !== 'talk' || (m.to !== -1 && !S.d.open.includes(m.to))) return false; S.oye[id] = m.to; return true;
      case 'elige': { const q = S.mis[id]; if (!a || !q || q.done != null || !q.op.includes(m.v) || ['vote', 'reveal'].includes(ph)) return false; q.sel = m.v; return true; }
      case 'pasa': if (!a || ph !== 'vote' || S.mvd?.by !== id || (m.to && (m.to === id || !P(S, m.to)?.alive))) return false; S.mvd.to = m.to || null; return true;
      case 'point': if (!a || ph !== 'dinner' || m.to === id || !P(S, m.to)?.alive) return false; if (S.d.pt[id] === m.to) delete S.d.pt[id]; else { S.d.pt[id] = m.to; logD(S, t, { k: 'point', by: id, to: m.to }); } return true;
      case 'eyes': { if (!a || ph !== 'dinner' || !C.EMO.includes(m.e) || S.d.log.filter(e => e.k === 'emo' && e.by === id && t - e.t < 4000).length >= 6 || S.d.log.filter(e => e.k === 'emo' && e.by === id).length >= 50) return false; logD(S, t, { k: 'emo', by: id, e: m.e, to: S.din?.cur?.to || null }); return !!S.mis[id]; }
      case 'inv': { const d = S.d, r = d.room[id]; if (!a || ph !== 'talk' || !(r >= 0) || m.to === id || !P(S, m.to)?.alive || d.room[m.to] === r || d.inv[m.to] || d.log.filter(e => e.k === 'inv' && e.by === id && t - e.t < 12000).length >= 2) return false; d.inv[m.to] = { by: id, r, at: t, n: R(1e9) }; logD(S, t, { k: 'inv', by: id, to: m.to, r }); return true; }
      case 'invok': { const d = S.d, q = d.inv[id]; if (!a || ph !== 'talk' || !q || q.n !== m.n) return false; const lleno = Object.keys(d.room).filter(i => i !== id && d.room[i] === q.r && P(S, i)?.alive).length >= d.cap; delete d.inv[id]; if (m.ok && lleno) { note(S, id, '🚪', 'El salón al que te invitaron ya se llenó.'); return true; } logD(S, t, { k: 'invok', by: q.by, to: id, ok: !!m.ok, r: q.r }); if (m.ok && d.room[id] !== q.r) mueve(S, id, q.r, t); return true; }
      case 'pac': { const d = S.d, r = d.room[id]; if (!a || ph !== 'talk' || !['no', 'jun'].includes(m.q) || m.to === id || !P(S, m.to)?.alive || d.room[m.to] !== r || d.pac.some(q => [q.by, q.to].includes(id) && [q.by, q.to].includes(m.to) && (q.ok == null || q.ok && q.q === m.q)) || d.pac.filter(q => q.by === id).length >= 5) return false; d.pac.push({ n: R(1e9), by: id, to: m.to, q: m.q, ok: null, at: t }); logD(S, t, { k: 'pac', by: id, to: m.to, q: m.q }); return true; }
      case 'pacok': { const q = S.d.pac.find(q => q.n === m.n); if (!a || !q || q.to !== id || q.ok != null) return false; q.ok = m.ok ? 1 : 0; logD(S, t, { k: 'pacok', by: q.by, to: id, q: q.q, ok: !!m.ok }); return true; }
      case 'preg': case 'acus': { const D = S.din, ac = m.k === 'acus'; if (!a || ph !== 'dinner' || m.to === id || !P(S, m.to)?.alive || ac && D.c < 1 || D.q.some(q => q.by === id) || (ac ? D.acu[id] || 0 : D.pre[id] || 0) >= (ac ? 1 : maxPreg(S))) return false; const L = ac ? C.ACUS : C.PREG, tx = Number.isInteger(m.i) && L[m.i] ? L[m.i] : ''; (ac ? D.acu : D.pre)[id] = ((ac ? D.acu : D.pre)[id] || 0) + 1; D.q.push({ k: m.k, by: id, to: m.to, tx }); if (!D.cur && D.nx - t > 4000 && D.q.length === 1 && t - S.t0 > 9000 && !floor(S, t)) D.nx = Math.min(D.nx, t + 2500); return true; }
      case 'cre': { const q = S.din?.cur; if (!a || ph !== 'dinner' || !q || q.n !== m.n || q.to === id || q.cr[id] != null) return false; q.cr[id] = m.ok ? 1 : 0; logD(S, t, { k: 'cre', by: id, to: q.to, ok: !!m.ok }); return true; }
      case 'fin': { const q = S.din?.cur; if (!a || ph !== 'dinner' || !q || q.to !== id || t - q.at < 4000) return false; q.fin = 1; return true; }
      case 'brin': { const d = S.d; if (!a || ph !== 'dinner' || m.to === id || !P(S, m.to)?.alive || d.bri.some(q => q.to === m.to || q.by === id) || d.log.filter(e => e.k === 'brin' && e.by === id).length >= 4) return false; d.bri.push({ n: R(1e9), by: id, to: m.to, at: t }); logD(S, t, { k: 'brin', by: id, to: m.to }); return true; }
      case 'brok': { const d = S.d, q = d.bri.find(q => q.n === m.n); if (!a || !q || q.to !== id) return false; d.bri = d.bri.filter(o => o !== q); logD(S, t, { k: 'brok', by: q.by, to: id, ok: !!m.ok }); if (m.ok) S.din.bl.push([q.by, id]); return true; }
      case 'take': if (!S.offer?.[id]?.includes(m.it)) return false; S.items[id].push(m.it); delete S.offer[id]; return true;
      case 'use': { const it = m.it, pk = S.items?.[id]; if (!a || !pk?.includes(it)) return false; const night = ['escudo', 'doble', 'veto', 'espia'].includes(it); if (night && ph !== 'vote') return false; if (!night && !S.hist.length) return false;
        if (it === 'escudo') { if (S.fx.esc[id]) return false; S.fx.esc[id] = 1; } if (it === 'doble') { if (S.fx.dob[id]) return false; S.fx.dob[id] = 1; } if (it === 'espia') { if (S.fx.esp[id]) return false; S.fx.esp[id] = 1; } if (it === 'veto') { if (m.to === id || !P(S, m.to)?.alive) return false; S.fx.veto[m.to] = 1; }
        if (it === 'falsa') S.falsa = true; if (it === 'pista') giveClue(S, id); pk.splice(pk.indexOf(it), 1); return true; }
      case 'vote': if (ph !== 'vote' || !canVote(S, id) || m.to === id || !targets(S).includes(m.to)) return false; S.votes[id] = m.to; S.why[id] = Number.isInteger(m.why) ? C.REASONS[m.why] || '' : ''; return true;
      case 'ghost': if (a || ph !== 'talk' || !S.gc?.includes(m.c) || (C.GHOST[m.c].x && !P(S, m.t)?.alive)) return false; S.gv[id] = { c: m.c, t: m.t || '' }; return true;
      case 'bet': if (a || ['reveal', 'open', 'end', 'lobby', 'quiz'].includes(ph) || !P(S, m.to)?.alive) return false; S.bet[id] = m.to; return true;
      case 'wish': if (a || p.late || S.wish[id] || S.phase === 'reveal' || !P(S, m.to)?.alive || S.fin) return false; S.wish[id] = m.to; S.items[m.to].push('escudo'); note(S, m.to, '🕊️', 'Alguien que ya salió te dejó un escudo como último deseo.'); return true;
      case 'swap': { if (ph !== 'swap' || S.fin.turn !== id) return false; const al = alive(S); if (m.a && m.b && m.a !== m.b && al.includes(m.a) && al.includes(m.b)) { S.fin.log.push({ by: id, a: m.a, b: m.b }); if (S.holder === m.a) S.holder = m.b; else if (S.holder === m.b) S.holder = m.a; } else S.fin.log.push({ by: id }); nextSwap(S, t); return true; }
    }
    return false;
  }

  /* ¿La voz (y cámara) de x debe llegarle a y? */
  function hears(S, x, y, t) {
    const px = P(S, x), py = P(S, y); if (!px || !py) return false; if (['lobby', 'end', 'open'].includes(S.phase)) return true;
    if (!px.alive) return !py.alive;
    if (S.phase === 'salon' && S.sal && (x === S.sal.id || y === S.sal.id)) return false;
    if (S.phase === 'talk') return (S.d.room[x] ?? -1) === ((py.alive ? S.d.room[y] : S.oye?.[y]) ?? -1);
    if (S.phase === 'game' && S.g?.teams) { const k = S.g.teams.find(g => g.includes(x)); return !py.alive || !!k?.includes(y); }
    if (S.phase === 'dinner' && S.din?.mute?.includes(x) && ((S.paused || t) - S.t0) < 60000) return false; const f = floor(S, t); if (f) return f.ids.includes(x); return true;
  }
  /* ── Lo que puede ver cada quien ── */
  const PUB = ['v', 'code', 'epoch', 'seq', 'k', 'hostId', 'owner', 'phase', 't0', 't1', 'paused', 'day', 'cfg', 'scn', 'players', 'ack', 'rdy', 'gone', 'quiz', 'pot', 'tied', 'ev', 'line', 'immune', 'lastv', 'rule', 'cat', 'falls', 'din', 'say', 'gc', 'prac', 'gp', 'oye'];
  const END = ['holder', 'winner', 'chain', 'hist', 'pts'];
  function pubView(S) {
    const o = {}, end = S.phase === 'end'; for (const k of end ? [...PUB, ...END] : PUB) if (S[k] !== undefined) o[k] = S[k];
    if (S.phase === 'open') o.winner = S.winner;
    o.votes = S.ev === 'abierta' && ['vote', 'reveal'].includes(S.phase) ? S.votes : {};
    if (S.d) { const dark = S.ev === 'apagon', r = {}; for (const i in S.d.room) r[i] = dark ? -2 : S.d.room[i]; o.d = { open: S.d.open, cap: S.d.cap, room: r, pt: S.din?.sec && S.phase === 'dinner' ? {} : S.d.pt, notes: S.d.notes.map(n => S.ev === 'firma' && ['dinner', 'vote', 'reveal'].includes(S.phase) ? n : { tx: n.tx }) }; }
    if (S.g) { const g = S.g, done = !!g.rank, a = {}; for (const i in g.ans) a[i] = done && g.id === 'unico' ? g.ans[i] : 1; o.g = { id: g.id, mode: g.mode, teams: g.teams, day: g.day, fin: g.fin, s: g.s, score: done ? g.score : Object.fromEntries(Object.keys(g.score).map(i => [i, 1])), ans: a, rank: g.rank, win: g.win, data: g.id === 'trato' || done ? null : g.data, ...(g.pos ? { pos: g.pos, go: g.go, log: g.log } : {}), ...(g.tp ? { tp: g.tp } : {}), ...(g.bo ? { bo: g.bo, bm: g.bm } : {}), ...(done && g.sub ? { sub: g.sub } : {}) }; }
    if (S.rv && S.phase === 'reveal') o.rv = { ...S.rv, list: S.rv.list.map(v => S.ev === 'abierta' || v.by === '👻' || v.by === '🏠' ? v : { ...v, by: null }) };
    if (S.fin) o.fin = { rank: S.fin.rank, ord: S.fin.ord, step: S.fin.step, log: ['open', 'end'].includes(S.phase) ? S.fin.log : [], turn: S.fin.turn, ...(['open', 'end'].includes(S.phase) ? { open: S.fin.open, from: S.fin.from } : {}) };
    o.sal = S.sal ? { id: S.sal.id, dice: S.sal.dice } : null;
    if (S.din) { const { cur, tu, ...D } = S.din; o.din = { ...D, cur: cur ? { ...cur, cr: Object.keys(cur.cr).length } : null }; }
    return o;
  }
  const own = (m, id) => m && m[id] !== undefined ? { [id]: m[id] } : {};
  function privView(S, id) {
    const o = { k: S.k, ep: S.epoch, holder: S.holder === id && !['swap', 'open'].includes(S.phase) ? id : null, chk: S.mis?.[id] ? check(S, id) : false, pro: S.mis?.[id] ? prog(S, id) : null };
    for (const k of ['mis', 'items', 'inbox', 'offer', 'votes', 'wish', 'bet', 'gv']) o[k] = own(S[k], id);
    if (S.d) { const my = S.d.room[id], room = {}; if (S.ev === 'apagon' && my !== undefined) for (const i in S.d.room) if (S.d.room[i] === my) room[i] = my; o.d = { nc: own(S.d.nc, id), visit: own(S.d.visit, id), room, inv: own(S.d.inv, id), pac: S.d.pac.filter(q => [q.by, q.to].includes(id)), bri: S.d.bri.filter(q => [q.by, q.to].includes(id)), pt: own(S.d.pt, id) }; if (S.din?.cur) o.cre = S.din.cur.cr[id]; }
    if (S.g) o.g = { env: own(S.g.env, id), det: own(S.g.det, id), ans: own(S.g.ans, id) };
    if (S.sal?.id === id) o.sal = S.sal; if (S.mvd?.by === id) o.mvd = S.mvd;
    if (S.fin) o.from = S.fin.from === id ? id : null;
    return o;
  }
  function compose(pub, pv) { // arma en cada celular su propia versión de la partida
    const S = { ...pub, items: {}, inbox: {}, mis: {}, offer: {}, wish: {}, bet: {}, gv: {} };
    for (const k of ['mis', 'items', 'inbox', 'offer', 'wish', 'bet', 'gv']) S[k] = pv[k] || {};
    S.votes = { ...pub.votes, ...pv.votes }; S.chk = pv.chk; S.pro = pv.pro; S.cre = pv.cre; if (pv.sal) S.sal = pv.sal; S.mvd = pv.mvd || null; if (pub.phase !== 'end') S.holder = pv.holder;
    if (pub.d) S.d = { ...pub.d, nc: pv.d?.nc || {}, visit: pv.d?.visit || {}, room: { ...pub.d.room, ...pv.d?.room }, inv: pv.d?.inv || {}, pac: pv.d?.pac || [], bri: pv.d?.bri || [], pt: { ...pub.d.pt, ...pv.d?.pt } };
    if (pub.g) S.g = { ...pub.g, env: pv.g?.env || {}, det: pv.g?.det || {}, ans: { ...pub.g.ans, ...pv.g?.ans } };
    if (pub.fin) S.fin = { ...pub.fin, from: pv.from ?? pub.fin.from };
    return S;
  }
  /* Llave de respaldo en partes: hacen falta varias personas para juntarla */
  const mul = (a, b) => { let r = 0; while (b) { if (b & 1) r ^= a; a = a << 1 ^ (a & 128 ? 283 : 0); b >>= 1; } return r; }, inv = a => { let r = 1; for (let i = 0; i < 254; i++) r = mul(r, a); return r; };
  function split(key, n, t) { const c = [key, ...Array.from({ length: t - 1 }, () => crypto.getRandomValues(new Uint8Array(key.length)))]; return Array.from({ length: n }, (_, i) => ({ x: i + 1, y: Array.from(key, (_, b) => c.reduceRight((s, q) => mul(s, i + 1) ^ q[b], 0)) })); }
  function join(sh) { return Uint8Array.from(sh[0].y, (_, b) => sh.reduce((s, a) => s ^ mul(a.y[b], sh.reduce((p, z) => z === a ? p : mul(p, mul(z.x, inv(z.x ^ a.x))), 1)), 0)); }

  return { pubView, privView, compose, split, join, outs, room, apply, tick, alive, ghosts, P, nm, check, prog, maxPreg, floor, canVote, targets, hears, revealLen, MINP, MAXP, preds };
})();
if (typeof module !== 'undefined') module.exports = Core;
