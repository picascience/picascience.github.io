'use strict';
/* ===== Salle 5 : Gacha (Rembourrage) ===== */
const RAR = [{ n: 'Commun', c: '#d9d9d9', m: 1 }, { n: 'Rare', c: '#6fd3ff', m: 2 }, { n: 'Épique', c: '#c88cff', m: 4 }, { n: 'Légendaire', c: '#ffcc33', m: 10 }, { n: 'Nacré', c: '#ff9ef0', m: 30 }];
const ITEMS = [
  ['Clé à molette', 0, 'gold', 10, 'atelier'], ['Boulon rouillé', 0, 'money', 10, 'atelier'], ['Ressort', 0, 'tickets', 10, 'arcade'], ['Baguettes', 0, 'ribbons', 10, 'cuisine'],
  ['Bobine de fil', 0, 'stuffing', 10, 'atelier'], ['Jeton usé', 0, 'tickets', 12, 'arcade'], ['Bol de riz', 0, 'ribbons', 12, 'cuisine'], ['Lampe torche', 0, 'gold', 12, 'atelier'],
  ['Engrenage', 1, 'gold', 25, 'atelier'], ['Calculatrice', 1, 'money', 25, 'arcade'], ['Bille chromée', 1, 'tickets', 25, 'arcade'], ['Natte en bambou', 1, 'ribbons', 25, 'cuisine'],
  ['Coussin', 1, 'stuffing', 25, 'atelier'], ['Théière', 1, 'all', 5, 'cuisine'],
  ['Boussole', 2, 'all', 10, 'atelier'], ['Lanterne', 2, 'gold', 60, 'atelier'], ['Coffre-fort', 2, 'money', 60, 'arcade'], ['Joystick', 2, 'tickets', 60, 'arcade'],
  ['Couteau de chef', 2, 'ribbons', 60, 'cuisine'], ['Machine à coudre', 2, 'stuffing', 60, 'atelier'],
  ['Sablier', 3, 'all', 25, 'arcade'], ['Lingot', 3, 'money', 150, 'arcade'], ['Robot-jouet', 3, 'stuffing', 150, 'atelier'], ['Wok de feu', 3, 'ribbons', 150, 'cuisine'],
  ['Cristal', 4, 'all', 60, 'arcade'], ['Plateau de nacre', 4, 'all', 60, 'cuisine'], ['Prisme', 4, 'all', 60, 'atelier'],
];
const MACH = [{ n: 'VERTES', cost: 5, base: 3, w: [70, 22, 6, 1.8, 0.2], c: '#22c55e' }, { n: 'BLEUES', cost: 30, base: 30, w: [35, 38, 18, 7, 2], c: '#3b82f6' }, { n: 'DORÉES', cost: 150, base: 250, w: [5, 30, 38, 20, 7], c: '#eab308' }];
function gachaMult(cur) {
  let m = 1; const it = S.gacha.items;
  for (const k in it) { const I = ITEMS[k]; if (I && I[2] === cur) m *= 1 + I[3] * it[k] / 100; }
  if (cur === 'all') for (const set of ['atelier', 'arcade', 'cuisine']) if (ITEMS.every((I, i) => I[4] !== set || it[i])) m *= 1.5;
  return m;
}
U({ id: 'tok', room: 4, name: 'Monnayeur rapide', desc: l => `Jetons 15 % plus rapides (niv. ${l})`, cost: 12, g: 2.3, max: 12 });
U({ id: 'stf', room: 4, name: 'Rembourrage moelleux', desc: l => `Rembourrage +50 % (x${(1 + 0.5 * l).toFixed(1)})`, cost: 15, g: 1.9, max: 25 });
U({ id: 'luck', room: 4, name: 'Levier chanceux', desc: l => `Raretés hautes plus fréquentes (niv. ${l})`, cost: 200, g: 3, max: 6 });
U({ id: 'mb', room: 4, name: 'Capsules bleues', desc: () => 'Nouvelle machine : 30 jetons, meilleures raretés', cost: 1500 });
U({ id: 'mg', room: 4, name: 'Capsules dorées', desc: () => 'Nouvelle machine : 150 jetons, raretés folles', cost: 30000, req: () => L('mb') });
U({ id: 'm10', room: 4, name: 'Tirage x10', desc: () => 'Un bouton pour tirer 10 capsules d\'un coup', cost: 3000 });
U({ id: 'gum', room: 4, name: 'Robot Gumball', desc: () => 'Tire une capsule tout seul toutes les 4 s', cost: 8000 });
U({ id: 'gumsp', room: 4, name: 'Gumball huilé', desc: l => `Robot Gumball 20 % plus rapide (niv. ${l})`, cost: 12000, g: 2.4, max: 8, req: () => L('gum') });
U({ id: 'bin', room: 4, name: 'Robot Poubelle', desc: () => 'Les doublons au max rapportent x3 de rembourrage', cost: 20000 });
U({ id: 'sx2', room: 4, name: 'Bourrage intensif', desc: l => `Rembourrage x2 (x${Math.pow(2, l)})`, cost: 15000, g: 12, max: 4 });
U({ id: 'xs0', room: 4, cur: 3, name: 'Rubans recyclés', desc: l => `Paye en RUBANS : rembourrage x2 (x${Math.pow(2, l)})`, cost: 3e6, g: 12, max: 3, req: () => S.unlocked >= 4 });
U({ id: 'xg4', room: 4, name: 'Peluche dorée', desc: l => `→ Fléchettes : or x6 (x${Math.pow(6, l)})`, cost: 40000, g: 25, max: 3 });
U({ id: 'xm3', room: 4, name: 'Capsule-billet', desc: l => `→ Grattages : dollars x5 (x${Math.pow(5, l)})`, cost: 30000, g: 25, max: 3 });
U({ id: 'xt2', room: 4, name: 'Capsule-ticket', desc: l => `→ Pachinko : tickets x4 (x${Math.pow(4, l)})`, cost: 25000, g: 25, max: 3 });
U({ id: 'xr1', room: 4, name: 'Capsule-sushi', desc: l => `→ Sushis : rubans x3 (x${Math.pow(3, l)})`, cost: 20000, g: 25, max: 3 });

const GA = {
  id: 'gacha', name: 'Salle du Gacha', ci: 4, anim: null, shown: null,
  mult() { return (1 + 0.5 * L('stf')) * Math.pow(2, L('sx2')) * Math.pow(2, L('xs0')) * (S.lotto.jack[4] ? 2 : 1); },
  machN() { return 1 + (L('mb') ? 1 : 0) + (L('mg') ? 1 : 0); },
  init() { }, resize() { }, enter() { this.ui(); },
  pull(mi, vis, quiet) {
    const M = MACH[mi], g = S.gacha; if (g.tokens < M.cost) return null;
    g.tokens -= M.cost; S.st.pulls++;
    const w = M.w.map((v, i) => v * Math.pow(1 + 0.3 * L('luck'), i)); let s = w.reduce((a, b) => a + b), r = Math.random() * s, rar = 0;
    for (; rar < 4; rar++) { r -= w[rar]; if (r <= 0) break; }
    const pool = ITEMS.map((I, i) => i).filter(i => ITEMS[i][1] === rar), idx = pick(pool), lv = g.items[idx] || 0;
    let st = M.base * RAR[rar].m, kind;
    if (lv < 5) { g.items[idx] = lv + 1; kind = lv ? 'NIVEAU ' + (lv + 1) : 'NOUVEAU !'; }
    else { st *= 5 * (L('bin') ? 3 : 1); kind = 'DOUBLON → RECYCLÉ'; }
    const v = st * mult('stuffing'); earn('stuffing', v);
    if (rar === 3) ach('leg'); if (rar === 4) ach('pearl');
    const res = { idx, rar, kind, v, mi };
    if (vis && !quiet) { this.anim = { t: 0, res }; snd('cap'); }
    return res;
  },
  idle(dt, vis) {
    const g = S.gacha; g.tt += dt; const iv = 3 * Math.pow(0.85, L('tok'));
    while (g.tt >= iv) { g.tt -= iv; g.tokens++; }
    if (L('gum')) { g.autoT += dt; const iv2 = 4 * Math.pow(0.8, L('gumsp')); while (g.autoT >= iv2) { g.autoT -= iv2; const r = this.pull(g.sel, vis, !!this.anim); if (r && vis && this.anim && this.anim.res !== r) ftxt(G.W / 2, 40, '+' + fmt(r.v), '#c6a4ff'); } }
  },
  update(dt) {
    if (this.anim) { this.anim.t += dt; if (this.anim.t > 0.55 && !this.anim.popped) { this.anim.popped = 1; const r = this.anim.res; burst(G.W / 2, G.H * 0.62, [RAR[r.rar].c, '#fff'], 14 + r.rar * 8, 80); if (r.rar >= 3) { G.shake = 0.3; snd('jack'); } else snd('pop', 1 + r.rar * 0.2); ftxt(G.W / 2, G.H * 0.62 - 10, '+' + fmt(r.v), '#c6a4ff'); } if (this.anim.t > 2.4) this.anim = null; }
    if ((G.t * 5 | 0) !== this._ut) { this._ut = G.t * 5 | 0; this.refresh(); }
  },
  draw(c) {
    const W = G.W, H = G.H, M = MACH[S.gacha.sel], cx = W / 2, top = 34, dr = Math.min(W * 0.34, H * 0.2);
    c.fillStyle = '#2a1640'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { c.fillStyle = '#341c52'; c.fillRect((i * 37) % W, (i * 71) % H, 3, 3); }
    txt(c, 'JETONS : ' + S.gacha.tokens, W / 2, 14, '#fde68a', 8);
    const cy = top + dr + 4;
    // dôme
    circ(c, cx, cy, dr + 2, '#000'); circ(c, cx, cy, dr, '#a5f3fc'); circ(c, cx, cy, dr - 2, '#cffafe');
    for (let i = 0; i < 18; i++) { const a = i * 2.4 + Math.sin(G.t + i) * 0.05, d = (i % 5 + 1) / 6 * (dr - 8); const x = cx + Math.cos(a) * d, y = cy + Math.abs(Math.sin(a)) * d * 0.7 + 4; circ(c, x, y, 5, '#000'); circ(c, x, y, 4, ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7', '#f472b6'][i % 6]); c.fillStyle = '#fff'; c.fillRect(Math.round(x) - 2, Math.round(y) - 2, 1, 1); }
    c.fillStyle = '#fff'; c.globalAlpha = 0.5; c.fillRect(cx - dr * 0.6, cy - dr * 0.6, 4, 10); c.globalAlpha = 1;
    // socle
    const by = cy + dr - 2;
    c.fillStyle = '#000'; c.fillRect(cx - dr - 4, by, dr * 2 + 8, H * 0.34); c.fillStyle = M.c; c.fillRect(cx - dr - 2, by + 2, dr * 2 + 4, H * 0.34 - 4);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(cx - dr - 2, by + 2, 6, H * 0.34 - 4);
    txt(c, 'CAPSULES ' + M.n, cx, by + 14, '#fff', 8); txt(c, M.cost + ' jetons', cx, by + 24, '#fff', 7);
    c.fillStyle = '#000'; c.fillRect(cx - 9, by + 30, 18, 14); c.fillStyle = '#1f2937'; c.fillRect(cx - 7, by + 32, 14, 10);
    const rot = this.anim ? Math.min(1, this.anim.t * 3) * 6.28 : 0; c.fillStyle = '#e5e7eb'; c.save(); c.translate(cx, by + 37); c.rotate(rot); c.fillRect(-6, -1, 12, 3); c.restore();
    // capsule
    if (this.anim) {
      const a = this.anim, r = a.res, R = RAR[r.rar], y = Math.min(H * 0.62, by + 40 + a.t * 160);
      if (a.t < 0.55) { circ(c, cx, y, 8, '#000'); c.fillStyle = R.c; c.beginPath(); c.arc(cx, y, 7, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, y, 7, 0, Math.PI); c.fill(); }
      else {
        const k = Math.min(1, (a.t - 0.55) * 4), w = 150 * k, h = 70 * k, x = cx - w / 2, yy = H * 0.5 - h / 2;
        if (r.rar >= 3) { c.globalAlpha = 0.4; for (let i = 0; i < 12; i++) { const an = i / 12 * 6.28 + G.t; c.fillStyle = R.c; c.beginPath(); c.moveTo(cx, H * 0.5); c.lineTo(cx + Math.cos(an) * 140, H * 0.5 + Math.sin(an) * 140); c.lineTo(cx + Math.cos(an + 0.2) * 140, H * 0.5 + Math.sin(an + 0.2) * 140); c.fill(); } c.globalAlpha = 1; }
        c.fillStyle = '#000'; c.fillRect(x - 3, yy - 3, w + 6, h + 6); c.fillStyle = '#1e1030'; c.fillRect(x, yy, w, h); c.fillStyle = R.c; c.fillRect(x, yy, w, 3); c.fillRect(x, yy + h - 3, w, 3);
        if (k >= 1) {
          const I = ITEMS[r.idx];
          txt(c, R.n.toUpperCase(), cx, yy + 14, R.c, 7); txt(c, I[0].toUpperCase(), cx, yy + 30, '#fff', 8);
          txt(c, (I[2] === 'all' ? 'TOUT' : CUR[CI(I[2])].name) + ' +' + I[3] + ' % / niv.', cx, yy + 44, '#cbd5e1', 7); txt(c, r.kind, cx, yy + 58, '#fde68a', 7);
        }
      }
    }
    const own = Object.keys(S.gacha.items).length; txt(c, 'COLLECTION ' + own + '/' + ITEMS.length, W / 2, H - 4, '#c4b5fd', 7);
  },
  down() { }, move() { }, up() { },
  ui() {
    if (S.cur !== 4) return;
    let h = '<div class="rbar top" style="top:22px">';
    for (let i = 0; i < this.machN(); i++) h += `<button class="pbtn ${S.gacha.sel === i ? 'on' : ''}" data-m="${i}" style="padding:5px 7px">${MACH[i].n}</button>`;
    h += '</div><div class="rbar bot"><button class="pbtn big" id="gPull">TIRER<small id="gC"></small></button>';
    if (L('m10')) h += '<button class="pbtn" id="gPull10">x10</button>';
    h += '<button class="pbtn" id="gColl">OBJETS</button></div>';
    $('#roomUI').innerHTML = h;
    $('#roomUI').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { S.gacha.sel = +b.dataset.m; this.ui(); });
    $('#gPull').onclick = () => { if (this.anim && this.anim.t < 0.9) return; if (!this.pull(S.gacha.sel, true)) toast('Pas assez de jetons'); };
    if ($('#gPull10')) $('#gPull10').onclick = () => {
      const out = []; for (let i = 0; i < 10; i++) { const r = this.pull(S.gacha.sel, true, true); if (!r) break; out.push(r); }
      if (!out.length) return toast('Pas assez de jetons'); snd('jack');
      modal(`<h2>TIRAGE x${out.length}</h2><div class="coll">${out.map(r => `<div class="it r${r.rar}"><b>${ITEMS[r.idx][0]}</b>${RAR[r.rar].n} · ${r.kind}</div>`).join('')}</div><p>+${fmt(out.reduce((a, r) => a + r.v, 0))} rembourrage</p><button class="pbtn big" onclick="closeModal()">OK</button>`);
    };
    $('#gColl').onclick = () => this.collection();
    this.refresh();
  },
  collection() {
    const it = S.gacha.items;
    const sets = ['atelier', 'arcade', 'cuisine'].map(s => { const n = ITEMS.filter(I => I[4] === s).length, o = ITEMS.filter((I, i) => I[4] === s && it[i]).length; return `${s.toUpperCase()} ${o}/${n}${o === n ? ' ✓ +50 %' : ''}`; }).join(' · ');
    modal(`<h2>COLLECTION</h2><p style="font-size:10px">Ensembles complets = +50 % partout<br>${sets}</p><div class="coll">${ITEMS.map((I, i) => `<div class="it r${I[1]} ${it[i] ? '' : 'lock'}"><b>${it[i] ? I[0] : '???'}</b>${RAR[I[1]].n}${it[i] ? ' · niv ' + it[i] + '/5<br>' + (I[2] === 'all' ? 'Tout' : CUR[CI(I[2])].name) + ' +' + (I[3] * it[i]) + ' %' : ''}</div>`).join('')}</div><button class="pbtn big" onclick="closeModal()">FERMER</button>`);
  },
  refresh() { if (S.cur !== 4) return; const e = $('#gC'); if (e) { e.textContent = MACH[S.gacha.sel].cost + ' jetons'; $('#gPull').classList.toggle('dis', S.gacha.tokens < MACH[S.gacha.sel].cost); } },
  rate() { if (!L('gum')) return 0; const M = MACH[S.gacha.sel]; return Math.min(1 / (4 * Math.pow(0.8, L('gumsp'))), 1 / (2 * Math.pow(0.85, L('tok')) * M.cost)) * M.base * 1.6 * mult('stuffing'); },
};
G.rooms.push(GA);
