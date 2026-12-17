// Carnet d'erreurs : moteur commun. Chaque matière n'a qu'un erreurs.json (format : assets/carnet/LISEZMOI.md).
(async () => {
  const id = document.documentElement.dataset.carnet, $ = s => document.querySelector(s);
  const app = $('#app');
  let D;
  try { const r = await fetch('erreurs.json'); if (!r.ok) throw 0; D = JSON.parse((await r.text()).replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')); }
  catch { app.innerHTML = '<p class="vide">Le carnet n\'a pas pu se charger. Vérifie ta connexion, puis rouvre l\'appli.</p>'; return; }

  const CLE = id + ':revision', PALIERS = [1, 3, 7, 21];
  let etat = {};
  try { etat = JSON.parse(localStorage.getItem(CLE)) || {}; } catch {}
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch {} };
  const jour = (plus = 0) => { const d = new Date(); d.setDate(d.getDate() + plus); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
  const fr = s => new Date(s + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  const nomChap = n => D.chapitres.find(c => c.n === n)?.titre || '';
  const fois = e => e.vue.length;
  const due = e => !etat[e.id] || etat[e.id].le <= jour();
  const s = n => n > 1 ? 's' : '';
  const ordre = (a, b) => fois(b) - fois(a) || (b.grave - a.grave) || b.vue.at(-1).localeCompare(a.vue.at(-1));

  const infos = e => `<span class="infos">${fois(e) > 1 ? `<em>Faite ${fois(e)} fois</em> · ` : ''}${e.grave ? 'Coûte des points' : 'Détail'} · ${e.source}, ${fr(e.vue.at(-1))}</span>`;
  const correction = e => `<p class="lab">Ce qui est juste</p><div class="juste">${e.juste}</div><p class="lab">Pourquoi</p><p>${e.pourquoi}</p><p class="reflexe">${e.reflexe}</p>`;
  const copie = e => `<p class="lab">Ce que tu as écrit ou dit</p><div class="copie">${e.faux}</div>`;

  app.innerHTML = `<h1>${D.matiere}</h1><p class="sous">Carnet d'erreurs · ${D.erreurs.length} erreur${s(D.erreurs.length)} · mis à jour le ${fr(D.maj)}</p>
  <nav><button data-v="liste">Erreurs</button><button data-v="test">Me tester</button><button data-v="progres">Progrès</button></nav><main id="vue"></main>`;
  const vue = $('#vue');
  let filtre = 'tout', file = [], total = 0, rate = 0;

  const FILTRES = { tout: ['Toutes', () => true], grave: ['Coûtent des points', e => e.grave], retour: ['Faites plusieurs fois', e => fois(e) > 1] };
  function liste() {
    const garde = FILTRES[filtre][1];
    vue.innerHTML = (D.reflexes.length ? `<section class="reflexes"><h2>Avant de rendre ta copie</h2><ol>${D.reflexes.map(r => `<li>${r}</li>`).join('')}</ol></section>` : '') +
      `<div class="filtres">${Object.entries(FILTRES).map(([k, [t, f]]) => `<button data-f="${k}" aria-pressed="${k === filtre}">${t} (${D.erreurs.filter(f).length})</button>`).join('')}</div>` +
      D.chapitres.map(c => {
        const tous = D.erreurs.filter(e => e.chapitre === c.n), l = tous.filter(garde).sort(ordre);
        if (!l.length && tous.length) return '';
        return `<h2>${c.n}. ${c.titre}</h2>` + (l.length ? `<p>${l.length} erreur${s(l.length)}</p>` + l.map(e => `<details><summary><b>${e.titre}</b>${infos(e)}</summary><div class="corps">${copie(e)}${correction(e)}</div></details>`).join('')
          : `<p class="vide">${c.note || 'Aucune erreur notée pour ce chapitre.'}</p>`);
      }).join('');
  }

  function accueilTest() {
    const n = D.erreurs.filter(due).length;
    const prochaine = D.erreurs.map(e => etat[e.id]?.le).filter(Boolean).sort()[0];
    vue.innerHTML = `<section class="carte"><h2>${n ? `${n} erreur${s(n)} à revoir` : 'Rien à revoir aujourd\'hui'}</h2>
      <p>${n ? 'Tu relis ce que tu avais écrit, tu cherches ce qui ne va pas, puis tu compares. Une erreur repérée revient dans 1, 3, 7 puis 21 jours. Une erreur ratée revient tout de suite.' : `Prochaine révision le ${prochaine ? fr(prochaine) : ''}.`}</p>
      ${n ? `<button class="btn" data-go="due">Commencer${n > 10 ? ' (10 cartes)' : ''}</button>` : ''}
      <button class="btn clair" data-go="grave">Veille d'examen : celles qui coûtent des points</button></section>
      <h2>Par chapitre</h2>${D.chapitres.filter(c => D.erreurs.some(e => e.chapitre === c.n)).map(c => `<button class="btn clair" data-go="${c.n}">${c.titre}</button>`).join('')}`;
  }
  const melanger = l => { for (let i = l.length; i > 1;) { const j = Math.random() * i-- | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
  function lancer(q) {
    file = melanger(D.erreurs.filter(q === 'due' ? due : q === 'grave' ? e => e.grave : e => e.chapitre === +q));
    if (q === 'due') file = file.slice(0, 10);
    total = file.length; rate = 0; carte();
  }
  function carte(ouverte) {
    const e = file[0];
    if (!e) {
      vue.innerHTML = `<section class="carte"><h2>Terminé</h2><p>${total} erreur${s(total)} revue${s(total)}. ${rate ? `${rate} ratée${s(rate)} au premier essai : elle${s(rate)} reviendr${rate > 1 ? 'ont' : 'a'} demain.` : 'Tu les as toutes repérées du premier coup.'}</p><button class="btn" data-go="fin">Retour</button></section>`;
      return;
    }
    vue.innerHTML = `<div class="suivi"><span>${nomChap(e.chapitre)}</span><span>Reste ${file.length}</span></div><section class="carte"><h2>${e.question || 'Qu\'est-ce qui ne va pas\u00a0?'}</h2><span class="infos">${e.source}</span>${e.contexte ? `<p>${e.contexte}</p>` : ''}${copie(e)}
      ${ouverte ? correction(e) + '<div class="duo"><button class="btn rate" data-n="0">Ratée</button><button class="btn vu" data-n="1">Je l\'avais vue</button></div>' : '<button class="btn" data-go="voir">Voir la correction</button>'}</section>`;
    if (!ouverte) scrollTo(0, 0);
  }
  function noter(ok) {
    const e = file.shift(), deja = e._rate;
    if (ok) {
      const p = deja ? 0 : Math.min((etat[e.id]?.p ?? -1) + 1, PALIERS.length - 1);
      etat[e.id] = { p, le: jour(PALIERS[p]) }; delete e._rate;
    } else {
      if (!deja) rate++;
      e._rate = true; etat[e.id] = { p: -1, le: jour() }; file.splice(Math.min(3, file.length), 0, e);
    }
    garder(); carte();
  }

  function progres() {
    vue.innerHTML = `<h2 style="margin-top:0">Ce que tu sais faire maintenant</h2><p>Avant, puis après nos séances</p>` +
      (D.progres.map(p => `<article class="pas"><p class="avant">${p.avant}</p><p class="apres">${p.apres}</p><small>${p.source}, ${fr(p.date)}</small></article>`).join('') || '<p class="vide">Rien de noté pour l\'instant.</p>') +
      (D.a_reprendre.length ? `<h2>À reprendre</h2><p>Ce qui est resté ouvert dans nos séances</p>` + D.a_reprendre.map(t => `<article class="pas"><p>${t.quoi}</p><small>${t.quand}</small></article>`).join('') : '');
  }

  const VUES = { liste, test: accueilTest, progres };
  function aller(v) {
    D.erreurs.forEach(e => delete e._rate);
    document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
    VUES[v](); scrollTo(0, 0);
  }
  app.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const { v, f, go, n } = b.dataset;
    if (v) aller(v);
    else if (f) { filtre = f; liste(); }
    else if (go === 'voir') carte(true);
    else if (go === 'fin') aller('test');
    else if (go) lancer(go);
    else if (n) noter(n === '1');
  });
  aller('liste');
})();
