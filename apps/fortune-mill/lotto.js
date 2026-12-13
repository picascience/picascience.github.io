'use strict';
/* ===== Salle 2 : Tickets à gratter (Dollars) ===== */
const TK = [
  { n: 'CERCLES CASH', c: '#f97316', d: '#7c2d12', base: 1, cols: 3, rows: 2, rt: 4 },
  { n: 'LABYRINTHE MONEY', c: '#22c55e', d: '#14532d', base: 10, cols: 3, rows: 3, rt: 7 },
  { n: 'CASSE DU FLAMBEUR', c: '#a855f7', d: '#4c1d95', base: 120, cols: 3, rows: 3, rt: 11 },
  { n: 'DIAMANT FOU', c: '#3b82f6', d: '#1e3a8a', base: 1500, cols: 4, rows: 3, rt: 16 },
  { n: 'LINGOT ROYAL', c: '#9ca3af', d: '#374151', base: 30000, cols: 4, rows: 4, rt: 24 },
];
const JREW = ['Pistolet doré : la Tourelle fait x3', '+1 fléchette par lancer', 'Billes +50 % de tickets', 'Rubans x2', 'Rembourrage x2'];
const VT = [0.5, 1, 1, 1, 1, 1.5, 2, 2, 3, 5];
[1, 2, 3, 4].forEach(i => U({ id: 'tk' + i, room: 1, name: 'Ticket ' + TK[i].n, desc: () => `Nouveau ticket : ~${fmt(TK[i].base * 2 * TK[i].cols * TK[i].rows)} $ par ticket`, cost: [3000, 40000, 400000, 3e6][i - 1], req: () => i === 1 || L('tk' + (i - 1)) }));
TK.forEach((T, i) => {
  U({ id: 'tv' + i, room: 1, name: 'Gros lots ' + T.n.split(' ')[0].toLowerCase(), desc: l => `Gains du ${T.n} +50 % (x${(1 + 0.5 * l).toFixed(1)})`, cost: Math.max(15, T.base * 18), g: 1.85, max: 20, req: () => i === 0 || L('tk' + i) });
  U({ id: 'tc' + i, room: 1, name: 'Plus de cases ' + T.n.split(' ')[0].toLowerCase(), desc: l => `+1 ${l ? 'ligne' : 'colonne'} sur le ${T.n}`, cost: Math.max(150, T.base * 160), g: 8, max: 2, req: () => (i === 0 || L('tk' + i)) && L('tv' + i) >= 2 });
});
U({ id: 'rf', room: 1, name: 'Imprimante rapide', desc: l => `Les tickets se rechargent 15 % plus vite (niv. ${l})`, cost: 50, g: 2.6, max: 10 });
U({ id: 'stk', room: 1, name: 'Grosse pile', desc: l => `+2 tickets max par type (${5 + 2 * l})`, cost: 90, g: 3, max: 8 });
U({ id: 'x2c', room: 1, name: 'Étoiles x2', desc: l => `Plus de cases x2 (${4 + 2 * l} % → ${6 + 2 * l} %)`, cost: 300, g: 3, max: 5 });
U({ id: 'jc', room: 1, name: 'Chasseur de jackpot', desc: l => `Chance de JACKPOT par case : ${(0.5 + 0.6 * l).toFixed(1)} %`, cost: 450, g: 3.1, max: 6 });
U({ id: 'acct', room: 1, name: 'Robot Comptable', desc: () => 'Toutes les 30 s, verse 35 % de tes meilleurs gains (tous tickets)', cost: 4000 });
U({ id: 'acsp', room: 1, name: 'Comptabilité turbo', desc: l => `Robot Comptable 20 % plus rapide (niv. ${l})`, cost: 12000, g: 2.5, max: 6, req: () => L('acct') });
U({ id: 'abac', room: 1, name: 'Boulier Robot', desc: () => 'Gratte les tickets tout seul + XP : chaque niveau de ticket = +30 % de gains', cost: 40000 });
U({ id: 'absp', room: 1, name: 'Boulier rapide', desc: l => `Grattage auto 20 % plus rapide (niv. ${l})`, cost: 60000, g: 2.3, max: 8, req: () => L('abac') });
U({ id: 'dbl', room: 1, name: 'Double grattage', desc: l => `Dollars x2 (x${Math.pow(2, l)})`, cost: 15000, g: 12, max: 4 });
U({ id: 'xm0', room: 1, cur: 0, name: 'Pépites investies', desc: l => `Paye en OR : dollars x2 (x${Math.pow(2, l)})`, cost: 1.5e6, g: 12, max: 3, req: () => S.unlocked >= 1 });
U({ id: 'xg1', room: 1, name: 'Dollars dorés', desc: l => `→ Fléchettes : or x3 (x${Math.pow(3, l)})`, cost: 3000, g: 25, max: 3 });

const LO = {
  id: 'lotto', name: 'Salle des Grattages', ci: 1, tk: null, res: 0, lastP: null, autoRev: 0,
  mult() { return Math.pow(2, L('dbl')) * Math.pow(2, L('xm0')) * Math.pow(3, L('xm1')) * Math.pow(4, L('xm2')) * Math.pow(5, L('xm3')); },
  unlockedT() { let n = 1; for (let i = 1; i < 5; i++) if (L('tk' + i)) n = i + 1; return n; },
  maxStk() { return 5 + 2 * L('stk'); },
  pm(t) { return (1 + 0.5 * L('tv' + t)) * (1 + 0.3 * S.lotto.lv[t]); },
  dims(t) { const T = TK[t], c = L('tc' + t); return [T.cols + (c >= 1 ? 1 : 0), T.rows + (c >= 2 ? 1 : 0)]; },
  gen(t) {
    const T = TK[t], [cols, rows] = this.dims(t), jc = (0.5 + 0.6 * L('jc')) / 100, xc = (4 + 2 * L('x2c')) / 100, cells = [];
    for (let i = 0; i < cols * rows; i++) {
      const r = Math.random();
      if (r < jc) cells.push({ k: 'J', v: T.base * 50 * this.pm(t) });
      else if (r < jc + xc) cells.push({ k: 'x2', v: 0 });
      else cells.push({ k: 'c', v: T.base * pick(VT) * this.pm(t) });
    }
    return { t, cols, rows, cells, done: false, endT: 0 };
  },
  value(tk) { let s = 0, x = 0; tk.cells.forEach(c => { if (c.k === 'x2') x++; else s += c.v; }); return s * Math.pow(2, Math.min(3, x)); },
  finish(tk, vis) {
    const raw = this.value(tk), v = raw * mult('money'), L2 = S.lotto, t = tk.t;
    earn('money', v); S.st.scr++;
    if (raw > L2.best[t]) L2.best[t] = raw;
    if (v >= 10000) ach('big');
    tk.cells.forEach(c => { if (c.k === 'J') this.jackpot(t, vis); });
    if (L('abac')) { L2.xp[t]++; const need = Math.ceil(6 * Math.pow(1.5, L2.lv[t])); if (L2.xp[t] >= need) { L2.xp[t] -= need; L2.lv[t]++; if (vis || S.cur === 1) toast(TK[t].n + ' niveau ' + L2.lv[t] + ' : +30 %', 'pink'); } }
    return v;
  },
  jackpot(t, vis) {
    const L2 = S.lotto; L2.jack[t]++; ach('jack'); if (L2.jack[t] >= 5) ach('jack5');
    if (L2.jack[t] === 1) { toast('1er JACKPOT ' + TK[t].n.split(' ')[0] + ' : ' + JREW[t], 'pink'); if (t === 0) S.darts.goldGun = true; }
    else toast('JACKPOT n°' + L2.jack[t] + ' : +8 % sur TOUTES les salles', 'pink');
    snd('jack');
  },
  next() {
    const L2 = S.lotto, t = L2.sel;
    if (L2.stock[t] > 0) { L2.stock[t]--; this.tk = this.gen(t); this.res = 0; this.ui(); } else this.tk = null;
  },
  init() { },
  resize() { },
  enter() { if (!this.tk || this.tk.done) this.next(); this.ui(); },
  geo() {
    const W = G.W, H = G.H, cw = W - 16, x0 = 8, y0 = 30, ch = H - 30 - 34;
    const tk = this.tk; if (!tk) return null;
    const gx = x0 + 8, gy = y0 + 22, gw = cw - 16, gh = ch - 44;
    const cs = Math.floor(Math.min(gw / tk.cols, gh / tk.rows)) - 3;
    const ox = gx + Math.floor((gw - (cs + 3) * tk.cols) / 2), oy = gy + Math.floor((gh - (cs + 3) * tk.rows) / 2);
    return { x0, y0, cw, ch, cs, ox, oy };
  },
  cellAt(x, y) {
    const g = this.geo(); if (!g) return -1;
    const cx = Math.floor((x - g.ox) / (g.cs + 3)), cy = Math.floor((y - g.oy) / (g.cs + 3));
    if (cx < 0 || cy < 0 || cx >= this.tk.cols || cy >= this.tk.rows) return -1;
    return cy * this.tk.cols + cx;
  },
  scratch(x, y) {
    const tk = this.tk; if (!tk || tk.done) return;
    const g = this.geo(), B = 4, nb = Math.ceil(g.cs / B), rad = 7;
    tk.cells.forEach((c, i) => {
      if (c.rev) return;
      const cx = g.ox + (i % tk.cols) * (g.cs + 3), cy = g.oy + Math.floor(i / tk.cols) * (g.cs + 3);
      if (x < cx - rad || x > cx + g.cs + rad || y < cy - rad || y > cy + g.cs + rad) return;
      if (!c.cov) c.cov = new Uint8Array(nb * nb);
      let ch = false;
      for (let by = 0; by < nb; by++) for (let bx = 0; bx < nb; bx++) {
        const px = cx + bx * B + 2, py = cy + by * B + 2;
        if (!c.cov[by * nb + bx] && (px - x) ** 2 + (py - y) ** 2 < rad * rad) { c.cov[by * nb + bx] = 1; ch = true; if (Math.random() < 0.3) G.fx.push({ x: px, y: py, vx: rnd(-20, 20), vy: rnd(-30, 0), l: 0.4, c: '#c0c0c0', s: 1, g: 200 }); }
      }
      if (ch) { snd('scratch', rnd(0.8, 1.2)); let s = 0; for (const v of c.cov) s += v; if (s / c.cov.length > 0.5) this.reveal(i); }
    });
  },
  reveal(i) {
    const tk = this.tk, c = tk.cells[i]; if (c.rev) return; c.rev = true;
    const g = this.geo(), cx = g.ox + (i % tk.cols) * (g.cs + 3) + g.cs / 2, cy = g.oy + Math.floor(i / tk.cols) * (g.cs + 3) + g.cs / 2;
    if (c.k === 'J') { burst(cx, cy, ['#facc15', '#fff', TK[tk.t].c], 30, 100); G.shake = 0.25; snd('jack'); ftxt(cx, cy - 8, 'JACKPOT !', '#facc15', true); }
    else if (c.k === 'x2') { burst(cx, cy, ['#facc15', '#fff'], 10); snd('bull'); }
    else { snd('reveal', 0.8 + Math.min(1, c.v / TK[tk.t].base / 5)); nug(cx, cy, 3, 1); }
    if (tk.cells.every(c => c.rev)) {
      tk.done = true; tk.endT = 1.1; const v = this.finish(tk, true); this.res = v;
      const g2 = this.geo(); ftxt(G.W / 2, g2.y0 + g2.ch - 12, '+' + fmt(v) + ' $', '#6ee86f', true); snd('coin');
    }
  },
  revealAll() { const tk = this.tk; if (!tk || tk.done) return; this.autoRev = 0.06; },
  idle(dt, vis) {
    const L2 = S.lotto, n = this.unlockedT(), iv0 = Math.pow(0.85, L('rf'));
    for (let t = 0; t < n; t++) {
      if (L2.stock[t] >= this.maxStk()) { L2.rt[t] = 0; continue; }
      L2.rt[t] += dt; const iv = TK[t].rt * iv0;
      while (L2.rt[t] >= iv && L2.stock[t] < this.maxStk()) { L2.rt[t] -= iv; L2.stock[t]++; if (vis && !this.tk) this.next(); }
    }
    if (L('acct')) {
      L2.acT += dt; const iv = 30 * Math.pow(0.8, L('acsp'));
      if (L2.acT >= iv) { L2.acT -= iv; const v = 0.35 * L2.best.reduce((a, b) => a + b, 0) * mult('money'); earn('money', v); if (vis) { ftxt(G.W / 2, 50, 'COMPTABLE +' + fmt(v) + ' $', '#a7f3d0'); snd('coin'); } }
    }
    if (L('abac')) {
      L2.autoT += dt; const iv = 8 * Math.pow(0.8, L('absp'));
      while (L2.autoT >= iv) {
        L2.autoT -= iv;
        if (vis && this.tk && !this.tk.done) { this.revealAll(); continue; }
        let t = -1; for (let i = n - 1; i >= 0; i--) if (L2.stock[i] > 0 && !(vis && i === L2.sel)) { t = i; break; }
        if (t < 0) continue; L2.stock[t]--; const tk = this.gen(t); this.finish(tk, false);
      }
    }
  },
  update(dt) {
    const tk = this.tk;
    if (this.autoRev > 0 && tk && !tk.done) { this.autoRev -= dt; if (this.autoRev <= 0) { const i = tk.cells.findIndex(c => !c.rev); if (i >= 0) this.reveal(i); this.autoRev = 0.07; } }
    if (tk && tk.done) { tk.endT -= dt; if (tk.endT <= 0) { this.tk = null; this.next(); } }
    if (!this.tk && S.lotto.stock[S.lotto.sel] > 0) this.next();
    if ((G.t * 4 | 0) !== this._ut) { this._ut = G.t * 4 | 0; this.refreshTabs(); }
  },
  draw(c) {
    const W = G.W, H = G.H, L2 = S.lotto;
    c.fillStyle = '#123524'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#0f2c1e'; for (let y = 0; y < H; y += 8) for (let x = (y / 8 % 2) * 8; x < W; x += 16) c.fillRect(x, y, 8, 8);
    const tk = this.tk;
    if (!tk) {
      const t = L2.sel, iv = TK[t].rt * Math.pow(0.85, L('rf'));
      txt(c, 'PLUS DE TICKETS', W / 2, H / 2 - 10, '#fff', 8);
      txt(c, 'prochain dans ' + Math.max(0, iv - L2.rt[t]).toFixed(1) + ' s', W / 2, H / 2 + 4, '#a7f3d0', 8);
      txt(c, 'change de type en haut', W / 2, H / 2 + 18, '#6b9', 8);
      return;
    }
    const T = TK[tk.t], g = this.geo(), off = tk.done ? Math.max(0, (0.35 - tk.endT)) * 600 : 0;
    c.save(); c.translate(off, 0);
    c.fillStyle = '#000'; c.fillRect(g.x0 - 2, g.y0 - 2, g.cw + 4, g.ch + 4);
    c.fillStyle = T.d; c.fillRect(g.x0, g.y0, g.cw, g.ch);
    c.fillStyle = T.c; c.fillRect(g.x0 + 3, g.y0 + 3, g.cw - 6, g.ch - 6);
    c.fillStyle = T.d; for (let i = 0; i < g.cw; i += 6) { c.fillRect(g.x0 + i, g.y0 + 3, 3, 2); c.fillRect(g.x0 + i + 3, g.y0 + g.ch - 5, 3, 2); }
    txt(c, T.n, W / 2, g.y0 + 15, '#fff', 8);
    const B = 4, nb = Math.ceil(g.cs / B);
    tk.cells.forEach((cl, i) => {
      const x = g.ox + (i % tk.cols) * (g.cs + 3), y = g.oy + Math.floor(i / tk.cols) * (g.cs + 3);
      c.fillStyle = '#000'; c.fillRect(x - 1, y - 1, g.cs + 2, g.cs + 2);
      c.fillStyle = '#fff7e0'; c.fillRect(x, y, g.cs, g.cs);
      if (cl.k === 'J') { c.fillStyle = '#facc15'; c.fillRect(x + 2, y + 2, g.cs - 4, g.cs - 4); txt(c, 'JACKPOT', x + g.cs / 2, y + g.cs / 2 + 3, '#b91c1c', 7); }
      else if (cl.k === 'x2') { txt(c, 'x2', x + g.cs / 2, y + g.cs / 2 + 5, '#d97706', 16); }
      else { const big = cl.v >= TK[tk.t].base * 3 * this.pm(tk.t); txt(c, fmt(cl.v) + '$', x + g.cs / 2, y + g.cs / 2 + 3, big ? '#15803d' : '#374151', 8); }
      if (!cl.rev) {
        for (let by = 0; by < nb; by++) for (let bx = 0; bx < nb; bx++) {
          if (cl.cov && cl.cov[by * nb + bx]) continue;
          c.fillStyle = ((bx + by) % 2) ? '#b8b8c0' : '#a3a3ad'; c.fillRect(x + bx * B, y + by * B, Math.min(B, g.cs - bx * B), Math.min(B, g.cs - by * B));
        }
        if (!cl.cov) { c.fillStyle = '#d4d4dc'; c.fillRect(x + g.cs / 2 - 3, y + g.cs / 2 - 1, 6, 2); c.fillRect(x + g.cs / 2 - 1, y + g.cs / 2 - 3, 2, 6); }
      }
    });
    const rv = tk.cells.filter(c => c.rev && c.k !== 'x2').reduce((s, c) => s + c.v, 0), nx = tk.cells.filter(c => c.rev && c.k === 'x2').length;
    txt(c, 'GAIN : ' + fmt(rv * Math.pow(2, Math.min(3, nx)) * mult('money')) + ' $' + (nx ? '  (x' + Math.pow(2, Math.min(3, nx)) + ')' : ''), W / 2, g.y0 + g.ch - 9, '#fff', 8);
    c.restore();
    if (S.st.scr < 2 && !tk.done) txt(c, 'GRATTE AVEC TON DOIGT !', W / 2, g.y0 + g.ch - 22, '#7c2d12', 8);
  },
  down(x, y) { this.lastP = { x, y }; this.scratch(x, y); },
  move(x, y) {
    if (!this.lastP) return; const p = this.lastP, d = Math.hypot(x - p.x, y - p.y), n = Math.ceil(d / 3);
    for (let i = 1; i <= n; i++) this.scratch(p.x + (x - p.x) * i / n, p.y + (y - p.y) * i / n);
    this.lastP = { x, y };
  },
  up() { this.lastP = null; },
  ui() {
    if (S.cur !== 1) return;
    const n = this.unlockedT();
    let h = '<div class="rbar top" id="lTabs">';
    for (let t = 0; t < n; t++) h += `<button class="pbtn ${S.lotto.sel === t ? 'on' : ''}" data-t="${t}" style="padding:5px 6px">${TK[t].n.split(' ')[0]}<small id="lS${t}"></small></button>`;
    h += `</div><div class="rbar bot"><button class="pbtn" id="lAll">TOUT GRATTER</button></div>`;
    $('#roomUI').innerHTML = h;
    $('#roomUI').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const t = +b.dataset.t; if (t === S.lotto.sel) return; if (this.tk && !this.tk.done && !this.tk.cells.some(c => c.rev || c.cov)) S.lotto.stock[this.tk.t]++; else if (this.tk && !this.tk.done) { this.autoRev = 0; while (this.tk.cells.some(c => !c.rev)) this.reveal(this.tk.cells.findIndex(c => !c.rev)); } S.lotto.sel = t; this.tk = null; this.next(); this.ui(); });
    $('#lAll').onclick = () => this.revealAll();
    this.refreshTabs();
  },
  refreshTabs() { if (S.cur !== 1) return; for (let t = 0; t < 5; t++) { const e = document.getElementById('lS' + t); if (e) e.textContent = S.lotto.stock[t] + '/' + this.maxStk() + (S.lotto.lv[t] ? ' · nv' + S.lotto.lv[t] : ''); } },
  rate() { let r = 0; if (L('acct')) r += 0.35 * S.lotto.best.reduce((a, b) => a + b, 0) / (30 * Math.pow(0.8, L('acsp'))); return r * mult('money'); },
};
G.rooms.push(LO);
