'use strict';
/* ===== Salle 1 : Fléchettes (Or) ===== */
const TIERS = [
  { n: 'BULLSEYE !', m: 1.5, c: '#ef4444', d: '#7f1d1d' },
  { n: 'SUPER BULLSEYE !', m: 2, c: '#a855f7', d: '#4c1d95' },
  { n: 'DUPER BULLSEYE !', m: 3, c: '#3b82f6', d: '#1e3a8a' },
  { n: 'ULTRA BULLSEYE !', m: 5, c: '#facc15', d: '#854d0e' },
  { n: 'TURBO BULLSEYE !', m: 8, c: '#22c55e', d: '#14532d' },
  { n: 'ROYAL BULLSEYE !', m: 12, c: '#f97316', d: '#7c2d12' },
  { n: 'PINNACLE BULLSEYE !', m: 20, c: '#ffffff', d: '#be185d' },
];
// --- améliorations
U({ id: 'nug', name: 'Pépites améliorées', desc: l => `+2 or de base par fléchette (actuel : ${3 + 2 * l})`, cost: 8, g: 1.55, max: 30 });
U({ id: 'bigb', name: 'Grand bullseye', desc: l => `Cibles 12 % plus grandes (niv. ${l})`, cost: 30, g: 1.7, max: 10 });
U({ id: 'zone', name: 'Cible supplémentaire', desc: l => `+1 cible sur le plateau (${1 + l} → ${2 + l})`, cost: 70, g: 3.2, max: 5 });
['tier1', 'tier2', 'tier3', 'tier4', 'tier5', 'tier6'].forEach((id, i) => U({
  id, name: `Cible ${['violette', 'bleue', 'jaune', 'verte', 'orange', 'PINNACLE'][i]} x${TIERS[i + 1].m}`,
  desc: () => `Débloque les ${TIERS[i + 1].n.toLowerCase().replace(' !', '')} qui valent x${TIERS[i + 1].m}`,
  cost: [200, 1800, 12000, 70000, 260000, 800000][i], req: () => i === 0 || L('tier' + i) > 0
}));
U({ id: 'acc', name: 'Visée stable', desc: l => `Dispersion -20 % (niv. ${l})`, cost: 45, g: 2, max: 8 });
U({ id: 'fast', name: 'Bras rapide', desc: l => `Lancers 15 % plus rapides (niv. ${l})`, cost: 90, g: 2.15, max: 8 });
U({ id: 'fancy', name: 'Empennage chic', desc: l => `Toutes les fléchettes x1,5 or (x${fmt(Math.pow(1.5, l))})`, cost: 500, g: 9, max: 5 });
U({ id: 'multi', name: 'Lancer multiple', desc: l => `+1 fléchette par lancer (${1 + l + (S.lotto.jack[1] ? 1 : 0)} actuellement)`, cost: 300, g: 5.5, max: 6 });
U({ id: 'gun', name: 'Tourelle Cliquetante', desc: () => 'Un robot-tourelle tire des mini-fléchettes tout seul', cost: 4000 });
U({ id: 'gunsp', name: 'Machinerie rapide', desc: l => `Tourelle 20 % plus rapide (niv. ${l})`, cost: 2200, g: 2, max: 10, req: () => L('gun') });
U({ id: 'gunval', name: 'Mini-fléchettes lourdes', desc: l => `Mini-fléchettes +50 % d'or (niv. ${l})`, cost: 6000, g: 3, max: 8, req: () => L('gun') });
U({ id: 'trial', name: 'Mode Épreuve', desc: () => '15 s de défi : ton meilleur score devient un multiplicateur permanent', cost: 5000 });
U({ id: 'mage', name: 'Magicien Mécanique', desc: () => 'Toutes les 10 fléchettes, une fléchette arcane x10', cost: 12000 });
U({ id: 'arcf', name: 'Arcanes fréquentes', desc: l => `Fléchette arcane toutes les ${Math.max(4, 10 - l)} fléchettes`, cost: 16000, g: 2.4, max: 6, req: () => L('mage') });
U({ id: 'fire', name: 'Fléchettes explosives', desc: () => 'Les arcanes explosent et touchent toutes les cibles autour', cost: 60000, req: () => L('mage') });
U({ id: 'shadow', name: 'Royaume des Ombres', desc: () => 'Combats les Ombres : chaque victoire = x1,5 or pour toujours', cost: 25000 });
U({ id: 'stay', name: 'Séjour prolongé', desc: l => `+5 s dans le Royaume des Ombres (${20 + 5 * l} s)`, cost: 30000, g: 2.6, max: 6, req: () => L('shadow') });
U({ id: 'auto', name: 'Lancer automatique', desc: () => 'Lance tout seul toutes les 16,7 s, même dans les autres salles', cost: 65000 });
U({ id: 'autosp', name: 'Automate huilé', desc: l => `Lancer auto 25 % plus rapide (${(16.67 * Math.pow(0.75, l)).toFixed(1)} s)`, cost: 90000, g: 2.2, max: 8, req: () => L('auto') });
U({ id: 'gnug', name: 'Pépites dorées', desc: l => `Or x2 (x${Math.pow(2, l)})`, cost: 40000, g: 12, max: 4 });

const D = {
  id: 'darts', name: 'Salle des Fléchettes', ci: 0,
  zones: [], darts: [], stuck: [], tz: [], mode: 'play', mt: 0, score: 0, boss: null, holdP: null, cd: 0,
  gunT: 0, autoT: 0, shots: [], hint: true, bottleShake: 0, flash: 0,
  geo() { const W = G.W, H = G.H; this.bx = W / 2; this.by = Math.round(H * 0.42); this.R = Math.round(Math.min(W * 0.42, H * 0.31)); this.bot = { x: 16, y: this.by + this.R - 2 }; this.gunP = { x: 26, y: H - 16 }; this.cache = null; },
  mult() {
    let m = Math.pow(1.5, L('fancy')) * Math.pow(2, L('gnug')) * (1 + S.darts.trial / 100) * Math.pow(1.5, S.darts.boss);
    m *= S.darts.bottle >= 40 ? 1.35 : S.darts.bottle >= 12 ? 1.1 : 1;
    m *= Math.pow(3, L('xg1')) * Math.pow(4, L('xg2')) * Math.pow(5, L('xg3')) * Math.pow(6, L('xg4'));
    return m;
  },
  base() { return 3 + 2 * L('nug'); },
  nDarts() { return 1 + L('multi') + (S.lotto.jack[1] ? 1 : 0); },
  spread() { return 9 * Math.pow(0.8, L('acc')); },
  cool() { return 0.85 * Math.pow(0.85, L('fast')); },
  zr() { return 6 * (1 + 0.12 * L('bigb')); },
  maxTier() { let t = 0; for (let i = 1; i <= 6; i++) if (L('tier' + i)) t = i; return t; },
  newZone(z) {
    const mt = this.maxTier(); let w = [], s = 0;
    for (let i = 0; i <= mt; i++) { const v = Math.pow(0.62, i); w.push(v); s += v; }
    let r = Math.random() * s, t = 0; for (; t < mt; t++) { r -= w[t]; if (r <= 0) break; }
    const a = Math.random() * 6.28, d = Math.random() * (this.R - this.zr() - 4), sp = this.mode === 'trial' ? 38 : 9 + t * 1.5;
    const an = Math.random() * 6.28;
    return Object.assign(z || {}, { x: this.bx + Math.cos(a) * d, y: this.by + Math.sin(a) * d, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, t, wait: 0, born: 0 });
  },
  syncZones() {
    const n = this.mode === 'trial' ? 6 : 1 + L('zone');
    while (this.zones.length < n) this.zones.push(this.newZone());
    while (this.zones.length > n) this.zones.pop();
  },
  init() { this.geo(); this.syncZones(); },
  resize() { this.geo(); this.zones = []; this.syncZones(); },
  enter() { this.syncZones(); },
  // ----- lancers
  throwAt(x, y, auto) {
    const n = this.nDarts(), sp = this.spread();
    snd('throw');
    for (let i = 0; i < n; i++) {
      S.darts.n++; S.st.throws++;
      const arc = L('mage') && S.darts.n % Math.max(4, 10 - L('arcf')) === 0;
      const off = i === 0 ? sp : sp + 5 + i * 1.5;
      const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * off;
      this.darts.push({ sx: this.bx + rnd(-15, 15), sy: G.H + 10, tx: x + Math.cos(a) * d, ty: y + Math.sin(a) * d, t: -i * 0.05, dur: 0.17, arc, mini: false });
    }
    ach('first');
  },
  autoThrow() {
    const z = this.zones.filter(z => !z.wait).sort((a, b) => b.t - a.t)[0];
    if (z) this.throwAt(z.x, z.y, true); else this.throwAt(this.bx, this.by, true);
  },
  gunShot() {
    let tx, ty;
    if (this.mode === 'shadow') { tx = this.bx + rnd(-20, 20); ty = this.by + rnd(-18, 18); }
    else { const z = pick(this.zones.filter(z => !z.wait)) || { x: this.bx, y: this.by }; tx = z.x + rnd(-8, 8); ty = z.y + rnd(-8, 8); }
    this.darts.push({ sx: this.gunP.x, sy: this.gunP.y - 16, tx, ty, t: 0, dur: 0.12, arc: false, mini: true });
    snd('gun');
  },
  gunMult() { return 0.4 * Math.pow(1.5, L('gunval')) * (S.darts.goldGun ? 3 : 1); },
  land(d) {
    const x = d.tx, y = d.ty;
    if (this.mode === 'shadow') return this.hitBoss(d);
    // bouteille
    const b = this.bot;
    if (!d.mini && this.mode === 'play' && x > b.x - 5 && x < b.x + 5 && y > b.y - 16 && y < b.y + 2) {
      S.darts.bottle++; this.bottleShake = 0.3; snd('thud'); burst(x, y, ['#9fe', '#fff', '#6cc'], 6);
      if (S.darts.bottle === 12) { ach('bot1'); toast('La bouteille brille : +10 % d\'or', 'blue'); }
      if (S.darts.bottle === 40) { ach('bot2'); toast('Bouteille de métal : +35 % d\'or', 'blue'); }
      const v = this.base() * mult('gold') * 2; earn('gold', v); ftxt(x, y - 8, '+' + fmt(v), '#9fe');
      return;
    }
    const dx = x - this.bx, dy = y - this.by;
    if (dx * dx + dy * dy > this.R * this.R) { snd('miss'); ftxt(x, y, 'RATÉ', '#999'); this.stuck.push({ x, y, l: 0.6, fall: 1, arc: d.arc, mini: d.mini }); return; }
    this.stuck.push({ x, y, l: d.mini ? 0.6 : 1.4, arc: d.arc, mini: d.mini });
    S.st.hits++;
    let hits = [];
    const zr = this.zr();
    const rad = d.arc && L('fire') ? zr + 16 : zr;
    for (const z of this.zones) { if (z.wait) continue; const q = (z.x - x) ** 2 + (z.y - y) ** 2; if (q < rad * rad) hits.push(z); }
    if (d.arc && L('fire')) { burst(x, y, ['#c084fc', '#f0abfc', '#fff', '#f97316'], 24, 90, 20); G.shake = 0.2; }
    if (!(d.arc && L('fire'))) hits = hits.sort((a, b) => b.t - a.t).slice(0, 1);
    if (this.mode === 'trial') {
      let pts = hits.length ? hits.reduce((s, z) => s + TIERS[z.t].m, 0) : 0.5;
      this.score += pts; ftxt(x, y - 6, '+' + pts, hits.length ? TIERS[hits[0].t].c : '#ccc');
      hits.forEach(z => { z.wait = 0.25; burst(z.x, z.y, [TIERS[z.t].c, '#fff'], 8); });
      snd(hits.length ? 'bull' : 'thud'); return;
    }
    let raw = 0, col = '#ffd23f', big = false;
    if (hits.length) {
      hits.forEach(z => {
        raw += this.base() * TIERS[z.t].m; ach('bull' + z.t);
        burst(z.x, z.y, [TIERS[z.t].c, '#fff', TIERS[z.t].c], 10 + z.t * 2, 70); z.wait = 0.55; col = TIERS[z.t].c;
        if (!d.mini) ftxt(z.x, z.y - 14, TIERS[z.t].n, TIERS[z.t].c, z.t >= 3);
        big = big || z.t >= 3;
      });
      snd('bull', 1 + hits[0].t * 0.08);
    } else { raw = this.base(); snd('thud'); }
    if (d.arc) raw *= 10;
    if (d.mini) raw *= this.gunMult();
    else { S.darts.avg = S.darts.avg * 0.97 + (raw) * 0.03; }
    const v = raw * mult('gold');
    earn('gold', v); nug(x, y, Math.min(10, 2 + Math.floor(Math.log10(v + 1))), 0);
    ftxt(x, y - 4, '+' + fmt(v), col, false);
    if (d.arc) ftxt(x, y + 10, 'ARCANE x10', '#e9a8ff');
    if (big) G.shake = 0.12;
  },
  // ----- Royaume des Ombres
  bossHP(lv) { return 600 * Math.pow(7, lv); },
  dmg() { return (2 + L('nug')) * this.nDarts() * Math.pow(1.5, L('fancy')) * (1 + 0.1 * (this.boss ? this.boss.marks : 0)); },
  enterShadow() {
    const m = S.darts.marks; S.darts.marks = 0; S.darts.markT = 0;
    this.boss = { hp: this.bossHP(S.darts.boss), max: this.bossHP(S.darts.boss), marks: m, hit: 0 };
    this.mode = 'shadow'; this.mt = 20 + 5 * L('stay'); this.darts = []; this.stuck = [];
    snd('boss'); D.ui();
  },
  hitBoss(d) {
    const B = this.boss; if (!B) return;
    const dx = d.tx - this.bx, dy = d.ty - this.by;
    if (Math.abs(dx) > 30 || Math.abs(dy) > 30) { ftxt(d.tx, d.ty, 'RATÉ', '#777'); return; }
    let dm = this.dmg() / this.nDarts() * (d.arc ? 25 : 1) * (d.mini ? this.gunMult() * 2 : 1);
    B.hp -= dm; B.hit = 0.1; burst(d.tx, d.ty, ['#a855f7', '#000', '#f0abfc'], 6); ftxt(d.tx, d.ty, fmt(dm), d.arc ? '#f0abfc' : '#ddd'); snd('thud');
    if (B.hp <= 0) {
      S.darts.boss++; ach('boss'); snd('jack'); G.shake = 0.4;
      burst(this.bx, this.by, ['#a855f7', '#fff', '#000', '#f0abfc'], 60, 120);
      this.exitMode();
      modal(`<h2>OMBRE VAINCUE !</h2><p>L'Ombre n°${S.darts.boss} s'effondre.<br>Bonus permanent : or x${fmt(Math.pow(1.5, S.darts.boss))}</p><button class="pbtn big" onclick="closeModal()">SUPER</button>`);
    }
  },
  exitMode() { this.mode = 'play'; this.boss = null; this.darts = []; this.zones = []; this.syncZones(); this.ui(); },
  startTrial() { this.mode = 'trial'; this.mt = 15; this.score = 0; this.zones = []; this.darts = []; this.syncZones(); this.ui(); toast('ÉPREUVE : touche un max de cibles !', 'pink'); },
  endTrial() {
    const s = Math.round(this.score * 10) / 10, old = S.darts.trial;
    if (s > old) S.darts.trial = s; if (s >= 40) ach('trial');
    this.exitMode();
    modal(`<h2>FIN DE L'ÉPREUVE</h2><p>Score : <b>${s}</b><br>Record : ${S.darts.trial}</p><p>${s > old ? 'Nouveau record ! Or x' + (1 + S.darts.trial / 100).toFixed(2) + ' pour toujours.' : 'Pas de record cette fois.'}</p><button class="pbtn big" onclick="closeModal()">OK</button>`);
  },
  // ----- boucle
  idle(dt, vis) {
    const d = S.darts;
    if (this.mode !== 'shadow' && L('shadow')) { d.markT += dt; if (d.markT >= 300) { d.markT -= 300; if (d.marks < 20) d.marks++; } }
    if (L('gun')) {
      this.gunT += dt; const iv = 1.8 * Math.pow(0.8, L('gunsp'));
      while (this.gunT >= iv) {
        this.gunT -= iv;
        if (vis && this.mode !== 'trial') this.gunShot();
        else if (!vis) earn('gold', d.avg * this.gunMult() * mult('gold'));
      }
    }
    if (L('auto') && this.mode !== 'trial') {
      this.autoT += dt; const iv = 16.67 * Math.pow(0.75, L('autosp'));
      while (this.autoT >= iv) { this.autoT -= iv; if (vis && this.mode === 'play') this.autoThrow(); else if (!vis) { const n = this.nDarts(); S.st.throws += n; earn('gold', n * d.avg * 1.6 * mult('gold')); } }
    }
  },
  update(dt) {
    this.cd -= dt; this.flash = Math.max(0, this.flash - dt);
    if (this.mode === 'play') this.syncZones();
    if (this.holdP && this.cd <= 0 && this.mode !== 'shadow') { this.cd = this.mode === 'trial' ? 0.3 : this.cool(); this.throwAt(this.holdP.x, this.holdP.y); }
    if (this.holdP && this.cd <= 0 && this.mode === 'shadow') { this.cd = 0.22; this.throwAt(this.holdP.x, this.holdP.y); }
    if (this.mode === 'trial' || this.mode === 'shadow') {
      this.mt -= dt;
      if (this.mt <= 0) { if (this.mode === 'trial') this.endTrial(); else { this.exitMode(); modal(`<h2>LE TEMPS EST ÉCOULÉ</h2><p>L'Ombre t'a repoussé.<br>Reviens avec plus de dégâts, ou attends d'accumuler des Marques (+10 % de dégâts chacune, 1 toutes les 5 min).</p><button class="pbtn big" onclick="closeModal()">OK</button>`); } }
    }
    const R = this.R, zr = this.zr();
    for (const z of this.zones) {
      if (z.wait) { z.wait -= dt; if (z.wait <= 0) this.newZone(z); continue; }
      z.born = Math.min(1, z.born + dt * 4);
      z.x += z.vx * dt; z.y += z.vy * dt;
      const dx = z.x - this.bx, dy = z.y - this.by, dd = Math.hypot(dx, dy);
      if (dd > R - zr - 2) { const nx = dx / dd, ny = dy / dd, dot = z.vx * nx + z.vy * ny; z.vx -= 2 * dot * nx; z.vy -= 2 * dot * ny; z.x = this.bx + nx * (R - zr - 2.5); z.y = this.by + ny * (R - zr - 2.5); }
    }
    for (let i = this.darts.length - 1; i >= 0; i--) { const d = this.darts[i]; d.t += dt; if (d.t >= d.dur) { this.darts.splice(i, 1); this.land(d); } }
    for (let i = this.stuck.length - 1; i >= 0; i--) { const s = this.stuck[i]; s.l -= dt; if (s.fall) s.y += 60 * dt; if (s.l <= 0) this.stuck.splice(i, 1); }
    if (this.stuck.length > 60) this.stuck.splice(0, this.stuck.length - 60);
    this.bottleShake = Math.max(0, this.bottleShake - dt);
  },
  boardCache() {
    if (this.cache) return this.cache;
    const R = this.R, c = document.createElement('canvas'); c.width = c.height = R * 2 + 4;
    const x = c.getContext('2d'), cx = R + 2, cy = R + 2;
    const seg = (r0, r1, colA, colB) => { for (let i = 0; i < 20; i++) { const a0 = (i - 0.5) / 20 * 6.2832 - 1.5708, a1 = (i + 0.5) / 20 * 6.2832 - 1.5708; x.fillStyle = i % 2 ? colA : colB; x.beginPath(); x.arc(cx, cy, r1, a0, a1); x.arc(cx, cy, r0, a1, a0, true); x.fill(); } };
    circ(x, cx, cy, R + 2, '#000'); circ(x, cx, cy, R, '#26201a');
    seg(R * 0.08, R * 0.86, '#1c1917', '#efe2b8');
    seg(R * 0.78, R * 0.86, '#15803d', '#b91c1c'); seg(R * 0.46, R * 0.53, '#15803d', '#b91c1c');
    circ(x, cx, cy, R * 0.1, '#15803d'); circ(x, cx, cy, R * 0.05, '#b91c1c');
    x.fillStyle = '#c9b78a'; x.font = '7px Px'; x.textAlign = 'center';
    [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5].forEach((n, i) => { const a = i / 20 * 6.2832 - 1.5708; x.fillText(n, cx + Math.cos(a) * R * 0.93, cy + Math.sin(a) * R * 0.93 + 3); });
    return this.cache = c;
  },
  draw(c) {
    const W = G.W, H = G.H;
    if (this.mode === 'shadow') return this.drawShadow(c);
    // mur en planches
    c.fillStyle = this.mode === 'trial' ? '#2a1a3a' : '#3b2a1f'; c.fillRect(0, 0, W, H);
    c.fillStyle = this.mode === 'trial' ? '#22142f' : '#33241a';
    for (let y = 0; y < H; y += 14) { c.fillRect(0, y, W, 2); for (let x = (y / 14 % 2) * 30; x < W; x += 60) c.fillRect(x, y, 2, 14); }
    // étagère + bouteille
    const b = this.bot;
    c.fillStyle = '#1f150e'; c.fillRect(2, b.y + 2, 26, 4); c.fillStyle = '#5b4030'; c.fillRect(2, b.y + 1, 26, 2);
    const sx = this.bottleShake > 0 ? Math.round(Math.sin(G.t * 60) * 1.5) : 0, bt = S.darts.bottle;
    const bc = bt >= 40 ? '#9ca3af' : bt >= 12 ? '#67e8f9' : '#4ade80';
    c.fillStyle = '#000'; c.fillRect(b.x - 4 + sx, b.y - 12, 8, 13); c.fillRect(b.x - 2 + sx, b.y - 17, 4, 6);
    c.fillStyle = bc; c.fillRect(b.x - 3 + sx, b.y - 11, 6, 11); c.fillRect(b.x - 1 + sx, b.y - 16, 2, 5);
    c.fillStyle = '#fff'; c.fillRect(b.x - 2 + sx, b.y - 9, 1, 5);
    if (bt >= 12) { c.globalAlpha = 0.25 + 0.15 * Math.sin(G.t * 4); circ(c, b.x + sx, b.y - 7, 10, bc); c.globalAlpha = 1; }
    // plateau
    const bc2 = this.boardCache(); c.drawImage(bc2, Math.round(this.bx - this.R - 2), Math.round(this.by - this.R - 2));
    // cibles
    const zr = this.zr();
    for (const z of this.zones) {
      if (z.wait) continue; const T = TIERS[z.t], r = zr * z.born, pul = 1 + 0.06 * Math.sin(G.t * 8 + z.x);
      circ(c, z.x, z.y, r * pul + 1.5, '#000'); circ(c, z.x, z.y, r * pul, T.d); circ(c, z.x, z.y, r * pul * 0.68, T.c); circ(c, z.x, z.y, r * pul * 0.3, z.t === 6 ? `hsl(${G.t * 200 % 360},90%,60%)` : '#fff');
      if (r > 4) txt(c, 'x' + T.m, z.x, z.y - r - 2, T.c, 7);
    }
    // fléchettes plantées
    for (const s of this.stuck) { c.globalAlpha = Math.min(1, s.l * 3); this.dartSpr(c, s.x, s.y, 2, s.arc, s.mini); c.globalAlpha = 1; }
    // le gardien bloque la porte
    if (S.unlocked === 0) { const gx = W - 66, gy = H - 64; c.fillStyle = '#120c08'; c.fillRect(gx - 4, gy - 6, 68, 72); c.fillStyle = '#000'; c.fillRect(gx - 6, gy - 8, 72, 3); c.save(); c.translate(gx, gy); drawGuard(c, 'rat', 1.5, G.t); c.restore(); }
    // tourelle
    if (L('gun')) {
      const g = this.gunP, rec = (this.gunT < 0.08) ? 2 : 0;
      c.fillStyle = '#000'; c.fillRect(g.x - 9, g.y - 7, 18, 14); c.fillStyle = S.darts.goldGun ? '#eab308' : '#6b7280'; c.fillRect(g.x - 8, g.y - 6, 16, 12);
      c.fillStyle = '#000'; c.fillRect(g.x - 2, g.y - 17 + rec, 5, 11); c.fillStyle = '#374151'; c.fillRect(g.x - 1, g.y - 16 + rec, 3, 10); c.fillStyle = '#ef4444'; c.fillRect(g.x - 5, g.y - 3, 3, 3); c.fillRect(g.x + 3, g.y - 3, 3, 3);
      c.fillStyle = '#1f2937'; c.fillRect(g.x - 6, g.y + 6, 4, 3); c.fillRect(g.x + 2, g.y + 6, 4, 3);
    }
    // vol
    for (const d of this.darts) {
      if (d.t < 0) continue; const k = d.t / d.dur, e = 1 - (1 - k) * (1 - k);
      const x = d.sx + (d.tx - d.sx) * e, y = d.sy + (d.ty - d.sy) * e - Math.sin(k * Math.PI) * 18;
      this.dartSpr(c, x, y, d.mini ? 1 : 1 + (1 - k) * 1.6, d.arc, d.mini);
    }
    if (this.mode === 'trial') {
      txt(c, 'ÉPREUVE ' + Math.ceil(this.mt) + 's', W / 2, 12, '#f0abfc', 8); txt(c, 'SCORE ' + (Math.round(this.score * 10) / 10), W / 2, 22, '#fff', 8);
    } else if (this.hint && S.st.throws < 3) {
      txt(c, 'TOUCHE LA CIBLE POUR LANCER', W / 2, this.by + this.R + 20, '#ffe066', 8);
      txt(c, '(garde le doigt appuyé)', W / 2, this.by + this.R + 30, '#cbb', 8);
    }
    if (L('auto') && this.mode === 'play') { const iv = 16.67 * Math.pow(0.75, L('autosp')); c.fillStyle = '#000'; c.fillRect(4, 4, 42, 5); c.fillStyle = '#60a5fa'; c.fillRect(5, 5, 40 * (this.autoT / iv), 3); txt(c, 'AUTO', 25, 17, '#93c5fd', 7); }
  },
  dartSpr(c, x, y, s, arc, mini) {
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(s));
    if (mini) { c.fillStyle = S.darts.goldGun ? '#facc15' : '#d1d5db'; c.fillRect(x, y, 1, 3); c.fillStyle = '#ef4444'; c.fillRect(x - 1, y + 3, 3, 1); return; }
    c.fillStyle = '#e5e7eb'; c.fillRect(x, y, k, k);
    c.fillStyle = arc ? '#c084fc' : '#78350f'; c.fillRect(x, y + k, k, 5 * k);
    c.fillStyle = arc ? '#f0abfc' : '#dc2626'; c.fillRect(x - k, y + 5 * k, 3 * k, 2 * k);
    c.fillStyle = arc ? '#fff' : '#facc15'; c.fillRect(x - k, y + 7 * k, 3 * k, k);
    if (arc) { c.globalAlpha = 0.35; circ(c, x, y + 3 * k, 4 * k, '#c084fc'); c.globalAlpha = 1; }
  },
  drawShadow(c) {
    const W = G.W, H = G.H, B = this.boss;
    c.fillStyle = '#0b0612'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { c.fillStyle = i % 3 ? '#1e0f2e' : '#2b1145'; const x = (i * 53 + G.t * 6 * (i % 5)) % W, y = (i * 97) % H; c.fillRect(x, y, 2, 2); }
    const s = 1 + 0.04 * Math.sin(G.t * 3), sh = B && B.hit > 0 ? rnd(-2, 2) : 0; if (B) B.hit -= 1 / 60;
    c.save(); c.translate(this.bx + sh, this.by);
    circ(c, 0, 0, 34 * s, '#000'); circ(c, 0, 0, 31 * s, '#2e1065'); circ(c, 0, 0, 24 * s, '#4c1d95');
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + G.t; c.fillStyle = '#1e1b4b'; c.fillRect(Math.cos(a) * 30 - 3, Math.sin(a) * 30 - 3, 6, 6); }
    c.fillStyle = '#000'; c.fillRect(-14, -6, 28, 10); c.fillStyle = '#f0abfc'; c.fillRect(-12 + Math.round(Math.sin(G.t * 2) * 6), -4, 8, 6); c.fillStyle = '#fff'; c.fillRect(-10 + Math.round(Math.sin(G.t * 2) * 6), -3, 2, 2);
    c.fillStyle = '#a78bfa'; for (let i = 0; i < 5; i++) c.fillRect(-10 + i * 4, 10, 2, 4);
    c.restore();
    for (const s2 of this.stuck) { c.globalAlpha = Math.min(1, s2.l * 3); this.dartSpr(c, s2.x, s2.y, 1, s2.arc, s2.mini); c.globalAlpha = 1; }
    for (const d of this.darts) { if (d.t < 0) continue; const k = d.t / d.dur; this.dartSpr(c, d.sx + (d.tx - d.sx) * k, d.sy + (d.ty - d.sy) * k, d.mini ? 1 : 1 + (1 - k), d.arc, d.mini); }
    if (B) {
      c.fillStyle = '#000'; c.fillRect(10, 8, W - 20, 8); c.fillStyle = '#a855f7'; c.fillRect(11, 9, (W - 22) * Math.max(0, B.hp / B.max), 6);
      txt(c, 'OMBRE N°' + (S.darts.boss + 1) + '  ' + fmt(Math.max(0, B.hp)) + ' PV', W / 2, 26, '#e9d5ff', 8);
      txt(c, Math.ceil(this.mt) + ' s   ·   marques +' + (B.marks * 10) + ' %', W / 2, H - 10, '#c4b5fd', 8);
    }
  },
  down(x, y) { this.holdP = { x, y }; if (this.cd <= 0) { this.cd = this.mode === 'shadow' ? 0.22 : this.mode === 'trial' ? 0.3 : this.cool(); this.throwAt(x, y); } },
  move(x, y) { if (this.holdP) this.holdP = { x, y }; },
  up() { this.holdP = null; },
  ui() {
    if (S.cur !== 0) return;
    const r = $('#roomUI');
    if (this.mode !== 'play') { r.innerHTML = `<div class="rbar bot"><button class="pbtn" id="dQuit">ABANDONNER</button></div>`; $('#dQuit').onclick = () => { this.exitMode(); }; return; }
    let h = '<div class="rbar bot">';
    if (L('trial')) h += `<button class="pbtn" id="dTrial">ÉPREUVE<small>record ${S.darts.trial} · x${(1 + S.darts.trial / 100).toFixed(2)}</small></button>`;
    if (L('shadow')) h += `<button class="pbtn" id="dShadow">OMBRES<small>${S.darts.marks} marque${S.darts.marks > 1 ? 's' : ''} · boss ${S.darts.boss + 1}</small></button>`;
    h += '</div>'; r.innerHTML = h;
    if ($('#dTrial')) $('#dTrial').onclick = () => this.startTrial();
    if ($('#dShadow')) $('#dShadow').onclick = () => modal(`<h2>ROYAUME DES OMBRES</h2><p>L'Ombre n°${S.darts.boss + 1} a <b>${fmt(this.bossHP(S.darts.boss))} PV</b>.<br>Tes dégâts par lancer : ~${fmt(this.dmg() * (1 + 0.1 * S.darts.marks))}<br>Marques : ${S.darts.marks} (+${S.darts.marks * 10} %) — elles seront consommées.</p><p>Victoire = or x1,5 pour toujours.</p><button class="pbtn big" id="goSh">ENTRER</button><button class="pbtn" onclick="closeModal()">PLUS TARD</button>`, m => m.querySelector('#goSh').onclick = () => { closeModal(); this.enterShadow(); });
  },
  rate() { let r = 0; if (L('gun')) r += S.darts.avg * this.gunMult() / (1.8 * Math.pow(0.8, L('gunsp'))); if (L('auto')) r += this.nDarts() * S.darts.avg * 1.6 / (16.67 * Math.pow(0.75, L('autosp'))); return r * mult('gold'); },
};
G.rooms.push(D);
