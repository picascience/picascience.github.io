/* Fondant — moteur pur (sans affichage), utilisé par le jeu et par les simulations.
   Case : 0 vide · 1..5 couleur · +8 bulle · +16 éclair · +24 prisme · 64 croûte · 65 croûte fêlée */
(function(root){
const N=7, NN=49, CRUST=64, CRACK=65, COLORS=5;
let SPREAD=2,K=1.3; // portée de la fonte par couleur
const col=v=>v>=64?0:v&7, spe=v=>v>=64?0:v>>3;
const RAW=[ // [dessin, poids facile, poids difficile]
 ['#',3,3],['##',6,4],['#/#',6,4],['###',8,6],['#/#/#',8,6],['####',4,5],['#/#/#/#',4,5],
 ['##/#.',5,4],['##/.#',5,4],['#./##',5,4],['.#/##',5,4],['##/##',9,7],
 ['###/#..',3,4],['###/..#',3,4],['#../###',3,4],['..#/###',3,4],['##/#./#.',3,4],['##/.#/.#',3,4],['#./#./##',3,4],['.#/.#/##',3,4],
 ['###/.#.',3,4],['.#./###',3,4],['#./##/#.',3,4],['.#/##/.#',3,4],
 ['##./.##',1,3],['.##/##.',1,3],['#./##/.#',1,3],['.#/##/#.',1,3],
 ['###/###',3,4],['##/##/##',3,4],['###/###/###',1,3],
 ['###/#../#..',1,3],['###/..#/..#',1,3],['#../#../###',1,3],['..#/..#/###',1,3],['.#./###/.#.',0,2],['#####',1,2],['#/#/#/#/#',1,2]];
const SHAPES=RAW.map(([s,a,b])=>{const r=s.split('/'),c=[];r.forEach((l,y)=>[...l].forEach((ch,x)=>ch=='#'&&c.push([x,y])));
  return{c,w:r[0].length,h:r.length,a,b}});
function fits(B,sh,x,y){if(x<0||y<0||x+sh.w>N||y+sh.h>N)return false;
  for(const[a,b]of sh.c)if(B[(y+b)*N+x+a])return false;return true}
function anyFit(B,sh){for(let y=0;y<=N-sh.h;y++)for(let x=0;x<=N-sh.w;x++)if(fits(B,sh,x,y))return true;return false}
function fullLines(B){const L=[];for(let k=0;k<N;k++){let r=1,c=1;for(let j=0;j<N;j++){if(!B[k*N+j])r=0;if(!B[j*N+k])c=0}
  if(r)L.push(k);if(c)L.push(N+k)}return L}
function near(i,f){const x=i%N,y=i/N|0;if(x)f(i-1);if(x<N-1)f(i+1);if(y)f(i-N);if(y<N-1)f(i+N)}
/* Fait fondre : lignes pleines → couleurs collées → pouvoirs en chaîne. Modifie B. origin = case d'où part l'onde. */
function resolve(B,origin){
  const lines=fullLines(B);if(!lines.length)return{lines,hits:[],specials:0};
  return burn(B,lines,origin)}
function burn(B,lines,origin,extra){
  const seen=new Uint8Array(NN),hits=[];let q=[];
  const ox=origin%N,oy=origin/N|0;
  const add=(i,d,spread)=>{if(!seen[i]&&B[i]){seen[i]=1;q.push({i,d,spread})}};
  for(const l of lines)for(let j=0;j<N;j++){const i=l<N?l*N+j:j*N+l-N;add(i,Math.abs(i%N-ox)+Math.abs((i/N|0)-oy),SPREAD)}
  (extra||[]).forEach(i=>add(i,0,0));
  let specials=0;
  while(q.length){q.sort((a,b)=>a.d-b.d);const{i,d,spread}=q.shift(),v=B[i],c=col(v),s=spe(v);
    hits.push({i,d,v});
    if(v>=64)continue;
    if(spread)near(i,j=>{if(col(B[j])===c)add(j,d+1,spread-1)});
    if(s){specials++;const x=i%N,y=i/N|0;
      if(s==1)for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(x+a>=0&&x+a<N&&y+b>=0&&y+b<N)add(i+b*N+a,d+1,0)}
      if(s==2)for(let j=0;j<N;j++){add(y*N+j,d+1+Math.abs(j-x),0);add(j*N+x,d+1+Math.abs(j-y),0)}
      if(s==3)for(let j=0;j<NN;j++)if(col(B[j])===c)add(j,d+2,0)}}
  for(const h of hits)B[h.i]=h.v===CRUST?CRACK:0;
  return{lines,hits,specials}}
function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}

class Game{
  constructor(o={}){Object.assign(this,{mode:'inf',B:new Array(NN).fill(0),hand:[null,null,null],pocket:null,score:0,combo:0,patience:0,
    best:0,melted:0,lv:1,lvMelt:0,heat:0,fever:0,breath:0,placed:0,next:[],drop:-1,dropIn:0,gift:0,over:false,won:false,moves:0,goals:null,
    seed:(Math.random()*4294967296)>>>0,stats:{lines:0,maxCombo:0,maxLines:0,clears:0,fevers:0,specials:0}},o);
    if(!this.hand[0]&&!o.hand)this.fill()}
  rnd(){let t=this.seed=(this.seed+0x6D2B79F5)>>>0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
  hard(){return this.mode=='inf'?Math.min(1,(this.lv-1)/8):.35}
  help(){return this.mode=='day'?0:this.mode=='lvl'?.3:this.fever?.9:Math.max(0,.62-.08*this.lv)}
  pick(filter){const h=this.hard();let t=0;const w=SHAPES.map((s,i)=>{const p=filter&&!filter(s)?0:s.a*(1-h)+s.b*h;t+=p;return p});
    if(!t)return -1;let r=this.rnd()*t;for(let i=0;i<w.length;i++)if((r-=w[i])<0)return i;return 0}
  lineMakers(){const B=this.B,out=new Set();SHAPES.forEach((s,k)=>{for(let y=0;y<=N-s.h;y++)for(let x=0;x<=N-s.w;x++)if(fits(B,s,x,y)){
    for(const[a,b]of s.c)B[(y+b)*N+x+a]=1;const f=fullLines(B).length;for(const[a,b]of s.c)B[(y+b)*N+x+a]=0;if(f){out.add(s);return}}});return out}
  deal(){let k=-1;
    if(this.rnd()<this.help()){const m=this.lineMakers();if(m.size)k=this.pick(s=>m.has(s))}
    if(k<0&&this.mode!='day'&&!this.hand.some(p=>p&&anyFit(this.B,SHAPES[p.k])))k=this.rnd()<1-.75*this.hard()?this.pick(s=>anyFit(this.B,s)):-1;
    if(k<0)k=this.pick();
    const n=SHAPES[k].c.length,c=1+(this.rnd()*COLORS|0);let cs=Array(n).fill(c);
    if(n>=4&&this.rnd()<.3){const d=1+(c-1+1+(this.rnd()*(COLORS-1)|0))%COLORS;const cut=n>>1;for(let i=cut;i<n;i++)cs[i]=d}
    if(this.gift){cs[this.rnd()*n|0]+=8*this.gift;this.gift=0}
    return{k,cs}}
  fill(){for(let i=0;i<3;i++)if(!this.hand[i])this.hand[i]=this.deal()}
  can(p,x,y){return fits(this.B,SHAPES[p.k],x,y)}
  stash(i){const p=this.hand[i];this.hand[i]=this.pocket;this.pocket=p;this.fill();return this.check()}
  preview(p,x,y){const B=this.B.slice(),s=SHAPES[p.k];s.c.forEach(([a,b],i)=>B[(y+b)*N+x+a]=p.cs[i]);return resolve(B,y*N+x)}
  place(slot,x,y){ // slot 0..2 main, 3 poche
    const p=slot==3?this.pocket:this.hand[slot],s=SHAPES[p.k],B=this.B,cells=[];
    s.c.forEach(([a,b],i)=>{const j=(y+b)*N+x+a;B[j]=p.cs[i];cells.push(j)});
    if(slot==3)this.pocket=null;else this.hand[slot]=null;
    this.placed++;if(this.mode!='inf')this.moves--;
    const ev={cells,before:B.slice(),gain:s.c.length,lines:0,hits:[],specials:0,combo:0};
    if(this.fever)this.fever--;
    const ro=cells[cells.length>>1],r=resolve(B,ro);
    this.apply(r,ev);
    if(r.lines.length){this.combo++;this.patience=2;
      if(this.combo>this.stats.maxCombo)this.stats.maxCombo=this.combo;
      const mult=Math.min(this.combo,12)*(ev.feverOn=this.fever>0||this._f?2:1);ev.mult=mult;
      ev.gain+=r.hits.length*10*(1+(r.lines.length-1)*.5+r.specials*.25)*mult|0;
      this.stats.lines+=r.lines.length;this.stats.maxLines=Math.max(this.stats.maxLines,r.lines.length);this.stats.specials+=r.specials;
      if(r.lines.length>=3)this.gift=3;else if(r.lines.length==2)this.gift=2;else if(r.hits.length>=12)this.gift=1;
      if(B.every(v=>!v)){ev.clear=true;ev.gain+=1000*Math.max(1,this.lv>>1);this.stats.clears++}
      if(!this.fever){this.heat+=r.hits.length;if(this.heat>=70&&this.mode!='lvl'){this.heat=0;this.fever=8;this.breath=1;this.stats.fevers++;ev.fever=true}}
    }else if(this.combo&&--this.patience<=0){this.combo=0;ev.lost=true}
    ev.combo=this.combo;this.score+=ev.gain;
    if(this.mode=='inf'&&this.lvMelt>=this.need()){this.lvMelt-=this.need();this.lv++;ev.levelUp=this.lv}
    this.crusts(ev);this.fill();
    ev.end=this.check();return ev}
  need(){return 32+this.lv*5}
  apply(r,ev){ev.hits=r.hits;ev.lines=r.lines.length;ev.specials=r.specials;this.melted+=r.hits.length;this.lvMelt+=r.hits.length;
    if(this.goals)for(const h of r.hits)for(const g of this.goals){if(g.n>0&&(g.t=='c'?col(h.v)==g.c:h.v==CRACK))g.n--}}
  every(){return this.mode=='inf'?(this.lv<2?0:Math.max(1,9-this.lv*K|0)):this.mode=='day'?8:0}
  crusts(ev){ // une croûte annoncée un coup à l'avance
    const e=this.every();if(!e)return;
    if(this.drop>=0){if(!this.B[this.drop]){const B=this.B;B[this.drop]=CRUST;if(fullLines(B).length)B[this.drop]=0;else ev.crust=this.drop}this.drop=-1}
    if(++this.dropIn>=e){this.dropIn=0;const f=[];this.B.forEach((v,i)=>v||f.push(i));if(f.length>(this.lv>11?5:12)){this.drop=f[this.rnd()*f.length|0];ev.warn=this.drop}}}
  check(){
    if(this.goals&&this.goals.every(g=>g.n<=0)){this.over=this.won=true;return'win'}
    if(this.mode!='inf'&&this.moves<=0){this.over=true;return'moves'}
    if(!this.pocket)return null;
    if([...this.hand,this.pocket].some(p=>p&&anyFit(this.B,SHAPES[p.k])))return null;
    if(this.breath)return'breath';
    this.over=true;return'stuck'}
  useBreath(){ // le souffle fait fondre les 3 lignes les plus remplies
    this.breath=0;const c=[...Array(N).keys()].map(y=>[this.B.slice(y*N,y*N+N).filter(Boolean).length,y]).sort((a,b)=>b[0]-a[0]).slice(0,3);
    for(const[,y]of c)for(let x=0;x<N;x++)if(this.B[y*N+x]==CRUST)this.B[y*N+x]=CRACK;
    const before=this.B.slice(),r=burn(this.B,c.map(a=>a[1]),24);const ev={before,hits:[],gain:r.hits.length*10};this.apply(r,ev);ev.lines=0;this.score+=ev.gain;ev.end=this.check();return ev}
  save(){const o={...this};delete o._f;return JSON.stringify(o)}
}
root.FD={tune:(a,b)=>{SPREAD=a;K=b},N,NN,CRUST,CRACK,COLORS,SHAPES,Game,col,spe,fits,anyFit,fullLines,resolve,hash};
})(typeof window!='undefined'?window:globalThis);
