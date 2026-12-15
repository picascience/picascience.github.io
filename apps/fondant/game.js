(()=>{
const{N,SHAPES,Game,col,spe,CRUST,CRACK,hash}=FD,$=i=>document.getElementById(i),cv=$('cv'),X=cv.getContext('2d');
const TH=[ // nom, prix, fond haut, fond bas, accent, 5 couleurs
['Confiserie',0,'#5a1f40','#1c0a18','#ffb03a',['#ff5470','#ffb52e','#5fd38a','#4cb7ff','#b57bff']],
['Agrumes',300,'#7a3208','#241003','#ffe14a',['#ff6a2b','#ffd028','#a8d82f','#ff8fa0','#fff0b8']],
['Menthe givrée',600,'#0d5a5a','#04191f','#8dffd6',['#2ee6b0','#e9fff8','#3aa7ff','#ffd166','#ff7aa8']],
['Réglisse',1000,'#26262e','#08080b','#ff3d81',['#ff3d81','#00e0c6','#ffe600','#8a5cff','#ff8a1f']],
['Dattes et miel',1500,'#5d3512','#1b0d04','#ffcf6b',['#c8642a','#ffc445','#7fae4e','#f1e0c0','#a94a6b']],
['Lavande',2200,'#453a86','#130f2e','#ffc2f0',['#c8a2ff','#ff9ccf','#7ee0ff','#ffe08a','#7c7bff']],
['Grenade',3000,'#7a0d26','#1f0309','#ffd0b0',['#ff2e4d','#ff9d7a','#ffe2c4','#4fc98f','#c04bd6']],
['Pistache',4000,'#31551f','#0c1a08','#f5ffb0',['#a6e35a','#f4e9c9','#ff8f6b','#57c7b0','#e6c02f']]];
/* ---------- sauvegarde ---------- */
const KEY='fondant:v1';let S={best:0,grains:0,own:[0],th:0,lv:{},snd:1,vib:1,run:null,day:{},done:0,mis:null,tuto:0,tot:{games:0,hits:0,time:0}};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const fmt=n=>Math.round(n).toLocaleString('fr-FR'),today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
/* ---------- missions ---------- */
const MT=[['lines','Casse {n} lignes',20,15],['hits','Fais fondre {n} cases',150,120],['combo','Atteins un combo ×{n}',5,1,1],['multi','Casse 2 lignes d\'un coup, {n} fois',3,2],['specials','Déclenche {n} pouvoirs',3,2],['fevers','Entre {n} fois en ébullition',2,1],['big','Fais fondre {n} cases en un coup',14,2,1],['k','Brise {n} croûtes',8,5],['wins','Réussis {n} niveaux du parcours',2,1],['score','Marque {n} points en une partie',5000,3000,1]];
function newMis(skip){const pool=MT.map((_,i)=>i).filter(i=>!skip.includes(i)),i=pool[Math.random()*pool.length|0],t=MT[i],tier=Math.min(8,S.done/3|0);return{i,n:t[2]+t[3]*tier,v:0,r:60+tier*20}}
if(!S.mis){S.mis=[{i:0,n:15,v:0,r:60},{i:2,n:4,v:0,r:60},{i:3,n:2,v:0,r:60}]}
function track(k,v){S.mis.forEach((m,j)=>{const t=MT[m.i];if(t[0]!=k||m.v>=m.n)return;m.v=t[4]?Math.max(m.v,v):m.v+v;
  if(m.v>=m.n){S.done++;S.grains+=m.r;toast('Mission réussie : +'+m.r+' grains');sfx.win();S.mis[j]=newMis(S.mis.map(a=>a.i))}})}
const misHTML=()=>'<b>Missions</b>'+S.mis.map(m=>`<div class="mi"><div class="l"><span>${MT[m.i][1].replace('{n}',fmt(m.n))}</span><em>${m.r} grains</em></div><div class="b"><i style="width:${Math.min(100,m.v/m.n*100)}%"></i></div></div>`).join('');
let tt;function toast(s){$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),2200)}
/* ---------- sons (bruitages synthétisés, aucune musique) ---------- */
let A,out,noise;function audio(){if(!S.snd)return;if(!A){try{A=new(window.AudioContext||webkitAudioContext)();out=A.createDynamicsCompressor();out.connect(A.destination);noise=A.createBuffer(1,A.sampleRate*.3,A.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){return}}if(A.state!='running')A.resume()}
function tone(f,d,v=.2,t=0,type='sine',f2){if(!A||!S.snd)return;const o=A.createOscillator(),g=A.createGain(),n=A.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+d);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.004);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(out);o.start(n);o.stop(n+d+.02)}
function crack(v,t=0,f=3000,d=.07){if(!A||!S.snd)return;const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain(),n=A.currentTime+t;s.buffer=noise;b.type='bandpass';b.frequency.value=f;b.Q.value=1.2;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(b).connect(g).connect(out);s.start(n,Math.random()*.1,d+.02)}
const sfx={pick(){tone(420,.07,.12,0,'sine',620)},tick(){crack(.12,0,5000,.02)},aim(){tone(900,.06,.07)},bad(){tone(190,.12,.14,0,'triangle',130)},
 drop(n){tone(170,.12,.35,0,'sine',75);crack(.25,0,1400,.05);tone(520+n*25,.06,.08,.01)},
 melt(step,combo,t,big){const f=380*Math.pow(2,(Math.min(combo,14)*1.6+step*1.1)/12);tone(f,.28,.16,t);tone(f*2.76,.12,.05,t);crack(.32,t,2200+step*260,.08);if(big)tone(95,.3,.3,t,'sine',45)},
 crust(t){crack(.5,t,900,.12);tone(140,.1,.2,t,'square',70)},boom(t){tone(130,.4,.45,t,'sine',38);crack(.5,t,600,.2)},
 fever(){tone(160,.7,.22,0,'sawtooth',900);for(let i=0;i<6;i++)crack(.25,i*.09,1500+i*700,.08)},win(){[520,660,880].forEach((f,i)=>{tone(f,.2,.16,i*.08);crack(.1,i*.08,5000,.04)})},
 lost(){tone(300,.25,.12,0,'triangle',150)},end(){tone(260,.7,.25,0,'triangle',70);crack(.3,.1,500,.3)}};
function hap(n=1){if(!S.vib)return;try{if(navigator.vibrate)navigator.vibrate(n>1?[18,30,28]:9);else for(let i=0;i<n;i++)setTimeout(()=>$('hap').click(),i*70)}catch(e){}}
/* ---------- état visuel ---------- */
let W,H,D,c,bx,by,hy,hs,gy,top0,T,G=null,run=false,drag=null,now=0,t0=0,ghosts=[],P=[],O=[],R=[],L=[],pop=new Array(49).fill(0),inn=[0,0,0,0],shake=0,flash=0,freeze=0,shown=0,heatV=0,bgp=0,busy=0,recBeat=0,born=0,played=0,lastLine='',back=[],pal=[];
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
function theme(){T=TH[S.th];const r=document.documentElement.style;r.setProperty('--a',T[2]);r.setProperty('--b',T[3]);r.setProperty('--ac',T[4]);pal=[null,...T[5].map(k=>({k,l:mix(k,'#ffffff',.45),d:mix(k,T[3],.48),m:mix(k,'#ffffff',.2)}))];$('logo').innerHTML=[...'Fondant'].map((l,i)=>`<span style="color:${T[5][i%5]};animation-delay:${-i*.3}s">${l}</span>`).join('')}
function size(){D=Math.min(3,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;const sat=parseFloat(getComputedStyle($('hud')).top)||8;
  top0=sat+92;const free=H-top0-34;c=Math.floor(Math.min(W-24,480,free-170)/N);bx=(W-c*N)/2;const slack=Math.max(0,free-c*N-46-124);by=top0+Math.min(34,slack*.3);gy=by+c*N+14;hs=Math.min(W-16,480);hy=gy+38+Math.min(30,slack*.25);$('hint').style.top=(hy+126)+'px'}
const slotX=i=>(W-hs)/2+hs*(i<3?(i+.5)*.255:.885),slotW=()=>hs*.25,HH=116;
/* ---------- dessin des bonbons ---------- */
function rr(x,y,w,h,r){X.beginPath();X.roundRect(x,y,w,h,r)}
function motif(k,x,y,s){X.beginPath();const r=s*.15;if(k==1)X.arc(x,y,r,0,7);else if(k==2){X.moveTo(x,y-r*1.3);X.lineTo(x+r*1.3,y);X.lineTo(x,y+r*1.3);X.lineTo(x-r*1.3,y)}else if(k==3)X.roundRect(x-r*1.5,y-r*.55,r*3,r*1.1,r*.5);else if(k==4){X.arc(x,y,r*1.2,0,7);X.arc(x,y,r*.6,0,7,true)}else{X.roundRect(x-r*.45,y-r*1.3,r*.9,r*2.6,r*.4);X.roundRect(x-r*1.3,y-r*.45,r*2.6,r*.9,r*.4)}X.fill()}
function cell(x,y,s,v,nb,white=0){ // nb=[haut,droite,bas,gauche] soudés
  const g=s*.035,r=s*.27;let[u,rt,dn,l]=nb;if(v>=64)u=rt=dn=l=0;
  const x0=x+(l?-.8:g),y0=y+(u?-.8:g),w=x+s-(rt?-.8:g)-x0,h=y+s-(dn?-.8:g)-y0,rad=[u||l?0:r,u||rt?0:r,dn||rt?0:r,dn||l?0:r];
  if(v>=64){X.fillStyle='#6b4a35';rr(x0,y0,w,h,r*.6);X.fill();X.fillStyle='#b98a60';rr(x0,y0,w,h-s*.09,r*.6);X.fill();X.fillStyle='#d9b48a';for(const[a,b,q]of[[.28,.3,.07],[.66,.24,.05],[.5,.55,.08],[.24,.66,.05],[.75,.62,.06]]){X.beginPath();X.arc(x+a*s,y+b*s,q*s,0,7);X.fill()}
    if(v==CRACK){X.strokeStyle='#4a2d1d';X.lineWidth=s*.06;X.lineCap='round';X.beginPath();X.moveTo(x+s*.5,y+s*.08);X.lineTo(x+s*.4,y+s*.36);X.lineTo(x+s*.6,y+s*.52);X.lineTo(x+s*.45,y+s*.86);X.moveTo(x+s*.6,y+s*.52);X.lineTo(x+s*.9,y+s*.45);X.stroke()}}
  else{const p=pal[col(v)];if(!dn){X.fillStyle=p.d;rr(x0,y0+s*.4,w,h-s*.4,[0,0,rad[2],rad[3]]);X.fill()}X.fillStyle=p.k;rr(x0,y0,w,h-(dn?0:s*.1),rad);X.fill();
    if(!u){X.fillStyle=p.l;X.globalAlpha*=.75;rr(x0+(l?0:r*.7),y0+s*.07,w-(l?0:r*.7)-(rt?0:r*.7),s*.085,s*.05);X.fill();X.globalAlpha/=.75}
    const sp=spe(v),cx=x+s/2,cy=y+s*.47;if(!sp){X.fillStyle=p.l;X.globalAlpha*=.55;motif(col(v),cx,cy,s);X.globalAlpha/=.55}
    else{const q=1+.1*Math.sin(now/160);X.fillStyle='#fff';X.globalAlpha*=.35;X.beginPath();X.arc(cx,cy,s*.4*q,0,7);X.fill();X.globalAlpha/=.35;X.save();X.translate(cx,cy);X.scale(q*s/40,q*s/40);X.fillStyle='#fff';X.strokeStyle='#fff';X.lineWidth=3.4;X.beginPath();
      if(sp==1){X.arc(0,0,9,0,7);X.stroke();X.beginPath();X.arc(-3,-3,2.6,0,7);X.fill()}else if(sp==2){X.moveTo(3,-12);X.lineTo(-8,2);X.lineTo(-1,2);X.lineTo(-3,12);X.lineTo(8,-2);X.lineTo(1,-2);X.closePath();X.fill()}else{for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?5:12;X.lineTo(Math.sin(a)*q,-Math.cos(a)*q)}X.closePath();X.fill()}X.restore()}}
  if(white){X.globalAlpha*=white;X.fillStyle='#fff';rr(x0,y0,w,h,rad);X.fill();X.globalAlpha/=white}}
const same=(B,i,v)=>{const x=i%N,y=i/N|0,k=col(v),q=j=>k&&col(B[j])==k?1:0;return[y?q(i-N):0,x<N-1?q(i+1):0,y<N-1?q(i+N):0,x?q(i-1):0]};
function piece(p,x,y,s,a=1){const sh=SHAPES[p.k],at=(u,w)=>sh.c.findIndex(q=>q[0]==u&&q[1]==w);X.globalAlpha=a;sh.c.forEach(([u,w],i)=>{const k=col(p.cs[i]),q=(a,b)=>{const j=at(a,b);return j>=0&&col(p.cs[j])==k?1:0};cell(x+u*s,y+w*s,s,p.cs[i],[q(u,w-1),q(u+1,w),q(u,w+1),q(u-1,w)])});X.globalAlpha=1}
/* ---------- particules ---------- */
function burst(x,y,k,n,f=1){for(let i=0;i<n&&P.length<420;i++){const a=Math.random()*6.28,v=(60+Math.random()*260)*f;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120*f,k:Math.random()<.3?mix(k,'#ffffff',.6):k,r:2+Math.random()*c*.11,t:0,l:.45+Math.random()*.5,a:Math.random()*6,w:Math.random()*12-6})}}
const label=(s,x,y,z,k,t=0,l=1)=>L.push({s,x,y,z,k,t:-t,l}),ring=(x,y,r,k,t=0,w=8)=>R.push({x,y,r,k,t:-t,w});
/* ---------- partie ---------- */
const WORDS=['Miam','Croquant !','Délicieux !','Fondant !','Exquis !','Divin goût !','Hors normes !'];WORDS[5]='Irrésistible !';
let curMode,curLv;
function start(mode,lv,resume){audio();curMode=mode;curLv=lv;ghosts=[];P=[];O=[];R=[];L=[];drag=null;busy=0;lastLine='';recBeat=0;played=0;
  if(resume&&S.run){G=new Game(JSON.parse(S.run));if(G.over)return start('inf')}
  else if(mode=='lvl'){const l=FL[lv];G=new Game({mode,B:[...l.b].map(v=>v=='k'?64:v=='f'?65:+v),goals:JSON.parse(JSON.stringify(l.g)),moves:l.m})}
  else if(mode=='day')G=new Game({mode,seed:hash('fondant-jour-'+today()),moves:50});
  else{G=new Game();if(!S.tuto){G.B=[0,0,0,0,0,0,0, 0,0,0,0,0,0,0, 0,0,0,0,0,0,0, 0,0,0,0,0,0,0, 0,2,0,0,0,4,0, 2,2,0,0,0,4,4, 2,2,0,0,0,1,4];G.hand=[{k:4,cs:[2,2,2]},{k:3,cs:[2,2,2]},{k:11,cs:[1,1,1,1]}];hint('Glisse la barre du milieu en bas')}}
  if(mode!='inf'||S.tuto)hint('');
  shown=G.score;heatV=0;inn=[now,now+60,now+120,now+180];G.B.forEach((v,i)=>pop[i]=v?now+(i%N+(i/N|0))*22:0);show(null);run=true;hud();keep()}
const hint=s=>{$('hint').textContent=s;$('hint').style.display=s?'block':'none'};
function keep(){if(G.mode=='inf'){S.run=G.over?null:G.save()}save()}
function hud(){const inf=G.mode=='inf';$('rec').innerHTML=inf?'Record<b>'+fmt(Math.max(S.best,G.score))+'</b>':'Coups<b style="font-size:24px">'+G.moves+'</b>';
  $('sub').innerHTML=inf?`Étage ${G.lv}<div class="bar"><i style="width:${Math.min(100,G.lvMelt/G.need()*100)}%"></i></div>`:G.goals?G.goals.map(g=>`<div class="g ${g.n<=0?'ok':''}"><i style="background:${g.t=='c'?pal[g.c].k:'#b98a60'}"></i>${g.n>0?g.n:'✓'}</div>`).join(''):'Défi du jour'+(S.day[today()]?' · meilleur '+fmt(S.day[today()]):'')}
function center(i){return[bx+(i%N+.5)*c,by+((i/N|0)+.5)*c]}
function act(slot,x,y){const p=slot==3?G.pocket:G.hand[slot],h0=G.hand.slice(),ev=G.place(slot,x,y);G.hand.forEach((q,i)=>{if(q!=h0[i])inn[i]=now+90});
  sfx.drop(p.cs.length);hap();ev.cells.forEach((i,j)=>{pop[i]=now+j*14});const m=ev.cells.reduce((a,i)=>{const q=center(i);return[a[0]+q[0]/ev.cells.length,a[1]+q[1]/ev.cells.length]},[0,0]);
  S.tot.hits+=ev.hits.length;play(ev,m);
  if(ev.lines){const n=ev.hits.length;hint('');if(!S.tuto){S.tuto=1;hint('La couleur collée a fondu avec !');setTimeout(()=>hint(''),3200)}
    track('lines',ev.lines);track('hits',n);track('combo',ev.combo);if(ev.lines>1)track('multi',1);track('specials',ev.specials);track('big',n);track('k',ev.hits.filter(h=>h.v==CRACK).length);
    const q=Math.min(6,(n>=10)+(n>=16)+(n>=24)+(ev.lines-1)+(ev.specials>0)+(ev.combo>6));
    const lx=Math.max(120,Math.min(W-120,m[0])),ly=Math.max(by+50,m[1]-10);label('+'+fmt(ev.gain),lx,ly,26+Math.min(22,n),'#fff',.08);
    const wy=ly>by+c*3.5?by+c*1.2:by+c*4.9;if(q)label(WORDS[q],W/2,wy,34+q*3,T[4],.16,1.2);if(ev.combo>1)label('Combo ×'+ev.combo,W/2,wy+c*.95,22+Math.min(18,ev.combo*2),'#fff',.24);
    if(q>2)hap(2);if(q>3)freeze=70}
  else label('+'+ev.gain,m[0],m[1],17,'#ffffffb0',0,.6);
  if(ev.lost){sfx.lost();label('Combo perdu',W/2,gy-20,16,'#ffffffa0',0,.8)}
  if(ev.clear){label('Table rase !',W/2,by+c*3.5,46,'#fff',.55,1.3);flash=1;sfx.win()}
  if(ev.fever){track('fevers',1);const g1=G;setTimeout(()=>{if(G!=g1)return;sfx.fever();flash=1;shake=12;label('ÉBULLITION',W/2,by+c*3.5,48,T[4],0,1.6);for(let i=0;i<7;i++)burst(bx+(i+.5)*c,gy,T[5][i%5],9,1.5)},ev.clear?1500:700)}
  if(ev.levelUp){const g2=G;setTimeout(()=>{if(G!=g2)return;label('Étage '+ev.levelUp,W/2,by+c*5.5,32,'#fff',0,1.4);sfx.win();ring(W/2,by+c*3.5,c*5,T[4],0,14)},ev.fever||ev.clear?2200:1100)}
  if(ev.crust!=null){pop[ev.crust]=now+260;sfx.crust(.26)}
  if(G.mode=='inf'&&S.best>0&&G.score>S.best&&!recBeat){recBeat=1;setTimeout(()=>{toast('Nouveau record !');sfx.win()},900);for(let i=0;i<40;i++)burst(Math.random()*W,by,T[5][i%5],1,1.4)}
  after(ev)}
function play(ev,m){const md=Math.max(1,...ev.hits.map(h=>h.d)),st=Math.min(44,480/md),seen={};
  ev.hits.forEach(h=>{const t=.07+h.d*st/1000;ghosts.push({...h,B:ev.before,t:now+t*1000});const sp=spe(h.v);if(sp)sfx.boom(t);if(h.v>=64)sfx.crust(t);if(!seen[h.d]){seen[h.d]=1;sfx.melt(h.d,G.combo,t,h.d==0)}})}
function after(ev){hud();keep();
  if(ev.end=='breath'){busy=1;setTimeout(()=>{label('Souffle !',W/2,by+c*3,52,'#fff',0,1.5);flash=1;shake=16;sfx.boom(0);sfx.fever();hap(3);const e=G.useBreath();play(e,[W/2,by]);busy=0;after(e)},1000)}
  else if(ev.end){busy=1;setTimeout(()=>finish(ev.end),ev.end=='win'?1100:1300);if(ev.end!='win'){sfx.end()}}}
function finish(why){run=false;S.tot.games++;S.tot.time+=played;const sc=G.score,win=why=='win';let gain=Math.min(150,10+(sc/250|0)),t='',m='',d='',b='Rejouer';track('score',sc);
  if(G.mode=='inf'){const r=sc>S.best,o=S.best;if(r)S.best=sc;t='Plus de place';m=r?'Nouveau record !':sc>o*.8?'À '+fmt(o-sc)+' points du record':'Record : '+fmt(o);S.run=null}
  else if(G.mode=='day'){const k=today(),o=S.day[k]||0;if(sc>o)S.day={[k]:sc};t='Défi terminé';m=sc>o?'Ton meilleur score du jour':'Meilleur du jour : '+fmt(o)}
  else if(win){const l=FL[curLv].m,s=G.moves>=l*.4?3:G.moves>=l*.18?2:1,o=S.lv[curLv]||0;S.lv[curLv]=Math.max(o,s);gain=o?8:20+s*10;t='Niveau '+(curLv+1)+' réussi';m='★'.repeat(s)+'☆'.repeat(3-s);track('wins',1);b=FL[curLv+1]?'Niveau suivant':'Parcours'}
  else{t=why=='moves'?'Plus de coups':'Plus de place';const g=G.goals.filter(g=>g.n>0).reduce((a,g)=>a+g.n,0);m='Il restait '+g+' case'+(g>1?'s':'');gain=3}
  S.grains+=gain;save();$('et').textContent=t;$('em').textContent=m;$('ag').textContent=b;
  const mn=Math.round(played/60);$('ed').innerHTML=`<div class="row"><span>Combo max <b>×${G.stats.maxCombo}</b></span><span>Cases <b>${G.melted}</b></span><span>Grains <b>+${gain}</b></span></div><p class="mut" style="margin-top:6px">Partie de ${mn<1?"moins d'une minute":mn+' min'}</p>`+misHTML();
  $('ag').onclick=()=>{if(win&&!FL[curLv+1])return levels();start(curMode,win?curLv+1:curLv)};show('end');
  const t1=performance.now();(function f(){const k=Math.min(1,(performance.now()-t1)/700);$('fs').textContent=fmt(sc*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})();if(win||m[0]=='N')sfx.win()}
/* ---------- glisser ---------- */
const slotAt=(x,y)=>{if(y<hy-14||y>hy+HH+30)return -1;for(let i=0;i<4;i++)if(Math.abs(x-slotX(i))<slotW()/2)return i;return -1};
function target(){const d=drag,s=SHAPES[d.p.k],px=(d.x+(d.x-d.x0)*.08-s.w*c/2-bx)/c,py=(d.y-(d.y0-d.y)*.22-d.lift-s.h*c-by)/c;d.px=bx+px*c;d.py=by+py*c;let b=null,bd=1.15;
  for(let y=Math.floor(py)-1;y<=py+2;y++)for(let x=Math.floor(px)-1;x<=px+2;x++){const q=Math.hypot(x-px,y-py);if(q<bd&&G.can(d.p,x,y)){bd=q;b=[x,y]}}
  const k=b&&b.join();if(k!=d.k){d.k=k;d.at=b;d.pv=b?G.preview(d.p,...b):null;if(b){if(d.pv.lines.length){sfx.aim();hap()}else sfx.tick()}}}
cv.addEventListener('pointerdown',e=>{audio();if(!run||busy||drag||G.over)return;const i=slotAt(e.clientX,e.clientY);if(i<0)return;const p=i==3?G.pocket:G.hand[i];if(!p)return;
  drag={id:e.pointerId,i,p,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,lift:e.pointerType=='mouse'?10:58,g:0,k:null};try{cv.setPointerCapture(e.pointerId)}catch(_){}sfx.pick();hap();target()});
cv.addEventListener('pointermove',e=>{if(drag&&e.pointerId==drag.id){drag.x=e.clientX;drag.y=e.clientY;target()}});
function up(e,cancel){if(!drag||e.pointerId!=drag.id)return;const d=drag;drag=null;if(cancel||!run||busy)return;
  if(d.i<3&&slotAt(d.x,d.y)==3){const h=G.hand.slice(),end=G.stash(d.i);G.hand.forEach((q,i)=>{if(q!=h[i])inn[i]=now});inn[3]=now;sfx.drop(1);hap();after({end});return}
  if(d.at)act(d.i,...d.at);else{inn[d.i]=now-60;if(d.y<hy-20)sfx.bad()}}
cv.addEventListener('pointerup',e=>up(e));cv.addEventListener('pointercancel',e=>up(e,1));
/* ---------- boucle ---------- */
const ease=t=>t<=0?0:t>=1?1:1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2);
function frame(ts){requestAnimationFrame(frame);let dt=Math.min(.05,(ts-t0)/1000||0);t0=ts;if(document.hidden)return;if(freeze>0){freeze-=dt*1000;dt*=.12}now+=dt*1000;if(run&&!document.querySelector('.scr.on'))played+=dt;draw(dt)}
function draw(dt){X.setTransform(D,0,0,D,0,0);const f=G&&run&&G.fever>0;bgp+=((f?1:0)-bgp)*dt*3;const gr=X.createLinearGradient(0,0,0,H);gr.addColorStop(0,bgp>.02?mix(T[2],T[4],bgp*.28):T[2]);gr.addColorStop(1,T[3]);X.fillStyle=gr;X.fillRect(0,0,W,H);
  while(back.length<16)back.push({x:Math.random(),y:Math.random(),r:12+Math.random()*46,k:Math.random()*5|0,v:.012+Math.random()*.03});
  const sp=1+(G&&run?Math.min(G.combo,10)*.5:0)+bgp*5;for(const b of back){b.y-=b.v*dt*sp;if(b.y<-.1){b.y=1.1;b.x=Math.random()}X.globalAlpha=.1;X.fillStyle=T[5][b.k];X.beginPath();X.arc(b.x*W+Math.sin(now/1600+b.r)*9,b.y*H,b.r,0,7);X.fill()}X.globalAlpha=1;
  if(!G||!$('hud').classList.contains('on'))return;
  shake*=Math.pow(.002,dt);X.save();if(shake>.3)X.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  const B=G.B,bw=c*N;X.fillStyle=mix(T[3],'#000000',.25);rr(bx-7,by-7,bw+14,bw+14,c*.36);X.fill();if(bgp>.02){X.globalAlpha=bgp*(.7+.3*Math.sin(now/120));X.strokeStyle=T[4];X.lineWidth=4;X.stroke();X.globalAlpha=1}
  X.fillStyle='#ffffff0f';for(let i=0;i<49;i++){rr(bx+i%N*c+c*.05,by+(i/N|0)*c+c*.05,c*.9,c*.9,c*.24);X.fill()}
  if(G.drop>=0&&!B[G.drop]){const[x,y]=center(G.drop);X.globalAlpha=.35+.25*Math.sin(now/150);X.strokeStyle='#e8b888';X.lineWidth=3;X.setLineDash([6,5]);rr(x-c*.4,y-c*.4,c*.8,c*.8,c*.2);X.stroke();X.setLineDash([]);X.globalAlpha=1}
  const hot=new Set(),pv=drag&&drag.pv;if(pv)pv.hits.forEach(h=>hot.add(h.i));const pl=.28+.2*Math.sin(now/90);
  const dead=G.over&&!G.won?.35:0;
  for(let i=0;i<49;i++){const v=B[i];if(!v)continue;const t=(now-pop[i])/200,s=t<0?0:t<1?ease(t):1;if(!s)continue;const x=bx+i%N*c,y=by+(i/N|0)*c;X.globalAlpha=1-dead;
    if(s!=1){X.save();X.translate(x+c/2,y+c/2);X.scale(s*(1+.15*(1-t)),s);cell(-c/2,-c/2,c,v,same(B,i,v));X.restore()}else cell(x,y,c,v,same(B,i,v),hot.has(i)?pl:0)}X.globalAlpha=1;
  if(drag&&drag.at){const[x,y]=drag.at,s=SHAPES[drag.p.k];piece(drag.p,bx+x*c,by+y*c,c,.5);if(pv.lines.length){X.globalAlpha=pl;X.fillStyle='#fff';s.c.forEach(([a,b])=>{rr(bx+(x+a)*c+2,by+(y+b)*c+2,c-4,c-4,c*.25);X.fill()});X.globalAlpha=1}}
  ghosts=ghosts.filter(g=>{const[x,y]=center(g.i);if(now<g.t){const k=Math.max(0,1-(g.t-now)/90);cell(x-c/2,y-c/2,c,g.v,same(g.B,g.i,g.v),k);return true}
    const k=g.v>=64?'#d9b48a':pal[col(g.v)].k,s=spe(g.v);burst(x,y,k,s?16:6,s?1.5:1);if(g.v<64){O.push({x,y,k,t:0,vx:(Math.random()-.5)*500,vy:-Math.random()*300});for(let i=0;i<2&&P.length<420;i++)P.push({x:x+(Math.random()-.5)*c*.6,y,vx:0,vy:20,k,r:c*.1,t:0,l:.8,a:0,w:0,drip:1})}
    ring(x,y,s?c*2.4:c*.85,s?'#fff':k,0,s?12:5);shake=Math.min(14,shake+(s?7:.7));return false});
  R=R.filter(r=>{r.t+=dt*2.6;if(r.t<0)return true;const k=1-Math.pow(1-Math.min(1,r.t),3);X.globalAlpha=1-k;X.strokeStyle=r.k;X.lineWidth=r.w*(1-k)+.5;X.beginPath();X.arc(r.x,r.y,r.r*k,0,7);X.stroke();return r.t<1});X.globalAlpha=1;
  // jauge + combo
  const gw=bw*.68,lv=G.mode!='lvl';if(lv){heatV+=((f?G.fever/8:G.heat/70)-heatV)*Math.min(1,dt*7);X.fillStyle='#0006';rr(bx,gy,gw,18,9);X.fill();if(heatV>.02){X.fillStyle=T[4];rr(bx,gy,Math.max(18,gw*Math.min(1,heatV)),18,9);X.fill();X.fillStyle='#ffffff66';rr(bx+8,gy+3,Math.max(2,gw*Math.min(1,heatV)-16),4,2);X.fill()}
    X.font='800 11px ui-rounded,system-ui';X.textAlign='left';X.textBaseline='middle';X.lineWidth=3;X.lineJoin='round';X.strokeStyle=T[3];X.fillStyle='#fff';const gt=f?'ÉBULLITION ×2 · '+G.fever:'Ébullition'+(G.breath?' · Souffle prêt':'');X.strokeText(gt,bx+11,gy+10);X.fillText(gt,bx+11,gy+10)}
  X.textAlign='right';X.textBaseline='middle';X.font='900 25px ui-rounded,system-ui';X.fillStyle=G.combo?T[4]:'#ffffff40';X.fillText('×'+Math.min(12,Math.max(1,G.combo+1))*(f?2:1),bx+bw-24,gy+10);for(let i=0;i<2;i++){X.globalAlpha=G.combo&&i<G.patience?1:.2;X.beginPath();X.arc(bx+bw-8,gy+16-i*12,4,0,7);X.fill()}X.globalAlpha=1;
  X.restore();
  // main + poche
  for(let i=0;i<4;i++){const p=i==3?G.pocket:G.hand[i],x=slotX(i),y=hy+HH/2;if(i==3){const ov=drag&&drag.i<3&&slotAt(drag.x,drag.y)==3;X.strokeStyle=ov?T[4]:'#ffffff45';X.fillStyle=ov?'#ffffff25':'#ffffff0a';X.lineWidth=2;X.setLineDash([7,6]);rr(x-slotW()*.44,hy+6,slotW()*.88,HH-12,20);X.fill();X.stroke();X.setLineDash([]);if(!p){X.fillStyle='#ffffff70';X.font='700 12px ui-rounded,system-ui';X.textAlign='center';X.fillText('Poche',x,y)}}
    if(!p||drag&&drag.i==i)continue;const t=(now-inn[i])/260,q=ease(t);if(q<=0)continue;const s=SHAPES[p.k],z=Math.min(28,slotW()*.84/s.w,(HH-8)/s.h)*q,fit=G.over||FD.anyFit(B,s);piece(p,x-s.w*z/2,y-s.h*z/2,z,fit?1:.32)}
  // orbes vers la jauge
  O=O.filter(o=>{o.t+=dt;const k=Math.min(1,o.t/.65),tx=lv?bx+gw*Math.min(1,heatV):W/2,ty=lv?gy+9:top0-20;o.x+=o.vx*dt*(1-k);o.y+=o.vy*dt*(1-k);const e=k*k*k,x=o.x+(tx-o.x)*e,y=o.y+(ty-o.y)*e;X.fillStyle=o.k;X.beginPath();X.arc(x,y,c*.1,0,7);X.fill();X.fillStyle='#ffffffb0';X.beginPath();X.arc(x-1,y-1,c*.04,0,7);X.fill();return k<1});
  P=P.filter(p=>{p.t+=dt;p.vy+=(p.drip?420:900)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;const k=1-p.t/p.l;if(k<=0)return false;X.globalAlpha=Math.min(1,k*2);X.fillStyle=p.k;if(p.drip){rr(p.x-p.r/2,p.y-p.vy*.05,p.r,p.r+p.vy*.05,p.r/2);X.fill()}else{X.save();X.translate(p.x,p.y);X.rotate(p.a);X.fillRect(-p.r*k,-p.r*k,p.r*2*k,p.r*1.5*k);X.restore()}return true});X.globalAlpha=1;
  if(drag){const s=SHAPES[drag.p.k];drag.g=Math.min(1,drag.g+dt*9);const z=c*(.45+.55*ease(drag.g));X.globalAlpha=1;X.shadowColor='#0008';piece(drag.p,drag.px+(s.w*(c-z))/2,drag.py+s.h*(c-z),z*.97,drag.at?.82:.95)}
  X.textAlign='center';X.textBaseline='middle';L=L.filter(l=>{l.t+=dt;if(l.t<0)return true;const k=l.t/l.l;if(k>=1)return false;const s=ease(l.t/.22);X.save();X.globalAlpha=k>.7?(1-k)/.3:1;X.translate(l.x,l.y-k*26);X.scale(s,s);X.font=`900 ${l.z}px ui-rounded,"SF Pro Rounded",system-ui`;const w=X.measureText(l.s).width;if(w>W-30)X.scale((W-30)/w,(W-30)/w);X.lineJoin='round';X.lineWidth=l.z*.2;X.strokeStyle=T[3];X.strokeText(l.s,0,0);X.fillStyle=l.k;X.fillText(l.s,0,0);X.restore();return true});
  if(flash>.01){X.globalAlpha=flash*.45;X.fillStyle='#fff';X.fillRect(0,0,W,H);X.globalAlpha=1;flash*=Math.pow(.004,dt)}
  if(Math.abs(shown-G.score)>.5){shown+=(G.score-shown)*Math.min(1,dt*9);$('score').style.transform=`scale(${1+Math.min(.18,(G.score-shown)/900)})`}else shown=G.score;const t=fmt(shown);if(t!=lastLine){lastLine=t;$('score').textContent=t;$('score').style.fontSize=t.length>7?'34px':'44px'}}
/* ---------- écrans ---------- */
function show(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id==id));$('hud').classList.toggle('on',!id||id=='pz'||id=='end')}
function home(){run=false;G=null;hint('');const st=Object.keys(S.lv).length;$('play').innerHTML=S.run?'Continuer<small>'+fmt(JSON.parse(S.run).score)+' points en cours</small>':'Jouer'+(S.best?'<small>Record '+fmt(S.best)+'</small>':'');$('bl').innerHTML='Parcours<small>'+st+' / '+FL.length+' niveaux</small>';$('bd').innerHTML='Défi du jour<small>'+(S.day[today()]?fmt(S.day[today()])+' points':'50 coups, même départ')+'</small>';$('mis').innerHTML=misHTML();opts();show('home')}
function opts(){$('bs').textContent=S.snd?'Son activé':'Son coupé';$('snd').textContent=S.snd?'Son activé':'Son coupé';$('vib').textContent=S.vib?'Vibrations oui':'Vibrations non'}
function levels(){const n=Object.keys(S.lv).length;$('st').textContent='★ '+Object.values(S.lv).reduce((a,b)=>a+b,0);$('grid').innerHTML=FL.map((_,i)=>`<button data-l="${i}" class="${i>n?'lock':i==n?'cur':''}">${i+1}<small>${'★'.repeat(S.lv[i]||0)}</small></button>`).join('');run=false;G=null;show('levels');const q=document.querySelector('#grid .cur');q&&q.scrollIntoView({block:'center'})}
$('grid').onclick=e=>{const b=e.target.closest('[data-l]');if(b&&!b.classList.contains('lock'))start('lvl',+b.dataset.l)};
function themes(){$('gr').textContent=fmt(S.grains)+' grains';$('tl').innerHTML=TH.map((t,i)=>`<button class="th ${i==S.th?'on':''}" data-t="${i}" style="background:linear-gradient(120deg,${t[2]},${t[3]})"><span class="d">${t[5].map(k=>`<i style="background:${k}"></i>`).join('')}</span>${t[0]}<em>${i==S.th?'Choisie':S.own.includes(i)?'':fmt(t[1])}</em></button>`).join('');show('themes')}
$('tl').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const i=+b.dataset.t;if(!S.own.includes(i)){if(S.grains<TH[i][1])return toast('Il te manque '+fmt(TH[i][1]-S.grains)+' grains');S.grains-=TH[i][1];S.own.push(i);audio();sfx.win()}S.th=i;save();theme();themes()};
$('play').onclick=()=>start('inf',0,!!S.run);$('bl').onclick=levels;$('bd').onclick=()=>start('day');$('bt').onclick=themes;$('bh').onclick=()=>show('rules');
$('bs').onclick=$('snd').onclick=()=>{S.snd^=1;save();opts();audio();sfx.pick()};$('vib').onclick=()=>{S.vib^=1;save();opts();hap()};
document.querySelectorAll('[data-home]').forEach(b=>b.onclick=home);$('eh').onclick=home;$('qt').onclick=home;
$('pause').onclick=()=>{if(!busy&&run){opts();drag=null;show('pz')}};$('res').onclick=()=>show(null);$('re').onclick=()=>start(curMode,curLv);
addEventListener('resize',size);document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G&&run)keep();drag=null}});document.addEventListener('gesturestart',e=>e.preventDefault());
theme();size();home();requestAnimationFrame(frame);
window.__f={get G(){return G},get S(){return S},geo:()=>({c,bx,by,hy,slotX:[0,1,2,3].map(slotX),HH}),act,start,busy:()=>busy};
})();
