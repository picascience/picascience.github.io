export function h(tag,at={},...kids){const e=document.createElement(tag);for(const[k,v]of Object.entries(at||{})){if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;else e.setAttribute(k,v===true?'':v)}e.append(...kids.flat().filter(x=>x!=null&&x!==false));return e}
export const extOf=n=>{n=n.toLowerCase();if(n.endsWith('.tar.gz'))return'tgz';const i=n.lastIndexOf('.');return i<0||i===n.length-1?'':n.slice(i+1)};
export const taille=n=>n<1024?n+' octets':n<1048576?(n/1024).toFixed(1).replace('.',',')+' Ko':n<1073741824?(n/1048576).toFixed(1).replace('.',',')+' Mo':(n/1073741824).toFixed(2).replace('.',',')+' Go';
export const lire=(f,a=0,b=f.size)=>f.slice(a,b).arrayBuffer().then(x=>new Uint8Array(x));
export const hex=n=>n.toString(16).padStart(2,'0');
export function decoder(u){if(u[0]===0xff&&u[1]===0xfe)return new TextDecoder('utf-16le').decode(u);if(u[0]===0xfe&&u[1]===0xff)return new TextDecoder('utf-16be').decode(u);try{return new TextDecoder('utf-8',{fatal:true}).decode(u)}catch{}
 // une coupure au milieu d'un caractère accentué n'en fait pas un fichier binaire
 try{return new TextDecoder('utf-8',{fatal:true}).decode(u.subarray(0,u.length-3))}catch{}return new TextDecoder('windows-1252').decode(u)}
export function estTexte(u){if(!u.length)return true;if((u[0]===0xff&&u[1]===0xfe)||(u[0]===0xfe&&u[1]===0xff))return true;let bad=0;for(const c of u){if(c===0)return false;if(c<9||(c>13&&c<32&&c!==27))bad++}return bad/u.length<.01}
const urls=[];export const url=b=>{const u=URL.createObjectURL(b);urls.push(u);return u};export const libererUrls=()=>{urls.splice(0).forEach(u=>URL.revokeObjectURL(u))};
export const note=t=>h('p',{class:'note'},t);
const scripts={};export const script=src=>scripts[src]??=new Promise((ok,ko)=>document.head.append(h('script',{src,onload:ok,onerror:()=>{delete scripts[src];ko(Error('module introuvable'))}})));
export async function partager(blob,nom){const f=new File([blob],nom,{type:blob.type||'application/octet-stream'});if(/iPhone|iPad|Android/.test(navigator.userAgent)&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
 const a=h('a',{href:URL.createObjectURL(blob),download:nom});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
