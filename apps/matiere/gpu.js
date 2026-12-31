// Matière — rendu : illumination globale 2D par "radiance cascades", entièrement sur le GPU (WebGL2).
import {M} from './sim.js';
export const TEINTES=['#ff4b3e','#ff9b2f','#ffd84a','#4fe07a','#35d6e8','#4a83ff','#a866ff','#ff6bc0'];
const lin=h=>[1,3,5].map(o=>Math.pow(parseInt(h.slice(o,o+2),16)/255,2.2));
const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
const vec3 HUE[8]=vec3[8](${TEINTES.map(h=>'vec3('+lin(h).map(v=>v.toFixed(4)).join(',')+')').join(',')});
vec3 corpsNoir(float t8){float t=t8*12.5-273.;float e=max(0.,(t-520.)/1000.);
  return min(e*e,3.2)*2.5*vec3(1.,clamp((t-780.)/2300.,.03,.88),clamp((t-1500.)/1900.,0.,.9));}
uniform sampler2D uLut;
void matiere(vec4 c,out vec3 alb,out float op,out vec3 sig,out vec3 em){
  int t=int(c.r*255.+.5);alb=vec3(0);op=0.;sig=vec3(0);em=vec3(0);if(t==0||t>63)return;
  vec4 a=texelFetch(uLut,ivec2(t,0),0),b=texelFetch(uLut,ivec2(t,1),0),s=texelFetch(uLut,ivec2(t,2),0),e=texelFetch(uLut,ivec2(t,3),0);
  int sh=int(c.g*255.+.5);float li=c.a*255.;int mode=int(e.a+.5);
  op=a.a;sig=s.rgb;em=e.rgb;
  vec3 hue=HUE[sh>>5];float gr=float(sh&31)/31.;
  if(mode==1){alb=hue*(.55+.45*gr);em=hue*s.a*(.8+.4*gr);if(t==41){float f=min(1.,li/110.);em*=f;sig*=f;}}
  else if(mode==5){alb=hue*(.5+.3*gr);sig=-log(hue*.96+.012)*.16;}
  else{alb=mix(a.rgb,b.rgb,c.g);
    if(mode==2){float f=li/255.;em=hue*(f*2.6);alb=mix(alb,hue,.35);}
    else if(mode==3){em=e.rgb*(li>0.?.5*li/7.:0.);}
    else if(mode==6){em=vec3(.75,.45,1.)*(li/255.)*2.5;}
    else if(mode==4){float f=min(1.,li/16.);em=(corpsNoir(c.b*255.)+vec3(1.1,.36,.05)*.5)*f;}
  }
  if(t==12)alb*=1.-.45*min(1.,li/120.);
  if(mode!=4&&t!=41)em+=corpsNoir(c.b*255.)*(.62+.6*c.g);
}
`;
const FS_SCENE=HEAD+`
uniform sampler2D uCells,uIrr;uniform ivec2 uSim;uniform vec2 uGi;
layout(location=0)out vec4 oJ;layout(location=1)out vec4 oS;
void main(){ivec2 p=ivec2(gl_FragCoord.xy);if(p.x>=uSim.x||p.y>=uSim.y){oJ=vec4(0);oS=vec4(0);return;}
  vec3 alb,sig,em;float op;matiere(texelFetch(uCells,p,0),alb,op,sig,em);
  vec2 uv=gl_FragCoord.xy/uGi*.5;
  vec3 irr=(textureLod(uIrr,uv,0.).rgb+textureLod(uIrr,uv+vec2(.5,0),0.).rgb+textureLod(uIrr,uv+vec2(0,.5),0.).rgb+textureLod(uIrr,uv+.5,0.).rgb)*.25;
  oJ=vec4(min(sig*(em+alb*irr*.85*op),vec3(40)),1);oS=vec4(sig,1);}`;
const FS_CASC=HEAD+`
uniform sampler2D uJ,uS,uUp;uniform int uL,uLast;uniform vec2 uGi;uniform ivec2 uSim;
uniform vec3 uZen,uHor,uSunC,uSol;uniform vec2 uSun;out vec4 o;
vec3 ciel(vec2 d){float u=-d.y;vec3 c=mix(uHor,uZen,smoothstep(0.,.9,u))*smoothstep(-.12,.12,u)+uSol*smoothstep(.1,-.4,u);
  float s=max(0.,dot(d,uSun));return c+uSunC*(pow(s,420.)*5.+pow(s,24.)*.22);}
void main(){
  ivec2 px=ivec2(gl_FragCoord.xy),np=ivec2(uGi)>>uL;int td=2<<uL;ivec2 tile=px/np,pr=px%np;int d=tile.y*td+tile.x;
  float an=(float(d)+.5)/float(td*td)*6.28318531;vec2 dir=vec2(cos(an),sin(an));
  vec2 org=(vec2(pr)+.5)*float(1<<uL);
  float len=float(1<<(2*uL)),t0=(len-1.)/3.;
  int mip=max(0,uL-2);float ds=float(1<<mip);int n=int(len/ds);
  vec3 L=vec3(0),Tr=vec3(1);vec2 lim=vec2(uSim);
  for(int i=0;i<n;i++){vec2 p=org+dir*(t0+(float(i)+.5)*ds);
    if(p.x<0.||p.y<0.||p.x>lim.x||p.y>lim.y)break;
    vec3 s=textureLod(uS,p/uGi,float(mip)).rgb;
    if(s.r+s.g+s.b<1e-4)continue;
    vec3 a=exp(-s*ds);L+=Tr*textureLod(uJ,p/uGi,float(mip)).rgb*(1.-a)/max(s,1e-4);Tr*=a;
    if(max(Tr.r,max(Tr.g,Tr.b))<.004)break;}
  if(uL==uLast)L+=Tr*ciel(dir);
  else{ivec2 n2=np/2;int t2=td*2;vec2 q=clamp(org/float(2<<uL),vec2(.5),vec2(n2)-.5);vec3 u=vec3(0);
    for(int k=0;k<4;k++){int e=d*4+k;u+=textureLod(uUp,(vec2(ivec2(e%t2,e/t2)*n2)+q)/(uGi*2.),0.).rgb;}
    L+=Tr*u*.25;}
  o=vec4(L,1);}`;
const FS_VUE=HEAD+`
uniform sampler2D uCells,uIrr,uJ;uniform ivec2 uSim;uniform vec2 uGi,uRes,uShake;uniform vec3 uZen,uHor,uSunC;uniform vec2 uSun;uniform float uNuit,uExpo,uTime;out vec4 o;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 halo(vec2 u,float l){vec2 k=exp2(l)/uGi;vec3 a=vec3(0);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)a+=textureLod(uJ,u+vec2(i,j)*k*.8,l).rgb*float((2-abs(i))*(2-abs(j)));return a/16.;}
float dn(ivec2 p){p=clamp(p,ivec2(0),uSim-1);int t=int(texelFetch(uCells,p,0).r*255.+.5);return t==0||t>63?0.:texelFetch(uLut,ivec2(t,0),0).a;}
void main(){
  vec2 uv=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes;vec2 s=1.+uv*vec2(uSim-2)+uShake;s=clamp(s,vec2(.01),vec2(uSim)-.01);ivec2 p=ivec2(s);
  vec4 c=texelFetch(uCells,p,0);vec3 alb,sig,em;float op;matiere(c,alb,op,sig,em);int t=int(c.r*255.+.5);
  vec2 g=vec2(dn(p+ivec2(1,0))+.6*dn(p+ivec2(2,0))-dn(p-ivec2(1,0))-.6*dn(p-ivec2(2,0)),dn(p+ivec2(0,1))+.6*dn(p+ivec2(0,2))-dn(p-ivec2(0,1))-.6*dn(p-ivec2(0,2)));
  vec2 nrm=-g*.55;
  // on éclaire au centre de la cellule pour les grains, en continu pour l'air
  vec2 lp=(op>.5?vec2(p)+.5+nrm*.7:s);lp=clamp(lp,vec2(.5),vec2(uSim)-.5);vec2 iu=lp/uGi*.5;
  vec3 irr=vec3(0);for(int k=0;k<4;k++){float a=(float(k)+.5)*1.5707963;vec2 d=vec2(cos(a),sin(a));
    irr+=textureLod(uIrr,iu+vec2(k&1,k>>1)*.5,0.).rgb*.25*max(.15,1.+1.1*dot(nrm,d));}
  // fond : ciel, soleil, étoiles, lumière diffusée dans l'air
  vec3 bg=mix(uHor,uZen,smoothstep(1.,.05,uv.y))*.42;
  vec2 q=floor(uv*uRes/3.);float st=h21(q);if(st>.9982){bg+=vec3(.75,.85,1.)*uNuit*(st-.9982)*260.*(.6+.4*sin(uTime*1.7+st*9e3))*smoothstep(.95,.3,uv.y);}
  // crêtes lointaines, noyées dans la brume
  for(int k=0;k<3;k++){float f=float(k),x=uv.x*(2.2+f*1.3)+f*3.7;float y=.50+f*.075-.055*sin(x*1.9+f)-.03*sin(x*4.7+f*2.)-.012*sin(x*11.3)-.006*sin(x*23.+f);
    bg=mix(bg,mix(uHor*.36,uZen*.16+uHor*.03,(f+1.)/3.),smoothstep(-.0015,.0015,uv.y-y)*.92);}
  bg+=irr*.07;
  vec3 amb=(uHor*.5+uZen*.5)*.5+vec3(.016,.019,.032);vec3 col=mix(bg*exp(-sig*5.),alb*(irr*1.7+amb*(1.+.7*dot(nrm,vec2(-.4,-.9)))),op);
  if(t==3||t==21||t==13||t==22||t==29){float up=dn(p-ivec2(0,1));if(up<.05)col+=irr*.22+em*.3;}
  if(t==4||t==17||t==25){float e=clamp(length(g),0.,1.);col+=irr*e*.28;}
  if(t==37)col+=vec3(.8,.5,1.)*smoothstep(.2,1.4,length(g))*1.3;col+=em*(op<.01?.95:.8);
  vec2 ju=s/uGi;col+=halo(ju,2.)*.24+halo(ju,3.)*.2+halo(ju,4.)*.2;
  col*=uExpo;
  col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
  col=pow(clamp(col,0.,1.),vec3(1./2.2));
  col+=(h21(gl_FragCoord.xy+fract(uTime)*61.)-.5)/160.;
  o=vec4(col,1);}`;

export function creer(cv){
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
  if(!gl)return null;
  if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return null;
  const prog=fs=>{const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);
      if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
  const P1=prog(FS_SCENE),P2=prog(FS_CASC),P3=prog(FS_VUE);
  gl.bindVertexArray(gl.createVertexArray());
  const tex=(w,h,ifo,f,ty,min,mag,data=null)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,ifo,w,h,0,f,ty,data);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,min);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,mag);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
  const fbo=(...ts)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);ts.forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0));gl.drawBuffers(ts.map((_,i)=>gl.COLOR_ATTACHMENT0+i));
    gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return f};
  // table des matières
  const L=new Float32Array(64*4*4);for(const m of M){const w=(r,v)=>L.set(v,(r*64+m.id)*4);const s=Array.isArray(m.sig)?m.sig:[m.sig,m.sig,m.sig];
    w(0,[...lin(m.c1),m.op]);w(1,[...lin(m.c2),0]);w(2,[...s,m.e]);w(3,[...lin(m.em).map(v=>v*(m.mode===3?1:m.e)),m.mode])}
  const lut=tex(64,4,gl.RGBA32F,gl.RGBA,gl.FLOAT,gl.NEAREST,gl.NEAREST,L);
  let W,H,GW,GH,NL,cells,J,Sg,fS,C=[],fC=[],buf;
  const HF=[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT];
  function taille(w,h){
    [cells,J,Sg,...C].forEach(t=>t&&gl.deleteTexture(t));[fS,...fC].forEach(f=>f&&gl.deleteFramebuffer(f));
    W=w;H=h;GW=Math.ceil(w/32)*32;GH=Math.ceil(h/32)*32;NL=6;buf=new Uint8Array(w*h*4);
    cells=tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST,gl.NEAREST);
    J=tex(GW,GH,...HF,gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR);Sg=tex(GW,GH,...HF,gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR);fS=fbo(J,Sg);
    // deux textures en alternance suffisent, plus la cascade 0 gardée pour les rebonds
    C=[0,1,2].map(()=>tex(GW*2,GH*2,...HF,gl.LINEAR,gl.LINEAR));fC=C.map(t=>fbo(t));
    return buf}
  const bind=(P,l)=>l.forEach(([n,t],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(P.u[n],i)});
  const tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
  function lumiere(c){
    gl.useProgram(P1.p);gl.bindFramebuffer(gl.FRAMEBUFFER,fS);gl.viewport(0,0,GW,GH);bind(P1,[['uCells',cells],['uIrr',C[0]],['uLut',lut]]);
    gl.uniform2i(P1.u.uSim,W,H);gl.uniform2f(P1.u.uGi,GW,GH);tri();
    gl.bindTexture(gl.TEXTURE_2D,J);gl.generateMipmap(gl.TEXTURE_2D);gl.bindTexture(gl.TEXTURE_2D,Sg);gl.generateMipmap(gl.TEXTURE_2D);
    gl.useProgram(P2.p);gl.viewport(0,0,GW*2,GH*2);const u=P2.u;gl.uniform2f(u.uGi,GW,GH);gl.uniform2i(u.uSim,W,H);gl.uniform1i(u.uLast,NL-1);
    gl.uniform3fv(u.uZen,c.zen);gl.uniform3fv(u.uHor,c.hor);gl.uniform3fv(u.uSunC,c.sunC);gl.uniform3fv(u.uSol,c.sol);gl.uniform2fv(u.uSun,c.sun);
    let prev=1;
    for(let l=NL-1;l>=0;l--){const dst=l===0?0:3-prev;gl.bindFramebuffer(gl.FRAMEBUFFER,fC[dst]);bind(P2,[['uJ',J],['uS',Sg],['uUp',C[prev]],['uLut',lut]]);gl.uniform1i(u.uL,l);tri();prev=dst}
  }
  function vue(c,time,shake){
    gl.useProgram(P3.p);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);const u=P3.u;
    bind(P3,[['uCells',cells],['uIrr',C[0]],['uJ',J],['uLut',lut]]);gl.uniform2i(u.uSim,W,H);gl.uniform2f(u.uGi,GW,GH);gl.uniform2f(u.uRes,cv.width,cv.height);
    gl.uniform2f(u.uShake,(Math.random()-.5)*shake,(Math.random()-.5)*shake);gl.uniform3fv(u.uZen,c.zen);gl.uniform3fv(u.uHor,c.hor);
    gl.uniform1f(u.uNuit,c.nuit);gl.uniform1f(u.uExpo,c.expo);gl.uniform1f(u.uTime,time%1000);tri()}
  function envoie(){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,cells);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,buf)}
  return{gl,taille,envoie,lumiere,vue}
}
// couleurs du ciel selon l'heure (0–24)
export function ciel(h){
  const e=Math.sin((h-6)/12*Math.PI),j=Math.max(0,Math.min(1,(e+.08)/.45)),cr=Math.exp(-Math.pow((e-.04)/.2,2));
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),add=(a,b,k)=>a.map((v,i)=>v+b[i]*k);
  let zen=mix([.010,.014,.042],[.20,.40,.86],j),hor=mix([.022,.028,.075],[.62,.74,.92],j);
  zen=add(zen,[.12,.06,.20],cr*.7);hor=add(hor,[1.0,.36,.14],cr*.75);
  const nuit=1-j,a=(h-6)/12*Math.PI,b=((h+(h<12?24:0))-18)/12*Math.PI;
  const s=e>-.03?[-Math.cos(a),-Math.max(.06,Math.sin(a))]:[-Math.cos(b),-Math.max(.25,Math.sin(b))],m=Math.hypot(...s);
  const sunC=e>-.03?mix([6,2.1,.6],[7.5,6.8,5.6],Math.min(1,Math.max(0,e)*1.7)).map(v=>v*Math.min(1,(e+.03)*9)*5.2):[.5,.62,1].map(v=>v*Math.min(1,(-e-.03)*6)*.9);
  return{zen,hor,sunC,sun:[s[0]/m,s[1]/m],sol:[zen[0]*.12+.004,zen[1]*.12+.004,zen[2]*.12+.006],nuit:Math.pow(nuit,2),expo:1.75-.95*j-.4*cr*j}
}
