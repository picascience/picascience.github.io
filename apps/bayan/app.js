'use strict';
/* Bayan — apprendre l'arabe du Coran. Données : data/cours.json, data/versets.json */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const V=$('#view'),KEY='bayan:state',DAY=864e5;
let C,Q,LES=[],LMAP={},VOC={},S;
const load=()=>{let s={};try{s=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
  S=Object.assign({done:{},srs:{},err:{},days:{},n:{ok:0,ko:0},set:{},surah:{}},s)};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const today=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const AR=/[\u0600-\u06ff\u0750-\u077f](?:[\u0600-\u06ff\u0750-\u077f\u200d\s…]*[\u0600-\u06ff\u0750-\u077f])?/g;
const fmt=s=>esc(s).replace(AR,m=>`<span class="ar" lang="ar">${m}</span>`).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const bare=s=>s;
const isAr=s=>/[\u0600-\u06ff]/.test(s)&&!/[a-zà-ÿ]/i.test(s);
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const skel=s=>s.replace(/\u0670/g,'ا').replace(/[^\u0621-\u063a\u0641-\u064a\u0671]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ا/g,'');
const plural=(n,a,b)=>`${n} ${n>1?(b||a+'s'):a}`;
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)};
const IC={back:'<path d="M15 5l-7 7 7 7"/>',snd:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',go:'<path d="M9 5l7 7-7 7"/>',cog:'<path d="M5 20V10M12 20V4M19 20v-7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',play:'<path d="M8 5l11 7-11 7z" fill="currentColor"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- lettres : racine en couleur ---------- */
const MARK=/[\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/,NOJ='اأإآٱدذرزوؤةىء';
const hz=c=>'أإؤئءآ'.includes(c)?'ء':c==='ٱ'||c==='ا'?'ا':c==='ى'?'ي':c;
function clusters(w){const o=[];for(const c of w){if(MARK.test(c)&&o.length)o[o.length-1]+=c;else o.push(c)}return o}
function rootIdx(cl,root){
  const L=cl.map(c=>hz(c[0])),R=[...root].map(hz),weak='وياء';let best=null;
  const go=(ri,from,ix,cost)=>{
    if(best&&cost>=best.c)return;
    if(ri===R.length){const u=ix.filter(i=>i>=0);const c=cost+(u.length>1?u[u.length-1]-u[0]:0)*.1-(u[0]||0)*.01;if(!best||c<best.c)best={c,ix:u};return}
    for(let i=from;i<L.length;i++)if(L[i]===R[ri]||(weak.includes(R[ri])&&weak.includes(L[i])&&L[i]!==R[ri]))go(ri+1,i+1,[...ix,i],cost+(L[i]===R[ri]?0:1.2));
    if(weak.includes(R[ri])||(ri&&R[ri]===R[ri-1]))go(ri+1,from,[...ix,-1],cost+3)};
  go(0,0,[],0);return new Set(best?best.ix:[])}
function tint(w,root){
  if(!root)return esc(w);
  const cl=clusters(w),ix=rootIdx(cl,root),runs=[];
  cl.forEach((c,i)=>{let r=ix.has(i);
    if(i&&cl[i-1][0]==='ل'&&'اأإآٱ'.includes(c[0])){runs[runs.length-1].t+=c;return} // garde la ligature lâm-alif
    const p=runs[runs.length-1];if(p&&p.r===r)p.t+=c;else runs.push({r,t:c})});
  return runs.map((u,i)=>{const n=runs[i+1],p=runs[i-1],last=clusters(u.t).pop()[0];
    const j=n&&!NOJ.includes(last)&&clusters(n.t)[0][0]!=='ء',pl=p&&clusters(p.t).pop()[0],k=p&&!NOJ.includes(pl)&&u.t[0]!=='ء';
    return `<span class="${u.r?'R':'M'}">${k?'\u200d':''}${esc(u.t)}${j?'\u200d':''}</span>`}).join('')}
const pour=(m,r)=>{let i=0;return m.replace(/[فعل]/g,c=>{const k='فعل'.indexOf(c);return r[k]})};

/* ---------- son ---------- */
let voix=null,aud=null;
const setV=()=>{const v=window.speechSynthesis?speechSynthesis.getVoices().filter(v=>/^ar/i.test(v.lang)):[];voix=v.find(x=>/SA|001/.test(x.lang))||v[0]||null};
if(window.speechSynthesis){setV();speechSynthesis.onvoiceschanged=setV}
function say(t,rate=.78){if(aud){aud.pause();aud=null}
  if(!window.speechSynthesis)return toast('Pas de voix sur cet appareil');
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[\u06d6-\u06ed]/g,'').replace(/ٱ/g,'ا'));u.lang='ar-SA';if(voix)u.voice=voix;u.rate=rate;speechSynthesis.speak(u)}
const p3=n=>String(n).padStart(3,'0');
function play(url,alt){if(aud)aud.pause();if(window.speechSynthesis)speechSynthesis.cancel();aud=new Audio(url);let f=0;const ko=()=>{if(!f){f=1;alt?alt():toast('Récitation indisponible sans réseau')}};aud.onerror=ko;aud.play().catch(e=>{if(e.name!=='AbortError')ko()})}
const playW=(s,v,w,t)=>play(`https://audio.qurancdn.com/wbw/${p3(s)}_${p3(v)}_${p3(w)}.mp3`,()=>toast('Audio du mot indisponible sans réseau'));
const playV=(s,v)=>play(`https://everyayah.com/data/Husary_128kbps/${p3(s)}${p3(v)}.mp3`);

/* ---------- mémoire ---------- */
const STEP=[0,1,3,7,16,35,80];
const learned=()=>Object.keys(S.srs).filter(k=>VOC[k]);
const due=()=>learned().filter(k=>S.srs[k].d<=today());
function grade(k,ok){const c=S.srs[k]||(S.srs[k]={b:0,d:today()});c.b=ok?Math.min(c.b+1,6):Math.max(0,Math.min(c.b-1,1));const d=new Date();d.setDate(d.getDate()+(ok?STEP[c.b]:0));c.d=today(d)}
const hit=ok=>{S.n[ok?'ok':'ko']++;const t=today();S.days[t]=(S.days[t]||0)+1};
function streak(){let n=0,d=new Date();if(!S.days[today(d)])d.setDate(d.getDate()-1);while(S.days[today(d)]){n++;d.setDate(d.getDate()-1)}return n}
function cover(){const m={};learned().forEach(k=>{const v=VOC[k];m[v[4]]=v[3]});return Object.values(m).reduce((a,b)=>a+b,0)/C.tot*100}
function errAdd(it){const k=it.id||(it.id=hash((it.q||'')+(it.ar||'')+(it.a||'')));const e=S.err[k]||(S.err[k]={i:strip(it),n:0});e.n++;e.w=2;e.d=today()}
function errOk(it){const e=S.err[it.id];if(e&&--e.w<=0)delete S.err[it.id]}
const strip=i=>{const o={};for(const k of ['id','k','q','ar','o','a','x','y','ref','qr','key','les','h'])if(i[k]!==undefined)o[k]=i[k];return o};
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
function known(){const r=new Set,w=new Set;learned().forEach(k=>{const v=VOC[k];if(v[2])r.add(v[2]);w.add(skel(v[0]));if(!v[2])w.add(k.replace(/[\u064b-\u0652]/g,''))});return {r,w}}
const isK=(w,K)=>{const c=w.s.filter(s=>s.r);if(c.length)return c.every(s=>K.r.has(s.r));
  return w.s.some(s=>s.k!=='s'&&(K.w.has(s.t.replace(/[\u064b-\u0652\u06d6-\u06ed\u0670\u0653]/g,'').replace('ى','ي'))||K.w.has(skel(s.t))&&skel(s.t).length>1||(s.pr&&S.done.pronoms)||(s.pt==='P'&&S.done.prepositions)||(s.nk==='pronom relatif'&&S.done.relatifs)||(s.nk==='démonstratif'&&S.done.demonstratifs)))};

/* ---------- navigation ---------- */
const head=(t,back,right='')=>`<div class="top">${back?`<a class="ib" href="${back}" aria-label="Retour">${ic('back')}</a>`:''}<h1>${t}</h1>${right}</div>`;
function route(){closeSheet();const h=location.hash.slice(2).split('/');const t={'':'p',lecon:'p',progres:'p',versets:'v',forge:'f',reviser:'r',erreurs:'r',paroles:'r',ecrire:'r',histoires:'v'}[h[0]]||'p';
  $$('#nav a').forEach(a=>{a.classList.toggle('on',a.dataset.t===t);a.toggleAttribute('aria-current',a.dataset.t===t)});
  const n=due().length;$('#due').hidden=!n;$('#due').textContent=n>99?'99':n;
  ({'':home,lecon:()=>lesson(h[1]),progres:progress,versets:()=>h[1]?surah(+h[1]):surahs(),forge:()=>h[1]==='verbes'?verbs(h[2]&&decodeURIComponent(h[2])):forge(h[1]&&decodeURIComponent(h[1])),histoires:()=>h[1]!==undefined&&h[1]!==''?story(+h[1]):stories(),reviser:review,erreurs:errors,paroles,ecrire:()=>write(h[1]||'lettres')}[h[0]]||home)();
  scrollTo(0,0)}

/* ---------- parcours ---------- */
function home(){
  const K=known(),next=LES.find(l=>!S.done[l.id]);
  let sr=Q[0],cnt=0,tot=0;
  for(const s of Q){const all=s.v.flatMap(v=>v.w);const k=all.filter(w=>isK(w,K)).length;sr=s;cnt=k;tot=all.length;if(k<all.length)break}
  const fresh=!Object.keys(S.done).length;
  V.innerHTML=head('Bayan','',`<a class="ib" href="#/progres" aria-label="Mes progrès">${ic('cog')}</a>`)+
  `<a class="hero" style="display:block" href="#/versets/${sr.s}"><span class="qr" lang="ar">${sr.v.map(v=>v.w.map(w=>`<span class="w${isK(w,K)?' ok':''}">${w.t}</span>`).join(' ')).join(' <span class="w">۝</span> ')}</span>
   <span class="cap"><span>${sr.fr}</span><span><b>${plural(cnt,'mot')} sur ${tot}</b> déjà vu${cnt>1?'s':''}</span></span></a>`+
  (next?`<a class="go" href="#/lecon/${next.id}"><div>${fresh?'Commencer':'Continuer'}<strong>${esc(next.t)}</strong></div><span class="k" lang="ar">${bare(next.ar)}</span></a>`:`<a class="go" href="#/reviser"><div>Parcours terminé<strong>Entretiens tes acquis</strong></div></a>`)+
  (fresh?`<button class="btn g" id="test" style="margin:-14px 0 28px">J’ai déjà des bases : me situer</button>`:'')+
  C.u.map(u=>`<section class="unit"><div class="uh"><h2>${esc(u.t)}</h2><span class="k" lang="ar">${bare(u.ar)}</span></div><p class="soft">${esc(u.d)}</p><ol>${u.l.map(l=>`<li class="${S.done[l.id]?'done':l===next?'cur':''}"><a href="#/lecon/${l.id}"><span class="dot"></span><div><strong>${esc(l.t)}</strong><small>${S.done[l.id]?(S.done[l.id].t?'Validée au test':`Réussie à ${S.done[l.id].s} %`):esc(l.g)}</small></div></a></li>`).join('')}</ol></section>`).join('');
  $('#test')&&($('#test').onclick=placement)}
function placement(){
  const seen=[];const its=C.u.flatMap((u,i)=>shuf(u.l.flatMap(l=>l.ex.filter(e=>e.k==='q'||e.k==='f').map(e=>({...e,les:l.id})))).slice(0,3).map(e=>({...e,u:i})));
  run({t:'Me situer',its,one:1,onAns:(it,ok)=>{seen.push([it.u,ok]);const a=seen.filter(x=>x[0]===it.u);return a.length===3&&a.filter(x=>x[1]).length<2},
    end:()=>{let n=0;for(let i=0;i<C.u.length;i++){const a=seen.filter(x=>x[0]===i);if(a.length===3&&a.filter(x=>x[1]).length>=2)n=i+1;else break}
      C.u.slice(0,n).forEach(u=>u.l.forEach(l=>{if(!S.done[l.id])S.done[l.id]={s:100,t:1,d:today()};l.voc.forEach((v,j)=>{if(!S.srs[v[0]]){const d=new Date();d.setDate(d.getDate()+j%6);S.srs[v[0]]={b:2,d:today(d)}}})}));save();
      return n?`<h1>Tu peux commencer à « ${esc((C.u[n]||C.u[n-1]).t)} »</h1><p style="margin-top:12px">${plural(n,'étape')} validée${n>1?'s':''}. Leurs mots reviendront en révision pour vérifier qu’ils tiennent.</p>`:`<h1>On part du début</h1><p style="margin-top:12px">Les deux premières leçons vont vite : elles posent les signes qui servent partout ensuite.</p>`}})}
function lesson(id){
  const l=LMAP[id];if(!l)return location.hash='#/';
  const casL=id==='cas';
  V.innerHTML=head(esc(l.t),'#/')+`<p class="k" lang="ar" style="font-size:26px;color:var(--root);text-align:left;margin:-10px 0 18px 56px">${bare(l.ar)}</p>`+
  l.c.map((c,ci)=>`<section class="card"><h2>${fmt(c.h)}</h2>${c.b.map(b=>{
    if(b[0]==='p')return `<p>${fmt(b[1]).replace(/^(\d\. )/,'$1')}</p>`;
    if(b[0]==='t'){const w=Math.max(...b[1].map(r=>r.length));return `<div class="tw"><table>${b[1].map((r,i)=>{const hd=!i&&b[1].length>1&&(r[0]===''||/^(Signe|Lunaires|Suffixe|Cas|Forme|Racine|Mot)$/.test(r[0]))&&r[0]!=='Lunaires';const cc=casL&&!ci?{'Rafʿ':'c-r','Naṣb':'c-n','Jarr':'c-j'}[r[0]]||'':'';return `<tr class="${hd?'hd ':''}${cc}">${r.map(x=>`<td>${fmt(x)}</td>`).join('')}${r.length<w?`<td colspan="${w-r.length}"></td>`:''}</tr>`}).join('')}</table></div>`}
    return `<button class="exm" data-say="${esc(b[1])}" data-ref="${b[3]||''}"><span class="big${b[0]==='q'?' qr':''}" lang="ar">${esc(b[1])}</span><span class="f">${fmt(b[2])}${b[3]?` <span class="sm">(${b[3]})</span>`:''}</span></button>`}).join('')}</section>`).join('')+
  `<section class="card"><h2>${plural(l.voc.length,'mot')} à retenir</h2><div class="voc">${l.voc.map(v=>`<button data-say="${esc(v[0])}"><span class="a" lang="ar">${tint(v[0],v[2])}</span><small>${esc(v[1])}</small></button>`).join('')}</div></section>
  <div class="stick"><button class="btn" id="go">S’exercer</button></div>`;
  $$('[data-say]',V).forEach(b=>b.onclick=()=>{const r=b.dataset.ref,m=r&&r.match(/^(\d+):(\d+)$/);m?playV(m[1],m[2]):r?playV(...r.split('-')[0].split(':')):say(b.dataset.say)});
  $('#go').onclick=()=>run({t:l.t,its:lessonItems(l),end:r=>{const o=S.done[l.id];S.done[l.id]={s:Math.max(o&&!o.t?o.s:0,r.pct),d:today()};l.voc.forEach(v=>{if(!S.srs[v[0]]){const d=new Date();d.setDate(d.getDate()+1);S.srs[v[0]]={b:1,d:today(d)}}});save();
    const n=LES[LES.indexOf(l)+1];return {h:`<h1>Leçon terminée</h1><p style="margin-top:10px">${r.pct} % du premier coup. ${plural(l.voc.length,'mot')} rejoignent tes révisions à partir de demain.</p>`,next:n&&['Leçon suivante',()=>location.hash='#/lecon/'+n.id]}}})}
function lessonItems(l){
  const v=shuf(l.voc),ex=l.ex.map(e=>({...e,les:l.id}));
  const a=[{k:'m',p:v.slice(0,4)},...ex.slice(0,4),vq(v[4],l.voc),...ex.slice(4,7),{k:'m',p:v.slice(4,8)},...ex.slice(7)];
  if(voix)a.splice(6,0,lq(v[0],l.voc));a.push(vr(v[5]||v[1],l.voc));return a}
const others=(v,pool,i)=>{const s=new Set([v[i]]);const o=[];for(const x of [...shuf(pool),...shuf(Object.values(VOC))]){if(!s.has(x[i])&&x[1]!==v[1]){s.add(x[i]);o.push(x[i])}if(o.length===3)break}return o};
const vq=(v,p)=>({k:'q',q:'Que veut dire ce mot ?',ar:v[0],o:[v[1],...others(v,p,1)],y:rootNote(v),key:v[0]});
const vr=(v,p)=>({k:'q',q:`Comment dit-on « ${v[1]} » ?`,o:[v[0],...others(v,p,0)],y:rootNote(v),key:v[0]});
const lq=(v,p)=>({k:'l',q:'Quel mot entends-tu ?',ar:v[0],o:[v[0],...others(v,p,0)],y:`${v[0]} : ${v[1]}.`,key:v[0]});
const rootNote=v=>v[2]?`${v[0]} : ${v[1]}. Racine ${[...v[2]].join(' ')}.`:`${v[0]} : ${v[1]}.`;

/* ---------- séance ---------- */
let R=null;
function run(o){
  const its=o.its.filter(Boolean);if(!its.length)return toast('Rien à travailler ici pour l’instant');
  R={...o,q:[...its],n:its.length,ok:0,done:0,first:[],miss:[]};$('#ses').hidden=false;document.body.style.overflow='hidden';step()}
function quit(){$('#ses').hidden=true;document.body.style.overflow='';if(window.speechSynthesis)speechSynthesis.cancel();R=null;save();route()}
function step(){
  const it=R.q[0];if(!it)return finish();
  if(!it.id&&it.k!=='m')it.id=hash((it.q||'')+(it.ar||'')+(it.a||'')+(it.key||''));
  const E=$('#ses');E.innerHTML=`<div class="sh"><button class="ib" id="q" aria-label="Quitter la séance">${ic('x')}</button><div class="bar"><i style="width:${R.done/(R.done+R.q.length)*100}%"></i></div></div><div class="sb"></div><div class="sf"><button class="btn" id="ck" disabled>Vérifier</button></div>`;
  $('#q').onclick=quit;const B=$('.sb',E),ck=$('#ck');let val=null;const set=v=>{val=v;ck.disabled=v===null};
  const T=`<h2>${fmt(it.q||'')}</h2>`;let judge;
  if(it.k==='m'){B.innerHTML='<h2>Relie chaque mot à son sens</h2>'+match(it.p);bindMatch(B,it.p,miss=>{it.p.forEach(v=>{hit(!miss.has(v[0]));if(S.srs[v[0]]&&miss.has(v[0]))grade(v[0],0)});verdict(it,miss.size===0,miss.size?`À revoir : ${[...miss].map(k=>`${k} ${VOC[k]?VOC[k][1]:''}`).join(' ; ')}.`:'',1)});ck.hidden=true;$('.sf',E).hidden=true;return}
  if(it.k==='q'||it.k==='f'||it.k==='l'){
    const op=shuf(it.o),ara=op.every(isAr)&&op.every(x=>x.length<34);
    const dis=s=>it.k==='f'?esc(it.ar).replace('___',s?`${esc(s)}`:'<span class="blank">ـــ</span>'):esc(it.ar);
    B.innerHTML=T+(it.k==='l'?`<button class="lis" id="ls" aria-label="Écouter">${ic('snd')}</button>`:it.ar?`<div class="pr${it.qr?' q':''}" lang="ar">${dis()}</div>`:'')+`<div class="op${ara?' ara':''}">${op.map((x,i)=>`<button data-i="${i}" ${ara?'lang="ar"':''}>${ara?esc(x):fmt(x)}</button>`).join('')}</div>`;
    if(it.k==='l'){$('#ls').onclick=()=>say(it.ar);setTimeout(()=>say(it.ar),250)}
    $$('.op button',B).forEach(b=>b.onclick=()=>{if(R.lock)return;$$('.op button',B).forEach(x=>x.setAttribute('aria-pressed',x===b));set(op[+b.dataset.i]);if(it.k==='f')$('.pr',B).innerHTML=dis(val)});
    judge=()=>{$$('.op button',B).forEach(b=>{const x=op[+b.dataset.i];if(x===it.o[0])b.classList.add('g');else if(x===val)b.classList.add('b')});if(it.k==='f')$('.pr',B).innerHTML=dis(it.o[0]);return val===it.o[0]}}
  if(it.k==='o'){
    const sol=it.a.split(' '),tl=shuf([...sol,...it.x]),an=[];
    B.innerHTML=`<h2>${it.h||'Construis la phrase'}</h2><p style="font-size:19px;margin:-4px 0 12px">${fmt(it.q)}</p><div class="an" aria-label="Ta phrase"></div><div class="tl">${tl.map((x,i)=>`<button data-i="${i}" lang="ar">${x}</button>`).join('')}</div>`;
    const dr=()=>{$('.an',B).innerHTML=an.map(i=>`<button data-i="${i}" lang="ar">${tl[i]}</button>`).join('');$$('.tl button',B).forEach((b,i)=>b.classList.toggle('u',an.includes(i)));$$('.an button',B).forEach(b=>b.onclick=()=>{if(R.lock)return;an.splice(an.indexOf(+b.dataset.i),1);dr()});set(an.length?an.map(i=>tl[i]).join(' '):null)};
    $$('.tl button',B).forEach((b,i)=>b.onclick=()=>{if(!R.lock&&!an.includes(i)){an.push(i);dr()}});dr();
    it.sol=it.a;judge=()=>{const same=[...an.map(i=>tl[i])].sort().join()===[...sol].sort().join();if(val!==it.a&&same){it.nt=LIB.has(it.a)?'Ton ordre est possible et met un mot en valeur. L’ordre le plus courant : '+it.a+'.':'Tous les mots sont bons, c’est l’ordre qui change.';return LIB.has(it.a)}it.nt='';return val===it.a}}
  if(it.k==='t'){
    const w=it.ar.split(' ');B.innerHTML=T+`<div class="vw" style="justify-content:center;font-size:20px">${w.map((x,i)=>x==='۝'?'<span class="q">۝</span>':`<button data-i="${i}"><span class="q" lang="ar">${x}</span></button>`).join('')}</div><p class="soft sm" style="text-align:center;margin-top:14px">Coran ${it.ref||''}</p>`;
    $$('.vw button',B).forEach(b=>b.onclick=()=>{if(R.lock)return;$$('.vw button',B).forEach(x=>x.setAttribute('aria-pressed',x===b));set(+b.dataset.i)});
    judge=()=>{$$('.vw button',B).forEach(b=>{if(it.a.includes(+b.dataset.i))b.classList.add('g');else if(+b.dataset.i===val)b.classList.add('b')});return it.a.includes(val)}}
  ck.onclick=()=>{if(val===null)return;R.lock=1;const ok=judge();verdict(it,ok,(it.nt?it.nt+' ':'')+(it.y||''))}}
function verdict(it,ok,why,noscore){
  const F=$('.sf');F.hidden=false;F.className='sf '+(ok?'ok':'no');
  if(!noscore){hit(ok);if(it.key&&VOC[it.key]){if(S.srs[it.key]||!ok)S.srs[it.key]&&!it.re&&grade(it.key,ok)}else if(ok)errOk(it);if(!ok)errAdd(it)}
  if(!it.re){R.first.push(ok);if(ok)R.ok++;else R.miss.push(it)}
  save();const stop=R.onAns&&R.onAns(it,ok);
  F.innerHTML=`<strong>${ok?pick(['Juste','Exact','C’est ça']):'Pas encore'}</strong><p>${!ok&&it.sol?`<span class="ar" lang="ar" style="font-size:1.7em;display:block">${it.sol}</span>`:''}${fmt(why||'')}</p><button class="btn" id="nx">Continuer</button>`;
  $('#nx').onclick=()=>{R.lock=0;const x=R.q.shift();R.done++;if(!ok&&!R.one&&x.k!=='m')R.q.splice(Math.min(4,R.q.length),0,{...x,re:1});if(stop)R.q=[];step()};$('#nx').focus({preventScroll:true})}
function finish(){
  const r={pct:Math.round(R.ok/Math.max(1,R.first.length)*100),miss:R.miss,first:R.first};let e=R.end?R.end(r):null;if(typeof e==='string')e={h:e};
  e=e||{h:`<h1>Séance terminée</h1><p style="margin-top:10px">${r.pct} % du premier coup.</p>`};save();
  $('#ses').innerHTML=`<div class="sb"><div class="end">${e.h}<div class="n">${r.first.map(x=>`<i class="${x?'':'z'}"></i>`).join('')}</div>${r.miss.length&&!R.one?`<p class="soft">Ce que tu as raté est rangé dans ton carnet d’erreurs.</p>`:''}</div></div><div class="sf stack" style="margin:0">${e.next?`<button class="btn" id="n1">${e.next[0]}</button>`:''}<button class="btn ${e.next?'g':''}" id="n0">Terminer</button></div>`;
  $('#n0').onclick=quit;if(e.next)$('#n1').onclick=()=>{const f=e.next[1];$('#ses').hidden=true;document.body.style.overflow='';R=null;f()}}
/* phrases où les cas rendent plusieurs ordres corrects */
const LIB=new Set(['سَمِعَ الرَّسُولُ النَّاسَ','أَرْسَلَ اللَّهُ الرَّسُولَ','هَدَى اللَّهُ النَّاسَ','دَخَلَ الرَّسُولُ لَيْلًا','نَعْبُدُ اللَّهَ','أَسْتَغْفِرُ اللَّهَ','لِلَّهِ السَّمَاوَاتُ وَالأَرْضُ']);
const match=p=>`<div class="mt"><div>${shuf(p).map(v=>`<button data-s="a" data-k="${esc(v[0])}">${esc(v[1])}</button>`).join('')}</div><div>${shuf(p).map(v=>`<button class="a" lang="ar" data-s="b" data-k="${esc(v[0])}">${v[0]}</button>`).join('')}</div></div>`;
function bindMatch(B,p,end){let sel=null,left=p.length;const miss=new Set;
  $$('.mt button',B).forEach(b=>b.onclick=()=>{if(b.classList.contains('ok'))return;
    if(!sel||sel.dataset.s===b.dataset.s){$$('.mt button',B).forEach(x=>x.setAttribute('aria-pressed',x===b));sel=b;return}
    const same=sel.dataset.k===b.dataset.k,a=sel;sel=null;$$('.mt button',B).forEach(x=>x.setAttribute('aria-pressed',false));
    if(same){a.classList.add('ok');b.classList.add('ok');if(!--left)end(miss)}
    else{miss.add((a.dataset.s==='b'?a:b).dataset.k);[a,b].forEach(x=>{x.classList.add('bad');setTimeout(()=>x.classList.remove('bad'),450)})}})}

/* ---------- versets ---------- */
function surahs(){const K=known();
  V.innerHTML=head('Lire')+rseg('v')+`<p class="soft" style="margin:-8px 0 12px">Chaque mot se touche : sens, racine, rôle dans la phrase.</p><div class="seg">${[['f','Pour débuter'],['c','Ordre du Coran']].map(x=>`<button data-o="${x[0]}" aria-pressed="${(S.set.ord||'f')===x[0]}">${x[1]}</button>`).join('')}</div>`+((S.set.ord==='c')?[...Q].sort((a,b)=>a.s-b.s):Q).map(s=>{const a=s.v.flatMap(v=>v.w),k=a.filter(w=>isK(w,K)).length;return `<a class="row" href="#/versets/${s.s}"><div><strong>${s.fr}</strong><br><span class="soft sm">Sourate ${s.s}, ${plural(s.n,'mot')}, ${k} déjà vu${k>1?'s':''}</span><div class="bar"><i style="width:${k/a.length*100}%"></i></div></div><span class="k" lang="ar">${bare(s.ar)}</span></a>`}).join('')+
  `<p class="soft sm" style="margin-top:20px">Le français donne le sens mot à mot, pour apprendre la langue. Ce n’est pas un tafsir.</p>`;bindSeg();$$('[data-o]').forEach(b=>b.onclick=()=>{S.set.ord=b.dataset.o;save();surahs()})}
const rseg=k=>`<div class="seg"><button data-h="#/versets" aria-pressed="${k==='v'}">Coran</button><button data-h="#/histoires" aria-pressed="${k==='h'}">Petites histoires</button></div>`;
function stories(){V.innerHTML=head('Lire')+rseg('h')+`<p class="soft" style="margin:-4px 0 12px">Des textes courts, du plus simple au plus éloquent.</p>`+C.rec.map((r,i)=>`<a class="row" href="#/histoires/${i}"><div><strong>${esc(r.t)}</strong><br><span class="soft sm">${esc(r.d)} À lire après « ${esc(r.u)} ».${(S.rec||{})[i]!==undefined?` <b>Compris à ${S.rec[i]} %</b>`:''}</span></div><span class="k" lang="ar" style="font-size:21px">${bare(r.ar)}</span></a>`).join('');bindSeg()}
let smode=0;
function story(n){const r=C.rec[n];if(!r)return location.hash='#/histoires';
  V.innerHTML=head(esc(r.t),'#/histoires')+`<div class="seg">${['Arabe seul','Mot à mot','Avec le sens'].map((x,i)=>`<button data-m="${i}" aria-pressed="${i===smode}">${x}</button>`).join('')}</div>`+
  r.p.map((p,i)=>`<section class="vers"><div class="vw">${p.w.map(w=>`<button data-w="${esc(w[0])}" data-g="${esc(w[1])}"><span class="q" lang="ar" style="font-family:Scheh;font-size:calc(31px*var(--as));line-height:1.65">${w[0]}</span>${smode===1?`<small>${esc(w[1])}</small>`:''}</button>`).join('')}<span class="ib" role="button" tabindex="0" style="margin-right:auto" data-l="${i}" aria-label="Écouter la phrase">${ic('snd')}</span></div><div class="vf" style="margin-top:4px">${smode===2?`<p>${esc(p.fr)}</p>`:''}</div></section>`).join('')+
  `<div class="stick" style="margin-top:20px"><button class="btn" id="sq">Ai-je compris ?</button></div>`;
  $$('.seg [data-m]').forEach(b=>b.onclick=()=>{smode=+b.dataset.m;const y=scrollY;story(n);scrollTo(0,y)});
  $$('[data-l]').forEach(b=>b.onclick=()=>say(r.p[+b.dataset.l].w.map(w=>w[0]).join(' ')));
  $$('.vw button').forEach(b=>b.onclick=()=>{toast(b.dataset.g);say(b.dataset.w)});
  $('#sq').onclick=()=>{const pool=[...new Set(r.p.flatMap(p=>p.w.map(w=>w[1])))];const ws=shuf(r.p.flatMap(p=>p.w.map(w=>({w,p})))).filter(x=>!x.w[0].includes('قَالَ')).filter(uniqW()).slice(0,4);
    const ph=shuf(r.p.filter(p=>p.w.length>2&&p.w.length<7)).slice(0,1).map(p=>({k:'o',h:'Remets la phrase de l’histoire dans l’ordre',q:p.fr.replace(/[«»]/g,'').trim(),a:p.w.map(w=>w[0]).join(' '),x:[],y:''}));
    const its=r.ex.flatMap((e,i)=>[{...e},ws[i]&&{k:'q',q:'Dans cette histoire, que veut dire ce mot ?',ar:ws[i].w[0],o:[ws[i].w[1],...shuf(pool.filter(g=>g!==ws[i].w[1]&&!/dit/.test(g)&&!r.p.some(p=>p.w.some(z=>z[0]===ws[i].w[0]&&z[1]===g)))).slice(0,3)],y:ws[i].p.fr}]).concat(ph);
    run({t:r.t,its,end:x=>{S.rec=S.rec||{};S.rec[n]=Math.max(S.rec[n]||0,x.pct);const nx=C.rec[n+1];return {h:`<h1>${esc(r.t)}</h1><p style="margin-top:10px">Compris à ${x.pct} %.</p>`,next:nx&&['Histoire suivante',()=>location.hash='#/histoires/'+(n+1)]}}})}}
const uniqW=()=>{const s=new Set;return x=>s.has(x.w[0])?0:s.add(x.w[0])};
let mode='sens';
function surah(n){const s=Q.find(x=>x.s===n);if(!s)return location.hash='#/versets';
  const M=[['arabe','Arabe seul'],['sens','Mot à mot'],['cas','Cas']];
  V.innerHTML=head(s.fr,'#/versets',`<span class="k" lang="ar" style="font-size:25px;color:var(--root)">${bare(s.ar)}</span>`)+
  `<div class="seg">${M.map(m=>`<button data-m="${m[0]}" aria-pressed="${m[0]===mode}">${m[1]}</button>`).join('')}</div>`+
  (mode==='cas'?`<div class="leg"><span><i class="c-r"></i>Rafʿ</span><span><i class="c-n"></i>Naṣb</span><span><i class="c-j"></i>Jarr</span></div>`:'')+
  s.v.map((v,vi)=>`<section class="vers"><div class="vw">${v.w.map((w,i)=>{const c=(w.s.find(x=>x.c)||{}).c;return `<button data-v="${vi}" data-w="${i}"${mode==='cas'&&c?` class="c-${c}"`:''}><span class="q" lang="ar">${w.t}</span>${mode==='cas'?'<i></i>':''}${mode==='sens'?`<small>${esc(w.g)}</small>`:''}</button>`}).join('')}</div>
  <div class="vf"><span class="num">${v.v}</span>${mode==='arabe'?'<p></p>':`<p>${fmt(v.fr)}</p>`}<button class="ib" data-p="${v.v}" aria-label="Écouter le verset ${v.v}" style="margin-top:-8px">${ic('snd')}</button></div>${v.n&&mode!=='arabe'?`<div class="note">${fmt(v.n)}</div>`:''}</section>`).join('')+
  `<div class="stick" style="margin-top:20px"><button class="btn" id="sq">M’interroger sur ce passage</button></div>`;
  $$('.seg button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;const y=scrollY;surah(n);scrollTo(0,y)});
  $$('[data-p]').forEach(b=>b.onclick=()=>playV(s.s,+b.dataset.p));
  $$('.vw button',V).forEach(b=>b.onclick=()=>wordSheet(s,s.v[+b.dataset.v],+b.dataset.w));
  $('#sq').onclick=()=>run({t:s.fr,its:surahItems(s),end:r=>{S.surah[s.s]=Math.max(S.surah[s.s]||0,r.pct);return `<h1>${s.fr}</h1><p style="margin-top:10px">${r.pct} % du premier coup.</p>`}})}
function wordSheet(s,v,i){const w=v.w[i],main=w.s.find(x=>x.r),fr=main&&C.forge.find(f=>f.r===main.r),fam=main?Object.values(VOC).filter(x=>x[2]===main.r):[];
  sheet(`<div class="sw" lang="ar">${tint(w.t,main&&main.r)}</div><p style="text-align:center;font-size:20px;margin:0 0 14px"><b>${esc(w.g)}</b></p>
  ${w.s.map(x=>`<div class="sg"><i class="${x.c?'c-'+x.c:''}"></i><span class="a" lang="ar">${x.t}</span><span>${fmt(x.d)}</span></div>`).join('')}
  ${main?`<div class="sg"><span>Racine <span class="ar R" style="font-size:1.7em">${[...main.r].join(' ')}</span></span></div>`:''}
  ${fam.length?`<p class="soft" style="margin-top:6px">Même famille : ${fam.slice(0,5).map(x=>fmt(x[0]+' '+x[1])).join(' ; ')}</p>`:''}
  <div class="stack"><button class="btn" id="wp">${ic('snd')}Écouter le mot</button>${fr?`<a class="btn g" href="#/forge/${encodeURIComponent(fr.r)}">Ouvrir dans la Forge</a>`:''}</div>`);
  $('#wp').onclick=()=>playW(s.s,v.v,i+1)}
function surahItems(s){const all=s.v.flatMap(v=>v.w.map((w,i)=>({w,v,i})));const pool=[...new Set(all.map(x=>x.w.g))];const its=[];const seen=new Set;
  shuf(all).forEach(x=>{const k=skel(x.w.t);if(seen.has(k)||its.length>=8)return;seen.add(k);const o=shuf(pool.filter(g=>g!==x.w.g&&!all.some(y=>y.w.g===g&&skel(y.w.t)===k))).slice(0,3);if(o.length<3)return;
    its.push({k:'q',qr:1,q:'Que veut dire ce mot ?',ar:x.w.t,o:[x.w.g,...o],y:`${x.v.fr} (${s.s}:${x.v.v})`})});
  const ir=shuf(all.map(x=>irab(s,x)).filter(Boolean)).slice(0,6);return its.flatMap((x,i)=>ir[i]?[x,ir[i]]:[x])}
const CN={r:'au rafʿ',n:'au naṣb',j:'au jarr'};
let RT;function irab(s,x){const w=x.w,m=w.s.find(y=>y.k==='n'&&y.r)||w.s.find(y=>y.k==='v');if(!m)return null;
  const base={k:'q',qr:1,ar:w.t,y:`${w.t} : ${w.g}. ${w.s.map(z=>`${z.t} ${z.d}`).join(' ; ')} (${s.s}:${x.v.v}).`};const c=[];
  const vis=m.c&&!/ى\u0670?$/.test(m.t)&&!(m.c==='r'&&/\u0650$/.test(m.t));
  if(m.k==='n'&&vis)c.push({q:'À quel cas est ce nom ?',o:[CN[m.c],...Object.values(CN).filter(z=>z!==CN[m.c])]},{q:'À quel cas est ce nom ?',o:[CN[m.c],...Object.values(CN).filter(z=>z!==CN[m.c])]});
  if(m.k==='v'){c.push({q:'À quel temps est ce verbe ?',o:[m.te,...['passé','présent','impératif'].filter(z=>z!==m.te)]});
    if(m.pe&&!m.pa)c.push({q:'Qui fait l’action ? (la personne du verbe)',o:[m.pe,...shuf(['je','nous','tu (m.)','vous (m.)','il','elle','ils'].filter(z=>z!==m.pe)).slice(0,3)]});
    if(m.mo&&m.mo!=='rafʿ')c.push({q:'Dans quel état est ce verbe au présent ?',o:[m.mo,...['rafʿ','naṣb','jazm'].filter(z=>z!==m.mo)]});
    if(m.pa)c.push({q:'Ce verbe est-il actif ou passif ?',o:['passif','actif','ni l’un ni l’autre : c’est un ordre']});
    if(m.vf)c.push({q:'À quelle forme est ce verbe ?',o:[RO[m.vf],...shuf([1,2,3,4,5,8,10].filter(z=>z!==m.vf)).slice(0,3).map(z=>RO[z])]})}
  if(m.r){RT=RT||[...new Set(Q.flatMap(q=>q.v.flatMap(v=>v.w.flatMap(z=>z.s.map(t=>t.r)))).filter(Boolean))];const rs=shuf(RT.filter(r=>r!==m.r));c.push({q:'Quelle est la racine de ce mot ?',o:[m.r,...rs.slice(0,3)].map(r=>[...r].join(' '))})}
  return c.length?{...base,...pick(c)}:null}
const RO=['','forme I','forme II','forme III','forme IV','forme V','forme VI','forme VII','forme VIII','forme IX','forme X'];

/* ---------- forge ---------- */
const fseg=k=>`<div class="seg"><button data-h="#/forge" aria-pressed="${k==='f'}">Racines et moules</button><button data-h="#/forge/verbes" aria-pressed="${k==='v'}">Conjuguer</button></div>`;
const bindSeg=()=>$$('.seg [data-h]').forEach(b=>b.onclick=()=>location.hash=b.dataset.h);
let fm=0;
function forge(r){const f=C.forge.find(x=>x.r===r)||C.forge[0];if(fm>=f.m.length)fm=0;
  V.innerHTML=head('La Forge')+fseg('f')+`<div class="chips">${C.forge.map(x=>`<button data-r="${x.r}" aria-pressed="${x===f}" lang="ar">${[...x.r].join(' ')}</button>`).join('')}</div>
  <p>Idée de la racine : <b>${esc(f.i)}</b></p>
  <div class="anvil"><div class="let" lang="ar">${[...f.r].map(c=>`<span>${c}</span>`).join('')}</div><div class="out" lang="ar"></div><p id="fs" style="font-size:19px;font-weight:700"></p><p class="soft sm" id="fk"></p></div>
  <h2 style="margin-bottom:10px">Choisis un moule</h2><div class="mo">${f.m.map((m,i)=>`<button data-i="${i}" lang="ar" aria-pressed="${i===fm}">${m[0]}</button>`).join('')}</div>
  <p class="soft sm" style="margin:14px 0 18px">Les lettres ${['ف','ع','ل'].map(fmt).join(' ')} marquent la place des trois lettres de la racine. Seuls les mots qui existent vraiment sont proposés.</p>
  <button class="btn" id="fq">Deviner le sens</button>`;
  bindSeg();const act=$('.chips [aria-pressed=true]');act&&act.scrollIntoView({inline:'center',block:'nearest'});
  const show=an=>{const m=f.m[fm],w=pour(m[0],f.r),O=$('.out');O.innerHTML=mould(m[0],f.r);$('#fs').textContent=m[1];$('#fk').textContent=KM[m[0]]||'';O.dataset.w=w;
    if(an){const L=$('.let');[L,O].forEach(x=>x.classList.remove('go2','pop'));void L.offsetWidth;L.classList.add('go2');O.classList.add('pop')}};
  show();$('.out').onclick=()=>say($('.out').dataset.w);
  $$('.mo button').forEach(b=>b.onclick=()=>{fm=+b.dataset.i;$$('.mo button').forEach(x=>x.setAttribute('aria-pressed',x===b));show(1);const r=$('.anvil').getBoundingClientRect();if(r.top<0)$('.anvil').scrollIntoView({behavior:'smooth',block:'start'})});
  $$('.chips button').forEach(b=>b.onclick=()=>{const x=$('.chips').scrollLeft;history.replaceState(0,'','#/forge/'+encodeURIComponent(b.dataset.r));fm=0;forge(b.dataset.r);$('.chips').scrollLeft=x});
  $('#fq').onclick=()=>run({t:'Forge',its:forgeItems(f)})}
/* le moule dit exactement où sont les lettres de la racine */
function mould(m,r){const cl=clusters(m),runs=[];cl.forEach((c,i)=>{const k='فعل'.indexOf(c[0]),t=k<0?c:r[k]+c.slice(1),R=k>=0;
    if(i&&runs.length&&clusters(runs[runs.length-1].t).pop()[0]==='ل'&&'اأإ'.includes(t[0])){runs[runs.length-1].t+=t;return}
    const p=runs[runs.length-1];if(p&&p.r===R)p.t+=t;else runs.push({r:R,t})});
  return runs.map((u,i)=>{const n=runs[i+1],p=runs[i-1],l=clusters(u.t).pop()[0],pl=p&&clusters(p.t).pop()[0];return `<span class="${u.r?'R':'M'}">${p&&!NOJ.includes(pl)?'\u200d':''}${u.t}${n&&!NOJ.includes(l)?'\u200d':''}</span>`}).join('')}
const KM={'فَاعِلٌ':'Moule de celui qui fait','مَفْعُولٌ':'Moule de ce qui subit l’action','فَعِيلٌ':'Moule de la qualité durable','فَعُولٌ':'Moule de l’intensité','فَعَّالٌ':'Moule de l’action répétée','مَفْعَلٌ':'Moule du lieu','مَفْعِلٌ':'Moule du lieu','مَفْعَلَةٌ':'Moule du lieu','مِفْعَالٌ':'Moule de l’outil','أَفْعَلُ':'Moule du superlatif','فَعَّلَ':'Forme II : faire faire, renforcer','تَفَعَّلَ':'Forme V : le faire pour soi','أَفْعَلَ':'Forme IV','اِسْتَفْعَلَ':'Forme X : demander','إِفْعَالٌ':'Nom d’action de la forme IV','تَفْعِلَةٌ':'Nom d’action de la forme II','مُفَعِّلٌ':'Celui qui fait (forme II)','مُفْعِلٌ':'Celui qui fait (forme IV)','مُفَعَّلٌ':'Ce qui subit (forme II)','فَعَلَ':'Verbe au passé','فَعِلَ':'Verbe au passé','يَفْعُلُ':'Verbe au présent','يَفْعَلُ':'Verbe au présent','يَفْعِلُ':'Verbe au présent'};
const forgeItems=f=>{const its=[];(f?[f]:shuf(C.forge).slice(0,8)).forEach(x=>shuf(x.m).slice(0,f?8:1).forEach(m=>{const w=pour(m[0],x.r);if(Math.random()<.6)its.push({k:'q',q:`Racine ${[...x.r].join(' ')} (${x.i}). Que veut dire ce mot ?`,ar:w,o:[m[1],...shuf(x.m.filter(y=>y[1]!==m[1])).slice(0,3).map(y=>y[1])],y:`${w} est sur le moule ${m[0]}. ${KM[m[0]]?KM[m[0]]+'.':''}`});
  else its.push({k:'q',q:`Racine ${[...x.r].join(' ')} : quel mot veut dire « ${m[1]} » ?`,o:[w,...shuf(x.m.filter(y=>y[1]!==m[1])).slice(0,3).map(y=>pour(y[0],x.r))],y:`${w} : moule ${m[0]}. ${KM[m[0]]?KM[m[0]]+'.':''}`})}));return shuf(its)};
const PR=[['هُوَ','il'],['هِيَ','elle'],['أَنْتَ','tu (m.)'],['أَنْتِ','tu (f.)'],['أَنَا','je'],['هُمَا','eux deux'],['هُمَا','elles deux'],['أَنْتُمَا','vous deux'],['هُمْ','ils'],['هُنَّ','elles'],['أَنْتُمْ','vous (m.)'],['أَنْتُنَّ','vous (f.)'],['نَحْنُ','nous']];
const ORD=[0,1,2,3,4,8,9,10,11,12,5,6,7],IP=[2,3,7,10,11],TN=['Passé','Présent','Naṣb','Jazm','Ordre'];let tn=0;
function verbs(v){const b=C.vb.find(x=>x.v===v)||C.vb[0];const rows=tn<4?ORD.map(i=>[PR[i],b.t[tn][i]]):[0,1,3,4,2].map(i=>[PR[IP[i]],b.i[i]]);
  V.innerHTML=head('La Forge')+fseg('v')+`<div class="chips">${C.vb.map(x=>`<button data-v="${x.v}" aria-pressed="${x===b}" lang="ar">${x.v}</button>`).join('')}</div>
  <div class="anvil" style="padding:8px 14px 16px"><div class="out" lang="ar" style="font-size:calc(48px*var(--as));min-height:0">${tint(b.v,b.r)}</div><p style="font-size:19px;font-weight:700">${esc(b.fr)}</p><p class="soft sm">${fmt(`Racine ${[...b.r].join(' ')}, ${RO[b.f]}`)}</p></div>
  <div class="seg">${TN.map((t,i)=>`<button data-t="${i}" aria-pressed="${i===tn}">${t}</button>`).join('')}</div>
  ${['','','<p class="soft sm">Après أَنْ, لَنْ, كَيْ, حَتَّى ou لِـ (pour que)</p>','<p class="soft sm">Après لَمْ, ou لَا pour interdire</p>',''][tn].replace(AR,m=>`<span class="ar">${m}</span>`)}
  <table class="cj">${rows.map(r=>`<tr data-s="${r[1]}"><td><span class="ar" lang="ar">${r[0][0]}</span> ${r[0][1]}</td><td><span class="ar" lang="ar">${tint(r[1],b.r)}</span></td></tr>`).join('')}</table>
  <div class="stick" style="margin-top:18px"><button class="btn" id="cq">M’entraîner sur ce verbe</button></div>`;
  bindSeg();const act=$('.chips [aria-pressed=true]');act.scrollIntoView({inline:'center',block:'nearest'});scrollTo(0,0);
  $$('.chips button').forEach(x=>x.onclick=()=>{history.replaceState(0,'','#/forge/verbes/'+encodeURIComponent(x.dataset.v));verbs(x.dataset.v)});
  $$('.seg [data-t]').forEach(x=>x.onclick=()=>{tn=+x.dataset.t;const y=scrollY;verbs(b.v);scrollTo(0,y)});
  $$('.cj tr').forEach(x=>x.onclick=()=>say(x.dataset.s));
  $('#cq').onclick=()=>run({t:'Conjuguer',its:Array.from({length:10},()=>conj(b)).filter(uniqQ())})}
const uniqQ=()=>{const s=new Set;return x=>{if(!x)return 0;const k=x.q+(x.ar||'');return s.has(k)?0:s.add(k)}};
const TQ=['au passé','au présent','au présent après لَنْ','au présent après لَمْ'];
function conj(b,ts=[0,0,1,1,1,2,3]){const t=pick(ts),i=pick([0,1,2,3,4,8,9,10,12]);
  if(t===3&&Math.random()<.35){const j=pick([0,1,3]),w=b.i[j];return {k:'q',q:`${b.v} (${b.fr}) : donne l’ordre à « ${PR[IP[j]][1]} »`,o:[w,...shuf([...new Set([...b.i,b.t[1][IP[j]],b.t[0][IP[j]]])].filter(x=>x!==w)).slice(0,3)],y:`${w} : ordre de ${b.v}.`}}
  const w=b.t[t][i],near=[...new Set([...b.t[t],...(t>1?b.t[1]:[])])].filter(x=>x!==w);
  if(Math.random()<.4&&t<2){const same=b.t[t].map((x,j)=>x===w?j:-1).filter(j=>j>=0);const nm=same.map(j=>PR[j][1]);if(nm.length===1)return {k:'q',q:`${b.v} = ${b.fr}. Qui fait l’action ?`,ar:w,o:[nm[0],...shuf(['il','elle','tu (m.)','tu (f.)','je','ils','elles','vous (m.)','nous'].filter(x=>x!==nm[0])).slice(0,3)],y:`${w} : ${PR[i][0]}, « ${nm[0]} », ${TQ[t]}.`}}
  return {k:'q',q:`${b.v} (${b.fr}) ${TQ[t]}, avec « ${PR[i][1]} »`,o:[w,...shuf(near).slice(0,3)],y:`${PR[i][0]} : ${t===2?'لَنْ ':t===3?'لَمْ ':''}${w}.`}}

/* ---------- réviser ---------- */
const doneEx=k=>LES.filter(l=>S.done[l.id]).flatMap(l=>l.ex.filter(e=>!k||e.k===k).map(e=>({...e,les:l.id})));
const vocItem=k=>{const v=VOC[k],b=(S.srs[k]||{b:0}).b,p=learned().map(x=>VOC[x]);return b>=3&&Math.random()<.6?vr(v,p):voix&&Math.random()<.2?lq(v,p):vq(v,p)};
function review(){const d=due(),e=Object.keys(S.err).length,n=Object.keys(S.done).length;
  const T=[['conj','Conjuguer','10 formes parmi 59 verbes'],['irab','Iʿrâb express','Cas, racines et formes dans de vrais versets'],['forge','Racines et moules','Deviner un mot jamais vu'],['phr','Construire des phrases','Du français vers l’arabe'],['mix','Tout mélanger','Le meilleur entraînement pour retenir']];
  V.innerHTML=head('Réviser')+`<button class="go" id="r0"><div>${d.length?'À revoir aujourd’hui':'Rien de prévu aujourd’hui'}<strong>${d.length?plural(d.length,'mot'):learned().length?'Prendre de l’avance':'Termine une leçon pour remplir tes révisions'}</strong></div>${ic('go')}</button>
  <a class="row" href="#/erreurs"><div><strong>Carnet d’erreurs</strong><br><span class="soft">${e?plural(e,'question')+' à reprendre':'Vide pour l’instant'}</span></div>${ic('go')}</a>
  <h2 style="margin:28px 0 4px">S’entraîner sans fin</h2>${T.map(t=>`<button class="row" data-k="${t[0]}"><div><strong>${t[1]}</strong><br><span class="soft">${t[2]}</span></div>${ic('go')}</button>`).join('')}
  <a class="row" href="#/ecrire"><div><strong>Écrire au doigt</strong><br><span class="soft">Les 28 lettres sous leurs 4 formes, puis tes mots</span></div>${ic('go')}</a>
  <h2 style="margin:28px 0 4px">Parler avec éloquence</h2><a class="row" href="#/paroles"><div><strong>Hadiths et proverbes</strong><br><span class="soft">${C.par.length} phrases courtes, mot à mot, avec leur procédé</span></div>${ic('go')}</a>`;
  $('#r0').onclick=()=>{let k=shuf(d).slice(0,20);if(!k.length)k=learned().sort((a,b)=>S.srs[a].d<S.srs[b].d?-1:1).slice(0,12);if(!k.length)return location.hash='#/';run({t:'Révision',its:k.map(vocItem)})};
  const all=()=>Q.flatMap(s=>s.v.flatMap(v=>v.w.map((w,i)=>({s,x:{w,v,i}})))),ir=n=>shuf(all()).slice(0,60).map(o=>irab(o.s,o.x)).filter(uniqQ()).slice(0,n);
  const easy=()=>{const f=C.vb.filter(b=>S.done.creux||n<18?b.f===1&&!/[ويا]/.test(b.r):1);return pick(S.done.f5678?C.vb:f)};
  const G={conj:()=>Array.from({length:14},()=>conj(easy(),S.done.verbescas?undefined:S.done.negation?[0,1,1,3]:S.done.present?[0,1]:S.done.passe||!n?[0]:[0,1])).filter(uniqQ()).slice(0,10),irab:()=>ir(10),forge:()=>forgeItems(),phr:()=>{const a=doneEx('o');return shuf(a.length>4?a:LES.slice(2,8).flatMap(l=>l.ex.filter(e=>e.k==='o'))).slice(0,8)},
    mix:()=>shuf([...shuf(doneEx()).slice(0,6),...shuf(learned()).slice(0,4).map(vocItem),...ir(3),...forgeItems().slice(0,2),conj(easy(),[0,1])])};
  $$('[data-k]').forEach(b=>b.onclick=()=>run({t:'Entraînement',its:G[b.dataset.k]()}))}
function errors(){const L=Object.entries(S.err).sort((a,b)=>b[1].n-a[1].n);
  V.innerHTML=head('Carnet d’erreurs','#/reviser')+(L.length?`<p class="soft">Une question sort du carnet après deux bonnes réponses.</p><div class="stack"><button class="btn" id="e1">Reprendre mes erreurs</button><button class="btn g" id="e2">Copier pour Claude</button></div>`+L.map(([,e])=>{const i=e.i,sol=i.k==='o'?i.a:i.k==='t'?i.a.map(x=>i.ar.split(' ')[x]).join(' / '):i.k==='f'?i.ar.replace('___',i.o[0]):i.o[0];return `<div class="err"><p>${fmt(i.q||'')} ${i.ar&&i.k!=='f'?fmt(i.ar):''}</p><p><b>${fmt(sol)}</b></p><p class="soft sm">${fmt(i.y||'')}${e.n>1?` Ratée ${e.n} fois.`:''}</p></div>`}).join(''):`<p>Aucune erreur en attente. Chaque question ratée arrivera ici avec son explication, et reviendra jusqu’à ce que tu la tiennes.</p>`);
  if(!L.length)return;
  $('#e1').onclick=()=>run({t:'Mes erreurs',its:L.slice(0,15).map(x=>({...x[1].i}))});
  $('#e2').onclick=()=>copy('Voici mes erreurs d’arabe dans Bayan. Explique-moi les règles que je confonds, puis interroge-moi dessus une question à la fois.\n\n'+L.map(([,e],n)=>`${n+1}. ${e.i.q||''} ${e.i.ar||''} → réponse : ${e.i.k==='o'?e.i.a:e.i.k==='t'?e.i.a.map(x=>e.i.ar.split(' ')[x]).join(' / '):e.i.o[0]} (${e.i.y||''}) ratée ${e.n} fois`).join('\n'))}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Copié')}catch(e){sheet(`<h2 style="margin-bottom:12px">Copie ce texte</h2><textarea readonly rows="10">${esc(t)}</textarea>`);const a=$('#sheet textarea');a.focus();a.select()}}
function paroles(){V.innerHTML=head('Éloquence','#/reviser')+`<p class="soft" style="margin:-6px 0 4px">Essaie de comprendre d’abord, puis touche « Voir le sens ».</p>`+C.par.map((p,i)=>`<section class="par"><div class="l">${p.w.map(w=>`<button data-w="${esc(w[0])}" lang="ar">${w[0]}<small>${esc(w[1])}</small></button>`).join('')}</div><p class="soft sm" style="margin-top:8px">${p.k==='h'?'Hadith, rapporté par '+esc(p.src):esc(p.src)}</p><div class="hid"><p style="margin-top:8px"><b>${esc(p.fr)}</b></p><div class="note">${fmt(p.y)}</div></div><div style="display:flex;gap:8px;margin-top:10px"><button class="btn g" data-o style="min-height:46px">Voir le sens</button><button class="ib" data-l="${i}" aria-label="Écouter">${ic('snd')}</button></div></section>`).join('');
  $$('[data-o]').forEach(b=>b.onclick=()=>{const o=b.closest('.par').classList.toggle('o');b.textContent=o?'Cacher le sens':'Voir le sens'});
  $$('[data-w]').forEach(b=>b.onclick=()=>say(b.dataset.w));$$('[data-l]').forEach(b=>b.onclick=()=>say(C.par[+b.dataset.l].w.map(w=>w[0]).join(' ')))}

/* ---------- écrire au doigt ---------- */
const LT=[['ا','alif'],['ب','bâʾ'],['ت','tâʾ'],['ث','thâʾ'],['ج','jîm'],['ح','ḥâʾ'],['خ','khâʾ'],['د','dâl'],['ذ','dhâl'],['ر','râʾ'],['ز','zây'],['س','sîn'],['ش','shîn'],['ص','ṣâd'],['ض','ḍâd'],['ط','ṭâʾ'],['ظ','ẓâʾ'],['ع','ʿayn'],['غ','ghayn'],['ف','fâʾ'],['ق','qâf'],['ك','kâf'],['ل','lâm'],['م','mîm'],['ن','nûn'],['ه','hâʾ'],['و','wâw'],['ي','yâʾ']];
const FM=[['seule',c=>c],['au début',c=>c+'\u200d'],['au milieu',c=>'\u200d'+c+'\u200d'],['à la fin',c=>'\u200d'+c]];
let wi=0,wf=0,wg=true;
function write(kind){
  const L=kind==='lettres',ws=L?LT:(learned().length?learned():LES[0].voc.map(v=>v[0])).map(k=>[k,VOC[k][1]]);if(wi>=ws.length)wi=0;
  const [c,nm]=ws[wi],nj=L&&NOJ.includes(c);if(nj&&(wf===1||wf===2))wf=0;
  const g=L?FM[wf][1](c):c.replace(/[\u064b-\u0652]/g,'');
  V.innerHTML=head('Écrire','#/reviser')+`<div class="seg"><button data-h="lettres" aria-pressed="${L}">Lettres</button><button data-h="mots" aria-pressed="${!L}">Mes mots</button></div>
  <div class="chips">${ws.map((x,i)=>`<button data-i="${i}" lang="ar" aria-pressed="${i===wi}">${x[0]}</button>`).join('')}</div>
  <p style="text-align:center;font-size:19px"><b>${esc(nm)}</b>${L?`, ${FM[wf][0]}`:''}</p>
  <canvas id="cv" style="display:block;width:100%;height:250px;background:var(--card);border-radius:20px;touch-action:none;margin:10px 0" aria-label="Zone d’écriture"></canvas>
  <p id="wm" aria-live="polite" style="min-height:52px;text-align:center" class="soft">${wg?'Repasse sur le modèle, de droite à gauche.':'De mémoire : trace la forme, puis vérifie.'}</p>
  ${L?`<div class="seg">${FM.map((f,i)=>`<button data-f="${i}" aria-pressed="${i===wf}"${nj&&(i===1||i===2)?' style="opacity:.35"':''}>${f[0]}</button>`).join('')}</div>`:''}
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="btn g" id="wc">Effacer</button><button class="btn g" id="wh">${wg?'Cacher le modèle':'Montrer le modèle'}</button></div><button class="btn" id="wv" style="margin-top:10px">Vérifier mon tracé</button>`;
  const cv=$('#cv'),dpr=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=250;cv.width=W*dpr;cv.height=H*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
  const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();let st=[],cur=null,shown=wg,res=null;
  const glyph=(k,col)=>{k.direction='rtl';k.textAlign='center';k.textBaseline='alphabetic';let fs=L?190:130;k.font=`${fs}px Scheh`;const m=k.measureText(g),w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;if(w>W-50){fs*=(W-50)/w;k.font=`${fs}px Scheh`}const q=k.measureText(g);k.fillStyle=col;k.fillText(g,W/2+(q.actualBoundingBoxLeft-q.actualBoundingBoxRight)/2,H/2+(q.actualBoundingBoxAscent-q.actualBoundingBoxDescent)/2)};
  const ink=(k,lw,col)=>{k.lineWidth=lw;k.lineCap=k.lineJoin='round';k.strokeStyle=col;st.forEach(s=>{k.beginPath();s.forEach((p,i)=>i?k.lineTo(...p):k.moveTo(...p));if(s.length===1)k.lineTo(s[0][0]+.1,s[0][1]);k.stroke()})};
  const draw=()=>{x.clearRect(0,0,W,H);if(shown||res)glyph(x,css(res?'--pale':'--line'));ink(x,9,css(res?(res.ok?'--ok':'--noqta'):'--root'))};
  document.fonts.load('190px Scheh',g).then(draw);draw();
  const pt=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  cv.onpointerdown=e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);if(res){st=[];res=null}cur=[pt(e)];st.push(cur);draw()};cv.onpointermove=e=>{if(cur){cur.push(pt(e));draw()}};cv.onpointerup=cv.onpointercancel=()=>cur=null;
  const off=()=>{const o=document.createElement('canvas');o.width=W;o.height=H;return o.getContext('2d',{willReadFrequently:true})};
  $('#wv').onclick=()=>{if(!st.length)return $('#wm').textContent='Trace d’abord la forme avec ton doigt.';
    const a=off();glyph(a,'#000');const A=a.getImageData(0,0,W,H).data,b=off();ink(b,L?30:22,'#000');const B=b.getImageData(0,0,W,H).data;let t=0,h=0;for(let i=3;i<A.length;i+=4)if(A[i]>120){t++;if(B[i]>60)h++}
    let n=0,ins=0;const R0=L?15:11;st.flat().forEach(([px,py])=>{n++;for(let d=0;d<25;d++){const an=d*2.4,rr=R0*Math.sqrt(d/24),X=Math.round(px+Math.cos(an)*rr),Y=Math.round(py+Math.sin(an)*rr);if(X>=0&&Y>=0&&X<W&&Y<H&&A[(Y*W+X)*4+3]>120){ins++;break}}});
    const cov=h/Math.max(1,t),pre=ins/n,ok=cov>.82&&pre>.8;res={ok};draw();hit(ok);save();
    $('#wm').innerHTML=ok?`<b style="color:var(--ok)">Bien tracé</b><br>Passe à la suivante, ou cache le modèle.`:`<b style="color:var(--noqta)">${cov<=.82?'Il manque une partie':'Ton trait sort de la forme'}</b><br>${cov<=.82?'Regarde les points et la fin de la lettre, puis recommence.':'Va plus lentement, en suivant la courbe.'}`;
    if(ok){const v=$('#wv');v.textContent='Suivante';v.onclick=()=>{if(L){const seq=nj?[0,3]:[0,1,2,3],k=seq.indexOf(wf);if(k<seq.length-1)wf=seq[k+1];else{wf=0;wi=(wi+1)%ws.length}}else wi=(wi+1)%ws.length;write(kind)}}};
  $('#wc').onclick=()=>{st=[];res=null;write(kind)};$('#wh').onclick=()=>{wg=!wg;write(kind)};
  $$('.seg [data-h]').forEach(b=>b.onclick=()=>{wi=wf=0;location.hash='#/ecrire/'+b.dataset.h});$$('[data-f]').forEach(b=>b.onclick=()=>{const f=+b.dataset.f;if(nj&&(f===1||f===2))return toast('Cette lettre ne s’attache jamais à la suivante');wf=f;write(kind)});
  $$('.chips button').forEach(b=>b.onclick=()=>{wi=+b.dataset.i;write(kind)});const ac=$('.chips [aria-pressed=true]');if(ac)$('.chips').scrollLeft=ac.offsetLeft-W/2+30}

/* ---------- progrès ---------- */
function progress(){const t=S.n.ok+S.n.ko,cv=cover(),st=streak();
  V.innerHTML=head('Mes progrès','#/')+`<div class="st"><div><b>${Object.keys(S.done).length} / ${LES.length}</b><span>leçons terminées</span></div><div><b>${learned().length}</b><span>mots dans ta mémoire</span></div><div><b>${cv.toFixed(cv<10?1:0).replace('.',',')} %</b><span>du texte du Coran couvert par ces mots, environ</span></div><div><b>${st}</b><span>jour${st>1?'s':''} d’affilée</span></div><div><b>${t?Math.round(S.n.ok/t*100)+' %':'–'}</b><span>de bonnes réponses</span></div><div><b>${learned().filter(k=>S.srs[k].b>=4).length}</b><span>mots solides (revus après 2 semaines)</span></div></div>
  <h2 style="margin-bottom:10px">Affichage</h2><div class="seg" data-g="theme">${[['auto','Auto'],['light','Clair'],['dark','Nuit']].map(x=>`<button data-x="${x[0]}" aria-pressed="${(S.set.theme||'auto')===x[0]}">${x[1]}</button>`).join('')}</div>
  <div class="seg" data-g="as">${[[.88,'Arabe petit'],[1,'Normal'],[1.18,'Grand']].map(x=>`<button data-x="${x[0]}" aria-pressed="${(S.set.as||1)==x[0]}">${x[1]}</button>`).join('')}</div>
  <h2 style="margin:26px 0 8px">Sauvegarde</h2><p class="soft">Ta progression reste sur ce téléphone. Copie-la de temps en temps dans tes notes.</p><div class="stack"><button class="btn g" id="ex">Copier ma progression</button><button class="btn g" id="im">Restaurer une sauvegarde</button></div>
  <h2 style="margin:26px 0 8px">Sources</h2><p class="soft sm">Texte coranique : <a href="https://tanzil.net" target="_blank" rel="noopener"><u>Tanzil</u></a>. Analyse grammaticale : <a href="https://corpus.quran.com" target="_blank" rel="noopener"><u>Quranic Arabic Corpus</u></a> (Kais Dukes, GPL), via <a href="https://github.com/mustafa0x/quran-morphology" target="_blank" rel="noopener"><u>quran-morphology</u></a>. Conjugaisons : Qutrub, comparées aux verbes du Coran. Récitation : EveryAyah (al-Ḥuṣarî) et quran.com, avec du réseau. Leçons, mot à mot et notes écrits par Claude : fais confirmer un doute par un professeur.</p>`;
  $$('[data-g] button').forEach(b=>b.onclick=()=>{const g=b.parentNode.dataset.g;S.set[g]=g==='as'?+b.dataset.x:b.dataset.x;save();look();progress()});
  $('#ex').onclick=()=>copy(JSON.stringify(S));
  $('#im').onclick=()=>{sheet(`<h2 style="margin-bottom:12px">Colle ta sauvegarde</h2><textarea id="ta" aria-label="Sauvegarde"></textarea><p id="te" class="soft" aria-live="polite" style="min-height:26px"></p><button class="btn" id="ok">Restaurer</button>`);$('#ok').onclick=()=>{try{const o=JSON.parse($('#ta').value);if(!o||typeof o.done!=='object'||typeof o.srs!=='object')throw 0;localStorage.setItem(KEY,JSON.stringify(o));load();look();closeSheet();progress();toast('Progression restaurée')}catch(e){$('#te').textContent='Ce texte n’est pas une sauvegarde de Bayan. Colle-le en entier.'}}}}
function look(){const t=S.set.theme||'auto',d=t==='auto'?matchMedia('(prefers-color-scheme: dark)').matches:t==='dark';document.documentElement.dataset.theme=d?'dark':'light';$('meta[name=theme-color]').content=d?'#111c38':'#edf1f4';document.documentElement.style.setProperty('--as',S.set.as||1)}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>S&&look());

/* ---------- feuille ---------- */
let foc;function sheet(h){foc=document.activeElement;$('#sheetB').innerHTML=h;$('#sheet').hidden=$('#back').hidden=false;$('#sheet').scrollTop=0;$('#sheetX').focus({preventScroll:true})}
function closeSheet(){if($('#sheet').hidden)return;$('#sheet').hidden=$('#back').hidden=true;foc&&foc.focus&&foc.focus({preventScroll:true})}
$('#sheetX').onclick=$('#back').onclick=closeSheet;addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});

(async()=>{load();look();
  try{[C,Q]=await Promise.all(['cours','versets'].map(f=>fetch(`data/${f}.json`).then(r=>{if(!r.ok)throw 0;return r.json()})))}
  catch(e){V.innerHTML='<h1>Le cours n’a pas pu se charger</h1><p style="margin:12px 0">Vérifie ta connexion, puis réessaie.</p><button class="btn" onclick="location.reload()">Réessayer</button>';return}
  C.u.forEach(u=>u.l.forEach(l=>{LES.push(l);LMAP[l.id]=l;l.voc.forEach(v=>{if(!VOC[v[0]])VOC[v[0]]=v})}));
  addEventListener('hashchange',()=>{if(!R)route()});route()})();
