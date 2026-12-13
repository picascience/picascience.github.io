'use strict';
/* ===== Moulin Fortune — noyau ===== */
const KEY = 'moulin-fortune:save';
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const pick = a => a[Math.floor(Math.random() * a.length)];

const G = { W: 210, H: 300, SC: 2, cv: null, ctx: null, t: 0, fx: [], txt: [], shake: 0, rooms: [], panel: null, mute: false };

const CUR = [
  { id: 'gold', name: 'Or', c1: '#ffd23f', c2: '#b07800' },
  { id: 'money', name: 'Dollars', c1: '#6ee86f', c2: '#1d7a2a' },
  { id: 'tickets', name: 'Tickets', c1: '#ff86d8', c2: '#a1307e' },
  { id: 'ribbons', name: 'Rubans', c1: '#ff6464', c2: '#9c1d2a' },
  { id: 'stuffing', name: 'Rembourrage', c1: '#c6a4ff', c2: '#6a3fb5' },
];
const CI = id => CUR.findIndex(c => c.id === id);

const GUARD = [
  { name: 'VERMINOUS', title: 'le Rat Mécanique Géant', bribe: 'Pot-de-vin pépite', type: 'rat' },
  { name: 'GORGON', title: 'la Grenouille-Taureau d\'acier', bribe: 'Pot-de-vin dollar', type: 'frog' },
  { name: 'RIMMINGTON', title: 'le Bélier-Roi blindé', bribe: 'Pot-de-vin ticket', type: 'ram' },
  { name: 'HIVEMIND', title: 'le Conglomérat', bribe: 'Pot-de-vin ruban', type: 'hive' },
  { name: 'EXÉCUTEUR', title: 'le Canard-Fatal', bribe: 'Pot-de-vin rembourrage', type: 'duck' },
];

/* ---------- état ---------- */
function fresh(ng = 0, keep) {
  return {
    v: 1, ng, unlocked: 0, cur: 0, done: false,
    c: { gold: 0, money: 0, tickets: 0, ribbons: 0, stuffing: 0 },
    tot: { gold: 0, money: 0, tickets: 0, ribbons: 0, stuffing: 0 },
    up: {}, ach: keep ? keep.ach : {}, best: keep ? keep.best : {},
    st: { throws: 0, hits: 0, scr: 0, balls: 0, merges: 0, pulls: 0, start: Date.now(), play: 0 },
    darts: { trial: 0, boss: 0, marks: 0, markT: 0, bottle: 0, avg: 3, avgG: 1, n: 0, goldGun: false },
    lotto: { stock: [5, 0, 0, 0, 0], rt: [0, 0, 0, 0, 0], best: [0, 0, 0, 0, 0], xp: [0, 0, 0, 0, 0], lv: [0, 0, 0, 0, 0], jack: [0, 0, 0, 0, 0], acT: 0, autoT: 0, sel: 0 },
    pachi: { balls: 10, rt: 0, pegLv: 0, pegXp: 0, dice: 0, avg: 4, autoT: 0, bubT: 0, pokT: 0, maxRoll: [0, 0, 0] },
    sushi: { grid: new Array(20).fill(0), fuel: 3, disc: 0, perf: 0, wheelT: 0, wheelPerm: 0, lucky: false, boostT: 0, autoT: 0, janT: 0 },
    gacha: { tokens: 0, tt: 0, items: {}, autoT: 0, sel: 0 },
    last: Date.now(),
  };
}
let S = fresh();

function save() { if (G.noSave) return; S.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d && d.v === 1) {
      const f = fresh(d.ng);
      for (const k in f) if (d[k] === undefined) d[k] = f[k];
      for (const k of ['c', 'tot', 'st', 'darts', 'lotto', 'pachi', 'sushi', 'gacha']) d[k] = Object.assign(f[k], d[k]);
      S = d; return true;
    }
  } catch (e) { }
  return false;
}

/* ---------- nombres ---------- */
const SUF = ['', 'k', 'M', 'Md', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
function fmt(n) {
  if (!isFinite(n)) return '∞';
  if (n < 0) return '-' + fmt(-n);
  if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1).replace('.0', '') : String(Math.floor(n));
  const e = Math.min(SUF.length - 1, Math.floor(Math.log10(n) / 3));
  const v = n / Math.pow(1000, e);
  return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : Math.floor(v)).toString().replace(/\.?0+$/, '') + SUF[e];
}
function fmtFull(n) { return Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
function fmtT(s) { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + 'h ' : '') + (m ? m + 'min ' : '') + x + 's'; }

/* ---------- son (synthé, pas de musique) ---------- */
let AC = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
const sndLast = {};
function snd(type, p = 1) {
  if (G.mute) return; const a = ac(); if (!a) return;
  const now = a.currentTime; if (sndLast[type] && now - sndLast[type] < 0.035) return; sndLast[type] = now;
  const o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination);
  const env = (v, d) => { g.gain.setValueAtTime(v, now); g.gain.exponentialRampToValueAtTime(0.0008, now + d); o.start(now); o.stop(now + d + 0.02); };
  const noise = (d, v, f) => {
    const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    const s = a.createBufferSource(), fl = a.createBiquadFilter(), gg = a.createGain();
    fl.type = 'bandpass'; fl.frequency.value = f; s.buffer = b; s.connect(fl); fl.connect(gg); gg.connect(a.destination);
    gg.gain.value = v; s.start(now);
  };
  switch (type) {
    case 'throw': noise(0.12, 0.25, 1800); o.disconnect(); break;
    case 'thud': o.type = 'square'; o.frequency.setValueAtTime(140, now); o.frequency.exponentialRampToValueAtTime(60, now + 0.08); env(0.12, 0.09); break;
    case 'coin': o.type = 'square'; o.frequency.setValueAtTime(880 * p, now); o.frequency.setValueAtTime(1320 * p, now + 0.05); env(0.06, 0.16); break;
    case 'bull': o.type = 'square'; o.frequency.setValueAtTime(660 * p, now); o.frequency.setValueAtTime(990 * p, now + 0.06); o.frequency.setValueAtTime(1320 * p, now + 0.12); env(0.08, 0.26); break;
    case 'miss': o.type = 'triangle'; o.frequency.setValueAtTime(300, now); o.frequency.exponentialRampToValueAtTime(90, now + 0.2); env(0.1, 0.22); break;
    case 'scratch': noise(0.05, 0.12, 4200 * p); o.disconnect(); break;
    case 'reveal': o.type = 'square'; o.frequency.setValueAtTime(520 * p, now); o.frequency.exponentialRampToValueAtTime(1040 * p, now + 0.07); env(0.05, 0.1); break;
    case 'peg': o.type = 'sine'; o.frequency.setValueAtTime(1200 + 400 * p, now); env(0.04, 0.06); break;
    case 'bucket': o.type = 'square'; o.frequency.setValueAtTime(400 * p, now); o.frequency.exponentialRampToValueAtTime(800 * p, now + 0.1); env(0.06, 0.14); break;
    case 'pop': o.type = 'sine'; o.frequency.setValueAtTime(300 * p, now); o.frequency.exponentialRampToValueAtTime(900 * p, now + 0.08); env(0.12, 0.12); break;
    case 'buy': o.type = 'square'; o.frequency.setValueAtTime(520, now); o.frequency.setValueAtTime(780, now + 0.06); o.frequency.setValueAtTime(1040, now + 0.12); env(0.07, 0.22); break;
    case 'jack': o.type = 'sawtooth';[523, 659, 784, 1047, 1319].forEach((f, i) => o.frequency.setValueAtTime(f, now + i * 0.08)); env(0.08, 0.6); break;
    case 'boss': o.type = 'sawtooth'; o.frequency.setValueAtTime(90, now); o.frequency.exponentialRampToValueAtTime(40, now + 0.5); env(0.15, 0.55); break;
    case 'gun': o.type = 'square'; o.frequency.setValueAtTime(900, now); o.frequency.exponentialRampToValueAtTime(200, now + 0.04); env(0.03, 0.05); break;
    case 'roll': noise(0.25, 0.2, 900); o.disconnect(); break;
    case 'cap': o.type = 'triangle'; o.frequency.setValueAtTime(200, now); o.frequency.exponentialRampToValueAtTime(700, now + 0.3); env(0.1, 0.32); break;
    default: o.disconnect();
  }
}

/* ---------- particules & textes ---------- */
function burst(x, y, col, n = 6, sp = 60, up = 40) {
  for (let i = 0; i < n; i++) G.fx.push({ x, y, vx: rnd(-sp, sp), vy: rnd(-sp - up, sp * 0.3 - up), l: rnd(0.4, 0.9), c: Array.isArray(col) ? pick(col) : col, s: ri(1, 2), g: 160 });
  if (G.fx.length > 500) G.fx.splice(0, G.fx.length - 500);
}
function nug(x, y, n, ci = 0) { const c = CUR[ci]; burst(x, y, [c.c1, c.c1, c.c2, '#fff'], n, 50, 60); }
function ftxt(x, y, t, col = '#fff', big = false) { G.txt.push({ x, y, t, c: col, l: big ? 1.4 : 0.9, big }); if (G.txt.length > 40) G.txt.shift(); }
function drawFx(ctx, dt) {
  for (let i = G.fx.length - 1; i >= 0; i--) {
    const p = G.fx[i]; p.l -= dt; if (p.l <= 0) { G.fx.splice(i, 1); continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
  }
  ctx.textAlign = 'center';
  for (let i = G.txt.length - 1; i >= 0; i--) {
    const t = G.txt[i]; t.l -= dt; if (t.l <= 0) { G.txt.splice(i, 1); continue; }
    t.y -= (t.big ? 12 : 22) * dt;
    ctx.font = (t.big ? 16 : 8) + 'px Px';
    ctx.globalAlpha = Math.min(1, t.l * 3);
    ctx.fillStyle = '#000'; ctx.fillText(t.t, Math.round(t.x) + 1, Math.round(t.y) + 1);
    ctx.fillStyle = t.c; ctx.fillText(t.t, Math.round(t.x), Math.round(t.y));
    ctx.globalAlpha = 1;
  }
}
function txt(ctx, s, x, y, col = '#fff', size = 8, al = 'center') {
  ctx.font = size + 'px Px'; ctx.textAlign = al;
  ctx.fillStyle = '#000'; ctx.fillText(s, Math.round(x) + 1, Math.round(y) + 1);
  ctx.fillStyle = col; ctx.fillText(s, Math.round(x), Math.round(y));
}
function circ(ctx, x, y, r, col) { if (!(r > 0)) return; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }

/* ---------- icônes de monnaie ---------- */
function drawCurIcon(cv, ci) {
  const c = cv.getContext('2d'), k = CUR[ci]; c.clearRect(0, 0, 12, 12);
  const P = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  if (ci === 0) { P(3, 2, 6, 8, k.c2); P(2, 3, 8, 6, k.c2); P(3, 3, 6, 6, k.c1); P(4, 4, 2, 2, '#fff8c0'); }
  else if (ci === 1) { P(1, 3, 10, 6, k.c2); P(2, 4, 8, 4, k.c1); P(5, 4, 2, 4, k.c2); P(4, 5, 4, 2, k.c2); }
  else if (ci === 2) { P(1, 3, 10, 6, k.c2); P(2, 4, 8, 4, k.c1); P(1, 5, 1, 2, '#000'); P(10, 5, 1, 2, '#000'); P(5, 4, 1, 4, k.c2); }
  else if (ci === 3) { P(4, 1, 4, 5, k.c1); P(3, 2, 6, 3, k.c1); P(5, 5, 2, 2, k.c2); P(3, 6, 2, 5, k.c2); P(7, 6, 2, 5, k.c2); }
  else { P(2, 2, 8, 8, k.c2); P(3, 3, 6, 6, k.c1); P(4, 4, 2, 2, '#fff'); P(6, 6, 1, 1, '#fff'); }
}
function icoHTML(ci) { return `<canvas width="12" height="12" data-ci="${ci}"></canvas>`; }
function paintIcons(root) { root.querySelectorAll('canvas[data-ci]').forEach(cv => drawCurIcon(cv, +cv.dataset.ci)); }

/* ---------- améliorations ---------- */
const UPS = []; const UPI = {};
function U(o) { o.g = o.g || 1; o.max = o.max || 1; o.room = o.room || 0; o.cur = o.cur ?? o.room; UPS.push(o); UPI[o.id] = o; return o; }
const L = id => S.up[id] || 0;
function upCost(u) { return Math.ceil(u.cost * Math.pow(u.g, L(u.id))); }
function upVis(u) { return L(u.id) < u.max && (!u.req || u.req()); }
function buyUp(id) {
  const u = UPI[id]; if (!u || L(id) >= u.max) return false;
  const c = upCost(u), k = CUR[u.cur].id;
  if (S.c[k] < c) return false;
  S.c[k] -= c; S.up[id] = L(id) + 1; snd('buy'); if (u.buy) u.buy(); bumpCur(); return true;
}

/* ---------- multiplicateurs ---------- */
function jackTot() { return S.lotto.jack.reduce((a, b) => a + Math.min(b, 5), 0); }
function allMult() {
  let m = 1 + 0.08 * jackTot();
  m *= 1 + S.pachi.dice / 300;
  m *= S.sushi.lucky ? 2 : 1;
  m *= 1 + 0.05 * S.sushi.wheelPerm;
  m *= Math.pow(1.25, Math.min(4, S.sushi.perf));
  m *= S.sushi.boostT > 0 ? 2 : 1;
  m *= gachaMult('all');
  m *= Math.pow(3, S.ng);
  return m;
}
function mult(cur) { return allMult() * gachaMult(cur) * (G.rooms[CI(cur)].mult ? G.rooms[CI(cur)].mult() : 1); }
function earn(cur, amt) { if (!(amt > 0)) return; S.c[cur] += amt; S.tot[cur] += amt; if (CUR[S.cur].id === cur) bumpCur(); }
let bumpT = 0; function bumpCur() { bumpT = 0.12; }
function bribeCost() { return 1e6 * Math.pow(10, S.ng); }

/* ---------- succès ---------- */
const ACH = [
  ['first', 'Premier lancer', 'Lancer une fléchette'],
  ['bull0', 'Bullseye !', 'Toucher une cible rouge'], ['bull1', 'Super Bullseye !', 'Toucher une cible violette'],
  ['bull2', 'Duper Bullseye !', 'Toucher une cible bleue'], ['bull3', 'Ultra Bullseye !', 'Toucher une cible jaune'],
  ['bull4', 'Turbo Bullseye !', 'Toucher une cible verte'], ['bull5', 'Royal Bullseye !', 'Toucher une cible orange'],
  ['bull6', 'Pinnacle Bullseye !', 'Toucher la cible ultime x20'],
  ['bot1', 'Bouteille d\'espoir', 'Toucher 12 fois la bouteille'], ['bot2', 'Bouteille de métal', 'Toucher 40 fois la bouteille'],
  ['boss', 'Boss terrassé', 'Vaincre une Ombre'], ['trial', 'Épreuvé', 'Faire 40 en Mode Épreuve'],
  ['g0', 'La sortie du rat', 'Payer Verminous'], ['big', 'Gros gain !', 'Gagner 10k$ sur un seul ticket'],
  ['jack', 'JACKPOT !', 'Révéler un jackpot'], ['jack5', '5e JACKPOT !', '5 jackpots d\'une même couleur'],
  ['g1', 'Croâ de sortie', 'Payer Gorgon'], ['trips', 'J\'avais un brelan !', 'Brelan ou mieux au poker'],
  ['dice', 'Lanceur de dés', 'Faire le score max d\'un dé'], ['g2', 'Coup de bélier', 'Payer Rimmington'],
  ['perf', 'Perfecto', 'Cuisiner un plateau Perfecto'], ['lucky', 'Tour chanceux', 'Gagner le x2 de la roue'],
  ['g3', 'Ruban coupé', 'Payer Hivemind'], ['leg', 'Tirage légendaire', 'Obtenir un objet légendaire'],
  ['pearl', 'Tirage nacré', 'Obtenir un objet nacré'], ['esc', 'ÉVADÉ !', 'S\'échapper du Moulin'],
];
function ach(id) { if (S.ach[id]) return; S.ach[id] = 1; const a = ACH.find(x => x[0] === id); if (a) toast('SUCCÈS : ' + a[1], 'blue'); snd('jack'); }

/* ---------- UI ---------- */
let lastToast = '', lastToastT = 0;
function toast(t, cls = '') {
  const now = Date.now(); if (t === lastToast && now - lastToastT < 1500) return; lastToast = t; lastToastT = now;
  const d = document.createElement('div'); d.className = 'toast ' + cls; d.textContent = t; $('#toasts').appendChild(d);
  setTimeout(() => d.remove(), 3300);
  while ($('#toasts').children.length > 4) $('#toasts').firstChild.remove();
}
function modal(html, onOpen) { $('#mBox').innerHTML = html; $('#modal').classList.remove('hidden'); paintIcons($('#mBox')); if (onOpen) onOpen($('#mBox')); }
function closeModal() { $('#modal').classList.add('hidden'); }

/* ---------- gardiens (robots, pixel art) ---------- */
function drawGuard(c, type, s = 1, t = 0) {
  c.save(); c.scale(s, s);
  const P = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const blink = (Math.floor(t * 2) % 7) === 0;
  if (type === 'rat') {
    // queue articulée
    for (let i = 0; i < 6; i++) P(30 + i * 1.5, 30 - i * 3 + Math.sin(t * 3 + i) * 1.5, 3, 3, i % 2 ? '#6b7280' : '#9ca3af');
    P(8, 16, 24, 18, '#4b5563'); P(10, 14, 20, 20, '#6b7280'); P(12, 16, 16, 14, '#9ca3af'); // corps
    P(14, 18, 2, 2, '#374151'); P(24, 18, 2, 2, '#374151'); P(14, 27, 2, 2, '#374151'); P(24, 27, 2, 2, '#374151'); // rivets
    P(4, 8, 10, 10, '#374151'); P(5, 9, 8, 8, '#d1d5db'); P(7, 11, 4, 4, '#f87171'); // oreille gauche (disque)
    P(26, 8, 10, 10, '#374151'); P(27, 9, 8, 8, '#d1d5db'); P(29, 11, 4, 4, '#f87171');
    P(13, 10, 14, 10, '#6b7280'); P(15, 20, 10, 5, '#6b7280'); P(18, 24, 4, 3, '#374151'); // tête + museau
    P(19, 26, 2, 2, '#ef4444');
    if (!blink) { P(15, 13, 3, 3, '#ef4444'); P(22, 13, 3, 3, '#ef4444'); P(16, 13, 1, 1, '#fff'); P(23, 13, 1, 1, '#fff'); } else { P(15, 15, 3, 1, '#ef4444'); P(22, 15, 3, 1, '#ef4444'); }
    P(8, 23, 8, 1, '#fbbf24'); P(24, 23, 8, 1, '#fbbf24'); P(7, 25, 8, 1, '#fbbf24'); P(25, 25, 8, 1, '#fbbf24'); // antennes-moustaches
    P(19, 5, 2, 5, '#9ca3af'); P(18, 3, 4, 3, (Math.floor(t * 3) % 2) ? '#22c55e' : '#14532d');
    P(10, 34, 6, 3, '#374151'); P(24, 34, 6, 3, '#374151');
  } else if (type === 'frog') {
    P(5, 18, 30, 16, '#166534'); P(6, 17, 28, 16, '#15803d'); P(8, 19, 24, 12, '#22c55e');
    P(6, 8, 11, 11, '#14532d'); P(23, 8, 11, 11, '#14532d'); P(8, 10, 7, 7, '#d1d5db'); P(25, 10, 7, 7, '#d1d5db');
    if (!blink) { P(10, 12, 3, 3, '#0ea5e9'); P(27, 12, 3, 3, '#0ea5e9'); }
    P(9, 26, 22, 3, '#0f3d22'); for (let i = 0; i < 5; i++) P(11 + i * 4, 26, 2, 3, '#a3a3a3');
    P(4, 32, 10, 4, '#14532d'); P(26, 32, 10, 4, '#14532d'); P(17, 20, 6, 2, '#fbbf24');
  } else if (type === 'ram') {
    P(11, 12, 18, 22, '#92400e'); P(13, 14, 14, 18, '#b45309'); P(14, 22, 12, 9, '#d97706');
    P(3, 8, 10, 4, '#78716c'); P(2, 11, 4, 10, '#a8a29e'); P(4, 20, 6, 4, '#78716c'); P(7, 16, 4, 4, '#57534e');
    P(27, 8, 10, 4, '#78716c'); P(34, 11, 4, 10, '#a8a29e'); P(30, 20, 6, 4, '#78716c'); P(29, 16, 4, 4, '#57534e');
    P(13, 16, 14, 4, '#1c1917'); if (!blink) { P(15, 17, 3, 2, '#facc15'); P(22, 17, 3, 2, '#facc15'); }
    P(16, 5, 8, 5, '#facc15'); P(15, 7, 2, 3, '#facc15'); P(23, 7, 2, 3, '#facc15'); P(19, 4, 2, 2, '#ef4444'); // couronne
    P(17, 28, 6, 2, '#451a03');
  } else if (type === 'hive') {
    const hx = [[20, 10], [11, 16], [29, 16], [20, 22], [11, 28], [29, 28], [20, 33]];
    hx.forEach(([x, y], i) => { P(x - 5, y - 4, 10, 8, '#7c2d12'); P(x - 4, y - 3, 8, 6, '#c2410c'); const on = (Math.floor(t * 4) + i) % 3 === 0; P(x - 1, y - 1, 3, 3, on ? '#fde047' : '#451a03'); });
    P(19, 2, 2, 5, '#a8a29e');
  } else {
    P(9, 14, 22, 20, '#111827'); P(11, 16, 18, 16, '#1f2937'); P(25, 9, 12, 12, '#111827'); P(26, 10, 10, 10, '#1f2937');
    P(35, 14, 5, 4, '#f59e0b'); P(25, 13, 11, 3, '#000'); if (!blink) P(31, 13, 4, 3, '#ef4444');
    P(5, 18, 6, 10, '#374151'); P(3, 14, 4, 4, '#9ca3af'); P(12, 34, 4, 4, '#f59e0b'); P(22, 34, 4, 4, '#f59e0b');
    P(14, 20, 10, 2, '#4b5563'); P(14, 24, 10, 2, '#4b5563');
  }
  c.restore();
}
