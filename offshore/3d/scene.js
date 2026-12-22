'use strict';
(()=>{
const T=THREE,$=id=>document.getElementById(id),canvas=document.querySelector('canvas');
const V=(...a)=>new T.Vector3(...a),{PI,sin,cos}=Math,clamp=T.MathUtils.clamp;
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})}
catch(e){$('error').textContent='WebGL indisponível. Ative a aceleração gráfica ou abra o jogo 2D.';return}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.2,4500);
const hull=new T.Group(),rig=new T.Group(),sea=new T.Group();
scene.add(hull,rig,sea);
scene.background=new T.Color(0x7799ab);
const hemi=new T.HemisphereLight(0xe0f4ff,0x869ba7,1.75);
const sun=new T.DirectionalLight(0xffe6bc,2.5);sun.position.set(-120,185,82);
scene.add(hemi,sun);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-105,right:105,top:115,bottom:-90,near:5,far:470});
sun.shadow.normalBias=.12;sun.shadow.bias=-.00015;
renderer.shadowMap.autoUpdate=false;
const steel=0x748999,dark=0x283743,black=0x121e27,rust=0x923a25,yellow=0xffb122,white=0xe3e3d7,red=0xcf3920,green=0x16776c;
const grey=0xabbabe,orange=0xff591a,glass=0x16364b;
const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,16),fine=new T.CylinderGeometry(.5,.5,1,6);
const material=new T.MeshStandardMaterial({roughness:.76,metalness:.09});
const up=V(0,1,0),tmp=new T.Object3D(),batches=new Map();
function prim(geo,c,x,y,z,w,h,d,q){
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);
  if(q)tmp.quaternion.copy(q);else tmp.rotation.set(0,0,0);
  tmp.updateMatrix();
  if(!batches.has(geo))batches.set(geo,[]);
  batches.get(geo).push([tmp.matrix.clone(),new T.Color(c)]);
}
function finish(group){
  for(const [geo,items] of batches){
    const m=new T.InstancedMesh(geo,material,items.length);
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
function label(group,s,x,y,z,w,h,bg,fg='#fff',angle=0){
  const el=document.createElement('canvas');el.width=512;el.height=128;
  const g=el.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128);
  g.fillStyle=fg;g.font='bold 98px sans-serif';g.textAlign='center';g.fillText(s,256,99,490);
  const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));
  m.position.set(x,y,z);m.rotation.y=angle;group.add(m);
}
const signs=[-1,1];
// All dimensions in metres. Ring exterior and draft are documented.
// Pontoon width, column spacing and freeboard are visual estimates.
for(const s of signs){
  box(rust,0,-23.5,s*34.5,85,8,16);
  box(rust,s*34.5,-23.5,0,16,8,53);
  for(let i=-40;i<=40;i+=4){
    for(const y of [-22,-25]){
      box(steel,i,y,s*42.56,.78,.32,.16);
      box(steel,s*42.56,y,i,.16,.32,.78);
    }
  }
  for(const v of signs){
    const x=s*34.5,z=v*34.5;
    box(0x84392c,x,-10.75,z,16,17.5,16);
    box(0x222e37,x,8,z,16,20,16);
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
// TOPSIDE
const ocean=new T.Mesh(new T.PlaneGeometry(3800,3800),new T.MeshStandardMaterial({color:0x145265}));
ocean.rotation.x=-PI/2;sea.add(ocean);
let view,az,el,range,focus=V(),dirty=true;
function choose(id){
  view=id;az=-.62;el=.33;range=190;focus.set(0,-5,0);
  sea.visible=id==='water';rig.visible=id!=='hull';
  if(rig.visible){range=219;focus.y=27}
  $('data').textContent=id==='hull'?'Pontão 85 × 85 m   /   Calado 27,5 m':'Rig 02   /   Escala 1:1';
  for(const b of document.querySelectorAll('nav button'))b.classList.toggle('active',b.id===id);
  renderer.shadowMap.needsUpdate=dirty=true;
}
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>choose(b.id);
function resize(){
  renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));
  renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();dirty=true;
}
addEventListener('resize',resize);resize();
const pointers=new Map();
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)};
canvas.onpointerup=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
function span(){const [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId);if(!p)return;
  const prev=pointers.size===2?span():0;
  pointers.set(e.pointerId,e);
  if(prev)range=clamp(range*prev/Math.max(1,span()),20,440);
  else{az-=(e.clientX-p.clientX)*.006;el=clamp(el+(e.clientY-p.clientY)*.006,sea.visible?.02:-1.5,1.54)}
  dirty=true;
};
canvas.onwheel=e=>{e.preventDefault();range=clamp(range*Math.exp(e.deltaY*.001),20,440);dirty=true};
choose('hull');
function draw(now){
  requestAnimationFrame(draw);
  if(!dirty)return;
  const r=range*Math.max(1,1.34/camera.aspect);
  camera.position.set(r*sin(az)*cos(el),r*sin(el),r*cos(az)*cos(el)).add(focus);
  camera.lookAt(focus);
  renderer.render(scene,camera);dirty=false;$('error').hidden=true;
}
requestAnimationFrame(draw);
})();
