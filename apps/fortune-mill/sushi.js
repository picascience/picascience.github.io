'use strict';
/* ===== Salle 4 : Cuisine à sushis (Rubans) ===== */
const SUSHI = ['Riz', 'Maki concombre', 'Maki saumon', 'Nigiri saumon', 'Nigiri thon', 'Temaki', 'Uramaki sésame', 'Dragon roll', 'Bateau sushi', 'PERFECTO'];
U({ id: 'fuel', room: 3, name: 'Carburant raffiné', desc: l => `Le carburant se remplit 15 % plus vite (niv. ${l})`, cost: 12, g: 2.4, max: 10 });
U({ id: 'fmax', room: 3, name: 'Réservoir de cuisine', desc: l => `+1 rouleau stocké (${3 + l})`, cost: 30, g: 3, max: 6 });
U({ id: 'rib', room: 3, name: 'Rubans satinés', desc: l => `Rubans +50 % (x${(1 + 0.5 * l).toFixed(1)})`, cost: 15, g: 2.15, max: 25 });
U({ id: 'shake', room: 3, name: 'Salière magique', desc: l => `${10 * (l + 1)} % de chance qu'une fusion saute un niveau`, cost: 600, g: 3.5, max: 5 });
U({ id: 'chef', room: 3, name: 'Robot Chef', desc: () => 'Roule les sushis tout seul dès que le carburant est prêt', cost: 1500 });
U({ id: 'jan', room: 3, name: 'Robot Concierge', desc: () => 'Fusionne une paire identique toutes les 5 s', cost: 6000 });
U({ id: 'jansp', room: 3, name: 'Concierge zélé', desc: l => `Concierge 20 % plus rapide (niv. ${l})`, cost: 9000, g: 2.4, max: 8, req: () => L('jan') });
U({ id: 'stier', room: 3, name: 'Recette avancée', desc: l => `Les nouveaux sushis commencent au niveau ${2 + l}`, cost: 25000, g: 15, max: 2 });
U({ id: 'wheel', room: 3, name: 'Roue de Poppy', desc: () => 'Une roue à prix toutes les 2 min 30 (le gros lot : x2 PARTOUT)', cost: 20000 });
U({ id: 'rx2', room: 3, name: 'Couteau de chef', desc: l => `Rubans x2 (x${Math.pow(2, l)})`, cost: 15000, g: 12, max: 4 });
U({ id: 'xr0', room: 3, cur: 2, name: 'Tickets gastronomiques', desc: l => `Paye en TICKETS : rubans x2 (x${Math.pow(2, l)})`, cost: 3e6, g: 12, max: 3, req: () => S.unlocked >= 3 });
U({ id: 'xg3', room: 3, name: 'Wasabi doré', desc: l => `→ Fléchettes : or x5 (x${Math.pow(5, l)})`, cost: 30000, g: 25, max: 3 });
U({ id: 'xm2', room: 3, name: 'Pourboires', desc: l => `→ Grattages : dollars x4 (x${Math.pow(4, l)})`, cost: 20000, g: 25, max: 3 });
U({ id: 'xt1', room: 3, name: 'Menu ticket', desc: l => `→ Pachinko : tickets x3 (x${Math.pow(3, l)})`, cost: 12000, g: 25, max: 3 });

const SU = {
  id: 'sushi', name: 'Cuisine à Sushis', ci: 3, drag: null, popT: 0, spin: false,
  mult() { return (1 + 0.5 * L('rib')) * (1 + 0.1 * S.sushi.disc) * Math.pow(2, L('rx2')) * Math.pow(2, L('xr0')) * (S.lotto.jack[3] ? 2 : 1) * Math.pow(3, L('xr1')); },
  prod(t) { return 0.15 * Math.pow(2.25, t - 1); },
  maxF() { return 3 + L('fmax'); },
  geo() { const W = G.W, H = G.H, cs = Math.floor(Math.min((W - 20) / 4, (H - 120) / 5)), ox = Math.floor((W - cs * 4) / 2), oy = 62 + Math.floor((H - 120 - cs * 5) / 2); return { cs, ox, oy }; },
  init() { }, resize() { }, enter() { this.ui(); },
  roll(vis) {
    const g = S.sushi.grid, e = []; g.forEach((v, i) => { if (!v) e.push(i); });
    if (!e.length) { if (vis) toast('Plateau plein : fusionne !'); return false; }
    if (S.sushi.fuel < 1) return false;
    S.sushi.fuel -= 1; const i = pick(e); g[i] = 1 + L('stier'); this.found(g[i], vis); if (vis) { const p = this.cpos(i); burst(p.x, p.y, ['#fff', '#fde68a'], 6); snd('pop', 0.8); }
    return true;
  },
  found(t, vis) {
    const s = S.sushi;
    if (t > s.disc) { s.disc = t; if (vis || S.cur === 3) toast('Nouvelle recette : ' + SUSHI[t - 1] + ' (+15 % rubans)', 'pink'); }
    if (t === 10) { s.perf++; ach('perf'); toast('PERFECTO ! Toutes les salles x1,25' + (s.perf > 4 ? ' (max atteint)' : ''), 'pink'); }
  },
  merge(a, b, vis) {
    const g = S.sushi.grid; if (!g[a] || g[a] !== g[b] || g[a] >= 10) return false;
    let t = g[a] + 1; if (t < 10 && Math.random() < 0.1 * L('shake')) { t++; if (vis) ftxt(this.cpos(b).x, this.cpos(b).y - 10, 'SALIÈRE !', '#fde68a'); }
    g[b] = t; g[a] = 0; S.st.merges++; this.found(t, vis);
    if (vis) { const p = this.cpos(b); burst(p.x, p.y, ['#fff', '#ff6464', '#fde68a'], 10 + t); snd('pop', 0.6 + t * 0.1); }
    return true;
  },
  autoMerge(vis) {
    const g = S.sushi.grid, by = {};
    for (let i = 0; i < 20; i++) if (g[i] && g[i] < 10) { if (by[g[i]] !== undefined) return this.merge(by[g[i]], i, vis); by[g[i]] = i; }
    return false;
  },
  cpos(i) { const q = this.geo(); return { x: q.ox + (i % 4) * q.cs + q.cs / 2, y: q.oy + Math.floor(i / 4) * q.cs + q.cs / 2 }; },
  cellAt(x, y) { const q = this.geo(), cx = Math.floor((x - q.ox) / q.cs), cy = Math.floor((y - q.oy) / q.cs); return (cx < 0 || cy < 0 || cx > 3 || cy > 4) ? -1 : cy * 4 + cx; },
  idle(dt, vis) {
    const s = S.sushi;
    if (s.fuel < this.maxF()) s.fuel = Math.min(this.maxF(), s.fuel + dt / (6 * Math.pow(0.85, L('fuel'))));
    if (L('chef') && s.fuel >= 1) { s.autoT += dt; if (s.autoT > 0.6) { s.autoT = 0; this.roll(vis); } }
    if (L('jan')) { s.janT += dt; const iv = 5 * Math.pow(0.8, L('jansp')); while (s.janT >= iv) { s.janT -= iv; if (!(vis && this.drag)) this.autoMerge(vis); } }
    let p = 0; for (const t of s.grid) if (t) p += this.prod(t);
    earn('ribbons', p * dt * mult('ribbons'));
    if (s.boostT > 0) s.boostT -= dt;
    if (L('wheel') && s.wheelT < 150) s.wheelT += dt;
  },
  update(dt) {
    this.popT += dt;
    if (this.popT > 1.2) {
      this.popT = 0; const m = mult('ribbons');
      S.sushi.grid.forEach((t, i) => { if (t && Math.random() < 0.5) { const p = this.cpos(i); ftxt(p.x + rnd(-4, 4), p.y - 8, '+' + fmt(this.prod(t) * m * 1.2), '#ff9a9a'); } });
    }
    if ((G.t * 5 | 0) !== this._ut) { this._ut = G.t * 5 | 0; this.refresh(); }
  },
  spr(c, t, x, y, s) {
    const P = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x + a * s), Math.round(y + b * s), Math.ceil(w * s), Math.ceil(h * s)); };
    const roll = (o, i) => { P(-6, -5, 12, 10, '#000'); P(-5, -4, 10, 8, '#14532d'); P(-4, -3, 8, 6, '#f8fafc'); P(-2, -1, 4, 2, i); };
    switch (t) {
      case 1: P(-5, -3, 10, 7, '#000'); P(-4, -2, 8, 5, '#f8fafc'); P(-3, -2, 2, 1, '#e2e8f0'); P(1, 0, 2, 1, '#e2e8f0'); break;
      case 2: roll(0, '#4ade80'); break;
      case 3: roll(0, '#fb923c'); break;
      case 4: P(-6, -1, 12, 6, '#000'); P(-5, 0, 10, 4, '#f8fafc'); P(-6, -4, 12, 5, '#000'); P(-5, -3, 10, 3, '#fb923c'); P(-4, -3, 1, 3, '#fed7aa'); P(0, -3, 1, 3, '#fed7aa'); break;
      case 5: P(-6, -1, 12, 6, '#000'); P(-5, 0, 10, 4, '#f8fafc'); P(-6, -4, 12, 5, '#000'); P(-5, -3, 10, 3, '#dc2626'); P(-1, -1, 2, 6, '#14532d'); break;
      case 6: P(-5, -6, 10, 4, '#000'); P(-4, -5, 8, 3, '#f8fafc'); P(-2, -5, 2, 2, '#fb923c'); P(1, -5, 2, 2, '#4ade80'); P(-4, -2, 8, 3, '#000'); P(-3, -2, 6, 3, '#14532d'); P(-2, 1, 4, 3, '#14532d'); P(-1, 4, 2, 2, '#14532d'); break;
      case 7: P(-6, -5, 12, 10, '#000'); P(-5, -4, 10, 8, '#f8fafc'); P(-3, -2, 6, 4, '#14532d'); P(-2, -1, 4, 2, '#fb923c'); for (let i = 0; i < 6; i++) P(-5 + (i * 7) % 10, -4 + (i * 3) % 8, 1, 1, '#a16207'); break;
      case 8: P(-7, -3, 14, 8, '#000'); P(-6, -2, 12, 6, '#f8fafc'); P(-7, -5, 14, 4, '#000'); for (let i = 0; i < 4; i++) P(-6 + i * 3, -4, 3, 2, i % 2 ? '#65a30d' : '#84cc16'); P(-1, 0, 2, 2, '#ef4444'); P(5, -6, 3, 2, '#ef4444'); break;
      case 9: P(-8, 1, 16, 5, '#000'); P(-7, 2, 14, 3, '#92400e'); P(-6, -3, 4, 4, '#fb923c'); P(-1, -3, 4, 4, '#dc2626'); P(4, -3, 3, 4, '#4ade80'); P(-8, 5, 16, 1, '#451a03'); break;
      case 10: { const k = (Math.sin(G.t * 5) + 1) / 2; P(-8, -6, 16, 12, '#000'); P(-7, -5, 14, 10, k > .5 ? '#fde047' : '#facc15'); P(-5, -3, 3, 3, '#fb923c'); P(-1, -3, 3, 3, '#dc2626'); P(3, -3, 3, 3, '#4ade80'); P(-5, 1, 10, 2, '#fff'); P(-7, -5, 2, 2, '#fff'); break; }
    }
  },
  draw(c) {
    const W = G.W, H = G.H, s = S.sushi, q = this.geo();
    c.fillStyle = '#3a2316'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#2f1b10'; for (let y = 0; y < H; y += 10) c.fillRect(0, y, W, 1);
    // comptoir & tapis
    c.fillStyle = '#1c1917'; c.fillRect(0, 0, W, 50); c.fillStyle = '#292524';
    for (let x = -((G.t * 20) % 12); x < W; x += 12) c.fillRect(x, 34, 8, 10);
    // jauge carburant
    c.fillStyle = '#000'; c.fillRect(8, 8, W - 16, 10); c.fillStyle = '#0c4a6e'; c.fillRect(9, 9, W - 18, 8);
    c.fillStyle = '#38bdf8'; c.fillRect(9, 9, (W - 18) * Math.min(1, s.fuel / this.maxF()), 8);
    for (let i = 1; i < this.maxF(); i++) { c.fillStyle = '#000'; c.fillRect(9 + (W - 18) * i / this.maxF(), 9, 1, 8); }
    txt(c, 'CARBURANT  ' + Math.floor(s.fuel) + '/' + this.maxF(), W / 2, 28, '#bae6fd', 7);
    let p = 0; for (const t of s.grid) if (t) p += this.prod(t);
    txt(c, fmt(p * mult('ribbons')) + ' rubans/s', W / 2, 58, '#ff9a9a', 7);
    // grille
    c.fillStyle = '#000'; c.fillRect(q.ox - 3, q.oy - 3, q.cs * 4 + 6, q.cs * 5 + 6);
    for (let i = 0; i < 20; i++) {
      const x = q.ox + (i % 4) * q.cs, y = q.oy + Math.floor(i / 4) * q.cs;
      c.fillStyle = ((i % 4) + Math.floor(i / 4)) % 2 ? '#d6b48a' : '#c9a57b'; c.fillRect(x, y, q.cs, q.cs);
      c.fillStyle = '#a8845b'; c.fillRect(x, y + q.cs - 1, q.cs, 1);
      const t = s.grid[i];
      if (t && !(this.drag && this.drag.i === i)) { this.spr(c, t, x + q.cs / 2, y + q.cs / 2, q.cs / 18); c.fillStyle = '#000'; c.fillRect(x + 1, y + 1, 7, 7); txt(c, String(t), x + 4.5, y + 7.5, t === 10 ? '#facc15' : '#fff', 7); }
    }
    if (this.drag) {
      const d = this.drag; this.spr(c, s.grid[d.i], d.x, d.y, q.cs / 15);
      const j = this.cellAt(d.x, d.y); if (j >= 0 && j !== d.i && s.grid[j] === s.grid[d.i] && s.grid[j] < 10) { const p2 = this.cpos(j); c.strokeStyle = '#fde047'; c.lineWidth = 1; c.strokeRect(p2.x - q.cs / 2 + 1.5, p2.y - q.cs / 2 + 1.5, q.cs - 3, q.cs - 3); }
    }
    if (S.st.merges < 2 && s.grid.filter(Boolean).length >= 2) txt(c, 'GLISSE 2 SUSHIS IDENTIQUES ENSEMBLE', W / 2, q.oy + q.cs * 5 + 12, '#ffe066', 7);
    if (s.boostT > 0) txt(c, 'ROUE : TOUT x2 (' + Math.ceil(s.boostT) + ' s)', W / 2, 46, '#facc15', 7);
  },
  down(x, y) { const i = this.cellAt(x, y); if (i >= 0 && S.sushi.grid[i]) { this.drag = { i, x, y }; snd('pop', 0.5); } },
  move(x, y) { if (this.drag) { this.drag.x = x; this.drag.y = y; } },
  up(x, y) {
    if (!this.drag) return; const d = this.drag, g = S.sushi.grid; this.drag = null;
    const j = this.cellAt(x, y); if (j < 0 || j === d.i) return;
    if (g[j] === g[d.i]) this.merge(d.i, j, true); else if (!g[j]) { g[j] = g[d.i]; g[d.i] = 0; } else { const t = g[j]; g[j] = g[d.i]; g[d.i] = t; }
  },
  ui() {
    if (S.cur !== 3) return;
    let h = `<div class="rbar bot"><button class="pbtn big" id="sRoll">ROULER<small id="sF"></small><i class="fuel" id="sFb"></i></button>`;
    if (L('wheel')) h += `<button class="pbtn big" id="sWheel">ROUE<small id="sW"></small></button>`;
    h += '</div>'; $('#roomUI').innerHTML = h;
    $('#sRoll').onclick = () => { if (!this.roll(true) && S.sushi.fuel < 1) toast('Pas assez de carburant'); this.refresh(); };
    if ($('#sWheel')) $('#sWheel').onclick = () => this.wheel();
    this.refresh();
  },
  refresh() {
    if (S.cur !== 3) return; const s = S.sushi, f = $('#sF'), w = $('#sW');
    if (f) { f.textContent = Math.floor(s.fuel) + ' prêt' + (s.fuel >= 2 ? 's' : ''); $('#sRoll').classList.toggle('dis', s.fuel < 1); $('#sFb').style.width = (s.fuel % 1 * 100) + '%'; }
    if (w) { const r = 150 - s.wheelT; w.textContent = r > 0 ? Math.ceil(r) + ' s' : 'PRÊTE !'; $('#sWheel').classList.toggle('on', r <= 0); }
  },
  wheel() {
    const s = S.sushi; if (s.wheelT < 150 || this.spin) { toast('La roue se recharge…'); return; }
    s.wheelT = 0; this.spin = true;
    const P = [['TOUT x2 PENDANT 60 s', 30], ['+5 % PERMANENT PARTOUT', 25], ['5 MIN DE RUBANS', 20], ['PLUIE DE CARBURANT', 18], ['LUCKY SPIN : x2 PARTOUT POUR TOUJOURS', 4]];
    let tot = 0; P.forEach(p => tot += p[1]); let r = Math.random() * tot, k = 0; for (; k < P.length - 1; k++) { r -= P[k][1]; if (r <= 0) break; }
    if (k === 4 && s.lucky) k = 1;
    modal(`<h2>ROUE DE POPPY</h2><canvas class="big" id="whc" width="80" height="80"></canvas><p id="whr">…</p><button class="pbtn big hidden" id="whok">OK</button>`, m => {
      const cv = m.querySelector('#whc'), x = cv.getContext('2d'), cols = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#facc15'];
      const seg = [0, 1, 2, 3, 0, 1, 2, 3, 4, 2], target = seg.lastIndexOf(k) >= 0 ? seg.lastIndexOf(k) : 0;
      let a = 0, t = 0; const fin = (6.2832 * 4) + (6.2832 - (target + 0.5) / seg.length * 6.2832);
      const step = () => {
        t += 1 / 60; const e = Math.min(1, t / 2.6); a = fin * (1 - Math.pow(1 - e, 3));
        x.clearRect(0, 0, 80, 80);
        seg.forEach((sg, i) => { x.fillStyle = cols[sg]; x.beginPath(); x.moveTo(40, 40); x.arc(40, 40, 36, a + i / seg.length * 6.2832 - 1.5708, a + (i + 1) / seg.length * 6.2832 - 1.5708); x.fill(); });
        x.fillStyle = '#000'; x.beginPath(); x.arc(40, 40, 6, 0, 6.3); x.fill(); x.fillRect(38, 0, 4, 9);
        if (e % 0.1 < 0.02) snd('peg', 0.5);
        if (e < 1) requestAnimationFrame(step); else done();
      };
      const done = () => {
        this.spin = false; snd('jack');
        if (k === 0) s.boostT = 60; else if (k === 1) s.wheelPerm++; else if (k === 2) { let p = 0; for (const t2 of s.grid) if (t2) p += this.prod(t2); earn('ribbons', Math.max(50, p * 300) * mult('ribbons')); }
        else if (k === 3) s.fuel = this.maxF() + 5; else { s.lucky = true; ach('lucky'); }
        m.querySelector('#whr').textContent = P[k][0]; m.querySelector('#whok').classList.remove('hidden'); m.querySelector('#whok').onclick = closeModal;
      };
      step();
    });
  },
  rate() { let p = 0; for (const t of S.sushi.grid) if (t) p += this.prod(t); return p * mult('ribbons'); },
};
G.rooms.push(SU);
