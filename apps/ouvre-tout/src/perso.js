// Format « MK » : le format de fichier inventé pour Karim.
//  0-3  signature choisie (4 lettres)    4-7  1A 'M' 'K' 'X' : marque de famille, commune à toutes les extensions perso
//  8    version (1)    9  options (bit 0 = mot de passe)    10-11  réservés (0)
//  12-15 taille de la fiche (petit-boutiste)    16…  fiche JSON, puis contenu
//  Avec mot de passe : 16-31 sel, 32-43 vecteur, 44… fiche + contenu chiffrés (AES-GCM, clé PBKDF2)
const enc=new TextEncoder(),dec=new TextDecoder();
export const estPerso=u=>u[4]===0x1a&&u[5]===77&&u[6]===75&&u[7]===88;
async function cle(mdp,sel){const k=await crypto.subtle.importKey('raw',enc.encode(mdp),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:sel,iterations:310000},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
export async function creer({ext,sig,titre,texte,fichier,mdp}){
 const t=enc.encode(texte||''),f=fichier?new Uint8Array(await fichier.arrayBuffer()):new Uint8Array();
 const fiche=enc.encode(JSON.stringify({ext,titre,date:new Date().toISOString(),texte:t.length,fichier:fichier?{nom:fichier.name,type:fichier.type,taille:f.length}:null}));
 const tete=new Uint8Array(16);tete.set(enc.encode(sig).slice(0,4));tete.set([0x1a,77,75,88],4);tete[8]=1;tete[9]=mdp?1:0;new DataView(tete.buffer).setUint32(12,fiche.length,true);
 let parts=[tete,fiche,t,f];
 if(mdp){const sel=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),clair=new Uint8Array(await new Blob([fiche,t,f]).arrayBuffer());
  const c=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:tete},await cle(mdp,sel),clair);parts=[tete,sel,iv,new Uint8Array(c)]}
 return new Blob(parts,{type:'application/octet-stream'})}
export async function ouvrir(u,mdp){
 const tete=u.slice(0,16),n=new DataView(tete.buffer).getUint32(12,true),sig=dec.decode(u.slice(0,4)),chiffre=!!(u[9]&1);let c=u.subarray(16);
 if(u[8]!==1)throw Error('Version de format inconnue');
 if(chiffre){if(mdp==null)return{sig,chiffre,verrou:true};
  try{c=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(32,44),additionalData:tete},await cle(mdp,u.slice(16,32)),u.slice(44)))}catch{throw Error('Mot de passe incorrect, ou fichier abîmé.')}}
 const m=JSON.parse(dec.decode(c.subarray(0,n))),t=dec.decode(c.subarray(n,n+m.texte));
 return{sig,chiffre,meta:m,texte:t,fichier:m.fichier?new File([c.slice(n+m.texte)],m.fichier.nom,{type:m.fichier.type}):null}}
export function zones(u){const n=new DataView(u.buffer,u.byteOffset).getUint32(12,true),z=[[0,4,'sig','Ta signature'],[4,8,'marque','Marque de famille MK'],[8,12,'opt','Version et options'],[12,16,'len','Taille de la fiche']];
 return u[9]&1?[...z,[16,44,'opt','Sel et vecteur du chiffrement'],[44,u.length,'data','Contenu chiffré']]:[...z,[16,16+n,'fiche','Fiche (titre, date…)'],[16+n,u.length,'data','Ton contenu']]}
