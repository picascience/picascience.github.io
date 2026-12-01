'use strict';
/* NOVA — Essaim stellaire. Assets : Kenney (CC0). */
const $ = s => document.querySelector(s);
const cv = $('#c'), cx = cv.getContext('2d');
let W, H, DPR, Z;
function resize() {
  DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  cv.width = W * DPR | 0; cv.height = H * DPR | 0;
  Z = Math.max(.6, Math.min(1, Math.min(W, H) / 560));
}
addEventListener('resize', resize); resize();
const LS = {
  get(k, d) { try { const v = localStorage.getItem('nova:' + k); return v ? JSON.parse(v) : d } catch (e) { return d } },
  set(k, v) { try { localStorage.setItem('nova:' + k, JSON.stringify(v)) } catch (e) { } }
};
const rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const fmt = t => (t / 60 | 0) + ':' + String(t % 60 | 0).padStart(2, '0');

/* ---------- Images ---------- */
const IMGN = ['playerShip1_blue', 'playerShip2_orange', 'playerShip3_green', 'ufoRed', 'ufoYellow', 'enemyBlack1', 'enemyBlue2', 'enemyGreen3', 'enemyRed4', 'enemyBlack5', 'enemyRed2',
  'meteorBrown_big1', 'meteorGrey_med1', 'meteorBrown_med3', 'laserBlue01', 'laserGreen11', 'fire08', 'powerupRed_shield', 'powerupBlue_bolt', 'powerupYellow_star', 'things_gold',
  'spaceMissiles_004', 'spaceShips_007', 'spaceShips_006', 'spaceShips_004', 'spaceShips_009', 'light_01', 'spark_05', 'circle_05', 'star_04', 'flare_01', 'smoke_04'];
const IMG = {}, FL = {}, GL = {};
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
function tint(img, col, s) {
  s = s || img.width; const c = mk(s, Math.max(1, s * img.height / img.width | 0)), g = c.getContext('2d');
  g.drawImage(img, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c;
}
const glow = col => GL[col] || (GL[col] = tint(IMG.light_01, col, 64));
const loadImgs = () => Promise.all(IMGN.map(n => new Promise(r => { const i = new Image(); i.onload = () => { IMG[n] = i; r() }; i.onerror = r; i.src = 'assets/img/' + n + '.png' })));
function orb(col, r) { // projectile ennemi / cristal pré-rendu
  const s = r * 4, c = mk(s, s), g = c.getContext('2d'), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, '#fff'); gr.addColorStop(.25, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); return c;
}
function gem(col) {
  const c = mk(40, 40), g = c.getContext('2d');
  g.shadowColor = col; g.shadowBlur = 10; g.fillStyle = col;
  g.beginPath(); g.moveTo(20, 6); g.lineTo(30, 20); g.lineTo(20, 34); g.lineTo(10, 20); g.closePath(); g.fill();
  g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(20, 9); g.lineTo(26, 19); g.lineTo(20, 20); g.closePath(); g.fill(); return c;
}
let GEM, EB, EB2;

/* ---------- Audio ---------- */
const AC = new (window.AudioContext || window.webkitAudioContext)();
const master = AC.createGain(); master.connect(AC.destination);
let muted = LS.get('mute', false); master.gain.value = muted ? 0 : .6;
const SFXN = ['laser4', 'powerUp2', 'zap1', 'lowDown', 'spaceTrash1', 'phaseJump1', 'pepSound1', 'phaserUp3', 'threeTone1', 'click_002', 'confirmation_002', 'impactMetal_heavy_000', 'sfx_shieldDown', 'sfx_lose', 'sfx_shieldUp'];
const SFX = {}, lastS = {};
function loadSfx() {
  return Promise.all(SFXN.map(n => fetch('assets/sfx/' + n + '.ogg').then(r => r.arrayBuffer()).then(b => new Promise((res) => AC.decodeAudioData(b, d => { SFX[n] = d; res() }, () => res()))).catch(() => { })));
}
function sfx(n, vol = 1, rate = 1, gap = .05) {
  const b = SFX[n]; if (!b || muted) return; const t = AC.currentTime;
  if (lastS[n] && t - lastS[n] < gap) return; lastS[n] = t;
  const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = rate * (.93 + Math.random() * .14);
  const g = AC.createGain(); g.gain.value = vol; s.connect(g); g.connect(master); s.start();
}
let noiseBuf;
function boom(vol = .5, dur = .6, f = 900) {
  if (muted) return; const t = AC.currentTime;
  if (lastS.boom && t - lastS.boom < .06) return; lastS.boom = t;
  if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate * 1.2, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++)d[i] = Math.random() * 2 - 1 }
  const s = AC.createBufferSource(); s.buffer = noiseBuf; const lp = AC.createBiquadFilter(); lp.type = 'lowpass';
  lp.frequency.setValueAtTime(f, t); lp.frequency.exponentialRampToValueAtTime(60, t + dur);
  const g = AC.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(lp); lp.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
}

/* ---------- Données ---------- */
const SHIPS = [
  { id: 'aube', n: 'Aube', img: 'playerShip1_blue', d: 'Équilibré · Blaster', price: 0, hp: 1, spd: 1, w: 'blaster' },
  { id: 'bastion', n: 'Bastion', img: 'playerShip2_orange', d: '+40 % PV · Orbes', price: 300, hp: 1.4, spd: .9, w: 'orbs' },
  { id: 'eclair', n: 'Éclair', img: 'playerShip3_green', d: '+20 % vitesse · Arc', price: 600, hp: .8, spd: 1.2, w: 'arc' }
];
const SV = {
  speed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6l6 6-6 6M12 6l6 6-6 6"/></svg>',
  magnet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 4v8a6 6 0 0012 0V4M6 8h4M14 8h4"/></svg>',
  cadence: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
  power: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
  armor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>',
  nano: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  zone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.5" opacity=".7"/><circle cx="12" cy="12" r="10" opacity=".4"/></svg>',
  crit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>'
};
const WEAP = {
  blaster: { n: 'Blaster', ic: 'laserBlue01', d: ['Tir automatique vers la cible la plus proche', '+1 tir', '+25 % dégâts', '+1 tir, cadence +20 %', '+1 tir, les tirs transpercent'], evo: 'cadence', en: 'Tempête', ed: '7 tirs perçants en éventail, cadence doublée' },
  missile: { n: 'Missiles', ic: 'spaceMissiles_004', d: ['Missile à tête chercheuse qui explose', '+1 missile', '+20 % dégâts et zone', '+1 missile', '+1 missile, explosion plus large'], evo: 'power', en: 'Essaim', ed: '8 missiles par salve, explosions géantes' },
  orbs: { n: 'Orbes', ic: 'star_04', tint: 1, d: ['2 orbes gravitent autour du vaisseau', '+1 orbe', '+30 % dégâts et vitesse', '+1 orbe', '+1 orbe, rayon plus grand'], evo: 'armor', en: 'Anneau solaire', ed: '8 orbes géants qui ralentissent les ennemis' },
  arc: { n: 'Arc ionique', ic: 'spark_05', tint: 1, d: ['Éclair qui rebondit entre 3 cibles', '+1 rebond, cadence +', '+30 % dégâts', '+1 rebond', '+2 rebonds, cadence +'], evo: 'zone', en: 'Orage', ed: '14 rebonds, foudre quasi continue' },
  nova: { n: 'Onde Nova', ic: 'circle_05', tint: 1, d: ['Onde de choc qui repousse tout', '+15 % rayon', '+30 % dégâts', 'Cadence +20 %', '+rayon, +dégâts'], evo: 'nano', en: 'Supernova', ed: 'Onde immense qui te soigne à chaque pulsation' },
  beam: { n: 'Faisceau', ic: 'laserGreen11', d: ['Rayon rotatif qui balaie autour de toi', '+durée', '+30 % dégâts', '+longueur', '+durée et dégâts'], evo: 'crit', en: 'Double faisceau', ed: 'Deux rayons opposés, longs et dévastateurs' },
  drone: { n: 'Drones', ic: 'ufoYellow', d: ['Un drone allié qui tire à tes côtés', '+cadence', '+1 drone', '+dégâts', '+1 drone'], evo: 'magnet', en: 'Escadrille', ed: '5 drones à tir rapide' }
};
const PASS = {
  speed: { n: 'Réacteur', d: '+8 % vitesse' }, magnet: { n: 'Aimant', d: '+35 % portée de collecte' }, cadence: { n: 'Surcadence', d: '-7 % temps de recharge' },
  power: { n: 'Surcharge', d: '+10 % dégâts' }, armor: { n: 'Blindage', d: '+15 PV max, -1 dégât subi' }, nano: { n: 'Nanobots', d: 'Régénère 0,35 PV/s' },
  zone: { n: 'Amplificateur', d: '+10 % zone d\'effet' }, crit: { n: 'Visée', d: '+6 % coup critique (x2)' }
};
const META = [
  { id: 'hull', n: 'Coque renforcée', d: '+10 PV max', max: 5, base: 60 },
  { id: 'gun', n: 'Canons', d: '+6 % dégâts', max: 5, base: 80 },
  { id: 'eng', n: 'Propulseurs', d: '+4 % vitesse', max: 5, base: 60 },
  { id: 'mag', n: 'Champ magnétique', d: '+12 % collecte', max: 5, base: 50 },
  { id: 'xp', n: 'Analyseur', d: '+6 % XP', max: 5, base: 100 },
  { id: 'rec', n: 'Recyclage', d: '+12 % crédits', max: 5, base: 90 },
  { id: 'rer', n: 'Relances', d: '+1 relance par partie', max: 3, base: 120 },
  { id: 'rev', n: 'Seconde vie', d: 'Ressusciter une fois par partie', max: 1, base: 400 }
];
const ET = { // types d'ennemis
  chaser: { img: 'enemyBlack1', hp: 11, spd: 72, r: 19, dmg: 7, xp: 1, sc: .45 },
  fast: { img: 'enemyBlue2', hp: 8, spd: 125, r: 18, dmg: 6, xp: 1, sc: .4 },
  shooter: { img: 'enemyGreen3', hp: 20, spd: 60, r: 20, dmg: 6, xp: 2, sc: .45, shoot: 1 },
  tank: { img: 'enemyRed4', hp: 70, spd: 44, r: 25, dmg: 12, xp: 4, sc: .6 },
  meteor: { img: 'meteorBrown_big1', hp: 34, spd: 42, r: 28, dmg: 10, xp: 2, sc: .58, spin: 1, split: 1 },
  rock: { img: 'meteorGrey_med1', hp: 8, spd: 70, r: 13, dmg: 5, xp: 1, sc: .6, spin: 1 },
  ufo: { img: 'ufoRed', hp: 34, spd: 85, r: 22, dmg: 9, xp: 3, sc: .5, spin: 1, dash: 1 },
  kami: { img: 'enemyRed2', hp: 16, spd: 95, r: 19, dmg: 16, xp: 2, sc: .45, kami: 1 },
  elite: { img: 'enemyBlack5', hp: 380, spd: 62, r: 32, dmg: 16, xp: 20, sc: .8, elite: 1 }
};
const BOSSES = [
  { img: 'spaceShips_009', n: 'Sentinelle', hp: 1400, sc: .95, r: 44, pat: ['ring', 'aim', 'ring', 'summon'] },
  { img: 'spaceShips_004', n: 'Croiseur', hp: 4300, sc: 1.05, r: 52, pat: ['spiral', 'aim', 'summon', 'ring'] },
  { img: 'spaceShips_006', n: 'Lance', hp: 9500, sc: 1.05, r: 50, pat: ['charge', 'ring', 'charge', 'aim', 'spiral'] },
  { img: 'spaceShips_007', n: 'Vaisseau-mère', hp: 22000, sc: 1.25, r: 84, pat: ['spiral', 'ring', 'summon', 'charge', 'aim'] }
];
const BOSS_EVERY = 150;

/* ---------- Méta ---------- */
let meta = LS.get('meta', { cr: 0, up: {}, ships: ['aube'], ship: 'aube', best: 0, kills: 0, wins: 0 });
const ML = id => meta.up[id] || 0;
const saveMeta = () => LS.set('meta', meta);

/* ---------- État ---------- */
let G = null, P = null, cam = { x: 0, y: 0 }, state = 'title', joy = null, keys = {};
let enemies = [], shots = [], ebul = [], gems = [], picks = [], parts = [], texts = [], fx = [];
function stats() { // recalcul des stats du joueur
  const s = SHIPS.find(s => s.id === meta.ship) || SHIPS[0], pl = id => G.pas[id] || 0;
  const mhp = Math.round((100 + ML('hull') * 10) * s.hp + pl('armor') * 15);
  Object.assign(P, {
    mhp, spd: 190 * s.spd * (1 + ML('eng') * .04 + pl('speed') * .08), mag: 95 * (1 + ML('mag') * .12 + pl('magnet') * .35),
    cd: Math.pow(.93, pl('cadence')), dmg: (1 + ML('gun') * .06 + pl('power') * .1), area: 1 + pl('zone') * .1, crit: .04 + pl('crit') * .06,
    regen: pl('nano') * .35, armor: pl('armor'), xpm: 1 + ML('xp') * .06
  });
  P.hp = Math.min(P.hp, P.mhp);
}
function newGame() {
  const s = SHIPS.find(s => s.id === meta.ship) || SHIPS[0];
  enemies = []; shots = []; ebul = []; gems = []; picks = []; parts = []; texts = []; fx = [];
  G = { t: 0, lvl: 1, xp: 0, next: 6, kills: 0, coins: 0, wep: {}, evo: {}, pas: {}, cd: {}, spawnAcc: 0, boss: null, bossN: 0, nextElite: 100, events: {}, rer: 1 + ML('rer'), rev: ML('rev'), ts: 1, slow: 0, shake: 0, pend: 0, won: false, endless: false, orbA: 0, beamA: 0, beamT: 0, drones: [] };
  P = { x: 0, y: 0, vx: 0, vy: 0, hp: 1, r: 15, inv: 0, a: -Math.PI / 2, img: s.img };
  G.wep[s.w] = 1; stats(); P.hp = P.mhp; cam.x = 0; cam.y = 0;
}

/* ---------- Grille spatiale ---------- */
const CELL = 90; const grid = new Map();
const gk = (x, y) => ((x + 32768) * 65536) + (y + 32768);
function buildGrid() {
  grid.clear();
  for (const e of enemies) { if (e.dead) continue; const k = gk(Math.floor(e.x / CELL), Math.floor(e.y / CELL)); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(e) }
}
function near(x, y, r, cb) {
  const x0 = Math.floor((x - r) / CELL), x1 = Math.floor((x + r) / CELL), y0 = Math.floor((y - r) / CELL), y1 = Math.floor((y + r) / CELL);
  for (let i = x0; i <= x1; i++)for (let j = y0; j <= y1; j++) { const a = grid.get(gk(i, j)); if (a) for (const e of a) if (!e.dead && cb(e) === false) return }
}
function nearest(x, y, maxR, skip) {
  let best = null, bd = maxR * maxR;
  for (const e of enemies) { if (e.dead || (skip && skip.has(e))) continue; const dx = e.x - x, dy = e.y - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = e } }
  return best;
}

/* ---------- Effets ---------- */
function part(x, y, vx, vy, life, sz, col, img, drag = 2.5) { if (parts.length > 650) parts.shift(); parts.push({ x, y, vx, vy, life, ml: life, sz, img: img || glow(col), drag }) }
function burst(x, y, col, n, sp = 200, sz = 22, life = .5) {
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = Math.random() * sp; part(x, y, Math.cos(a) * v, Math.sin(a) * v, life * rnd(.6, 1.2), sz * rnd(.5, 1.2), col) }
}
function explode(x, y, size, col = '#fb923c') {
  burst(x, y, col, 8 + size * 10 | 0, 120 + size * 160, 20 + size * 12, .45 + size * .2);
  burst(x, y, '#fff7d6', 3 + size * 3 | 0, 60, 30 + size * 30, .25);
  for (let i = 0; i < 2 + size * 3; i++) { const a = Math.random() * TAU, v = rnd(20, 70); part(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(.6, 1.1), rnd(30, 50) * (.6 + size), null, SMOKE, 1.5) }
  fx.push({ k: 'ring', x, y, r: 6, mr: 40 + size * 70, life: .35, ml: .35, col: col });
}
let SMOKE;
function txt(x, y, s, col, big) { if (texts.length > 45) texts.shift(); texts.push({ x: x + rnd(-8, 8), y, s, col, life: .7, big }) }
function banner(t, s) { const b = $('#ban'); b.innerHTML = t + (s ? '<small>' + s + '</small>' : ''); b.classList.add('on'); clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.remove('on'), 2400) }
const shake = v => G.shake = Math.max(G.shake, v);

/* ---------- Ennemis ---------- */
function hpMul() { const m = G.t / 60; return 1 + m * .45 + m * m * .06 }
function spawn(k, x, y, o) {
  const d = ET[k]; const m = hpMul() * (G.endless ? 1.6 : 1);
  const e = { k, x, y, vx: 0, vy: 0, hp: d.hp * m, mhp: d.hp * m, r: d.r, spd: d.spd * rnd(.9, 1.1), dmg: d.dmg, xp: d.xp, img: d.img, sc: d.sc, a: 0, flash: 0, oh: 0, bt: 0, cd: rnd(1, 3), sa: rnd(-2, 2), d };
  if (o) Object.assign(e, o); enemies.push(e); return e;
}
function edgePos(extra = 80) {
  const a = Math.random() * TAU, R = Math.hypot(W, H) / 2 / Z + extra;
  return [P.x + Math.cos(a) * R, P.y + Math.sin(a) * R];
}
function pickType() {
  const t = G.t, w = [['chaser', 6], ['meteor', 2]];
  if (t > 50) w.push(['fast', 3]); if (t > 90) w.push(['shooter', 2]); if (t > 120) w.push(['tank', 2]);
  if (t > 200) w.push(['ufo', 2]); if (t > 250) w.push(['kami', 2.5]); if (t > 400) w.push(['tank', 2], ['ufo', 1]);
  let s = 0; for (const x of w) s += x[1]; let r = Math.random() * s; for (const x of w) { r -= x[1]; if (r <= 0) return x[0] } return 'chaser';
}
function director(dt) {
  const t = G.t; let rate = .9 + t * .013 + Math.pow(t / 210, 2);
  if (G.boss) rate *= .35; if (G.endless) rate *= 1.4;
  G.spawnAcc += rate * dt;
  while (G.spawnAcc > 1) { G.spawnAcc--; if (enemies.length < 320) { const [x, y] = edgePos(); spawn(pickType(), x, y) } }
  if (t > G.nextElite && !G.boss) { G.nextElite += 55; const [x, y] = edgePos(); spawn('elite', x, y); }
  const ev = (at, f) => { if (t >= at && !G.events[at]) { G.events[at] = 1; f() } };
  ev(75, () => { banner('Encerclement', 'Ils arrivent de partout'); ring('chaser', 30, 430) });
  ev(205, () => { banner('Pluie de météores'); storm(34) });
  ev(340, () => { banner('Encerclement lourd'); ring('tank', 18, 450); ring('fast', 24, 520) });
  ev(400, () => { banner('Pluie de météores'); storm(46) });
  ev(530, () => { banner('Dernière vague', 'Tiens bon'); ring('kami', 26, 460); ring('chaser', 34, 540) });
  // boss
  const bt = (G.bossN + 1) * BOSS_EVERY;
  if (!G.boss && t >= bt && (G.endless || G.bossN < BOSSES.length)) spawnBoss();
}
function ring(k, n, R) { for (let i = 0; i < n; i++) { const a = i / n * TAU; spawn(k, P.x + Math.cos(a) * R, P.y + Math.sin(a) * R) } }
function storm(n) {
  const a = Math.random() * TAU, dx = Math.cos(a), dy = Math.sin(a), R = Math.hypot(W, H) / 2 / Z + 120;
  for (let i = 0; i < n; i++) {
    const off = rnd(-1, 1) * R, back = rnd(0, 700);
    const x = P.x - dx * (R + back) - dy * off, y = P.y - dy * (R + back) + dx * off;
    spawn(Math.random() < .3 ? 'meteor' : 'rock', x, y, { line: [dx, dy], spd: rnd(150, 220), life: 14 });
  }
}
function spawnBoss() {
  const i = G.bossN % BOSSES.length, b = BOSSES[i], tier = G.bossN + 1, m = G.endless ? 22000 / b.hp * Math.pow(1.5, G.bossN - 3) : 1;
  const [x, y] = edgePos(-40);
  const e = spawn('elite', x, y, { boss: b, hp: b.hp * m, mhp: b.hp * m, r: b.r, img: b.img, sc: b.sc, spd: 135, dmg: 22, xp: 0, pi: 0, pt: 3.2, st: 0, sa: 0, tier, down: 1 });
  G.boss = e; banner(b.n, 'Boss ' + tier + (G.endless ? ' · infini' : ' / 4')); sfx('threeTone1', .9, .7); boom(.5, 1.2, 300); shake(10);
  $('#bn').textContent = b.n; $('#boss').classList.add('on');
}
function efire(x, y, a, sp, r = 7, img) { if (ebul.length > 500) return; ebul.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r, life: 7, img: img || EB, dmg: 11 + G.t / 60 }) }
function bossAI(e, dt) {
  const b = e.boss, dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
  const pat = b.pat[e.pi % b.pat.length]; e.pt -= dt; e.st -= dt;
  if (d > 800 && !(e.charging > 0)) { const [x, y] = edgePos(-60); e.x = x; e.y = y; e.vx = e.vy = 0; burst(x, y, '#ef4444', 20, 200, 30, .5) }
  if (e.charging > 0) { // ruée
    e.charging -= dt; if (e.charging <= 0 && e.tele) { e.tele = 0; e.vx = Math.cos(e.ca) * 820; e.vy = Math.sin(e.ca) * 820; e.charging = .55; sfx('phaserUp3', .6, .6) }
    e.a = e.ca; return;
  }
  const want = pat === 'charge' ? 300 : 250, tang = d > want ? 1 : -.6;
  e.vx += (dx / d * tang * e.spd - dy / d * e.spd * .7 - e.vx) * dt * 2; e.vy += (dy / d * tang * e.spd + dx / d * e.spd * .7 - e.vy) * dt * 2;
  e.a = ang;
  if (pat === 'ring' && e.st <= 0) { e.st = .95; const n = 16 + e.tier * 4, o = Math.random(); for (let i = 0; i < n; i++)efire(e.x, e.y, o + i / n * TAU, 150 + e.tier * 10); sfx('zap1', .4, .6) }
  if (pat === 'aim' && e.st <= 0) { e.st = .55; for (let i = -2; i <= 2; i++)efire(e.x, e.y, ang + i * .16, 230 + e.tier * 15, 7, EB2); sfx('laser4', .3, .6) }
  if (pat === 'spiral' && e.st <= 0) { e.st = .075; e.sa += .33; const arms = e.tier >= 4 ? 3 : 2; for (let i = 0; i < arms; i++)efire(e.x, e.y, e.sa + i * TAU / arms, 160) }
  if (pat === 'summon' && e.st <= 0) { e.st = 9; for (let i = 0; i < 6 + e.tier * 2; i++) { const a = i / (6 + e.tier * 2) * TAU; spawn(e.tier > 2 ? 'kami' : 'chaser', e.x + Math.cos(a) * 90, e.y + Math.sin(a) * 90) } sfx('phaseJump1', .6, .7) }
  if (pat === 'charge' && e.st <= 0) { e.st = 1.9; e.tele = 1; e.charging = .75; e.ca = ang; e.vx *= .2; e.vy *= .2 }
  if (e.pt <= 0) { e.pi++; e.pt = 3.4; e.st = .4 }
}
function updEnemies(dt) {
  for (const e of enemies) {
    if (e.dead) continue;
    e.flash -= dt; e.oh -= dt; e.bt -= dt;
    if (e.d.spin) e.a += e.sa * dt;
    if (e.boss) { bossAI(e, dt); e.vx *= e.charging > 0 && !e.tele ? 1 : .985; }
    else if (e.line) { e.vx = e.line[0] * e.spd; e.vy = e.line[1] * e.spd; e.life -= dt; if (e.life < 0) { e.dead = 1; continue } }
    else {
      const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1;
      let sp = e.spd * (e.slow > 0 ? .5 : 1); e.slow -= dt;
      let tx = dx / d, ty = dy / d;
      if (e.d.shoot) { if (d < 230) { tx = -tx * .6; ty = -ty * .6 } e.cd -= dt; if (e.cd <= 0 && d < 420) { e.cd = 2.6; efire(e.x, e.y, Math.atan2(dy, dx), 190, 6, EB2) } }
      if (e.d.dash) { e.cd -= dt; if (e.cd <= 0) { e.cd = rnd(2.5, 4); e.vx = tx * 420; e.vy = ty * 420 } }
      if (e.d.kami) sp *= 1 + Math.max(0, 1 - d / 300) * 1.6;
      e.vx += (tx * sp - e.vx) * Math.min(1, dt * 3); e.vy += (ty * sp - e.vy) * Math.min(1, dt * 3);
      if (!e.d.spin) e.a = Math.atan2(e.vy, e.vx);
      if (d > 1500) { const [x, y] = edgePos(); e.x = x; e.y = y }
    }
    e.x += e.vx * dt; e.y += e.vy * dt;
  }
  // séparation douce
  for (const e of enemies) {
    if (e.dead || e.boss || e.line) continue;
    near(e.x, e.y, e.r * 2, o => {
      if (o === e || o.boss) return; const dx = e.x - o.x, dy = e.y - o.y, rr = e.r + o.r, d2 = dx * dx + dy * dy;
      if (d2 < rr * rr && d2 > .01) { const d = Math.sqrt(d2), p = (rr - d) / rr * 40 * dt * 6; e.x += dx / d * p; e.y += dy / d * p }
    });
  }
}
function hit(e, d, kx, ky, noText) {
  if (e.dead) return;
  const crit = Math.random() < P.crit; d *= P.dmg * (crit ? 2 : 1);
  e.hp -= d; e.flash = .07;
  if (kx && !e.boss && !e.d.elite) { e.vx += kx; e.vy += ky }
  if (!noText || crit) txt(e.x, e.y - e.r, Math.round(d), crit ? '#fde68a' : '#fff', crit);
  if (e.boss) $('#bf').style.width = Math.max(0, e.hp / e.mhp * 100) + '%';
  if (e.hp <= 0) kill(e);
}
function drop(x, y, v) { // cristaux
  if (gems.length > 380) { let g = gems[(Math.random() * gems.length) | 0]; g.v += v; return }
  gems.push({ x: x + rnd(-6, 6), y: y + rnd(-6, 6), v, fly: 0 });
}
function kill(e) {
  e.dead = 1; G.kills++;
  const big = e.boss ? 3 : e.d.elite ? 1.4 : e.k === 'tank' || e.k === 'meteor' ? .8 : .45;
  explode(e.x, e.y, big, e.k.includes('meteor') || e.k === 'rock' ? '#d6a46c' : e.k === 'fast' ? '#38bdf8' : e.k === 'shooter' ? '#4ade80' : '#fb923c');
  if (e.d.kami) { burst(e.x, e.y, '#ef4444', 14, 220, 26, .4); if (Math.hypot(P.x - e.x, P.y - e.y) < 70) hurt(e.dmg) }
  if (big >= .8) boom(.25 * big, .4 + big * .2); else sfx('spaceTrash1', .22, 1.3, .03);
  if (e.d.split && !e.boss) for (let i = 0; i < 3; i++) spawn('rock', e.x + rnd(-15, 15), e.y + rnd(-15, 15), { vx: rnd(-160, 160), vy: rnd(-160, 160) });
  if (e.xp) drop(e.x, e.y, e.xp * (1 + G.t / 200));
  if (e.d.elite && !e.boss) { for (let i = 0; i < 8; i++) picks.push({ k: 'coin', x: e.x + rnd(-30, 30), y: e.y + rnd(-30, 30) }); picks.push({ k: Math.random() < .5 ? 'heal' : 'magnet', x: e.x, y: e.y }); shake(6) }
  else if (Math.random() < .045) picks.push({ k: 'coin', x: e.x, y: e.y });
  else if (Math.random() < .006) picks.push({ k: ['heal', 'magnet', 'bomb'][(Math.random() * 3) | 0], x: e.x, y: e.y });
  if (e.boss) bossDown(e);
}
function bossDown(e) {
  G.boss = null; G.bossN++; $('#boss').classList.remove('on'); G.slow = 1.1; shake(22); boom(.9, 1.8, 500); sfx('impactMetal_heavy_000', 1, .6);
  for (let i = 0; i < 5; i++) setTimeout(() => explode(e.x + rnd(-70, 70), e.y + rnd(-70, 70), 1.6, ['#fde68a', '#f472b6', '#67e8f9'][i % 3]), i * 140);
  for (let i = 0; i < 25 + e.tier * 10; i++) picks.push({ k: 'coin', x: e.x + rnd(-80, 80), y: e.y + rnd(-80, 80) });
  for (let i = 0; i < 12; i++) drop(e.x + rnd(-60, 60), e.y + rnd(-60, 60), 6 + e.tier * 4);
  picks.push({ k: 'chest', x: e.x, y: e.y });
  ebul.length = 0;
  if (e.tier === BOSSES.length && !G.endless && !G.won) { G.won = true; setTimeout(() => endGame(true), 2600) }
}

/* ---------- Joueur ---------- */
function hurt(d) {
  if (P.inv > 0 || state !== 'play') return;
  d = Math.max(1, d - P.armor); P.hp -= d; P.inv = .6; shake(7); sfx('sfx_shieldDown', .5, 1, .1);
  burst(P.x, P.y, '#ef4444', 10, 160, 20, .35); flashScreen('rgba(239,68,68,.25)');
  if (P.hp <= 0) { P.hp = 0; explode(P.x, P.y, 2, '#67e8f9'); boom(.8, 1.5, 600); sfx('sfx_lose', .7); state = 'dying'; setTimeout(() => endGame(false), 1400) }
}
let flashC = null, flashT = 0;
function flashScreen(c, t = .18) { flashC = c; flashT = t }
function updPlayer(dt) {
  let mx = 0, my = 0;
  if (joy && joy.on) { const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy); if (d > 4) { const k = Math.min(1, d / 55); mx = dx / d * k; my = dy / d * k } }
  if (keys.ArrowLeft || keys.KeyA || keys.KeyQ) mx -= 1; if (keys.ArrowRight || keys.KeyD) mx += 1;
  if (keys.ArrowUp || keys.KeyW || keys.KeyZ) my -= 1; if (keys.ArrowDown || keys.KeyS) my += 1;
  const m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m }
  P.vx += (mx * P.spd - P.vx) * Math.min(1, dt * 10); P.vy += (my * P.spd - P.vy) * Math.min(1, dt * 10);
  P.x += P.vx * dt; P.y += P.vy * dt;
  if (m > .1) { const ta = Math.atan2(my, mx); let da = ta - P.a; da = Math.atan2(Math.sin(da), Math.cos(da)); P.a += da * Math.min(1, dt * 12) }
  P.inv -= dt; if (P.regen) P.hp = Math.min(P.mhp, P.hp + P.regen * dt);
  if (Math.hypot(P.vx, P.vy) > 40 && Math.random() < .7) { const ba = P.a + Math.PI; part(P.x + Math.cos(ba) * 18, P.y + Math.sin(ba) * 18, Math.cos(ba) * 80 + rnd(-20, 20), Math.sin(ba) * 80 + rnd(-20, 20), .3, 14, '#67e8f9') }
  // contact
  near(P.x, P.y, 90, e => { const dx = e.x - P.x, dy = e.y - P.y; if (dx * dx + dy * dy < (e.r + P.r) * (e.r + P.r) * .8) hurt(e.dmg * (.7 + Math.min(G.t, 600) / 1000)) });
  for (const b of ebul) { const dx = b.x - P.x, dy = b.y - P.y; if (dx * dx + dy * dy < (b.r + P.r - 4) ** 2) { b.life = 0; hurt(b.dmg) } }
  // cristaux & bonus
  const mg = P.mag;
  for (const g of gems) {
    const dx = P.x - g.x, dy = P.y - g.y, d = Math.hypot(dx, dy);
    if (g.fly || d < mg) { g.fly = Math.min(900, (g.fly || 150) + dt * 1400); g.x += dx / d * g.fly * dt; g.y += dy / d * g.fly * dt }
    if (d < 18) { g.dead = 1; gainXP(g.v) }
  }
  gems = gems.filter(g => !g.dead);
  for (const p of picks) {
    const dx = P.x - p.x, dy = P.y - p.y, d = Math.hypot(dx, dy);
    if (p.k === 'coin' && (d < mg || p.fly)) { p.fly = (p.fly || 200) + dt * 1200; p.x += dx / d * p.fly * dt; p.y += dy / d * p.fly * dt }
    if (d < 26) {
      p.dead = 1;
      if (p.k === 'coin') { G.coins++; sfx('pepSound1', .25, 1.5, .03) }
      if (p.k === 'heal') { P.hp = Math.min(P.mhp, P.hp + 35); txt(P.x, P.y - 30, '+35', '#4ade80', 1); sfx('sfx_shieldUp', .6) }
      if (p.k === 'magnet') { for (const g of gems) g.fly = 200; sfx('phaserUp3', .5); flashScreen('rgba(56,189,248,.2)') }
      if (p.k === 'bomb') { flashScreen('rgba(255,255,255,.7)', .35); shake(14); boom(.8, 1); for (const e of enemies) if (Math.abs(e.x - P.x) < W / Z && Math.abs(e.y - P.y) < H / Z) hit(e, e.boss ? 300 : 9999, 0, 0, 1) }
      if (p.k === 'chest') { G.coins += 20; sfx('confirmation_002', .8); G.pend++; G.chest = 1 }
    }
  }
  picks = picks.filter(p => !p.dead);
}
function gainXP(v) {
  G.xp += v * P.xpm; sfx('pepSound1', .12, 2.2, .045);
  while (G.xp >= G.next) { G.xp -= G.next; G.lvl++; G.next = Math.floor(5 + (G.lvl - 1) * 3.2 + Math.pow(G.lvl, 1.35)); G.pend++ }
}

/* ---------- Armes ---------- */
const WL = id => G.wep[id] || 0;
function cool(id, base, dt) { G.cd[id] = (G.cd[id] || 0) - dt; if (G.cd[id] <= 0) { G.cd[id] = base * P.cd; return true } return false }
function shoot(x, y, a, o) { shots.push(Object.assign({ x, y, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, a, life: .9, r: 6, pierce: 0, hitS: null, img: IMG.laserBlue01, sc: .8, dmg: 10 }, o)) }
function weapons(dt) {
  let l;
  if ((l = WL('blaster'))) {
    const evo = G.evo.blaster;
    if (cool('blaster', evo ? .28 : (l >= 4 ? .48 : .6), dt)) {
      const t = nearest(P.x, P.y, 520);
      if (t) {
        const a = Math.atan2(t.y - P.y, t.x - P.x), n = evo ? 7 : 1 + (l >= 2) + (l >= 4) + (l >= 5), sp = evo ? .13 : .09;
        for (let i = 0; i < n; i++) shoot(P.x, P.y, a + (i - (n - 1) / 2) * sp, { dmg: evo ? 17 : 11 * (l >= 3 ? 1.25 : 1) * (l >= 5 ? 1.15 : 1), pierce: evo ? 2 : l >= 5 ? 1 : 0, sc: evo ? 1 : .8 });
        sfx('laser4', .18, 1.4, .07); part(P.x + Math.cos(a) * 20, P.y + Math.sin(a) * 20, 0, 0, .08, 26, '#67e8f9');
      }
    }
  }
  if ((l = WL('missile'))) {
    const evo = G.evo.missile;
    if (cool('missile', evo ? 1.5 : 2.3, dt)) {
      const n = evo ? 8 : [1, 2, 2, 3, 4][l - 1];
      for (let i = 0; i < n; i++) { const a = P.a + Math.PI + (i - (n - 1) / 2) * .5; shots.push({ k: 'mis', x: P.x, y: P.y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, a, life: 3, r: 8, dmg: (evo ? 44 : 24 * (l >= 3 ? 1.2 : 1)), aoe: (evo ? 95 : 48 + (l >= 3 ? 8 : 0) + (l >= 5 ? 16 : 0)) * P.area, t: null, img: IMG.spaceMissiles_004, sc: .7, spd: 160 }) }
      sfx('phaserUp3', .22, 1.5, .1);
    }
  }
  if ((l = WL('orbs'))) {
    const evo = G.evo.orbs, n = evo ? 8 : [2, 3, 3, 4, 5][l - 1], R = (evo ? 115 : 72 + (l >= 5 ? 14 : 0)) * P.area, dm = evo ? 26 : 9 * (l >= 3 ? 1.3 : 1);
    G.orbA += dt * (evo ? 3.6 : l >= 3 ? 3.4 : 2.7);
    for (let i = 0; i < n; i++) {
      const a = G.orbA + i / n * TAU, x = P.x + Math.cos(a) * R, y = P.y + Math.sin(a) * R, rr = (evo ? 18 : 12) * P.area;
      near(x, y, rr + 40, e => { if (e.oh <= 0) { const dx = e.x - x, dy = e.y - y; if (dx * dx + dy * dy < (rr + e.r) ** 2) { e.oh = .4; if (evo) e.slow = 1.5; hit(e, dm, dx * 3, dy * 3, 1); sfx('click_002', .12, 2, .05) } } });
    }
  }
  if ((l = WL('arc'))) {
    const evo = G.evo.arc;
    if (cool('arc', evo ? .75 : [1.8, 1.6, 1.5, 1.35, 1.1][l - 1], dt)) {
      let n = evo ? 14 : [3, 4, 4, 5, 7][l - 1], from = { x: P.x, y: P.y }, seen = new Set(), dm = evo ? 34 : 15 * (l >= 3 ? 1.3 : 1), pts = [[P.x, P.y]];
      for (let i = 0; i < n; i++) { const t = nearest(from.x, from.y, (i ? 170 : 330) * P.area, seen); if (!t) break; seen.add(t); pts.push([t.x, t.y]); hit(t, dm, 0, 0, 1); burst(t.x, t.y, '#a5f3fc', 4, 120, 14, .25); from = t }
      if (pts.length > 1) { fx.push({ k: 'bolt', pts, life: .18, ml: .18 }); sfx('zap1', .3, 1.2, .08) }
    }
  }
  if ((l = WL('nova'))) {
    const evo = G.evo.nova;
    if (cool('nova', evo ? 2.2 : [3.6, 3.5, 3.3, 2.7, 2.5][l - 1], dt)) {
      const R = (evo ? 300 : 115 + (l >= 2 ? 18 : 0) + (l >= 5 ? 30 : 0)) * P.area, dm = evo ? 60 : 18 * (l >= 3 ? 1.3 : 1) * (l >= 5 ? 1.25 : 1);
      fx.push({ k: 'nova', x: P.x, y: P.y, r: 10, mr: R, life: .4, ml: .4, evo });
      near(P.x, P.y, R, e => { const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; if (d < R + e.r) hit(e, dm, dx / d * 260, dy / d * 260, 1) });
      for (const b of ebul) if (Math.hypot(b.x - P.x, b.y - P.y) < R * .7) b.life = 0;
      if (evo) { P.hp = Math.min(P.mhp, P.hp + 3) }
      sfx('phaseJump1', .35, 1.1, .1);
    }
  }
  if ((l = WL('beam'))) {
    const evo = G.evo.beam;
    G.beamT -= dt;
    if (G.beamT <= -(evo ? 2.2 : 3.6 - l * .25) * P.cd) { G.beamT = evo ? 2.6 : .9 + l * .18; sfx('phaserUp3', .3, .5) }
    if (G.beamT > 0) {
      G.beamA += dt * 2.4; const len = (evo ? 400 : 210 + (l >= 4 ? 60 : 0)) * P.area, dps = evo ? 140 : 46 * (l >= 3 ? 1.3 : 1) * (l >= 5 ? 1.2 : 1);
      for (let k = 0; k < (evo ? 2 : 1); k++) {
        const a = G.beamA + k * Math.PI, ux = Math.cos(a), uy = Math.sin(a);
        near(P.x + ux * len / 2, P.y + uy * len / 2, len / 2 + 40, e => {
          if (e.bt > 0) return; const dx = e.x - P.x, dy = e.y - P.y, along = dx * ux + dy * uy, perp = Math.abs(-dx * uy + dy * ux);
          if (along > 0 && along < len && perp < 14 + e.r) { e.bt = .12; hit(e, dps * .12, 0, 0, 1) }
        });
      }
    }
  }
  if ((l = WL('drone'))) {
    const evo = G.evo.drone, n = evo ? 5 : [1, 1, 2, 2, 3][l - 1];
    while (G.drones.length < n) G.drones.push({ x: P.x, y: P.y, cd: Math.random() });
    G.drones.forEach((d, i) => {
      const a = G.t * 1.3 + i / n * TAU, tx = P.x + Math.cos(a) * 52, ty = P.y + Math.sin(a) * 52;
      d.x += (tx - d.x) * Math.min(1, dt * 6); d.y += (ty - d.y) * Math.min(1, dt * 6); d.cd -= dt;
      if (d.cd <= 0) { const t = nearest(d.x, d.y, 400); if (t) { d.cd = (evo ? .32 : l >= 2 ? .75 : .95) * P.cd; shoot(d.x, d.y, Math.atan2(t.y - d.y, t.x - d.x), { img: IMG.laserGreen11, sc: .6, dmg: evo ? 20 : 8 * (l >= 4 ? 1.4 : 1), vx: 0, vy: 0, spd: 560 }); const s = shots[shots.length - 1], aa = Math.atan2(t.y - d.y, t.x - d.x); s.vx = Math.cos(aa) * 560; s.vy = Math.sin(aa) * 560; s.a = aa } }
    });
  }
}
function updShots(dt) {
  for (const s of shots) {
    s.life -= dt;
    if (s.k === 'mis') {
      if (!s.t || s.t.dead) s.t = nearest(s.x, s.y, 600);
      s.spd = Math.min(560, s.spd + dt * 700);
      if (s.t) { const ta = Math.atan2(s.t.y - s.y, s.t.x - s.x); let da = Math.atan2(Math.sin(ta - s.a), Math.cos(ta - s.a)); s.a += clamp(da, -7 * dt, 7 * dt) }
      s.vx = Math.cos(s.a) * s.spd; s.vy = Math.sin(s.a) * s.spd;
      if (Math.random() < .8) part(s.x - s.vx * .02, s.y - s.vy * .02, rnd(-15, 15), rnd(-15, 15), .35, 14, '#fb923c');
    }
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.life <= 0) { if (s.k === 'mis') misBoom(s); continue }
    near(s.x, s.y, s.r + 40, e => {
      if (s.hitS && s.hitS.has(e)) return; const dx = e.x - s.x, dy = e.y - s.y;
      if (dx * dx + dy * dy < (e.r + s.r) ** 2) {
        if (s.k === 'mis') { misBoom(s); s.life = 0; return false }
        hit(e, s.dmg, s.vx * .06, s.vy * .06); burst(s.x, s.y, '#a5f3fc', 2, 90, 12, .18);
        if (s.pierce-- > 0) { (s.hitS || (s.hitS = new Set())).add(e) } else { s.life = 0; return false }
      }
    });
  }
  shots = shots.filter(s => s.life > 0);
  for (const b of ebul) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt }
  ebul = ebul.filter(b => b.life > 0);
}
function misBoom(s) {
  explode(s.x, s.y, .55, '#fb923c'); sfx('lowDown', .18, 1.6, .06);
  near(s.x, s.y, s.aoe, e => { const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy) || 1; if (d < s.aoe + e.r) hit(e, s.dmg, dx / d * 120, dy / d * 120) });
}

/* ---------- Montée de niveau ---------- */
function offers() {
  const out = [], pool = [];
  const nW = Object.keys(G.wep).length, nP = Object.keys(G.pas).length;
  for (const id in WEAP) { const w = WEAP[id], l = WL(id); if (G.evo[id]) continue; if (l >= 5 && G.pas[w.evo]) out.push({ t: 'evo', id }); else if (l > 0 && l < 5) pool.push({ t: 'w', id, wt: 3 }); else if (!l && nW < 6) pool.push({ t: 'w', id, wt: 2 }) }
  for (const id in PASS) { const l = G.pas[id] || 0; if (l > 0 && l < 5) pool.push({ t: 'p', id, wt: 2 }); else if (!l && nP < 6) pool.push({ t: 'p', id, wt: 1.5 }) }
  while (out.length < 3 && pool.length) { let s = 0; for (const p of pool) s += p.wt; let r = Math.random() * s, i = 0; for (; i < pool.length - 1; i++) { r -= pool[i].wt; if (r <= 0) break } out.push(pool.splice(i, 1)[0]) }
  if (out.length < 3) out.push({ t: 'heal' }); if (out.length < 3) out.push({ t: 'cash' });
  return out.slice(0, G.chest ? 4 : 3);
}
function icon(o) {
  if (o.t === 'p') return SV[o.id];
  if (o.t === 'heal') return SV.nano; if (o.t === 'cash') return '<img src="assets/img/things_gold.png">';
  const w = WEAP[o.id]; return '<img src="assets/img/' + w.ic + '.png"' + (w.tint ? ' style="filter:drop-shadow(0 0 6px #67e8f9) brightness(1.4)"' : '') + '>';
}
function showLevel() {
  state = 'level'; const ch = G.chest; G.chest = 0;
  $('#l-t').textContent = ch ? 'Coffre stellaire' : 'Niveau ' + G.lvl; $('#l-s').textContent = ch ? '4 choix · +20 crédits' : 'Choisis une amélioration';
  const os = offers(), box = $('#cards'); box.innerHTML = '';
  os.forEach(o => {
    const b = document.createElement('button'); b.className = 'card' + (o.t === 'evo' ? ' evo' : '');
    let t, d, tag;
    if (o.t === 'w') { const l = WL(o.id), w = WEAP[o.id]; t = w.n; tag = l ? 'Niv ' + (l + 1) : 'Nouveau'; d = w.d[l] }
    else if (o.t === 'p') { const l = G.pas[o.id] || 0; t = PASS[o.id].n; tag = l ? 'Niv ' + (l + 1) : 'Module'; d = PASS[o.id].d }
    else if (o.t === 'evo') { const w = WEAP[o.id]; t = w.en; tag = 'Évolution'; d = w.ed }
    else if (o.t === 'heal') { t = 'Réparation'; tag = ''; d = 'Restaure 40 PV' } else { t = 'Butin'; tag = ''; d = '+15 crédits' }
    b.innerHTML = '<div class="ic">' + icon(o) + '</div><div><div class="t">' + t + '<em>' + tag + '</em></div><div class="d">' + d + '</div></div>';
    b.onclick = () => pickOffer(o); box.appendChild(b);
  });
  $('#b-reroll').textContent = 'Relancer (' + G.rer + ')'; $('#b-reroll').style.display = G.rer > 0 ? '' : 'none';
  show('o-lvl'); sfx('powerUp2', .55); flashScreen('rgba(167,139,250,.35)', .3);
}
function pickOffer(o) {
  if (o.t === 'w') G.wep[o.id] = WL(o.id) + 1;
  if (o.t === 'p') G.pas[o.id] = (G.pas[o.id] || 0) + 1;
  if (o.t === 'evo') { G.evo[o.id] = 1; G.wep[o.id] = 6; banner(WEAP[o.id].en, 'Évolution débloquée'); shake(10); flashScreen('rgba(253,230,138,.5)', .4) }
  if (o.t === 'heal') P.hp = Math.min(P.mhp, P.hp + 40); if (o.t === 'cash') G.coins += 15;
  const hp0 = P.mhp; stats(); if (P.mhp > hp0) P.hp += P.mhp - hp0;
  sfx('confirmation_002', .5); G.pend--; slots(); hide('o-lvl'); state = 'play';
}

/* ---------- Boucle ---------- */
let lastT = 0, hudT = 0;
function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(.033, (now - lastT) / 1000 || 0); lastT = now;
  if (state === 'play' || state === 'dying') {
    if (G.slow > 0) { G.slow -= dt; dt *= .25 }
    G.t += state === 'play' ? dt : 0;
    if (state === 'play') { director(dt); updPlayer(dt); buildGrid(); weapons(dt) }
    updEnemies(dt); buildGrid(); updShots(dt);
    enemies = enemies.filter(e => !e.dead);
    if (state === 'play' && G.pend > 0 && G.slow <= 0) showLevel();
    cam.x += (P.x - cam.x) * Math.min(1, dt * 8); cam.y += (P.y - cam.y) * Math.min(1, dt * 8);
    G.shake *= Math.pow(.02, dt);
    hudT -= dt; if (hudT <= 0) { hudT = .1; hud() }
  } else if (state === 'title') { cam.x += dt * 40; cam.y -= dt * 25 }
  updFx(dt); draw();
}
function updFx(dt) {
  for (const p of parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k }
  parts = parts.filter(p => p.life > 0);
  for (const t of texts) { t.life -= dt; t.y -= 40 * dt } texts = texts.filter(t => t.life > 0);
  for (const f of fx) f.life -= dt; fx = fx.filter(f => f.life > 0);
  flashT -= dt;
}

/* ---------- Rendu ---------- */
let STARS = [], NEB;
function makeBg() {
  for (let L = 0; L < 3; L++) {
    const s = 512, c = mk(s, s), g = c.getContext('2d'), n = [140, 70, 30][L];
    for (let i = 0; i < n; i++) { const r = [.6, 1, 1.6][L] * rnd(.7, 1.3), x = Math.random() * s, y = Math.random() * s; g.fillStyle = ['#8b87b8', '#d8d4ff', '#ffffff'][L]; g.globalAlpha = rnd(.4, 1); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (L === 2 && Math.random() < .3) { g.globalAlpha = .25; g.fillStyle = '#a5f3fc'; g.beginPath(); g.arc(x, y, r * 3, 0, TAU); g.fill() } }
    STARS.push(cx.createPattern(c, 'repeat'));
  }
  const s = 1024, c = mk(s, s), g = c.getContext('2d');
  const cols = ['rgba(124,58,237,', 'rgba(219,39,119,', 'rgba(14,165,233,', 'rgba(79,70,229,'];
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = rnd(120, 340), col = cols[i % 4];
    for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, col + '.13)'); gr.addColorStop(1, col + '0)'); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2) }
  }
  NEB = cx.createPattern(c, 'repeat');
}
let sx = 0, sy = 0; // décalage de tremblement
function W2S(x, y) { return [((x - cam.x - sx) * Z + W / 2) * DPR, ((y - cam.y - sy) * Z + H / 2) * DPR] }
function spr(img, x, y, a, s, alpha) {
  const k = s * Z * DPR, c = Math.cos(a) * k, n = Math.sin(a) * k, [X, Y] = W2S(x, y);
  cx.setTransform(c, n, -n, c, X, Y); if (alpha !== undefined) cx.globalAlpha = alpha;
  cx.drawImage(img, -img.width / 2, -img.height / 2); if (alpha !== undefined) cx.globalAlpha = 1;
}
const UP = Math.PI / 2;
function draw() {
  const sh = G && G.shake || 0; sx = rnd(-sh, sh); sy = rnd(-sh, sh);
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#070314'; cx.fillRect(0, 0, cv.width, cv.height);
  // fond parallaxe
  const bgL = (pat, f, sc, ts = 512) => { if (!pat) return; const k = DPR * Z * sc; cx.setTransform(k, 0, 0, k, -(cam.x * f) * DPR * Z % (ts * k) - ts * k, -(cam.y * f) * DPR * Z % (ts * k) - ts * k); cx.fillStyle = pat; cx.fillRect(0, 0, cv.width / k + ts * 2 + 50, cv.height / k + ts * 2 + 50) };
  bgL(NEB, .08, 1.6, 1024); bgL(STARS[0], .15, 1); bgL(STARS[1], .35, 1); bgL(STARS[2], .6, 1);
  if (!G) return;
  // cristaux
  const pulse = 1 + Math.sin(performance.now() / 200) * .08;
  for (const g of gems) { const img = g.v < 3 ? GEM[0] : g.v < 12 ? GEM[1] : GEM[2]; spr(img, g.x, g.y, 0, (g.v < 3 ? .55 : g.v < 12 ? .7 : .9) * pulse) }
  for (const p of picks) {
    if (p.k === 'chest') { cx.globalCompositeOperation = 'lighter'; spr(glow('#fde68a'), p.x, p.y, 0, 2.4 * pulse, .8); cx.globalCompositeOperation = 'source-over'; spr(IMG.powerupYellow_star, p.x, p.y, Math.sin(performance.now() / 300) * .2, 1.4) }
    else spr(IMG[{ coin: 'things_gold', heal: 'powerupRed_shield', magnet: 'powerupBlue_bolt', bomb: 'powerupYellow_star' }[p.k]], p.x, p.y, 0, p.k === 'coin' ? .55 : .85);
  }
  // télégraphe de ruée
  for (const e of enemies) if (e.boss && e.tele) {
    const [X, Y] = W2S(e.x, e.y); cx.setTransform(1, 0, 0, 1, 0, 0); cx.strokeStyle = 'rgba(239,68,68,' + (.3 + Math.random() * .4) + ')'; cx.lineWidth = e.r * 2 * Z * DPR * .6;
    cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X + Math.cos(e.ca) * 900 * Z * DPR, Y + Math.sin(e.ca) * 900 * Z * DPR); cx.stroke();
  }
  // ennemis
  const vw = W / 2 / Z + 120, vh = H / 2 / Z + 120;
  for (const e of enemies) {
    if (Math.abs(e.x - cam.x) > vw || Math.abs(e.y - cam.y) > vh) continue;
    const img = IMG[e.img], down = e.boss || e.img.startsWith('enemy');
    const rot = e.d.spin && !e.boss ? e.a : e.a + (down ? -UP : UP);
    if (e.d.elite || e.boss) { cx.globalCompositeOperation = 'lighter'; spr(glow(e.boss ? '#ef4444' : '#a855f7'), e.x, e.y, 0, e.r / 14, .55); cx.globalCompositeOperation = 'source-over' }
    spr(img, e.x, e.y, rot, e.sc);
    if (e.flash > 0) spr(FL[e.img], e.x, e.y, rot, e.sc, .6);
    if (e.slow > 0) spr(glow('#67e8f9'), e.x, e.y, 0, e.r / 22, .35);
  }
  // projectiles ennemis
  cx.globalCompositeOperation = 'lighter';
  for (const b of ebul) spr(b.img, b.x, b.y, 0, 1);
  // tirs joueur
  for (const s of shots) spr(s.img, s.x, s.y, s.a + UP, s.sc);
  cx.globalCompositeOperation = 'source-over';
  // orbes
  if (WL('orbs')) {
    const evo = G.evo.orbs, l = WL('orbs'), n = evo ? 8 : [2, 3, 3, 4, 5][l - 1], R = (evo ? 115 : 72 + (l >= 5 ? 14 : 0)) * P.area;
    cx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const a = G.orbA + i / n * TAU, x = P.x + Math.cos(a) * R, y = P.y + Math.sin(a) * R; spr(glow(evo ? '#fbbf24' : '#38bdf8'), x, y, 0, (evo ? 1.3 : .9) * P.area); spr(tintC('star_04', evo ? '#fde68a' : '#a5f3fc'), x, y, G.orbA * 2, (evo ? .36 : .25) * P.area) }
    cx.globalCompositeOperation = 'source-over';
  }
  // faisceau
  if (WL('beam') && G.beamT > 0) {
    const evo = G.evo.beam, l = WL('beam'), len = (evo ? 400 : 210 + (l >= 4 ? 60 : 0)) * P.area;
    cx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < (evo ? 2 : 1); k++) {
      const a = G.beamA + k * Math.PI, [X, Y] = W2S(P.x, P.y); cx.setTransform(1, 0, 0, 1, 0, 0);
      const ex = X + Math.cos(a) * len * Z * DPR, ey = Y + Math.sin(a) * len * Z * DPR, gr = cx.createLinearGradient(X, Y, ex, ey);
      gr.addColorStop(0, evo ? 'rgba(253,230,138,.95)' : 'rgba(134,239,172,.95)'); gr.addColorStop(1, 'rgba(74,222,128,0)');
      cx.strokeStyle = gr; cx.lineCap = 'round'; cx.lineWidth = (18 + Math.random() * 6) * Z * DPR; cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(ex, ey); cx.stroke();
      cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.lineWidth = 5 * Z * DPR; cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X + (ex - X) * .8, Y + (ey - Y) * .8); cx.stroke();
    }
    cx.globalCompositeOperation = 'source-over';
  }
  // drones
  for (const d of G.drones) spr(IMG.ufoYellow, d.x, d.y, G.t * 4, .26);
  // joueur
  if (state !== 'dying' && state !== 'over') {
    const fl = .8 + Math.random() * .5, ba = P.a + Math.PI;
    spr(IMG.fire08, P.x + Math.cos(ba) * 22, P.y + Math.sin(ba) * 22, P.a + UP, fl * .9);
    cx.globalCompositeOperation = 'lighter'; spr(glow('#38bdf8'), P.x, P.y, 0, 1.5, .35); cx.globalCompositeOperation = 'source-over';
    if (!(P.inv > 0 && (performance.now() / 60 | 0) % 2)) spr(IMG[P.img], P.x, P.y, P.a + UP, .5);
    // barre de vie
    const [X, Y] = W2S(P.x, P.y + 32); cx.setTransform(1, 0, 0, 1, 0, 0); const bw = 44 * DPR, bh = 5 * DPR;
    cx.fillStyle = 'rgba(0,0,0,.5)'; cx.fillRect(X - bw / 2, Y, bw, bh); cx.fillStyle = P.hp / P.mhp < .3 ? '#ef4444' : '#4ade80'; cx.fillRect(X - bw / 2, Y, bw * P.hp / P.mhp, bh);
    // rayon de collecte (discret)
  }
  // effets
  cx.globalCompositeOperation = 'lighter';
  for (const p of parts) { const k = p.life / p.ml; spr(p.img, p.x, p.y, 0, p.sz / 64 * (p.img === SMOKE ? 1 : (.4 + k * .6)), p.img === SMOKE ? k * .35 : k) }
  for (const f of fx) {
    const k = f.life / f.ml; cx.setTransform(1, 0, 0, 1, 0, 0);
    if (f.k === 'ring' || f.k === 'nova') {
      const [X, Y] = W2S(f.x, f.y), r = (f.mr - (f.mr - f.r) * k) * Z * DPR;
      cx.strokeStyle = f.k === 'nova' ? (f.evo ? 'rgba(253,230,138,' + k + ')' : 'rgba(165,243,252,' + k + ')') : f.col; cx.globalAlpha = f.k === 'ring' ? k * .8 : 1;
      cx.lineWidth = (f.k === 'nova' ? 14 : 5) * k * Z * DPR + 1; cx.beginPath(); cx.arc(X, Y, r, 0, TAU); cx.stroke(); cx.globalAlpha = 1;
      if (f.k === 'nova') { cx.fillStyle = f.evo ? 'rgba(253,230,138,' + k * .15 + ')' : 'rgba(103,232,249,' + k * .12 + ')'; cx.fill() }
    } else if (f.k === 'bolt') {
      cx.lineJoin = 'round';
      for (const [w, c] of [[9, 'rgba(103,232,249,' + k * .5 + ')'], [3, 'rgba(255,255,255,' + k + ')']]) {
        cx.strokeStyle = c; cx.lineWidth = w * Z * DPR; cx.beginPath();
        f.pts.forEach((p, i) => {
          const [X, Y] = W2S(p[0], p[1]); if (!i) { cx.moveTo(X, Y); return }
          const [PX, PY] = W2S(f.pts[i - 1][0], f.pts[i - 1][1]);
          for (let s = 1; s <= 4; s++) { const t = s / 4; cx.lineTo(PX + (X - PX) * t + (s < 4 ? rnd(-9, 9) * DPR : 0), PY + (Y - PY) * t + (s < 4 ? rnd(-9, 9) * DPR : 0)) }
        }); cx.stroke();
      }
    }
  }
  cx.globalCompositeOperation = 'source-over';
  // textes de dégâts
  cx.textAlign = 'center';
  for (const t of texts) {
    const [X, Y] = W2S(t.x, t.y); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = Math.min(1, t.life * 3);
    cx.font = '900 ' + ((t.big ? 17 : 12) * DPR) + 'px ui-rounded,-apple-system,sans-serif'; cx.lineWidth = 3 * DPR; cx.strokeStyle = 'rgba(0,0,0,.6)'; cx.strokeText(t.s, X, Y); cx.fillStyle = t.col; cx.fillText(t.s, X, Y);
  }
  cx.globalAlpha = 1;
  // flèche boss hors écran
  if (G.boss) {
    const b = G.boss, dx = b.x - cam.x, dy = b.y - cam.y;
    if (Math.abs(dx) > W / 2 / Z || Math.abs(dy) > H / 2 / Z) {
      const a = Math.atan2(dy, dx), R = Math.min(W, H) / 2 - 40, X = (W / 2 + Math.cos(a) * R) * DPR, Y = (H / 2 + Math.sin(a) * R) * DPR;
      cx.setTransform(Math.cos(a) * DPR, Math.sin(a) * DPR, -Math.sin(a) * DPR, Math.cos(a) * DPR, X, Y); cx.fillStyle = '#ef4444'; cx.beginPath(); cx.moveTo(14, 0); cx.lineTo(-8, -10); cx.lineTo(-8, 10); cx.fill();
    }
  }
  // joystick
  if (joy && joy.on && state === 'play') {
    cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.strokeStyle = 'rgba(255,255,255,.18)'; cx.lineWidth = 2; cx.beginPath(); cx.arc(joy.ox, joy.oy, 55, 0, TAU); cx.stroke();
    let dx = joy.x - joy.ox, dy = joy.y - joy.oy; const d = Math.hypot(dx, dy); if (d > 55) { dx *= 55 / d; dy *= 55 / d }
    cx.fillStyle = 'rgba(255,255,255,.22)'; cx.beginPath(); cx.arc(joy.ox + dx, joy.oy + dy, 22, 0, TAU); cx.fill();
  }
  // flash & vignette
  cx.setTransform(1, 0, 0, 1, 0, 0);
  if (flashT > 0 && flashC) { cx.globalAlpha = Math.min(1, flashT * 5); cx.fillStyle = flashC; cx.fillRect(0, 0, cv.width, cv.height); cx.globalAlpha = 1 }
  if (P && P.hp / P.mhp < .3 && state === 'play') { const gr = cx.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * .3, cv.width / 2, cv.height / 2, cv.height * .75); gr.addColorStop(0, 'rgba(239,68,68,0)'); gr.addColorStop(1, 'rgba(239,68,68,' + (.25 + Math.sin(performance.now() / 150) * .1) + ')'); cx.fillStyle = gr; cx.fillRect(0, 0, cv.width, cv.height) }
}
const TC = {}; const tintC = (n, c) => TC[n + c] || (TC[n + c] = tint(IMG[n], c, 128));

/* ---------- HUD & interface ---------- */
function hud() {
  $('#xpf').style.width = (G.xp / G.next * 100) + '%'; $('#lv').textContent = 'Niv ' + G.lvl;
  $('#tm').textContent = fmt(G.t); $('#kl').textContent = G.kills; $('#cr').textContent = G.coins;
}
function slots() {
  let h = '';
  for (const id in G.wep) h += '<div class="sl' + (G.evo[id] ? ' evo' : '') + '">' + icon({ t: 'w', id }) + '<i>' + (G.evo[id] ? '★' : G.wep[id]) + '</i></div>';
  for (const id in G.pas) h += '<div class="sl" style="color:#c4b5fd">' + SV[id] + '<i>' + G.pas[id] + '</i></div>';
  $('#slots').innerHTML = h;
}
const show = id => $('#' + id).classList.add('on'), hide = id => $('#' + id).classList.remove('on');
function title() {
  state = 'title'; ['o-end', 'o-pause', 'o-hang', 'o-help', 'o-lvl'].forEach(hide); show('o-title');
  $('#hud').classList.remove('on'); $('#pz').classList.remove('on'); $('#boss').classList.remove('on');
  $('#t-cr').textContent = meta.cr; $('#t-best').textContent = fmt(meta.best);
  G = null; enemies = []; P = null;
}
function start() {
  AC.resume(); newGame(); state = 'play'; ['o-title', 'o-end'].forEach(hide);
  $('#hud').classList.add('on'); $('#pz').classList.add('on'); $('#boss').classList.remove('on'); slots(); hud();
  banner('Décollage', 'Survis 10 minutes'); sfx('phaserUp3', .6, .8);
}
function credits() { return Math.round((G.coins + Math.floor(G.t / 6)) * (1 + ML('rec') * .12) * (G.won ? 1.5 : 1)) }
function endGame(win) {
  if (state === 'over') return; state = 'over'; G.slow = 0; $('#boss').classList.remove('on'); $('#pz').classList.remove('on');
  const c = credits() - (G.paid || 0); G.paid = (G.paid || 0) + c; meta.cr += c; meta.best = Math.max(meta.best, G.t); meta.kills += G.kills; if (win) meta.wins++; saveMeta();
  $('#e-t').textContent = win ? 'Victoire !' : 'Vaisseau détruit'; $('#e-s').textContent = win ? 'Le Vaisseau-mère est tombé' : (G.t >= meta.best ? 'Nouveau record !' : 'Record : ' + fmt(meta.best));
  $('#e-time').textContent = fmt(G.t); $('#e-lvl').textContent = G.lvl; $('#e-kill').textContent = G.kills; $('#e-cr').textContent = '+' + c;
  $('#b-rev').style.display = !win && G.rev > 0 ? '' : 'none'; $('#b-cont').style.display = win ? '' : 'none';
  show('o-end'); if (win) { sfx('threeTone1', .8); flashScreen('rgba(253,230,138,.6)', .5) }
}
function hangar() {
  hide('o-title'); show('o-hang'); $('#h-cr').textContent = meta.cr;
  $('#ships').innerHTML = SHIPS.map(s => { const own = meta.ships.includes(s.id); return '<button class="ship' + (meta.ship === s.id ? ' sel' : '') + '" data-s="' + s.id + '"><img src="assets/img/' + s.img + '.png"><b>' + s.n + '</b>' + s.d + (own ? '' : '<div class="p">◉ ' + s.price + '</div>') + '</button>' }).join('');
  $('#ups').innerHTML = META.map(m => { const l = ML(m.id), max = l >= m.max, cost = m.base * (l + 1); return '<button class="up' + (max || cost > meta.cr ? ' no' : '') + '" data-u="' + m.id + '"><div class="x"><b>' + m.n + '</b><div>' + m.d + '</div><div class="pips">' + Array.from({ length: m.max }, (_, i) => '<i' + (i < l ? ' class="on"' : '') + '></i>').join('') + '</div></div><div class="c">' + (max ? 'MAX' : '◉ ' + cost) + '</div></button>' }).join('');
  document.querySelectorAll('.ship').forEach(b => b.onclick = () => {
    const s = SHIPS.find(x => x.id === b.dataset.s);
    if (!meta.ships.includes(s.id)) { if (meta.cr < s.price) { sfx('sfx_shieldDown', .4); return } meta.cr -= s.price; meta.ships.push(s.id); sfx('powerUp2', .6) } else sfx('click_002', .5);
    meta.ship = s.id; saveMeta(); hangar();
  });
  document.querySelectorAll('.up').forEach(b => b.onclick = () => {
    const m = META.find(x => x.id === b.dataset.u), l = ML(m.id), cost = m.base * (l + 1);
    if (l >= m.max || cost > meta.cr) { sfx('sfx_shieldDown', .4); return }
    meta.cr -= cost; meta.up[m.id] = l + 1; saveMeta(); sfx('confirmation_002', .6); hangar();
  });
}
function pause(on) {
  if (on && state === 'play') { state = 'pause'; show('o-pause'); $('#b-snd').textContent = 'Son : ' + (muted ? 'coupé' : 'activé') }
  else if (!on && state === 'pause') { state = 'play'; hide('o-pause'); lastT = performance.now() }
}
$('#b-play').onclick = () => { sfx('click_002'); start() };
$('#b-again').onclick = () => start();
$('#b-menu').onclick = () => title();
$('#b-hang').onclick = () => { AC.resume(); sfx('click_002'); hangar() };
$('#b-hback').onclick = () => { hide('o-hang'); title() };
$('#b-help').onclick = () => { hide('o-title'); show('o-help') };
$('#b-hlback').onclick = () => { hide('o-help'); show('o-title') };
$('#pz').onclick = () => pause(true);
$('#b-resume').onclick = () => pause(false);
$('#b-quit').onclick = () => { hide('o-pause'); state = 'play'; endGame(false) };
$('#b-snd').onclick = () => { muted = !muted; LS.set('mute', muted); master.gain.value = muted ? 0 : .6; $('#b-snd').textContent = 'Son : ' + (muted ? 'coupé' : 'activé') };
$('#b-reroll').onclick = () => { if (G.rer <= 0) return; G.rer--; G.pend++; const c = G.chest; hide('o-lvl'); G.pend--; G.chest = c; showLevel() };
$('#b-rev').onclick = () => { G.rev--; P.hp = P.mhp * .6; P.inv = 2.5; hide('o-end'); state = 'play'; $('#pz').classList.add('on'); if (G.boss) $('#boss').classList.add('on'); flashScreen('rgba(255,255,255,.8)', .4); for (const e of enemies) if (!e.boss && Math.hypot(e.x - P.x, e.y - P.y) < 500) kill(e); ebul.length = 0; sfx('sfx_shieldUp', .8) };
$('#b-cont').onclick = () => { G.endless = true; hide('o-end'); state = 'play'; $('#pz').classList.add('on'); banner('Mode infini', 'Jusqu\'où iras-tu ?') };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true) });
addEventListener('keydown', e => { keys[e.code] = 1; if (e.code === 'Escape' || e.code === 'KeyP') state === 'pause' ? pause(false) : pause(true) });
addEventListener('keyup', e => keys[e.code] = 0);
cv.addEventListener('pointerdown', e => { AC.resume(); joy = { on: 1, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY, id: e.pointerId } });
addEventListener('pointermove', e => { if (joy && joy.on && e.pointerId === joy.id) { joy.x = e.clientX; joy.y = e.clientY; const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy); if (d > 80) { joy.ox = joy.x - dx / d * 80; joy.oy = joy.y - dy / d * 80 } } });
const endJoy = e => { if (joy && e.pointerId === joy.id) joy.on = 0 };
addEventListener('pointerup', endJoy); addEventListener('pointercancel', endJoy);

/* ---------- Démarrage ---------- */
Promise.all([loadImgs(), loadSfx()]).then(() => {
  for (const n of IMGN) if (IMG[n] && IMG[n].width < 200) FL[n] = tint(IMG[n], '#fff');
  GEM = [gem('#38bdf8'), gem('#4ade80'), gem('#f472b6')]; EB = orb('#f43f5e', 8); EB2 = orb('#fb923c', 7);
  SMOKE = tint(IMG.smoke_04, '#6b5b95', 64);
  makeBg(); title();
  cx.font = '900 34px ui-rounded,-apple-system,sans-serif'; cx.fillText('0', -99, -99); cx.font = '900 24px ui-rounded,-apple-system,sans-serif'; cx.fillText('0', -99, -99);
  const l = $('#load'); l.style.opacity = 0; setTimeout(() => l.remove(), 400);
  requestAnimationFrame(loop);
});
