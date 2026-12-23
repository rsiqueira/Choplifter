'use strict';
// Six small scenes share one orthographic camera and the viewer's WebGL context.
function createAIGallery(T,renderer,reduced){
  const stage=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,5000);
  stage.background=new T.Color(0x061524);
  camera.position.z=2500;
  const lamp=new T.DirectionalLight(0xfff0dc,2.45),rim=new T.DirectionalLight(0x98eaff,2.8);
  lamp.position.set(-4,7,4);rim.position.set(4,3,-4);
  stage.add(new T.HemisphereLight(0xe1f6ff,0x6788b4,1.65),lamp,rim);
  const mint=0x4ce6c9,blue=0x347dda,navy=0x132c49,ice=0xd5efff,gold=0xffae35,steel=0x688cac;
  const materials=new Map(),cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,24,16);
  function add(g,geo,c,x,y,z){
    if(!materials.has(c))materials.set(c,new T.MeshPhongMaterial({color:c,shininess:48,specular:0x48525f}));
    const obj=new T.Mesh(geo,materials.get(c));obj.position.set(x,y,z);g.add(obj);return obj;
  }
  function box(g,c,x,y,z,w,h,d){
    const obj=add(g,cube,c,x,y,z);obj.scale.set(w,h,d);return obj;
  }
  function rounded(g,c,x,y,z,w,h,d,r){
    const s=new T.Shape(),a=w/2,b=h/2;
    s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);
    s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);
    s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
    const bevel=Math.min(.028,d*.22);
    const geo=new T.ExtrudeGeometry(s,{depth:d-bevel*2,bevelSegments:3,bevelThickness:bevel,bevelSize:bevel,curveSegments:6});
    return add(g,geo,c,x,y,z-d/2+bevel);
  }
  function stroke(g,c,pts,r){
    const path=new T.CurvePath();
    for(let i=1;i<pts.length;i++)path.add(new T.LineCurve3(new T.Vector3(...pts[i-1]),new T.Vector3(...pts[i])));
    add(g,new T.TubeGeometry(path,72,r,8),c,0,0,0);
  }
  const models=Array.from({length:6},()=>{
    const g=new T.Group();stage.add(g);
    add(g,new T.CylinderGeometry(1.86,1.79,.11,64),navy,0,-1.29,0);
    add(g,new T.TorusGeometry(1.8,.014,8,64),steel,0,-1.225,0).rotation.x=Math.PI/2;
    return g;
  });
  const [monitor,chat,bearing,chart,manual,training]=models;
  // A signal trace on a desktop monitor.
  rounded(monitor,steel,0,.22,0,3,1.94,.33,.16);
  rounded(monitor,navy,0,.22,.17,2.85,1.8,.06,.13);
  for(let i=-2;i<=2;i++)box(monitor,0x244766,0,.2+i*.28,.206,2.65,.012,.008);
  stroke(monitor,mint,[[-1.25,.2],[-.8,.2],[-.57,.55],[-.27,-.32],[.04,.92],[.36,-.08],[.57,.2],[1.27,.2]].map(([x,y])=>[x,y,.25]),.049);
  box(monitor,steel,0,-.92,0,.44,.54,.24);rounded(monitor,ice,0,-1.14,0,1.42,.1,.7,.04);
  // Two overlapping speech bubbles.
  function bubble(x,y,z,c,side){
    rounded(chat,c,x,y,z,2.32,1.24,.32,.25);
    const tail=new T.Shape();tail.moveTo(0,0);tail.lineTo(side*.46,0);tail.lineTo(side*.46,-.51);
    add(chat,new T.ExtrudeGeometry(tail,{depth:.24,bevelEnabled:false}),c,x+side*.25,y-.51,z-.12);
  }
  bubble(-.51,.78,-.3,blue,-1);bubble(.42,-.18,.3,mint,1);
  for(const x of [-.16,.42,1])add(chat,ball,navy,x,-.14,.47).scale.setScalar(.12);
  box(chat,ice,-.64,.86,-.11,1.35,.11,.04);
  // Bearing with a visible row of balls between machined races.
  function race(r,thickness){
    const s=new T.Shape(),hole=new T.Path();
    s.absarc(0,0,r,0,Math.PI*2,false);hole.absarc(0,0,r-thickness,0,Math.PI*2,true);s.holes.push(hole);
    add(bearing,new T.ExtrudeGeometry(s,{depth:.52,bevelThickness:.035,bevelSize:.035,bevelSegments:3,curveSegments:40}),steel,0,.01,-.26);
    add(bearing,new T.TorusGeometry(r-thickness/2,.022,8,64),ice,0,.01,.299);
  }
  race(1.2,.17);race(.56,.15);
  for(let i=0;i<10;i++)add(bearing,ball,i===2?gold:ice,.79*Math.cos(i*Math.PI/5),.01+.79*Math.sin(i*Math.PI/5),.075).scale.setScalar(.195);
  // Three projected outcomes and a trend arrow.
  for(const [i,h] of [ .68,1.24,1.96 ].entries())rounded(chart,[steel,blue,mint][i],(i-1)*.92,h/2-1.23,0,.62,h,.76,.05);
  stroke(chart,gold,[[-1.44,-.16,.58],[-.61,.61,.58],[.05,.45,.58],[1.17,1.36,.58]],.067);
  stroke(chart,gold,[[.62,1.36,.58],[1.18,1.36,.58],[1.18,.8,.58]],.067);
  // Reference sheets and magnifying glass.
  rounded(manual,blue,-.29,0,-.27,1.92,2.44,.24,.12).rotation.z=.18;
  rounded(manual,ice,-.18,0,.06,1.89,2.35,.16,.1);
  for(let j=0;j<5;j++)box(manual,j?steel:blue,-.31,.8-j*.32,.16,j?1.28:.86,j?.07:.14,.035);
  add(manual,new T.TorusGeometry(.58,.091,12,48),navy,.53,.04,.37);
  rounded(manual,gold,1.18,-.67,.37,.19,.9,.2,.06).rotation.z=.72;
  // Graduation cap, books and tassel.
  for(let j=0;j<2;j++){
    const book=new T.Group();training.add(book);book.rotation.y=j?.26:-.1;
    const y=-1.05+j*.43;
    box(book,ice,0,y,0,2.12,.31,1.48);
    for(const s of [-1,1])box(book,j?blue:mint,0,y+s*.18,0,2.24,.07,1.57);
    box(book,j?blue:mint,-1.08,y,0,.12,.4,1.57);
  }
  add(training,new T.CylinderGeometry(.84,.8,.65,48),0x254468,0,-.03,0);
  box(training,navy,0,.38,0,2.43,.17,2.43).rotation.y=.97;
  add(training,ball,gold,0,.51,0).scale.set(.17,.09,.17);
  stroke(training,gold,[[0,.52,0],[1.21,.52,.43],[1.32,.41,.47],[1.32,-.18,.47]],.032);
  add(training,new T.CylinderGeometry(.063,.12,.38,16),gold,1.32,-.32,.47);
  let last=0;
  return function draw(now,tiles,selected,detail,yaw,pitch,zoom){
    const dt=Math.min(50,now-last);last=now;
    const w=innerWidth,h=innerHeight;
    camera.right=w;camera.left=0;camera.top=h;camera.bottom=0;camera.updateProjectionMatrix();
    models.forEach((obj,i)=>{
      obj.visible=selected===null||selected===i;
      if(!obj.visible)return;
      const tile=tiles[i],rect=(selected===null?tile.firstElementChild:detail).getBoundingClientRect();
      const hover=tile.matches(':hover,:focus-visible');
      const angle=(i%2?.34:-.38)+(selected!==null?yaw:hover?.36:0);
      obj.rotation.x=.29+(selected===null?0:pitch);
      obj.rotation.y+=reduced.matches?angle-obj.rotation.y:(angle-obj.rotation.y)*(1-Math.exp(-dt*.009));
      obj.position.set(rect.left+rect.width/2,h-rect.top-rect.height*.45,0);
      obj.scale.setScalar(Math.min(rect.width/4.6,rect.height/3.58)*(selected===null?1:1/Math.max(.9,zoom)));
    });
    renderer.render(stage,camera);
  };
}
