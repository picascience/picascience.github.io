'use strict';
/* ===== Salle 3 : Pachinko (Tickets) ===== */
U({ id: 'bv', room: 2, name: 'Seaux dorés', desc: l => `Seaux +50 % de tickets (x${(1 + 0.5 * l).toFixed(1)})`, cost: 12, g: 1.6, max: 25 });
U({ id: 'brf', room: 2, name: 'Distributeur rapide', desc: l => `Billes rechargées 15 % plus vite (niv. ${l})`, cost: 20, g: 2.0, max: 10 });
U({ id: 'bmax', room: 2, name: 'Grand réservoir', desc: l => `+3 billes max (${10 + 3 * l})`, cost: 30, g: 2.4, max: 8 });
U({ id: 'pegv', room: 2, name: 'Picots chromés', desc: l => `Chaque picot touché +50 % de tickets (niv. ${l})`, cost: 40, g: 2, max: 15 });
U({ id: 'prow', room: 2, name: 'Rangée de picots', desc: l => `+1 rangée de picots (${7 + l} → ${8 + l})`, cost: 60, g: 3, max: 5 });
U({ id: 'bk', room: 2, name: 'Seaux supplémentaires', desc: l => `+2 seaux, celui du centre vaut bien plus`, cost: 260, g: 9, max: 2 });
U({ id: 'dice', room: 2, name: 'Seaux à dé', desc: () => 'Deux seaux lancent un dé : chaque point = bonus sur TOUTES les salles', cost: 800 });
U({ id: 'd8', room: 2, name: 'Dé bleu à 8 faces', desc: () => 'Les seaux à dé lancent un D8', cost: 6000, req: () => L('dice') });
U({ id: 'd10', room: 2, name: 'Dé vert à 10 faces', desc: () => 'Les seaux à dé lancent un D10', cost: 40000, req: () => L('d8') });
U({ id: 'adrop', room: 2, name: 'Largage automatique', desc: () => 'Lâche des billes tout seul, même ailleurs', cost: 2500 });
U({ id: 'adsp', room: 2, name: 'Largage turbo', desc: l => `Largage auto 30 % plus rapide (niv. ${l})`, cost: 4000, g: 2.4, max: 6, req: () => L('adrop') });
U({ id: 'bubba', room: 2, name: 'Canon Bubba', desc: () => 'Un canon robot tire une bille dorée x3 vers le centre toutes les 9 s', cost: 15000 });
U({ id: 'bubsp', room: 2, name: 'Canon surchauffé', desc: l => `Canon Bubba 20 % plus rapide (niv. ${l})`, cost: 25000, g: 2.4, max: 6, req: () => L('bubba') });
U({ id: 'poker', room: 2, name: 'Robot Pirate Poker', desc: () => 'Toutes les 40 s il distribue 5 cartes : meilleure main = plus de billes', cost: 50000 });
U({ id: 'tx2', room: 2, name: 'Tickets en or', desc: l => `Tickets x2 (x${Math.pow(2, l)})`, cost: 5000, g: 9, max: 4 });
U({ id: 'xt0', room: 2, cur: 1, name: 'Dollars recyclés', desc: l => `Paye en DOLLARS : tickets x2 (x${Math.pow(2, l)})`, cost: 3e6, g: 12, max: 3, req: () => S.unlocked >= 2 });
U({ id: 'xg2', room: 2, name: 'Billes-pépites', desc: l => `→ Fléchettes : or x4 (x${Math.pow(4, l)})`, cost: 20000, g: 25, max: 3 });
U({ id: 'xm1', room: 2, name: 'Tickets de banque', desc: l => `→ Grattages : dollars x3 (x${Math.pow(3, l)})`, cost: 8000, g: 25, max: 3 });

const PK = {
  id: 'pachi', name: 'Salle du Pachinko', ci: 2, balls: [], pegs: [], bks: [], dropT: 0, holdX: null, hand: null, handT: 0, dieShow: null, rain: 0, rainT: 0,
  mult() { return (S.lotto.jack[2] ? 1.5 : 1) * Math.pow(2, L('tx2')) * Math.pow(2, L('xt0')) * Math.pow(3, L('xt1')) * Math.pow(4, L('xt2')); },
  maxB() { return 10 + 3 * L('bmax'); },
  build() {
    const W = G.W, H = G.H, rows = 7 + L('prow'), top = 34, bot = H - 52, dy = (bot - top) / (rows - 1);
    this.pegs = [];
    for (let r = 0; r < rows; r++) {
      const n = r % 2 ? 8 : 9, dx = (W - 16) / 9, ox = 8 + (r % 2 ? dx : dx / 2);
      for (let i = 0; i < n; i++) this.pegs.push({ x: Math.round(ox + i * dx), y: Math.round(top + r * dy), f: 0 });
    }
    const nb = 5 + 2 * L('bk'), bw = (W - 4) / nb, c = (nb - 1) / 2;
    this.bks = [];
    for (let i = 0; i < nb; i++) {
      const d = Math.abs(i - c);
      let dice = L('dice') && (i === 1 || i === nb - 2);
      this.bks.push({ x: 2 + i * bw, w: bw, v: Math.max(0.5, Math.round(14 * (1 + (nb - 5) * 0.75) * Math.pow(0.33, d) * 10) / 10), dice, f: 0 });
    }
    this.bkY = H - 38; this.sig = rows + '-' + nb + '-' + L('dice') + '-' + W + '-' + H;
  },
  check() { const sig = (7 + L('prow')) + '-' + (5 + 2 * L('bk')) + '-' + L('dice') + '-' + G.W + '-' + G.H; if (sig !== this.sig) this.build(); },
  init() { this.build(); }, resize() { this.build(); },
  enter() { this.check(); this.ui(); },
  pegVal() { return 0.18 * (1 + 0.5 * L('pegv')) * (1 + 0.25 * S.pachi.pegLv) * (1 + 0.15 * L('prow')); },
  bkMult() { return (1 + 0.5 * L('bv')); },
  drop(x, gold) {
    if (!gold) { if (S.pachi.balls < 1) return false; S.pachi.balls--; }
    this.balls.push({ x: clamp(x + rnd(-1, 1), 6, G.W - 6), y: 14, vx: rnd(-8, 8), vy: 0, gold: gold || 0, acc: 0, lp: -1 });
    S.st.balls++; snd('pop', 1.5); return true;
  },
  dieMax() { return L('d10') ? 10 : L('d8') ? 8 : 6; },
  rollDie(x, vis) {
    const m = this.dieMax(), r = ri(1, m); S.pachi.dice += r;
    if (vis) { this.dieShow = { r, m, t: 1.4, x }; snd('roll'); }
    if (r === m) {
      const k = m === 6 ? 0 : m === 8 ? 1 : 2; S.pachi.maxRoll[k]++; ach('dice');
      if (vis) { toast(['DÉ ROUGE', 'DÉ BLEU', 'DÉ VERT'][k] + ' MAX : pluie de billes dorées !', 'pink'); this.rain += 12; } else earn('tickets', 12 * 3 * S.pachi.avg * mult('tickets'));
    }
  },
  scoreBall(b, i, vis) {
    const bk = this.bks[i]; if (!bk) return;
    let raw = bk.v * this.bkMult() * (b.gold ? 3 : 1);
    if (bk.dice) { this.rollDie(bk.x + bk.w / 2, vis); raw = 2 * this.bkMult(); }
    const v = raw * mult('tickets'); earn('tickets', v);
    S.pachi.avg = S.pachi.avg * 0.96 + (raw + b.acc) * 0.04;
    if (vis) { bk.f = 0.3; nug(bk.x + bk.w / 2, this.bkY, 4, 2); ftxt(bk.x + bk.w / 2, this.bkY - 6, '+' + fmt(v), '#ff86d8'); snd('bucket', 0.7 + bk.v / 30); }
  },
  pokerHand() {
    const ranks = [], suits = []; for (let i = 0; i < 5; i++) { ranks.push(ri(2, 14)); suits.push(ri(0, 3)); }
    const cnt = {}; ranks.forEach(r => cnt[r] = (cnt[r] || 0) + 1); const cs = Object.values(cnt).sort((a, b) => b - a);
    const fl = suits.every(s => s === suits[0]), so = [...ranks].sort((a, b) => a - b), st = cs[0] === 1 && so[4] - so[0] === 4;
    let h = ['Carte haute', 2]; if (cs[0] === 2) h = cs[1] === 2 ? ['Double paire', 10] : ['Paire', 5];
    if (cs[0] === 3) h = cs[1] === 2 ? ['Full', 100] : ['Brelan', 20]; if (st) h = ['Quinte', 40]; if (fl) h = ['Couleur', 60]; if (cs[0] === 4) h = ['Carré', 200]; if (st && fl) h = ['Quinte flush', 500];
    return { ranks, suits, name: h[0], b: h[1] };
  },
  idle(dt, vis) {
    const P = S.pachi;
    if (P.balls < this.maxB()) { P.rt += dt; const iv = 1.2 * Math.pow(0.85, L('brf')); while (P.rt >= iv && P.balls < this.maxB()) { P.rt -= iv; P.balls++; } } else P.rt = 0;
    if (L('adrop')) {
      P.autoT += dt; const iv = 2 * Math.pow(0.7, L('adsp'));
      while (P.autoT >= iv) { P.autoT -= iv; if (P.balls >= 1) { if (vis) this.drop(G.W / 2 + rnd(-30, 30)); else { P.balls--; earn('tickets', P.avg * mult('tickets')); } } }
    }
    if (L('bubba')) {
      P.bubT += dt; const iv = 9 * Math.pow(0.8, L('bubsp'));
      while (P.bubT >= iv) { P.bubT -= iv; if (vis) { this.drop(G.W / 2 + rnd(-3, 3), 1); snd('gun'); } else earn('tickets', 3 * P.avg * mult('tickets')); }
    }
    if (L('poker')) {
      P.pokT += dt;
      if (P.pokT >= 40) {
        P.pokT -= 40; const h = this.pokerHand(); if (h.b >= 20) ach('trips');
        if (vis) { this.hand = h; this.handT = 4; this.rain += Math.min(60, Math.round(h.b / 4)); toast('PIRATE POKER : ' + h.name + ' ! +' + h.b + ' billes', h.b >= 20 ? 'pink' : ''); }
        else earn('tickets', h.b * P.avg * mult('tickets'));
      }
    }
  },
  update(dt) {
    this.check();
    const W = G.W, g = 300;
    if (this.holdX !== null) { this.dropT -= dt; if (this.dropT <= 0) { this.dropT = 0.11; this.drop(this.holdX); } }
    if (this.rain > 0) { this.rainT -= dt; if (this.rainT <= 0) { this.rainT = 0.12; this.rain--; this.drop(rnd(20, W - 20), 1); } }
    const steps = 4, h = dt / steps;
    for (let s = 0; s < steps; s++) {
      for (let i = this.balls.length - 1; i >= 0; i--) {
        const b = this.balls[i];
        b.vy += g * h; b.vx *= 0.999; b.x += b.vx * h; b.y += b.vy * h;
        if (b.x < 4) { b.x = 4; b.vx = Math.abs(b.vx) * 0.6; } if (b.x > W - 4) { b.x = W - 4; b.vx = -Math.abs(b.vx) * 0.6; }
        for (let k = 0; k < this.pegs.length; k++) {
          const p = this.pegs[k], dx = b.x - p.x, dy = b.y - p.y, d2 = dx * dx + dy * dy;
          if (d2 < 16 && d2 > 0.0001) {
            const d = Math.sqrt(d2), nx = dx / d, ny = dy / d; b.x = p.x + nx * 4; b.y = p.y + ny * 4;
            const dot = b.vx * nx + b.vy * ny; if (dot < 0) { b.vx -= 1.55 * dot * nx; b.vy -= 1.55 * dot * ny; }
            b.vx += rnd(-12, 12); if (Math.abs(b.vx) < 6) b.vx += (Math.random() < 0.5 ? -1 : 1) * 10;
            if (b.lp !== k) {
              b.lp = k; p.f = 0.2; const v = this.pegVal() * (b.gold ? 3 : 1); b.acc += v; earn('tickets', v * mult('tickets'));
              const P = S.pachi; P.pegXp++; const need = Math.ceil(80 * Math.pow(1.45, P.pegLv)); if (P.pegXp >= need) { P.pegXp -= need; P.pegLv++; toast('Picots niveau ' + P.pegLv + ' : +25 %', ''); }
              snd('peg', k % 5 / 5);
            }
          }
        }
        if (b.y > this.bkY) {
          const bi = this.bks.findIndex(bk => b.x >= bk.x && b.x < bk.x + bk.w); this.scoreBall(b, bi < 0 ? 0 : bi, true); this.balls.splice(i, 1);
        }
      }
    }
    for (const p of this.pegs) p.f = Math.max(0, p.f - dt);
    for (const bk of this.bks) bk.f = Math.max(0, bk.f - dt);
    if (this.dieShow) { this.dieShow.t -= dt; if (this.dieShow.t <= 0) this.dieShow = null; }
    if (this.handT > 0) this.handT -= dt;
    if ((G.t * 5 | 0) !== this._ut) { this._ut = G.t * 5 | 0; const e = $('#pBalls'); if (e) e.textContent = 'BILLES ' + S.pachi.balls + '/' + this.maxB(); }
  },
  draw(c) {
    const W = G.W, H = G.H;
    c.fillStyle = '#1b1035'; c.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 6) { c.fillStyle = y % 12 ? '#1f1340' : '#22164a'; c.fillRect(0, y, W, 3); }
    c.fillStyle = '#000'; c.fillRect(0, 0, 2, H); c.fillRect(W - 2, 0, 2, H);
    // zone de lâcher
    c.fillStyle = '#2d1b5a'; c.fillRect(2, 2, W - 4, 22); c.fillStyle = '#3b2575'; for (let x = 4; x < W - 4; x += 10) c.fillRect(x, 20, 6, 2);
    txt(c, S.pachi.balls > 0 ? 'TOUCHE ICI POUR LÂCHER' : 'RECHARGE…', W / 2, 15, S.pachi.balls > 0 ? '#c4b5fd' : '#777', 7);
    for (const p of this.pegs) { c.fillStyle = '#000'; c.fillRect(p.x - 2, p.y - 2, 4, 4); c.fillStyle = p.f > 0 ? '#fff' : '#a78bfa'; c.fillRect(p.x - 1, p.y - 1, 2, 2); }
    const by = this.bkY;
    for (const bk of this.bks) {
      c.fillStyle = '#000'; c.fillRect(bk.x, by, bk.w, H - by);
      c.fillStyle = bk.f > 0 ? '#fde68a' : bk.dice ? '#991b1b' : bk.v >= 10 ? '#a21caf' : bk.v >= 3 ? '#7e22ce' : '#4c1d95';
      c.fillRect(bk.x + 1, by + 2, bk.w - 2, H - by - 4);
      txt(c, bk.dice ? 'DÉ' : 'x' + fmt(bk.v * this.bkMult()), bk.x + bk.w / 2, by + 20, '#fff', bk.w < 26 ? 7 : 8);
    }
    for (const b of this.balls) { c.fillStyle = '#000'; c.fillRect(Math.round(b.x) - 2, Math.round(b.y) - 2, 5, 5); c.fillStyle = b.gold ? '#facc15' : '#e5e7eb'; c.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 1, 3, 3); c.fillStyle = '#fff'; c.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 1, 1, 1); }
    if (L('bubba')) { const x = W / 2, k = S.pachi.bubT / (9 * Math.pow(0.8, L('bubsp'))); c.fillStyle = '#000'; c.fillRect(x - 7, 24, 14, 7); c.fillStyle = '#64748b'; c.fillRect(x - 6, 25, 12, 5); c.fillStyle = '#facc15'; c.fillRect(x - 6, 30, 12 * k, 1); }
    if (this.dieShow) {
      const d = this.dieShow, sz = 18, x = clamp(d.x, 14, W - 14), y = this.bkY - 26, v = d.t > 0.9 ? ri(1, d.m) : d.r;
      c.fillStyle = '#000'; c.fillRect(x - sz / 2 - 1, y - sz / 2 - 1, sz + 2, sz + 2); c.fillStyle = d.m === 6 ? '#dc2626' : d.m === 8 ? '#2563eb' : '#16a34a'; c.fillRect(x - sz / 2, y - sz / 2, sz, sz);
      txt(c, String(v), x, y + 4, '#fff', 8);
    }
    if (this.handT > 0 && this.hand) {
      const h = this.hand, cw = 18, x0 = W / 2 - cw * 2.5 - 4, y0 = 40;
      c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(x0 - 6, y0 - 6, cw * 5 + 20, 44);
      h.ranks.forEach((r, i) => { const x = x0 + i * (cw + 2); c.fillStyle = '#000'; c.fillRect(x - 1, y0 - 1, cw + 2, 26); c.fillStyle = '#fff'; c.fillRect(x, y0, cw, 24); txt(c, ['', '', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R', 'A'][r], x + cw / 2, y0 + 10, h.suits[i] % 2 ? '#dc2626' : '#111', 8); c.fillStyle = h.suits[i] % 2 ? '#dc2626' : '#111'; c.fillRect(x + cw / 2 - 2, y0 + 15, 4, 4); });
      txt(c, h.name.toUpperCase(), W / 2, y0 + 34, '#facc15', 8);
    }
    txt(c, 'PICOTS NV ' + S.pachi.pegLv + (S.pachi.dice ? '   DÉS +' + fmt(S.pachi.dice / 3) + ' %' : ''), W / 2, H - 2, '#a78bfa', 7);
  },
  down(x, y) { this.holdX = x; this.dropT = 0; },
  move(x) { if (this.holdX !== null) this.holdX = x; },
  up() { this.holdX = null; },
  ui() { if (S.cur !== 2) return; $('#roomUI').innerHTML = `<div class="rbar top" style="top:auto;bottom:44px;justify-content:flex-start;pointer-events:none"><span class="pbtn" id="pBalls" style="pointer-events:none;font-size:9px;padding:4px 6px">BILLES</span></div>`; },
  rate() { let r = 0; if (L('adrop')) r += S.pachi.avg / (2 * Math.pow(0.7, L('adsp'))); if (L('bubba')) r += 3 * S.pachi.avg / (9 * Math.pow(0.8, L('bubsp'))); return r * mult('tickets'); },
};
G.rooms.push(PK);
