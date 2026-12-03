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
  'spaceMissiles_004', 'spaceShips_007', 'spaceShips_006', 'spaceShips_004', 'spaceShips_009', 'light_01', 'spark_05', 'circle_05', 'star_04', 'flare_01', 'smoke_04',
  'playerShip1_red', 'playerShip2_green', 'playerShip3_red', 'playerShip2_blue', 'enemyBlue4', 'enemyGreen5', 'enemyRed1', 'enemyBlack3', 'enemyBlue5',
  'spaceShips_001', 'spaceShips_002', 'spaceShips_003', 'spaceShips_005', 'spaceShips_008', 'meteorGrey_big2', 'laserRed01', 'laserRed10',
  'powerupGreen_star', 'powerupBlue_shield', 'powerupRed_bolt', 'spaceStation_022', 'shield2'];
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
let GEM, EB, EB2, ICE, EBM, MINE, SAW;

/* ---------- Audio ---------- */
const AC = new (window.AudioContext || window.webkitAudioContext)();
const master = AC.createGain(); master.connect(AC.destination);
let muted = LS.get('mute', false); master.gain.value = muted ? 0 : .6;
const SFXN = ['laser4', 'powerUp2', 'zap1', 'lowDown', 'spaceTrash1', 'phaseJump1', 'pepSound1', 'phaserUp3', 'threeTone1', 'click_002', 'confirmation_002', 'impactMetal_heavy_000', 'sfx_shieldDown', 'sfx_lose', 'sfx_shieldUp',
  'powerUp7', 'phaserDown3', 'twoTone1', 'highUp', 'zapThreeToneUp', 'lowThreeTone'];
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
  { id: 'eclair', n: 'Éclair', img: 'playerShip3_green', d: '+20 % vitesse · Arc', price: 600, hp: .8, spd: 1.2, w: 'arc' },
  { id: 'spectre', n: 'Spectre', img: 'playerShip1_red', d: '+10 % critique · Faisceau', price: 900, hp: .9, spd: 1.05, w: 'beam', crit: .1 },
  { id: 'ruche', n: 'Ruche', img: 'playerShip2_green', d: '+1 drone permanent · Drones', price: 1200, hp: 1.1, spd: .95, w: 'drone', drone: 1 },
  { id: 'comete', n: 'Comète', img: 'playerShip3_red', d: 'Dash 2× plus souvent · Missiles', price: 1500, hp: .9, spd: 1.15, w: 'missile', dash: .5 },
  { id: 'glacier', n: 'Glacier', img: 'playerShip2_blue', d: '+20 % zone · Cryo', price: 2000, hp: 1.2, spd: .95, w: 'frost', area: .2 }
];
const SECT = [
  { n: 'Nébuleuse', c: '#c084fc', neb: ['124,58,237', '219,39,119', '14,165,233', '79,70,229'], hp: 1, cr: 1, bosses: [0, 1, 2, 3], d: 'Là où tout commence' },
  { n: 'Ceinture de glace', c: '#7dd3fc', neb: ['56,189,248', '14,165,233', '165,243,252', '99,102,241'], hp: 1.6, cr: 1.5, bosses: [0, 4, 2, 5], d: 'Comètes, tireurs d\'élite et boucliers' },
  { n: 'Abysse écarlate', c: '#fb7185', neb: ['239,68,68', '190,24,93', '249,115,22', '127,29,29'], hp: 2.4, cr: 2.1, bosses: [4, 1, 2, 6], d: 'Trous noirs, porte-nefs et bombardiers' },
  { n: 'Cœur galactique', c: '#fde68a', neb: ['250,204,21', '168,85,247', '236,72,153', '34,211,238'], hp: 3.4, cr: 3, bosses: [5, 6, 3, 7], d: 'Tout, partout, tout le temps' }
];
const MUT = [
  { id: 'tank', n: 'Blindés', d: 'Ennemis +60 % PV', b: .25 },
  { id: 'fast', n: 'Frénétiques', d: 'Ennemis +25 % vitesse', b: .25 },
  { id: 'swarm', n: 'Essaim', d: '+40 % d\'ennemis', b: .3 },
  { id: 'fragile', n: 'Fragile', d: 'PV max -40 %', b: .35 },
  { id: 'noheal', n: 'Sans réparation', d: 'Aucun soin ramassable, régén ÷2', b: .2 },
  { id: 'gunner', n: 'Tirs croisés', d: 'Tous les ennemis tirent', b: .3 },
  { id: 'rage', n: 'Boss enragés', d: 'Boss +50 % PV, attaques plus rapides', b: .25 },
  { id: 'limit', n: 'Choix limités', d: '1 carte de moins à chaque niveau', b: .2 }
];
const ACH = [
  { id: 'run1', n: 'Premier décollage', d: 'Jouer une partie', r: 50, t: s => s.runs >= 1 },
  { id: 'k1k', n: 'Chasseur', d: '1 000 destructions au total', r: 100, t: s => s.kills >= 1000, p: s => [s.kills, 1000] },
  { id: 'k10k', n: 'Fléau de l\'essaim', d: '10 000 destructions au total', r: 400, t: s => s.kills >= 10000, p: s => [s.kills, 10000] },
  { id: 'k50k', n: 'Trou noir vivant', d: '50 000 destructions au total', r: 1200, t: s => s.kills >= 50000, p: s => [s.kills, 50000] },
  { id: 'b5', n: 'Tombeur de boss', d: 'Vaincre 5 boss', r: 150, t: s => s.bosses >= 5, p: s => [s.bosses, 5] },
  { id: 'b30', n: 'Légende', d: 'Vaincre 30 boss', r: 600, t: s => s.bosses >= 30, p: s => [s.bosses, 30] },
  { id: 's1', n: 'Nébuleuse libérée', d: 'Gagner le secteur 1', r: 200, t: s => s.secW[0] },
  { id: 's2', n: 'Brise-glace', d: 'Gagner le secteur 2', r: 400, t: s => s.secW[1] },
  { id: 's3', n: 'Lumière dans l\'abysse', d: 'Gagner le secteur 3', r: 700, t: s => s.secW[2] },
  { id: 's4', n: 'Cœur conquis', d: 'Gagner le secteur 4', r: 1500, t: s => s.secW[3] },
  { id: 'evo3', n: 'Alchimiste', d: '3 évolutions dans une même partie', r: 250, t: s => s.runEvo >= 3 },
  { id: 'evoAll', n: 'Évolutionniste', d: 'Débloquer les 10 évolutions au moins une fois', r: 800, t: s => s.evoSet.length >= 10, p: s => [s.evoSet.length, 10] },
  { id: 'w6', n: 'Arsenal complet', d: '6 armes dans une même partie', r: 150, t: s => s.runW >= 6 },
  { id: 'c100', n: 'Déchaîné', d: 'Combo de 100', r: 150, t: s => s.combo >= 100, p: s => [s.combo, 100] },
  { id: 'c300', n: 'Inarrêtable', d: 'Combo de 300', r: 400, t: s => s.combo >= 300, p: s => [s.combo, 300] },
  { id: 'c600', n: 'Supernova vivante', d: 'Combo de 600', r: 900, t: s => s.combo >= 600, p: s => [s.combo, 600] },
  { id: 'l40', n: 'Ascension', d: 'Atteindre le niveau 40 dans une partie', r: 200, t: s => s.lvl >= 40, p: s => [s.lvl, 40] },
  { id: 'm3', n: 'Défi relevé', d: 'Gagner un secteur avec 3 mutateurs', r: 400, t: s => s.mutW >= 3 },
  { id: 'm6', n: 'Maître des mutateurs', d: 'Gagner un secteur avec 6 mutateurs', r: 1200, t: s => s.mutW >= 6 },
  { id: 'm8', n: 'Impossible', d: 'Gagner un secteur avec les 8 mutateurs', r: 3000, t: s => s.mutW >= 8 },
  { id: 'rush', n: 'Boss Rush', d: 'Gagner un Boss Rush', r: 500, t: s => s.rushW >= 1 },
  { id: 'rush4', n: 'Rush du Cœur', d: 'Gagner le Boss Rush du secteur 4', r: 1500, t: s => s.rush4 },
  { id: 'gold5', n: 'Pilleur de cargos', d: 'Détruire 5 cargos dorés', r: 200, t: s => s.gold >= 5, p: s => [s.gold, 5] },
  { id: 'ships', n: 'Collectionneur', d: 'Posséder les 7 vaisseaux', r: 400, t: s => s.ships >= 7, p: s => [s.ships, 7] },
  { id: 'inf15', n: 'Infini', d: 'Tenir 15 minutes (mode infini)', r: 300, t: s => s.best >= 900 },
  { id: 'inf20', n: 'Au-delà', d: 'Tenir 20 minutes (mode infini)', r: 800, t: s => s.best >= 1200 },
  { id: 'dash', n: 'Sprinteur', d: '200 dashs au total', r: 100, t: s => s.dashes >= 200, p: s => [s.dashes, 200] },
  { id: 'hole', n: 'Horizon des événements', d: 'Faire avaler 100 ennemis par des trous noirs', r: 250, t: s => s.holeK >= 100, p: s => [s.holeK, 100] },
  { id: 'nohit', n: 'Intouchable', d: 'Vaincre un boss sans être touché pendant le combat', r: 350, t: s => s.nohit },
  { id: 'max', n: 'Ingénieur en chef', d: 'Toutes les améliorations du hangar au max', r: 2000, t: s => s.maxed }
];
const SV = {
  speed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6l6 6-6 6M12 6l6 6-6 6"/></svg>',
  magnet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 4v8a6 6 0 0012 0V4M6 8h4M14 8h4"/></svg>',
  cadence: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
  power: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
  armor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>',
  nano: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  zone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.5" opacity=".7"/><circle cx="12" cy="12" r="10" opacity=".4"/></svg>',
  crit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>',
  luck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l3 18 3-18"/></svg>',
  growth: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8M15 7h6v6"/></svg>',
  mine: '<svg viewBox="0 0 24 24" fill="none" stroke="#fb7185" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="6" fill="#fb7185" fill-opacity=".35"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>',
  frost: '<svg viewBox="0 0 24 24" fill="none" stroke="#a5f3fc" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9 4l3 3 3-3M9 20l3-3 3 3"/></svg>',
  dash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13 4l7 8-7 8M4 8h7M2 12h9M4 16h7"/></svg>'
};
const WEAP = {
  blaster: { n: 'Blaster', ic: 'laserBlue01', d: ['Tir automatique vers la cible la plus proche', '+1 tir', '+25 % dégâts', '+1 tir, cadence +20 %', '+1 tir, les tirs transpercent'], evo: 'cadence', en: 'Tempête', ed: '7 tirs perçants en éventail, cadence doublée' },
  missile: { n: 'Missiles', ic: 'spaceMissiles_004', d: ['Missile à tête chercheuse qui explose', '+1 missile', '+20 % dégâts et zone', '+1 missile', '+1 missile, explosion plus large'], evo: 'power', en: 'Essaim', ed: '8 missiles par salve, explosions géantes' },
  orbs: { n: 'Orbes', ic: 'star_04', tint: 1, d: ['2 orbes gravitent autour du vaisseau', '+1 orbe', '+30 % dégâts et vitesse', '+1 orbe', '+1 orbe, rayon plus grand'], evo: 'armor', en: 'Anneau solaire', ed: '8 orbes géants qui ralentissent les ennemis' },
  arc: { n: 'Arc ionique', ic: 'spark_05', tint: 1, d: ['Éclair qui rebondit entre 3 cibles', '+1 rebond, cadence +', '+30 % dégâts', '+1 rebond', '+2 rebonds, cadence +'], evo: 'zone', en: 'Orage', ed: '14 rebonds, foudre quasi continue' },
  nova: { n: 'Onde Nova', ic: 'circle_05', tint: 1, d: ['Onde de choc qui repousse tout', '+15 % rayon', '+30 % dégâts', 'Cadence +20 %', '+rayon, +dégâts'], evo: 'nano', en: 'Supernova', ed: 'Onde immense qui te soigne à chaque pulsation' },
  beam: { n: 'Faisceau', ic: 'laserGreen11', d: ['Rayon rotatif qui balaie autour de toi', '+durée', '+30 % dégâts', '+longueur', '+durée et dégâts'], evo: 'crit', en: 'Double faisceau', ed: 'Deux rayons opposés, longs et dévastateurs' },
  drone: { n: 'Drones', ic: 'ufoYellow', d: ['Un drone allié qui tire à tes côtés', '+cadence', '+1 drone', '+dégâts', '+1 drone'], evo: 'magnet', en: 'Escadrille', ed: '5 drones à tir rapide' },
  saw: { n: 'Scie plasma', ic: 'laserRed10', d: ['Lame qui fonce sur l\'ennemi puis revient', '+1 lame', '+30 % dégâts', '+1 lame, plus rapide', '+1 lame, lames plus grandes'], evo: 'speed', en: 'Tourbillon', ed: '6 lames géantes qui dansent autour de toi' },
  mine: { n: 'Mines', sv: 'mine', d: ['Pose une mine qui explose au contact', '+1 mine par pose', '+30 % dégâts', 'Pose plus fréquente', 'Explosion plus large'], evo: 'luck', en: 'Champ de mines', ed: 'Chaque mine libère 3 mines en grappe' },
  frost: { n: 'Cryo', sv: 'frost', d: ['Rafale de glace qui ralentit', '+2 éclats', '+30 % dégâts', 'Peut geler la cible', '+3 éclats, cadence +'], evo: 'growth', en: 'Zéro absolu', ed: 'Aura glaciale qui gèle tout autour de toi' }
};
const PASS = {
  speed: { n: 'Réacteur', d: '+8 % vitesse' }, magnet: { n: 'Aimant', d: '+35 % portée de collecte' }, cadence: { n: 'Surcadence', d: '-7 % temps de recharge' },
  power: { n: 'Surcharge', d: '+10 % dégâts' }, armor: { n: 'Blindage', d: '+15 PV max, -1 dégât subi' }, nano: { n: 'Nanobots', d: 'Régénère 0,35 PV/s' },
  zone: { n: 'Amplificateur', d: '+10 % zone d\'effet' }, crit: { n: 'Visée', d: '+6 % coup critique (x2)' },
  luck: { n: 'Prospecteur', d: '+12 % crédits, bonus plus fréquents' }, growth: { n: 'Croissance', d: '+8 % XP' }
};
const META = [
  { id: 'hull', n: 'Coque renforcée', d: '+10 PV max', max: 5, base: 60 },
  { id: 'gun', n: 'Canons', d: '+6 % dégâts', max: 5, base: 80 },
  { id: 'eng', n: 'Propulseurs', d: '+4 % vitesse', max: 5, base: 60 },
  { id: 'mag', n: 'Champ magnétique', d: '+12 % collecte', max: 5, base: 50 },
  { id: 'xp', n: 'Analyseur', d: '+6 % XP', max: 5, base: 100 },
  { id: 'rec', n: 'Recyclage', d: '+12 % crédits', max: 5, base: 90 },
  { id: 'rer', n: 'Relances', d: '+1 relance par partie', max: 3, base: 120 },
  { id: 'rev', n: 'Seconde vie', d: 'Ressusciter une fois par partie', max: 1, base: 400 },
  { id: 'arm', n: 'Plaques d\'armure', d: '-1 dégât subi', max: 3, base: 250, nw: 1 },
  { id: 'crit', n: 'Ordinateur de visée', d: '+3 % coup critique', max: 5, base: 150, nw: 1 },
  { id: 'cool', n: 'Refroidissement', d: '-3 % temps de recharge', max: 5, base: 160, nw: 1 },
  { id: 'area', n: 'Lentilles', d: '+5 % zone d\'effet', max: 5, base: 120, nw: 1 },
  { id: 'regen', n: 'Nanorépar.', d: '+0,15 PV/s', max: 3, base: 220, nw: 1 },
  { id: 'dash', n: 'Propulsion', d: '-12 % recharge du dash', max: 4, base: 140, nw: 1 },
  { id: 'luck', n: 'Prospection', d: '+8 % crédits et bonus', max: 5, base: 130, nw: 1 },
  { id: 'start', n: 'Arsenal', d: 'Arme de départ +1 niveau', max: 2, base: 350, nw: 1 },
  { id: 'card', n: 'Stratège', d: '+1 carte à chaque niveau', max: 1, base: 1200, nw: 1 },
  { id: 'gem', n: 'Cristallographe', d: 'Cristaux +5 % plus gros', max: 5, base: 110, nw: 1 }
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
  elite: { img: 'enemyBlack5', hp: 380, spd: 62, r: 32, dmg: 16, xp: 20, sc: .8, elite: 1 },
  zig: { img: 'enemyBlue4', hp: 14, spd: 115, r: 18, dmg: 7, xp: 1, sc: .42, zig: 1 },
  gunship: { img: 'enemyGreen5', hp: 46, spd: 62, r: 21, dmg: 8, xp: 3, sc: .48, gun: 1 },
  sniper: { img: 'enemyBlack3', hp: 30, spd: 70, r: 20, dmg: 6, xp: 3, sc: .45, snipe: 1 },
  shieldy: { img: 'enemyBlue5', hp: 40, spd: 60, r: 21, dmg: 9, xp: 3, sc: .48, shield: 1 },
  carrier: { img: 'spaceShips_008', hp: 230, spd: 34, r: 34, dmg: 14, xp: 8, sc: .62, carry: 1 },
  mini: { img: 'enemyRed1', hp: 5, spd: 120, r: 11, dmg: 4, xp: .5, sc: .25 },
  bomber: { img: 'spaceShips_002', hp: 60, spd: 82, r: 24, dmg: 9, xp: 3, sc: .5, bomb: 1 },
  ice: { img: 'meteorGrey_big2', hp: 50, spd: 46, r: 30, dmg: 11, xp: 3, sc: .55, spin: 1, split: 1 },
  cargo: { img: 'spaceStation_022', hp: 400, spd: 95, r: 30, dmg: 0, xp: 0, sc: .7, cargo: 1 }
};
const BOSSES = [
  { img: 'spaceShips_009', n: 'Sentinelle', sc: .95, r: 44, pat: ['ring', 'aim', 'ring', 'summon'] },
  { img: 'spaceShips_004', n: 'Croiseur', sc: 1.05, r: 52, pat: ['spiral', 'aim', 'summon', 'ring'] },
  { img: 'spaceShips_006', n: 'Lance', sc: 1.05, r: 50, pat: ['charge', 'ring', 'charge', 'aim', 'spiral'] },
  { img: 'spaceShips_007', n: 'Vaisseau-mère', sc: 1.25, r: 84, pat: ['spiral', 'ring', 'summon', 'charge', 'aim'] },
  { img: 'spaceShips_001', n: 'Faucon', sc: 1, r: 48, pat: ['charge', 'aim', 'wall', 'charge', 'mines'] },
  { img: 'spaceShips_005', n: 'Brise-glace', sc: 1.1, r: 62, pat: ['wall', 'laser', 'mines', 'ring', 'aim'] },
  { img: 'spaceShips_003', n: 'Hydre', sc: 1.15, r: 60, pat: ['spiral', 'summon', 'laser', 'charge', 'wall'] },
  { img: 'spaceShips_007', n: 'Singularité', sc: 1.4, r: 92, pat: ['pull', 'laser', 'spiral', 'mines', 'wall', 'charge'], tint: '#a855f7' }
];
const TIER_HP = [1400, 4300, 9500, 22000];
const BOSS_EVERY = 150;

/* ---------- Méta ---------- */
let meta = LS.get('meta', { cr: 0, up: {}, ships: ['aube'], ship: 'aube', best: 0, kills: 0, wins: 0 });
meta = Object.assign({ secU: 1, secW: [0, 0, 0, 0], sec: 0, mode: 'camp', mut: [], ach: {}, st: {} }, meta);
meta.st = Object.assign({ runs: 0, bosses: 0, evoSet: [], combo: 0, lvl: 0, mutW: 0, rushW: 0, rush4: 0, gold: 0, dashes: 0, holeK: 0, nohit: 0 }, meta.st);
if (meta.wins > 0) { meta.secW[0] = 1; meta.secU = Math.max(meta.secU, 2) }
const ML = id => meta.up[id] || 0;
const saveMeta = () => LS.set('meta', meta);

/* ---------- État ---------- */
let G = null, P = null, cam = { x: 0, y: 0 }, state = 'title', joy = null, keys = {};
let enemies = [], shots = [], ebul = [], gems = [], picks = [], parts = [], texts = [], fx = [];
function stats() { // recalcul des stats du joueur
  const s = SHIPS.find(s => s.id === meta.ship) || SHIPS[0], pl = id => G.pas[id] || 0;
  const mhp = Math.round(((100 + ML('hull') * 10) * s.hp + pl('armor') * 15) * (G.mut.fragile ? .6 : 1));
  Object.assign(P, {
    mhp, spd: 190 * s.spd * (1 + ML('eng') * .04 + pl('speed') * .08), mag: 95 * (1 + ML('mag') * .12 + pl('magnet') * .35),
    cd: Math.pow(.93, pl('cadence')) * (1 - ML('cool') * .03), dmg: (1 + ML('gun') * .06 + pl('power') * .1), area: 1 + pl('zone') * .1 + ML('area') * .05 + (s.area || 0),
    crit: .04 + pl('crit') * .06 + ML('crit') * .03 + (s.crit || 0),
    regen: (pl('nano') * .35 + ML('regen') * .15) * (G.mut.noheal ? .5 : 1), armor: pl('armor') + ML('arm'), xpm: (1 + ML('xp') * .06 + pl('growth') * .08) * (1 + ML('gem') * .05),
    luck: ML('luck') * .08 + pl('luck') * .12, xdrone: s.drone || 0, dcdMax: 4 * (1 - ML('dash') * .12) * (s.dash || 1)
  });
  P.hp = Math.min(P.hp, P.mhp);
}
function newGame() {
  const s = SHIPS.find(s => s.id === meta.ship) || SHIPS[0];
  enemies = []; shots = []; ebul = []; gems = []; picks = []; parts = []; texts = []; fx = []; saws = []; mines = []; holes = [];
  const mut = {}; meta.mut.forEach(m => mut[m] = 1);
  const rush = meta.mode === 'rush';
  G = { t: 0, lvl: 1, xp: 0, next: 6, kills: 0, coins: 0, wep: {}, evo: {}, pas: {}, cd: {}, spawnAcc: 0, boss: null, bossN: 0, nextElite: 100, events: {}, rer: 1 + ML('rer'), rev: ML('rev'), ts: 1, slow: 0, shake: 0, pend: rush ? 6 : 0, won: false, endless: false, orbA: 0, beamA: 0, beamT: 0, drones: [],
    sec: meta.sec, S: SECT[meta.sec], mut, nMut: meta.mut.length, rush, nextBoss: 5, combo: 0, comboT: 0, maxCombo: 0, nextCombo: 100, frenzy: 0, shield: 0, freeze: 0, nextEv: 95, nextHole: 70, evoN: 0, bossHit: 0, frostA: 0 };
  P = { x: 0, y: 0, vx: 0, vy: 0, hp: 1, r: 15, inv: 0, a: -Math.PI / 2, img: s.img, dcd: 0, dashT: 0 };
  G.wep[s.w] = 1 + ML('start'); stats(); P.hp = P.mhp; cam.x = 0; cam.y = 0;
  makeNeb(G.S.neb);
}
let saws = [], mines = [], holes = [];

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
function hpMul() { const m = G.t / 60; return (1 + m * .45 + m * m * .06) * G.S.hp * (G.mut.tank ? 1.6 : 1) }
const AFF = {
  swift: { n: 'Véloce', c: '#22d3ee' }, armored: { n: 'Blindé', c: '#94a3b8' }, volatile: { n: 'Volatil', c: '#f97316' }, regen: { n: 'Régénérant', c: '#4ade80' }
};
function spawn(k, x, y, o) {
  const d = ET[k]; const m = hpMul() * (G.endless ? 1.6 : 1);
  const e = { k, x, y, vx: 0, vy: 0, hp: d.hp * m, mhp: d.hp * m, r: d.r, spd: d.spd * rnd(.9, 1.1) * (G.mut.fast ? 1.25 : 1), dmg: d.dmg, xp: d.xp, img: d.img, sc: d.sc, a: 0, flash: 0, oh: 0, bt: 0, ht: 0, cd: rnd(1, 3), sa: rnd(-2, 2), d, frz: 0 };
  if (d.shield) { e.sh = e.mhp * .8; e.shT = 0 }
  if (o) Object.assign(e, o);
  if (d.elite && !e.boss && G.sec > 0 || d.elite && !e.boss && G.t > 300) {
    const ks = Object.keys(AFF); e.aff = ks[(Math.random() * ks.length) | 0];
    if (e.aff === 'swift') e.spd *= 1.7; if (e.aff === 'armored') { e.hp *= 1.5; e.mhp *= 1.5 }
  }
  enemies.push(e); return e;
}
function edgePos(extra = 80) {
  const a = Math.random() * TAU, R = Math.hypot(W, H) / 2 / Z + extra;
  return [P.x + Math.cos(a) * R, P.y + Math.sin(a) * R];
}
function pickType() {
  const t = G.t, s = G.sec, w = [];
  if (s === 0) {
    w.push(['chaser', 6], ['meteor', 2]);
    if (t > 50) w.push(['fast', 3]); if (t > 90) w.push(['shooter', 2]); if (t > 120) w.push(['tank', 2]);
    if (t > 200) w.push(['ufo', 2]); if (t > 250) w.push(['kami', 2.5]); if (t > 320) w.push(['zig', 2]); if (t > 400) w.push(['tank', 2], ['ufo', 1], ['gunship', 1]);
  } else if (s === 1) {
    w.push(['chaser', 4], ['rock', 3], ['ice', 2], ['zig', 2]);
    if (t > 40) w.push(['fast', 3]); if (t > 100) w.push(['sniper', 2]); if (t > 160) w.push(['shieldy', 2.5]);
    if (t > 240) w.push(['shooter', 2], ['tank', 1.5]); if (t > 380) w.push(['shieldy', 2], ['sniper', 1], ['kami', 2]);
  } else if (s === 2) {
    w.push(['chaser', 4], ['kami', 2], ['zig', 2]);
    if (t > 40) w.push(['bomber', 2]); if (t > 90) w.push(['gunship', 2]); if (t > 150) w.push(['carrier', .8]);
    if (t > 220) w.push(['tank', 2], ['ufo', 2]); if (t > 380) w.push(['carrier', .8], ['bomber', 1.5], ['kami', 2]);
  } else {
    w.push(['chaser', 3], ['zig', 2], ['fast', 2], ['kami', 2], ['shooter', 1.5]);
    if (t > 30) w.push(['sniper', 1.5], ['bomber', 1.5]); if (t > 90) w.push(['shieldy', 2], ['gunship', 2]);
    if (t > 150) w.push(['carrier', .8], ['tank', 2], ['ice', 1]); if (t > 300) w.push(['ufo', 2], ['carrier', .6]);
  }
  let S = 0; for (const x of w) S += x[1]; let r = Math.random() * S; for (const x of w) { r -= x[1]; if (r <= 0) return x[0] } return 'chaser';
}
function director(dt) {
  const t = G.t; let rate = .9 + t * .013 + Math.pow(t / 210, 2);
  if (G.boss) rate *= .35; if (G.endless) rate *= 1.4; if (G.mut.swarm) rate *= 1.4; if (G.rush) rate = .5 + G.bossN * .3;
  G.spawnAcc += rate * dt;
  while (G.spawnAcc > 1) { G.spawnAcc--; if (enemies.length < (G.mut.swarm ? 380 : 320)) { const [x, y] = edgePos(); spawn(pickType(), x, y) } }
  if (G.rush) {
    if (!G.boss && t >= G.nextBoss && G.bossN < 4) spawnBoss();
    return;
  }
  if (t > G.nextElite && !G.boss) { G.nextElite += G.sec === 3 ? 38 : 55; const [x, y] = edgePos(); spawn('elite', x, y); }
  const ev = (at, f) => { if (t >= at && !G.events[at]) { G.events[at] = 1; f() } };
  ev(75, () => { banner('Encerclement', 'Ils arrivent de partout'); ring(G.sec === 1 ? 'zig' : 'chaser', 30, 430) });
  ev(205, () => { banner(G.sec === 1 ? 'Pluie de comètes' : 'Pluie de météores'); storm(34) });
  ev(340, () => { banner('Encerclement lourd'); ring(G.sec >= 2 ? 'gunship' : 'tank', 18, 450); ring('fast', 24, 520) });
  ev(400, () => { banner(G.sec === 1 ? 'Pluie de comètes' : 'Pluie de météores'); storm(46) });
  ev(530, () => { banner('Dernière vague', 'Tiens bon'); ring('kami', 26, 460); ring(G.sec ? 'zig' : 'chaser', 34, 540) });
  if (G.sec === 1) { ev(130, () => { banner('Comètes', 'Elles traversent le secteur'); storm(30, 1) }); ev(470, () => { banner('Pluie de comètes'); storm(60, 1) }) }
  // événements aléatoires
  if (t > G.nextEv && !G.boss) { G.nextEv = t + rnd(70, 105); randomEvent() }
  // trous noirs (secteurs 3 et 4)
  if (G.sec >= 2 && t > G.nextHole) { G.nextHole = t + (G.sec === 3 ? 55 : 75); spawnHole() }
  // boss
  const bt = (G.bossN + 1) * BOSS_EVERY;
  if (!G.boss && t >= bt && (G.endless || G.bossN < 4)) spawnBoss();
}
function randomEvent() {
  const pool = ['gold', 'gold', 'gems', 'elites', 'ambush'];
  if (G.sec !== 1) pool.push('hole'); if (G.sec >= 1) pool.push('storm');
  const k = pool[(Math.random() * pool.length) | 0];
  if (k === 'gold') { const [x, y] = edgePos(-60); spawn('cargo', x, y, { hp: 400 * hpMul() * .6, mhp: 400 * hpMul() * .6, life: 22 }); banner('Cargo doré', 'Détruis-le avant qu\'il s\'échappe !'); sfx('highUp', .6) }
  if (k === 'gems') { banner('Pluie de cristaux'); for (let i = 0; i < 60; i++) { const a = Math.random() * TAU, r = rnd(60, 420); drop(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r, 2 + G.t / 120) } sfx('powerUp7', .6) }
  if (k === 'elites') { banner('Escouade d\'élite', '3 élites en approche'); for (let i = 0; i < 3; i++) { const [x, y] = edgePos(); spawn('elite', x, y) } sfx('lowThreeTone', .7) }
  if (k === 'ambush') { banner('Embuscade'); ring(pickType(), 36, 380) }
  if (k === 'hole') { banner('Faille gravitationnelle', 'Attire tout… même tes ennemis'); spawnHole() }
  if (k === 'storm') { banner('Pluie de comètes'); storm(40, 1) }
}
function spawnHole() {
  const a = Math.random() * TAU, d = rnd(260, 380);
  holes.push({ x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, life: 15, ml: 15, r: 60, rot: 0 });
  sfx('lowDown', .7, .5);
}
function ring(k, n, R) { for (let i = 0; i < n; i++) { const a = i / n * TAU; spawn(k, P.x + Math.cos(a) * R, P.y + Math.sin(a) * R) } }
function storm(n, ice) {
  const a = Math.random() * TAU, dx = Math.cos(a), dy = Math.sin(a), R = Math.hypot(W, H) / 2 / Z + 120;
  for (let i = 0; i < n; i++) {
    const off = rnd(-1, 1) * R, back = rnd(0, 700);
    const x = P.x - dx * (R + back) - dy * off, y = P.y - dy * (R + back) + dx * off;
    spawn(ice ? (Math.random() < .3 ? 'ice' : 'rock') : Math.random() < .3 ? 'meteor' : 'rock', x, y, { line: [dx, dy], spd: rnd(150, 220) * (ice ? 1.5 : 1), life: 14, comet: ice });
  }
}
function spawnBoss() {
  const i = G.bossN % 4, b = BOSSES[G.S.bosses[i]], tier = G.bossN + 1;
  const hp = (G.endless ? 22000 * Math.pow(1.5, G.bossN - 3) : TIER_HP[i]) * G.S.hp * (G.mut.rage ? 1.5 : 1) * (G.rush ? .55 : 1);
  const [x, y] = edgePos(-40);
  const e = spawn('elite', x, y, { boss: b, hp, mhp: hp, r: b.r, img: b.img, sc: b.sc, spd: 135, dmg: 22, xp: 0, pi: 0, pt: 3.2, st: 0, sa: 0, tier, down: 1 });
  G.boss = e; G.bossHit = 0; banner(b.n, 'Boss ' + tier + (G.endless ? ' · infini' : ' / 4')); sfx('threeTone1', .9, .7); boom(.5, 1.2, 300); shake(10);
  $('#bn').textContent = b.n; $('#boss').classList.add('on'); $('#bf').style.width = '100%';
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
  if (pat === 'wall' && e.st <= 0) { // mur de tirs avec une brèche
    e.st = 1.5; const n = 26, gap = (Math.random() * (n - 6) | 0) + 3, px = -Math.sin(ang), py = Math.cos(ang);
    for (let i = 0; i < n; i++) { if (i >= gap && i < gap + 3) continue; const o = (i - n / 2) * 36; efire(e.x + px * o, e.y + py * o, ang, 170 + e.tier * 8, 8) }
    sfx('twoTone1', .4, .7);
  }
  if (pat === 'mines' && e.st <= 0) { e.st = 1.1; for (let i = 0; i < 7; i++) { efire(e.x, e.y, Math.random() * TAU, rnd(40, 160), 11, EBM); ebul[ebul.length - 1].life = 9; ebul[ebul.length - 1].drag = 1 } sfx('lowDown', .3, 1.4) }
  if (pat === 'laser' && !e.las && e.st <= 0) { e.las = { a: ang - .9, t: 0 }; e.st = 99; sfx('zapThreeToneUp', .6, .7) }
  if (pat === 'pull' && e.st <= 0) { e.st = .9; const n = 12; for (let i = 0; i < n; i++) efire(e.x, e.y, e.sa + i / n * TAU, 120); e.sa += .2 }
  if (pat === 'pull') { const k = Math.max(0, 1 - d / 900) * 120 + 40; P.x -= dx / d * k * dt; P.y -= dy / d * k * dt; if (Math.random() < .5) part(P.x + rnd(-200, 200), P.y + rnd(-200, 200), -dx / d * 200, -dy / d * 200, .4, 16, '#a855f7') }
  if (e.las) { // rayon rotatif
    e.las.t += dt; const L = e.las;
    if (L.t > .9) { L.a += dt * (.75 + e.tier * .05); const ux = Math.cos(L.a), uy = Math.sin(L.a), along = dx * ux + dy * uy, perp = Math.abs(-dx * uy + dy * ux); if (along > 0 && along < 1100 && perp < 26 + P.r) hurt(20) }
    if (L.t > 3.1) { e.las = null; e.st = .6 }
  }
  if (G.mut.rage && e.st > 0 && e.st < 50) e.st -= dt * .33;
  if (e.pt <= 0 && !e.las) { e.pi++; e.pt = 3.4; e.st = .4 }
}
function updEnemies(dt) {
  for (const e of enemies) {
    if (e.dead) continue;
    e.flash -= dt; e.oh -= dt; e.bt -= dt;
    if (e.d.spin) e.a += e.sa * dt;
    if (e.aff === 'regen') e.hp = Math.min(e.mhp, e.hp + e.mhp * .025 * dt);
    if (e.sh !== undefined && e.sh <= 0) { e.shT -= dt; if (e.shT <= 0) { e.sh = e.mhp * .8; burst(e.x, e.y, '#67e8f9', 6, 80, 16, .3) } }
    const frozen = (G.freeze > 0 || e.frz > 0) && !e.boss;
    if (e.frz > 0) e.frz -= dt;
    if (frozen && !e.line) { e.vx *= .8; e.vy *= .8; e.x += e.vx * dt; e.y += e.vy * dt; continue }
    if (e.boss) { bossAI(e, dt); e.vx *= e.charging > 0 && !e.tele ? 1 : .985; }
    else if (e.line) { e.vx = e.line[0] * e.spd; e.vy = e.line[1] * e.spd; e.life -= dt; if (e.life < 0) { e.dead = 1; continue } if (e.comet && Math.random() < .5) part(e.x, e.y, -e.vx * .3 + rnd(-20, 20), -e.vy * .3 + rnd(-20, 20), .5, 26, '#7dd3fc') }
    else if (e.d.cargo) { // fuit le joueur
      const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; e.life -= dt;
      e.vx += (dx / d * e.spd - e.vx) * dt * 2; e.vy += (dy / d * e.spd - e.vy) * dt * 2; e.a += dt * .6;
      if (Math.random() < .3) part(e.x, e.y, rnd(-30, 30), rnd(-30, 30), .5, 18, '#fde68a');
      if (e.life < 0 || d > 1300) { e.dead = 1; banner('Cargo échappé', 'Dommage…'); continue }
    }
    else {
      const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
      let sp = e.spd * (e.slow > 0 ? .5 : 1); e.slow -= dt;
      let tx = dx / d, ty = dy / d;
      if (e.d.shoot) { if (d < 230) { tx = -tx * .6; ty = -ty * .6 } e.cd -= dt; if (e.cd <= 0 && d < 420) { e.cd = 2.6; efire(e.x, e.y, ang, 190, 6, EB2) } }
      if (e.d.gun) { if (d < 260) { tx = -tx * .5; ty = -ty * .5 } e.cd -= dt; if (e.cd <= 0 && d < 460) { e.cd = 2.4; for (let i = -1; i <= 1; i++) efire(e.x, e.y, ang + i * .22, 200, 6, EB2) } }
      if (e.d.snipe) {
        if (d < 380) { tx = -tx; ty = -ty } else if (d < 460) { tx = -ty; ty = dx / d }
        e.cd -= dt; if (e.cd <= 0 && d < 650 && !e.aim) { e.aim = .8; e.cd = 3.4 }
        if (e.aim > 0) { e.aim -= dt; sp *= .1; e.aa = ang; if (e.aim <= 0) { e.aim = 0; efire(e.x, e.y, ang, 560, 6, IMG.laserRed01); ebul[ebul.length - 1].rot = ang; sfx('laser4', .25, .8) } }
      }
      if (e.d.carry) { e.cd -= dt; if (e.cd <= 0) { e.cd = 4.2; for (let i = 0; i < 3; i++) spawn('mini', e.x + rnd(-30, 30), e.y + rnd(-30, 30)) } }
      if (e.d.bomb) { e.cd -= dt; if (e.cd <= 0) { e.cd = 1.8; efire(e.x, e.y, 0, 0, 11, EBM); ebul[ebul.length - 1].life = 6 } }
      if (G.mut.gunner && !e.d.shoot && !e.d.gun && !e.d.snipe) { e.gc = (e.gc || rnd(3, 7)) - dt; if (e.gc <= 0) { e.gc = rnd(5, 8); if (d < 450) efire(e.x, e.y, ang, 150, 6, EB2) } }
      if (e.d.zig) { const w = Math.sin(G.t * 5 + e.sa * 3) * 1.1; tx += -dy / d * w; ty += dx / d * w }
      if (e.d.dash) { e.cd -= dt; if (e.cd <= 0) { e.cd = rnd(2.5, 4); e.vx = tx * 420; e.vy = ty * 420 } }
      if (e.d.kami) sp *= 1 + Math.max(0, 1 - d / 300) * 1.6;
      e.vx += (tx * sp - e.vx) * Math.min(1, dt * 3); e.vy += (ty * sp - e.vy) * Math.min(1, dt * 3);
      if (!e.d.spin) e.a = e.aim > 0 ? e.aa : Math.atan2(e.vy, e.vx);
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
  if (e.frz > 0 || (G.freeze > 0 && !e.boss)) d *= G.evo.frost ? 1.5 : 1.3;
  if (e.aff === 'armored') d *= .6;
  e.flash = .07;
  if (e.sh > 0) { e.sh -= d; if (e.sh <= 0) { e.shT = 4; burst(e.x, e.y, '#67e8f9', 12, 180, 18, .35); sfx('sfx_shieldDown', .2, 1.6, .1) } if (!noText || crit) txt(e.x, e.y - e.r, Math.round(d), '#67e8f9', crit); return }
  e.hp -= d;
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
  G.combo++; G.comboT = 2; if (G.combo > G.maxCombo) G.maxCombo = G.combo;
  if (G.combo >= G.nextCombo) {
    G.nextCombo += 100; G.frenzy = Math.max(G.frenzy, 6); banner('Combo ' + G.combo + ' !', 'Frénésie : cadence ×2'); sfx('powerUp7', .7);
    for (let i = 0; i < 14; i++) { const a = Math.random() * TAU; drop(P.x + Math.cos(a) * 120, P.y + Math.sin(a) * 120, 2 + G.t / 100) }
  }
  const big = e.boss ? 3 : e.d.elite ? 1.4 : ['tank', 'meteor', 'ice', 'carrier', 'cargo'].includes(e.k) ? .8 : .45;
  explode(e.x, e.y, big, e.k === 'cargo' ? '#fde68a' : e.k === 'ice' ? '#bae6fd' : e.k.includes('meteor') || e.k === 'rock' ? '#d6a46c' : e.k === 'fast' || e.k === 'zig' ? '#38bdf8' : e.k === 'shooter' || e.k === 'gunship' ? '#4ade80' : '#fb923c');
  if (e.d.cargo) {
    for (let i = 0; i < 40; i++) picks.push({ k: 'coin', x: e.x + rnd(-60, 60), y: e.y + rnd(-60, 60) });
    picks.push({ k: 'chest', x: e.x, y: e.y }); banner('Cargo pillé', '+40 crédits et un coffre'); meta.st.gold++; sfx('confirmation_002', .8); shake(8);
  }
  if (e.aff === 'volatile') { for (let i = 0; i < 12; i++) efire(e.x, e.y, i / 12 * TAU, 150) }
  if (e.d.kami) { burst(e.x, e.y, '#ef4444', 14, 220, 26, .4); if (Math.hypot(P.x - e.x, P.y - e.y) < 70) hurt(e.dmg) }
  if (big >= .8) boom(.25 * big, .4 + big * .2); else sfx('spaceTrash1', .22, 1.3, .03);
  if (e.d.split && !e.boss) for (let i = 0; i < 3; i++) spawn('rock', e.x + rnd(-15, 15), e.y + rnd(-15, 15), { vx: rnd(-160, 160), vy: rnd(-160, 160) });
  if (e.xp) drop(e.x, e.y, e.xp * (1 + G.t / 200));
  if (e.d.elite && !e.boss) { for (let i = 0; i < 8 + (e.aff ? 4 : 0); i++) picks.push({ k: 'coin', x: e.x + rnd(-30, 30), y: e.y + rnd(-30, 30) }); picks.push({ k: Math.random() < .5 ? (G.mut.noheal ? 'frenzy' : 'heal') : ['magnet', 'shield', 'freeze', 'frenzy'][(Math.random() * 4) | 0], x: e.x, y: e.y }); shake(6) }
  else if (Math.random() < .045 * (1 + P.luck)) picks.push({ k: 'coin', x: e.x, y: e.y });
  else if (Math.random() < .008 * (1 + P.luck * 2)) { const ks = G.mut.noheal ? ['magnet', 'bomb', 'frenzy', 'shield', 'freeze'] : ['heal', 'heal', 'magnet', 'bomb', 'frenzy', 'shield', 'freeze']; picks.push({ k: ks[(Math.random() * ks.length) | 0], x: e.x, y: e.y }) }
  if (e.boss) bossDown(e);
}
function bossDown(e) {
  G.boss = null; G.bossN++; $('#boss').classList.remove('on'); G.slow = 1.1; shake(22); boom(.9, 1.8, 500); sfx('impactMetal_heavy_000', 1, .6);
  for (let i = 0; i < 5; i++) setTimeout(() => explode(e.x + rnd(-70, 70), e.y + rnd(-70, 70), 1.6, ['#fde68a', '#f472b6', '#67e8f9'][i % 3]), i * 140);
  for (let i = 0; i < 25 + e.tier * 10; i++) picks.push({ k: 'coin', x: e.x + rnd(-80, 80), y: e.y + rnd(-80, 80) });
  for (let i = 0; i < 12; i++) drop(e.x + rnd(-60, 60), e.y + rnd(-60, 60), 6 + e.tier * 4);
  picks.push({ k: 'chest', x: e.x, y: e.y });
  ebul.length = 0; meta.st.bosses++;
  if (!G.bossHit) { meta.st.nohit = 1; txt(e.x, e.y - 90, 'INTOUCHABLE', '#fde68a', 1) }
  if (G.rush) { G.nextBoss = G.t + 5; G.pend += 2 }
  if (e.tier === 4 && !G.endless && !G.won) { G.won = true; setTimeout(() => endGame(true), 2600) }
  checkAch();
}

/* ---------- Joueur ---------- */
function hurt(d) {
  if (P.inv > 0 || state !== 'play' || P.dashT > 0) return;
  if (G.shield > 0) { P.inv = .3; burst(P.x, P.y, '#38bdf8', 6, 120, 16, .25); return }
  if (G.boss) G.bossHit = 1;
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
  P.lmx = m > .1 ? mx / (m || 1) : P.lmx; P.lmy = m > .1 ? my / (m || 1) : P.lmy;
  P.dcd -= dt;
  if (P.dashT > 0) { P.dashT -= dt; part(P.x, P.y, rnd(-20, 20), rnd(-20, 20), .35, 34, '#a5f3fc'); near(P.x, P.y, 60, e => { if (!e.boss && e.oh <= 0 && Math.hypot(e.x - P.x, e.y - P.y) < e.r + 26) { e.oh = .3; hit(e, 12 + G.lvl, P.vx * .3, P.vy * .3, 1) } }) }
  else { P.vx += (mx * P.spd - P.vx) * Math.min(1, dt * 10); P.vy += (my * P.spd - P.vy) * Math.min(1, dt * 10) }
  P.x += P.vx * dt; P.y += P.vy * dt;
  G.frenzy -= dt; G.shield -= dt; G.freeze -= dt; G.comboT -= dt; if (G.comboT <= 0) G.combo = 0;
  updHoles(dt);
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
      if (p.k === 'frenzy') { G.frenzy = 8; banner('Frénésie', 'Cadence ×2 pendant 8 s'); sfx('powerUp7', .6); flashScreen('rgba(239,68,68,.25)') }
      if (p.k === 'shield') { G.shield = 7; banner('Bouclier', 'Invulnérable 7 s'); sfx('sfx_shieldUp', .7) }
      if (p.k === 'freeze') { G.freeze = 4.5; banner('Stase', 'Le temps se fige'); sfx('phaserDown3', .7, .7); flashScreen('rgba(165,243,252,.45)', .3) }
    }
  }
  picks = picks.filter(p => !p.dead);
}
function dash() {
  if (state !== 'play' || P.dcd > 0) return;
  const dx = P.lmx || Math.cos(P.a), dy = P.lmy || Math.sin(P.a);
  P.vx = dx * 980; P.vy = dy * 980; P.dashT = .2; P.dcd = P.dcdMax; P.inv = Math.max(P.inv, .3);
  meta.st.dashes++; sfx('phaseJump1', .5, 1.5); burst(P.x, P.y, '#67e8f9', 10, 160, 20, .3);
}
function updHoles(dt) {
  for (const h of holes) {
    h.life -= dt; h.rot += dt * 2; const grow = Math.min(1, (h.ml - h.life) / 1.2, h.life / 1);
    const R = 430 * grow, core = h.r * grow;
    const dx = h.x - P.x, dy = h.y - P.y, d = Math.hypot(dx, dy) || 1;
    if (d < R && P.dashT <= 0) { const k = (1 - d / R) * 115 + 20; P.x += dx / d * k * dt; P.y += dy / d * k * dt; if (d < core * .55) hurt(9) }
    for (const e of enemies) {
      if (e.dead || e.boss) continue; const ex = h.x - e.x, ey = h.y - e.y, ed = Math.hypot(ex, ey) || 1;
      if (ed < R) { const k = (1 - ed / R) * 260 + 40; e.x += ex / ed * k * dt; e.y += ey / ed * k * dt; if (ed < core * .7 && e.ht <= 0) { e.ht = .2; hit(e, e.mhp * .25 + 10, 0, 0, 1); if (e.dead) meta.st.holeK++ } }
      e.ht -= dt;
    }
    for (const g of gems) { const gx = h.x - g.x, gy = h.y - g.y, gd = Math.hypot(gx, gy) || 1; if (gd < R && !g.fly) { g.x += gx / gd * 60 * dt; g.y += gy / gd * 60 * dt } }
    if (Math.random() < .8) { const a = Math.random() * TAU, r = R * rnd(.4, .9); part(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, -Math.cos(a) * r * .8 - Math.sin(a) * 90, -Math.sin(a) * r * .8 + Math.cos(a) * 90, .9, 14, '#c084fc', null, .2) }
  }
  holes = holes.filter(h => h.life > 0);
}
function gainXP(v) {
  G.xp += v * P.xpm; sfx('pepSound1', .12, 2.2, .045);
  while (G.xp >= G.next) { G.xp -= G.next; G.lvl++; G.next = Math.floor(5 + (G.lvl - 1) * 3.2 + Math.pow(G.lvl, 1.35)); G.pend++ }
}

/* ---------- Armes ---------- */
const WL = id => G.wep[id] || 0;
function cool(id, base, dt) { G.cd[id] = (G.cd[id] || 0) - dt; if (G.cd[id] <= 0) { G.cd[id] = base * P.cd * (G.frenzy > 0 ? .5 : 1); return true } return false }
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
  if ((l = WL('saw'))) {
    const evo = G.evo.saw, dm = evo ? 34 : 14 * (l >= 3 ? 1.3 : 1), rr = (evo ? 30 : 16 * (l >= 5 ? 1.35 : 1)) * P.area;
    if (evo) {
      while (saws.length < 6) saws.push({ x: P.x, y: P.y, evo: 1 });
      saws.forEach((s, i) => { const a = G.t * 2.2 + i / 6 * TAU, R = (150 + Math.sin(G.t * 1.7 + i) * 75) * P.area; s.x += (P.x + Math.cos(a) * R - s.x) * Math.min(1, dt * 8); s.y += (P.y + Math.sin(a) * R - s.y) * Math.min(1, dt * 8); s.rr = rr; s.dm = dm });
    } else if (cool('saw', [1.6, 1.5, 1.4, 1.2, 1.1][l - 1], dt)) {
      const n = [1, 2, 2, 3, 4][l - 1], t = nearest(P.x, P.y, 480), a0 = t ? Math.atan2(t.y - P.y, t.x - P.x) : P.a, sp = l >= 4 ? 640 : 540;
      for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .45; saws.push({ x: P.x, y: P.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, rr, dm }) }
      sfx('phaserDown3', .18, 1.8, .1);
    }
    for (const s of saws) {
      if (!s.evo) {
        s.t += dt;
        if (s.t < .55) { s.vx *= Math.exp(-2.2 * dt); s.vy *= Math.exp(-2.2 * dt) }
        else { const dx = P.x - s.x, dy = P.y - s.y, d = Math.hypot(dx, dy) || 1, v = 300 + (s.t - .55) * 1400; s.vx = dx / d * v; s.vy = dy / d * v; if (d < 24) s.dead = 1 }
        s.x += s.vx * dt; s.y += s.vy * dt; if (s.t > 4) s.dead = 1;
      }
      near(s.x, s.y, s.rr + 40, e => { if (e.oh <= 0) { const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy < (s.rr + e.r) ** 2) { e.oh = .3; hit(e, s.dm, dx * 2, dy * 2, 1); sfx('click_002', .1, 1.4, .05) } } });
    }
    saws = saws.filter(s => !s.dead);
  }
  if ((l = WL('mine'))) {
    const evo = G.evo.mine;
    if (cool('mine', evo ? 1.2 : [2.2, 2.2, 2, 1.6, 1.6][l - 1], dt)) {
      const n = evo ? 3 : [1, 2, 2, 2, 3][l - 1];
      for (let i = 0; i < n; i++) if (mines.length < 45) mines.push({ x: P.x + rnd(-24, 24), y: P.y + rnd(-24, 24), arm: .5, life: 16, dmg: (evo ? 60 : 40 * (l >= 3 ? 1.3 : 1)), aoe: (evo ? 100 : 70 * (l >= 5 ? 1.35 : 1)) * P.area, evo });
      sfx('click_002', .25, .7, .1);
    }
  }
  for (const m of mines) {
    m.arm -= dt; m.life -= dt; if (m.fly) { m.x += m.fly[0] * dt; m.y += m.fly[1] * dt; m.fly[0] *= .92; m.fly[1] *= .92 }
    if (m.arm > 0) continue; let boomIt = m.life <= 0;
    if (!boomIt) near(m.x, m.y, 50, e => { if (Math.hypot(e.x - m.x, e.y - m.y) < e.r + 18) { boomIt = true; return false } });
    if (boomIt) {
      m.dead = 1; explode(m.x, m.y, .7, '#fb7185'); boom(.2, .5, 1200); fx.push({ k: 'ring', x: m.x, y: m.y, r: 10, mr: m.aoe, life: .3, ml: .3, col: '#fb7185' });
      near(m.x, m.y, m.aoe, e => { const dx = e.x - m.x, dy = e.y - m.y, d = Math.hypot(dx, dy) || 1; if (d < m.aoe + e.r) hit(e, m.dmg, dx / d * 200, dy / d * 200, 1) });
      if (m.evo && !m.child) for (let i = 0; i < 3; i++) { const a = Math.random() * TAU; mines.push({ x: m.x, y: m.y, fly: [Math.cos(a) * 320, Math.sin(a) * 320], arm: .35, life: 1.4, dmg: m.dmg * .5, aoe: m.aoe * .6, child: 1 }) }
    }
  }
  mines = mines.filter(m => !m.dead);
  if ((l = WL('frost'))) {
    const evo = G.evo.frost;
    if (cool('frost', evo ? .9 : [1.4, 1.3, 1.25, 1.2, 1][l - 1], dt)) {
      const t = nearest(P.x, P.y, 400);
      if (t) {
        const n = evo ? 9 : [3, 5, 5, 5, 8][l - 1], a0 = Math.atan2(t.y - P.y, t.x - P.x);
        for (let i = 0; i < n; i++) shoot(P.x, P.y, a0 + (i - (n - 1) / 2) * .11 + rnd(-.04, .04), { k: 'ice', img: ICE, sc: 1, dmg: (evo ? 16 : 7 * (l >= 3 ? 1.3 : 1)), life: .6, frz: l >= 4 || evo, r: 7 });
        sfx('zap1', .15, 2, .08);
      }
    }
    if (evo) {
      G.frostA -= dt;
      if (G.frostA <= 0) {
        G.frostA = 3.2 * P.cd; const R = 200 * P.area;
        fx.push({ k: 'frost', x: P.x, y: P.y, r: 10, mr: R, life: .5, ml: .5 });
        near(P.x, P.y, R, e => { if (Math.hypot(e.x - P.x, e.y - P.y) < R + e.r) { if (!e.boss) e.frz = 1.8; hit(e, 30, 0, 0, 1) } });
        sfx('phaserDown3', .35, .6, .2);
      }
    }
  }
  if ((l = WL('drone'))) {
    const evo = G.evo.drone, n = (evo ? 5 : [1, 1, 2, 2, 3][l - 1]) + P.xdrone;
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
        if (s.k === 'ice') { e.slow = 2; if (s.frz && !e.boss && Math.random() < .15) e.frz = 1.3 }
        if (s.pierce-- > 0) { (s.hitS || (s.hitS = new Set())).add(e) } else { s.life = 0; return false }
      }
    });
  }
  shots = shots.filter(s => s.life > 0);
  const bf = G.freeze > 0 ? .15 : 1;
  for (const b of ebul) { b.x += b.vx * dt * bf; b.y += b.vy * dt * bf; b.life -= dt; if (b.drag) { const k = Math.exp(-b.drag * dt); b.vx *= k; b.vy *= k } }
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
  const N = Math.max(2, 3 + ML('card') + (G.chest ? 1 : 0) - (G.mut.limit ? 1 : 0));
  while (out.length < N && pool.length) { let s = 0; for (const p of pool) s += p.wt; let r = Math.random() * s, i = 0; for (; i < pool.length - 1; i++) { r -= pool[i].wt; if (r <= 0) break } out.push(pool.splice(i, 1)[0]) }
  if (out.length < N) out.push({ t: 'heal' }); if (out.length < N) out.push({ t: 'cash' });
  return out.slice(0, N);
}
function icon(o) {
  if (o.t === 'p') return SV[o.id];
  if (o.t === 'heal') return SV.nano; if (o.t === 'cash') return '<img src="assets/img/things_gold.png">';
  const w = WEAP[o.id]; if (w.sv) return SV[w.sv];
  return '<img src="assets/img/' + w.ic + '.png"' + (w.tint ? ' style="filter:drop-shadow(0 0 6px #67e8f9) brightness(1.4)"' : '') + '>';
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
  if (o.t === 'evo') {
    G.evo[o.id] = 1; G.wep[o.id] = 6; G.evoN++; banner(WEAP[o.id].en, 'Évolution débloquée'); shake(10); flashScreen('rgba(253,230,138,.5)', .4);
    if (!meta.st.evoSet.includes(o.id)) meta.st.evoSet.push(o.id); if (o.id === 'saw') saws = [];
  }
  if (o.t === 'heal') P.hp = Math.min(P.mhp, P.hp + 40); if (o.t === 'cash') G.coins += 15;
  const hp0 = P.mhp; stats(); if (P.mhp > hp0) P.hp += P.mhp - hp0;
  sfx('confirmation_002', .5); G.pend--; slots(); hide('o-lvl'); state = 'play'; checkAch();
}

/* ---------- Boucle ---------- */
let lastT = 0, hudT = 0, achT = 3;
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
    achT -= dt; if (achT <= 0 && state === 'play') { achT = 3; checkAch() }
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
  makeNeb(SECT[0].neb);
}
const NEBC = {};
function makeNeb(pal) {
  const key = pal.join('|'); if (NEBC[key]) { NEB = NEBC[key]; return }
  const s = 1024, c = mk(s, s), g = c.getContext('2d');
  const cols = pal.map(p => 'rgba(' + p + ',');
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = rnd(120, 340), col = cols[i % 4];
    for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, col + '.13)'); gr.addColorStop(1, col + '0)'); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2) }
  }
  NEB = NEBC[key] = cx.createPattern(c, 'repeat');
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
  // trous noirs
  for (const h of holes) {
    const grow = Math.min(1, (h.ml - h.life) / 1.2, h.life / 1), [X, Y] = W2S(h.x, h.y), k = Z * DPR; cx.setTransform(1, 0, 0, 1, 0, 0);
    const R = 430 * grow * k, core = h.r * grow * k;
    let gr = cx.createRadialGradient(X, Y, core * .5, X, Y, R); gr.addColorStop(0, 'rgba(168,85,247,.35)'); gr.addColorStop(.3, 'rgba(91,33,182,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = gr; cx.beginPath(); cx.arc(X, Y, R, 0, TAU); cx.fill();
    cx.strokeStyle = 'rgba(216,180,254,.5)'; cx.lineWidth = 3 * k;
    for (let i = 0; i < 3; i++) { cx.beginPath(); cx.arc(X, Y, core * (1.3 + i * .45), h.rot * (1 + i * .3) + i, h.rot * (1 + i * .3) + i + 2.2); cx.stroke() }
    gr = cx.createRadialGradient(X, Y, 0, X, Y, core); gr.addColorStop(0, '#000'); gr.addColorStop(.75, '#05010d'); gr.addColorStop(1, 'rgba(192,132,252,.9)');
    cx.fillStyle = gr; cx.beginPath(); cx.arc(X, Y, core, 0, TAU); cx.fill();
  }
  // mines
  for (const m of mines) {
    const bl = m.arm > 0 ? .4 : .6 + Math.sin(performance.now() / 90 + m.x) * .4;
    cx.globalCompositeOperation = 'lighter'; spr(glow('#fb7185'), m.x, m.y, 0, m.child ? .5 : .8, bl); cx.globalCompositeOperation = 'source-over';
    spr(MINE, m.x, m.y, performance.now() / 400, m.child ? .6 : .9);
  }
  // cristaux
  const pulse = 1 + Math.sin(performance.now() / 200) * .08;
  for (const g of gems) { const img = g.v < 3 ? GEM[0] : g.v < 12 ? GEM[1] : GEM[2]; spr(img, g.x, g.y, 0, (g.v < 3 ? .55 : g.v < 12 ? .7 : .9) * pulse) }
  for (const p of picks) {
    if (p.k === 'chest') { cx.globalCompositeOperation = 'lighter'; spr(glow('#fde68a'), p.x, p.y, 0, 2.4 * pulse, .8); cx.globalCompositeOperation = 'source-over'; spr(IMG.powerupYellow_star, p.x, p.y, Math.sin(performance.now() / 300) * .2, 1.4) }
    else {
      if (p.k !== 'coin') { cx.globalCompositeOperation = 'lighter'; spr(glow({ heal: '#4ade80', magnet: '#38bdf8', bomb: '#fde68a', frenzy: '#ef4444', shield: '#38bdf8', freeze: '#a5f3fc' }[p.k]), p.x, p.y, 0, 1 * pulse, .5); cx.globalCompositeOperation = 'source-over' }
      spr(IMG[{ coin: 'things_gold', heal: 'powerupRed_shield', magnet: 'powerupBlue_bolt', bomb: 'powerupYellow_star', frenzy: 'powerupRed_bolt', shield: 'powerupBlue_shield', freeze: 'powerupGreen_star' }[p.k]], p.x, p.y, 0, p.k === 'coin' ? .55 : .85);
    }
  }
  // visée des tireurs d'élite & laser des boss
  cx.setTransform(1, 0, 0, 1, 0, 0);
  for (const e of enemies) {
    if (e.aim > 0) { const [X, Y] = W2S(e.x, e.y), [PX, PY] = W2S(P.x, P.y); cx.strokeStyle = 'rgba(239,68,68,' + (.25 + (.8 - e.aim)) + ')'; cx.lineWidth = 1.5 * DPR; cx.setLineDash([8 * DPR, 6 * DPR]); cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(PX, PY); cx.stroke(); cx.setLineDash([]) }
    if (e.las) {
      const [X, Y] = W2S(e.x, e.y), L = e.las, ex = X + Math.cos(L.a) * 1100 * Z * DPR, ey = Y + Math.sin(L.a) * 1100 * Z * DPR;
      if (L.t < .9) { cx.strokeStyle = 'rgba(239,68,68,' + (.2 + Math.random() * .3) + ')'; cx.lineWidth = 3 * DPR; cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(ex, ey); cx.stroke() }
      else {
        cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
        cx.strokeStyle = 'rgba(244,63,94,.55)'; cx.lineWidth = (52 + Math.random() * 10) * Z * DPR; cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(ex, ey); cx.stroke();
        cx.strokeStyle = 'rgba(255,240,240,.95)'; cx.lineWidth = 14 * Z * DPR; cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(ex, ey); cx.stroke();
        cx.globalCompositeOperation = 'source-over';
      }
    }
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
    const img = IMG[e.img];
    const rot = e.d.spin && !e.boss ? e.a : e.a - UP;
    if (e.d.elite || e.boss || e.d.cargo) { cx.globalCompositeOperation = 'lighter'; spr(glow(e.boss ? (e.boss.tint || '#ef4444') : e.d.cargo ? '#fde68a' : e.aff ? AFF[e.aff].c : '#a855f7'), e.x, e.y, 0, e.r / 14, .55); cx.globalCompositeOperation = 'source-over' }
    spr(img, e.x, e.y, rot, e.sc);
    if (e.flash > 0 && FL[e.img]) spr(FL[e.img], e.x, e.y, rot, e.sc, .6);
    if (e.slow > 0) spr(glow('#67e8f9'), e.x, e.y, 0, e.r / 22, .35);
    if (e.frz > 0 || (G.freeze > 0 && !e.boss)) { cx.globalCompositeOperation = 'lighter'; spr(glow('#bae6fd'), e.x, e.y, 0, e.r / 16, .55); cx.globalCompositeOperation = 'source-over' }
    if (e.sh > 0) spr(IMG.shield2, e.x, e.y, e.a - UP + Math.PI, e.r / 50, .5 + e.sh / e.mhp * .4);
    if ((e.d.elite || e.d.cargo) && !e.boss && e.hp < e.mhp) { const [X, Y] = W2S(e.x, e.y - e.r - 12); cx.setTransform(1, 0, 0, 1, 0, 0); const bw = 40 * DPR; cx.fillStyle = 'rgba(0,0,0,.5)'; cx.fillRect(X - bw / 2, Y, bw, 4 * DPR); cx.fillStyle = e.d.cargo ? '#fde68a' : '#c084fc'; cx.fillRect(X - bw / 2, Y, bw * Math.max(0, e.hp / e.mhp), 4 * DPR) }
  }
  // scies
  cx.globalCompositeOperation = 'lighter';
  for (const s of saws) { spr(glow('#fb7185'), s.x, s.y, 0, s.rr / 22, .7); spr(SAW, s.x, s.y, performance.now() / 60, s.rr / 24) }
  // projectiles ennemis
  for (const b of ebul) spr(b.img, b.x, b.y, b.rot !== undefined ? b.rot + UP : 0, 1);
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
    if (G.frenzy > 0) { cx.globalCompositeOperation = 'lighter'; spr(glow('#ef4444'), P.x, P.y, 0, 1.9, .3 + Math.random() * .15); cx.globalCompositeOperation = 'source-over' }
    if (!(P.inv > 0 && P.dashT <= 0 && G.shield <= 0 && (performance.now() / 60 | 0) % 2)) spr(IMG[P.img], P.x, P.y, P.a + UP, .5);
    if (G.shield > 0 && (G.shield > 1.5 || (performance.now() / 100 | 0) % 2)) { cx.globalCompositeOperation = 'lighter'; spr(glow('#38bdf8'), P.x, P.y, 0, 1.6, .4); for (let i = 0; i < 2; i++) spr(IMG.shield2, P.x, P.y, performance.now() / 300 + i * Math.PI, .42, .8); cx.globalCompositeOperation = 'source-over' }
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
    if (f.k === 'frost') {
      const [X, Y] = W2S(f.x, f.y), r = (f.mr - (f.mr - f.r) * k * k) * Z * DPR;
      cx.fillStyle = 'rgba(186,230,253,' + k * .22 + ')'; cx.beginPath(); cx.arc(X, Y, r, 0, TAU); cx.fill();
      cx.strokeStyle = 'rgba(240,249,255,' + k + ')'; cx.lineWidth = 4 * Z * DPR; cx.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cx.beginPath(); cx.moveTo(X + Math.cos(a) * r * .55, Y + Math.sin(a) * r * .55); cx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); cx.stroke() }
    } else if (f.k === 'ring' || f.k === 'nova') {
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
  // flèches hors écran (boss, cargo)
  for (const b of enemies) {
    if (!(b.boss || b.d.cargo) || b.dead) continue; const dx = b.x - cam.x, dy = b.y - cam.y;
    if (Math.abs(dx) > W / 2 / Z || Math.abs(dy) > H / 2 / Z) {
      const a = Math.atan2(dy, dx), R = Math.min(W, H) / 2 - 40, X = (W / 2 + Math.cos(a) * R) * DPR, Y = (H / 2 + Math.sin(a) * R) * DPR;
      cx.setTransform(Math.cos(a) * DPR, Math.sin(a) * DPR, -Math.sin(a) * DPR, Math.cos(a) * DPR, X, Y); cx.fillStyle = b.boss ? '#ef4444' : '#fde68a'; cx.beginPath(); cx.moveTo(14, 0); cx.lineTo(-8, -10); cx.lineTo(-8, 10); cx.fill();
    }
  }
  if (G.freeze > 0) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = 'rgba(165,243,252,' + Math.min(.12, G.freeze * .05) + ')'; cx.fillRect(0, 0, cv.width, cv.height) }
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
  const cb = $('#combo'); if (G.combo >= 10) { cb.classList.add('on'); cb.innerHTML = '×' + G.combo + '<small>combo</small>'; cb.style.setProperty('--k', Math.max(0, G.comboT / 2)) } else cb.classList.remove('on');
  const dp = Math.max(0, P.dcd / P.dcdMax); $('#dash').style.setProperty('--p', (1 - dp) * 360 + 'deg'); $('#dash').classList.toggle('ready', dp <= 0);
  let b = '';
  if (G.frenzy > 0) b += '<span style="color:#fca5a5">Frénésie ' + Math.ceil(G.frenzy) + '</span>';
  if (G.shield > 0) b += '<span style="color:#7dd3fc">Bouclier ' + Math.ceil(G.shield) + '</span>';
  if (G.freeze > 0) b += '<span style="color:#cffafe">Stase ' + Math.ceil(G.freeze) + '</span>';
  $('#buffs').innerHTML = b;
}
function slots() {
  let h = '';
  for (const id in G.wep) h += '<div class="sl' + (G.evo[id] ? ' evo' : '') + '">' + icon({ t: 'w', id }) + '<i>' + (G.evo[id] ? '★' : G.wep[id]) + '</i></div>';
  for (const id in G.pas) h += '<div class="sl" style="color:#c4b5fd">' + SV[id] + '<i>' + G.pas[id] + '</i></div>';
  $('#slots').innerHTML = h;
}
const show = id => $('#' + id).classList.add('on'), hide = id => $('#' + id).classList.remove('on');
function title() {
  state = 'title'; ['o-end', 'o-pause', 'o-hang', 'o-help', 'o-lvl', 'o-prep', 'o-ach'].forEach(hide); show('o-title');
  $('#hud').classList.remove('on'); $('#pz').classList.remove('on'); $('#boss').classList.remove('on'); $('#dash').classList.remove('on'); $('#combo').classList.remove('on');
  $('#t-cr').textContent = meta.cr; $('#t-best').textContent = fmt(meta.best);
  const na = ACH.filter(a => meta.ach[a.id]).length; $('#b-ach').textContent = 'Succès ' + na + '/' + ACH.length;
  G = null; enemies = []; P = null; holes = []; saws = []; mines = []; makeNeb(SECT[meta.sec].neb);
}
function mutMul() { let s = 1; for (const m of MUT) if (G ? G.mut[m.id] : meta.mut.includes(m.id)) s += m.b; return s }
function prep() {
  hide('o-title'); show('o-prep');
  $('#secs').innerHTML = SECT.map((s, i) => { const lock = i >= meta.secU; return '<button class="sec' + (meta.sec === i ? ' sel' : '') + (lock ? ' lock' : '') + '" data-i="' + i + '" style="--c:' + s.c + '"><b>' + (lock ? 'Verrouillé' : s.n) + (meta.secW[i] ? ' <span>✓</span>' : '') + '</b><div>' + (lock ? 'Gagne le secteur ' + i + ' pour l\'ouvrir' : 'Secteur ' + (i + 1) + ' · ' + s.d) + '</div><em>' + (lock ? '' : 'PV ×' + s.hp + ' · crédits ×' + s.cr) + '</em></button>' }).join('');
  const rushOk = meta.secW[0];
  $('#modes').innerHTML = '<button class="g md' + (meta.mode === 'camp' ? ' sel' : '') + '" data-m="camp">Campagne<small>10 min · 4 boss</small></button><button class="g md' + (meta.mode === 'rush' ? ' sel' : '') + (rushOk ? '' : ' lock') + '" data-m="rush">Boss Rush<small>' + (rushOk ? '4 boss d\'affilée · ×1,2' : 'Gagne le secteur 1') + '</small></button>';
  const mutOk = meta.secW[0];
  $('#muts').innerHTML = mutOk ? MUT.map(m => '<button class="mut' + (meta.mut.includes(m.id) ? ' sel' : '') + '" data-u="' + m.id + '"><b>' + m.n + '</b><div>' + m.d + '</div><em>+' + Math.round(m.b * 100) + ' %</em></button>').join('') : '<div class="help" style="text-align:center">Gagne le secteur 1 pour débloquer les mutateurs : plus dur, mais plus de crédits.</div>';
  $('#mutb').textContent = meta.mut.length ? 'crédits ×' + mutMul().toFixed(2).replace('.', ',') : '';
  const s = SHIPS.find(x => x.id === meta.ship); $('#p-ship').innerHTML = '<img src="assets/img/' + s.img + '.png"><span><b>' + s.n + '</b>' + s.d + '</span>';
  document.querySelectorAll('.sec').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (i >= meta.secU) { sfx('sfx_shieldDown', .4); return } meta.sec = i; saveMeta(); sfx('click_002', .5); makeNeb(SECT[i].neb); prep() });
  document.querySelectorAll('.md').forEach(b => b.onclick = () => { if (b.dataset.m === 'rush' && !rushOk) { sfx('sfx_shieldDown', .4); return } meta.mode = b.dataset.m; saveMeta(); sfx('click_002', .5); prep() });
  document.querySelectorAll('.mut').forEach(b => b.onclick = () => { const id = b.dataset.u, i = meta.mut.indexOf(id); if (i >= 0) meta.mut.splice(i, 1); else meta.mut.push(id); saveMeta(); sfx('click_002', .5); prep() });
}
function start() {
  AC.resume(); newGame(); state = 'play'; ['o-title', 'o-end', 'o-prep'].forEach(hide); meta.st.runs++; saveMeta();
  $('#hud').classList.add('on'); $('#pz').classList.add('on'); $('#dash').classList.add('on'); $('#boss').classList.remove('on'); slots(); hud();
  banner(G.S.n, G.rush ? 'Boss Rush · 4 boss d\'affilée' : 'Survis 10 minutes' + (G.nMut ? ' · ' + G.nMut + ' mutateur' + (G.nMut > 1 ? 's' : '') : '')); sfx('phaserUp3', .6, .8);
}
function credits() { return Math.round((G.coins + Math.floor(G.t / 6)) * (1 + ML('rec') * .12) * (G.won ? 1.5 : 1) * G.S.cr * mutMul() * (1 + P.luck) * (G.rush ? 1.2 : 1)) }
function endGame(win) {
  if (state === 'over') return; state = 'over'; G.slow = 0; $('#boss').classList.remove('on'); $('#pz').classList.remove('on'); $('#dash').classList.remove('on'); $('#combo').classList.remove('on');
  const c = credits() - (G.paid || 0); G.paid = (G.paid || 0) + c; meta.cr += c; meta.best = Math.max(meta.best, G.t); meta.kills += G.kills - (G.kPaid || 0); G.kPaid = G.kills;
  let sub = '';
  if (win && !G.winPaid) {
    G.winPaid = 1; meta.wins++; meta.secW[G.sec] = 1; meta.st.mutW = Math.max(meta.st.mutW, G.nMut);
    if (G.rush) { meta.st.rushW++; if (G.sec === 3) meta.st.rush4 = 1 }
    if (G.sec + 1 < SECT.length && meta.secU < G.sec + 2) { meta.secU = G.sec + 2; sub = 'Nouveau secteur débloqué : ' + SECT[G.sec + 1].n }
  }
  saveMeta(); checkAch();
  $('#e-t').textContent = win ? 'Victoire !' : 'Vaisseau détruit';
  $('#e-s').textContent = win ? (sub || G.S.n + ' libéré') : (G.t >= meta.best ? 'Nouveau record !' : 'Record : ' + fmt(meta.best));
  $('#e-time').textContent = fmt(G.t); $('#e-lvl').textContent = G.lvl; $('#e-kill').textContent = G.kills; $('#e-cr').textContent = '+' + c;
  $('#e-combo').textContent = G.maxCombo; $('#e-boss').textContent = G.bossN;
  $('#b-rev').style.display = !win && G.rev > 0 ? '' : 'none'; $('#b-cont').style.display = win && !G.rush ? '' : 'none';
  show('o-end'); if (win) { sfx('threeTone1', .8); flashScreen('rgba(253,230,138,.6)', .5) }
}
function stNow() {
  return Object.assign({}, meta.st, {
    kills: meta.kills + (G && state !== 'over' ? G.kills - (G.kPaid || 0) : 0), secW: meta.secW, best: Math.max(meta.best, G ? G.t : 0),
    combo: Math.max(meta.st.combo, G ? G.maxCombo : 0), lvl: Math.max(meta.st.lvl, G ? G.lvl : 0), runEvo: G ? G.evoN : 0, runW: G ? Object.keys(G.wep).length : 0,
    ships: meta.ships.length, maxed: META.every(m => ML(m.id) >= m.max)
  });
}
let toastQ = [], toastOn = false;
function toast(h) { toastQ.push(h); if (!toastOn) nextToast() }
function nextToast() {
  const t = $('#toast'), h = toastQ.shift(); if (!h) { toastOn = false; return } toastOn = true;
  t.innerHTML = h; t.classList.add('on'); sfx('zapThreeToneUp', .5, 1.2, 0);
  setTimeout(() => { t.classList.remove('on'); setTimeout(nextToast, 400) }, 2600);
}
function checkAch() {
  if (G) { meta.st.combo = Math.max(meta.st.combo, G.maxCombo); meta.st.lvl = Math.max(meta.st.lvl, G.lvl) }
  const s = stNow(); let ch = false;
  for (const a of ACH) if (!meta.ach[a.id] && a.t(s)) { meta.ach[a.id] = 1; meta.cr += a.r; ch = true; toast('<small>Succès débloqué</small><b>' + a.n + '</b><span>+' + a.r + ' ◉</span>') }
  if (ch) saveMeta();
}
function achs() {
  hide('o-title'); show('o-ach'); const s = stNow();
  $('#a-cnt').innerHTML = '<b>' + ACH.filter(a => meta.ach[a.id]).length + '</b> / ' + ACH.length + ' débloqués';
  $('#achs').innerHTML = ACH.map(a => { const ok = meta.ach[a.id], p = !ok && a.p ? a.p(s) : null; return '<div class="ach' + (ok ? ' ok' : '') + '"><div class="x"><b>' + a.n + '</b><div>' + a.d + '</div>' + (p ? '<div class="bar"><i style="width:' + Math.min(100, p[0] / p[1] * 100) + '%"></i></div><small>' + Math.min(p[0], p[1]) + ' / ' + p[1] + '</small>' : '') + '</div><div class="c">' + (ok ? '✓' : '◉ ' + a.r) + '</div></div>' }).join('');
}
function hangar() {
  hide('o-title'); hide('o-prep'); show('o-hang'); $('#h-cr').textContent = meta.cr;
  $('#ships').innerHTML = SHIPS.map(s => { const own = meta.ships.includes(s.id); return '<button class="ship' + (meta.ship === s.id ? ' sel' : '') + '" data-s="' + s.id + '"><img src="assets/img/' + s.img + '.png"><b>' + s.n + '</b>' + s.d + (own ? '' : '<div class="p">◉ ' + s.price + '</div>') + '</button>' }).join('');
  $('#ups').innerHTML = META.map(m => { const l = ML(m.id), max = l >= m.max, cost = m.base * (l + 1); return '<button class="up' + (max || cost > meta.cr ? ' no' : '') + '" data-u="' + m.id + '"><div class="x"><b>' + m.n + (m.nw && !l ? ' <span class="nw">nouveau</span>' : '') + '</b><div>' + m.d + '</div><div class="pips">' + Array.from({ length: m.max }, (_, i) => '<i' + (i < l ? ' class="on"' : '') + '></i>').join('') + '</div></div><div class="c">' + (max ? 'MAX' : '◉ ' + cost) + '</div></button>' }).join('');
  document.querySelectorAll('.ship').forEach(b => b.onclick = () => {
    const s = SHIPS.find(x => x.id === b.dataset.s);
    if (!meta.ships.includes(s.id)) { if (meta.cr < s.price) { sfx('sfx_shieldDown', .4); return } meta.cr -= s.price; meta.ships.push(s.id); sfx('powerUp2', .6) } else sfx('click_002', .5);
    meta.ship = s.id; saveMeta(); checkAch(); hangar();
  });
  document.querySelectorAll('.up').forEach(b => b.onclick = () => {
    const m = META.find(x => x.id === b.dataset.u), l = ML(m.id), cost = m.base * (l + 1);
    if (l >= m.max || cost > meta.cr) { sfx('sfx_shieldDown', .4); return }
    meta.cr -= cost; meta.up[m.id] = l + 1; saveMeta(); sfx('confirmation_002', .6); checkAch(); hangar();
  });
}
function pause(on) {
  if (on && state === 'play') { state = 'pause'; show('o-pause'); $('#b-snd').textContent = 'Son : ' + (muted ? 'coupé' : 'activé') }
  else if (!on && state === 'pause') { state = 'play'; hide('o-pause'); lastT = performance.now() }
}
$('#b-play').onclick = () => { AC.resume(); sfx('click_002'); prep() };
$('#b-go').onclick = () => { sfx('click_002'); start() };
$('#b-pback').onclick = () => title();
$('#b-phang').onclick = () => { sfx('click_002'); hangar() };
$('#b-ach').onclick = () => { AC.resume(); sfx('click_002'); achs() };
$('#b-aback').onclick = () => title();
$('#dash').addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); dash() });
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
$('#b-rev').onclick = () => { G.rev--; P.hp = P.mhp * .6; P.inv = 2.5; hide('o-end'); state = 'play'; $('#pz').classList.add('on'); $('#dash').classList.add('on'); if (G.boss) $('#boss').classList.add('on'); flashScreen('rgba(255,255,255,.8)', .4); for (const e of enemies) if (!e.boss && Math.hypot(e.x - P.x, e.y - P.y) < 500) kill(e); ebul.length = 0; sfx('sfx_shieldUp', .8) };
$('#b-cont').onclick = () => { G.endless = true; hide('o-end'); state = 'play'; $('#pz').classList.add('on'); $('#dash').classList.add('on'); banner('Mode infini', 'Jusqu\'où iras-tu ?') };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true) });
addEventListener('keydown', e => { keys[e.code] = 1; if (e.code === 'Space' || e.code === 'ShiftLeft') dash(); if (e.code === 'Escape' || e.code === 'KeyP') state === 'pause' ? pause(false) : pause(true) });
addEventListener('keyup', e => keys[e.code] = 0);
cv.addEventListener('pointerdown', e => { AC.resume(); joy = { on: 1, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY, id: e.pointerId } });
addEventListener('pointermove', e => { if (joy && joy.on && e.pointerId === joy.id) { joy.x = e.clientX; joy.y = e.clientY; const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy); if (d > 80) { joy.ox = joy.x - dx / d * 80; joy.oy = joy.y - dy / d * 80 } } });
const endJoy = e => { if (joy && e.pointerId === joy.id) joy.on = 0 };
addEventListener('pointerup', endJoy); addEventListener('pointercancel', endJoy);

/* ---------- Démarrage ---------- */
Promise.all([loadImgs(), loadSfx()]).then(() => {
  for (const n of IMGN) if (IMG[n] && IMG[n].width < 200) FL[n] = tint(IMG[n], '#fff');
  GEM = [gem('#38bdf8'), gem('#4ade80'), gem('#f472b6')]; EB = orb('#f43f5e', 8); EB2 = orb('#fb923c', 7);
  ICE = orb('#a5f3fc', 6); EBM = orb('#e11d48', 11);
  MINE = mk(32, 32); { const g = MINE.getContext('2d'); g.translate(16, 16); g.strokeStyle = '#fecdd3'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); g.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); g.stroke() } g.fillStyle = '#9f1239'; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); g.fillStyle = '#fb7185'; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill() }
  SAW = mk(48, 48); { const g = SAW.getContext('2d'); g.translate(24, 24); g.fillStyle = '#fecdd3'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 15 : 23; g.lineTo(Math.cos(a) * r, Math.sin(a) * r) } g.closePath(); g.fill(); g.fillStyle = '#f43f5e'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill() }
  SMOKE = tint(IMG.smoke_04, '#6b5b95', 64);
  makeBg(); title();
  cx.font = '900 34px ui-rounded,-apple-system,sans-serif'; cx.fillText('0', -99, -99); cx.font = '900 24px ui-rounded,-apple-system,sans-serif'; cx.fillText('0', -99, -99);
  const l = $('#load'); l.style.opacity = 0; setTimeout(() => l.remove(), 400);
  requestAnimationFrame(loop);
});
