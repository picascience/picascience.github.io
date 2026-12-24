import{estPerso}from'./perso.js';
const s=x=>x.split(' ');
// type : famille, extensions vraiment affichées
export const K={
 image:['image',s('png apng jpg jpeg jfif pjpeg jpe gif webp avif svg bmp dib ico cur')],
 heic:['image',s('heic heif hif')],tiff:['image',s('tif tiff')],psd:['image',s('psd psb')],
 raw:['image',s('cr2 cr3 nef arw dng raf orf rw2 pef srw')],
 pixels:['image',s('tga hdr exr ppm pgm pbm pnm qoi')],
 zipimg:['image',s('kra ora sketch procreate fig ggb odg fcstd key pages')],
 video:['video',s('mp4 m4v mov webm mkv 3gp ogv')],audio:['audio',s('mp3 wav m4a aac ogg oga opus flac aif aiff caf weba m4b')],
 pdf:['doc',s('pdf ai')],docx:['doc',s('docx docm dotx')],odt:['doc',s('odt ott odp')],pptx:['doc',s('pptx pptm ppsx potx')],rtf:['doc',['rtf']],epub:['doc',['epub']],md:['doc',s('md markdown')],
 tableau:['tableau',s('xlsx xlsm xlsb xls xlt xltx ods fods numbers csv tsv dbf dif slk')],
 zip:['archive',s('zip jar apk ipa cbz kmz xpi vsix whl aar war mcpack mcworld mcaddon crx')],
 archive:['archive',s('7z rar cbr tar tgz gz bz2 xz iso cab cpio lzh lha deb ar xar')],
 modele:['3d',s('glb gltf obj stl fbx 3mf ply dae 3ds usdz vox wrl amf gcode xyz pcd lwo')],blend:['3d',['blend','blend1']],
 police:['police',s('ttf otf woff woff2')],html:['code',s('html htm xhtml')],ipynb:['code',['ipynb']],
};
export const parExt={};for(const[k,[,e]]of Object.entries(K))for(const x of e)parExt[x]??=k;
const a=(u,o,t)=>{for(let i=0;i<t.length;i++)if(u[o+i]!==t.charCodeAt(i))return false;return true},b=(u,...v)=>v.every((x,i)=>u[i]===x);
// Lit les premiers octets : [type, nom lisible, extensions compatibles]
export function flairer(u){
 if(estPerso(u))return['perso','Fichier au format MK',null];
 if(b(u,0x89,80,78,71))return['image','PNG',s('png apng')];if(b(u,0xff,0xd8,0xff))return['image','JPEG',s('jpg jpeg jfif pjpeg jpe')];if(a(u,0,'GIF8'))return['image','GIF',['gif']];
 if(a(u,0,'RIFF'))return a(u,8,'WEBP')?['image','WebP',['webp']]:a(u,8,'WAVE')?['audio','WAV',['wav']]:a(u,8,'AVI ')?['inconnu','Vidéo AVI',['avi']]:null;
 if(a(u,0,'%PDF'))return['pdf','PDF',s('pdf ai')];if(a(u,0,'8BPS'))return['psd','Photoshop',s('psd psb')];if(a(u,0,'glTF'))return['modele','Modèle glTF binaire',['glb'],'glb'];
 if(a(u,0,'BLENDER'))return['blend','Blender',s('blend blend1')];if(a(u,0,'qoif'))return['pixels','QOI',['qoi'],'qoi'];
 if(a(u,4,'ftyp')){const m=String.fromCharCode(...u.slice(8,12));if(/hei|hev|mif1|msf1/.test(m))return['heic','HEIC',s('heic heif hif avif')];if(/avi[fs]/.test(m))return['image','AVIF',['avif']];if(m==='crx ')return['raw','Photo brute Canon',['cr3']];if(/M4A|M4B/.test(m))return['audio','Son MPEG-4',s('m4a m4b mp4')];return['video','Vidéo MPEG-4',s('mp4 m4v mov 3gp m4a m4b')]}
 if(b(u,0x1a,0x45,0xdf,0xa3))return['video','Vidéo Matroska ou WebM',s('mkv webm mka weba')];if(a(u,0,'fLaC'))return['audio','FLAC',['flac']];if(a(u,0,'ID3'))return['audio','MP3',['mp3']];
 if(a(u,0,'7z\xbc\xaf'))return['archive','7-Zip',['7z']];if(a(u,0,'Rar!'))return['archive','RAR',s('rar cbr')];
 if(b(u,0x50,0x4b,3,4)||b(u,0x50,0x4b,5,6))return['zip','ZIP',null];
 if(a(u,0,'wOFF')||a(u,0,'wOF2'))return['police','Police web',s('woff woff2')];if(a(u,0,'OTTO')||b(u,0,1,0,0,0))return['police','Police',s('ttf otf')];
 if(a(u,0,'{\\rtf'))return['rtf','Texte RTF',s('rtf doc')];if(a(u,0,'SQLite format 3'))return['inconnu','Base de données SQLite',null];
 if(a(u,257,'ustar'))return['archive','TAR',['tar']];return null}
