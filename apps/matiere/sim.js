// Matière — moteur de simulation : chaque cellule a un type, une température, une "vie" et une vitesse.
export const AIR=0,PIERRE=1,SABLE=2,EAU=3,GLACE=4,VAPEUR=5,LAVE=6,FEU=7,FUMEE=8,BOIS=9,PLANTE=10,GRAINE=11,TERRE=12,HUILE=13,
POUDRE=14,METAL=15,METALF=16,VERRE=17,VERREF=18,LAMPE=19,PILE=20,ACIDE=21,AZOTE=22,GAZ=23,CRISTAL=24,VITRAIL=25,SEL=26,NEIGE=27,
CHARBON=28,LUMA=29,SOURCE=30,VIDE=31,MUR=32,TNT=33,OBSID=34,LICHEN=35,ANTIM=36,TROU=37,CENDRE=38,GRAVIER=39,ARTIFICE=40,ETINC=41,POUSSE=42,FLEUR=43,BORD=255;
const POU=1,LIQ=2,GA=3,SOL=4,NRJ=5;
export const M=[];
const D=(id,nom,kind,o)=>{M[id]=Object.assign({id,nom,kind,dens:50,cond:.05,ic:.5,T:20,hi:1e9,hiTo:0,lo:-1e9,loTo:0,flam:0,burnT:1e9,spread:1,visc:1,res:.3,
  c1:'#888888',c2:'#888888',op:1,sig:.36,em:'#000000',e:0,mode:0},o)};
// mode : 0 constant, 1 teinte (sh), 2 lampe (li), 3 charge électrique (li), 4 flamme, 5 vitrail, 6 trou noir
D(AIR,'Air',0,{cond:.05,ic:1,op:0,sig:0});
D(PIERRE,'Pierre',SOL,{cond:.07,hi:1200,hiTo:LAVE,c1:'#6d7482',c2:'#4d5361',res:.4});
D(SABLE,'Sable',POU,{dens:60,hi:1600,hiTo:VERREF,c1:'#f0cb84',c2:'#cf9a52',res:.02});
D(EAU,'Eau',LIQ,{dens:30,cond:.14,ic:.22,hi:100,hiTo:VAPEUR,lo:-1,loTo:GLACE,spread:6,c1:'#5fb4ea',c2:'#4aa3df',op:.42,sig:[.085,.032,.014],mode:3,em:'#7fe8ff'});
D(GLACE,'Glace',SOL,{T:-25,cond:.12,ic:.25,hi:1,hiTo:EAU,c1:'#cfeefa',c2:'#a5d8ee',op:.6,sig:[.05,.02,.012],res:.05});
D(VAPEUR,'Vapeur',GA,{T:115,dens:2,cond:.05,ic:.5,lo:62,loTo:EAU,c1:'#dfe9f2',c2:'#c4d3e0',op:.16,sig:.035});
D(LAVE,'Lave',LIQ,{T:1280,dens:70,cond:.035,ic:.1,lo:760,loTo:PIERRE,visc:.4,c1:'#5b2a1c',c2:'#3c1a14',sig:.4,spread:2});
D(FEU,'Feu',NRJ,{T:1050,dens:1,cond:.2,ic:.5,op:0,sig:.3,mode:4});
D(FUMEE,'Fumée',GA,{T:160,dens:2,c1:'#4c4a52',c2:'#33323a',op:.22,sig:.07});
D(BOIS,'Bois',SOL,{cond:.03,flam:.03,burnT:300,c1:'#8a5a34',c2:'#643d22',res:.12});
D(PLANTE,'Feuillage',SOL,{cond:.03,flam:.12,burnT:210,c1:'#6fae3f',c2:'#3a7d33',sig:[.3,.2,.4],res:.02});
D(GRAINE,'Graine',POU,{dens:45,flam:.1,burnT:220,c1:'#c9d27a',c2:'#93a04a',res:.02});
D(TERRE,'Terre',POU,{dens:62,hi:1250,hiTo:LAVE,c1:'#7a5238',c2:'#553725',res:.05});
D(HUILE,'Huile',LIQ,{dens:22,cond:.05,flam:.15,burnT:230,spread:5,c1:'#a88432',c2:'#8f6c22',op:.8,sig:[.12,.2,.45]});
D(POUDRE,'Poudre',POU,{dens:55,flam:.8,burnT:200,c1:'#565b63',c2:'#363a42',res:.01});
D(METAL,'Métal',SOL,{cond:.24,ic:.35,hi:1450,hiTo:METALF,c1:'#a9b4c0',c2:'#8792a0',res:.75,mode:3,em:'#6fd2ff'});
D(METALF,'Métal fondu',LIQ,{T:1650,dens:90,cond:.05,ic:.12,lo:1380,loTo:METAL,visc:.7,spread:3,c1:'#8b8f98',c2:'#6d7079'});
D(VERRE,'Verre',SOL,{cond:.05,hi:1400,hiTo:VERREF,c1:'#d5f1ee',c2:'#b5dcd9',op:.2,sig:.012,res:.03});
D(VERREF,'Verre fondu',LIQ,{T:1600,dens:66,cond:.035,ic:.12,lo:900,loTo:VERRE,visc:.35,c1:'#c78f63',c2:'#b57a50',sig:.25});
D(LAMPE,'Lampe',SOL,{cond:.05,c1:'#8f8f9a',c2:'#7c7c88',sig:.35,mode:2,res:.1});
D(PILE,'Pile',SOL,{c1:'#e2b33c',c2:'#b9862a',res:.6,em:'#ffd66b',e:.12});
D(ACIDE,'Acide',LIQ,{dens:33,spread:5,cond:.1,c1:'#a5e52e',c2:'#86c81f',op:.75,sig:[.2,.03,.3],em:'#8dff2a',e:.22});
D(AZOTE,'Azote',LIQ,{T:-196,dens:26,cond:.2,ic:.05,hi:-150,hiTo:AIR,spread:6,c1:'#cfe2ff',c2:'#b2cdfb',op:.5,sig:.03,em:'#7aa8ff',e:.05});
D(GAZ,'Gaz',GA,{dens:3,flam:1,burnT:400,c1:'#a7b06a',c2:'#8e985a',op:.2,sig:.02});
D(CRISTAL,'Cristal',SOL,{mode:1,e:1.1,sig:.3,res:.3,hi:1700,hiTo:VERREF});
D(VITRAIL,'Vitrail',SOL,{mode:5,op:.75,hi:1400,hiTo:VERREF,cond:.05,res:.03});
D(SEL,'Sel',POU,{dens:52,c1:'#f6f3f2',c2:'#d9d5da',sig:.35,res:.02});
D(NEIGE,'Neige',POU,{T:-12,dens:16,cond:.03,ic:.3,hi:1,hiTo:EAU,c1:'#f7fbff',c2:'#d3e2f2',sig:.3,res:.01});
D(CHARBON,'Charbon',POU,{dens:54,flam:.02,burnT:420,c1:'#34323a',c2:'#201f26',res:.05});
D(LUMA,'Luma',LIQ,{dens:31,spread:5,mode:1,e:.85,sig:.3});
D(SOURCE,'Source',SOL,{c1:'#d95f8c',c2:'#a83e68',res:2,em:'#ff6fa3',e:.15});
D(VIDE,'Siphon',SOL,{c1:'#2a2440',c2:'#191530',res:2,em:'#5b43c9',e:.12});
D(MUR,'Mur',SOL,{cond:0,c1:'#3e4250',c2:'#353945',res:9});
D(TNT,'Dynamite',SOL,{cond:.04,flam:.3,burnT:240,c1:'#d2413c',c2:'#ab2b2c',res:.1});
D(OBSID,'Obsidienne',SOL,{cond:.05,hi:1150,hiTo:LAVE,c1:'#352b4b',c2:'#1c1630',res:.65});
D(LICHEN,'Lichen',SOL,{cond:.03,flam:.05,burnT:260,c1:'#2f9e94',c2:'#1f7770',em:'#2ff0d0',e:.62,sig:.4,res:.03});
D(ANTIM,'Antimatière',LIQ,{dens:12,spread:3,c1:'#ffffff',c2:'#d8c6ff',em:'#c9a2ff',e:2.2,sig:.4});
D(TROU,'Trou noir',SOL,{cond:0,c1:'#000000',c2:'#000000',sig:2,mode:6,res:9});
D(CENDRE,'Cendre',POU,{dens:20,c1:'#8d8a8c',c2:'#6d6a6f',res:.01});
D(GRAVIER,'Gravier',POU,{dens:64,hi:1200,hiTo:LAVE,c1:'#7d8492',c2:'#575d6b',res:.03});
D(ARTIFICE,'Artifice',POU,{dens:50,flam:.5,burnT:190,mode:1,e:.05,res:.01});
D(ETINC,'Étincelle',NRJ,{T:900,mode:1,e:8,op:0,sig:.4});
D(POUSSE,'Pousse',SOL,{flam:.1,burnT:220,c1:'#a6d85a',c2:'#7fbe44',res:.02});
D(FLEUR,'Fleur',SOL,{flam:.2,burnT:200,mode:1,e:.1,sig:.3,res:.01});

const A=(f,k)=>{const a=new f(256);for(const m of M)a[m.id]=m[k];return a};
const F=Float32Array,U=Uint8Array;
const kind=A(U,'kind'),dens=A(U,'dens'),cond=A(F,'cond'),ic=A(F,'ic'),hi=A(F,'hi'),hiTo=A(U,'hiTo'),lo=A(F,'lo'),loTo=A(U,'loTo'),
 flam=A(F,'flam'),burnT=A(F,'burnT'),spread=A(U,'spread'),visc=A(F,'visc'),res=A(F,'res'),T0=A(F,'T');
kind[BORD]=9;res[BORD]=99;hi[BORD]=1e9;lo[BORD]=-1e9;burnT[BORD]=1e9;
export const teinte=new Set([CRISTAL,VITRAIL,LUMA,LAMPE,ARTIFICE,ETINC,FLEUR]);

export let W=0,H=0,N=0,ty,sh,li,ve,st,T;
export const S={shake:0,feu:0,coule:0,siffle:0,booms:[],tick:0,onDisc:()=>{}};
const disc=id=>S.onDisc(id);

// générateur rapide
let rs=123456789;
const R=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return (rs>>>0)*2.3283064365386963e-10};
export const rnd=R;

export function init(w,h){W=w;H=h;N=w*h;ty=new U(N);sh=new U(N);li=new U(N);ve=new U(N);st=new U(N);T=new F(N).fill(20);pn=0;border()}
function border(){for(let x=0;x<W;x++){ty[x]=BORD;ty[N-1-x]=BORD}for(let y=0;y<H;y++){ty[y*W]=BORD;ty[y*W+W-1]=BORD}}
export function clear(){ty.fill(0);li.fill(0);ve.fill(0);sh.fill(0);T.fill(20);pn=0;border()}
export function put(i,t,hue=-1){ty[i]=t;sh[i]=hue>=0&&teinte.has(t)?(hue<<5)|(R()*32):R()*256;li[i]=0;ve[i]=0;T[i]=T0[t];
  if(t===FEU)li[i]=14+R()*26;else if(t===CRISTAL)li[i]=10;else if(t===LICHEN)li[i]=26;st[i]=clock}
export const snap=()=>({W,H,ty:ty.slice(),sh:sh.slice(),li:li.slice(),T:T.slice()});
export function restore(s){
  clear();if(s.W===W&&s.H===H){ty.set(s.ty);sh.set(s.sh);li.set(s.li);T.set(s.T);return}
  const ox=(W-s.W)>>1,oy=H-s.H; // recentre en bas si l'écran a changé
  for(let y=1;y<s.H-1;y++)for(let x=1;x<s.W-1;x++){const X=x+ox,Y=y+oy;if(X<1||Y<1||X>=W-1||Y>=H-1)continue;
    const a=y*s.W+x,b=Y*W+X;ty[b]=s.ty[a];sh[b]=s.sh[a];li[b]=s.li[a];T[b]=s.T[a]}
}

// ---- particules balistiques (éclats, éclaboussures, étincelles) ----
const PM=3500;export let pn=0;
export const px=new F(PM),py=new F(PM),pt=new U(PM),ps=new U(PM),pT=new F(PM);
const vx=new F(PM),vy=new F(PM),pl=new Int16Array(PM);
export function part(x,y,ax,ay,t,s,temp,life=-1){if(pn>=PM)return false;const k=pn++;px[k]=x;py[k]=y;vx[k]=ax;vy[k]=ay;pt[k]=t;ps[k]=s;pT[k]=temp;pl[k]=life;return true}
function kill(k){pn--;px[k]=px[pn];py[k]=py[pn];vx[k]=vx[pn];vy[k]=vy[pn];pt[k]=pt[pn];ps[k]=ps[pn];pT[k]=pT[pn];pl[k]=pl[pn]}
const loose=t=>t===0||kind[t]===GA||kind[t]===NRJ;
function lance(i,ax,ay,t=ty[i]){if(part(i%W+.5,(i/W|0)+.5,ax,ay,t,sh[i],T[i])){vider(i);return true}return false}
const vider=i=>{ty[i]=0;li[i]=0;ve[i]=0};
let trouN=0,trouX=0,trouY=0;
function parts(){
  for(let k=pn-1;k>=0;k--){
    const t=pt[k],fus=t===ARTIFICE&&pl[k]>=0,leg=t===ETINC?.45:1;
    if(fus){vx[k]+=(R()-.5)*.25;if(R()<.8)part(px[k],py[k]+1,(R()-.5)*.6,R()*.8,ETINC,32+R()*31,900,8+R()*10)}
    else{vx[k]+=gx*.11*leg;vy[k]+=gy*.11*leg}
    if(t===ETINC){vx[k]*=.955;vy[k]*=.955}else{vx[k]*=.996;vy[k]*=.996}
    if(trouN){const dx=trouX-px[k],dy=trouY-py[k],d2=dx*dx+dy*dy+20,f=Math.min(1.2,260/d2);const d=Math.sqrt(d2);
      vx[k]+=dx/d*f-dy/d*f*.25;vy[k]+=dy/d*f+dx/d*f*.25;if(d<34)pT[k]=Math.max(pT[k],2600-d*52)}
    if(pl[k]>=0&&--pl[k]<0){
      if(t===ARTIFICE){const n=70+R()*50|0,h=ps[k]>>5,h2=R()<.5?h:R()*8|0,v=1.6+R()*1.7,an=R()<.4;
        for(let q=0;q<n;q++){const a=R()*6.2832,m=an?v:v*Math.sqrt(R());part(px[k],py[k],Math.cos(a)*m,Math.sin(a)*m,ETINC,((q&1?h:h2)<<5)|(R()*32),900,34+R()*42)}
        S.booms.push([14,px[k]/W]);S.shake=Math.max(S.shake,1.2);disc('artifice')}
      kill(k);continue}
    const m=Math.max(Math.abs(vx[k]),Math.abs(vy[k]),.01),n=Math.min(12,Math.ceil(m)),sx=vx[k]/n,sy=vy[k]/n;
    let dead=false;
    for(let s=0;s<n;s++){
      const X=px[k]+sx,Y=py[k]+sy,i=(Y|0)*W+(X|0);
      if(!(X>=0&&Y>=0&&X<W&&Y<H)){dead=true;break}
      const c=ty[i];
      if(loose(c)){px[k]=X;py[k]=Y;continue}
      if(c===TROU){li[i]=255;dead=true;disc('trou');break}
      if(t===ETINC){if(flam[c]&&R()<.25)T[i]=Math.max(T[i],burnT[c]+60);dead=true;break}
      if(fus){if(c===ARTIFICE||c===POUDRE){px[k]=X;py[k]=Y;continue}pl[k]=0;break}
      const j=(py[k]|0)*W+(px[k]|0);
      if(loose(ty[j])){ty[j]=t;sh[j]=ps[k];T[j]=pT[k];li[j]=0;ve[j]=0}
      dead=true;break}
    if(dead)kill(k)}
}

// ---- gravité orientable ----
const RX=[0,1,1,1,0,-1,-1,-1],RY=[1,1,0,-1,-1,-1,0,1];
export let gx=0,gy=1;let ga=0; // angle : 0 = bas, sens x+
export function gravity(x,y){const m=Math.hypot(x,y)||1;gx=x/m;gy=y/m;ga=((Math.atan2(gx,gy)/(Math.PI/4))+8)%8}

let clock=1,oD,oA,oB,oL,oR,oU,oUA,oUB;
function swap(i,j){let a=ty[i];ty[i]=ty[j];ty[j]=a;a=sh[i];sh[i]=sh[j];sh[j]=a;a=li[i];li[i]=li[j];li[j]=a;a=ve[i];ve[i]=ve[j];ve[j]=a;a=T[i];T[i]=T[j];T[j]=a;st[j]=clock;if(ty[i])st[i]=clock}
const passe=(t,j)=>{const c=ty[j];if(c===0)return true;const k=kind[c];if(k===GA||k===NRJ)return true;return k===LIQ&&dens[c]<dens[t]&&kind[t]!==GA&&R()<.4};
const N4=[0,0,0,0];
const devient=(i,t)=>{ty[i]=t;li[i]=0;st[i]=clock;if(!teinte.has(t))sh[i]=R()*256};

const file=[];
export function boom(x,y,r){file.push([x|0,y|0,r])}
function explose([cx,cy,r]){
  S.shake=Math.min(14,S.shake+r*.35);S.booms.push([r,cx/W]);if(r>12)disc('explosion');
  const r2=r*r;
  for(let y=Math.max(1,cy-r);y<=Math.min(H-2,cy+r);y++)for(let x=Math.max(1,cx-r);x<=Math.min(W-2,cx+r);x++){
    const dx=x-cx,dy=y-cy,d2=dx*dx+dy*dy;if(d2>r2)continue;
    const i=y*W+x,t=ty[i],d=Math.sqrt(d2)+.01,f=1-d/r;
    if(t===0||kind[t]===GA||kind[t]===NRJ){if(f>.35||R()<f){devient(i,FEU);li[i]=5+R()*18*f+R()*6;T[i]=900+1900*f}continue}
    if(t===TNT||t===POUDRE||t===ARTIFICE||t===GAZ){T[i]=Math.max(T[i],700);continue}
    if(f<res[t]*(.6+R()*.8)){if(t!==MUR&&t!==TROU)T[i]+=260*f;continue}
    const v=(1.5+f*5.5)*(.6+R()*.7),nt=t===PIERRE||t===OBSID?GRAVIER:t===VERRE||t===VITRAIL?SABLE:t===BOIS&&R()<.4?CHARBON:t===METAL||t===LAMPE||t===CRISTAL||t===PLANTE||t===GLACE&&R()<.5?ETINC:t;
    if(nt===ETINC){part(x+.5,y+.5,dx/d*v,dy/d*v,ETINC,teinte.has(t)?sh[i]:32+R()*32,900,20+R()*30);vider(i)}
    else if(!lance(i,dx/d*v,dy/d*v,nt)&&kind[nt]===POU)devient(i,nt);
    if(ty[i]===0&&f>.45){devient(i,FEU);li[i]=4+R()*14;T[i]=1000+1700*f}
  }
}

// ---- foudre ----
export function foudre(x,y){
  let X=x|0,Y=y|0,hx=gx,hy=gy;
  for(let s=0;s<3*(W+H);s++){
    const i=Y*W+X;if(X<1||Y<1||X>=W-1||Y>=H-1)break;const c=ty[i];
    if(loose(c)){devient(i,FEU);li[i]=7+R()*7;T[i]=2900}
    else{
      for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const j=i+dy*W+dx;if(j<0||j>=N||ty[j]===BORD||ty[j]===MUR)continue;const q=ty[j];
        if(dx*dx+dy*dy<=7&&R()<.75){T[j]=Math.max(T[j],q===EAU||q===GLACE||q===NEIGE?T[j]:2300);if(q===SABLE)disc('fulgurite')}
        if((q===METAL||q===EAU)&&!li[j])li[j]=7}
      S.booms.push([10,X/W]);S.shake=Math.max(S.shake,3);break}
    if(R()<.3){const l=(R()-.5)*2.6,f=.45+R()*.8;hx=gx*f+gy*l;hy=gy*f-gx*l}
    const a=Math.abs(hx),b=Math.abs(hy);if(R()*(a+b)<a)X+=Math.sign(hx);else Y+=Math.sign(hy);
  }
}

function brule(i,t){ // la cellule vient d'atteindre sa température d'inflammation
  const x=i%W,y=i/W|0;
  if(t===TNT){vider(i);boom(x,y,20+R()*8);return}
  if(t===POUDRE){devient(i,FEU);li[i]=8+R()*14;T[i]=1900;let dense=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const j=i+a*W+b,c=ty[j];if((c===POUDRE||c===ARTIFICE||c===TNT)){if(c===POUDRE)dense++;if(R()<.85)T[j]=Math.max(T[j],burnT[c]+80)}}if(dense>6&&R()<.06)boom(x,y,5+R()*4);return}
  if(t===GAZ){devient(i,FEU);li[i]=8+R()*16;T[i]=1500;if(R()<.03){boom(x,y,6);disc('grisou')}return}
  if(t===ARTIFICE){const s=sh[i];vider(i);part(x+.5,y+.5,-gx*4.2+(R()-.5)*1.1,-gy*4.2+(R()-.5)*.6,ARTIFICE,s,300,30+R()*34);return}
  if(!li[i]||t===TERRE){li[i]=t===BOIS?160+R()*90:t===CHARBON?230+R()*25:t===HUILE?30+R()*40:18+R()*30;if(t===BOIS)disc('incendie')}
}
const inflammable=t=>flam[t]>0;
function braise(i,t){ // combustion en cours
  T[i]=Math.max(T[i],t===CHARBON?980:t===BOIS?820:760);
  if((t!==CHARBON&&t!==BOIS)||R()<.35)li[i]--;
  const j=i+(R()<.55?oU:N4[R()*4|0]);
  if(ty[j]===0&&R()<(t===CHARBON?.07:.3)){devient(j,FEU);li[j]=10+R()*24;T[j]=950+R()*250}
  else if(ty[j]===EAU){li[i]=0;T[i]=90;devient(j,VAPEUR);T[j]=110;S.siffle++;return}
  if(li[i]<=1){const r=R();T[i]=400;devient(i,t===BOIS?(r<.35?CHARBON:r<.75?CENDRE:AIR):t===CHARBON?CENDRE:r<.12?CENDRE:FUMEE)}
}
function charge(i){for(let q=0;q<4;q++){const j=i+N4[q],t=ty[j];
  if((t===METAL||t===EAU)&&li[j]===0){li[j]=7;st[j]=clock;if(t===EAU)disc('conduit')}
  else if(t===LAMPE&&li[j]<200){li[j]=255;st[j]=clock;disc('circuit')}
  else if(t===TNT||t===POUDRE||t===ARTIFICE||t===GAZ){T[j]=burnT[t]+100}}}

function pousse(i){ // croissance d'un arbre
  if(R()>.4)return;const e=li[i];
  if(e<=2){feuilles(i,4+R()*4.5);devient(i,BOIS);return}
  const x=i%W;let d=R()<.72?oU:R()<.5?oUA:oUB,j=i+d;
  if(!loose(ty[j])&&ty[j]!==PLANTE&&ty[j]!==FLEUR){j=i+(R()<.5?oUA:oUB);if(!loose(ty[j])){li[i]=e>3?e-1:2;return}}
  const s=sh[i];devient(j,POUSSE);li[j]=e-1;sh[j]=s;T[j]=20;devient(i,BOIS);
  if(e>26&&ty[i+oL]===0&&R()<.8){devient(i+oL,BOIS);if(e>44&&ty[i+oR]===0)devient(i+oR,BOIS)}
  if(e<62&&e>8&&R()<.16){const k=j+(R()<.5?oL:oR);if(loose(ty[k])){devient(k,POUSSE);li[k]=e*.66;T[k]=20;sh[k]=s}}
  if(e<30&&R()<.4)feuilles(i,3+R()*4);
}
function feuilles(i,r){const x0=i%W,y0=i/W|0,h=(sh[i]>>5);disc('arbre');
  for(let y=-r|0;y<=r;y++)for(let x=-r|0;x<=r;x++){if(x*x+y*y>r*r*(.6+R()*.5))continue;const X=x0+x,Y=y0+y;if(X<1||Y<1||X>=W-1||Y>=H-1)continue;const j=Y*W+X;
    if(ty[j]===0){devient(j,R()<.07?FLEUR:PLANTE);if(ty[j]===FLEUR)sh[j]=(h<<5)|(R()*32);T[j]=20}}}

function cell(i){
  const t=ty[i];let k=kind[t];const Ti=T[i];
  // changements d'état
  if(Ti>hi[t]){if(R()<.16){const n=hiTo[t];devient(i,n);
      if(t===EAU){disc('vapeur');S.siffle++;T[i]=112}else if(n===VERREF)t===SABLE&&disc('verre');else if(t===METAL)disc('metal');else if(n===LAVE)disc('lave');return}}
  else if(Ti<lo[t]){if(t!==VAPEUR?R()<.12:R()<.012){const n=loTo[t];devient(i,n);
      if(n===GLACE)disc('gel');else if(t===VAPEUR){T[i]=40;disc('pluie')}else if(t===LAVE)disc('roche');return}}
  if(Ti>burnT[t]&&!(li[i]&&(t===BOIS||t===CHARBON||t===HUILE||t===PLANTE||t===GRAINE||t===LICHEN||t===FLEUR||t===POUSSE)&&Ti>600)){if(R()<.3){if(t===POUSSE||t===LICHEN)li[i]=0;brule(i,t);if(ty[i]!==t)return;T[i]=Math.max(Ti,650)}}
  else if(Ti>600&&inflammable(t)&&li[i]){braise(i,t);if(ty[i]!==t)return}

  switch(t){
    case EAU:case METAL:
      if(li[i]){li[i]--;if(li[i]===6)charge(i)}break;
    case LAMPE:if(li[i]){li[i]-=li[i]>3?3:1;if(li[i]===252)charge(i)}return;
    case PILE:if(S.tick%28===0)charge(i);return;
    case LAVE:case METALF:{const j=i+N4[R()*4|0];
      if(ty[j]===EAU){devient(j,VAPEUR);T[j]=125;S.siffle+=2;if(t===LAVE&&R()<.5){devient(i,OBSID);T[i]=420;disc('obsidienne');return}T[i]-=160}break}
    case FEU:{
      S.feu++;if(li[i]<=1){devient(i,R()<.12?FUMEE:AIR);T[i]=Math.min(T[i],260);return}li[i]--;
      const j=i+N4[R()*4|0],c=ty[j];
      if(c===EAU){T[j]+=22;devient(i,R()<.4?VAPEUR:AIR);T[i]=100;S.siffle+=.3;return}
      if(flam[c]&&R()<flam[c]*3)T[j]=Math.max(T[j],burnT[c]+50);else if(c&&c!==BORD&&c!==FEU&&kind[c]!==GA)T[j]+=(T[i]-T[j])*.05*ic[c];
      const r=R(),q=i+(r<.5?oU:r<.68?oUA:r<.86?oUB:r<.93?oL:oR);if(ty[q]===0||ty[q]===FUMEE)swap(i,q);return}
    case FUMEE:if(R()<.007){vider(i);return}break;
    case GRAINE:{const j=i+oD;if((ty[j]===TERRE&&li[j]>14)&&loose(ty[i+oU])){const h=R()*8|0;devient(i,POUSSE);li[i]=46+R()*Math.min(48,H*.12);sh[i]=(h<<5)|(R()*32);li[j]>>=1;return}break}
    case POUSSE:pousse(i);return;
    case TERRE:{const j=i+N4[R()*4|0];if(ty[j]===EAU&&li[i]<200&&R()<.3){vider(j);li[i]=Math.min(255,li[i]+70)}
      else if(ty[j]===TERRE&&li[i]>li[j]+8){const d=(li[i]-li[j])>>2;li[i]-=d;li[j]+=d}break}
    case PLANTE:{if(R()<.02){const j=i+N4[R()*4|0];if(ty[j]===EAU&&R()<.4){devient(j,PLANTE);T[j]=20}}return}
    case LICHEN:{if(li[i]>1&&R()<.012){const j=i+N4[R()*4|0]+N4[R()*4|0],c=ty[j];if((c===PIERRE||c===GRAVIER||c===OBSID)&&(ty[j+oU]===0||ty[j+oL]===0||ty[j+oR]===0||ty[j+oD]===0||R()<.2)){const l=li[i]-1;devient(j,LICHEN);li[j]=l;disc('lichen')}}return}
    case CRISTAL:{if(li[i]>1&&R()<.03){const j=i+N4[R()*4|0];if(ty[j]===EAU){const s=sh[i],l=li[i];devient(j,CRISTAL);sh[j]=(s&224)|(R()*32);li[j]=R()<.72?l-1:l;T[j]=20;if(R()<.6)li[i]=0;disc('cristal')}}return}
    case SEL:{const j=i+N4[R()*4|0];if(ty[j]===GLACE||ty[j]===NEIGE){devient(j,EAU);T[j]=6;if(R()<.3){vider(i);disc('sel');return}}else if(ty[j]===EAU&&R()<.006){vider(i);return}break}
    case ACIDE:{const j=i+N4[R()*4|0],c=ty[j];if(c&&c!==ACIDE&&c!==BORD&&c!==MUR&&c!==VERRE&&c!==VITRAIL&&c!==TROU&&c!==SOURCE&&c!==VIDE&&c!==VERREF&&kind[c]!==GA&&kind[c]!==NRJ){
        if(c===EAU){if(R()<.01){vider(i);return}}else if(R()<.12){if(c===METAL){devient(j,GAZ);T[j]=60;disc('acide')}else vider(j);if(R()<.45){vider(i);return}}}break}
    case AZOTE:{const j=i+N4[R()*4|0],c=ty[j];if(c===EAU){T[j]-=45;T[i]+=3;if(T[j]<0)disc('azote')}else if(c===LAVE)T[j]-=60;if(ty[i+oU]===0&&R()<.01){devient(i+oU,VAPEUR);T[i+oU]=66}break}
    case ANTIM:{const j=i+N4[R()*4|0],c=ty[j];if(c&&c!==ANTIM&&c!==BORD&&c!==MUR&&c!==FEU&&c!==TROU&&c!==SOURCE&&c!==VIDE&&kind[c]!==GA){vider(j);devient(i,FEU);li[i]=12;T[i]=2950;if(R()<.16)boom(i%W,i/W|0,6+R()*4);disc('annihilation');return}break}
    case SOURCE:{for(let q=0;q<4;q++){const j=i+N4[q],c=ty[j];
        if(!li[i]){if(c&&c!==SOURCE&&c!==BORD&&c!==MUR&&c!==VIDE&&c!==FEU&&c!==TROU&&c!==METAL){li[i]=c;sh[i]=sh[j]}}
        else if(c===SOURCE){if(!li[j]){li[j]=li[i];sh[j]=sh[i]}}
        else if(c===0&&R()<.35)put(j,li[i],sh[i]>>5)}return}
    case VIDE:{for(let q=0;q<4;q++){const j=i+N4[q],c=ty[j];if(c&&c!==VIDE&&c!==BORD&&c!==MUR&&c!==SOURCE)vider(j)}return}
    case TROU:{trouN++;trouSX+=i%W;trouSY+=i/W|0;if(li[i]>2)li[i]-=2;
      const x=i%W,y=i/W|0;for(let q=0;q<5;q++){const a=R()*6.283,d=2+R()*84,X=x+Math.cos(a)*d|0,Y=y+Math.sin(a)*d|0;if(X<1||Y<1||X>=W-1||Y>=H-1)continue;const j=Y*W+X,c=ty[j];
        if(!c||c===TROU||c===MUR||c===BORD)continue;const v=1.3;lance(j,(x-X)/d*v-(y-Y)/d*v*.7,(y-Y)/d*v+(x-X)/d*v*.7)}return}
  }
  if(k===SOL||k===NRJ)return;

  if(k===GA){const r=R();if(r<.25)return;const j=i+(r<.62?oU:r<.74?oUA:r<.86?oUB:r<.93?oL:oR),c=ty[j];
    if(c===0||(kind[c]===LIQ))swap(i,j);else if(c!==t&&kind[c]===GA&&R()<.2)swap(i,j);else if(R()<.5){const q=i+(R()<.5?oL:oR);if(ty[q]===0)swap(i,q)}return}

  if(visc[t]<1&&R()>visc[t])return;
  // chute avec accélération
  let p=i,j=i+oD;
  if(passe(t,j)){
    let v=ve[i]<24?ve[i]+1:24,n=1+(v>>2);ve[i]=v;
    if(kind[ty[j]]===LIQ)ve[i]=v>>1;
    while(n-->0&&passe(t,j)){swap(p,j);p=j;j=p+oD}
    if(t===EAU)S.coule++;
    return}
  const vit=ve[i];
  if(vit>13&&k===LIQ&&R()<.22&&t!==LAVE){ve[i]=0;if(ty[i+oU]===0){const s=(R()-.5)*2.6;lance(i,-gx*(.5+R())+s*gy,-gy*(.5+R()*1.1)-s*gx);return}}
  ve[i]=vit>>1;
  const a=R()<.5,d1=a?oA:oB,d2=a?oB:oA;
  if(passe(t,i+d1)&&ty[i+(a?oR:oL)]!==BORD){swap(i,i+d1);return}
  if(passe(t,i+d2)){swap(i,i+d2);return}
  if(k===LIQ){
    let s=a?oR:oL,q=i,m=spread[t];
    if(!passe(t,i+s)){s=-s;if(!passe(t,i+s))return}
    while(m-->0&&passe(t,q+s)){swap(q,q+s);q+=s;if(passe(t,q+oD)){swap(q,q+oD);break}}
  }
}
let trouSX=0,trouSY=0;

function chaleur(){
  const e=N-W;
  for(let i=W;i<e;i++){
    const a=ty[i];if(a===BORD)continue;let Ta=T[i];const ca=cond[a];
    const b=ty[i+1],d=T[i+1]-Ta;
    if((d>1||d<-1)&&b!==BORD){const cb=cond[b],f=d*(ca<cb?ca:cb);Ta+=f*ic[a];T[i+1]-=f*ic[b]}
    const c=ty[i+W],g=T[i+W]-Ta;
    if((g>1||g<-1)&&c!==BORD){const cc=cond[c],f=g*(ca<cc?ca:cc);Ta+=f*ic[a];T[i+W]-=f*ic[c]}
    if(a===0)Ta+=(20-Ta)*.03;
    T[i]=Ta>2950?2950:Ta<-200?-200:Ta;
  }
}

export function step(){
  clock=(clock+1)&255;S.tick++;S.feu=S.coule=S.siffle=0;
  // gravité continue : on tire au sort entre les deux directions voisines
  const g=(Math.floor(ga)+(R()<ga%1?1:0))&7,O=q=>RY[(g+q)&7]*W+RX[(g+q)&7];
  oD=O(0);oA=O(1);oB=O(7);oR=O(2);oL=O(6);oU=O(4);oUA=O(3);oUB=O(5);N4[0]=1;N4[1]=-1;N4[2]=W;N4[3]=-W;
  trouSX=trouSY=0;trouN=0;
  const up=RY[g]<0,sx=RX[g];
  for(let r=1;r<H-1;r++){const y=up?r:H-1-r,b=y*W;
    if(sx>0||(sx===0&&(R()<.5))){for(let i=b+W-2;i>b;i--){if(ty[i]!==0&&st[i]!==clock)cell(i)}}
    else for(let i=b+1,e=b+W-1;i<e;i++){if(ty[i]!==0&&st[i]!==clock)cell(i)}}
  if(trouN){trouX=trouSX/trouN;trouY=trouSY/trouN}
  parts();
  for(let q=0;q<5&&file.length;q++)explose(file.shift());if(file.length>60)file.length=60;
  if(S.tick&1)chaleur();
  S.shake*=.88;
}

// ---- pinceau et gestes ----
export function pinceau(x,y,r,t,hue){
  const k=kind[t],dense=k===SOL||t===LUMA;
  for(let Y=Math.max(1,y-r|0);Y<=Math.min(H-2,y+r);Y++)for(let X=Math.max(1,x-r|0);X<=Math.min(W-2,x+r);X++){
    const dx=X-x,dy=Y-y;if(dx*dx+dy*dy>r*r+.5)continue;if(!dense&&R()>.3)continue;const i=Y*W+X,c=ty[i];
    if(t===AIR){if(c!==BORD){vider(i);T[i]=20}continue}
    if(loose(c)||(k===SOL&&(kind[c]===LIQ||kind[c]===POU)))put(i,t,hue)}
}
export function geste(x,y,r,g,mx,my){
  r=Math.max(r,3)*1.5;
  for(let Y=Math.max(1,y-r|0);Y<=Math.min(H-2,y+r);Y++)for(let X=Math.max(1,x-r|0);X<=Math.min(W-2,x+r);X++){
    const dx=X-x,dy=Y-y,d=dx*dx+dy*dy;if(d>r*r)continue;const i=Y*W+X,c=ty[i];if(c===BORD||c===MUR)continue;const f=1-d/(r*r);
    if(g==='chauffer'){if(c)T[i]+=(c===AZOTE?4:34)*f}
    else if(g==='refroidir'){T[i]=Math.max(-190,T[i]-(T[i]>300?45:9)*f)}
    else if(g==='souffler'){if(c&&(kind[c]===POU||kind[c]===LIQ)&&R()<.22*f)lance(i,mx*.5+(R()-.5)*.8,my*.5+(R()-.5)*.8-.25);else if(kind[c]===GA||kind[c]===NRJ)lance(i,mx*.4,my*.4)}
  }
}
// fait pousser instantanément (décors)
export function murir(n){for(let q=0;q<n;q++){clock=(clock+1)&255;let any=false;for(let i=W;i<N-W;i++)if(ty[i]===POUSSE&&st[i]!==clock){pousse(i);any=true}if(!any)break}}
export function prep(){const g=0,O=q=>RY[(g+q)&7]*W+RX[(g+q)&7];oD=O(0);oA=O(1);oB=O(7);oR=O(2);oL=O(6);oU=O(4);oUA=O(3);oUB=O(5);N4[0]=1;N4[1]=-1;N4[2]=W;N4[3]=-W}
// tampon envoyé au GPU : type, variation, température, vie
export function emballe(b){
  for(let i=0,j=0;i<N;i++,j+=4){const t=ty[i];b[j]=t;b[j+1]=sh[i];const q=(T[i]+273)*.08;b[j+2]=q>255?255:q;b[j+3]=li[i]}
  for(let k=0;k<pn;k++){const i=(py[k]|0)*W+(px[k]|0);if(i<0||i>=N||!loose(ty[i]))continue;const j=i*4;b[j]=pt[k];b[j+1]=ps[k];b[j+2]=Math.min(255,(pT[k]+273)*.08);b[j+3]=pt[k]===ETINC?Math.min(255,pl[k]*6):0}
}
