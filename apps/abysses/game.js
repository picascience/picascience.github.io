/* ABYSSES — quiz de rareté façon Abyssion, avec duel en ligne (PeerJS). MK Apps. */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const PFX = 'abysses:';
const store = {
  get(k, d) { try { const v = localStorage.getItem(PFX + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch (e) {} }
};
const fmt = m => Math.round(m).toLocaleString('fr-FR').replace(/ | /g, ' ') + ' m';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const QDUR = 20000, MAXQ = 1570;

/* ================= Questions & correspondance ================= */
function norm(s) {
  s = String(s).toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/²/g, '2').replace(/\+/g, 'plus').replace(/#/g, 'sharp')
    .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/’/g, "'").trim();
  s = s.replace(/^(le |la |les |l'|un |une |des |du |de la |de l'|d'|the )/, '');
  return s.replace(/[^a-z0-9]/g, '');
}
function metersFor(w, wmax) {
  const r = Math.max(0, 1 - (w - 1) / wmax);
  return Math.round((40 + (MAXQ - 40) * Math.pow(r, 1.35)) / 10) * 10;
}
const QS = (window.ABYSSES_Q || []).map((line, id) => {
  const [cat, q, raw] = line.split('§');
  const answers = [], keys = new Map();
  raw.split('|').forEach(tok => {
    const m = tok.match(/^(.*) (\d+)$/); if (!m) return;
    const names = m[1].split('/').map(s => s.trim()).filter(Boolean), w = +m[2];
    const k0 = norm(names[0]);
    let a = keys.get(k0);
    if (a) a.w = Math.max(a.w, w); else { a = { label: names[0], w }; answers.push(a); }
    names.forEach(n => { const k = norm(n); if (k && !keys.has(k)) keys.set(k, a); });
  });
  const wmax = Math.max(...answers.map(a => a.w)), sum = answers.reduce((s, a) => s + a.w, 0);
  answers.forEach(a => { a.m = metersFor(a.w, wmax); a.pct = a.w / sum; });
  answers.sort((x, y) => y.w - x.w);
  return { id, cat, q, answers, keys };
});
function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}
function match(Q, txt) {
  const k = norm(txt); if (!k) return null;
  for (const v of [k, k.replace(/(s|x)$/, ''), k + 's']) if (Q.keys.has(v)) return Q.keys.get(v);
  if (k.length < 4 || /^\d+$/.test(k)) return null;
  const tol = k.length <= 5 ? 1 : k.length <= 9 ? 2 : 3;
  let best = null, bd = 99, tie = false;
  for (const [kk, a] of Q.keys) {
    if (kk.length < 4) continue;
    const d = lev(k, kk, tol);
    if (d < bd) { bd = d; best = a; tie = false; } else if (d === bd && best !== a) tie = true;
  }
  return bd <= tol && !tie ? best : null;
}
const ZONES = [[0, 'Surface'], [200, 'Zone crépusculaire'], [1000, 'Zone de minuit'], [4000, 'Abysses'], [6000, 'Zone hadale'], [10000, 'Fosse des Mariannes']];
const zoneOf = d => ZONES.reduce((z, [m, n]) => d >= m ? n : z, 'Surface');
function rarity(m, st) {
  if (st === 'empty') return ['Rien du tout', '#64748b'];
  if (st === 'unknown' || st === 'refused') return ['Pas dans la liste', '#94a3b8'];
  if (st === 'collision') return ['Collision', '#fb7185'];
  if (st === 'voted') return ['Validée par l’équipage', '#a78bfa'];
  if (st === 'joker') return ['Joker validé', '#a78bfa'];
  if (m >= 1350) return ['Abyssale', '#f0abfc'];
  if (m >= 1000) return ['Rare', '#a78bfa'];
  if (m >= 600) return ['Originale', '#5eead4'];
  if (m >= 250) return ['Courante', '#93c5fd'];
  return ['Banale', '#cbd5e1'];
}
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function shuffle(arr, r = Math.random) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
function pickQs(n, r = Math.random, avoid = []) {
  const ids = shuffle(QS.map(q => q.id), r);
  const fresh = ids.filter(i => !avoid.includes(i)), old = ids.filter(i => avoid.includes(i));
  const pool = fresh.concat(old), out = [], cats = {};
  for (const i of pool) { if (out.length >= n) break; const c = QS[i].cat; if ((cats[c] || 0) >= 2) continue; cats[c] = (cats[c] || 0) + 1; out.push(i); }
  for (const i of pool) { if (out.length >= n) break; if (!out.includes(i)) out.push(i); }
  return out;
}
function today() {
  const p = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const g = t => p.find(x => x.type === t).value; return `${g('year')}-${g('month')}-${g('day')}`;
}

/* ================= Sons (bruitages Kenney CC0) ================= */
let muted = store.get('muted', false);
const SND = {};
['click_002', 'confirmation_002', 'error_004', 'tick_002', 'glass_002', 'maximize_003', 'question_001', 'impactBell_heavy_000', 'lowDown', 'drop_002']
  .forEach(n => { const a = new Audio('sons/' + n + '.ogg'); a.preload = 'auto'; SND[n] = a; });
function sfx(n, vol = .6) { if (muted || !SND[n]) return; try { const a = SND[n].cloneNode(); a.volume = vol; a.play().catch(() => {}); } catch (e) {} }
function drawMute() { $('#mute').innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/>${muted ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>'}</svg>`; }
$('#mute').onclick = () => { muted = !muted; store.set('muted', muted); drawMute(); };
drawMute();

/* ================= Skins ================= */
const SKINS = [
  { id: 'soleil', name: 'Soleil', price: 0, body: '#fcd34d', dark: '#b45309', acc: '#f97316', glass: '#bae6fd' },
  { id: 'corail', name: 'Corail', price: 300, body: '#fb7185', dark: '#9f1239', acc: '#fde68a', glass: '#fecdd3' },
  { id: 'menthe', name: 'Menthe', price: 700, body: '#5eead4', dark: '#0f766e', acc: '#fef08a', glass: '#ccfbf1' },
  { id: 'nacre', name: 'Nacre', price: 1300, body: '#e2e8f0', dark: '#64748b', acc: '#a78bfa', glass: '#ddd6fe' },
  { id: 'neon', name: 'Néon', price: 2200, body: '#0f172a', dark: '#22d3ee', acc: '#22d3ee', glass: '#67e8f9', glow: true },
  { id: 'or', name: 'Or massif', price: 3500, body: '#fbbf24', dark: '#78350f', acc: '#fff7d6', glass: '#fef3c7', shine: true },
  { id: 'obsidienne', name: 'Obsidienne', price: 5000, body: '#111827', dark: '#f43f5e', acc: '#f43f5e', glass: '#fda4af', glow: true },
  { id: 'abysse', name: 'Abyssal', price: 8000, body: '#1e1b4b', dark: '#a78bfa', acc: '#f0abfc', glass: '#f0abfc', glow: true, shine: true },
];
const skinOf = id => SKINS.find(s => s.id === id) || SKINS[0];
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function drawSub(c, x, y, sk, t, light, scale = 1) {
  c.save(); c.translate(x, y); c.scale(scale, scale); c.rotate(Math.sin(t * 1.1 + x * .01) * .04);
  if (light > 0) {
    const g = c.createLinearGradient(36, 0, 300, 0);
    g.addColorStop(0, `rgba(255,244,200,${.32 * light})`); g.addColorStop(1, 'rgba(255,244,200,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(36, -5); c.lineTo(300, -90); c.lineTo(300, 90); c.lineTo(36, 7); c.fill();
  }
  if (sk.glow) { c.shadowColor = sk.acc; c.shadowBlur = 18; }
  // aileron arrière
  c.fillStyle = sk.dark; c.beginPath(); c.moveTo(-34, -6); c.lineTo(-48, -17); c.lineTo(-48, 17); c.lineTo(-34, 6); c.fill();
  // coque
  const bg = c.createLinearGradient(0, -16, 0, 16); bg.addColorStop(0, sk.body); bg.addColorStop(1, sk.shine ? sk.dark : shade(sk.body, -.25));
  c.fillStyle = bg; rr(c, -38, -16, 76, 32, 16); c.fill();
  c.shadowBlur = 0; c.lineWidth = 2.5; c.strokeStyle = sk.dark; c.stroke();
  // tourelle + périscope
  c.fillStyle = sk.body; rr(c, -12, -29, 26, 15, 6); c.fill(); c.stroke();
  c.strokeStyle = sk.dark; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(6, -29); c.lineTo(6, -38); c.lineTo(13, -38); c.stroke();
  // bande
  c.fillStyle = sk.acc; c.fillRect(-30, 6, 60, 4);
  // hublots
  for (const hx of [-16, 0, 16]) {
    c.beginPath(); c.arc(hx, -3, 5.5, 0, 7); c.fillStyle = sk.dark; c.fill();
    c.beginPath(); c.arc(hx, -3, 3.8, 0, 7); c.fillStyle = sk.glass; c.fill();
    c.beginPath(); c.arc(hx - 1.3, -4.3, 1.2, 0, 7); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill();
  }
  // phare
  c.beginPath(); c.arc(37, 1, 3.5, 0, 7); c.fillStyle = '#fff7d6'; c.fill();
  // hélice
  const s = Math.sin(t * 22);
  c.fillStyle = sk.acc; c.beginPath(); c.ellipse(-52, 0, 3, 13 * Math.abs(s) + 2, 0, 0, 7); c.fill();
  if (sk.shine) { c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, -28, -13, 40, 4, 2); c.fill(); }
  c.restore();
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  const k = f < 0 ? 0 : 255, p = Math.abs(f);
  r = Math.round((k - r) * p + r); g = Math.round((k - g) * p + g); b = Math.round((k - b) * p + b);
  return `rgb(${r},${g},${b})`;
}

/* ================= Océan (canvas) ================= */
const cv = $('#sea'), cx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); }
addEventListener('resize', resize); resize();
const PXM = .55; // pixels par mètre
const STOPS = [[0, [30, 136, 199]], [60, [14, 95, 150]], [200, [8, 58, 102]], [1000, [5, 30, 60]], [4000, [3, 15, 34]], [6000, [2, 9, 22]], [11000, [1, 4, 11]]];
function seaColor(d) {
  for (let i = 1; i < STOPS.length; i++) if (d <= STOPS[i][0]) {
    const [d0, c0] = STOPS[i - 1], [d1, c1] = STOPS[i], k = (d - d0) / (d1 - d0);
    return c0.map((v, j) => Math.round(v + (c1[j] - v) * k));
  }
  return STOPS[STOPS.length - 1][1];
}
const MARKERS = [[200, 'Fin de la lumière du jour'], [332, 'Record de plongée en scaphandre'], [1000, 'Zone de minuit'], [2000, ''], [3000, ''], [3800, 'Épave du Titanic'], [4000, 'Plaine abyssale'], [5000, ''], [6000, 'Fosses océaniques'], [7000, ''], [8000, ''], [9000, ''], [10000, ''], [10935, 'Challenger Deep']];
const snow = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + .4, s: Math.random() * .6 + .4 }));
const glow = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), h: [180, 190, 280, 300, 160][Math.floor(Math.random() * 5)], p: Math.random() * 6, s: Math.random() * .5 + .5 }));
let bubbles = [];
const view = { cam: 0, camT: 0, subs: [], mode: 'home', sy: .42 }; // subs: {id,name,skin,d,dt,me}
let lastT = performance.now(), lastCam = 0;
function frame(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; const t = now / 1000;
  view.cam += (view.camT - view.cam) * Math.min(1, dt * 1.6);
  view.subs.forEach(s => { const prev = s.d; s.d += (s.dt - s.d) * Math.min(1, dt * 1.6); if (s.dt - prev > 2 && Math.random() < .6) bubbles.push({ id: s.id, x: 0, y: 0, d: s.d, vx: -30 - Math.random() * 40, vy: -20 - Math.random() * 30, life: 1.4, r: Math.random() * 3 + 1.5 }); });
  const cam = view.cam, dCam = (cam - lastCam) * PXM; lastCam = cam;
  const col = seaColor(cam);
  const g = cx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `rgb(${seaColor(cam - H * .4 / PXM).join(',')})`); g.addColorStop(1, `rgb(${seaColor(cam + H * .6 / PXM).join(',')})`);
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  view.sy += ((view.mode === 'home' ? .44 : .62) - view.sy) * Math.min(1, dt * 3);
  const subY = H * view.sy;
  const yOf = d => subY + (d - cam) * PXM;
  // surface et rayons
  const sy = yOf(0);
  if (sy > -40) {
    const sk = cx.createLinearGradient(0, 0, 0, Math.max(1, sy)); sk.addColorStop(0, '#071a33'); sk.addColorStop(.6, '#1d4f80'); sk.addColorStop(1, '#5fb3e0');
    cx.fillStyle = sk; cx.fillRect(0, 0, W, Math.max(0, sy));
    cx.fillStyle = 'rgba(253,230,138,.9)'; cx.beginPath(); cx.arc(W * .8, Math.max(0, sy) - 70, 26, 0, 7); cx.fill();
    cx.fillStyle = '#e0f4ff'; cx.beginPath(); cx.moveTo(0, sy);
    for (let x = 0; x <= W; x += 12) cx.lineTo(x, sy + Math.sin(x * .03 + t * 2) * 4);
    cx.lineTo(W, sy + 8); cx.lineTo(0, sy + 8); cx.fill();
  }
  const ray = Math.max(0, 1 - cam / 260);
  if (ray > 0) {
    cx.save(); cx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const x = W * (.1 + i * .22) + Math.sin(t * .4 + i) * 30;
      const rg = cx.createLinearGradient(0, Math.max(0, sy), 0, Math.max(0, sy) + H);
      rg.addColorStop(0, `rgba(200,240,255,${.13 * ray})`); rg.addColorStop(1, 'rgba(200,240,255,0)');
      cx.fillStyle = rg; cx.beginPath(); cx.moveTo(x, Math.max(0, sy)); cx.lineTo(x + 40, Math.max(0, sy)); cx.lineTo(x + 160, H); cx.lineTo(x + 60, H); cx.fill();
    }
    cx.restore();
  }
  // falaises (dès 3000 m)
  const wallK = Math.min(1, Math.max(0, (cam - 2500) / 2500));
  if (wallK > 0) {
    cx.fillStyle = `rgba(${col.map(v => Math.max(0, v - 6)).join(',')},1)`;
    for (const side of [0, 1]) {
      cx.beginPath(); cx.moveTo(side ? W : 0, 0);
      for (let y = 0; y <= H + 20; y += 20) {
        const wd = cam + (y - subY) / PXM;
        const n = Math.sin(wd * .011 + side * 5) * 14 + Math.sin(wd * .037 + side) * 8 + 26 * wallK + Math.max(0, (wd - 4000) / 400);
        cx.lineTo(side ? W - n : n, y);
      }
      cx.lineTo(side ? W : 0, H + 20); cx.fill();
    }
  }
  // repères
  cx.font = '700 11px ' + getComputedStyle(document.body).fontFamily; cx.textAlign = 'right';
  if (view.mode === 'game') for (const [d, label] of MARKERS) {
    const y = yOf(d); if (y < -20 || y > H + 20) continue;
    cx.strokeStyle = 'rgba(180,230,255,.18)'; cx.setLineDash([4, 6]); cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); cx.setLineDash([]);
    cx.fillStyle = 'rgba(200,235,255,.55)'; if (y > 120) cx.fillText(fmt(d) + (label ? ' · ' + label : ''), W - 10, y - 5);
  }
  // fond de la fosse
  const fy = yOf(11000);
  if (fy < H + 40) {
    cx.fillStyle = '#05080f'; cx.beginPath(); cx.moveTo(0, fy);
    for (let x = 0; x <= W; x += 16) cx.lineTo(x, fy + Math.sin(x * .05) * 6 + Math.sin(x * .13) * 4);
    cx.lineTo(W, H); cx.lineTo(0, H); cx.fill();
  }
  // neige marine
  cx.fillStyle = 'rgba(220,240,255,.45)';
  for (const p of snow) {
    p.y -= (dCam / H) * p.s * .9; p.y += dt * .01 * p.s; p.y = (p.y % 1 + 1) % 1;
    cx.beginPath(); cx.arc(p.x * W, p.y * H, p.r, 0, 7); cx.fill();
  }
  // lueurs bioluminescentes (particules, en profondeur)
  const bio = Math.min(1, Math.max(0, (cam - 700) / 2000));
  if (bio > 0) {
    cx.save(); cx.globalCompositeOperation = 'lighter';
    for (const p of glow) {
      p.y -= (dCam / H) * p.s * .6; p.y = (p.y % 1 + 1) % 1;
      const a = bio * (.35 + .35 * Math.sin(t * 1.5 * p.s + p.p));
      const x = p.x * W + Math.sin(t * .5 + p.p) * 10, y = p.y * H;
      const rg = cx.createRadialGradient(x, y, 0, x, y, 10);
      rg.addColorStop(0, `hsla(${p.h},95%,70%,${a})`); rg.addColorStop(1, `hsla(${p.h},95%,60%,0)`);
      cx.fillStyle = rg; cx.beginPath(); cx.arc(x, y, 10, 0, 7); cx.fill();
    }
    cx.restore();
  }
  // sous-marins
  const n = view.subs.length, light = Math.min(1, Math.max(0, (cam - 150) / 500));
  if (view.mode !== 'menu') view.subs.forEach((s, i) => {
    const x = n === 1 ? W * .5 : W * (.22 + .56 * (i / Math.max(1, n - 1)));
    s.x = x; s.y = yOf(s.d);
    if (s.y < -80 || s.y > H + 80) {
      // flèche hors écran
      cx.fillStyle = 'rgba(255,255,255,.7)'; cx.font = '800 11px sans-serif'; cx.textAlign = 'center';
      const up = s.y < 0; cx.fillText((up ? '▲ ' : '▼ ') + s.name + ' · ' + fmt(s.d), x, up ? 18 + 120 : H - 60);
      return;
    }
    drawSub(cx, x, s.y + Math.sin(t * 1.6 + i) * 3, skinOf(s.skin), t + i, light, n > 2 ? .8 : 1);
    if (n > 1) { cx.font = '800 12px sans-serif'; cx.textAlign = 'center'; cx.fillStyle = s.me ? '#fde68a' : '#e8f6ff'; cx.fillText(s.name, x, s.y - 44); }
  });
  // bulles
  cx.fillStyle = 'rgba(220,245,255,.5)'; cx.strokeStyle = 'rgba(255,255,255,.6)';
  bubbles = bubbles.filter(b => (b.life -= dt) > 0);
  if (view.mode !== 'menu') for (const b of bubbles) {
    const s = view.subs.find(v => v.id === b.id); if (!s) continue;
    b.x += b.vx * dt; b.y += b.vy * dt;
    cx.beginPath(); cx.arc(s.x - 50 + b.x, yOf(b.d) + b.y, b.r, 0, 7); cx.stroke();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
function setSubs(list, myId) {
  view.subs = list.map(p => { const old = view.subs.find(s => s.id === p.id); return { id: p.id, name: p.name, skin: p.skin, d: old ? old.d : 0, dt: p.depth || 0, me: p.id === myId }; });
}
function setDepth(id, d) { const s = view.subs.find(v => v.id === id); if (s) s.dt = d; if (s && s.me) view.camT = d; }

/* ================= Interface générale ================= */
function show(id) { $$('.screen').forEach(s => s.classList.toggle('on', s.id === id)); $('#sheet').classList.remove('on'); view.mode = id === 'home' ? 'home' : id === 'game' ? 'game' : 'menu'; $('#mute').style.display = id === 'home' ? '' : 'none'; }
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
$$('[data-go]').forEach(b => b.addEventListener('click', () => { sfx('click_002', .4); leaveNet(); goHome(); }));
const pseudoIn = $('#pseudo');
pseudoIn.value = store.get('name', '');
pseudoIn.addEventListener('input', () => store.set('name', pseudoIn.value.trim()));
const myName = () => (pseudoIn.value.trim() || 'Capitaine').slice(0, 14);
const mySkin = () => store.get('skin', 'soleil');

function goHome() {
  show('home');
  $('#stBest').textContent = fmt(store.get('best', 0));
  $('#stEndless').textContent = fmt(store.get('bestEndless', 0));
  $('#stCred').textContent = store.get('cred', 0).toLocaleString('fr-FR');
  const d = store.get('daily', null);
  $('#dailySub').textContent = d && d.date === today() ? `Faite aujourd'hui : ${fmt(d.depth)} · reviens demain` : '7 questions · les mêmes pour ton pote';
  setSubs([{ id: 'me', name: myName(), skin: mySkin(), depth: 0 }], 'me'); view.camT = 0;
}

/* ================= Salle de jeu (logique hôte) ================= */
class Room {
  constructor(out, opt = {}) { this.out = out; this.solo = !!opt.solo; this.endless = !!opt.endless; this.players = new Map(); this.phase = 'lobby'; this.order = []; }
  add(pid, name, skin) { if (this.phase !== 'lobby' && !this.players.has(pid)) return false; this.players.set(pid, { pid, name, skin, depth: 0, hist: [], lives: 3 }); this.lobby(); return true; }
  remove(pid) { this.players.delete(pid); if (this.phase === 'lobby') this.lobby(); else { this.bcast({ t: 'left', pid }); this.check(); } }
  list() { return [...this.players.values()].map(p => ({ id: p.pid, name: p.name, skin: p.skin, depth: p.depth })); }
  lobby() { this.bcast({ t: 'lobby', players: this.list() }); }
  bcast(m) { for (const pid of this.players.keys()) this.out(pid, m); }
  start(qids, kind) {
    this.qids = qids; this.kind = kind; this.i = -1;
    this.players.forEach(p => { p.depth = 0; p.hist = []; p.lives = 3; });
    this.bcast({ t: 'start', kind, n: this.endless ? 0 : qids.length, players: this.list() });
    setTimeout(() => this.next(), 600);
  }
  next() {
    clearTimeout(this.tm); this.i++;
    if (this.i >= this.qids.length) { if (this.endless) { this.qids = this.qids.concat(pickQs(QS.length, Math.random, this.qids.slice(-40))); } else return this.end(); }
    this.phase = 'q'; this.ans = {}; this.readyS = new Set();
    this.bcast({ t: 'q', i: this.i, qid: this.qids[this.i], dur: QDUR });
    this.tm = setTimeout(() => this.resolve(), QDUR + 2500);
  }
  msg(pid, m) {
    const p = this.players.get(pid); if (!p) return;
    if (m.t === 'ans' && this.phase === 'q' && m.i === this.i && !(pid in this.ans)) {
      this.ans[pid] = String(m.text || '').slice(0, 50);
      this.bcast({ t: 'got', pid });
      this.check();
    } else if (m.t === 'vote' && this.phase === 'vote' && this.votes[m.target] && m.target !== pid) {
      const v = this.votes[m.target]; if (v.who.has(pid)) return; v.who.add(pid); m.ok ? v.yes++ : v.no++;
      const need = this.players.size - 1;
      if (Object.values(this.votes).every(v => v.who.size >= need)) this.closeVote();
    } else if (m.t === 'ready' && this.phase === 'res' && m.i === this.i) {
      this.readyS.add(pid); this.bcast({ t: 'rdy', pid });
      if (this.readyS.size >= this.players.size) this.afterRes();
    } else if (m.t === 'joker' && this.solo && this.phase === 'res' && !this.jokerUsed) {
      const r = this.res[pid]; if (!r || r.st !== 'unknown') return;
      this.jokerUsed = true; r.st = 'joker'; r.m = 700; p.depth += 700; if (this.endless) p.lives = Math.min(3, p.lives + 1);
      this.publish(true);
    }
  }
  check() { if (this.phase === 'q' && [...this.players.keys()].every(id => id in this.ans)) this.resolve(); }
  resolve() {
    if (this.phase !== 'q') return; clearTimeout(this.tm);
    const Q = QS[this.qids[this.i]], res = {};
    for (const [pid, p] of this.players) {
      const txt = (this.ans[pid] || '').trim(), a = txt ? match(Q, txt) : null;
      res[pid] = { pid, name: p.name, text: txt, label: a ? a.label : null, m: a ? a.m : 0, st: a ? 'ok' : (txt ? 'unknown' : 'empty') };
    }
    const by = {};
    Object.values(res).forEach(r => { if (r.label) (by[r.label] = by[r.label] || []).push(r); });
    Object.values(by).forEach(gr => { if (gr.length > 1) gr.forEach(r => { r.m = Math.round(r.m / 20) * 10; r.st = 'collision'; }); });
    this.res = res;
    const unk = Object.values(res).filter(r => r.st === 'unknown');
    if (!this.solo && unk.length && this.players.size > 1) {
      this.phase = 'vote'; this.votes = {};
      unk.forEach(r => this.votes[r.pid] = { yes: 0, no: 0, who: new Set() });
      this.bcast({ t: 'vote', i: this.i, items: unk.map(r => ({ pid: r.pid, name: r.name, text: r.text })) });
      this.tm = setTimeout(() => this.closeVote(), 10000);
    } else this.publish();
  }
  closeVote() {
    if (this.phase !== 'vote') return; clearTimeout(this.tm);
    for (const [pid, v] of Object.entries(this.votes)) { const r = this.res[pid]; if (v.yes > 0 && v.yes >= v.no) { r.st = 'voted'; r.m = 900; } else r.st = 'refused'; }
    this.publish();
  }
  publish(update) {
    if (!update) {
      for (const r of Object.values(this.res)) {
        const p = this.players.get(r.pid); if (!p) continue;
        p.depth += r.m; p.hist.push({ qid: this.qids[this.i], text: r.text, label: r.label, m: r.m, st: r.st });
        if (this.endless && r.m < 150) p.lives--;
      }
    } else {
      for (const r of Object.values(this.res)) { const p = this.players.get(r.pid); if (p && p.hist.length) Object.assign(p.hist[p.hist.length - 1], { m: r.m, st: r.st }); }
    }
    this.phase = 'res';
    this.bcast({ t: 'res', i: this.i, qid: this.qids[this.i], res: Object.values(this.res), players: this.list(), lives: this.endless ? [...this.players.values()][0].lives : null, joker: this.solo && !this.jokerUsed, update: !!update });
    if (!this.solo && !update) this.tm = setTimeout(() => this.afterRes(), 30000);
  }
  afterRes() {
    clearTimeout(this.tm);
    if (this.endless && [...this.players.values()].every(p => p.lives <= 0)) return this.end();
    this.next();
  }
  end() {
    this.phase = 'end'; clearTimeout(this.tm);
    const st = [...this.players.values()].sort((a, b) => b.depth - a.depth).map(p => ({ id: p.pid, name: p.name, skin: p.skin, depth: p.depth, hist: p.hist }));
    this.bcast({ t: 'end', kind: this.kind, standings: st, qids: this.qids.slice(0, this.i + 1) });
    this.phase = 'lobby';
  }
}

/* ================= Réseau (PeerJS, ou BroadcastChannel en test local) ================= */
const LOCAL = /[?&]local=1/.test(location.search);
class FakePeer {
  constructor(id) {
    this.id = id || 'p' + Math.random().toString(36).slice(2, 8); this.h = {}; this.conns = {};
    this.bc = new BroadcastChannel('abysses-net');
    this.bc.onmessage = e => {
      const m = e.data; if (m.to !== this.id) return;
      if (m.k === 'conn') { const c = new FakeConn(this, m.from); this.conns[m.from] = c; this.emit('connection', c); setTimeout(() => { c.emit('open'); this.bc.postMessage({ k: 'ack', to: m.from, from: this.id }); }, 20); }
      else if (m.k === 'ack') this.conns[m.from] && this.conns[m.from].emit('open');
      else if (m.k === 'data') this.conns[m.from] && this.conns[m.from].emit('data', m.d);
      else if (m.k === 'close') this.conns[m.from] && this.conns[m.from].emit('close');
    };
    setTimeout(() => this.emit('open', this.id), 20);
  }
  on(e, f) { (this.h[e] = this.h[e] || []).push(f); }
  emit(e, ...a) { (this.h[e] || []).forEach(f => f(...a)); }
  connect(id) { const c = new FakeConn(this, id); this.conns[id] = c; this.bc.postMessage({ k: 'conn', to: id, from: this.id }); return c; }
  destroy() { Object.keys(this.conns).forEach(id => this.bc.postMessage({ k: 'close', to: id, from: this.id })); this.bc.close(); }
}
class FakeConn {
  constructor(p, peer) { this.p = p; this.peer = peer; this.h = {}; this.open = false; }
  on(e, f) { (this.h[e] = this.h[e] || []).push(f); }
  emit(e, ...a) { if (e === 'open') this.open = true; (this.h[e] || []).forEach(f => f(...a)); }
  send(d) { this.p.bc.postMessage({ k: 'data', to: this.peer, from: this.p.id, d: JSON.parse(JSON.stringify(d)) }); }
  close() {}
}
let peerLib = null;
async function getPeer() {
  if (LOCAL) return FakePeer;
  if (window.Peer) return window.Peer;
  await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'; s.onload = ok; s.onerror = () => ko(new Error('net')); document.head.appendChild(s); });
  return window.Peer;
}
const CODECH = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const newCode = () => Array.from({ length: 4 }, () => CODECH[Math.floor(Math.random() * CODECH.length)]).join('');
const peerId = code => 'mkabysses-v1-' + code;

let net = null; // { peer, room?, conn?, conns?, code, host }
let me = { id: 'me' };
let send = m => {};
function leaveNet() {
  if (!net) return;
  try { net.peer && net.peer.destroy(); } catch (e) {}
  net = null; room = null;
}
let room = null;

function startSolo(kind) {
  leaveNet();
  me = { id: 'me' };
  room = new Room((pid, m) => setTimeout(() => onMsg(m), 0), { solo: true, endless: kind === 'endless' });
  send = m => room.msg('me', m);
  room.add('me', myName(), mySkin());
  let qids;
  if (kind === 'daily') qids = pickQs(7, rng(hash('abysses-' + today())));
  else if (kind === 'endless') qids = pickQs(QS.length);
  else qids = pickQs(7, Math.random, store.get('seen', []));
  room.start(qids, kind);
}

async function createDuel() {
  let Peer; try { Peer = await getPeer(); } catch (e) { toast('Pas de connexion internet pour le duel'); return; }
  leaveNet();
  const tryCode = (left) => {
    const code = newCode(), peer = new Peer(peerId(code));
    net = { peer, host: true, code, conns: new Map() };
    me = { id: 'host' };
    peer.on('open', () => {
      room = new Room((pid, m) => { if (pid === 'host') setTimeout(() => onMsg(m), 0); else { const c = net && net.conns.get(pid); c && c.open && c.send(m); } });
      send = m => room && room.msg('host', m);
      room.add('host', myName(), mySkin());
      $('#lobbyCode').textContent = code; show('lobby'); lobbyRole(true);
    });
    peer.on('connection', conn => {
      conn.on('data', m => {
        if (!room) return;
        if (m.t === 'hello') {
          if (room.players.size >= 8 || !room.add(conn.peer, String(m.name || 'Plongeur').slice(0, 14), m.skin)) { conn.send({ t: 'full' }); return; }
          net.conns.set(conn.peer, conn); sfx('drop_002', .5);
        } else room.msg(conn.peer, m);
      });
      conn.on('close', () => { net && net.conns.delete(conn.peer); room && room.remove(conn.peer); });
    });
    peer.on('error', e => {
      if (e.type === 'unavailable-id' && left > 0) { try { peer.destroy(); } catch (_) {} tryCode(left - 1); }
      else if (e.type !== 'peer-unavailable') toast('Réseau : ' + (e.type || 'erreur'));
    });
    peer.on('disconnected', () => { try { peer.reconnect(); } catch (_) {} });
  };
  tryCode(3);
}

async function joinDuel(code) {
  code = code.toUpperCase().replace(/[^A-Z]/g, '');
  if (code.length !== 4) { toast('Le code fait 4 lettres'); $('#codeIn').classList.add('shake'); setTimeout(() => $('#codeIn').classList.remove('shake'), 400); return; }
  let Peer; try { Peer = await getPeer(); } catch (e) { toast('Pas de connexion internet pour le duel'); return; }
  leaveNet();
  const peer = new Peer();
  net = { peer, host: false, code };
  toast('Connexion à ' + code + '…');
  const fail = setTimeout(() => { if (net && net.peer === peer && !net.ok) { toast('Partie introuvable. Vérifie le code.'); leaveNet(); } }, 9000);
  peer.on('open', id => {
    me = { id };
    const conn = peer.connect(peerId(code), { reliable: true });
    net.conn = conn;
    send = m => conn.open && conn.send(m);
    conn.on('open', () => { net.ok = true; clearTimeout(fail); conn.send({ t: 'hello', name: myName(), skin: mySkin() }); $('#lobbyCode').textContent = code; show('lobby'); lobbyRole(false); });
    conn.on('data', m => { if (m.t === 'full') { toast('Partie pleine ou déjà commencée'); leaveNet(); goHome(); return; } onMsg(m); });
    conn.on('close', () => { if (net && net.peer === peer) { toast('L’hôte a quitté la partie'); leaveNet(); goHome(); } });
  });
  peer.on('error', e => { if (e.type === 'peer-unavailable') { clearTimeout(fail); toast('Partie introuvable. Vérifie le code.'); leaveNet(); } else toast('Réseau : ' + (e.type || 'erreur')); });
}

function lobbyRole(host) {
  $('#bStart').style.display = host ? '' : 'none';
  $('#lobbyInfo').textContent = host ? 'Lance quand tout le monde est là (2 à 8 plongeurs).' : 'En attente que l’hôte lance la plongée…';
}
$('#lobbyBack').onclick = () => { leaveNet(); goHome(); };
$('#bShareCode').onclick = async () => {
  const code = net && net.code; if (!code) return;
  const txt = `Duel sur Abysses ! Code : ${code}\nhttps://picascience.github.io/apps/abysses/?code=${code}`;
  try { if (navigator.share) await navigator.share({ text: txt }); else { await navigator.clipboard.writeText(txt); toast('Code copié'); } } catch (e) {}
};
$('#bStart').onclick = () => { if (room && room.players.size >= 2) { sfx('maximize_003'); room.start(pickQs(7), 'duel'); } };

/* ================= Côté joueur : réception des messages ================= */
let cur = null; // état de la plongée vue par ce joueur
let tick = null;
function onMsg(m) {
  switch (m.t) {
    case 'lobby': {
      $('#lobbyList').innerHTML = m.players.map(p => `<div class="res"><canvas width="120" height="60" data-skin="${esc(p.skin)}" style="width:60px;height:30px"></canvas><div class="n">${esc(p.name)}${p.id === me.id ? ' <span class="tag ok">TOI</span>' : ''}${p.id === 'host' ? ' <span class="tag vote">HÔTE</span>' : ''}</div></div>`).join('');
      $$('#lobbyList canvas').forEach(c => { const k = c.getContext('2d'); k.scale(2, 2); drawSub(k, 32, 16, skinOf(c.dataset.skin), 0, 0, .42); });
      $('#bStart').disabled = m.players.length < 2;
      setSubs(m.players, me.id); view.camT = 0;
      break;
    }
    case 'start':
      sfx('maximize_003', .5);
      cur = { kind: m.kind, n: m.n, i: -1, depth: 0, players: m.players, multi: m.players.length > 1, lives: 3 };
      setSubs(m.players, me.id); view.camT = 0; view.cam = Math.min(view.cam, 0);
      $('#dVal').textContent = '0 m'; $('#dZone').textContent = 'Surface';
      show('game');
      break;
    case 'q': askQuestion(m); break;
    case 'got': { const c = $(`#gPlayers [data-p="${CSS.escape(m.pid)}"]`); c && c.classList.add('done'); break; }
    case 'vote': openVote(m); break;
    case 'res': reveal(m); break;
    case 'rdy': { const el = $('#readyN'); if (el && cur) { cur.ready = (cur.ready || 0) + 1; el.textContent = `${cur.ready}/${cur.players.length} prêts`; } break; }
    case 'left': if (cur) { cur.players = cur.players.filter(p => p.id !== m.pid); setSubs(cur.players.map(p => ({ ...p, depth: (view.subs.find(s => s.id === p.id) || {}).dt || 0 })), me.id); } toast('Un plongeur a quitté la partie'); break;
    case 'end': finish(m); break;
  }
}

function askQuestion(m) {
  if (!cur) return;
  const Q = QS[m.qid]; cur.i = m.i; cur.qid = m.qid; cur.sent = false; cur.ready = 0;
  $('#sheet').classList.remove('on'); $('#voteModal').classList.remove('on');
  $('#qNum').textContent = cur.kind === 'endless' ? `${m.i + 1} · ${'●'.repeat(Math.max(0, cur.lives))}${'○'.repeat(Math.max(0, 3 - cur.lives))}` : `${m.i + 1}/${cur.n}`;
  $('#qCat').textContent = Q.cat; $('#qText').textContent = Q.q;
  const card = $('#qCard'); card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
  const inp = $('#ans'); inp.value = ''; inp.disabled = false; $('#ansForm').style.display = ''; $('#waiting').style.display = 'none'; $('#qHint').style.display = '';
  $('#gPlayers').innerHTML = cur.multi ? cur.players.map(p => `<span class="pchip" data-p="${esc(p.id)}"><i style="background:${skinOf(p.skin).body}"></i>${esc(p.name)}</span>`).join('') : '';
  setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 350);
  sfx('question_001', .35);
  const end = performance.now() + m.dur; clearInterval(tick); let lastS = 99;
  const ring = $('#tRing'), tv = $('#tVal');
  const upd = () => {
    const left = Math.max(0, end - performance.now()), s = Math.ceil(left / 1000);
    ring.style.strokeDashoffset = 157.1 * (1 - left / m.dur); ring.style.stroke = s <= 5 ? '#fb7185' : '#fde68a'; tv.textContent = s;
    if (s !== lastS && s <= 5 && s > 0 && !cur.sent) sfx('tick_002', .4); lastS = s;
    if (left <= 0) { clearInterval(tick); submit(true); }
  };
  upd(); tick = setInterval(upd, 100);
}
function submit(auto) {
  if (!cur || cur.sent) return;
  const v = $('#ans').value.trim();
  if (!v && !auto) { $('#ans').classList.add('shake'); setTimeout(() => $('#ans').classList.remove('shake'), 400); return; }
  cur.sent = true; sfx('lowDown', .45);
  $('#ans').disabled = true; $('#ans').blur();
  if (cur.multi) { $('#ansForm').style.display = 'none'; $('#qHint').style.display = 'none'; $('#waiting').style.display = 'block'; $('#waiting').textContent = v ? `« ${v} » envoyée, on attend l’équipage…` : 'Temps écoulé…'; }
  send({ t: 'ans', i: cur.i, text: v });
}
$('#ansForm').addEventListener('submit', e => { e.preventDefault(); submit(false); });

function openVote(m) {
  const mine = m.items.filter(it => it.pid !== me.id);
  if (!mine.length) { $('#waiting').textContent = 'Ta réponse n’est pas dans la liste : l’équipage vote…'; return; }
  sfx('question_001', .5);
  const box = $('#voteList');
  box.innerHTML = mine.map(it => `<div class="vitem" data-t="${esc(it.pid)}"><div class="sub">${esc(it.name)} a répondu</div><p>« ${esc(it.text)} »</p><div class="row"><button class="btn sec" data-ok="1">Juste</button><button class="btn ghost" data-ok="0">Faux</button></div></div>`).join('');
  box.querySelectorAll('button').forEach(b => b.onclick = () => {
    const it = b.closest('.vitem'); send({ t: 'vote', target: it.dataset.t, ok: b.dataset.ok === '1' }); sfx('click_002', .4);
    it.innerHTML = `<div class="sub">Vote envoyé</div>`; if (!box.querySelector('button')) setTimeout(() => $('#voteModal').classList.remove('on'), 300);
  });
  $('#voteModal').classList.add('on');
  let s = 10; $('#voteT').textContent = s + ' s';
  const iv = setInterval(() => { s--; $('#voteT').textContent = s + ' s'; if (s <= 0 || !$('#voteModal').classList.contains('on')) { clearInterval(iv); $('#voteModal').classList.remove('on'); } }, 1000);
}

function reveal(m) {
  if (!cur) return;
  clearInterval(tick); $('#voteModal').classList.remove('on');
  const Q = QS[m.qid], mine = m.res.find(r => r.pid === me.id) || { m: 0, st: 'empty', text: '' };
  cur.players = m.players; if (m.lives != null) cur.lives = m.lives;
  const meP = m.players.find(p => p.id === me.id); cur.depth = meP ? meP.depth : cur.depth;
  m.players.forEach(p => setDepth(p.id, p.depth));
  if (!view.subs.find(s => s.id === me.id)) view.camT = cur.depth;
  if (!m.update) {
    if (mine.m >= 1350) sfx('impactBell_heavy_000', .55); else if (mine.m > 0) sfx('confirmation_002', .5); else sfx('error_004', .45);
  } else sfx('confirmation_002', .5);
  // compteur animé
  const from = parseInt(($('#dVal').textContent || '0').replace(/\D/g, '')) || 0, to = cur.depth, t0 = performance.now();
  const anim = now => { const k = Math.min(1, (now - t0) / 1400), e = 1 - Math.pow(1 - k, 3); $('#dVal').textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(anim); };
  requestAnimationFrame(anim);
  $('#dZone').textContent = zoneOf(to);
  if (cur.kind === 'endless') $('#qNum').textContent = `${cur.i + 1} · ${'●'.repeat(Math.max(0, cur.lives))}${'○'.repeat(Math.max(0, 3 - cur.lives))}`;

  const [lab, col] = rarity(mine.m, mine.st);
  const known = mine.label ? `<b>${esc(mine.label)}</b>` : (mine.text ? `<b>« ${esc(mine.text)} »</b>` : '<b>aucune réponse</b>');
  let h = `<div class="gain"><div class="lab" style="color:${col}">${lab}</div><div class="m" style="color:${col}">+${fmt(mine.m)}</div><div class="you">Ta réponse : ${known}</div></div>`;
  if (mine.st === 'unknown' && m.joker) h += `<button class="btn sec mt" id="bJoker">Elle est juste ! Utiliser mon joker (+700 m)</button>`;
  if (mine.st === 'unknown' && !m.joker && !cur.multi) h += `<p class="sub mt" style="text-align:center">Pas reconnue. Joker déjà utilisé pour cette plongée.</p>`;
  if (cur.multi) {
    h += `<h3>L'équipage</h3>` + m.res.slice().sort((a, b) => b.m - a.m).map(r => {
      const tg = r.st === 'collision' ? '<span class="tag col">COLLISION</span>' : r.st === 'voted' ? '<span class="tag vote">VALIDÉE</span>' : r.st === 'refused' ? '<span class="tag no">REFUSÉE</span>' : r.st === 'unknown' ? '<span class="tag no">?</span>' : '';
      return `<div class="res"><div class="n">${esc(r.name)}${tg}<small>${r.label ? esc(r.label) : r.text ? '« ' + esc(r.text) + ' »' : '—'}</small></div><div class="v" style="color:${rarity(r.m, r.st)[1]}">+${fmt(r.m)}</div></div>`;
    }).join('');
  }
  const top = Q.answers.slice(0, 5), maxp = top[0].pct;
  h += `<h3>Les plus données</h3><div class="bars">` + top.map(a => `<div class="b${mine.label === a.label ? ' mine' : ''}"><em style="width:${Math.round(a.pct / maxp * 100)}%"></em><span>${esc(a.label)}</span><span>${Math.max(1, Math.round(a.pct * 100))} %</span></div>`).join('') + `</div>`;
  const rares = shuffle(Q.answers.filter(a => a.m >= 1350 && a.label !== mine.label).slice()).slice(0, 6);
  if (rares.length) h += `<h3>Ce que presque personne ne dit</h3><div class="rare">${rares.map(a => `<span>${esc(a.label)}</span>`).join('')}</div>`;
  h += `<p class="sub mt" style="text-align:center">${Q.answers.length} réponses connues pour cette question</p>`;
  const last = cur.kind !== 'endless' && cur.i + 1 >= cur.n;
  h += `<button class="btn main mt" id="bNext">${last ? 'Remonter à la surface' : cur.multi ? 'Prêt' : 'Question suivante'}</button>`;
  if (cur.multi) h += `<p class="sub mt" style="text-align:center" id="readyN">0/${cur.players.length} prêts</p>`;
  const sh = $('#sheet'); sh.innerHTML = h; sh.scrollTop = 0;
  setTimeout(() => sh.classList.add('on'), m.update ? 0 : 1700);
  $('#bNext').onclick = () => {
    sfx('click_002', .4);
    if (cur.multi) { send({ t: 'ready', i: cur.i }); $('#bNext').disabled = true; $('#bNext').textContent = 'En attente des autres…'; }
    else send({ t: 'ready', i: cur.i });
  };
  const bj = $('#bJoker'); if (bj) bj.onclick = () => { bj.disabled = true; send({ t: 'joker' }); };
}

function finish(m) {
  clearInterval(tick); $('#sheet').classList.remove('on'); $('#voteModal').classList.remove('on');
  const kind = m.kind, myRow = m.standings.find(s => s.id === me.id) || m.standings[0];
  const depth = myRow ? myRow.depth : 0;
  // récompenses
  const gain = Math.round(depth / 10);
  store.set('cred', store.get('cred', 0) + gain);
  let msg = `+${gain.toLocaleString('fr-FR')} crédits`;
  if (kind === 'endless') { if (depth > store.get('bestEndless', 0)) { store.set('bestEndless', depth); msg += ' · nouveau record sans fond !'; } }
  else if (depth > store.get('best', 0)) { store.set('best', depth); msg += ' · nouveau record !'; }
  if (kind === 'daily') store.set('daily', { date: today(), depth, hist: myRow.hist });
  if (kind === 'free' || kind === 'duel') store.set('seen', store.get('seen', []).concat(m.qids).slice(-40));
  $('#endTitle').textContent = kind === 'daily' ? 'Plongée du ' + today().split('-').reverse().slice(0, 2).join('/') : kind === 'duel' ? 'Duel terminé' : kind === 'endless' ? 'La coque a cédé' : 'Plongée terminée';
  $('#endDepth').textContent = fmt(depth);
  $('#endZone').textContent = zoneOf(depth);
  $('#endMsg').textContent = (depth >= 10935 ? 'Tu as touché le fond du Challenger Deep. Légendaire. ' : '') + msg;
  if (depth >= 8000) sfx('impactBell_heavy_000', .6); else sfx('glass_002', .5);
  $('#endPodium').innerHTML = m.standings.length > 1 ? `<h3>Classement</h3>` + m.standings.map((s, i) => `<div class="res"><div class="v" style="width:26px;color:${['#fde68a', '#e2e8f0', '#fdba74'][i] || '#8fb3cc'}">${i + 1}</div><div class="n">${esc(s.name)}${s.id === me.id ? ' <span class="tag ok">TOI</span>' : ''}</div><div class="v">${fmt(s.depth)}</div></div>`).join('') : '';
  const hist = myRow ? myRow.hist : [];
  $('#endRecap').innerHTML = hist.map(h => `<div class="res"><div class="n">${esc(QS[h.qid].q.replace(/^Cite /, ''))}<small>${h.label ? esc(h.label) : h.text ? '« ' + esc(h.text) + ' »' : '—'}</small></div><div class="v" style="color:${rarity(h.m, h.st)[1]}">+${fmt(h.m)}</div></div>`).join('');
  cur = Object.assign(cur || {}, { lastEnd: m, lastKind: kind });
  $('#bAgain').textContent = kind === 'duel' ? (net && net.host ? 'Revanche' : 'Attendre la revanche') : kind === 'daily' ? 'Plongée libre' : 'Rejouer';
  $('#bAgain').disabled = kind === 'duel' && !(net && net.host);
  show('end');
  if (cur.multi) setSubs(m.standings.map(s => ({ id: s.id, name: s.name, skin: s.skin, depth: s.depth })), me.id);
}
const BARS = '▁▂▃▄▅▆▇█';
$('#bShare').onclick = async () => {
  if (!cur || !cur.lastEnd) return;
  const m = cur.lastEnd, row = m.standings.find(s => s.id === me.id) || m.standings[0];
  const line = row.hist.map(h => h.m <= 0 ? '·' : BARS[Math.min(7, Math.floor(h.m / MAXQ * 8))]).join('');
  const what = m.kind === 'daily' ? 'Plongée du ' + today().split('-').reverse().slice(0, 2).join('/') : m.kind === 'duel' ? 'Duel' : m.kind === 'endless' ? 'Sans fond' : 'Plongée libre';
  const txt = `ABYSSES · ${what}\n${fmt(row.depth)} · ${zoneOf(row.depth)}\n${line}\nhttps://picascience.github.io/apps/abysses/`;
  try { if (navigator.share) await navigator.share({ text: txt }); else { await navigator.clipboard.writeText(txt); toast('Score copié'); } } catch (e) {}
};
$('#bAgain').onclick = () => {
  sfx('click_002', .4);
  const k = cur && cur.lastKind;
  if (k === 'duel') { if (net && net.host && room && room.players.size >= 2) room.start(pickQs(7, Math.random, store.get('seen', [])), 'duel'); else if (net && net.host) { show('lobby'); room && room.lobby(); } }
  else if (k === 'endless') startSolo('endless');
  else startSolo('free');
};

/* ================= Boutons d'accueil ================= */
$('#bDaily').onclick = () => {
  sfx('click_002', .4);
  const d = store.get('daily', null);
  if (d && d.date === today()) {
    finish({ kind: 'daily-view', standings: [{ id: me.id = 'me', name: myName(), skin: mySkin(), depth: d.depth, hist: d.hist }], qids: [] });
    store.set('cred', store.get('cred', 0) - Math.round(d.depth / 10)); // pas de double récompense
    $('#endTitle').textContent = 'Ta plongée du jour'; $('#endMsg').textContent = 'Nouvelle plongée demain à minuit.';
    cur.lastEnd.kind = 'daily'; $('#bAgain').textContent = 'Plongée libre';
    return;
  }
  startSolo('daily');
};
$('#bFree').onclick = () => { sfx('click_002', .4); startSolo('free'); };
$('#bEndless').onclick = () => { sfx('click_002', .4); startSolo('endless'); };
$('#bDuel').onclick = () => { sfx('click_002', .4); show('duel'); };
$('#bCreate').onclick = () => { sfx('click_002', .4); createDuel(); };
$('#bJoin').onclick = () => { sfx('click_002', .4); joinDuel($('#codeIn').value); };
$('#codeIn').addEventListener('keydown', e => { if (e.key === 'Enter') joinDuel($('#codeIn').value); });
$('#bRules').onclick = () => { sfx('click_002', .4); show('rules'); };
$('#bHangar').onclick = () => { sfx('click_002', .4); renderHangar(); show('hangar'); };
function renderHangar() {
  const cred = store.get('cred', 0), owned = store.get('owned', ['soleil']), sel = mySkin();
  $('#hCred').textContent = cred.toLocaleString('fr-FR');
  $('#skins').innerHTML = SKINS.map(s => `<button class="skin${s.id === sel ? ' sel' : ''}" data-id="${s.id}"><canvas width="300" height="140"></canvas><b>${s.name}</b><small>${owned.includes(s.id) ? (s.id === sel ? 'Équipé' : 'Équiper') : s.price.toLocaleString('fr-FR') + ' crédits'}</small></button>`).join('');
  $$('#skins .skin').forEach(b => {
    const s = skinOf(b.dataset.id), c = b.querySelector('canvas').getContext('2d');
    c.fillStyle = 'rgba(0,0,0,0)'; drawSub(c, 160, 78, s, 1, 0, 1.6);
    b.onclick = () => {
      const own = store.get('owned', ['soleil']);
      if (own.includes(s.id)) { store.set('skin', s.id); sfx('click_002', .4); }
      else if (store.get('cred', 0) >= s.price) { store.set('cred', store.get('cred', 0) - s.price); own.push(s.id); store.set('owned', own); store.set('skin', s.id); sfx('confirmation_002', .5); toast(s.name + ' débloqué !'); }
      else { sfx('error_004', .4); toast(`Il te manque ${(s.price - store.get('cred', 0)).toLocaleString('fr-FR')} crédits`); return; }
      renderHangar(); setSubs([{ id: 'me', name: myName(), skin: mySkin(), depth: 0 }], 'me');
    };
  });
}
// rejoindre directement via lien ?code=ABCD
const qc = new URLSearchParams(location.search).get('code');
goHome();
if (qc) { show('duel'); $('#codeIn').value = qc.toUpperCase(); }
window.__abysses = { QS, match, norm };
})();
