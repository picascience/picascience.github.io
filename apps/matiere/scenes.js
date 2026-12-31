import * as s from './sim.js';
const R=s.rnd;
const at=(x,y,t,h)=>{x|=0;y|=0;if(x>0&&y>0&&x<s.W-1&&y<s.H-1)s.put(y*s.W+x,t,h)};
const get=(x,y)=>s.ty[(y|0)*s.W+(x|0)];
const rect=(x,y,w,h,t,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)at(x+i,y+j,t,c)};
const rond=(x,y,r,t,c)=>{for(let j=-r|0;j<=r;j++)for(let i=-r|0;i<=r;i++)if(i*i+j*j<=r*r)at(x+i,y+j,t,c)};
const trait=(x0,y0,x1,y1,r,t,c)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0));for(let k=0;k<=n;k++)rond(x0+(x1-x0)*k/(n||1),y0+(y1-y0)*k/(n||1),r,t,c)};
function relief(seed,f){const g=[];for(let i=0;i<200;i++)g[i]=Math.abs(Math.sin(i*127.1+seed*311.7)*43758.5453)%1;return x=>{let v=0,a=1,q=f;for(let o=0;o<4;o++){const p=x*q+o*17,i=Math.floor(p),u=p-i,w=u*u*(3-2*u);v+=a*(g[i%200]*(1-w)+g[(i+1)%200]*w);a*=.5;q*=2.1}return v/1.875}}
const arbre=(x,e)=>{let y=2;while(y<s.H-2&&get(x,y)===0)y++;if(y>=s.H-3)return;const i=(y-1)*s.W+(x|0);s.put(i,s.POUSSE);s.li[i]=e;s.sh[i]=(R()*8|0)<<5};

function vallee(){
  const{W,H}=s,n=relief(3,.02*220/W),n2=relief(8,.05*220/W),u=Math.min(W/220,H/390);
  const vx=W*.76,vr=W*.25,lacA=W*.14,lacB=W*.46,sol=[];
  for(let x=1;x<W-1;x++){
    let y=H*.60+(n(x)-.5)*H*.10;
    const d=Math.abs(x-vx)/vr;if(d<1.15)y-=H*.24*Math.pow(Math.max(0,1.15-d),1.25);
    if(x<W*.13)y-=H*.17*Math.pow(1-x/(W*.13),.55)+H*.04;
    if(x>lacA&&x<lacB){const k=(x-lacA)/(lacB-lacA);y=H*.595+Math.pow(Math.sin(k*Math.PI),.6)*H*.085}
    sol[x]=y|0;
    for(let q=y|0;q<H-1;q++){const pr=q-y;at(x,q,pr<4+n2(x)*5&&d>1&&x>W*.13?s.TERRE:s.PIERRE)}
  }
  for(let x=lacA|0;x<lacB+2;x++)for(let q=H*.606|0;q<sol[x];q++)at(x,q,s.EAU);
  // volcan : cratère, cheminée tortueuse, chambre magmatique
  const vy=sol[vx|0];for(let q=-3;q<H*.17;q++){const w=q<8*u?(8*u-q)*1.05+3*u:(2.6+Math.sin(q*.13)*1.1)*u,o=Math.sin(q*.05)*5*u*Math.min(1,Math.max(0,q)/20);rect(vx+o-w,vy+q,w*2,1,q<2*u?s.AIR:s.LAVE)}
  for(let q=-14*u;q<14*u;q++){const w=Math.sqrt(1-(q*q)/(196*u*u))*20*u*(1+.13*Math.sin(q*.5));rect(vx-w+4*u,vy+H*.185+q,w*2,1,s.LAVE)}
  // grotte lumineuse
  const gy=H*.84;for(let k=0;k<15;k++)rond(W*(.10+k*.047),gy+Math.sin(k*1.3)*H*.018,Math.max(H*.033,W*.036)+n2(k*31)*H*.026,s.AIR);
  for(let x=W*.06;x<W*.86;x++)for(let q=gy+H*.028|0;q<H-3;q++)if(get(x,q)===0)at(x,q,x<W*.36?s.LUMA:s.EAU,x<W*.36?4:0);
  for(const[x,h,l]of[[.44,6,19],[.50,6,11],[.62,7,16],[.67,5,24],[.57,5,9]]){let q=gy;while(q<H-3&&(get(W*x,q)===0||get(W*x,q)===s.EAU))q++;
    for(let k=-2;k<=2;k++)trait(W*x+k*2*u,q+2,W*x+k*4.2*u,q-l*u*(1-Math.abs(k)*.24),1.2*u,s.CRISTAL,h);}
  for(let i=0;i<s.N;i++)if(s.ty[i]===s.CRISTAL)s.li[i]=0;
  for(const x of[.2,.33,.55,.72,.8]){let q=gy|0;while(q>H*.6&&get(W*x,q)===0)q--;rond(W*x,q,2,s.LICHEN)}
  // cascade
  const cx=W*.10|0,cy=sol[cx];rect(1,cy-3,cx-2,3,s.PIERRE);rect(cx-6,cy-6,5,3,s.SOURCE);for(let i=0;i<s.N;i++)if(s.ty[i]===s.SOURCE)s.li[i]=s.EAU;
  rect(cx-9,cy-7,3,7,s.PIERRE);rect(cx-9,cy-9,9,3,s.PIERRE);
  rect(lacB-3,H*.600|0,2,1,s.VIDE);
  // lanternes
  const ly=H*.30;rect(W*.24,1,1,ly*.55|0,s.MUR);rond(W*.24,ly*.55,3.2*u,s.CRISTAL,1);rect(W*.40,1,1,ly*.9|0,s.MUR);rond(W*.40,ly*.9,3.8*u,s.CRISTAL,2);rect(W*.52,1,1,ly*.38|0,s.MUR);rond(W*.52,ly*.38,2.6*u,s.CRISTAL,7);
  for(let i=0;i<s.N;i++)if(s.ty[i]===s.CRISTAL)s.li[i]=0;
  for(let i=0;i<s.N;i++)if(s.ty[i]===s.TERRE)s.li[i]=210;s.prep();for(const[x,e]of[[.485,88],[.535,66]])arbre(W*x,e*Math.min(1.3,H/420));s.murir(400);
  return 20.6}

const ogive=(cx,by,w,h,f)=>{for(let y=0;y<h;y++){const hw=y<h*.55?w/2:(w/2)*Math.sqrt(Math.max(0,1-Math.pow((y-h*.55)/(h*.45),1.7)));for(let x=-hw;x<=hw;x++)f(cx+x|0,by-y|0,x,y,hw)}};
function vitraux(){
  const{W,H}=s,u=Math.min(W/220,H/390),sol=H*.86|0;
  rect(1,sol,W-2,H-sol-1,s.PIERRE);
  const ml=W*.13|0,e=Math.max(5,6*u|0),toit=H*.30|0;
  // mur gauche percé de vitraux, mur droit plein, toit en gradins
  rect(ml,toit,e,sol-toit,s.PIERRE);rect(W-e*2,toit-H*.05,e,sol-toit+H*.05,s.PIERRE);
  const nb=6,hh=(sol-toit)*.86/nb;for(let k=0;k<nb;k++)rect(ml,toit+(sol-toit)*.05+k*hh*1.07,e,hh*.80,s.VITRAIL,[0,1,2,3,5,6][k]);
  // plafond avec verrières
  for(let x=ml;x<W-e;x++){const k=(x-ml)/(W-e-ml),y=toit-H*.05*k-Math.sin(k*Math.PI)*H*.10;for(let q=0;q<e;q++)at(x,y+q,s.PIERRE)}
  const vr=[[.22,.10,4],[.40,.10,1],[.58,.10,7],[.76,.10,5]];for(const[a,b,c]of vr)for(let x=ml+(W-e-ml)*a|0;x<ml+(W-e-ml)*(a+b);x++){const k=(x-ml)/(W-e-ml),y=toit-H*.05*k-Math.sin(k*Math.PI)*H*.10;for(let q=-1;q<e+1;q++)at(x,y+q,s.VITRAIL,c)}
  // dunes, bassin et arcs intérieurs
  for(const[a,b]of[[.42,.22],[.70,.24]]){const cx=W*a,w=W*b,h=H*.30;ogive(cx,sol-1,w+8*u,h+5*u,(x,y)=>{at(x,y,s.PIERRE)});ogive(cx,sol-1,w,h,(x,y)=>{const i=y*W+x;s.ty[i]=0})}
  for(let x=ml+e;x<W*.29;x++){const h=(1-Math.pow((x-ml-e)/(W*.29-ml-e),1.4))*H*.09;for(let q=0;q<h;q++)at(x,sol-1-q,s.SABLE)}
  rect(W*.36,sol,W*.12,8*u|0,s.EAU);rect(W*.36,sol+(8*u|0),W*.12,1,s.PIERRE);
  return 9.6}

function forge(){
  const{W,H}=s,u=Math.min(W/220,H/390),sol=H*.9|0;rect(1,sol,W-2,H-sol-1,s.PIERRE);
  const cx=W*.36,cy=H*.60,r=30*u;
  for(let y=0;y<r;y++){const w=Math.sqrt(r*r-y*y);rect(cx-w,cy+y,4*u,1,s.OBSID);rect(cx+w-4*u,cy+y,4*u,1,s.OBSID)}rect(cx-9*u,cy+r-5*u,18*u,5*u,s.OBSID);
  rect(cx-r*.8,cy+3*u,r*1.6,r*.35,s.METALF);for(let i=0;i<s.N;i++)if(s.ty[i]===s.METALF)s.T[i]=2300;
  rect(cx-r-3*u,sol-H*.20,5*u,H*.20,s.PIERRE);rect(cx+r-2*u,sol-H*.20,5*u,H*.20,s.PIERRE);
  for(let x=cx-r+4*u;x<cx+r-4*u;x++)for(let q=0;q<9*u+R()*5;q++)at(x,sol-1-q,s.CHARBON);
  for(let i=0;i<s.N;i++)if(s.ty[i]===s.CHARBON){s.T[i]=1000;s.li[i]=250}
  // moules, barre de fer, glace
  rect(W*.66,sol-14*u,28*u,14*u,s.SABLE);rect(W*.64,sol-15*u,4*u,15*u,s.PIERRE);rect(W*.64+31*u,sol-15*u,4*u,15*u,s.PIERRE);
  trait(W*.60,H*.42,W*.95,H*.36,2.5*u,s.METAL);for(let y=H*.3|0;y<H*.5;y++)for(let x=W*.58|0;x<W*.76;x++){const i=y*W+x;if(s.ty[i]===s.METAL)s.T[i]=1420-(x-W*.6)*9}
  rect(W*.80,H*.36-15*u,16*u,14*u,s.GLACE);
  rect(1,H*.16,W*.3,5*u,s.PIERRE);rect(4*u,H*.16-10*u,W*.2,10*u,s.SABLE);
  return 22}

function circuit(){
  const{W,H}=s,u=Math.min(W/220,H/390),e=Math.max(2,2.2*u);const x0=W*.12,x1=W*.88,ys=[.18,.32,.46,.60].map(k=>H*k);
  rect(x0-6*u,H*.80,12*u,10*u,s.PILE);trait(x0,H*.80,x0,ys[0],e/2,s.METAL);
  ys.forEach((y,k)=>{trait(x0,y,x1,y,e/2,s.METAL);for(let q=0;q<4;q++){const x=W*(.27+q*.16)+(k&1?W*.03:0);trait(x,y,x,y+9*u,e/2,s.METAL);rond(x,y+14*u,5.5*u,s.LAMPE,(q+k*2)%8)}});
  trait(x1,ys[0],x1,H*.72,e/2,s.METAL);
  // interrupteur : un trou à combler avec du métal, puis la dynamite
  trait(x1,H*.76,x1,H*.80,e/2,s.METAL);rect(x1-10*u,H*.80,20*u,12*u,s.TNT);
  for(let x=1;x<W-1;x++){const h=H*.06+Math.sin(x/W*9)*H*.012;for(let q=0;q<h;q++)at(x,H-2-q,s.SABLE)}
  rect(W*.30,H*.86,W*.34,3*u,s.PIERRE);rect(W*.30,H*.80,3*u,H*.06,s.VERRE);rect(W*.64-3*u,H*.80,3*u,H*.06,s.VERRE);rect(W*.30+3*u,H*.82,W*.34-6*u,H*.04,s.EAU);
  return 23}

function sablier(){
  const{W,H}=s,u=Math.min(W/220,H/390),cx=W/2,cy=H*.5,h=H*.36,w=W*.33;
  const L=y=>{const k=Math.abs(y-cy)/h;return 1.8*u+Math.pow(k,.62)*w*(k>.86?Math.sqrt(Math.max(0,1-Math.pow((k-.86)/.16,2)))*1:1)};
  for(let y=cy-h;y<=cy+h;y+=.5){const a=L(y);for(let q=0;q<4*u;q++){at(cx-a-q,y,s.VERRE);at(cx+a+q,y,s.VERRE)}}
  for(let y=cy-h*.72;y<cy-3;y++){const a=L(y)-1,c=Math.min(7,Math.max(0,((y-cy+h*.72)/(h*.70)*6|0)));for(let x=cx-a;x<=cx+a;x++)at(x,y,R()<.86?s.SABLE:s.LUMA,c)}
  rect(cx-w-8*u,cy-h-7*u,w*2+16*u,7*u,s.BOIS);rect(cx-w-8*u,cy+h,w*2+16*u,7*u,s.BOIS);rect(cx-w-7*u,cy-h,4*u,h*2,s.BOIS);rect(cx+w+3*u,cy-h,4*u,h*2,s.BOIS);
  return 19.0}

function artifices(){
  const{W,H}=s,u=Math.min(W/220,H/390),sol=H*.86|0,n=relief(5,.03*220/W);
  for(let x=1;x<W-1;x++)for(let y=sol+(n(x)-.5)*H*.05|0;y<H-1;y++)at(x,y,s.PIERRE);
  for(let x=W*.06;x<W*.94;x++)for(let y=sol-H*.045|0;y<sol+H*.05;y++)if(get(x,y)===0)at(x,y,s.EAU);
  rect(W*.12,sol-H*.05,W*.76,3*u,s.PIERRE);const y=sol-H*.05;
  rect(W*.12,y-2,W*.76,2,s.POUDRE);
  for(let k=0;k<9;k++){const x=W*(.16+k*.085);rect(x-2*u,y-11*u,2*u,9*u,s.MUR);rect(x+4*u,y-11*u,2*u,9*u,s.MUR);rect(x,y-6*u,4*u,6*u-2,s.ARTIFICE,k%8)}
  const x=W*.115;s.put((y-3|0)*W+(x+3|0),s.FEU);for(let q=0;q<8;q++){const i=(y-2|0)*W+(W*.12+q|0);s.T[i]=500}
  return 22.5}

export const SCENES=[['Vallée','Un volcan, un lac, une grotte',vallee],['Vitraux','Le soleil traverse la couleur',vitraux],['Forge','Métal en fusion et braises',forge],['Circuit','Ferme le contact en bas à droite',circuit],['Sablier','Retourne-le avec la gravité',sablier],['Artifices','La mèche est déjà allumée',artifices],['Vide','Une page blanche',()=>12]];
