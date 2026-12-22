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
function rail(a,b,h=1.15){
  const cnt=Math.ceil(V(...a).distanceTo(V(...b))/2.3);
  for(let i=0;i<=cnt;i++){
    const p=V(...a).lerp(V(...b),i/cnt);
    bar(yellow,p.toArray(),[p.x,p.y+h,p.z],.075);
  }
  for(const offset of [h,h*.5])bar(yellow,[a[0],a[1]+offset,a[2]],[b[0],b[1]+offset,b[2]],.084);
}
function level(x,y,z,w,d,col=steel){
  box(col,x,y-.18,z,w,.36,d);
  for(const s of signs){
    rail([x-w/2,y,z+s*d/2],[x+w/2,y,z+s*d/2]);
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
    box(steel,x,23.8,0,.4,4.4,87);
    box(black,x,19.5,s*42.1,.25,3.5,.4);
    if(x<48)bar(dark,[x,22,s*43],[x+6,26,s*43],.3,true);
  }
  for(let z=-42;z<=42;z+=6){
    box(steel,0,23.8,z,97,4.3,.42);
    if(z<42)bar(dark,[s*48,22,z],[s*48,26,z+6],.32,true);
  }
  for(let j=0;j<5;j++){
    bar([red,white,steel,red,yellow][j],[-48,22.45+j*.61,s*43],[48,22.45+j*.61,s*43],.38);
    bar(grey,[s*47,22.45+j*.61,-43],[s*47,22.45+j*.61,43],.44);
  }
}
// Habitability block and bridges, galley windows and egress.
box(white,-32,34,11,21,16,36);
for(let k=0;k<4;k++){
  const y=26+k*4;
  level(-32,y,11,24,40,grey);
  for(const s of signs){
    for(let j=0;j<12;j++)box(glass,-32+s*10.54,y+2.1,-5+j*2.9,.14,1.22,1.61);
    for(let j=0;j<7;j++)box(glass,-41+j*3,y+2.1,11+s*18.05,1.65,1.25,.14);
    box(red,-32+s*10.56,y+1.37,12,.17,2.7,1.5);
    for(let x=-44;x<=-20;x+=4)box(grey,x,y+2,11+s*20,.18,4,.18);
  }
  stairs(-15.8,y,19,k%2?1:-1);
  box(grey,-13,y+3.85,20.75,15,.28,2);
  rail([-20,y+4,21.75],[-6,y+4,21.75]);
}
level(-32,42,11,24,40,white);
box(white,-33,44,19,17,4,11);
for(let j=0;j<8;j++)box(glass,-40+j*2,44.5,24.54,1.8,1.9,.12);
for(let j=0;j<5;j++)box(glass,-41.56,44.5,15+j*2,.12,1.9,1.75);
box(dark,-33,46,19,18,.42,12);
for(const z of [-3,9]){
  cyl(white,-37,43,z,1.5,2);
  prim(new T.SphereGeometry(.5,20,14),white,-37,46,z,5,5,5);
}
truss([-26,42,5],[-26,67,5],4,1.1,10,i=>i%4<2?red:white);
bar(grey,[-26,67,5],[-26,71,5],.16);
for(let k=0;k<4;k++)bar(grey,[-29,57+k*3,5],[-23,57+k*3,5],.12);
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
const ring=new T.Mesh(new T.RingGeometry(7.7,8.14,80),new T.MeshBasicMaterial({color:yellow}));
ring.rotation.x=-PI/2;ring.position.copy(pad);ring.position.y+=.1;rig.add(ring);
for(const s of signs)box(white,-56+s*1.65,39.12,35,1,.06,6);
box(white,-56,39.12,35,3,.06,1);
for(let j=0;j<24;j++){
  const a=j*PI/12,r=j%3===0?12.6:13;
  cyl(0x63ffdc,-56+r*cos(a),39.21,35+r*sin(a),.18,.24);
}
box(steel,-39,38.85,34,11,.3,6);
for(const x of [-42,-35]){
  bar(grey,[x,26,34],[x,39,34],.45);
  rail([x,39,31],[x,39,37]);
}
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
// Davits and enclosed rescue craft hang outside the gallery.
const capsule=new T.CapsuleGeometry(1,3,5,12);
for(const s of signs)for(const x of [-16,0,16,32]){
  const z=s*46;
  for(const k of signs){
    bar(white,[x+k*4,22,s*43],[x+k*4,26,s*48],.45);
    bar(black,[x+k*4,26,s*48],[x+k*4,20,z],.105);
  }
  prim(capsule,orange,x,19,z,1.72,2.45,1.7,new T.Quaternion().setFromAxisAngle(V(0,0,1),PI/2));
  box(orange,x,20.5,z,6,1.4,2.1);
  for(let j=-2;j<=2;j++)box(glass,x+j*1.08,20.6,z+s*1.08,.8,.62,.15);
  box(white,x,18.7,z+s*1.7,9,.16,.12);
}
function crane(x,z,dx,dz){
  cyl(yellow,x,34,z,2.2,16);
  for(const y of [27,40,42])cyl(dark,x,y,z,2.55,.5);
  box(yellow,x,44,z,7,4,5);box(glass,x,45,z+2.56,4,1.7,.22);
  const tip=[x+dx,65,z+dz];
  truss([x,45,z],tip,3.2,1,12,yellow);
  for(const s of signs){
    bar(dark,[x+s*3,46,z],[x,53,z],.32);
    bar(black,[x,53,z],tip,.095);
    bar(black,[x+dx+s*.24,65,z+dz],[x+dx+s*.24,40,z+dz],.085);
  }
  box(yellow,x+dx,39.6,z+dz,1.1,1.6,.8);
  bar(black,[x+dx,39,z+dz],[x+dx,37.5,z+dz],.24);
}
crane(34,36,29,8);crane(-16,-37,-26,-16);
truss([42,26,-34],[83,90,-54],6.7,1.4,18,i=>i>14?rust:grey);
bar(dark,[42,26,-34],[83,90,-54],.88);
cyl(black,83,91,-54,1.17,2);
finish(rig);

const updateSea=buildSea(T,sea);
const hot=new T.Mesh(new T.ConeGeometry(1.35,6,12),new T.MeshBasicMaterial({color:0xff922b}));
hot.position.set(84,94,-54);hot.rotation.z=-.34;rig.add(hot);
const flame=document.createElement('canvas');flame.width=flame.height=128;
const g=flame.getContext('2d'),glow=g.createRadialGradient(64,64,0,64,64,64);
glow.addColorStop(0,'#fff6a0');glow.addColorStop(.24,'#ff9120bd');glow.addColorStop(1,'#ff4c0000');
g.fillStyle=glow;g.fillRect(0,0,128,128);
const light=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(flame),blending:T.AdditiveBlending,depthWrite:false}));
light.position.copy(hot.position);light.scale.set(15,15,1);rig.add(light);
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let lastFrame=-Infinity;
let view,az,el,range,focus=V(),dirty=true;
function choose(id){
  view=id;az=-.62;el=.33;range=190;focus.set(0,-5,0);
  sea.visible=id==='water';rig.visible=id!=='hull';
  if(rig.visible){range=258;focus.y=24;az=-.48;el=.34}
  if(sea.visible){range=205;focus.y=39;el=.23;az=-.42}
  $('data').textContent=id==='hull'?'Pontão 85 × 85 m   /   Calado 27,5 m':'Rig 02   /   Escala 1:1';
  for(const b of document.querySelectorAll('nav button'))b.classList.toggle('active',b.id===id);
  renderer.shadowMap.needsUpdate=dirty=true;
}
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>choose(b.id);
function resize(){
  renderer.setPixelRatio(Math.min(1.4,devicePixelRatio,1800/innerWidth));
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
choose('water');
function draw(now){
  requestAnimationFrame(draw);
  if(!dirty&&(!sea.visible||reduced.matches||now-lastFrame<50))return;
  lastFrame=now;
  const t=now/1000;
  updateSea(t);hot.scale.x=1+.12*sin(t*11);hot.rotation.z=-.3+.15*sin(t*8);

  const r=range*Math.max(1,1.34/camera.aspect);
  camera.position.set(r*sin(az)*cos(el),r*sin(el),r*cos(az)*cos(el)).add(focus);
  camera.lookAt(focus);
  renderer.render(scene,camera);dirty=false;$('error').hidden=true;
}
requestAnimationFrame(draw);
})();
