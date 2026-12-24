import*as T from'three';import{OrbitControls}from'three/examples/jsm/controls/OrbitControls.js';import{RoomEnvironment}from'three/examples/jsm/environments/RoomEnvironment.js';
import{h,note,decoder}from'./outils.js';
export async function pixels(buf,ext){let d;if(ext==='tga'){const{TGALoader}=await import('three/examples/jsm/loaders/TGALoader.js');d=new TGALoader().parse(buf);return{w:d.width,h:d.height,d:d.data}}
 if(ext==='hdr'){const{RGBELoader}=await import('three/examples/jsm/loaders/RGBELoader.js');d=new RGBELoader().setDataType(T.FloatType).parse(buf)}else{const{EXRLoader}=await import('three/examples/jsm/loaders/EXRLoader.js');d=new EXRLoader().setDataType(T.FloatType).parse(buf)}
 const n=d.data.length/(d.width*d.height),o=new Uint8Array(d.width*d.height*4);for(let y=0;y<d.height;y++)for(let x=0;x<d.width;x++){const s=((ext==='exr'?d.height-1-y:y)*d.width+x)*n,t=(y*d.width+x)*4;for(let k=0;k<3;k++){const v=Math.max(0,d.data[s+(n>2?k:0)]);o[t+k]=255*Math.pow(v/(1+v*.6),1/2.2)}o[t+3]=255}return{w:d.width,h:d.height,d:o}}
async function charger(buf,ext){const txt=()=>decoder(new Uint8Array(buf)),mat=(c=0xc9d2de)=>new T.MeshStandardMaterial({color:c,roughness:.55,metalness:.1,side:T.DoubleSide});
 const geo=g=>{if(!g.attributes.normal)g.computeVertexNormals();const m=mat(g.attributes.color?0xffffff:undefined);m.vertexColors=!!g.attributes.color;return new T.Mesh(g,m)};
 switch(ext){
 case'glb':case'gltf':{const[{GLTFLoader},{MeshoptDecoder}]=await Promise.all([import('three/examples/jsm/loaders/GLTFLoader.js'),import('three/examples/jsm/libs/meshopt_decoder.module.js')]);const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(buf,'');g.scene.animations=g.animations;return g.scene}
 case'stl':return geo(new(await import('three/examples/jsm/loaders/STLLoader.js')).STLLoader().parse(buf));
 case'ply':{const g=new(await import('three/examples/jsm/loaders/PLYLoader.js')).PLYLoader().parse(buf);return g.index?geo(g):new T.Points(g,new T.PointsMaterial({size:.01,vertexColors:!!g.attributes.color}))}
 case'obj':{const o=new(await import('three/examples/jsm/loaders/OBJLoader.js')).OBJLoader().parse(txt());o.traverse(m=>{if(m.isMesh)m.material=mat()});return o}
 case'fbx':return new(await import('three/examples/jsm/loaders/FBXLoader.js')).FBXLoader().parse(buf,'');
 case'3mf':return new(await import('three/examples/jsm/loaders/3MFLoader.js')).ThreeMFLoader().parse(buf);
 case'amf':return new(await import('three/examples/jsm/loaders/AMFLoader.js')).AMFLoader().parse(buf);
 case'dae':return new(await import('three/examples/jsm/loaders/ColladaLoader.js')).ColladaLoader().parse(txt(),'').scene;
 case'3ds':return new(await import('three/examples/jsm/loaders/TDSLoader.js')).TDSLoader().parse(buf,'');
 case'usdz':return new(await import('three/examples/jsm/loaders/USDZLoader.js')).USDZLoader().parse(buf);
 case'wrl':return new(await import('three/examples/jsm/loaders/VRMLLoader.js')).VRMLLoader().parse(txt(),'');
 case'gcode':return new(await import('three/examples/jsm/loaders/GCodeLoader.js')).GCodeLoader().parse(txt());
 case'pcd':return new(await import('three/examples/jsm/loaders/PCDLoader.js')).PCDLoader().parse(buf);
 case'xyz':{const g=new(await import('three/examples/jsm/loaders/XYZLoader.js')).XYZLoader().parse(txt());return new T.Points(g,new T.PointsMaterial({size:.02,vertexColors:!!g.attributes.color}))}
 case'lwo':{const r=new(await import('three/examples/jsm/loaders/LWOLoader.js')).LWOLoader().parse(buf,'','m'),g=new T.Group();g.add(...r.meshes);return g}
 case'vox':{const{VOXLoader,VOXMesh}=await import('three/examples/jsm/loaders/VOXLoader.js');const g=new T.Group();for(const c of new VOXLoader().parse(buf))g.add(new VOXMesh(c));return g}}
 throw Error('Modèle non pris en charge')}
export async function modele(f,ext){const o=await charger(await f.arrayBuffer(),ext);let tri=0,mail=0;o.traverse(m=>{if(m.geometry){mail++;const g=m.geometry;if(m.isMesh)tri+=(g.index?g.index.count:g.attributes.position.count)/3*(m.count||1)}});if(!mail)throw Error('Le fichier est lisible, mais il ne contient aucun objet 3D');
 const cv=h('canvas',{class:'scene','aria-label':'Modèle 3D, fais-le tourner au doigt'}),r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=T.ACESFilmicToneMapping;
 const s=new T.Scene(),pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;const sol=new T.DirectionalLight(0xffffff,1.6);sol.position.set(3,5,4);s.add(sol);
 const piv=new T.Group();piv.add(o);s.add(piv);o.updateMatrixWorld(true);if(['stl','3mf','gcode','amf'].includes(ext)&&ext!=='gcode')piv.rotation.x=-Math.PI/2;piv.updateMatrixWorld(true);
 const bx=new T.Box3().setFromObject(piv),t=bx.getSize(new T.Vector3()),R=t.length()/2||1;piv.position.sub(bx.getCenter(new T.Vector3()));o.traverse(m=>{if(m.isPoints)m.material.size=R/120});
 const cam=new T.PerspectiveCamera(40,1,R/200,R*50);cam.position.set(R*1.5,R*1.0,R*2.2);const c=new OrbitControls(cam,cv);c.enableDamping=true;c.autoRotate=!matchMedia('(prefers-reduced-motion:reduce)').matches;c.autoRotateSpeed=1.2;c.addEventListener('start',()=>c.autoRotate=false);
 const mx=o.animations?.length?new T.AnimationMixer(o):null;if(mx)mx.clipAction(o.animations[0]).play();const ck=new T.Clock();
 r.setAnimationLoop(()=>{const w=cv.clientWidth,ht=cv.clientHeight;if(!w)return;const q=r.getPixelRatio();if(cv.width!==Math.floor(w*q)||cv.height!==Math.floor(ht*q)){r.setSize(w,ht,false);cam.aspect=w/ht;cam.updateProjectionMatrix()}mx?.update(ck.getDelta());c.update();r.render(s,cam)});
 const nf=x=>x.toLocaleString('fr-FR',{maximumFractionDigits:2});return{el:h('div',{},cv,note('Un doigt pour tourner, deux pour zoomer.')),info:{Triangles:Math.round(tri).toLocaleString('fr-FR'),Maillages:mail,Taille:`${nf(t.x)} × ${nf(t.y)} × ${nf(t.z)}`},fin(){r.setAnimationLoop(null);c.dispose();pm.dispose();r.dispose();r.forceContextLoss()}}}
