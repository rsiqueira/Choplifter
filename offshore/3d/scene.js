'use strict';
(async()=>{
const poster=document.getElementById('poster');
const baked=[];
const previews=[...document.querySelectorAll('[data-baked]')];
const decoded=Promise.all(previews.map(img=>img.decode().catch(()=>{})));
const T=THREE,$=id=>document.getElementById(id),canvas=document.querySelector('canvas');
const V=(...a)=>new T.Vector3(...a),{PI,sin,cos}=Math,clamp=T.MathUtils.clamp;
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})}
catch(e){$('starting').hidden=true;$('error').hidden=false;for(const id of ['twin','ia','training','explore'])$(id).hidden=true;if(poster)$('tour').hidden=true;$('error').textContent=tr('WebGL indisponível. Ative a aceleração gráfica ou abra o jogo 2D.');return}
// Count presented scene updates, not RAF callbacks or individual CCTV passes.
const fps=$('fps'),fpsStats=$('fpsStats');
const info=renderer.info;
const fpsTime=$('fpsTime');
let lastTenth=-1,shadowTenth,waitingForShadows=!!poster;
function formatTenths(t){
  const pad=n=>String(n).padStart(2,'0');
  return pad(Math.floor(t/600))+':'+pad(Math.floor(t/10)%60)+(english?'.':',')+t%10;
}
function updateTimer(){
  // Navigation time includes loading and continues while the panel is hidden.
  const tenth=Math.floor(performance.now()/100);
  if(tenth===lastTenth)return;
  lastTenth=tenth;
  const shadows=shadowTenth!=null?formatTenths(shadowTenth):waitingForShadows?'…':'';
  fpsTime.textContent=tr('Tempo total')+' '+formatTenths(tenth)+(shadows?' · '+tr('Sombras')+' '+shadows:'');
}
let sampleStart,frames,renderId,lastTick,peak,peakUntil,lastTextures,lastPrograms,lastStats;
function resetFPS(){
  info.reset();
  frames=0;sampleStart=performance.now();renderId=info.render.frame;
  lastTick=peak=peakUntil=0;lastStats='';
  lastTextures=info.memory.textures;lastPrograms=info.programs.length;
  fpsStats.textContent='… FPS';
  updateTimer();
}
function toggleFPS(){
  fps.hidden=!fps.hidden;
  // Accumulate shadows, displays and water passes until the next frame.
  info.autoReset=fps.hidden;
  if(!fps.hidden)resetFPS();
}
$('fpsClose').onclick=toggleFPS;
addEventListener('keydown',e=>{
  if(e.key!=='?'||e.repeat||e.ctrlKey||e.metaKey||e.target.isContentEditable||
    e.target.matches?.('textarea,select,input:not([type=range])'))return;
  toggleFPS();
});
document.addEventListener('visibilitychange',()=>{if(!fps.hidden)resetFPS()});
function sampleFPS(now){
  if(fps.hidden)return;
  updateTimer();
  const {frame,calls,triangles}=info.render;
  const textures=info.memory.textures,programs=info.programs.length;
  const stats=()=>calls+tr(' chamadas · ')+Math.round(triangles/1000)+tr(' mil triângulos');
  if(frame!==renderId){
    frames++;renderId=frame;
    const dt=now-lastTick;
    if(lastTick&&dt>0&&(dt>peak||now>=peakUntil)){
      peak=dt;peakUntil=now+10000;
      const location=reveal<1?tr('recuo ')+Math.round(reveal*100)+'%':
        document.body.classList.contains('touring')?$('elapsed').textContent:'';
      const delta=n=>n>0?'+'+n:n;
      lastStats=tr('Pico ')+Math.round(dt)+' ms  '+location+'\n'+stats()+
        '\nΔ texturas '+delta(textures-lastTextures)+' · shaders '+delta(programs-lastPrograms);
    }
    lastTick=now;
  }else lastTick=0;
  if(now>=peakUntil)lastStats='';
  const elapsed=now-sampleStart;
  if(elapsed>=500){
    updateGraphics(Math.round(1000*frames/elapsed)+' FPS  ·  '+stats(),textures,programs,lastStats);
    sampleStart=now;frames=0;
  }
  lastTextures=textures;lastPrograms=programs;
  info.reset();
}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.2,4500);
const updateGraphics=graphicsInspector(renderer,scene,fpsStats);
const hull=new T.Group(),rig=new T.Group(),sea=new T.Group();
scene.add(hull,rig,sea);
scene.background=new T.Color(0x7799ab);
const hemi=new T.HemisphereLight(0xe0f4ff,0x869ba7,1.75);
const sun=new T.DirectionalLight(0xffe6bc,2.5);sun.position.set(-120,185,82);
scene.add(hemi,sun);
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const updateSea=buildSea(T,sea);
// Begin north of the rig facing out to sea. Back up above the mast,
// then join the original orbit with the same heading and pitch.
let reveal=1,tourFrames=0,openingSeconds=0;
function horizon(progress,yaw=-.42,pitch=.23,zoom=205){
  const radius=zoom*Math.max(1,1.34/camera.aspect);
  // Extend the same track out over open water. The lead-in approaches the
  // original start asymptotically, so even a long warm-up cannot expose the rig.
  const lead=reduced.matches?0:6*Math.exp(-openingSeconds/1.3);
  const blend=T.MathUtils.lerp(-lead/(45+radius*cos(pitch)),1,T.MathUtils.smoothstep(progress,0,1));
  // A single inclined dolly track. Height and horizontal displacement
  // use the same easing so the climb never flattens or reverses mid-shot.
  const distance=T.MathUtils.lerp(-45,radius*cos(pitch),blend);
  const height=T.MathUtils.lerp(69,39+radius*sin(pitch),blend);
  camera.position.set(distance*sin(yaw),height,distance*cos(yaw));
  camera.rotation.set(-T.MathUtils.lerp(.093,pitch,blend),yaw,0,'YXZ');
}
// Keep one simulation clock through the handoff. Never catch up a long
// upload or shader compilation in a single wave step.
let seaTick,seaSeconds=0;
function coverSeconds(now){
  if(seaTick===undefined)seaSeconds=now/1000;
  else{
    const dt=clamp(now-seaTick,0,66)/1000;
    seaSeconds+=dt;
    if(!reduced.matches)openingSeconds+=dt;
  }
  seaTick=now;
  return seaSeconds;
}
function seaFrame(now){
  sampleFPS(now);
  updateSea(coverSeconds(now));
  horizon(0);
  camera.layers.set(2);
  renderer.render(scene,camera);
  camera.layers.set(0);
}
// Give the compositor a frame between construction batches. A mode chosen
// during startup takes priority over drawing further preview frames.
function constructionFrame(){
  if(!poster||reduced.matches||document.querySelector('nav button:disabled,#explore:disabled'))return;
  return new Promise(resolve=>requestAnimationFrame(now=>{
    seaFrame(now);
    setTimeout(resolve,0);
  }));
}
if(poster){
  // Only sky and water belong to this layer, even after ships join sea.
  for(const obj of sea.children)if(obj.isMesh)obj.layers.enable(2);
  resize();seaFrame(performance.now());poster.classList.add('ready');
  await decoded;
  for(const img of previews)if(img.naturalWidth){
    const texture=new T.Texture(img);
    texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
    texture.needsUpdate=true;baked.push(texture);
  }
  await new Promise(resolve=>requestAnimationFrame(now=>{seaFrame(now);setTimeout(resolve,0)}));
}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-105,right:105,top:115,bottom:-90,near:5,far:470});
sun.shadow.normalBias=.12;sun.shadow.bias=-.00015;
renderer.shadowMap.autoUpdate=false;
const steel=0x748999,dark=0x283743,black=0x121e27,rust=0x923a25,yellow=0xffb122,white=0xe3e3d7,red=0xcf3920,green=0x16776c;
const grey=0xabbabe,orange=0xff591a,glass=0x16364b;
const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,16),fine=new T.CylinderGeometry(.5,.5,1,6);
const material=new T.MeshStandardMaterial({roughness:.76,metalness:.09});
const paint=marinePaint(T);
const up=V(0,1,0),tmp=new T.Object3D(),batches=new Map();
function prim(geo,c,x,y,z,w,h,d,q){
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);
  if(q)tmp.quaternion.copy(q);else tmp.rotation.set(0,0,0);
  tmp.updateMatrix();
  if(!batches.has(geo))batches.set(geo,[]);
  batches.get(geo).push([tmp.matrix.clone(),new T.Color(c)]);
}
function finish(group,exposed=group===rig||group===hull){
  for(const [geo,items] of batches){
    const coating=geo===cube?(group===hull?paint.hull:paint.box):geo===round||geo===fine?paint.round:material;
    const m=new T.InstancedMesh(geo,exposed?coating:material,items.length);
    items.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)});
    m.castShadow=m.receiveShadow=true;group.add(m);
  }
  batches.clear();
}
const box=(...a)=>prim(cube,...a);
const cyl=(c,x,y,z,r,h)=>prim(round,c,x,y,z,r*2,h,r*2);
function bar(c,a,b,d,square=false){
  const A=V(...a),B=V(...b),dir=B.clone().sub(A),p=A.lerp(B,.5);
  prim(square?cube:d<.24?fine:round,c,p.x,p.y,p.z,d,dir.length(),d,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
}
function label(group,s,x,y,z,w,h,bg,fg='#fff',angle=0,painted=false){
  const el=document.createElement('canvas');el.width=512;el.height=128;
  const g=el.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128);
  g.fillStyle=fg;g.font='bold 98px sans-serif';g.textAlign='center';g.fillText(s,256,99,490);
  const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;
  const face=painted?new T.MeshStandardMaterial({map:tex,roughness:.8}):new T.MeshBasicMaterial({map:tex});
  const m=new T.Mesh(new T.PlaneGeometry(w,h),face);
  m.position.set(x,y,z);m.rotation.y=angle;group.add(m);
}
const signs=[-1,1],sunBlockers=[];
function pontoon(color,x,y,z,w,h,d){
  box(color,x,y,z,w,h,d);
  sunBlockers.push(new T.Box3().setFromCenterAndSize(V(x,y,z),V(w,h,d)));
}
// All dimensions in metres. Ring exterior and draft are documented.
// Pontoon width, column spacing and freeboard are visual estimates.
for(const s of signs){
  pontoon(rust,0,-23.5,s*34.5,85,8,16);
  pontoon(rust,s*34.5,-23.5,0,16,8,53);
  for(let i=-40;i<=40;i+=4){
    for(const y of [-22,-25]){
      box(steel,i,y,s*42.56,.78,.32,.16);
      box(steel,s*42.56,y,i,.16,.32,.78);
    }
  }
  for(const v of signs){
    const x=s*34.5,z=v*34.5;
    pontoon(0x84392c,x,-10.75,z,16,17.5,16);
    pontoon(0x222e37,x,8,z,16,20,16);
    for(const side of signs){
      const X=x+side*8.04,Z=z+side*8.04;
      for(let i=-7;i<=7;i+=2){
        box(0x192630,x+i,10,Z,.08,14,.08);box(0x192630,X,10,z+i,.08,14,.08);
        bar(yellow,[x+i-.83,2,Z],[x+i+.83,5.2,Z],.64,true);
        bar(yellow,[X,2,z+i-.83],[X,5.2,z+i+.83],.64,true);
      }
      for(let y=-18;y<2;y+=2){
        box(0xa55a3e,x,y,Z,16,.07,.08);box(0xa55a3e,X,y,z,.08,.07,16);
      }
      for(let i=0;i<18;i++)box(white,x+5,i*.4-3,Z,.32,.09,.13);
      for(const y of [-15,-9,-3])for(const k of [-6,-2,2,6]){
        box(grey,x+k,y,Z,.23,1,.2);box(grey,X,y,z+k,.2,1,.23);
      }
    }
    box(dark,x,17.45,z,17,.9,17);
    label(hull,'RIG 02',x,12,z+8.11,10,2.5,'#15252e');
  }
}
finish(hull);
if(poster)await constructionFrame();
function rail(a,b,h=1.15){
  const cnt=Math.ceil(V(...a).distanceTo(V(...b))/2.3);
  for(let i=0;i<=cnt;i++){
    const p=V(...a).lerp(V(...b),i/cnt);
    bar(yellow,p.toArray(),[p.x,p.y+h,p.z],.075);
  }
  for(const offset of [h,h*.5])bar(yellow,[a[0],a[1]+offset,a[2]],[b[0],b[1]+offset,b[2]],.084);
}
function level(x,y,z,w,d,col=steel,landing=false){
  box(col,x,y-.18,z,w,.36,d);
  for(const s of signs){
    if(landing&&s===1){
      rail([x-w/2,y,31],[-34.22,y,31]);
      rail([-31.78,y,31],[x+w/2,y,31]);
    }else rail([x-w/2,y,z+s*d/2],[x+w/2,y,z+s*d/2]);
    rail([x+s*w/2,y,z-d/2],[x+s*w/2,y,z+d/2]);
  }
}
function stairs(x,y,z,flip){
  const a=flip*4;
  for(let j=0;j<20;j++)box(grey,x-a+j*a/10,y+j*.2,z,.43,.13,1.35);
  for(const s of signs){
    const p=[x-a,y,z+s*.68],q=[x+a,y+4,z+s*.68];
    bar(dark,p,q,.19,true);rail(p,q);
  }
}
function truss(a,b,w1,w2,n,color){
  const A=V(...a),B=V(...b),dir=B.clone().sub(A).normalize();
  const u=V(0,0,1).cross(dir).normalize(),v=dir.clone().cross(u);
  function corner(i,k){
    const r=i/n,w=(w1*(1-r)+w2*r)/2;
    return A.clone().lerp(B,r).addScaledVector(u,k%4<2?w:-w).addScaledVector(v,(k+1)%4<2?w:-w).toArray();
  }
  for(let i=0;i<n;i++)for(let k=0;k<4;k++){
    const c=typeof color==='function'?color(i):color;
    bar(c,corner(i,k),corner(i+1,k),.27);
    bar(c,corner(i,k),corner(i,k+1),.14);
    bar(c,corner(i,k),corner(i+1,k+1),.16);
  }
}
// Deck box and open service galleries.
box(dark,0,19.6,0,94,3.6,84);
level(0,22,0,98,88);level(0,26,0,98,88,0x697875);
for(const s of signs){
  for(let x=-48;x<=48;x+=6){
    if(s===1)box(steel,x,23.8,0,.4,3.68,87);
    box(black,x,19.5,s*42.1,.25,3.5,.4);
    if(x<48)bar(dark,[x,22,s*43],[x+6,26,s*43],.3,true);
  }
  for(let z=-42;z<=42;z+=6){
    if(s===1)box(steel,0,23.8,z,97,3.68,.42);
    if(z<42)bar(dark,[s*48,22,z],[s*48,26,z+6],.32,true);
  }
  for(let j=0;j<5;j++){
    bar([red,white,steel,red,yellow][j],[-48,22.45+j*.61,s*43],[48,22.45+j*.61,s*43],.38);
    bar(grey,[s*47,22.45+j*.61,-43],[s*47,22.45+j*.61,43],.44);
  }
}
// Habitability block and bridges, galley windows and egress.
box(white,-32,32,11,21,12,36);
box(white,-32,40,6,21,4,26);
box(white,-37.5,40,24,10,4,10);
box(white,-27,40,28.9,11,4,.2);
box(white,-21.6,40,24,.2,4,10);
finish(rig);
const classroom=new T.Group();rig.add(classroom);
briefingRoom({T,rig:classroom,box,bar,cyl,label,finish,prim,ball:new T.SphereGeometry(.5,16,12)});
for(let k=0;k<4;k++){
  const y=26+k*4;
  // The continuous main deck already provides the floor at 26 m.
  if(k)level(-32,y,11,24,40,grey);
  for(const s of signs){
    for(let j=0;j<12;j++)box(glass,-32+s*10.54,y+2.1,-5+j*2.9,.14,1.22,1.61);
    for(let j=0;j<7;j++)box(glass,-41+j*3,y+2.1,11+s*18.05,1.65,1.25,.14);
    box(red,-32+s*10.56,y+1.37,12,.17,2.7,1.5);
    for(let x=-44;x<=-20;x+=4)box(grey,x,y+2,11+s*20,.18,4,.18);
  }
  stairs(-15.8,y,19,k%2?1:-1);
  box(grey,-13,y+3.85,20.75,15,.28,2);
  for(const x of [-19,-7])box(steel,x,y+2,21.6,.26,4,.26);
  rail([-20,y+4,21.75],[-6,y+4,21.75]);
}
level(-32,42,11,24,40,white,true);
finish(rig);
const bridgeStart=rig.children.length;
if(poster)await constructionFrame();
const monitors=baked.length===2?baked:null;
const interior=new T.Group(),bridgeCenter=V(-33,44,18);
const updateRoom=controlRoom({T,monitors,rig,interior,V,prim,ball:new T.SphereGeometry(.5,16,12),box,cyl,bar,label,finish,scene,renderer});
// Also expose the enclosed bridge on its own camera layer. Preserve the
// normal rig parent so its painted materials and shadows stay unchanged.
for(const obj of rig.children.slice(bridgeStart))obj.traverse(m=>m.layers.enable(1));
if(poster)await constructionFrame();
const shipPad=new T.Group();
const immersion=new T.Group();immersion.visible=false;scene.add(immersion);
const updateShips=shipping({T,sea,immersion,sunBlockers,shipPad,paint,prim,box,cyl,bar,finish,label});
if(poster)await constructionFrame();
box(dark,-33,46,19,18,.42,12);
for(const z of [-3,9]){
  cyl(white,-37,43,z,1.5,2);
  prim(new T.SphereGeometry(.5,20,14),white,-37,46,z,5,5,5);
}
truss([-26,42,5],[-26,67,5],4,1.1,10,i=>i%4<2?red:white);
for(let k=0;k<4;k++){
  const y=57+k*3,z=5-(2-.058*(y-42));
  bar(grey,[-29,y,z],[-23,y,z],.12);
}
// H deck projects beyond the accommodation module.
const pad=V(-56,39,35);
for(const z of [28,35,42]){
  bar(dark,[-46,23,z],[-67,38,z],.85,true);
  bar(grey,[-41,26,z],[-50,38,z],.8,true);
  bar(dark,[-67,38,z],[-39,38,z],.84,true);
}
const oct=new T.CylinderGeometry(1,1,1,8,1,false,PI/8);
prim(oct,dark,-56,38.45,35,14.35,1,14.35);
prim(oct,green,-56,39,35,13.8,.16,13.8);
let pendingDeck=deckSurface(T,rig,-56,39.088,35,27.58,27.58,true,!!poster);
function finishDeck(){
  if(!pendingDeck)return;
  pendingDeck.applyWear();
  pendingDeck=null;
}
const ring=new T.Mesh(new T.RingGeometry(7.7,8.14,80),new T.MeshBasicMaterial({color:yellow}));
ring.rotation.x=-PI/2;ring.position.copy(pad);ring.position.y+=.1;rig.add(ring);
for(const s of signs)box(white,-56+s*1.65,39.12,35,1,.06,6);
box(white,-56,39.12,35,3,.06,1);
for(let j=0;j<24;j++){
  const a=j*PI/12,r=j%3===0?12.6:13;
  cyl(0x63ffdc,-56+r*cos(a),39.21,35+r*sin(a),.18,.24);
}
// The adjoining walkway starts at Z=35. Keep their top faces disjoint.
box(steel,-39,38.85,33,11,.3,4);
for(const x of [-42,-35]){
  bar(grey,[x,26,34],[x,38.7,34],.45);

}
// Landing and stairs from the H deck to the control-room vestibule.
box(steel,-33,41.88,32.1,2.6,.24,2.2);
deckSurface(T,rig,-33,42.014,31.8,2.5,2.78);
for(const s of signs){
  const x=-33+s*1.22;
  rail([x,42,31],[x,42,33.2]);
  bar(yellow,[x,43.15,33.2],[x,40.15,37.7],.067);
  bar(yellow,[x,42.58,33.2],[x,39.58,37.7],.054);
  bar(steel,[x,41.86,33.2],[x,38.86,37.7],.18,true);
  for(let j=1;j<=3;j++)cyl(yellow,x,42.57-j,33.2+j*1.5,.037,1.15);
}
for(let i=0;i<16;i++){
  const y=42-(i+1)*3/16,z=33.2+(i+.5)*4.5/16;
  // The walkway itself is the bottom tread at Y=39.
  if(i<15)box(dark,-33,y-.04,z,2.44,.08,.29);
  box(yellow,-33,y,z+.12,2.44,.016,.045);
}
box(steel,-38.5,38.87,37,13.8,.26,4);
rail([-45,39,39],[-31.6,39,39]);
rail([-31.6,39,39],[-31.6,39,34]);
label(rig,'RIG 02',-56,38.41,48.28,8,1.05,'#162638');
// Production modules, pipe racks, vertical separators and cooling banks.
for(const [cx,cz,w,d,n] of [[-26,-23,34,24,2],[2,14,29,33,2],[30,-16,25,43,3],[31,19,22,17,2],[2,-23,19,28,3]]){
  for(let j=0;j<n;j++)level(cx,30+j*5,cz,w,d);
  for(const s of signs){
    for(let x=cx-w/2;x<=cx+w/2+.01;x+=w/4){
      box(grey,x,25.5+n*2.5,cz+s*d/2,.37,n*5,.37);
      if(x<cx+w/2-.1)bar(steel,[x,26,cz+s*d/2],[x+w/4,30,cz+s*d/2],.22);
    }
    for(const z of [-d*.4,0,d*.4])box(grey,cx+s*w/2,25.5+n*2.5,cz+z,.45,n*5,.45);
    for(let j=0;j<4;j++){
      const x=cx+s*(w/2-1-j*.69),y=26.6+n*4+j*.6;
      bar(j===0?red:grey,[x,26,cz-d*.42],[x,y,cz-d*.42],.5);
      bar(j===0?red:grey,[x,y,cz-d*.42],[x,y,cz+d*.43],.5);
      bar(j===0?red:grey,[x,y,cz+d*.43],[x,26,cz+d*.43],.5);
    }
  }
  for(let j=0;j<3;j++){
    const x=cx+(j-1)*w*.25;
    box(j===1?0x276c76:0x355362,x,28,cz,w*.22,3.9,d*.8);
    const top=25+n*5;
    if(n===3){
      const r=w*.087;
      cyl(steel,x,top+5,cz,r,10);
      for(const dy of [2,6,9.8])cyl(dark,x,top+dy,cz,r+.13,.32);
      cyl(black,x,top+10.02,cz,r*.91,.08);
      cyl(grey,x,top+3,cz-7,r*.81,6);
    }else{
      box(0x278079,x,top+1.5,cz,5,3,d*.63);
      for(let z=-1;z<=1;z++){
        cyl(dark,x,top+3,cz+z*d*.21,1.67,.34);
        for(let i=-3;i<=3;i++)box(steel,x+i*.4,top+3.2,cz+z*d*.21,.1,.1,2.5);
      }
    }
    for(let k=0;k<4;k++)bar([red,grey,grey,yellow][k],[cx-w/2,31+k,cz+d/2-.5],[cx+w/2,31+k,cz+d/2-.5],.4);
  }
}
for(let i=0;i<8;i++){
  const z=32.4+i*.79;
  bar([grey,red,steel,yellow][i%4],[-14,29,z],[24,29,z],.62);
  for(const x of [-14,24])cyl(steel,x,27.55,z,.31,2.9);
  for(let j=0;j<5;j++)cyl(steel,-13+j*9,27.55,z,.13,2.9);
}
// Riser balcony vignette, viewed from the deck looking out towards +Z.
function riserBalcony(){
  const stripe=new T.TorusGeometry(.318,.092,20,12,.34);
  const ring=new T.TorusGeometry(.318,.086,20,96);
  const line=new T.TorusGeometry(.429,.011,8,80);
  const yaw=a=>new T.Quaternion().setFromAxisAngle(V(0,0,1),a);
  for(const x of [0,18,-18]){
    const y=26.706,z=43.81;
    box(steel,x,y,43.935,.074,.81,.079);
    for(const s of signs){
      box(dark,x+s*.18,y-.365,z,.053,.044,.32);
      box(steel,x+s*.18,y-.32,z-.118,.053,.115,.044);
      box(steel,x+s*.18,y-.19,43.969,.053,.39,.045);
    }
    prim(ring,0xff5010,x,y,z,1,1,1);
    prim(line,0xe9dcc0,x,y,z,1,1,1);
    for(let i=0;i<4;i++){
      const a=i*PI/2;
      prim(stripe,0xfffbee,x,y,z,1,1,1,yaw(a-.17));
      for(const s of signs){
        const b=a+s*.148;
        bar(white,[x+.38*cos(b),y+.38*sin(b),z-.058],[x+.436*cos(b),y+.436*sin(b),z],.017);
      }
    }
  }
  label(rig,'RISER BALCONY',.96,26.86,43.946,.88,.24,'#075b4c','#fff',PI);
  // A short fan of separate flexible lines from the flange to the panel.
  const x=-1.18,z=43.42;
  box(steel,x-.3,26.62,z,.61,1.24,.16);
  box(grey,x-.3,26.91,z-.09,.56,.52,.04);
  label(rig,'UMBILICAL',x-.3,27.08,z-.115,.46,.102,'#e9e3d0','#142a32',PI);
  cyl(steel,x+.13,26.23,z-.26,.19,.46);
  cyl(grey,x+.13,26.46,z-.26,.24,.065);
  cyl(black,x+.13,26.5,z-.26,.108,.03);
  for(let i=0;i<10;i++){
    const a=i*PI/5;
    cyl(dark,x+.13+.195*cos(a),26.504,z-.26+.195*sin(a),.018,.035);
  }
  for(let i=0;i<6;i++){
    const u=x-.09-i*.085,y=26.932-.034*i;
    const p=V(u,y,z-.21);
    bar(dark,[u,y,z-.11],p.toArray(),.057);
    bar(grey,[u,y,z-.16],[u,y,z-.2],.064);
    bar(orange,p.toArray(),[u,y,z-.275],.036);
    const curve=new T.CubicBezierCurve3(V(u,y,z-.275),V(u,y,z-.55),
      V(x+.19-i*.024,26.89,z-.44),V(x+.19-i*.024,26.49,z-.26));
    const pipe=new T.TubeGeometry(curve,18,.014,8,false);
    prim(pipe,black,0,0,0,1,1,1);
  }
}
riserBalcony();
// Davits and enclosed rescue craft hang outside the gallery.
const capsule=new T.CapsuleGeometry(1,3,5,12);
for(const s of signs)for(const x of [-16,0,16,32]){
  const z=s*46;
  for(const k of signs){
    bar(white,[x+k*4,22,s*43],[x+k*4,26,s*48],.45);
    bar(black,[x+k*4,26,s*48],[x+k*4,20,z],.105);
  }
  if(s===1&&x===0)continue;
  prim(capsule,orange,x,19,z,1.72,2.45,1.7,new T.Quaternion().setFromAxisAngle(V(0,0,1),PI/2));
  box(orange,x,20.5,z,6,1.4,2.1);
  for(let j=-2;j<=2;j++)box(glass,x+j*1.08,20.6,z+s*1.08,.8,.62,.15);
  box(white,x,18.7,z+s*1.7,9,.16,.12);
}
// Glazed operator pod on the outboard side of the machinery house.
function craneCabin(x,z){
  finish(rig);
  const cab=new T.Group();
  cab.position.set(x+1.62,43.38,z+3.33);rig.add(cab);
  const frame=0x344955,seat=0x24333d;
  box(yellow,0,-.32,0,3.22,.65,2.28);
  box(frame,0,.02,0,3.28,.12,2.32);
  box(yellow,0,2.08,0,3.4,.19,2.45);
  box(dark,0,1.96,0,3.31,.07,2.36);
  box(yellow,0,.96,-1.08,3.2,1.94,.1);
  for(const s of signs){
    for(const b of signs)box(yellow,s*1.56,1,b*1.08,.105,1.92,.105);
    bar(dark,[s*1.23,-.61,1],[s*1.23,-1.21,-1.2],.14,true);
    box(steel,s*1.15,2.22,.92,.49,.15,.23);
    box(white,s*1.15,2.22,1.043,.4,.1,.02);
  }
  // Both end windows face across the crane, with a front visor.
  const tint=new T.MeshPhongMaterial({color:0x74bbce,transparent:true,opacity:.21,
    specular:0xc7efff,shininess:64,side:T.DoubleSide,depthWrite:false});
  const pane=new T.PlaneGeometry(1,1);
  for(const s of signs){
    box(frame,s*1.53,1,0,.09,1.88,.08);
    const window=new T.Mesh(pane,tint);window.position.set(s*1.54,1,0);
    window.rotation.y=s*PI/2;window.scale.set(2.08,1.85,1);cab.add(window);
  }
  const windscreen=new T.Mesh(pane,tint);windscreen.position.set(0,1,1.085);
  windscreen.scale.set(3.08,1.84,1);cab.add(windscreen);
  for(const a of [-.72,.95])box(frame,a,1,1.087,.067,1.88,.065);
  for(const h of [.15,1.88])box(frame,0,h,1.09,3.12,.06,.055);
  bar(black,[.88,1.88,1.134],[.31,1.26,1.134],.026);
  bar(black,[.02,1.13,1.134],[.59,1.4,1.134],.036);
  // Seat, suspended pedestal, paired joystick consoles and instrumentation.
  cyl(steel,-.36,.32,-.12,.12,.55);
  box(seat,-.36,.62,-.12,.63,.17,.65);
  box(seat,-.36,1.02,.18,.61,.86,.15);
  box(seat,-.36,1.54,.18,.38,.23,.13);
  for(const s of signs){
    const a=-.36+s*.44;
    box(frame,a,.55,-.12,.2,.87,.62);box(black,a,1,-.12,.22,.08,.64);
    cyl(steel,a,1.14,.08,.025,.23);cyl(black,a,1.28,.08,.052,.13);
    for(let j=0;j<3;j++)cyl([red,yellow,green][j],a,1.06,-.32+j*.11,.035,.038);
  }
  box(dark,.62,.58,.28,.74,1.06,.57);
  box(frame,.62,1.24,.34,.59,.43,.12);
  const screen=document.createElement('canvas');screen.width=384;screen.height=256;
  const g=screen.getContext('2d');
  g.fillStyle='#082c3d';g.fillRect(0,0,384,256);
  g.font='bold 32px monospace';g.fillStyle='#71eccf';g.fillText('GR-01   /   ONLINE',15,42);
  g.fillStyle='#fff';g.font='bold 25px monospace';g.fillText(tr('CARGA      VENTO'),18,86);
  g.font='bold 38px monospace';g.fillText(tr('2,4 t'),18,136);g.fillText('18 km/h',191,136);
  for(let j=0;j<22;j++){g.fillStyle=j<15?'#65e6cf':'#38667a';g.fillRect(17+j*16,169,11,48)}
  const map=new T.CanvasTexture(screen);map.colorSpace=T.SRGBColorSpace;
  const display=new T.Mesh(pane,new T.MeshBasicMaterial({map}));
  display.scale.set(.54,.36,1);display.position.set(.62,1.24,.408);cab.add(display);
  for(let i=0;i<4;i++)box([green,green,yellow,red][i],.39+.153*i,.97,.57,.094,.056,.025);
  label(cab,'GR-01',0,-.31,1.152,1.07,.27,'#172e3a');
  finish(cab);
}
function crane(x,z,dx,dz){
  cyl(yellow,x,34,z,2.2,16);
  for(const y of [27,40,42])cyl(dark,x,y,z,2.55,.5);
  box(yellow,x,44,z,7,4,5);
  if(x===34){
    for(let j=0;j<10;j++)box(dark,x-1.85,44.7+j*.083,z+2.522,1.98,.041,.058);
    craneCabin(x,z);
  }else box(glass,x,45,z+2.56,4,1.7,.22);
  const tip=[x+dx,65,z+dz];
  truss([x,45,z],tip,3.2,1,12,yellow);
  for(const s of signs){
    bar(dark,[x+s*3,46,z],[x,53,z],.32);
    bar(black,[x,53,z],tip,.095);
    if(x!==34)bar(black,[x+dx+s*.24,65,z+dz],[x+dx+s*.24,40,z+dz],.085);
  }
  if(x===34)return;
  box(yellow,x+dx,39.6,z+dz,1.1,1.6,.8);
  bar(black,[x+dx,39,z+dz],[x+dx,37.5,z+dz],.24);
}
crane(34,36,29,8);crane(-16,-37,-26,-16);
truss([42,26,-34],[83,90,-54],6.7,1.4,18,i=>i>14?rust:grey);
bar(dark,[42,26,-34],[83,90,-54],.88);
cyl(black,83,91,-54,1.17,2);
finish(rig);


const updateFlare=buildFlare(T,rig);
if(poster)await constructionFrame();
// Three small simulator exercises. All vehicles share the rig coordinate frame.
const fleet={heli:new T.Group(),drone:new T.Group(),rov:new T.Group()};
for(const craft of Object.values(fleet))scene.add(craft);
const ball=new T.SphereGeometry(.5,24,16);
const animateEquipment=tourEquipment({T,rig,scene,box,bar,cyl,prim,ball,label,finish});animateEquipment(0,false);
if(poster)await constructionFrame();
const updateOps=operations({T,rig,prim,ball,box,bar,cyl,label,finish});updateOps(0);
if(poster)await constructionFrame();
function rotor(parent,x,y,z,r){
  const rotor=new T.Group();rotor.position.set(x,y,z);parent.add(rotor);
  box(black,0,0,0,r*2,.05,r*.046);
  box(black,0,0,0,r*.046,.05,r*2);
  for(const s of signs){
    box(yellow,s*r*.94,.005,0,r*.12,.06,r*.046);
    box(yellow,0,.005,s*r*.94,r*.046,.06,r*.12);
  }
  finish(rotor);return rotor;
}
const {main,tail}=offshoreHeli({T,heli:fleet.heli,prim,box,bar,cyl,ball,finish,label});
if(poster)await constructionFrame();
// Moving parts use the contact shadow instead of baking their initial pose into the rig.
fleet.heli.traverse(part=>{part.castShadow=false});
const rotors=[main];
for(const x of signs)for(const z of signs)rotors.push(rotor(fleet.drone,x*1.14,.31,z*.88,.69));
for(const x of signs)for(const z of signs){
  bar(black,[0,0,0],[x*1.14,.16,z*.88],.16);
  cyl(x>0?red:green,x*1.14,.22,z*.88,.14,.22);
}
prim(ball,white,0,0,0,1.5,.74,1.6);box(yellow,0,.31,0,.76,.21,.72);
prim(ball,black,0,-.36,-.52,.59,.58,.55);finish(fleet.drone);
function makeRov(group,c){
  for(const s of signs){
    for(const j of signs){
      bar(c,[s*1.36,-.94,j*1.7],[s*1.36,.84,j*1.7],.15,true);
      bar(steel,[s*1.36,j*.84,-1.7],[s*1.36,j*.84,1.7],.16,true);
    }
    bar(black,[s*.73,0,1.15],[s*.73,0,1.9],.98);
    bar(grey,[s*.73,0,1.89],[s*.73,0,1.97],.84);
    bar(black,[s*.73,0,1.98],[s*.73,0,2.04],.52);
    bar(c,[s*.96,-.57,-1.32],[s*.65,-1.1,-2.55],.17);
    box(white,s*1.13,.32,-1.73,.46,.32,.24);
  }
  box(c,0,.84,0,3.1,.58,3.8);box(dark,0,0,0,2.35,1.38,2.6);
  box(c,0,-.84,0,3,.16,3.6);finish(group);
}
makeRov(fleet.rov,yellow);
for(const v of Object.values(fleet))v.traverse(m=>{m.castShadow=false});
const lost=new T.Group(),deep=new T.Group();
makeRov(lost,orange);scene.add(lost,deep);
const landingShadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x041523,transparent:true,opacity:.32,depthWrite:false}));
landingShadow.rotation.x=-PI/2;scene.add(landingShadow);
const lamp=new T.SpotLight(0xc6f4ff,1600,82,.72,.63,1.6);
lamp.position.set(0,.5,-2.2);lamp.target.position.set(0,-3,-12);
fleet.rov.add(lamp,lamp.target);
// A suspended particle field near the camera gives a sense of vertical motion.
const particles=new T.BufferGeometry(),points=[];
for(let i=1;i<2500;i++)points.push(48*sin(i*321),i%90-45,54*cos(i*50));
particles.setAttribute('position',new T.Float32BufferAttribute(points,3));
const plankton=new T.Points(particles,new T.PointsMaterial({color:0x9ee9e8,size:.085,transparent:true,opacity:.54}));
scene.add(plankton);
const floorY=-1225;
box(0x506366,0,floorY-.7,0,550,1.4,550);
for(let j=0;j<620;j++){
  const r=.45+(j%16)*.18;
  prim(ball,0x3a4a52,90*sin(j*53),floorY-.23,90*sin(j*71),r,r*.56,r);
}
for(let j=0;j<4;j++){
  const x=6*j-7;
  box(dark,x,floorY+1,-10,5,2,5);
  cyl(yellow,x,floorY+3,-10,1.34,4);
  for(const s of signs){
    const u=x+s*1.2;
    bar(steel,[u,floorY+3,-10],[u,floorY+3,5],.42);
    bar(steel,[u,floorY+3,5],[u,floorY+.34,9],.42);
    bar(steel,[u,floorY+.34,9],[u+s*80,floorY+.34,59],.42);
    cyl(yellow,u,floorY+.7,9,.45,1.4);
  }
  for(let y=2;y<6;y++)cyl(black,x,floorY+y,-10,1.53,.17);
}
finish(deep);
if(poster)await constructionFrame();
const lines=new T.Group(),collars=new T.Group();scene.add(lines);lines.add(collars);
// Keep only the dry spans in the exterior pass. The sea writes opaque depth.
for(let i=0;i<5;i++)for(let j=0;j<17;j++){
  const x=-22+10*i+(j%5)*.72,z=12+Math.floor(j/5)*.68;
  bar([0x354b56,0x142732,0x233e50,0x12232f][j%4],[x,18,z],[x,0,z],.32);
}
finish(lines);
// Each bank shares a swept jacket. Keep the hang-offs vertical while
// the freely suspended spans bow out and rejoin the deep lines at 170 m.
function bend(i,depth){
  const f=T.MathUtils.clamp((depth-13)/157,0,1);
  const bow=sin(PI*f)**2;
  return V((i-2)*(-2.4*f*f+2.1*bow),0,-9*f*f-(3.6+cos(i*2))*bow);
}
const jackets=new Set();
for(let i=0;i<5;i++){
  const axis=[];
  for(let d=0;d<=170;d+=2)axis.push(bend(i,d).setY(-d));
  const tube=new T.TubeGeometry(new T.CatmullRomCurve3(axis),64,.16,16,false);
  jackets.add(tube);
  const tip=bend(i,170);
  for(let j=0;j<17;j++){
    const x=-22+10*i+(j%5)*.72,z=12+Math.floor(j/5)*.68;
    const jacket=[0x354b56,0x142732,0x233e50,0x12232f][j%4];
    prim(tube,jacket,x,0,z,1,1,1);

    const lower=[x*.61,-870,z-14];
    bar(jacket,[x+tip.x,-170,z+tip.z],lower,.32);
    bar(jacket,lower,[x*.65,floorY,z-22],.32);
  }
}
// Keep submerged fittings out of the surface pass and cull each bank separately.
finish(collars);
for(let i=0;i<5;i++)for(let j=0;j<17;j++){
  const u=-22+10*i+(j%5)*.72,v=12+Math.floor(j/5)*.68;
  // Tapered steel end fitting with rubber bellows below the splash zone.
  prim(round,steel,u,-1.18,v,.47,2.36,.47);
  for(const h of [-.24,-2.26,-2.85]){
    cyl(yellow,u,h,v,.264,.13);
    cyl(black,u,h-.09,v,.253,.05);
  }
  for(let n=0;n<5;n++)cyl(dark,u,-2.48-n*.17,v,.227-.008*n,.15);
  for(let k=0;k<8;k++){
    const y=-6-k*6+.075*sin(j*19),paint=j%3?0x859ea9:0xe6aa29;
    const offset=bend(i,-y),x=u+offset.x,z=v+offset.z;
    cyl(paint,x,y,z,.201,.46);
    cyl(0x314754,x,y,z,.205,.035);
    for(const side of signs){
      cyl(black,x,y+side*.264,z,.18,.095);
      cyl(steel,x,y+side*.305,z,.184,.024);
      cyl(paint,x,y+side*.20,z,.249,.068);
      cyl(0xb4c3bf,x,y+side*.154,z,.216,.018);
    }
    if(k<4&&j>=10&&i>0&&i<4){
      for(let n=0;n<8;n++){
        const a=n*PI/4,px=x+.224*cos(a),pz=z+.224*sin(a);
        prim(fine,0xb3b5a6,px,y,pz,.028,.54,.028);
        for(const side of signs)prim(fine,dark,px,y+side*.249,pz,.044,.026,.044);
      }
      box(0xdcd9af,x,y+.071,z+.202,.125,.062,.006);
      for(let b=0;b<5;b++)box(black,x-.041+b*.018,y+.071,z+.206,.009,.041,.003);
    }
  }
  if(j===16)finish(collars);
}
for(const i of signs)for(const j of signs)for(let k=0;k<4;k++)
  bar(black,[i*39,-16,j*(30+3*k)],[i*(590-k*72),floorY,j*(370+k*93)],.38);
finish(collars);
// Local water lighting only on the riser batches. Keep the remote moorings inexpensive.
const waterTime={value:0},subsea=material.clone();
subsea.userData.subsea=true;
subsea.onBeforeCompile=shader=>{
  shader.uniforms.waterTime=waterTime;
  shader.uniforms.grainMap={value:paint.grain};
  shader.vertexShader='varying vec3 riserPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    riserPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    #include <project_vertex>`);
  shader.fragmentShader='varying vec3 riserPos; uniform float waterTime; uniform sampler2D grainMap;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(riserPos.y<0. && riserPos.y>-130.){
      vec3 p=riserPos;
      float sunlit=1.-smoothstep(10.,85.,-p.y);
      float a=sin(p.x*3.+p.y*2.+sin(p.z*5.+waterTime)+waterTime*.69);
      float b=cos(p.z*3.1-p.y*1.9+sin(p.x*4.-waterTime*.62));
      float beam=pow(max(0.,1.-abs(a+b)*.85),5.);
      vec3 eye=normalize(vViewPosition);
      float edge=pow(1.-abs(dot(normal,eye)),3.);
      // Mipmapped worn patches stay fixed on the jacket as the light moves.
      vec3 wear=texture2D(grainMap,vec2(p.x+.73*p.z,p.y)*.49).rgb;
      float fleck=smoothstep(.66,.97,wear.b+.28*(wear.g-.5));
      float gloss=.65+.52*wear.g+.32*wear.b;
      #ifdef JACKET
        float y=-p.y;
        float footprint=fwidth(y);
        float fade=1.-smoothstep(.025,.19,footprint);
        float joint=abs(fract(y*.5+.5)-.5)*2.;
        float band=abs(mod(y+3.,6.)-3.);
        float rib=sin(y*83.)*(1.-smoothstep(.01,.06,footprint));
        float gold=(1.-smoothstep(.044,.067,abs(band-.59)))*fade;
        float ferrule=(1.-smoothstep(.027,.055,joint))*fade;
        outgoingLight*=.75+.26*wear.r+.11*rib;
        outgoingLight=mix(outgoingLight,vec3(.24,.32,.35),ferrule*sunlit);
        outgoingLight=mix(outgoingLight,vec3(.94,.55,.028),gold*sunlit);
        gloss*=1.+.22*rib+.38*ferrule;
      #endif
      vec3 reflected=reflect(-eye,normal);
      float line=pow(max(0.,dot(reflected,normalize(vec3(.5,.22,.84)))),9.);
      outgoingLight=outgoingLight*(.81+.25*wear.b)+sunlit*(
        diffuseColor.rgb*vec3(.27,.54,.65)*(.32+.18*a*b+.48*beam)
        +vec3(.12,.38,.59)*gloss*(line*(.28+.26*beam)+edge*.35)
        +vec3(.4,.54,.57)*fleck*(.11+.38*line));
    }
    #include <opaque_fragment>`);
};
const jacketMaterial=subsea.clone();
jacketMaterial.onBeforeCompile=subsea.onBeforeCompile;
jacketMaterial.defines={JACKET:1};
jacketMaterial.roughness=.39;
lines.traverse(mesh=>{
  if(!mesh.isMesh)return;
  mesh.material=jackets.has(mesh.geometry)?jacketMaterial:subsea;
  mesh.castShadow=false;
});
const tether=new T.Line(new T.BufferGeometry().setFromPoints([V(),V()]),new T.LineBasicMaterial({color:yellow}));
scene.add(tether);
const beacons=new T.Group();scene.add(beacons);
const halo=new T.Mesh(new T.TorusGeometry(4,.13,6,48),new T.MeshBasicMaterial({color:0x5effde}));
beacons.add(halo);
const keyboard=new Set(),touch=new Map();
const tasks={
  heli:[[-56,41.2,35,tr('Pousar no H')]],
  drone:[[-26,68,13,tr('Antena')],[34,54,47,tr('Guindaste')],[16,21,53,tr('Baleeira')],[-56,40,35,tr('Retornar ao H')]],
  rov:[[0,-1221,31,tr('Acoplar ROV')],[0,-6,52,tr('Recolher')]]
};
let index=0,completed=false,paused=false,aim,craft;
const idleHint=$('tip').textContent;
function resetMission(){
  keyboard.clear();touch.clear();index=0;completed=paused=false;
  landingShadow.visible=deckShadow.visible=false;flightLight.intensity=0;
  craft=fleet[view];aim=craft?V():null;
  for(const obj of Object.values(fleet))obj.visible=obj===craft;
  $('pad').hidden=!craft;beacons.visible=!!craft;
  plankton.visible=lost.visible=deep.visible=tether.visible=view==='rov';
  $('action').textContent=tr('Ação');
  lines.visible=view==='water'||!!craft;
  rig.visible=view!=='rov';
  hull.visible=true;
  hemi.intensity=1.75;sun.intensity=2.5;scene.fog=null;scene.background.set(0x7799ab);
  $('tip').textContent=idleHint;
  if(!craft)return;
  if(view==='heli'){craft.position.set(-121,60,103);craft.rotation.y=-.72;range=58}
  if(view==='drone'){craft.position.set(-56,44,35);range=21}
  if(view==='rov'){
    craft.position.set(0,-6,52);range=20;lost.position.set(0,floorY+1,31);
    scene.fog=new T.FogExp2(0x073145,.014);
  }
  az=view==='heli'?-.32:view==='rov'?-.44:0;el=.32;setGoal();
}
function setGoal(){
  const [x,y,z]=tasks[view][index];aim.set(x,y,z);halo.position.copy(aim);
  if(view==='rov'&&!index)halo.position.y=floorY+.25;
  if(view==='heli')halo.position.y=39.2;
  halo.rotation.x=view==='drone'&&index<3?0:PI/2;
  halo.scale.setScalar(view==='heli'?1.9:view==='rov'?1:1.3);
}
function ready(){
  const p=craft.position;
  return Math.hypot(p.x-aim.x,p.z-aim.z)<(view==='heli'?7:5)&&Math.abs(p.y-aim.y)<(view==='rov'?7:5);
}
function action(){
  if(!craft||paused||completed||!ready())return;
  if(++index===tasks[view].length){
    completed=true;beacons.visible=false;craft.position.copy(aim);
    $('data').textContent=tr('✓ Operação concluída');
    $('tip').textContent=tr('Escolha uma vista ou outra operação acima.');
  }else setGoal();
  dirty=true;
}
function pause(){
  if(!craft||completed)return;
  paused=!paused;keyboard.clear();touch.clear();dirty=true;
  $('action').textContent=paused?tr('Retomar'):tr('Ação');
  if(paused)$('tip').textContent=tr('Pausa · Espaço para retomar');
}
$('action').onclick=()=>paused?pause():action();
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(e.target.tagName==='INPUT'&&e.target.type==='text')return;
  if(k==='f'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat&&document.fullscreenEnabled){
    e.preventDefault();
    const toggle=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
    toggle.catch(err=>console.warn(tr('Tela cheia indisponível'),err));
    return;
  }
  if(!craft||!['w','a','s','d','q','e','arrowup','arrowdown','arrowleft','arrowright',' ','p','escape'].includes(k))return;
  e.preventDefault();if(e.repeat)return;
  if(k===' ')paused?pause():action();
  else if(k==='p'||k==='escape')pause();
  else if(!paused)keyboard.add(k.replace('arrowup','w').replace('arrowdown','s').replace('arrowleft','a').replace('arrowright','d'));
});
addEventListener('keyup',e=>keyboard.delete(e.key.toLowerCase().replace('arrowup','w').replace('arrowdown','s').replace('arrowleft','a').replace('arrowright','d')));
addEventListener('blur',()=>{if(craft&&!paused&&!completed)pause()});
for(const b of document.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b.dataset.key)};
  b.onpointerup=b.onlostpointercapture=b.onpointercancel=e=>touch.delete(e.pointerId);
}
function drive(dt){
  const p=craft.position,wet=view==='rov';
  if(!completed&&!paused){
    const held=k=>Number(keyboard.has(k)||Array.from(touch.values()).includes(k));
    const dx=held('d')-held('a'),dz=held('s')-held('w'),dy=held('e')-held('q');
    const v=view==='heli'?19:wet?8:12;
    p.x=clamp(p.x+dx*v*dt,-175,175);p.z=clamp(p.z+dz*v*dt,-155,160);
    let min=2,max=128;
    if(wet){
      min=floorY+4;max=-4;
      if(p.y>-31 && Math.abs(p.x)<46)p.z=Math.max(p.z,48);

    }else if(view==='heli'){
      if(Math.abs(p.x)<54&&Math.abs(p.z)<51)min=61;
      if(Math.hypot(p.x-pad.x,p.z-pad.z)<22)min=41.2;
      if(dx||dz)craft.rotation.y=Math.atan2(-dx,-dz);
    }else{
      if(Math.abs(p.x)<50&&Math.abs(p.z)<44)min=52;
      if(Math.hypot(p.x-pad.x,p.z-pad.z)<16)min=40;
      if(Math.hypot(p.x+26,p.z-5)<5)min=73;
    }
    const vertical=wet?(p.y<-1180||p.y>-35?14:66):11;
    if(wet && index && p.z<48 && Math.abs(p.x)<46)max=-31;
    p.y=clamp(p.y+dy*dt*vertical,min,max);
    const delta=aim.clone().sub(p);
    const guide=(n,a,b)=>Math.abs(n)<3?'':(n>0?a:b)+Math.round(Math.abs(n))+' ';
    $('data').textContent=wet?tr('Prof. ')+Math.round(-p.y)+' m':'Altitude '+Math.round(p.y)+' m';
    const goal=tasks[view][index][3];
    $('tip').textContent=ready()?tr('Espaço · ')+goal:goal+'  ·  '+guide(delta.x,'→','←')+guide(delta.z,'↓','↑')+guide(delta.y,'E +','Q −')+'m';
    $('action').textContent=ready()?tr('Executar'):tr('Ação');
    for(const r of rotors)r.rotation.y+=dt*22;
    tail.rotation.y+=dt*46;
  }
  if(wet){
    const color=new T.Color(0x0c6175).lerp(new T.Color(0x010919),clamp(-p.y/330,0,1));
    scene.background.copy(color);scene.fog.color.copy(color);
    if(index)lost.position.copy(p).add(V(0,-2.45,0));
    plankton.position.set(p.x,Math.round(p.y/90)*90,p.z-20);
    const points=tether.geometry.attributes.position;
    points.setXYZ(0,0,14,52);points.setXYZ(1,p.x,p.y+1,p.z);points.needsUpdate=true;tether.frustumCulled=false;
  }
  landingShadow.visible=!wet&&p.y>=39&&Math.hypot(p.x-pad.x,p.z-pad.z)<9;
  if(landingShadow.visible){
    const k=view==='heli'?1:.26;
    landingShadow.scale.set(2.6*k,4*k,1);
    landingShadow.position.set(p.x,39.17,p.z);
    landingShadow.material.opacity=.4*clamp(1-(p.y-40)/22,0,1);
  }
  focus.copy(p);focus.y+=wet?-1:0;
  if(wet){hemi.intensity=1.75-clamp(-p.y/400,0,1)*1.1;sun.intensity=.3}

}


let lastFrame=-Infinity;
let view,az,el,range,focus=V(),dirty=true;
const updateFish=curiousFish(T,scene);
if(poster)await constructionFrame();
// The outbound curve clears the south crane before turning over open water.
const outbound=new T.CubicBezierCurve3(V(-56,0,35),V(-16,0,82),V(163,0,67),V(161,0,-127));
const landing=V(),tangent=V(),deckRotation=new T.Quaternion();
const deckYaw=new T.Quaternion().setFromAxisAngle(up,PI/2);
const deckShadow=new T.Mesh(landingShadow.geometry,landingShadow.material.clone());
deckShadow.rotation.x=-PI/2;deckShadow.position.y=.04;deckShadow.scale.set(4,2.5,1);
deckShadow.visible=false;shipPad.add(deckShadow);
const flightLight=new T.PointLight(0xfff3db,0,24,1.8);
scene.add(flightLight);
function updateFlight(t){
  waterTime.value=t;animateEquipment(t,true);updateOps(t);updateFish(t-16,camera);
  const u=clamp(t/12,0,1),v=(1-u)**2;
  const heli=fleet.heli;
  heli.position.set(-56-82*v,41.16+22*v,35+95*v);
  heli.rotation.set(.04*Math.sin(u*PI),-.72-.85*T.MathUtils.smoothstep(t,5,12),-.05*Math.sin(u*PI),'YXZ');
  const spin=clamp(t-12,0,12),turns=Math.min(t,12)+spin-spin*spin/24;
  const spinup=clamp(t-218,0,7),spinDown=clamp(t-257,0,7);
  const travel=turns+spinup*spinup/14+Math.max(0,t-225)-spinDown*spinDown/14;
  main.rotation.y=travel*22;tail.rotation.y=travel*46;
  landingShadow.visible=v<.1;
  landingShadow.position.set(heli.position.x,39.17,heli.position.z);
  landingShadow.scale.set(4,2.4,1);landingShadow.material.opacity=.42*clamp(1-v*10,0,1);
  deckShadow.visible=false;
  flightLight.intensity=0;
  if(t<222)return;
  const smooth=T.MathUtils.smoothstep;
  const rise=smooth(t,225,236),progress=smooth(t,230,251),sink=smooth(t,243,257);
  shipPad.getWorldQuaternion(deckRotation);
  landing.set(0,2.065,0).applyQuaternion(deckRotation).add(shipPad.getWorldPosition(tangent));
  outbound.getPointAt(progress,heli.position);
  const align=smooth(t,246,251);
  heli.position.x+=(landing.x-outbound.v3.x)*align;
  heli.position.z+=(landing.z-outbound.v3.z)*align;
  heli.position.y=41.16+49*rise-(90.16-landing.y)*sink;
  outbound.getTangentAt(progress,tangent);
  const heading=Math.atan2(-tangent.x,-tangent.z);
  const airborne=smooth(t,227,231)*(1-smooth(t,247,251));
  heli.rotation.set(-.075*airborne*Math.cos(progress*PI),
    T.MathUtils.lerp(-PI/2,heading,smooth(t,226,231)),
    .14*airborne*Math.sin(progress*PI),'YXZ');
  heli.quaternion.slerp(deckRotation.multiply(deckYaw),smooth(t,248,254));
  landingShadow.visible=t<230;landingShadow.material.opacity=.42*(1-smooth(t,225,230));
  deckShadow.visible=t>251;deckShadow.material.opacity=.52*smooth(t,251,257);
  heli.localToWorld(flightLight.position.set(-3,7,4));
  flightLight.intensity=320*smooth(t,222,227)+80*smooth(t,248,256);
  return heli.position;
}
// Keep the lighting and shader variants identical across the threshold.
scene.traverse(m=>{if(m.isLight)m.layers.enable(1)});
const tour=createTour({T,sunBlockers,monitors,updateFlight,renderer,camera,scene,sea,immersion,collars,sun,hemi,plankton,updateShips,updateRoom,updateSea,updateFlare,choose,$});
const hub=createHub({T,renderer,camera,scene,choose,$,reduced,updateOps,updateSea,updateFlare,updateRoom,updateShips,animateEquipment,sun,hemi});
const hubView=()=>view==='catalog'||view==='twin'||view==='ia'||view==='explore';
const twin=createTwin({T,hub,renderer,camera,scene,updateOps,choose,$,reduced});
function choose(id){
  if(view||id!=='water'||reduced.matches)finishDeck();
  previewPrograms.length=0;
  if(id!=='water')waitingForShadows=false;
  openingDetail?.finish();
  openingDetail=null;
  const fromTwin=hubView();
  if(hubView())hub.stop();
  if(view==='training')twin.stop();
  if(view==='tour'){tour.stop();updateOps(0);updateFish(0,camera)}
  tourFrames=0;reveal=1;
  $('starting').hidden=id!=='tour';
  view=id;az=-.62;el=.33;range=190;focus.set(0,-5,0);
  sea.visible=['water','heli','drone','twin','ia','training','explore'].includes(id);rig.visible=id!=='hull';
  if(rig.visible){range=258;focus.y=24;az=-.48;el=.34}
  if(sea.visible){range=205;focus.y=39;el=.23;az=-.42}
  $('data').textContent=id==='hull'?tr('Pontão 85 × 85 m   /   Calado 27,5 m'):tr('Rig 02   /   Modelo inspirado na P-51');
  for(const b of document.querySelectorAll('nav button'))b.classList.toggle('active',b.id===id);
  interior.visible=!poster||id!=='water';
  classroom.visible=!poster&&id!=='tour';
  collars.visible=!sea.visible;
  resetMission();
  if(id==='training')twin.start(fromTwin);
  if(hubView())hub.start(id);
  if(id==='tour'){
    lines.visible=sea.visible=fleet.heli.visible=true;
    fleet.heli.position.set(-56,41.18,35);fleet.heli.rotation.set(0,-Math.PI/2,0);
    tour.start();
  }
  // Cover and tour share the same static lights and shadow casters.
  if(!poster||!sun.shadow.map)renderer.shadowMap.needsUpdate=true;
  if(poster)scene.fog=new T.FogExp2(0x09536b,0);
  dirty=true;
}
function navigate(id){
  const target=id==='training'?'catalog':id;
  if(hubView()||view==='training')hub.switchTo(target);
  else choose(target);
}
for(const b of document.querySelectorAll('nav button,#explore'))b.onclick=()=>navigate(b.id);
function resize(){
  renderer.setPixelRatio(Math.min(1.4,devicePixelRatio,1800/innerWidth));
  renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize',()=>{resize();dirty=true});resize();
const pointers=new Map();let tap;
canvas.onpointerdown=e=>{if(e.button!==0)return;tap=pointers.size?null:e;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)};
canvas.onpointerup=e=>{
  if(e.button===0&&hubView()&&tap&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<5)hub.pick(e.clientX,e.clientY);
  pointers.delete(e.pointerId);
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
function span(){const [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId);if(!p)return;
  const prev=pointers.size===2?span():0;
  pointers.set(e.pointerId,e);
  if(view==='tour'||view==='training'||hubView()){
    const controls=view==='tour'?tour:hubView()?hub:twin;
    if(prev)controls.zoom(prev/Math.max(1,span()));
    else controls.look(e.clientX-p.clientX,e.clientY-p.clientY);
    return;
  }
  if(prev)range=clamp(range*prev/Math.max(1,span()),craft?6:20,440);
  else{az-=(e.clientX-p.clientX)*.006;el=clamp(el+(e.clientY-p.clientY)*.006,sea.visible?.02:-1.5,1.54)}
  dirty=true;
};
canvas.onwheel=e=>{
  e.preventDefault();
  const factor=Math.exp(e.deltaY*.001);
  if(view==='tour')tour.zoom(factor);
  else if(hubView())hub.zoom(factor);
  else if(view==='training')twin.zoom(factor);
  else range=clamp(range*factor,craft?6:20,440);
  dirty=true;
};
const previewPrograms=[];
let openingDetail=null;
const autoplay=$('tour').disabled||document.documentElement.hasAttribute('data-tour')||location.hash==='#passeio';
navigate(document.querySelector('nav button:disabled,#explore:disabled')?.id||(autoplay?'tour':'water'));
if(autoplay){tourFrames=1;document.body.classList.add('cinema')}
if(poster&&view==='water'&&!reduced.matches)reveal=0;
// During the fly-in keep the sea and sky intact, but draw the exterior
// using solid colours and diffuse lighting. No shadow pass, environment
// convolution, deck decals or surface texture uploads on the flight path.
if(reveal<1){
  renderer.shadowMap.needsUpdate=false;
  const finishes=new Map(),simple=new Map(),receivers=[];
  const hidden=new T.MeshBasicMaterial({visible:false});
  const pipes=new T.CylinderGeometry(.5,.5,1,7);
  const rails=new T.CylinderGeometry(.5,.5,1,4,1,true);
  const cylinders=[];

  scene.traverseVisible(mesh=>{
    const m=mesh.material;
    if(!mesh.isMesh||!m?.visible||m.isShaderMaterial)return;
    if(mesh.isInstancedMesh&&(mesh.geometry===round||mesh.geometry===fine)){
      cylinders.push([mesh,mesh.geometry]);
      mesh.geometry=mesh.geometry===round?pipes:rails;
    }
    if(mesh.receiveShadow){receivers.push(mesh);mesh.receiveShadow=false}
    if(m.isMeshBasicMaterial&&!m.map)return;
    if(!simple.has(m)){
      // Signs and deck markings sit over painted geometry. Skip the decal
      // entirely instead of drawing a white rectangle without its texture.
      const decal=m.map&&mesh.geometry.type==='PlaneGeometry';
      simple.set(m,decal?hidden:new T.MeshLambertMaterial({
        color:m.color,side:m.side,vertexColors:m.vertexColors,
        transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite
      }));
    }
    const key=m.map||[m.type,m.customProgramCacheKey(),m.side,m.transparent,
      m.vertexColors,!!m.envMap,!!mesh.isInstancedMesh].join('|');
    if(!finishes.has(key))finishes.set(key,[]);
    finishes.get(key).push([mesh,m]);
    mesh.material=simple.get(m);
  });
  // Prepare only the small diffuse/basic variants used on this flight.
  const variants=new Set();
  scene.traverseVisible(mesh=>{
    const m=mesh.material;
    if(!mesh.isMesh||!m?.visible||mesh.children.length||m.isShaderMaterial)return;
    const key=[m.type,m.side,m.transparent,m.vertexColors,!!mesh.isInstancedMesh,!!mesh.instanceColor].join('|');
    if(!variants.has(key)){variants.add(key);previewPrograms.push(mesh)}
  });
  // Do not change a live material just to ask Three for its program.
  // Prepare the variant on an existing representative and restore the
  // preview before returning to the event loop.
  const programs=new Set(),jobs=[];
  const gl=renderer.getContext();
  let fence=null,busy=false,closed=false,stable=0,scheduled=false;
  const startJob=(prepare,apply)=>jobs.push({prepare,apply});
  const parallel=renderer.compileAsync&&renderer.extensions.has('KHR_parallel_shader_compile');
  function compile(mesh,m){
    const preview=mesh.material;
    mesh.material=m;
    try{
      if(parallel)return renderer.compileAsync(mesh,camera,scene);
      renderer.compile(mesh,camera,scene);
    }finally{mesh.material=preview}
  }
  startJob(finishDeck);
  const reflections=new Map();
  for(const batch of finishes.values())for(const [,m] of batch){
    if(m.envMap?.mapping!==T.EquirectangularReflectionMapping)continue;
    if(!reflections.has(m.envMap))reflections.set(m.envMap,new Set());
    reflections.get(m.envMap).add(m);
  }
  function prepareBatch(batch){
    const [mesh,m]=batch[0];
    const key=[m.type,m.customProgramCacheKey(),m.side,m.transparent,m.vertexColors,
      !!m.map,!!m.envMap,!!m.alphaTest,!!mesh.isInstancedMesh,!!mesh.instanceColor].join('|');
    if(!programs.has(key)){
      programs.add(key);
      startJob(()=>compile(mesh,m));
    }
    const apply=()=>{for(const [obj,original] of batch)obj.material=original};
    startJob(m.map?.image?.width?()=>renderer.initTexture(m.map):null,apply);
  }
  for(const batch of finishes.values())if(!batch[0][1].envMap)prepareBatch(batch);
  for(const [source,materials] of reflections)startJob(()=>{
    const generator=new T.PMREMGenerator(renderer);
    const target=generator.fromEquirectangular(source);
    for(const m of materials){m.envMap=target.texture;m.needsUpdate=true}
    generator.dispose();
  });
  for(const batch of finishes.values())if(batch[0][1].envMap)prepareBatch(batch);
  // Bake the static shadow once while receivers still use unshadowed light.
  // Three needs an active render state for its depth pass. Arm it for
  // the next scene render and fence the result after that render.
  let baking=false;
  startJob(()=>{
    renderer.shadowMap.needsUpdate=true;
    baking=true;
  },()=>{for(const mesh of receivers)mesh.receiveShadow=true});
  function clearFence(){
    if(fence)gl.deleteSync(fence);
    fence=null;
  }
  function ready(){
    if(closed)return;
    if(gl.fenceSync){
      fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      gl.flush();
    }
    busy=false;
  }
  function prepare(deadline){
    scheduled=false;
    if(closed||stable<3||deadline&&deadline.timeRemaining()<2)return;
    const job=jobs[0];
    busy=true;
    job.started=true;
    try{
      const result=job.prepare?.();
      if(baking)return;
      if(result?.then)result.then(ready,e=>{console.warn(e);ready()});
      else ready();
    }catch(e){console.warn(e);ready()}
  }
  openingDetail={
    step(dt){
      // Only add work after consecutive smooth frames. A slow device can
      // keep the preview indefinitely without stopping the camera.
      stable=dt>0&&dt<42?stable+1:0;
      if(!jobs.length||busy||scheduled||stable<3)return;
      if(jobs[0].started){
        if(fence&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return;
        clearFence();
        jobs.shift().apply?.();
        return;
      }
      scheduled=true;
      if(window.requestIdleCallback)requestIdleCallback(prepare);
      else setTimeout(prepare,0);
    },
    get complete(){return jobs.length===0},
    afterRender(){
      if(baking){baking=false;ready()}
    },
    finish(){
      closed=true;
      clearFence();
      // Mode changes restore references only. Never run the GPU queue in
      // a click handler. Three will load just what the new view needs.
      for(const job of jobs)job.apply?.();
      for(const [mesh,g] of cylinders){
        mesh.geometry=g;
        mesh.boundingSphere=null;
      }
      pipes.dispose();rails.dispose();
      for(const m of new Set(simple.values()))m.dispose();
      renderer.shadowMap.needsUpdate=true;
    }
  };
}
let cameraStep=0,orbitRamp=1;
function coverDelta(now){
  // A slow frame should not cause a large displacement in the next one.
  const dt=clamp(now-lastFrame,0,reveal<1?100:50);
  cameraStep=cameraStep?cameraStep*.8+dt*.2:dt;
  return cameraStep;
}
function draw(now){
  requestAnimationFrame(draw);
  sampleFPS(now);
  if(hubView()||view==='training'){(hubView()?hub:twin).draw(now);dirty=false;$('error').hidden=true;return}
  if(view==='tour'){
    // Give the browser a paint opportunity before submitting the first tour frame.
    if(!tourFrames++&&poster)return;
    tour.draw(now,dirty,pointers.size>0);
    if(tourFrames>2)$('starting').hidden=true;
    dirty=false;$('error').hidden=true;return;
  }
  const cover=poster&&view==='water';
  if(!dirty && (paused || (craft ? completed : !sea.visible||reduced.matches||(!cover&&now-lastFrame<50))))return;
  if(craft)drive(Math.min(.08,(now-lastFrame)/1000));
  const frameTime=now-lastFrame;
  if(reveal<1){
    orbitRamp=0;
    if(!dirty)reveal=Math.min(1,reveal+coverDelta(now)/6400);
  }else if(cover&&!pointers.size&&!reduced.matches&&!dirty){
    const dt=coverDelta(now);
    orbitRamp=Math.min(1,orbitRamp+dt/800);
    az+=dt*.000032*T.MathUtils.smoothstep(orbitRamp,0,1);
  }
  lastFrame=now;
  const t=cover?coverSeconds(now):now/1000;
  waterTime.value=t;animateEquipment(t,false);updateShips(t);updateSea(t);updateFlare(reduced.matches?0:t);

  const r=range*Math.max(1,1.34/camera.aspect);
  camera.position.set(r*sin(az)*cos(el),r*sin(el),r*cos(az)*cos(el)).add(focus);
  if(view==='rov')camera.position.y=clamp(camera.position.y,floorY+1,-.3);
  camera.lookAt(focus);
  if(reveal<1){
    horizon(reveal,az,el,range);
    if(previewPrograms.length)renderer.compile(previewPrograms.shift(),camera,scene);
  }else if(cover)openingDetail?.step(frameTime);
  if(cover)interior.visible=reveal===1&&(camera.position.y<50||camera.position.distanceToSquared(bridgeCenter)<2500);
  renderer.render(scene,camera);
  openingDetail?.afterRender();
  // Count the first cover frame drawn with shadow receivers enabled, not
  // the earlier depth pass that only fills the GPU shadow map.
  if(waitingForShadows&&cover&&sun.shadow.map&&(!openingDetail||openingDetail.complete)){
    shadowTenth=Math.floor(performance.now()/100);
    waitingForShadows=false;
    lastTenth=-1;
  }
  dirty=false;$('error').hidden=true;
}
if(poster){
  $('tour').textContent=tr('Iniciar passeio');
  $('tour').disabled=$('twin').disabled=false;
  $('twin').textContent='Digital Twin';
  $('ia').disabled=$('explore').disabled=$('training').disabled=false;
  $('ia').textContent=tr('IA');$('explore').textContent=tr('Explorar');$('training').textContent=tr('Treinamento');
  requestAnimationFrame(now=>{
    draw(now);
    poster.classList.add('ready');
    setTimeout(()=>poster.remove(),500);
  });
}else requestAnimationFrame(draw);
})();
