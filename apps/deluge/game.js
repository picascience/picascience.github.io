'use strict';
/* =========================================================
   DÉLUGE — tower defense contre une vraie crue.
   Inspiré de « Water TD » (Managagrau, 2026). Sans musique.
   ========================================================= */
const { World, makeRng } = window.DelugeSim;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);
const KEY = 'deluge:';
const GW = 144;          // largeur de la grille
const DT = 0.05;         // pas de simulation (s)
const SIMRATE = 2.5;     // secondes simulées par seconde réelle (x1)

/* ---------------- sauvegarde ---------------- */
function load(k, d) { try { const v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
function save(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { } }
const prog = Object.assign({ stars: {}, perles: 0, upg: {}, best: 0, tuto: 0, sound: 1 }, load('prog', {}));
const saveProg = () => save('prog', prog);
const has = id => !!prog.upg[id];

/* ---------------- niveaux ---------------- */
const LEVELS = [
  { name: 'Premier ruisseau', d: 'Une source, une vallée douce.', seed: 11, sources: [{ x: .5 }], meander: .12, waves: 6, r0: 7, ramp: .22, dmg: .2 },
  { name: 'La Fourche', d: 'Deux sources se rejoignent.', seed: 23, sources: [{ x: .24 }, { x: .76 }], meander: .1, waves: 8, r0: 11, ramp: .2, dmg: .18 },
  { name: 'Méandres', d: 'Sol meuble : la rivière creuse vite.', seed: 31, sources: [{ x: .45, f: 2.2 }], meander: .3, soil: 1.9, waves: 8, r0: 17, ramp: .22, dmg: .18 },
  { name: 'Canyon de basalte', d: 'Roche dure, courant violent.', seed: 7, style: 'canyon', sources: [{ x: .4 }], meander: .2, width: 3.4, waves: 9, r0: 16, ramp: .2, dmg: .16 },
  { name: 'Le Lac suspendu', d: 'Un barrage naturel… fragile.', seed: 5, style: 'lake', sources: [{ x: .5, y: .15 }], meander: .1, waves: 8, r0: 16, ramp: .22, dmg: .15 },
  { name: 'Delta', d: 'Trois sources, terrain plat.', seed: 41, sources: [{ x: .18 }, { x: .5 }, { x: .82 }], branches: 2, relief: 5, meander: .08, waves: 10, r0: 16, ramp: .2, dmg: .14 },
  { name: 'Archipel', d: 'Des îles qui fondent sous tes tours.', seed: 9, style: 'islands', sources: [{ x: .3 }, { x: .7 }], soil: 1.4, waves: 10, r0: 18, ramp: .2, dmg: .14 },
  { name: 'Le Déluge', d: 'Quatre sources. Douze vagues.', seed: 77, sources: [{ x: .14 }, { x: .38 }, { x: .62 }, { x: .86 }], soil: 1.3, meander: .07, waves: 12, r0: 20, ramp: .2, dmg: .12 },
];
function endlessCfg() {
  const s = (Math.random() * 1e9) | 0, r = makeRng(s), st = ['', '', 'canyon', 'islands'][(r() * 4) | 0];
  const n = 1 + ((r() * 3) | 0), src = [];
  for (let k = 0; k < n; k++) src.push({ x: (k + 0.5) / n + (r() - .5) * .1 });
  return { name: 'Crue sans fin', seed: s, style: st, sources: src, meander: .06 + r() * .2, soil: .8 + r() * .8, waves: 999, r0: 10, ramp: .16, dmg: .14, endless: true };
}

/* ---------------- tours ---------------- */
const TW = {
  fire: { name: 'Brasier', cost: 60, col: '#ff7a2f', range: 30, reload: 1.4, power: .6, rad: 4.6, d: 'Boule de feu qui évapore l\'eau à l\'impact.',
    br: [{ id: 'mortier', n: 'Mortier', d: 'Portée ×1,8, explosion géante' }, { id: 'napalm', n: 'Napalm', d: 'Laisse un brasier qui brûle 5 s' }] },
  ice: { name: 'Givre', cost: 75, col: '#8fe8ff', range: 24, reload: 2.4, power: .7, rad: 3.6, d: 'Gèle l\'eau : la glace bloque le courant puis fond.', lock: 'u_ice',
    br: [{ id: 'rempart', n: 'Rempart', d: 'Dresse un mur de glace en travers du courant' }, { id: 'blizzard', n: 'Blizzard', d: 'Zone ×1,6, glace 3× plus durable' }] },
  bolt: { name: 'Foudre', cost: 100, col: '#b58cff', range: 26, reload: 2.0, power: .5, chain: 40, d: 'L\'éclair court le long de l\'eau et la vaporise.', lock: 'u_bolt',
    br: [{ id: 'tempete', n: 'Tempête', d: 'Éclair 3× plus long' }, { id: 'surcharge', n: 'Surcharge', d: 'Vaporise 2,6× plus par case' }] },
  wind: { name: 'Souffle', cost: 70, col: '#e8f6ff', range: 20, reload: 0, power: 38, d: 'Renvoie le courant d\'où il vient.', lock: 'u_wind',
    br: [{ id: 'contre', n: 'Contre-courant', d: 'Force ×2, portée ×1,3' }, { id: 'cyclone', n: 'Cyclone', d: 'Aspire et vaporise ce qu\'il repousse' }] },
  pump: { name: 'Pompe', cost: 80, col: '#38d9a9', range: 6, reload: 0, power: 3.2, d: 'Aspire l\'eau proche et la change en énergie.',
    br: [{ id: 'station', n: 'Station', d: 'Débit ×2,2, rayon +3' }, { id: 'turbine', n: 'Turbine', d: 'Énergie ×2,5 par litre' }] },
};
const ORDER = ['fire', 'ice', 'bolt', 'wind', 'pump'];
const LVLM = [1, 1.45, 1.95, 2.4];

/* ---------------- atelier ---------------- */
const UPG = [];
UPG.push({ id: 'u_ice', g: 'ice', n: 'Débloquer Givre', d: 'Nouvelle tour', c: 15 });
UPG.push({ id: 'u_wind', g: 'wind', n: 'Débloquer Souffle', d: 'Nouvelle tour', c: 20 });
UPG.push({ id: 'u_bolt', g: 'bolt', n: 'Débloquer Foudre', d: 'Nouvelle tour', c: 30 });
for (const t of ORDER) {
  const req = TW[t].lock;
  UPG.push({ id: t + '_p1', g: t, n: 'Puissance I', d: '+12 % d\'effet', c: 10, req });
  UPG.push({ id: t + '_p2', g: t, n: 'Puissance II', d: '+12 % d\'effet', c: 22, req: t + '_p1' });
  UPG.push({ id: t + '_r', g: t, n: 'Portée', d: '+12 % de portée', c: 15, req });
  UPG.push({ id: t + '_A', g: t, n: 'Évolution ' + TW[t].br[0].n, d: TW[t].br[0].d, c: 22, req });
  UPG.push({ id: t + '_B', g: t, n: 'Évolution ' + TW[t].br[1].n, d: TW[t].br[1].d, c: 22, req });
}
UPG.push({ id: 'g_en1', g: 'all', n: 'Réserve I', d: '+40 énergie au départ', c: 10 });
UPG.push({ id: 'g_en2', g: 'all', n: 'Réserve II', d: '+40 énergie au départ', c: 20, req: 'g_en1' });
UPG.push({ id: 'g_en3', g: 'all', n: 'Réserve III', d: '+40 énergie au départ', c: 35, req: 'g_en2' });
UPG.push({ id: 'g_hp1', g: 'all', n: 'Citadelle I', d: '+25 points de structure', c: 15 });
UPG.push({ id: 'g_hp2', g: 'all', n: 'Citadelle II', d: '+25 points de structure', c: 30, req: 'g_hp1' });
UPG.push({ id: 'g_yield', g: 'all', n: 'Condenseurs', d: '+25 % d\'énergie par litre évaporé', c: 25 });
UPG.push({ id: 'g_sell', g: 'all', n: 'Recyclage', d: 'Revente à 85 % au lieu de 60 %', c: 10 });
UPG.push({ id: 'g_dike1', g: 'dike', n: 'Digues bon marché', d: 'Digues 40 % moins chères', c: 15 });
UPG.push({ id: 'g_dike2', g: 'dike', n: 'Digues de roche', d: 'Les digues s\'érodent 3× moins', c: 25, req: 'g_dike1' });
UPG.push({ id: 'g_found', g: 'all', n: 'Fondations', d: 'Les tours résistent 2× plus à l\'eau', c: 20 });

/* ---------------- son (synthèse, sans musique) ---------------- */
let AC = null; const lastS = {};
function snd(type) {
  if (!prog.sound) return;
  const now = performance.now(); if (lastS[type] && now - lastS[type] < 70) return; lastS[type] = now;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime, g = AC.createGain(); g.connect(AC.destination);
    const noise = (dur, f, q, vol, type2) => {
      const b = AC.createBuffer(1, AC.sampleRate * dur | 0, AC.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
      const s = AC.createBufferSource(); s.buffer = b; const fl = AC.createBiquadFilter(); fl.type = type2 || 'lowpass'; fl.frequency.value = f; fl.Q.value = q;
      s.connect(fl); fl.connect(g); g.gain.setValueAtTime(vol, t); s.start(t);
    };
    const tone = (f0, f1, dur, vol, w) => {
      const o = AC.createOscillator(); o.type = w || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      o.connect(g); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.start(t); o.stop(t + dur);
    };
    if (type === 'fire') noise(.35, 500, 1, .25);
    else if (type === 'boom') noise(.5, 260, 1, .35);
    else if (type === 'bolt') noise(.25, 3000, .7, .18, 'highpass');
    else if (type === 'ice') tone(1900, 2600, .18, .08, 'triangle');
    else if (type === 'place') tone(300, 160, .12, .2, 'square');
    else if (type === 'up') tone(500, 1100, .2, .12, 'triangle');
    else if (type === 'hit') tone(110, 50, .3, .25, 'sawtooth');
    else if (type === 'wave') tone(140, 90, .9, .16, 'triangle');
    else if (type === 'fall') noise(.7, 180, 1, .4);
    else if (type === 'click') tone(900, 700, .05, .06, 'square');
  } catch (e) { }
}

/* ---------------- état ---------------- */
let world = null, cfg = null, lvlIdx = -1, img = null, buf = null;
let G = null;            // partie en cours
let mode = 'menu';       // menu | game
let paused = false, speed = 1;
let cell = 3, GH = 256, DPR = Math.min(3, window.devicePixelRatio || 1);
let danger = null;
const mapC = $('map'), fxC = $('fx'), mctx = mapC.getContext('2d'), fx = fxC.getContext('2d');
let parts = [], fxs = [], texts = [];

function layout() {
  const app = $('app'), aw = app.clientWidth, ah = app.clientHeight - 46 - 96;
  if (!world) {
    cell = Math.min(aw / GW, ah / 200);
    GH = clamp(Math.floor(ah / cell), 200, 300);
  }
  cell = Math.min(aw / GW, ah / GH);
  const cw = Math.floor(GW * cell), ch = Math.floor(GH * cell);
  mapC.style.width = fxC.style.width = cw + 'px';
  mapC.style.height = fxC.style.height = ch + 'px';
  fxC.width = Math.round(cw * DPR); fxC.height = Math.round(ch * DPR);
  $('maps').style.width = cw + 'px'; $('maps').style.height = ch + 'px';
}

function makeWorld(c) {
  world = new World(GW, GH); world.generate(c);
  mapC.width = GW; mapC.height = GH;
  img = mctx.createImageData(GW, GH); buf = new Uint32Array(img.data.buffer);
  danger = new Float32Array(world.N);
  const b = world.base, maxD = Math.hypot(GW, GH);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) danger[y * GW + x] = 1 - Math.hypot(x - b.x, y - b.y) / maxD;
  layout();
}

/* ---------------- statistiques des tours ---------------- */
function stats(t) {
  const B = TW[t.type], m = LVLM[t.lvl - 1] * (1 + .12 * (has(t.type + '_p1') + has(t.type + '_p2')));
  const s = { range: B.range * (1 + .06 * (t.lvl - 1)) * (has(t.type + '_r') ? 1.12 : 1), reload: B.reload, power: B.power * m, rad: B.rad || 0, chain: B.chain || 0, melt: .06, gain: 1 };
  if (t.type === 'ice') s.rad *= 1 + .1 * (t.lvl - 1);
  if (t.type === 'fire') s.rad *= 1 + .08 * (t.lvl - 1);
  if (t.type === 'bolt') s.chain = Math.round(B.chain * (1 + .35 * (t.lvl - 1)));
  if (t.type === 'pump') s.range = B.range + (t.lvl - 1);
  switch (t.br) {
    case 'mortier': s.range *= 1.8; s.rad *= 1.5; s.reload *= 1.5; break;
    case 'napalm': s.burn = 5; break;
    case 'rempart': s.wall = 16; s.reload *= 1.2; break;
    case 'blizzard': s.rad *= 1.6; s.melt = .02; break;
    case 'tempete': s.chain *= 3; break;
    case 'surcharge': s.power *= 2.6; break;
    case 'contre': s.power *= 2; s.range *= 1.3; break;
    case 'cyclone': s.cyclone = 1; break;
    case 'station': s.power *= 2.2; s.range += 3; break;
    case 'turbine': s.gain = 2.5; break;
  }
  return s;
}
const towerCost = type => TW[type].cost;
const upCost = t => t.lvl < 3 ? Math.round(TW[t.type].cost * (t.lvl === 1 ? .75 : 1.05)) : Math.round(TW[t.type].cost * 1.5);
const dikeCost = () => has('g_dike1') ? 1.2 : 2;
const evapGain = () => .24 * (has('g_yield') ? 1.25 : 1);

function cellsInRange(t) {
  const s = stats(t), r = s.range, out = [];
  world.forDisk(t.x, t.y, r, i => out.push(i));
  t.cells = Int32Array.from(out); t.s = s;
}

/* ---------------- partie ---------------- */
function startLevel(idx) {
  lvlIdx = idx;
  cfg = idx === 'endless' ? endlessCfg() : LEVELS[idx];
  makeWorld(cfg);
  const hp = 100 + 25 * (has('g_hp1') + has('g_hp2'));
  G = { wave: 0, phase: 'build', waveT: 0, gapT: 0, finalT: 0, hp, hpMax: hp, energy: 150 + 40 * (has('g_en1') + has('g_en2') + has('g_en3')),
        towers: [], tool: null, sel: null, lastAbs: 0, lastSteam: 0, rAbs: 0, evap: 0, emitted: 0, lost: 0, hitT: 0, ghost: null, tuto: 0, dikeAcc: 0, earned: 0 };
  parts = []; fxs = []; texts = [];
  mode = 'game'; paused = false; speed = 1; $('bSpeed').textContent = 'x1';
  hideScreens(); showHud(true); buildBar(); closeSheet(); updateHud();
  if (lvlIdx === 0 && !prog.tuto) toast('Touche « Brasier », puis pose-le au bord de la rivière. La crue part du haut et fonce vers ta citadelle.', 6000);
  else toast(cfg.name + ' — ' + (cfg.endless ? 'tiens le plus longtemps possible.' : cfg.waves + ' vagues'), 2500);
}

const FLOW = 7;
function waveRate(k) { return FLOW * cfg.r0 * (1 + cfg.ramp * k) * (cfg.endless ? 1 + k * .03 : 1); }
function waveDur(k) { return 16 + Math.min(k, 10) * 1.2; }
function nextWave(early) {
  if (G.phase === 'wave') return;
  if (early && G.phase === 'between') { const b = Math.round(12 * (1 - G.gapT / 12)); if (b > 0) { G.energy += b; floatText(world.base.x, world.base.y - 14, '+' + b + ' en avance', '#fde68a'); } }
  G.phase = 'wave'; G.waveT = 0; snd('wave');
  if (G.wave === 0 && lvlIdx === 0 && !prog.tuto) setTimeout(() => G && toast('Astuce : outil « Digue » — glisse le doigt sur la carte pour relever le terrain et dévier l\'eau.', 5000), 9000);
}
function update(dt) {
  const w = world;
  if (G.phase === 'wave') {
    G.waveT += dt;
    const pulse = .7 + .3 * Math.sin(G.waveT * 1.1) + .15 * Math.sin(G.waveT * 3.3);
    const r = waveRate(G.wave) * pulse; w.emit(r, dt); G.emitted += r * dt;
    if (G.waveT >= waveDur(G.wave)) {
      G.wave++;
      const bonus = 25 + 5 * G.wave; G.energy += bonus; floatText(w.base.x, w.base.y - 14, '+' + bonus + ' fin de vague', '#fde68a');
      G.phase = (!cfg.endless && G.wave >= cfg.waves) ? 'final' : 'between'; G.gapT = 0; G.finalT = 0;
      if (cfg.endless && G.wave > prog.best) { prog.best = G.wave; saveProg(); }
    }
  } else if (G.phase === 'between') {
    G.gapT += dt; if (G.gapT >= 12) nextWave();
  } else if (G.phase === 'final') {
    G.finalT += dt;
    w.evapRate = .0025 + Math.min(.06, G.finalT * .002);
    if (!G.recede) { G.recede = 1; toast('Les sources se tarissent… tiens bon pendant que la crue reflue.', 3500); }
    if (G.finalT > 10 && ((w.totalWater() < 40 && G.rAbs < .25) || G.finalT > 75)) return endGame(true);
  }
  for (const t of G.towers) towerUpdate(t, dt);
  w.step(dt);
  const ab = w.absorbed - G.lastAbs; G.lastAbs = w.absorbed;
  G.rAbs = G.rAbs * Math.exp(-dt / 3) + ab;
  if (ab > 0.0005) {
    G.hp -= ab * cfg.dmg / 2.2; G.lost += ab;
    if (performance.now() - G.hitT > 400) { G.hitT = performance.now(); $('hp').classList.remove('hit'); void $('hp').offsetWidth; $('hp').classList.add('hit'); snd('hit'); }
    if (G.hp <= 0) { G.hp = 0; return endGame(false); }
  }
  const st = w.steam - G.lastSteam; G.lastSteam = w.steam;
  if (st > 0) { G.energy += st * evapGain(); G.evap += st; }
  // tours emportées
  for (const t of G.towers) {
    const wet = w.Wa[t.i] + w.I[t.i] * .5;
    const lim = has('g_found') ? .7 : .4;
    t.sub = wet > lim ? t.sub + dt : Math.max(0, t.sub - dt * .5);
    const eroded = t.h0 - w.T[t.i];
    if (t.sub > (has('g_found') ? 5 : 2.5) || eroded > (has('g_found') ? 2.4 : 1.3)) { t.dead = 1; collapse(t); }
  }
  if (G.towers.some(t => t.dead)) { G.towers = G.towers.filter(t => !t.dead); if (G.sel && G.sel.dead) closeSheet(); }
}

function addEnergy(t, litres, mult) {
  const e = litres * evapGain() * (mult || 1);
  G.energy += e; G.evap += litres; t.acc += e;
  if (t.acc > 4) { floatText(t.x, t.y - 4, '+' + Math.floor(t.acc), '#fde68a'); t.acc -= Math.floor(t.acc); }
}

function bestTarget(t, thr) {
  const Wa = world.Wa; let best = -1, bs = -1e9;
  const c = t.cells;
  for (let k = (t.scan = (t.scan + 1) % 2); k < c.length; k += 2) {
    const i = c[k], v = Wa[i]; if (v < thr) continue;
    const s = danger[i] * 3 + Math.min(v, 1.2) * .6;
    if (s > bs) { bs = s; best = i; }
  }
  return best;
}

function towerUpdate(t, dt) {
  const s = t.s, w = world;
  t.cd -= dt; t.flash = Math.max(0, t.flash - dt);
  if (t.type === 'pump') {
    const got = w.drain(t.x, t.y, s.range, s.power, dt);
    if (got > 0) { addEnergy(t, got, 2.2 * s.gain); t.spin += got * 3; if (Math.random() < got * 2) parts.push({ k: 'swirl', x: t.x + rnd(-s.range, s.range), y: t.y + rnd(-s.range, s.range), tx: t.x, ty: t.y, life: .6, max: .6 }); }
    return;
  }
  if (t.type === 'wind') {
    if (t.cd <= 0) { t.cd = .5; t.target = bestTarget(t, .03); }
    if (t.target < 0 || w.Wa[t.target] < .01) { t.on = 0; return; }
    const tx = t.target % GW, ty = (t.target / GW) | 0;
    const ax = tx - t.x, ay = ty - t.y, am = Math.hypot(ax, ay) || 1;
    t.ang = Math.atan2(ay, ax); t.on = 1;
    // direction : contre le courant local (sinon : loin de la base)
    let fx0 = 0, fy0 = 0;
    w.forDisk(tx, ty, 3, i => { fx0 += w.VX[i]; fy0 += w.VY[i]; });
    let m = Math.hypot(fx0, fy0), dx, dy;
    if (m > .2) { dx = -fx0 / m; dy = -fy0 / m; } else { dx = tx - w.base.x; dy = ty - w.base.y; m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m; }
    // mélange avec l'axe du souffle pour garder un cône cohérent
    dx = dx * .65 + ax / am * .35; dy = dy * .65 + ay / am * .35; m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    w.push(t.x, t.y, ax / am, ay / am, s.range, .78, s.power, dt);
    // le push est appliqué selon l'axe tour→cible ; on ajoute la composante anti-courant
    w.push(tx, ty, dx, dy, 5, -1, s.power * .8, dt);
    if (s.cyclone) { const e = w.evaporate(tx, ty, 3, .35 * dt * (LVLM[t.lvl - 1])); addEnergy(t, e); }
    t.spin += dt * 14;
    if (Math.random() < dt * 30) { const a = t.ang + rnd(-.35, .35), r0 = rnd(2, 5); parts.push({ k: 'gust', x: t.x + Math.cos(a) * r0, y: t.y + Math.sin(a) * r0, vx: Math.cos(a) * 26, vy: Math.sin(a) * 26, life: .5, max: .5 }); }
    return;
  }
  if (t.cd > 0) return;
  const tgt = bestTarget(t, t.type === 'bolt' ? .03 : .06);
  if (tgt < 0) { t.cd = .25; return; }
  const tx = tgt % GW + .5, ty = ((tgt / GW) | 0) + .5;
  t.ang = Math.atan2(ty - t.y, tx - t.x); t.flash = .2; t.cd = s.reload;
  if (t.type === 'fire') {
    const dist = Math.hypot(tx - t.x, ty - t.y);
    fxs.push({ k: 'ball', x0: t.x, y0: t.y, x1: tx, y1: ty, t: 0, dur: .25 + dist * .012, tw: t, s, big: t.br === 'mortier' });
    snd('fire');
  } else if (t.type === 'ice') {
    if (s.wall) { const pts = w.iceWall(tx, ty, s.wall, s.power, s.melt); fxs.push({ k: 'wall', pts, life: .5, max: .5 }); }
    const got = w.freeze(tx, ty, s.rad, s.power, s.melt);
    fxs.push({ k: 'beam', x0: t.x, y0: t.y, x1: tx, y1: ty, life: .3, max: .3, col: '#bff3ff' });
    for (let k = 0; k < 14; k++) parts.push({ k: 'shard', x: tx, y: ty, vx: rnd(-9, 9), vy: rnd(-9, 9), life: .6, max: .6 });
    snd('ice');
  } else if (t.type === 'bolt') {
    const r = w.chain(tx, ty, s.chain, s.power);
    addEnergy(t, r.got);
    fxs.push({ k: 'bolt', x0: t.x, y0: t.y - 2, segs: r.segs, life: .32, max: .32, tx, ty, seed: Math.random() * 1000 });
    for (let k = 0; k < r.segs.length; k += 4) { const sg = r.segs[k]; parts.push({ k: 'steam', x: sg[2], y: sg[3], vx: rnd(-1, 1), vy: rnd(-4, -1), life: 1, max: 1, r: rnd(1, 2.2) }); }
    snd('bolt');
  }
}

function impact(f) {
  const w = world, s = f.s;
  const got = w.evaporate(f.x1, f.y1, s.rad, s.power);
  if (f.tw && !f.tw.dead) addEnergy(f.tw, got); else { G.energy += got * evapGain(); }
  if (s.burn) w.ignite(f.x1, f.y1, s.rad * .8, s.burn);
  fxs.push({ k: 'ring', x: f.x1, y: f.y1, r: s.rad, life: .35, max: .35, col: '#ffb35c' });
  const n = Math.min(26, 6 + got * 3);
  for (let k = 0; k < n; k++) parts.push({ k: 'steam', x: f.x1 + rnd(-s.rad, s.rad) * .7, y: f.y1 + rnd(-s.rad, s.rad) * .7, vx: rnd(-1.5, 1.5), vy: rnd(-6, -2), life: rnd(.8, 1.5), max: 1.5, r: rnd(1.2, 2.8) });
  for (let k = 0; k < 8; k++) parts.push({ k: 'spark', x: f.x1, y: f.y1, vx: rnd(-14, 14), vy: rnd(-14, 14), life: .4, max: .4 });
  snd(f.big ? 'boom' : 'fire');
}

function collapse(t) {
  snd('fall');
  toast(TW[t.type].name + ' emporté par la crue !', 2200);
  for (let k = 0; k < 24; k++) parts.push({ k: 'debris', x: t.x, y: t.y, vx: rnd(-10, 10), vy: rnd(-10, 6), life: 1, max: 1, c: TW[t.type].col });
  world.raise(t.x, t.y, 2, -0.6);
}

function placeTower(type, x, y) {
  const c = towerCost(type);
  if (G.energy < c) { toast('Pas assez d\'énergie', 1200); return false; }
  if (!validSpot(x, y)) { toast('Emplacement impossible : il faut un sol sec, loin des autres tours.', 1800); return false; }
  G.energy -= c;
  world.raise(x, y, 2.2, .9);
  const t = { type, x, y, i: world.idx(x, y), lvl: 1, br: null, cd: .3, ang: -Math.PI / 2, sub: 0, flash: 0, spin: 0, acc: 0, scan: 0, target: -1, spent: c, on: 0 };
  t.h0 = world.T[t.i];
  cellsInRange(t);
  G.towers.push(t); snd('place');
  for (let k = 0; k < 12; k++) parts.push({ k: 'spark', x, y, vx: rnd(-8, 8), vy: rnd(-8, 8), life: .4, max: .4, c: TW[type].col });
  if (lvlIdx === 0 && !prog.tuto && G.towers.length === 1) toast('Bien ! Ajoute-en une 2e, puis touche « Lancer la crue ».', 4000);
  return true;
}
function validSpot(x, y) {
  const w = world;
  if (x < 3 || y < 3 || x > GW - 4 || y > GH - 4) return false;
  const i = w.idx(x, y);
  if (w.Wa[i] > .05 || w.I[i] > .05) return false;
  if (Math.hypot(x - w.base.x, y - w.base.y) < w.base.r + 4) return false;
  for (const s of w.sources) if (Math.hypot(x - s.x, y - s.y) < 6) return false;
  for (const t of G.towers) if (Math.hypot(x - t.x, y - t.y) < 5.5) return false;
  return true;
}

function endGame(win) {
  if (G.over) return; G.over = 1;
  const pct = G.hp / G.hpMax;
  let stars = 0, gain = 0;
  if (cfg.endless) { gain = G.wave * 2; }
  else if (win) {
    stars = pct >= .9 ? 3 : pct >= .5 ? 2 : 1;
    const old = prog.stars[lvlIdx] || 0;
    gain = Math.max(0, stars - old) * 10 + 4;
    prog.stars[lvlIdx] = Math.max(old, stars);
    if (lvlIdx === 0) prog.tuto = 1;
  }
  prog.perles += gain; saveProg();
  setTimeout(() => showEnd(win, stars, gain), win ? 400 : 900);
}

/* ---------------- effets visuels ---------------- */
function floatText(x, y, s, col) { texts.push({ x, y, s, col, life: 1.2 }); }
function stepFx(dt) {
  for (const f of fxs) {
    if (f.k === 'ball') { f.t += dt; if (f.t >= f.dur && !f.done) { f.done = 1; impact(f); } }
    else f.life -= dt;
  }
  fxs = fxs.filter(f => f.k === 'ball' ? !f.done : f.life > 0);
  for (const p of parts) {
    p.life -= dt;
    if (p.k === 'swirl') { p.x += (p.tx - p.x) * dt * 5; p.y += (p.ty - p.y) * dt * 5; }
    else { p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; if (p.k === 'spark' || p.k === 'shard' || p.k === 'debris') { p.vx *= .9; p.vy *= .9; } if (p.k === 'steam') p.r += dt * 1.5; }
  }
  parts = parts.filter(p => p.life > 0);
  if (parts.length > 700) parts.splice(0, parts.length - 700);
  for (const t of texts) { t.life -= dt; t.y -= dt * 5; }
  texts = texts.filter(t => t.life > 0);
}

/* ---------------- dessin ---------------- */
function drawTower(c, type, x, y, r, ang, lvl, br, spin, flash, time) {
  const col = TW[type].col;
  c.save(); c.translate(x, y);
  // socle
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(.25 * r, .45 * r, r * 1.05, r * .8, 0, 0, 7); c.fill();
  c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath();
  c.fillStyle = '#1b2a3a'; c.fill(); c.lineWidth = r * .12; c.strokeStyle = '#3a5672'; c.stroke();
  c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; c.lineTo(Math.cos(a) * r * .72, Math.sin(a) * r * .72); } c.closePath();
  c.fillStyle = '#26384c'; c.fill();
  if (type === 'fire') {
    c.rotate(ang);
    c.fillStyle = '#5a2a14'; c.fillRect(0, -r * .22, r * (br === 'mortier' ? 1.15 : .95), r * .44);
    c.fillStyle = col; c.fillRect(r * .55, -r * .26, r * .3, r * .52);
    c.beginPath(); c.arc(0, 0, r * .48, 0, 7); c.fillStyle = flash > 0 ? '#ffe2a8' : col; c.fill();
    c.beginPath(); c.arc(-r * .1, -r * .12, r * .18, 0, 7); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
    if (br === 'napalm') { c.beginPath(); c.arc(0, 0, r * .25, 0, 7); c.fillStyle = '#ff3d1f'; c.fill(); }
  } else if (type === 'ice') {
    c.rotate(time * .8);
    c.beginPath(); c.moveTo(0, -r * .78); c.lineTo(r * .48, 0); c.lineTo(0, r * .78); c.lineTo(-r * .48, 0); c.closePath();
    c.fillStyle = flash > 0 ? '#ffffff' : col; c.fill(); c.lineWidth = r * .08; c.strokeStyle = '#e8fbff'; c.stroke();
    c.beginPath(); c.moveTo(0, -r * .78); c.lineTo(0, r * .78); c.strokeStyle = 'rgba(40,120,170,.6)'; c.stroke();
    if (br === 'rempart') { c.fillStyle = '#e8fbff'; c.fillRect(-r * .75, -r * .1, r * 1.5, r * .2); }
    if (br === 'blizzard') { c.rotate(Math.PI / 4); c.beginPath(); c.moveTo(0, -r * .6); c.lineTo(r * .3, 0); c.lineTo(0, r * .6); c.lineTo(-r * .3, 0); c.closePath(); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); }
  } else if (type === 'bolt') {
    c.fillStyle = '#3b2a5c'; c.fillRect(-r * .16, -r * .7, r * .32, r * .9);
    for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(0, -r * (.05 + k * .22), r * (.5 - k * .09), r * .12, 0, 0, 7); c.fillStyle = k % 2 ? '#7c5cc4' : '#a888ff'; c.fill(); }
    c.beginPath(); c.arc(0, -r * .78, r * (.3 + (flash > 0 ? .1 : 0)), 0, 7); c.fillStyle = flash > 0 ? '#fff' : '#d4c2ff'; c.fill();
    c.shadowColor = col; c.shadowBlur = 8; c.beginPath(); c.arc(0, -r * .78, r * .16, 0, 7); c.fillStyle = '#fff'; c.fill(); c.shadowBlur = 0;
    if (br === 'tempete') { c.strokeStyle = '#d4c2ff'; c.lineWidth = r * .07; c.beginPath(); c.arc(0, -r * .78, r * .48, 0, 7); c.stroke(); }
  } else if (type === 'wind') {
    c.rotate(ang);
    c.fillStyle = '#c9d8e6'; c.fillRect(-r * .2, -r * .5, r * .55, r * 1);
    c.translate(r * .42, 0);
    c.save(); c.scale(.35, 1); c.rotate(spin);
    for (let k = 0; k < 3; k++) { c.rotate(Math.PI * 2 / 3); c.beginPath(); c.ellipse(0, -r * .38, r * .2, r * .38, 0, 0, 7); c.fillStyle = br === 'cyclone' ? '#9ff0ff' : col; c.fill(); }
    c.restore();
    c.beginPath(); c.arc(0, 0, r * .14, 0, 7); c.fillStyle = '#5a7590'; c.fill();
    if (br === 'contre') { c.fillStyle = '#7fd0ff'; c.fillRect(-r * .75, -r * .5, r * .18, r); }
  } else if (type === 'pump') {
    c.rotate(spin * .2);
    c.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, rr = k % 2 ? r * .62 : r * .76; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath();
    c.fillStyle = br === 'turbine' ? '#fde68a' : col; c.fill();
    c.beginPath(); c.arc(0, 0, r * .42, 0, 7); c.fillStyle = '#0e3b4a'; c.fill();
    c.beginPath(); c.arc(0, 0, r * .26, 0, 7); c.fillStyle = br === 'station' ? '#7ff5d4' : '#2fb48a'; c.fill();
  }
  c.restore();
  // niveaux
  if (lvl > 1) { c.fillStyle = '#fde68a'; for (let k = 0; k < lvl - 1; k++) { c.beginPath(); c.arc(x - r * .5 + k * r * .5, y + r * 1.02, r * .14, 0, 7); c.fill(); } }
}
function iconCanvas(type, size) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size * DPR;
  const c = cv.getContext('2d'); c.scale(DPR, DPR);
  if (type === 'dike') {
    c.fillStyle = '#6b4a2e'; c.beginPath(); c.moveTo(size * .08, size * .78); c.quadraticCurveTo(size * .5, size * .1, size * .92, size * .78); c.fill();
    c.fillStyle = '#a8794c'; c.beginPath(); c.moveTo(size * .2, size * .78); c.quadraticCurveTo(size * .5, size * .28, size * .8, size * .78); c.fill();
    c.fillStyle = '#4fc3f7'; c.fillRect(0, size * .78, size, size * .14);
    return cv;
  }
  drawTower(c, type, size / 2, size / 2 + size * .04, size * .36, -Math.PI / 4, 1, null, .6, 0, .4);
  return cv;
}

function drawBase(c, b, t) {
  const hit = G ? clamp(1 - (performance.now() - G.hitT) / 500, 0, 1) : 0;
  c.save(); c.translate(b.x + .5, b.y + .5);
  const r = b.r + 1;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(.6, 1, r, 0, 7); c.fill();
  // murailles : octogone
  const oct = (rr) => { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); };
  oct(r); c.fillStyle = '#2a3446'; c.fill(); c.lineWidth = .6; c.strokeStyle = '#56657f'; c.stroke();
  oct(r * .78); c.fillStyle = '#3a475e'; c.fill();
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; c.fillStyle = '#6b7a94'; c.fillRect(Math.cos(a) * r - .9, Math.sin(a) * r - .9, 1.8, 1.8); }
  // étoile à 8 branches
  c.rotate(t * .15);
  c.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, rr = k % 2 ? r * .3 : r * .55; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath();
  c.fillStyle = hit > 0 ? `rgb(255,${(200 - hit * 120) | 0},${(160 - hit * 100) | 0})` : '#fde68a'; c.shadowColor = hit > 0 ? '#ff4d5e' : '#fde68a'; c.shadowBlur = 10 + 6 * Math.sin(t * 2); c.fill(); c.shadowBlur = 0;
  c.beginPath(); c.arc(0, 0, r * .18, 0, 7); c.fillStyle = '#fff'; c.fill();
  c.restore();
}
function drawSource(c, s, t, active) {
  c.save(); c.translate(s.x + .5, s.y + .5);
  const k = active ? 1 : .5;
  for (let j = 0; j < 3; j++) { const ph = (t * .8 + j / 3) % 1; c.beginPath(); c.arc(0, 0, 2 + ph * 6, 0, 7); c.strokeStyle = `rgba(120,220,255,${(1 - ph) * .6 * k})`; c.lineWidth = .5; c.stroke(); }
  c.beginPath(); c.arc(0, 0, 2.2, 0, 7); c.fillStyle = active ? '#0b5fa5' : '#0b3a66'; c.fill(); c.lineWidth = .7; c.strokeStyle = '#7fe6ff'; c.stroke();
  c.restore();
}

let simTime = 0;
function draw(now) {
  const t = now / 1000;
  world.render(buf, simTime);
  mctx.putImageData(img, 0, 0);
  const s = cell * DPR;
  fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, fxC.width, fxC.height);
  fx.setTransform(s, 0, 0, s, 0, 0);
  const active = G && G.phase === 'wave';
  for (const src of world.sources) drawSource(fx, src, t, mode === 'menu' || active);
  drawBase(fx, world.base, t);
  // fumée de napalm / vapeur
  for (const p of parts) {
    const a = clamp(p.life / p.max, 0, 1);
    if (p.k === 'steam') { fx.fillStyle = `rgba(235,245,255,${a * .5})`; fx.beginPath(); fx.arc(p.x, p.y, p.r, 0, 7); fx.fill(); }
  }
  if (G) {
    if (G.sel) { const st = G.sel.s; fx.beginPath(); fx.arc(G.sel.x, G.sel.y, st.range, 0, 7); fx.fillStyle = 'rgba(95,225,255,.08)'; fx.fill(); fx.lineWidth = .4; fx.strokeStyle = 'rgba(95,225,255,.7)'; fx.setLineDash([1.5, 1]); fx.stroke(); fx.setLineDash([]); }
    for (const tw of G.towers) {
      const blink = tw.sub > .8 && Math.sin(t * 18) > 0;
      if (blink) { fx.beginPath(); fx.arc(tw.x, tw.y, 3.6, 0, 7); fx.fillStyle = 'rgba(255,80,90,.45)'; fx.fill(); }
      drawTower(fx, tw.type, tw.x, tw.y, 2.6, tw.ang, tw.lvl, tw.br, tw.spin, tw.flash, t);
    }
  }
  for (const f of fxs) {
    if (f.k === 'ball') {
      const k = Math.min(1, f.t / f.dur), x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * (f.big ? 14 : 6);
      fx.shadowColor = '#ff8a2a'; fx.shadowBlur = 12;
      fx.beginPath(); fx.arc(x, y, f.big ? 1.8 : 1.2, 0, 7); fx.fillStyle = '#ffd27a'; fx.fill();
      fx.shadowBlur = 0;
      if (Math.random() < .7) parts.push({ k: 'ember', x, y, vx: rnd(-1, 1), vy: rnd(-1, 1), life: .3, max: .3 });
    } else if (f.k === 'ring') {
      const k = 1 - f.life / f.max; fx.beginPath(); fx.arc(f.x, f.y, f.r * (.4 + k * .9), 0, 7); fx.lineWidth = .8 * (1 - k) + .1; fx.strokeStyle = `rgba(255,190,110,${1 - k})`; fx.stroke();
    } else if (f.k === 'beam') {
      const a = f.life / f.max; fx.lineWidth = .9 * a; fx.strokeStyle = `rgba(200,245,255,${a})`; fx.beginPath(); fx.moveTo(f.x0, f.y0); fx.lineTo(f.x1, f.y1); fx.stroke();
    } else if (f.k === 'wall') {
      const a = f.life / f.max; fx.lineWidth = 2.4 * a; fx.strokeStyle = `rgba(230,250,255,${a})`; fx.beginPath(); f.pts.forEach((p, k) => k ? fx.lineTo(p[0], p[1]) : fx.moveTo(p[0], p[1])); fx.stroke();
    } else if (f.k === 'bolt') {
      const a = f.life / f.max;
      fx.lineCap = 'round';
      let sd = f.seed | 0; const jr = () => { sd = (sd * 16807) % 2147483647; return (sd / 2147483647 - .5) * 1.4; };
      for (const pass of [0, 1]) {
        fx.lineWidth = pass ? .35 : 1.3; fx.strokeStyle = pass ? `rgba(255,255,255,${a})` : `rgba(170,130,255,${a * .6})`;
        fx.beginPath();
        fx.moveTo(f.x0, f.y0); let px = f.x0, py = f.y0; const n = 5;
        for (let k = 1; k <= n; k++) { const x = f.x0 + (f.tx - f.x0) * k / n + (k < n ? jr() * 2 : 0), y = f.y0 + (f.ty - f.y0) * k / n + (k < n ? jr() * 2 : 0); fx.lineTo(x, y); px = x; py = y; }
        for (const sg of f.segs) { fx.moveTo(sg[0] + .5 + jr() * .3, sg[1] + .5 + jr() * .3); fx.lineTo(sg[2] + .5 + jr() * .3, sg[3] + .5 + jr() * .3); }
        fx.stroke();
      }
    }
  }
  for (const p of parts) {
    const a = clamp(p.life / p.max, 0, 1);
    if (p.k === 'spark' || p.k === 'ember') { fx.fillStyle = p.c || `rgba(255,${(160 + 80 * a) | 0},80,${a})`; fx.globalAlpha = a; fx.fillRect(p.x - .4, p.y - .4, .8, .8); fx.globalAlpha = 1; }
    else if (p.k === 'shard') { fx.fillStyle = `rgba(220,250,255,${a})`; fx.fillRect(p.x - .4, p.y - .4, .8, .8); }
    else if (p.k === 'debris') { fx.globalAlpha = a; fx.fillStyle = p.c; fx.fillRect(p.x - .6, p.y - .6, 1.2, 1.2); fx.globalAlpha = 1; }
    else if (p.k === 'gust') { fx.strokeStyle = `rgba(255,255,255,${a * .6})`; fx.lineWidth = .3; fx.beginPath(); fx.moveTo(p.x, p.y); fx.lineTo(p.x - p.vx * .06, p.y - p.vy * .06); fx.stroke(); }
    else if (p.k === 'swirl') { fx.fillStyle = `rgba(120,255,210,${a})`; fx.fillRect(p.x - .35, p.y - .35, .7, .7); }
  }
  // fantôme de placement
  if (G && G.ghost) {
    const gh = G.ghost, ok = validSpot(gh.x, gh.y) && G.energy >= towerCost(gh.type);
    const fake = { type: gh.type, x: gh.x, y: gh.y, lvl: 1, br: null };
    const r = stats(fake).range;
    fx.beginPath(); fx.arc(gh.x, gh.y, r, 0, 7); fx.fillStyle = ok ? 'rgba(95,225,255,.1)' : 'rgba(255,80,90,.12)'; fx.fill();
    fx.lineWidth = .4; fx.strokeStyle = ok ? 'rgba(95,225,255,.8)' : 'rgba(255,90,100,.8)'; fx.stroke();
    fx.globalAlpha = .85; drawTower(fx, gh.type, gh.x, gh.y, 2.6, -Math.PI / 2, 1, null, 0, 0, t); fx.globalAlpha = 1;
    if (!ok) { fx.strokeStyle = '#ff5d6c'; fx.lineWidth = .6; fx.beginPath(); fx.moveTo(gh.x - 2, gh.y - 2); fx.lineTo(gh.x + 2, gh.y + 2); fx.moveTo(gh.x + 2, gh.y - 2); fx.lineTo(gh.x - 2, gh.y + 2); fx.stroke(); }
  }
  if (G && G.tool === 'dike' && G.dikePt) { fx.beginPath(); fx.arc(G.dikePt.x, G.dikePt.y, 2.2, 0, 7); fx.strokeStyle = 'rgba(253,230,138,.9)'; fx.lineWidth = .4; fx.stroke(); }
  fx.font = 'bold 3.2px -apple-system,Helvetica,Arial,sans-serif'; fx.textAlign = 'center';
  for (const tx of texts) { fx.globalAlpha = clamp(tx.life, 0, 1); fx.fillStyle = '#000'; fx.fillText(tx.s, tx.x + .2, tx.y + .2); fx.fillStyle = tx.col; fx.fillText(tx.s, tx.x, tx.y); }
  fx.globalAlpha = 1;
}

/* ---------------- boucle ---------------- */
let last = performance.now(), acc = 0, hudT = 0, demoT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!world) return;
  if (mode === 'menu') {
    acc += dt * SIMRATE;
    let n = 0; while (acc >= DT && n < 4) { world.emit(10 + 6 * Math.sin(simTime * .4), DT); world.step(DT); simTime += DT; acc -= DT; n++; }
    demoT -= dt;
    if (demoT < 0) { demoT = rnd(.7, 1.6); demoStrike(); }
    stepFx(dt * SIMRATE);
  } else if (G && !paused && !G.over) {
    acc += dt * SIMRATE * speed;
    let n = 0; const maxN = 4 * speed;
    while (acc >= DT && n < maxN && !G.over) { update(DT); simTime += DT; acc -= DT; n++; }
    if (n >= maxN) acc = 0;
    stepFx(dt * SIMRATE * speed);
    hudT -= dt; if (hudT < 0) { hudT = .1; updateHud(); }
  }
  draw(now);
}
function demoStrike() {
  const w = world; let best = -1;
  for (let k = 0; k < 60; k++) { const i = (Math.random() * w.N) | 0; if (w.Wa[i] > .1) { best = i; break; } }
  if (best < 0) return;
  const x = best % GW, y = (best / GW) | 0;
  if (Math.random() < .5) {
    const r = w.chain(x, y, 50, .3);
    fxs.push({ k: 'bolt', x0: x + rnd(-20, 20), y0: y - 30, segs: r.segs, life: .3, max: .3, tx: x, ty: y, seed: Math.random() * 999 });
  } else {
    fxs.push({ k: 'ball', x0: x + rnd(-25, 25), y0: y + rnd(10, 25), x1: x, y1: y, t: 0, dur: .5, tw: null, s: { rad: 4, power: .5 } });
  }
}
// en mode menu, impact() ne doit pas toucher à G
const _impact = impact;
impact = function (f) { if (!G) { const got = world.evaporate(f.x1, f.y1, f.s.rad, f.s.power); for (let k = 0; k < 12; k++) parts.push({ k: 'steam', x: f.x1 + rnd(-3, 3), y: f.y1 + rnd(-3, 3), vx: rnd(-1, 1), vy: rnd(-5, -2), life: 1.2, max: 1.5, r: rnd(1.2, 2.6) }); fxs.push({ k: 'ring', x: f.x1, y: f.y1, r: 4, life: .35, max: .35 }); return; } _impact(f); };

/* ---------------- interface ---------------- */
function showHud(on) { for (const id of ['hud', 'bar']) $(id).style.display = on ? '' : 'none'; if (!on) { $('go').classList.remove('show'); closeSheet(); } }
function hideScreens() { document.querySelectorAll('.screen').forEach(s => s.classList.remove('show')); }
function showScreen(id) { hideScreens(); $(id).classList.add('show'); $(id).scrollTop = 0; }
let toastT = 0;
function toast(msg, ms) { const el = $('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms || 2000); }

const TOOLS = ['fire', 'ice', 'bolt', 'wind', 'pump', 'dike'];
function unlocked(type) { return type === 'dike' || !TW[type].lock || has(TW[type].lock); }
function buildBar() {
  const bar = $('bar'); bar.innerHTML = '';
  for (const type of TOOLS) {
    const b = document.createElement('button'); b.className = 'tool'; b.dataset.t = type;
    b.appendChild(iconCanvas(type, 40));
    const n = document.createElement('div'); n.className = 'n'; n.textContent = type === 'dike' ? 'Digue' : TW[type].name; b.appendChild(n);
    const c = document.createElement('div'); c.className = 'c'; c.textContent = type === 'dike' ? (has('g_dike1') ? '1,2' : '2') + '/pas' : TW[type].cost; b.appendChild(c);
    if (!unlocked(type)) { b.classList.add('lock'); c.textContent = 'Atelier'; }
    b.onclick = () => {
      snd('click');
      if (!unlocked(type)) { toast('Débloque ' + TW[type].name + ' dans l\'Atelier.', 1600); return; }
      closeSheet();
      G.tool = G.tool === type ? null : type; refreshBar();
      if (G.tool === 'dike') toast('Glisse le doigt sur la carte pour élever une digue.', 2200);
      else if (G.tool) toast(TW[type].name + ' : ' + TW[type].d + ' Glisse puis lâche pour poser.', 2600);
    };
    bar.appendChild(b);
  }
  refreshBar();
}
function refreshBar() {
  if (!G) return;
  for (const b of $('bar').children) {
    const type = b.dataset.t;
    b.classList.toggle('on', G.tool === type);
    if (type !== 'dike' && unlocked(type)) b.classList.toggle('poor', G.energy < TW[type].cost);
  }
}
function updateHud() {
  if (!G) return;
  $('hpTxt').textContent = Math.ceil(G.hp);
  $('enTxt').textContent = Math.floor(G.energy);
  const tot = cfg.endless ? '∞' : cfg.waves;
  $('wTxt').textContent = Math.min(G.wave + (G.phase === 'wave' ? 1 : 0), cfg.endless ? 1e9 : cfg.waves) + '/' + tot;
  let p = 0;
  if (G.phase === 'wave') p = G.waveT / waveDur(G.wave);
  else if (G.phase === 'between') p = 1 - G.gapT / 12;
  else if (G.phase === 'final') p = 1;
  $('wbar').firstElementChild.style.width = (p * 100) + '%';
  $('wbar').firstElementChild.style.background = G.phase === 'wave' ? 'linear-gradient(90deg,#2aa7ff,#5fe1ff)' : '#3c5a7a';
  const go = $('go');
  if (G.phase === 'build') { go.innerHTML = 'Lancer la crue'; go.classList.add('show'); }
  else if (G.phase === 'between') { go.innerHTML = 'Vague suivante <small>' + Math.ceil((12 - G.gapT) / SIMRATE) + ' s</small>'; go.classList.add('show'); }
  else go.classList.remove('show');
  if ($('sheet').classList.contains('show')) go.classList.remove('show');
  refreshBar();
  if (G.sel) refreshSheetButtons();
}

/* ---------- fiche d'une tour ---------- */
function openSheet(t) {
  G.sel = t; G.tool = null; refreshBar();
  const sh = $('sheet'); sh.innerHTML = ''; sh.classList.add('show'); $('go').classList.remove('show');
  sh.appendChild(iconCanvas(t.type, 52));
  const info = document.createElement('div'); info.className = 'info';
  const brn = t.br ? TW[t.type].br.find(b => b.id === t.br).n : null;
  info.innerHTML = `<div class="t">${TW[t.type].name}<small>${brn ? brn : 'niv. ' + t.lvl}</small></div><div class="d">${describe(t)}</div>`;
  sh.appendChild(info);
  const acts = document.createElement('div'); acts.className = 'acts';
  if (t.lvl < 3) {
    const b = document.createElement('button'); b.className = 'act up'; b.id = 'aUp';
    b.textContent = 'Améliorer ' + upCost(t); b.onclick = () => upgrade(t); acts.appendChild(b);
  } else if (!t.br) {
    const row = document.createElement('div'); row.className = 'brs';
    TW[t.type].br.forEach((br, k) => {
      const okU = has(t.type + (k ? '_B' : '_A'));
      const b = document.createElement('button'); b.className = 'act br'; b.dataset.k = k;
      b.innerHTML = `${br.n} · ${upCost(t)}<small>${okU ? br.d : 'À débloquer dans l\'Atelier'}</small>`;
      if (!okU) b.disabled = true;
      b.onclick = () => branch(t, br.id); row.appendChild(b);
    });
    info.appendChild(row); row.style.marginTop = '6px';
  }
  const sell = document.createElement('button'); sell.className = 'act'; sell.textContent = 'Vendre ' + sellValue(t); sell.onclick = () => sellTower(t); acts.appendChild(sell);
  const x = document.createElement('button'); x.className = 'act x'; x.textContent = '×'; x.onclick = closeSheet;
  sh.appendChild(acts); sh.appendChild(x);
  refreshSheetButtons();
}
function describe(t) {
  const s = t.s;
  switch (t.type) {
    case 'fire': return `Portée ${s.range.toFixed(0)} · rayon ${s.rad.toFixed(1)} · tir ${(s.reload / SIMRATE).toFixed(1)} s${s.burn ? ' · brasier ' + s.burn + ' s' : ''}`;
    case 'ice': return `Portée ${s.range.toFixed(0)} · zone ${s.rad.toFixed(1)}${s.wall ? ' · mur ' + s.wall : ''} · fonte ${s.melt < .05 ? 'lente' : 'normale'}`;
    case 'bolt': return `Portée ${s.range.toFixed(0)} · éclair ${s.chain} cases · ${(s.power * 10).toFixed(1)} L/case`;
    case 'wind': return `Portée ${s.range.toFixed(0)} · force ${s.power.toFixed(0)}${s.cyclone ? ' · vaporise' : ''}`;
    case 'pump': return `Rayon ${s.range} · ${(s.power * SIMRATE).toFixed(1)} L/s · énergie ×${(2.2 * s.gain).toFixed(1)}`;
  }
}
function refreshSheetButtons() {
  const t = G.sel; if (!t) return;
  const up = $('aUp'); if (up) up.disabled = G.energy < upCost(t);
  document.querySelectorAll('#sheet .act.br').forEach(b => { const k = +b.dataset.k; b.disabled = !has(t.type + (k ? '_B' : '_A')) || G.energy < upCost(t); });
}
function closeSheet() { $('sheet').classList.remove('show'); if (G) G.sel = null; }
function sellValue(t) { return Math.floor(t.spent * (has('g_sell') ? .85 : .6)); }
function upgrade(t) { const c = upCost(t); if (G.energy < c) return; G.energy -= c; t.spent += c; t.lvl++; cellsInRange(t); snd('up'); burst(t); openSheet(t); }
function branch(t, id) { const c = upCost(t); if (G.energy < c) return; G.energy -= c; t.spent += c; t.lvl = 4; t.br = id; cellsInRange(t); snd('up'); burst(t); openSheet(t); }
function sellTower(t) { G.energy += sellValue(t); G.towers = G.towers.filter(x => x !== t); closeSheet(); snd('click'); floatText(t.x, t.y, '+' + sellValue(t), '#fde68a'); }
function burst(t) { for (let k = 0; k < 18; k++) parts.push({ k: 'spark', x: t.x, y: t.y, vx: rnd(-12, 12), vy: rnd(-12, 12), life: .5, max: .5, c: '#fde68a' }); }

/* ---------- toucher ---------- */
function toGrid(e) {
  const r = fxC.getBoundingClientRect(), p = e.touches ? (e.touches[0] || e.changedTouches[0]) : e;
  return { x: (p.clientX - r.left) / cell, y: (p.clientY - r.top) / cell };
}
let touching = false, lastDike = null;
function down(e) {
  if (mode !== 'game' || !G || G.over || paused) return;
  e.preventDefault(); touching = true;
  const p = toGrid(e);
  if (G.tool === 'dike') { lastDike = null; dikeAt(p); return; }
  if (G.tool) { G.ghost = { type: G.tool, x: Math.round(p.x), y: Math.round(p.y - 7) }; return; }
  // sélection d'une tour
  let best = null, bd = 6;
  for (const t of G.towers) { const d = Math.hypot(t.x - p.x, t.y - p.y); if (d < bd) { bd = d; best = t; } }
  if (best) openSheet(best); else closeSheet();
}
function move(e) {
  if (!touching || !G) return; e.preventDefault();
  const p = toGrid(e);
  if (G.tool === 'dike') { dikeAt(p); return; }
  if (G.ghost) { G.ghost.x = Math.round(p.x); G.ghost.y = Math.round(p.y - 7); }
}
function up(e) {
  if (!touching || !G) return; touching = false;
  if (G.tool === 'dike') { G.dikePt = null; lastDike = null; return; }
  if (G.ghost) {
    const gh = G.ghost; G.ghost = null;
    if (placeTower(gh.type, gh.x, gh.y)) { if (G.energy < towerCost(gh.type)) G.tool = null; refreshBar(); }
  }
}
function dikeAt(p) {
  const w = world; G.dikePt = p;
  if (Math.hypot(p.x - w.base.x, p.y - w.base.y) < w.base.r + 3) return;
  const pts = [];
  if (lastDike) { const d = Math.hypot(p.x - lastDike.x, p.y - lastDike.y); const n = Math.floor(d / .8); for (let k = 1; k <= n; k++) pts.push({ x: lastDike.x + (p.x - lastDike.x) * k / n, y: lastDike.y + (p.y - lastDike.y) * k / n }); if (n) lastDike = pts[pts.length - 1]; }
  else { pts.push(p); lastDike = p; }
  for (const q of pts) {
    if (G.energy < dikeCost()) { toast('Plus d\'énergie pour la digue', 1000); return; }
    const i = w.idx(q.x, q.y); if (w.T[i] > w.T0[i] + 3.5) continue;
    G.energy -= dikeCost();
    w.raise(q.x, q.y, 1.7, .8);
    if (has('g_dike2')) w.forDisk(q.x, q.y, 1.7, j => { w.E[j] = Math.min(w.E[j], .27); });
    if (Math.random() < .5) parts.push({ k: 'debris', x: q.x, y: q.y, vx: rnd(-3, 3), vy: rnd(-3, 3), life: .4, max: .4, c: '#c89a62' });
  }
}
fxC.addEventListener('touchstart', down, { passive: false });
fxC.addEventListener('touchmove', move, { passive: false });
fxC.addEventListener('touchend', up); fxC.addEventListener('touchcancel', up);
let mdown = false;
fxC.addEventListener('mousedown', e => { mdown = true; down(e); });
window.addEventListener('mousemove', e => { if (mdown) move(e); });
window.addEventListener('mouseup', e => { if (mdown) { mdown = false; up(e); } });

$('go').onclick = () => { if (!G) return; snd('click'); nextWave(true); updateHud(); };
$('bSpeed').onclick = () => { speed = speed === 1 ? 2 : speed === 2 ? 3 : 1; $('bSpeed').textContent = 'x' + speed; snd('click'); };
$('bPause').onclick = () => { if (!G || G.over) return; paused = true; showPause(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'game' && G && !G.over && !paused) { paused = true; showPause(); } });

function showPause() {
  const s = $('sPause');
  s.innerHTML = `<div class="panel"><h2>Pause</h2><div class="tag" style="margin:0">${cfg.name}</div>
    <button class="big main" id="pRes">Reprendre</button><button class="big" id="pRe">Recommencer</button>
    <button class="big" id="pSnd">Sons : ${prog.sound ? 'activés' : 'coupés'}</button><button class="big" id="pQuit">Quitter</button></div>`;
  showScreen('sPause');
  $('pRes').onclick = () => { paused = false; hideScreens(); };
  $('pRe').onclick = () => startLevel(lvlIdx);
  $('pSnd').onclick = () => { prog.sound = prog.sound ? 0 : 1; saveProg(); showPause(); };
  $('pQuit').onclick = () => toMenu();
}
const STAR = on => `<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 16.9 5.9 20.4l1.5-6.8L2.2 9l6.9-.7z" fill="${on ? '#fde68a' : '#24364a'}" stroke="${on ? '#fff3c4' : '#35506b'}" stroke-width="1"/></svg>`;
const STARS = n => `<span style="display:inline-flex;gap:1px">${[0, 1, 2].map(k => `<svg viewBox="0 0 24 24" width="12" height="12"><path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 16.9 5.9 20.4l1.5-6.8L2.2 9l6.9-.7z" fill="${k < n ? '#fde68a' : '#3a4d63'}"/></svg>`).join('')}</span>`;
const PERLE = `<svg class="i" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="#7fe6ff"/><circle cx="6" cy="6" r="2" fill="#fff" opacity=".8"/></svg>`;

function showEnd(win, stars, gain) {
  const s = $('sEnd');
  const title = cfg.endless ? 'La crue a gagné' : win ? 'Citadelle sauvée !' : 'Submergée…';
  const hasNext = win && typeof lvlIdx === 'number' && lvlIdx < LEVELS.length - 1;
  s.innerHTML = `<div class="panel"><h2>${title}</h2>
    ${!cfg.endless && win ? `<div class="stars">${[0, 1, 2].map(k => STAR(k < stars)).join('')}</div>` : ''}
    <div class="kv">
      ${cfg.endless ? `<span>Vagues tenues</span><b>${G.wave}</b><span>Record</span><b>${prog.best}</b>` : `<span>Structure</span><b>${Math.ceil(G.hp)} / ${G.hpMax}</b>`}
      <span>Eau vaporisée / pompée</span><b>${Math.round(G.evap * 10)} L</b>
      <span>Eau dans la citadelle</span><b>${Math.round(G.lost * 10)} L</b>
      <span>Perles gagnées</span><b style="color:#7fe6ff">+${gain}</b>
    </div>
    <div class="row" style="width:100%">${hasNext ? `<button class="big main" id="eNext">Suivant</button>` : ''}<button class="big ${hasNext ? '' : 'main'}" id="eRe">Rejouer</button></div>
    <div class="row" style="width:100%"><button class="big" id="eShop">Atelier</button><button class="big" id="eMenu">Menu</button></div></div>`;
  showHud(false); showScreen('sEnd');
  if (hasNext) $('eNext').onclick = () => startLevel(lvlIdx + 1);
  $('eRe').onclick = () => startLevel(lvlIdx);
  $('eShop').onclick = () => showShop('sEnd');
  $('eMenu').onclick = () => toMenu();
}

/* ---------- menus ---------- */
function toMenu() {
  G = null; mode = 'menu'; paused = false; showHud(false);
  makeWorld(LEVELS[2]); simTime = 0; parts = []; fxs = []; texts = [];
  for (let k = 0; k < 400; k++) { world.emit(12, DT); world.step(DT); }
  showScreen('sMenu'); $('mPerles').innerHTML = PERLE + ' ' + prog.perles;
}
const thumbs = {};
function thumb(i) {
  if (thumbs[i]) return thumbs[i];
  const L = LEVELS[i], w = new World(GW, 256); w.generate(L);
  for (let k = 0; k < 220; k++) { w.emit(L.r0 * 5, DT); w.step(DT); }
  const cv = document.createElement('canvas'); cv.width = GW; cv.height = 256;
  const c = cv.getContext('2d'), im = c.createImageData(GW, 256); w.render(new Uint32Array(im.data.buffer), 1); c.putImageData(im, 0, 0);
  // citadelle
  c.fillStyle = '#fde68a'; c.beginPath(); c.arc(w.base.x, w.base.y, 5, 0, 7); c.fill();
  return thumbs[i] = cv.toDataURL();
}
function totalStars() { return Object.values(prog.stars).reduce((a, b) => a + b, 0); }
function showLevels() {
  const s = $('sLevels');
  s.innerHTML = `<div class="top"><button class="back" id="lBack">‹</button><h2>Campagne</h2><div class="perles">${STARS(1)} ${totalStars()}/${LEVELS.length * 3}</div></div><div class="grid" id="lGrid"></div>`;
  showScreen('sLevels');
  $('lBack').onclick = () => showScreen('sMenu');
  const grid = $('lGrid');
  LEVELS.forEach((L, i) => {
    const open = i === 0 || prog.stars[i - 1] > 0;
    const b = document.createElement('button'); b.className = 'card' + (open ? '' : ' lk');
    b.innerHTML = `<canvas></canvas><div class="num">${i + 1}</div>${prog.stars[i] ? `<div class="st">${STARS(prog.stars[i])}</div>` : ''}<div class="m"><b>${L.name}</b><span>${open ? L.d : 'Termine le niveau précédent'}</span></div>`;
    const im = new Image(); im.onload = () => { const cv = b.querySelector('canvas'); cv.width = GW; cv.height = 220; cv.getContext('2d').drawImage(im, 0, 0, GW, 256, 0, 0, GW, 220); };
    setTimeout(() => { im.src = thumb(i); }, 30 + i * 40);
    b.onclick = () => { if (!open) { toast('Termine d\'abord le niveau ' + i, 1400); return; } snd('click'); startLevel(i); };
    grid.appendChild(b);
  });
}
function showShop(backTo) {
  const s = $('sShop');
  s.innerHTML = `<div class="top"><button class="back" id="sBack">‹</button><h2>Atelier</h2><div class="perles">${PERLE} ${prog.perles}</div></div>
    <div class="help">Gagne des <b>perles</b> en finissant des niveaux (10 par nouvelle étoile) et en Crue sans fin (2 par vague).</div>`;
  const groups = [['all', 'Citadelle', null], ['dike', 'Digues', 'dike'], ...ORDER.map(t => [t, TW[t].name, t])];
  for (const [g, title, ic] of groups) {
    const sec = document.createElement('div'); sec.className = 'sec';
    if (ic) sec.appendChild(iconCanvas(ic, 28));
    sec.appendChild(document.createTextNode(title)); s.appendChild(sec);
    const box = document.createElement('div'); box.className = 'ups'; s.appendChild(box);
    for (const u of UPG.filter(u => u.g === g)) {
      const own = has(u.id), reqOk = !u.req || has(u.req), afford = prog.perles >= u.c;
      const b = document.createElement('button'); b.className = 'up' + (own ? ' own' : (!reqOk || !afford) ? ' no' : '');
      b.innerHTML = `<b>${u.n}</b><span>${!reqOk ? 'Requiert : ' + (UPG.find(x => x.id === u.req) || {}).n : u.d}</span><i>${own ? 'Acquis' : PERLE + ' ' + u.c}</i>`;
      b.onclick = () => {
        if (own) return;
        if (!reqOk) { toast('Débloque d\'abord : ' + UPG.find(x => x.id === u.req).n, 1500); return; }
        if (!afford) { toast('Pas assez de perles', 1200); return; }
        prog.perles -= u.c; prog.upg[u.id] = 1; saveProg(); snd('up'); showShop(backTo);
      };
      box.appendChild(b);
    }
  }
  showScreen('sShop'); s.scrollTop = 0;
  $('sBack').onclick = () => { if (backTo === 'sEnd') toMenu(); else { showScreen('sMenu'); $('mPerles').innerHTML = PERLE + ' ' + prog.perles; } };
}
function showHelp() {
  const s = $('sHelp');
  s.innerHTML = `<div class="top"><button class="back" id="hBack">‹</button><h2>Comment jouer</h2></div>
  <div class="help">
  <p>L'eau jaillit des <b>sources</b> en haut et dévale le relief vers ta <b>citadelle</b>. Chaque litre qui y entre l'abîme. Ce n'est pas une armée : c'est un vrai fluide. Il s'accumule, cherche les failles, déborde, et <b>creuse le terrain</b> (les traces ocre sont des berges érodées).</p>
  <p><b>Poser une tour</b> : touche son bouton, glisse le doigt (la tour apparaît au-dessus) puis lâche sur un sol <b>sec</b>. Touche une tour pour l'améliorer. Au niveau 3, elle évolue en l'une de ses 2 formes (à débloquer dans l'Atelier).</p>
  <p><b>Attention</b> : une tour inondée trop longtemps, ou dont la berge s'effondre, est <b>emportée</b>. Elle clignote en rouge avant de tomber.</p>
  <p><b>Brasier</b> évapore à l'impact. <b>Givre</b> fige l'eau : la glace bloque le courant… puis fond. <b>Foudre</b> court le long de la rivière. <b>Souffle</b> renvoie l'eau vers l'amont. <b>Pompe</b> aspire et rapporte beaucoup d'énergie.</p>
  <p><b>Digue</b> : glisse le doigt pour relever le sol. Dévie la crue vers tes tours, ou loin de la citadelle. L'eau finira par la ronger.</p>
  <p>L'<b>énergie</b> vient de l'eau détruite et des fins de vague. Lancer une vague en avance rapporte un bonus.</p>
  </div>`;
  showScreen('sHelp'); $('hBack').onclick = () => showScreen('sMenu');
}
$('mPlay').onclick = () => { snd('click'); showLevels(); };
$('mEndless').onclick = () => { snd('click'); startLevel('endless'); };
$('mShop').onclick = () => { snd('click'); showShop('sMenu'); };
$('mHelp').onclick = () => { snd('click'); showHelp(); };
window.addEventListener('resize', () => { if (world) layout(); });

/* ---------------- démarrage ---------------- */
layout();
toMenu();
requestAnimationFrame(frame);
