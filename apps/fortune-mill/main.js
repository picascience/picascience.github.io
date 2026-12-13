'use strict';
/* ===== Boucle principale, HUD, panneaux ===== */
function resize() {
  const st = $('#stage'), w = st.clientWidth, h = st.clientHeight;
  G.SC = Math.max(2, Math.round(w / 210)); G.W = Math.ceil(w / G.SC); G.H = Math.ceil(h / G.SC);
  G.cv.width = G.W; G.cv.height = G.H; G.ctx.imageSmoothingEnabled = false;
  G.rooms.forEach(r => r.resize && r.resize());
}
function room() { return G.rooms[S.cur]; }
function setRoom(i) {
  if (i > S.unlocked) return; const old = room(); if (old.leave) old.leave();
  if (old.mode && old.mode !== 'play' && old.exitMode) old.exitMode();
  S.cur = i; G.fx = []; G.txt = []; $('#roomUI').innerHTML = ''; room().enter(); updHud(true); closePanel(); save();
}

/* ---------- HUD ---------- */
let lastC = null, rateEMA = 0, rateT = 0;
function updHud(force) {
  const r = room(), k = CUR[r.ci], v = S.c[k.id];
  $('#curVal').textContent = fmt(v);
  if (force) { drawCurIcon($('#curIco'), r.ci); const gc = $('#guardCv').getContext('2d'); gc.imageSmoothingEnabled = false; }
  const gi = S.cur, gd = GUARD[gi], need = bribeCost();
  const gc = $('#guardCv').getContext('2d'); gc.clearRect(0, 0, 40, 40); drawGuard(gc, gd.type, 1, G.t);
  if (S.cur < S.unlocked || S.done) {
    $('#gName').textContent = gd.name + ' — déjà payé'; $('#gBar').style.width = '100%'; $('#gNeed').textContent = 'Passage libre'; $('#bribe').classList.add('hidden');
  } else {
    $('#gName').textContent = gd.name + ', ' + gd.title;
    $('#gBar').style.width = Math.min(100, v / need * 100) + '%';
    $('#gNeed').textContent = 'Exige ' + fmtFull(need) + ' ' + k.name.toLowerCase() + ' pour te laisser passer';
    $('#bribe').classList.toggle('hidden', v < need);
  }
  // pastille améliorations achetables
  const any = UPS.some(u => u.room === S.cur && upVis(u) && S.c[CUR[u.cur].id] >= upCost(u));
  $('#upDot').classList.toggle('hidden', !any);
}
function bribe() {
  const k = CUR[room().ci], need = bribeCost(); if (S.c[k.id] < need || S.cur !== S.unlocked) return;
  S.c[k.id] -= need; ach('g' + S.cur); snd('jack');
  const gd = GUARD[S.cur];
  if (S.cur === 4) return escape();
  S.unlocked++;
  modal(`<h2>${gd.name} ACCEPTE</h2><canvas class="big" id="gBig" width="40" height="40"></canvas><p>« Hmpf… ${fmtFull(need)} ${k.name.toLowerCase()}. Passe. »</p><p>Nouvelle salle : <b>${G.rooms[S.unlocked].name}</b><br>Nouvelle monnaie : ${icoHTML(S.unlocked)} ${CUR[S.unlocked].name}</p><button class="pbtn big" id="goNext">ENTRER</button>`, m => {
    const c = m.querySelector('#gBig').getContext('2d'); let t = 0; const an = () => { if (!m.querySelector('#gBig')) return; t += 1 / 60; c.clearRect(0, 0, 40, 40); c.save(); c.translate(t * 30, 0); drawGuard(c, gd.type, 1, t); c.restore(); if (t < 3) requestAnimationFrame(an); }; an();
    m.querySelector('#goNext').onclick = () => { closeModal(); setRoom(S.unlocked); };
  });
  save();
}
function escape() {
  S.done = true; ach('esc'); const tm = (Date.now() - S.st.start) / 1000;
  if (!S.best.time || tm < S.best.time) S.best.time = tm;
  modal(`<h2>TU T'ES ÉCHAPPÉ !</h2><p>L'Exécuteur s'écarte. Derrière lui, une fissure dans le mur… et la lumière du jour.<br>Tu n'iras jamais dans la boîte n°724.</p>
  <div class="stat"><span>Temps</span><b>${fmtT(tm)}</b></div><div class="stat"><span>Fléchettes</span><b>${fmtFull(S.st.throws)}</b></div><div class="stat"><span>Tickets grattés</span><b>${fmtFull(S.st.scr)}</b></div><div class="stat"><span>Billes</span><b>${fmtFull(S.st.balls)}</b></div><div class="stat"><span>Fusions</span><b>${fmtFull(S.st.merges)}</b></div><div class="stat"><span>Capsules</span><b>${fmtFull(S.st.pulls)}</b></div>
  <p>NOUVELLE PARTIE+ ${S.ng + 1} : tout recommence, mais tout rapporte x${Math.pow(3, S.ng + 1)}… et chaque gardien exige x10.</p>
  <button class="pbtn big" id="ngp">NOUVELLE PARTIE+</button><button class="pbtn" id="stayB">RESTER ICI</button>`, m => {
    m.querySelector('#ngp').onclick = () => { const k = { ach: S.ach, best: S.best }; S = fresh(S.ng + 1, k); save(); location.reload(); };
    m.querySelector('#stayB').onclick = closeModal;
  });
  save();
}

/* ---------- panneaux ---------- */
function openPanel(p) { G.panel = p; $('#panel').classList.remove('hidden'); renderPanel(true); }
function closePanel() { G.panel = null; $('#panel').classList.add('hidden'); }
let panelSig = '';
function renderPanel(force) {
  const p = G.panel; if (!p) return; const body = $('#pBody');
  if (p === 'ups') {
    const list = UPS.filter(u => u.room === S.cur && upVis(u)).sort((a, b) => upCost(a) / Math.max(1, S.c[CUR[a.cur].id] + 1) - upCost(b) / Math.max(1, S.c[CUR[b.cur].id] + 1));
    list.sort((a, b) => { const ca = S.c[CUR[a.cur].id] >= upCost(a), cb = S.c[CUR[b.cur].id] >= upCost(b); return (cb - ca) || (upCost(a) * (a.cur === S.cur ? 1 : 1e-6) - upCost(b) * (b.cur === S.cur ? 1 : 1e-6)); });
    const done = UPS.filter(u => u.room === S.cur && L(u.id) >= u.max).length, hid = UPS.filter(u => u.room === S.cur && L(u.id) < u.max && u.req && !u.req()).length;
    const sig = list.map(u => u.id + L(u.id) + (S.c[CUR[u.cur].id] >= upCost(u))).join() + done + S.cur;
    if (!force && sig === panelSig) return; panelSig = sig;
    $('#pTitle').textContent = 'AMÉLIORATIONS — ' + room().name.toUpperCase();
    const sc = body.scrollTop;
    body.innerHTML = list.map(u => {
      const c = upCost(u), ok = S.c[CUR[u.cur].id] >= c, l = L(u.id);
      return `<div class="up"><div class="ui"><div class="un">${u.name}${u.cur !== u.room ? '<span class="tag">' + CUR[u.cur].name.toUpperCase() + '</span>' : ''}</div><div class="ud">${u.desc(l)}</div>${u.max > 1 ? `<div class="ul">niveau ${l}/${u.max}</div>` : ''}</div><button class="buy ${ok ? '' : 'no'}" data-u="${u.id}">${icoHTML(u.cur)}${fmt(c)}</button></div>`;
    }).join('') + (hid ? `<div class="sect">+ ${hid} amélioration${hid > 1 ? 's' : ''} secrète${hid > 1 ? 's' : ''} à débloquer…</div>` : '') + (done ? `<div class="sect">${done} amélioration${done > 1 ? 's' : ''} au maximum</div>` : '') + (!list.length ? '<div class="sect">Tout est acheté ici !</div>' : '');
    body.scrollTop = sc; paintIcons(body);
    body.querySelectorAll('[data-u]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); if (buyUp(b.dataset.u)) { const r = b.getBoundingClientRect(); renderPanel(true); room().ui(); room().enter && room().id === 'pachi' && room().check(); } else snd('miss'); }));
  } else if (p === 'rooms') {
    if (!force) return; $('#pTitle').textContent = 'SALLES DU MOULIN';
    body.innerHTML = G.rooms.map((r, i) => i <= S.unlocked ? `<div class="room ${i === S.cur ? 'cur' : ''}" data-r="${i}">${icoHTML(i)}<div class="rn">${i + 1}. ${r.name}<small>${fmt(S.c[CUR[i].id])} ${CUR[i].name.toLowerCase()} · ~${fmt(r.rate())}/s auto</small></div><button class="pbtn">${i === S.cur ? 'ICI' : 'Y ALLER'}</button></div>` : `<div class="room" style="opacity:.45"><div class="rn">${i + 1}. ???<small>Bloquée par ${GUARD[i - 1].name}</small></div></div>`).join('')
      + `<div class="sect">Les automates continuent de tourner quand tu changes de salle (et même quand l'appli est fermée, jusqu'à 8 h).</div>`;
    paintIcons(body); body.querySelectorAll('[data-r]').forEach(b => b.onclick = () => setRoom(+b.dataset.r));
  } else if (p === 'stats') {
    if (!force) return; $('#pTitle').textContent = 'SUCCÈS & STATS';
    const n = ACH.filter(a => S.ach[a[0]]).length;
    body.innerHTML = `<div class="sect">${n}/${ACH.length} succès${S.ng ? ' · Nouvelle Partie+ ' + S.ng : ''}</div>` + ACH.map(a => `<div class="ach ${S.ach[a[0]] ? 'ok' : 'no'}"><i></i><div>${a[1]}<small>${a[2]}</small></div></div>`).join('')
      + `<div class="sect">STATISTIQUES</div>` + [['Temps de jeu', fmtT(S.st.play)], ['Fléchettes lancées', fmtFull(S.st.throws)], ['Tickets grattés', fmtFull(S.st.scr)], ['Billes lâchées', fmtFull(S.st.balls)], ['Fusions de sushis', fmtFull(S.st.merges)], ['Capsules tirées', fmtFull(S.st.pulls)], ['Multiplicateur global', 'x' + fmt(allMult())], ['Jackpots', jackTot()], ['Meilleure évasion', S.best.time ? fmtT(S.best.time) : '—']].map(s => `<div class="stat"><span>${s[0]}</span><b>${s[1]}</b></div>`).join('')
      + `<div class="sect">ZONE DANGEREUSE</div><button class="pbtn" id="wipe">EFFACER LA SAUVEGARDE</button>`;
    $('#wipe').onclick = () => modal(`<h2>TOUT EFFACER ?</h2><p>Ta progression sera perdue (les succès aussi).</p><button class="pbtn" id="wy">OUI, EFFACER</button><button class="pbtn big" onclick="closeModal()">NON</button>`, m => m.querySelector('#wy').onclick = () => { G.noSave = true; localStorage.removeItem(KEY); location.reload(); });
  }
}

/* ---------- entrée ---------- */
function lp(e) { const r = G.cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * G.W, (e.clientY - r.top) / r.height * G.H]; }
function bindInput() {
  const cv = G.cv; let id = null;
  cv.addEventListener('pointerdown', e => { ac(); if (G.panel) closePanel(); id = e.pointerId; cv.setPointerCapture(id); const [x, y] = lp(e); room().down(x, y); e.preventDefault(); });
  cv.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const [x, y] = lp(e); room().move(x, y); });
  const end = e => { if (e.pointerId !== id) return; id = null; const [x, y] = lp(e); room().up(x, y); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  document.querySelectorAll('#nav button').forEach(b => b.onclick = () => { ac(); G.panel === b.dataset.p ? closePanel() : openPanel(b.dataset.p); });
  $('#pClose').onclick = closePanel;
  $('#bribe').onclick = bribe;
  $('#muteBtn').onclick = () => { G.mute = !G.mute; $('#muteBtn').classList.toggle('off', G.mute); try { localStorage.setItem(KEY + '-mute', G.mute ? '1' : ''); } catch (e) { } };
  $('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal' && !$('#mBox').querySelector('.big:not(.hidden)')) closeModal(); });
}

/* ---------- boucle ---------- */
let last = performance.now(), saveT = 0, hudT = 0, uiT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = clamp((now - last) / 1000, 0, 0.05); last = now; G.t += dt; S.st.play += dt;
  G.rooms.forEach((r, i) => { if (i <= S.unlocked) r.idle(dt, i === S.cur); });
  const r = room(); r.update(dt);
  const c = G.ctx; c.save();
  if (G.shake > 0) { G.shake -= dt; c.translate(Math.round(rnd(-2, 2)), Math.round(rnd(-2, 2))); }
  r.draw(c); drawFx(c, dt); c.restore();
  hudT += dt; if (hudT > 0.1) { hudT = 0; updHud(); }
  if (bumpT > 0) { bumpT -= dt; $('#curVal').classList.add('bump'); } else $('#curVal').classList.remove('bump');
  rateT += dt; if (rateT >= 1) { const k = CUR[r.ci].id, v = S.c[k]; if (lastC && lastC.k === k) { const d = Math.max(0, S.tot[k] - lastC.tot); rateEMA = rateEMA * 0.7 + d / rateT * 0.3; } else rateEMA = 0; lastC = { k, tot: S.tot[k] }; rateT = 0; $('#curRate').textContent = rateEMA > 0.05 ? '+' + fmt(rateEMA) + '/s' : ''; }
  uiT += dt; if (uiT > 0.3) { uiT = 0; renderPanel(false); if (r.id === 'darts' && r.mode === 'play' && !G.panel) { const e = $('#dShadow'); if (e && (G.t | 0) % 5 === 0) r.ui(); } }
  saveT += dt; if (saveT > 8) { saveT = 0; save(); }
}

/* ---------- progression hors ligne ---------- */
function offline() {
  let sec = Math.min(8 * 3600, (Date.now() - S.last) / 1000); if (sec < 20) return;
  const before = Object.assign({}, S.c), step = Math.max(0.5, sec / 4000);
  for (let t = 0; t < sec; t += step) G.rooms.forEach((r, i) => { if (i <= S.unlocked) r.idle(step, false); });
  const gains = CUR.map((k, i) => [i, S.c[k.id] - before[k.id]]).filter(g => g[1] >= 1);
  if (gains.length) modal(`<h2>PENDANT TON ABSENCE</h2><p>${fmtT(sec)} se sont écoulées. Tes automates ont travaillé :</p>${gains.map(g => `<div class="stat"><span>${icoHTML(g[0])} ${CUR[g[0]].name}</span><b>+${fmt(g[1])}</b></div>`).join('')}<button class="pbtn big" onclick="closeModal()">MERCI LES ROBOTS</button>`);
}

/* ---------- démarrage ---------- */
async function boot() {
  G.cv = $('#cv'); G.ctx = G.cv.getContext('2d');
  try { await new FontFace('Px', 'url(./pixel.ttf)').load().then(f => document.fonts.add(f)); } catch (e) { }
  const had = load(); G.mute = !!localStorage.getItem(KEY + '-mute'); $('#muteBtn').classList.toggle('off', G.mute);
  resize(); G.rooms.forEach(r => r.init()); bindInput();
  window.addEventListener('resize', () => { resize(); room().ui(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else { offline(); last = performance.now(); } });
  window.addEventListener('pagehide', save);
  if (S.cur > S.unlocked) S.cur = 0;
  room().enter(); updHud(true);
  if (had) offline();
  else modal(`<h2>MOULIN FORTUNE</h2><canvas class="big" id="gBig" width="40" height="40"></canvas><p>Tu devais finir dans la boîte n°724… mais tu t'es glissé par une fissure du mur.</p><p>Problème : <b>VERMINOUS</b>, le Rat Mécanique Géant, bloque le passage. Il exige <b>1 000 000 d'or</b>.</p><p>Ta première fléchette rapporte 3 pépites. Un million, ça paraît impossible…</p><button class="pbtn big" id="goPlay">LANCER !</button>`, m => {
    drawGuard(m.querySelector('#gBig').getContext('2d'), 'rat', 1, 0); m.querySelector('#goPlay').onclick = () => { ac(); closeModal(); };
  });
  requestAnimationFrame(frame);
}
boot();
