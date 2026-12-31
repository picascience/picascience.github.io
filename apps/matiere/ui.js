import * as s from './sim.js';import {creer,ciel,TEINTES} from './gpu.js';import {SCENES} from './scenes.js';
const $=q=>document.querySelector(q),lire=(k,d)=>{try{return JSON.parse(localStorage.getItem('matiere:'+k))??d}catch{return d}},ecrire=(k,v)=>{try{localStorage.setItem('matiere:'+k,JSON.stringify(v))}catch{}};
const I={gomme:'<path d="m4 15 9-10 7 6-8 9H8z M9 9.500l7 6"/>',chauffer:'<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500.5 1.500 1.500 2 2 2C10 8.500 10.500 5.500 12 3z"/>',refroidir:'<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500"/>',souffler:'<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2 2 0 1 1-2 2"/>',foudre:'<path d="M13 3 6 13h5l-1 8 8-11h-5.500z"/>',exploser:'<path d="m12 3 1.800 5.200L19 5.500l-2.200 5L21 13l-5 1.200L17.500 20 12 16.500 6.500 20 8 14.200 3 13l4.200-2.500L5 5.500l5.200 2.700z"/>',loupe:'<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5.500 5.500"/>'};
const svg=p=>`<svg viewBox="0 0 24 24">${p}</svg>`;
const G={gomme:'Gomme',chauffer:'Chauffer',refroidir:'Refroidir',souffler:'Souffler',foudre:'Foudre',exploser:'Exploser',loupe:'Loupe'};
const FAM=[['Gestes',Object.keys(G)],['Poudres',[s.SABLE,s.TERRE,s.NEIGE,s.SEL,s.CHARBON,s.POUDRE,s.GRAVIER,s.CENDRE]],['Liquides',[s.EAU,s.LAVE,s.LUMA,s.HUILE,s.ACIDE,s.AZOTE,s.METALF,s.VERREF]],['Solides',[s.PIERRE,s.METAL,s.VITRAIL,s.VERRE,s.BOIS,s.GLACE,s.CRISTAL,s.OBSID,s.MUR]],['Végétal',[s.GRAINE,s.PLANTE,s.LICHEN]],['Feu et gaz',[s.FEU,s.GAZ,s.VAPEUR,s.FUMEE]],['Machines',[s.PILE,s.LAMPE,s.SOURCE,s.VIDE,s.TNT,s.ARTIFICE]],['Cosmos',[s.ANTIM,s.TROU]]];
const CARNET=[['roche','Roche née du feu','La lave qui refroidit sous 760° redevient pierre.','Laisse refroidir de la lave.',s.PIERRE],['obsidienne','Obsidienne','Saisie par l\'eau, la lave se fige en verre volcanique noir.','Verse de l\'eau sur la lave.',s.OBSID],['vapeur','Ébullition','À 100°, l\'eau devient vapeur et monte.','Chauffe de l\'eau.',s.VAPEUR],['pluie','Pluie','La vapeur qui refroidit retombe en gouttes.','Laisse la vapeur refroidir en hauteur.',s.EAU],['gel','Gel','Sous 0°, l\'eau devient glace.','Refroidis un bassin.',s.GLACE],['azote','Froid extrême','L\'azote liquide est à −196° : l\'eau gèle à son contact.','Mélange de l\'eau et le liquide le plus froid.',s.AZOTE],['sel','Sel sur la glace','Le sel abaisse le point de fusion : la glace fond même quand il gèle.','Comment dégage-t-on une route gelée ?',s.SEL],['verre','Verre','Vers 1 600°, le sable fond et devient verre en refroidissant.','Chauffe du sable, très longtemps.',s.VERRE],['fulgurite','Fulgurite','La foudre qui frappe le sable y laisse un tube de verre.','Lance un éclair sur une dune.',s.SABLE],['metal','Fonderie','Au-delà de 1 450°, le métal coule.','Chauffe du métal jusqu\'au blanc.',s.METALF],['lave','Retour au magma','Vers 1 200°, la roche elle-même fond.','Chauffe de la pierre.',s.LAVE],['arbre','Arbre','Une graine dans une terre humide devient un arbre.','Terre, eau, graine.',s.PLANTE],['lichen','Lichen lumineux','Il colonise la roche en rampant.','Pose-le sur de la pierre et attends.',s.LICHEN],['cristal','Cristallisation','Un germe de cristal grandit dans l\'eau.','Plonge un cristal dans l\'eau.',s.CRISTAL],['incendie','Incendie','Le bois s\'enflamme à 300° et laisse charbon et cendre.','Approche une flamme du bois.',s.BOIS],['grisou','Coup de grisou','Un nuage de gaz s\'embrase d\'un seul coup.','Un nuage de gaz, une flamme.',s.GAZ],['explosion','Dynamite','L\'onde de choc arrache la roche en gravier.','Fais sauter quelque chose de gros.',s.TNT],['circuit','Circuit','Le courant court dans le métal et allume la lampe.','Pile, métal, lampe.',s.LAMPE],['conduit','L\'eau conduit','Le courant passe aussi par l\'eau.','Remplace un bout de fil par de l\'eau.',s.PILE],['acide','Acide et métal','L\'acide ronge le métal et libère un gaz inflammable.','Verse de l\'acide sur du métal.',s.ACIDE],['artifice','Artifice','La mèche brûle, la charge monte, puis éclate en couleurs.','Allume un artifice par en dessous.',s.ARTIFICE],['annihilation','Annihilation','Matière et antimatière disparaissent en lumière pure.','Laisse l\'antimatière toucher n\'importe quoi.',s.ANTIM],['trou','Horizon','Ce qui tombe dans le trou noir chauffe et brille avant de disparaître.','Nourris un trou noir.',s.TROU]];

// ---- pastilles de matière ----
const hex=h=>[1,3,5].map(o=>parseInt(h.slice(o,o+2),16));
function pastille(cv,t,hue=0){const n=18,o=document.createElement('canvas');o.width=o.height=n;const c=o.getContext('2d'),im=c.createImageData(n,n),m=s.M[t],k=s.teinte.has(t);
  const a=k?hex(TEINTES[hue]):hex(m.c1),b=k?a.map(v=>v*.62):hex(m.c2);let q=t*77+5;const r=()=>(q=(q*16807)%2147483647)/2147483647;
  for(let i=0;i<n*n;i++){const x=i%n,y=i/n|0;let u=r(),v=a.map((p,j)=>p*(1-u)+b[j]*u);
    if(t===s.LAVE||t===s.FEU||t===s.METALF||t===s.VERREF){const w=Math.sin(x*.7+y*.35+Math.sin(y*.8)*1.6)*.5+.5;v=t===s.METALF?[255,205+50*w,130+90*w]:t===s.FEU?[255,110+140*(y/n),30+60*w*(y/n)]:[255,70+130*w,18+40*w*w]}
    if(t===s.VERRE||t===s.VITRAIL||t===s.EAU||t===s.GLACE||t===s.LUMA||t===s.CRISTAL){const w=1.16-(x+y)/n*.34;v=v.map(p=>p*w*(((x-y+30)%11)<2&&t!==s.EAU&&t!==s.LUMA?1.22:1));}
    if(t===s.LAMPE)v=Math.hypot(x-8.5,y-8.5)<5.5?a.map(p=>p*.5+128):[52,58,74];
    if(t===s.PILE)v=x>7&&x<11&&y>3&&y<15||y>7&&y<11&&x>3&&x<15?[60,44,12]:v;
    if(t===s.TROU){const d=Math.hypot(x-8.5,(y-8.5)*1.5);v=d<4?[0,0,0]:d<7?[255-d*12,190-d*10,255]:[16,12,34]}
    if(t===s.ANTIM){const d=Math.hypot(x-8.5,y-8.5);v=[255-d*12,240-d*20,255]}
    if(t===s.SOURCE)v=y>8&&Math.abs(x-8.5)<(17-y)*.8?[255,225,236]:v;if(t===s.VIDE)v=y<10&&y>3&&Math.abs(x-8.5)<(11-y)?[150,130,240]:v;
    if(t===s.ARTIFICE)v=Math.abs(x-8.5)<2&&y>7||Math.abs(Math.hypot(x-8.5,y-5)-3.500)<1?a:[40,44,62];if(t===s.TNT&&y>6&&y<11)v=[245,236,220];
    if(t===s.GRAINE)v=((x*3+y*5)%7<2)?hex(m.c1):[96,68,46];if(t===s.LICHEN&&u<.4)v=[70,240,215];if(t===s.GAZ||t===s.VAPEUR||t===s.FUMEE){const w=Math.sin(x*.5)*Math.cos(y*.45+x*.2)*.25+.6;v=v.map(p=>p*w+14)}
    im.data.set([...v,255],i*4)}
  c.putImageData(im,0,0);const d=cv.getContext('2d');d.imageSmoothingEnabled=false;d.drawImage(o,0,0,cv.width,cv.height)}

// ---- état ----
const cv=$('#cv');let g;try{g=creer(cv)}catch(e){console.error(e)}
if(!g){$('#non').style.display='grid';throw Error('WebGL2 indisponible')}
let sel=lire('sel',s.SABLE),fam=lire('fam',1),hue=lire('hue',4),taille=6,heure=20.6,pause=false,vit=1,son=lire('son',true),dpr=Math.min(2,devicePixelRatio||1),buf,sauteGI=1;
const vus=new Set(lire('vus',[]));

function dims(){const r=$('#monde').getBoundingClientRect(),vis=Math.min(118000,innerWidth>800?130000:108000),cell=Math.sqrt(r.width*r.height/vis);return[Math.max(80,Math.min(620,Math.round(r.width/cell))),Math.max(80,Math.min(620,Math.round(r.height/cell)))]}
function cadre(){const r=$('#monde').getBoundingClientRect();cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr)}
const tournes=new Map();let gestes=0;
function refaire(garde){let o=garde&&s.W?s.snap():null;const[w,h]=dims();if(o&&(w!==s.W||h!==s.H)){const q=tournes.get(w+'x'+h);tournes.set(s.W+'x'+s.H,{o,gestes});if(q&&q.gestes===gestes)o=q.o}if(o&&w===s.W&&h===s.H){cadre();return}s.init(w,h);buf=g.taille(w,h);if(o)s.restore(o);hist.length=0;cadre()}
const hist=[];const memo=()=>{hist.push(s.snap());if(hist.length>12)hist.shift()};
function charge(n){memo();gestes++;s.clear();gravite(0);heure=SCENES[n][2]();$('#heure').value=heure;if(pause)basculePause()}

// ---- palette ----
function choisir(v,clic){if(clic&&v===sel&&s.teinte.has(v)){hue=(hue+1)%8;ecrire('hue',hue);palette();return}
  sel=v;ecrire('sel',v);[...$('#choix').children].forEach(b=>b.classList.toggle('on',b.dataset.v===String(v)));
  if(clic&&s.teinte.has(v))dire('Couleur','Retape la pastille pour en changer.');}
function palette(){const c=$('#choix');c.textContent='';for(const v of FAM[fam][1]){const b=document.createElement('button');b.dataset.v=v;
    if(typeof v==='string')b.innerHTML=`<i>${svg(I[v])}</i>${G[v]}`;else{const k=document.createElement('canvas');k.width=k.height=108;pastille(k,v,hue);b.append(k,s.M[v].nom)}
    b.classList.toggle('on',v===sel);b.onclick=()=>choisir(v,true);c.append(b)}}
FAM.forEach(([n],i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{fam=i;ecrire('fam',i);[...$('#familles').children].forEach((e,j)=>e.classList.toggle('on',j===i));palette();$('#choix').scrollLeft=0;b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})};b.classList.toggle('on',i===fam);$('#familles').append(b)});
palette();

// ---- messages ----
let ti,ta;function dire(a,b){const e=$('#info');e.children[0].textContent=a;e.children[1].textContent=b;e.classList.add('on');clearTimeout(ti);ti=setTimeout(()=>e.classList.remove('on'),2600)}
const compte=()=>$('#nb').textContent=`${vus.size}/${CARNET.length}`;compte();
let ouvert=false;const attente=[];
s.S.onDisc=id=>{if(!ouvert||vus.has(id))return;vus.add(id);ecrire('vus',[...vus]);compte();attente.push(id);if(attente.length===1)annonce()};
function annonce(){const e=CARNET.find(c=>c[0]===attente[0]);if(!e){attente.shift();return}const a=$('#annonce');pastille(a.querySelector('canvas'),e[4],3);a.querySelector('b').textContent=e[1];a.querySelector('span').textContent=e[2];a.classList.add('on');bip();
  clearTimeout(ta);ta=setTimeout(()=>{a.classList.remove('on');setTimeout(()=>{attente.shift();if(attente.length)annonce()},400)},attente.length>2?2200:3800)}

// ---- son : bruits synthétisés, aucune musique ----
let ac,gFeu,gEau,gSif,bruit;
function audio(){if(!son)return;if(ac){if(ac.state!=='running')ac.resume();return}try{ac=new (window.AudioContext||webkitAudioContext)()}catch{return}
  const n=ac.sampleRate*2,b=bruit=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const cr=ac.createBuffer(1,n,ac.sampleRate),e=cr.getChannelData(0);let v=0;for(let i=0;i<n;i++){if(Math.random()<.0009)v=.4+Math.random()*.6;e[i]=d[i]*v+d[i]*.05;v*=.985}
  const voie=(bu,ty,f,q)=>{const x=ac.createBufferSource();x.buffer=bu;x.loop=true;const y=ac.createBiquadFilter();y.type=ty;y.frequency.value=f;y.Q.value=q;const z=ac.createGain();z.gain.value=0;x.connect(y).connect(z).connect(ac.destination);x.start();return z};
  gFeu=voie(cr,'bandpass',1300,.5);gEau=voie(b,'bandpass',620,.7);gSif=voie(b,'highpass',4200,.5)}
function boumSon(r,x){if(!ac||!son)return;const t=ac.currentTime,k=Math.min(1,r/26),a=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();a.buffer=bruit;f.type='lowpass';f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(60,t+.25+k);v.gain.setValueAtTime(.12+.5*k,t);v.gain.exponentialRampToValueAtTime(.001,t+.35+k*1.1);if(p.pan)p.pan.value=x*1.4-.7;a.connect(f).connect(v).connect(p).connect(ac.destination);a.start(t,Math.random());a.stop(t+1.6)}
function bip(){if(!ac||!son)return;const t=ac.currentTime,o=ac.createOscillator(),v=ac.createGain();o.type='sine';o.frequency.setValueAtTime(620,t);o.frequency.exponentialRampToValueAtTime(930,t+.09);v.gain.setValueAtTime(.09,t);v.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+.32)}
function mixe(){const q=s.S.booms;for(let i=0;i<Math.min(3,q.length);i++)boumSon(...q[i]);q.length=0;if(!ac)return;const t=ac.currentTime,k=son&&!pause&&!document.hidden?1:0;
  gFeu.gain.setTargetAtTime(k*Math.min(.5,s.S.feu/500),t,.12);gEau.gain.setTargetAtTime(k*Math.min(.11,s.S.coule/6000),t,.25);gSif.gain.setTargetAtTime(k*Math.min(.09,s.S.siffle/140),t,.1)}

// ---- doigts ----
const doigts=new Map();const pos=e=>{const r=cv.getBoundingClientRect();return[1+(e.clientX-r.left)/r.width*(s.W-2),1+(e.clientY-r.top)/r.height*(s.H-2)]};
cv.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();audio();try{cv.setPointerCapture(e.pointerId)}catch{}const[x,y]=pos(e);if(sel!=='loupe'&&!doigts.size){memo();gestes++}ouvert=true;
  doigts.set(e.pointerId,{x,y,ox:x,oy:y,t:0});if(sel==='foudre')s.foudre(x,1);if(sel==='exploser')s.boom(x,y,8+taille*1.5);applique(doigts.get(e.pointerId))});
cv.addEventListener('pointermove',e=>{const d=doigts.get(e.pointerId);if(!d)return;[d.x,d.y]=pos(e)});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>doigts.delete(e.pointerId));
function applique(d){
  if(sel==='loupe'){const x=Math.max(0,Math.min(s.W-1,d.x|0)),y=Math.max(0,Math.min(s.H-1,d.y|0)),i=y*s.W+x,m=s.M[s.ty[i]]||s.M[0];dire(m.nom,`${Math.round(s.T[i]).toLocaleString('fr-FR')} °C`);return}
  const dx=d.x-d.ox,dy=d.y-d.oy,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/Math.max(1,taille*.5)));
  if(sel==='foudre'){if(++d.t%16===0)s.foudre(d.x,1)}
  else if(sel==='exploser'){}
  else for(let k=1;k<=n;k++){const x=d.ox+dx*k/n,y=d.oy+dy*k/n;if(sel==='gomme')s.pinceau(x,y,taille,0);else if(typeof sel==='string')s.geste(x,y,taille,sel,dx,dy);else s.pinceau(x,y,taille,sel,hue)}
  d.ox=d.x;d.oy=d.y}

// ---- commandes ----
$('#taille').oninput=e=>taille=+e.target.value;$('#heure').oninput=e=>{heure=+e.target.value;const h=heure%24|0,m=(heure%1)*60|0;dire(`${h} h ${String(m).padStart(2,'0')}`,'La lumière suit le soleil.')};
$('#undo').onclick=()=>{const h=hist.pop();if(h)s.restore(h);else dire('Rien à annuler','')};
function basculePause(){pause=!pause;const b=$('#pause');b.classList.toggle('on',pause);b.setAttribute('aria-label',pause?'Reprendre':'Pause');b.innerHTML=svg(pause?'<path d="M8 5v14l11-7z"/>':'<path d="M8.500 5v14M15.500 5v14"/>')}
$('#pause').onclick=basculePause;
let ang=0,incl=false;function gravite(a){ang=a;s.gravity(Math.sin(a),Math.cos(a))}
const mobile=matchMedia('(pointer:coarse)').matches,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let recu=false;function mouv(e){const a=e.accelerationIncludingGravity;if(!incl||!a||a.x==null)return;recu=true;const k=ios?1:-1,o=((screen.orientation&&screen.orientation.angle)||0)*Math.PI/180;let x=a.x*k,y=-a.y*k;const X=x*Math.cos(o)-y*Math.sin(o),Y=x*Math.sin(o)+y*Math.cos(o);if(Math.hypot(X,Y)>1.6)s.gravity(X,Y)}
$('#grav').onclick=async()=>{
  if(mobile&&window.DeviceMotionEvent){
    if(incl){incl=false;removeEventListener('devicemotion',mouv);gravite(0);$('#grav').classList.remove('on');dire('Gravité normale','');return}
    try{if(DeviceMotionEvent.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted')throw 0;
      incl=true;recu=false;addEventListener('devicemotion',mouv);$('#grav').classList.add('on');dire('Incline ton téléphone','Tout coule du côté où tu penches.');
      setTimeout(()=>{if(incl&&!recu){incl=false;$('#grav').classList.remove('on');tourne()}},1200);return}catch{dire('Capteur refusé','La gravité tourne à chaque appui.')}}
  tourne()};
function tourne(){gravite((ang+Math.PI/4)%(Math.PI*2));$('#grav').classList.toggle('on',ang>.01);if(ang<=.01)dire('Gravité normale','');else dire('Gravité tournée',`${Math.round(ang*180/Math.PI)}°`)}
addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||e.target.tagName==='INPUT')return;const a={ArrowDown:0,ArrowRight:Math.PI/2,ArrowUp:Math.PI,ArrowLeft:-Math.PI/2}[e.key];if(a!=null){gravite(a);$('#grav').classList.toggle('on',a!==0);e.preventDefault()}else if(e.key===' '){basculePause();e.preventDefault()}else if(e.key==='z'&&(e.ctrlKey||e.metaKey))$('#undo').click()});

// ---- photo ----
const image=(ty,q,w)=>new Promise(r=>{s.emballe(buf);g.envoie();g.vue(ciel(heure),0,0);if(!w)return cv.toBlob(r,ty,q);const c=document.createElement('canvas');c.width=w;c.height=w;const m=Math.min(cv.width,cv.height);c.getContext('2d').drawImage(cv,(cv.width-m)/2,(cv.height-m)*.62,m,m,0,0,w,w);r(c.toDataURL(ty,q))});
$('#bphoto').onclick=async()=>{const b=await image('image/png'),f=new File([b],'matiere.png',{type:'image/png'});try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='matiere.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);dire('Photo enregistrée','matiere.png')};

// ---- mondes enregistrés (IndexedDB) ----
const base=new Promise((ok,ko)=>{const r=indexedDB.open('matiere',1);r.onupgradeneeded=()=>r.result.createObjectStore('mondes',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});base.catch(()=>{});
const db=async(m,f)=>{const b=await base;return new Promise((ok,ko)=>{const r=f(b.transaction('mondes',m).objectStore('mondes'));r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)})};
const auto=()=>db('readwrite',o=>o.put({id:'auto',heure,...s.snap()})).catch(()=>{});
document.addEventListener('visibilitychange',()=>{if(document.hidden){auto();mixe()}});addEventListener('pagehide',auto);setInterval(()=>ouvert&&!document.hidden&&auto(),20000);
const ouvreD=d=>{d.showModal();d.querySelector('.corps').scrollTop=0};
document.querySelectorAll('dialog').forEach(d=>{d.querySelector('[data-x]').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()})});
$('#bcarnet').onclick=()=>{const c=$('#dcarnet .corps');c.textContent='';for(const[id,n,f,ind,t]of CARNET){const ok=vus.has(id),l=document.createElement('div');l.className='l'+(ok?'':' non');const k=document.createElement('canvas');k.width=k.height=92;if(ok)pastille(k,t,3);const d=document.createElement('div');const b=document.createElement('b'),p=document.createElement('span');b.textContent=ok?n:ind;p.textContent=ok?f:'';d.append(b,p);l.append(k,d);c.append(l)}ouvreD($('#dcarnet'))};
async function mondes(){const d=$('#dmondes'),c=d.querySelector('.corps');c.innerHTML='<div class="g"></div><h3>Vitesse</h3><div class="seg"></div><h3>Bruitages</h3><div class="seg"></div><h3>Mes mondes</h3><button class="gros">Enregistrer ce monde</button><div class="m"></div>';
  SCENES.forEach(([n,t],i)=>{const b=document.createElement('button');b.innerHTML=`<b>${n}</b><span>${t}</span>`;b.onclick=()=>{charge(i);d.close()};c.querySelector('.g').append(b)});
  const seg=(e,o,v,f)=>o.forEach(([n,x])=>{const b=document.createElement('button');b.textContent=n;b.classList.toggle('on',x===v);b.onclick=()=>{f(x);[...e.children].forEach(q=>q.classList.toggle('on',q===b))};e.append(b)});const[v,z]=c.querySelectorAll('.seg');
  seg(v,[['Ralenti',.25],['Normale',1],['Double',2]],vit,x=>vit=x);seg(z,[['Oui',true],['Non',false]],son,x=>{son=x;ecrire('son',x);audio()});
  c.querySelector('.gros').onclick=async()=>{try{const id=Date.now();await db('readwrite',o=>o.put({id,vig:await0,heure,...s.snap()}));await liste()}catch{dire('Enregistrement impossible','Le stockage du navigateur est bloqué.');d.close()}};
  const await0=await image('image/jpeg',.7,92);
  const liste=async()=>{const m=c.querySelector('.m');let t=[];try{t=(await db('readonly',o=>o.getAll())).filter(x=>x.id!=='auto').reverse()}catch{}m.textContent='';for(const x of t){const l=document.createElement('div');l.className='l';const b=document.createElement('button');b.style.cssText='display:flex;gap:12px;align-items:center;flex:1;text-align:left';const im=new Image;im.src=x.vig;im.alt='';const dv=document.createElement('div'),dt=new Date(x.id);dv.innerHTML=`<b>${dt.toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}</b><span>${dt.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</span>`;b.append(im,dv);b.onclick=()=>{memo();gestes++;s.restore(x);heure=x.heure;$('#heure').value=heure;d.close()};
      const q=document.createElement('button');q.className='sup';q.setAttribute('aria-label','Supprimer ce monde');q.innerHTML=svg('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>');let arme=false;q.onclick=async()=>{if(!arme){arme=true;q.textContent='Sûr ?';q.style.color='#ff9a8a';setTimeout(()=>{if(q.isConnected&&arme){arme=false;q.style.color='';q.innerHTML=svg('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>')}},2500);return}await db('readwrite',o=>o.delete(x.id));liste()};l.append(b,q);m.append(l)}};
  await liste();ouvreD(d)}
$('#bmondes').onclick=mondes;

// ---- boucle ----
let der=0,acc=0,im=0,lent=0,moy=16;
function boucle(t){requestAnimationFrame(boucle);const dt=Math.min(60,t-der);der=t;if(document.hidden)return;
  acc=Math.min(acc+dt*vit,50*Math.max(1,vit));let n=0;const deb=performance.now();
  for(const d of doigts.values())applique(d);
  while(acc>=16.2&&n<3){acc-=16.6;if(!pause){s.step()}n++;if(performance.now()-deb>24){acc=0;break}}
  if(acc<0)acc=Math.max(acc,-1);
  mixe();s.emballe(buf);g.envoie();const c=ciel(heure);if(im++%sauteGI===0)g.lumiere(c);g.vue(c,t/1000,pause?0:s.S.shake*.35);
  // s'adapte aux appareils modestes
  moy+=(dt-moy)*.04;if(moy>25&&++lent>120){lent=0;moy=16;if(sauteGI===1)sauteGI=2;else if(dpr>1){dpr=1;cadre()}}else if(moy<=25)lent=0}
refaire(false);
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>refaire(true),180)});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();auto().finally(()=>location.reload())});
let a=null;try{a=await Promise.race([db('readonly',o=>o.get('auto')),new Promise(r=>setTimeout(r,900))])}catch{}
if(a){s.restore(a);heure=a.heure}else{heure=SCENES[0][2]()}$('#heure').value=heure;hist.length=0;
window.__m={s,g,charge,set heure(v){heure=v},get etat(){return{W:s.W,H:s.H,moy,pn:s.pn}},im:()=>im,gele:()=>{pause=true},vus};
requestAnimationFrame(t=>{der=t;boucle(t)});
if(!a)dire('Touche pour verser','Choisis une matière en bas.');
