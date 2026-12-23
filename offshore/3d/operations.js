'use strict';
// Lifeboat, open pump gallery and crude sampling point. Units: metres and absolute seconds.
// Illustrative pressures in bar, shared by the dial and telemetry.
function pumpPressure(id,outlet,t){
  const load=.085*Math.sin(.57*t+id);
  const ripple=outlet?.095*Math.sin(2.6*t+id):.065*Math.sin(2.1*t+id+.8);
  return (outlet?6.6:2.1)+id*.05+load+ripple+.018*Math.cos(5*t+outlet);
}
function operations({T,rig,prim,ball,box,bar,cyl,label,finish}){
  const {PI,sin,cos,abs,sign,pow,min,max}=Math,V=(...a)=>new T.Vector3(...a);
  const black=0x151b21,orange=0xff5a16,white=0xe9e8df,dark=0x25323a,steel=0x82929a,silver=0xc3cccf,red=0xb9281b,blue=0x1d56a5,yellow=0xffba26;
  const group=(x=0,y=0,z=0,parent=rig)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
  const canvasTexture=(w,h,draw)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d',{willReadFrequently:true}));
    const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return m;
  };
  // A small studio reflection makes glass, oil and polished metal readable.
  const env=canvasTexture(256,128,g=>{
    const a=g.createLinearGradient(0,0,0,128);
    a.addColorStop(0,'#dcebf2');a.addColorStop(.48,'#8fa5b0');a.addColorStop(.54,'#36434a');a.addColorStop(1,'#14191c');
    g.fillStyle=a;g.fillRect(0,0,256,128);g.fillStyle='#fff';
    for(const x of [22,104,190])g.fillRect(x,18,26,34);
  });
  env.mapping=T.EquirectangularReflectionMapping;
  const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.45,metalness:.05,side:T.DoubleSide,...o});
  const clear=(opacity,color=0xbfe3ea)=>mat(color,{transparent:true,opacity,roughness:.06,envMap:env,depthWrite:false});
  const mesh=(parent,geo,m,x=0,y=0,z=0,shadow=true)=>{
    const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o;
  };
  const lamp=(parent,x,y,z,power,reach)=>{const l=new T.PointLight(0xfff0d8,power,reach,1.7);l.position.set(x,y,z);parent.add(l)};
  function surface(parent,m,nu,nv,f){
    const p=[],id=[];
    for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
      p.push(...f(i/nu,j/nv));
      if(i<nu&&j<nv){const a=i*(nv+1)+j,b=a+nv+1;id.push(a,b,a+1,b,b+1,a+1)}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(id);g.computeVertexNormals();return mesh(parent,g,m);
  }
  const torus=new T.TorusGeometry(.5,.055,10,36),qx=new T.Quaternion().setFromAxisAngle(V(0,0,1),PI/2),qz=new T.Quaternion().setFromAxisAngle(V(1,0,0),PI/2);
  const drum=new T.CylinderGeometry(.5,.5,1,32);
  const alongX=(c,x,y,z,d,l)=>prim(drum,c,x,y,z,d,l,d,qx),alongZ=(c,x,y,z,d,l)=>prim(drum,c,x,y,z,d,l,d,qz);
  function wheel(c,x,y,z,d){
    prim(torus,c,x,y,z,d,d,d);alongZ(silver,x,y,z,d*.2,.07);
    for(let i=0;i<3;i++){const a=i*PI/3,r=d*.48;bar(c,[x-r*cos(a),y-r*sin(a),z],[x+r*cos(a),y+r*sin(a),z],d*.07)}
  }

  // ---- Lifeboat: +X bow, lofted hull and a cabin with real window openings.
  const boat=group(0,0,46),paint=mat(orange,{roughness:.36});
  const half=x=>1.68*pow(max(0,1-pow(abs(x)/5.5,3.2)),.6),sheer=x=>19.2+.3*pow(x/5.5,2);
  surface(boat,paint,64,28,(u,v)=>{
    const x=-5.5+11*u,a=PI*v,c=cos(a),depth=1.6-.85*pow(abs(x)/5.5,4);
    return [x,sheer(x)-depth*pow(max(0,sin(a)),.8),half(x)*sign(c)*pow(abs(c),.7)];
  });
  for(const s of [-1,1]){
    surface(boat,paint,24,18,(u,v)=>{const x=s*(3.25+2.25*u);return [x,sheer(x)+.32*sin(PI*v)*(1-u*u*.5),half(x)*cos(PI*v)]});
    surface(boat,paint,36,2,(u,v)=>{const x=-3.3+6.6*u;return [x,sheer(x)+.02,s*(1.36+(half(x)-1.36)*v)]});
    for(let i=0;i<44;i++){
      const a=-5.45+i*10.9/44,b=a+10.9/44;
      bar(dark,[a,sheer(a)-.05,s*(half(a)+.025)],[b,sheer(b)-.05,s*(half(b)+.025)],.11);
      if(i>4&&i<39){
        const drop=k=>18.95-.13*abs(sin(k*PI/4));
        bar(white,[a,drop(i),s*(half(a)+.035)],[b,drop(i+1),s*(half(b)+.035)],.025);
      }
    }
    // Side wall, pierced by five rounded windows.
    const shape=new T.Shape();shape.moveTo(-3.3,19.15);shape.lineTo(3.3,19.15);shape.lineTo(3.3,20.8);shape.lineTo(-3.3,20.8);shape.closePath();
    for(let i=-2;i<=2;i++){
      const x=i*1.26,w=.53,y0=19.4,y1=20.57,r=.14,h=new T.Path();
      h.moveTo(x-w+r,y0);h.lineTo(x+w-r,y0);h.quadraticCurveTo(x+w,y0,x+w,y0+r);h.lineTo(x+w,y1-r);h.quadraticCurveTo(x+w,y1,x+w-r,y1);
      h.lineTo(x-w+r,y1);h.quadraticCurveTo(x-w,y1,x-w,y1-r);h.lineTo(x-w,y0+r);h.quadraticCurveTo(x-w,y0,x-w+r,y0);shape.holes.push(h);
      const edge=h.getPoints(6);
      for(let k=1;k<edge.length;k++)bar(dark,[edge[k-1].x,edge[k-1].y,s*1.43],[edge[k].x,edge[k].y,s*1.43],.045);
      if(s<0||i%2)mesh(boat,new T.PlaneGeometry(1.06,1.17),clear(s<0?.22:.1),x,19.985,s*1.39,false);
      else for(const k of [-1,1])box(silver,x+k*.4,20.6,1.45,.09,.05,.05);
    }
    mesh(boat,new T.ExtrudeGeometry(shape,{depth:.06,bevelEnabled:false,curveSegments:8}),paint,0,0,s*1.39-.03);
    bar(silver,[-3,20.94,s*1.4],[3,20.94,s*1.4],.04);
    for(let i=-3;i<=3;i++)bar(silver,[i,20.94,s*1.4],[i,20.84,s*1.32],.03);
    // End bulkhead, release hook and hatch.
    const end=new T.Shape();end.moveTo(-1.42,19.1);end.lineTo(1.42,19.1);end.lineTo(1.42,20.8);end.quadraticCurveTo(0,21.65,-1.42,20.8);
    mesh(boat,new T.ShapeGeometry(end),paint,s*3.3).rotation.y=PI/2;
    box(white,s*3.33,20.2,0,.05,.95,.85);box(dark,s*3.37,20.35,0,.03,.4,.6);
    box(steel,s*4,19.63,0,.5,.1,.4);cyl(silver,s*4,19.78,0,.055,.32);prim(torus,silver,s*4,19.98,0,.2,.2,.2);
    for(const x of [-2.4,2.4])box(white,x,18.45,s*(half(x)+.01),.14,.75,.1);
    label(boat,'RIG 02 · 36 P',0,18.66,s*1.735,1.9,.27,'#ff5a16','#17242b',s>0?0:PI);
  }
  surface(boat,paint,2,18,(u,v)=>{const k=2*v-1;return [-3.4+6.8*u,20.79+.43*(1-k*k),1.48*k]});
  cyl(white,1.6,21.32,0,.07,.25);prim(ball,0xfff4ba,1.6,21.47,0,.16,.16,.16);
  // Propeller, nozzle and rudder at the stern.
  bar(silver,[-4.2,18.05,0],[-5.2,17.95,0],.08);
  for(let i=0;i<4;i++)prim(ball,0xb6863c,-5.18,17.95+.17*cos(i*PI/2),.17*sin(i*PI/2),.05,i%2?.16:.3,i%2?.3:.16);
  box(dark,-5.48,18.1,0,.3,.75,.06);
  // Cabin: slip-resistant sole, benches, harnesses, stores and steering position.
  box(0x9aa6a5,0,18.28,0,7,.06,2.1);
  for(let i=-16;i<=16;i++)box(0x6d7a7d,i*.2,18.32,0,.025,.015,1.1);
  for(const s of [-1,1]){
    box(white,-.6,18.52,s*.98,5.2,.42,.58);
    for(let i=0;i<8;i++){
      const x=-2.95+i*.65,z=s*.98,back=s*1.27,h=s<0?.72:.38;
      box(blue,x,18.79,z,.59,.13,.58);box(0x2b69bd,x,18.86,z,.48,.03,.46);
      box(blue,x,18.87+h/2,back,.59,h,.11);
      for(const k of [-1,1]){
        bar(orange,[x+k*.17,18.86+h,back-s*.07],[x+k*.05,18.9,back-s*.13],.045,true);
        bar(dark,[x+k*.26,18.885,back-s*.1],[x+k*.04,18.9,z],.045,true);
      }
      box(silver,x,18.91,z,.09,.035,.065);
      if(s<0)label(boat,String(i+1),x,20.68,-1.345,.16,.09,'#f2f0e5','#1a2830');
    }
  }
  bar(yellow,[-3.1,20.72,-.55],[3.1,20.72,-.55],.04);
  for(let i=-2;i<=2;i++){prim(torus,white,i*1.1,20.6,-.55,.17,.2,.17);box(0xfff5d8,i*1.26,20.98,0,.6,.04,.12)}
  prim(torus,orange,-2.95,20.05,-1.25,.62,.62,1);cyl(red,-3.1,19.05,-.45,.09,.45);
  box(blue,2.25,19.03,-.35,.52,.13,.55);box(blue,2,19.42,-.35,.12,.75,.55);cyl(steel,2.25,18.65,-.35,.07,.7);
  box(white,3.03,18.85,-.35,.42,1.1,1.35);
  const slope=new T.Quaternion().setFromAxisAngle(V(0,0,1),.5);
  prim(new T.BoxGeometry(),dark,2.95,19.5,-.35,.1,.42,1.3,slope);
  for(let i=0;i<4;i++){prim(ball,white,2.89,19.55,-.83+i*.3,.05,.16,.16);prim(ball,i%2?0x55f58b:red,2.93,19.37,-.83+i*.3,.05,.05,.05)}
  bar(silver,[2.95,19.42,-.35],[2.68,19.58,-.35],.05);bar(red,[2.85,19.4,.15],[2.68,19.68,.15],.045);
  finish(boat,false);
  const helm=group(2.66,19.6,-.35,boat);helm.rotation.y=-PI/2+.45;wheel(dark,0,0,0,.46);finish(helm,false);
  lamp(boat,-1.6,20.7,.2,5,5);lamp(boat,1.8,20.7,.3,5,5);

  // ---- Pump gallery.
  const room=group();
  // Reusable tiles in physical units. Keep the checker plate, sheet joints
  // and enamel wear aligned with the gallery when the rig moves.
  let seed=2307;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function tile(base,u,v,draw){
    const map=canvasTexture(512,512,g=>{
      g.fillStyle=base;g.fillRect(0,0,512,512);
      draw(g);
      for(let i=0;i<4300;i++){
        g.fillStyle=i%2?'#20150922':'#ffffff26';
        g.fillRect(random()*512,random()*512,1+random()*3,1);
      }
    });
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(u,v);map.anisotropy=4;
    return map;
  }
  const tread=tile('#667984',15,4,g=>{
    for(let y=8;y<512;y+=16)for(let x=8;x<512;x+=16){
      g.save();g.translate(x,y);g.rotate((x+y)%32?PI/4:-PI/4);
      for(const [dy,c] of [[2,'#354852'],[0,'#84939a'],[-1,'#a7b2b4']]){
        g.fillStyle=c;g.beginPath();g.ellipse(0,dy,7,1.6,0,0,PI*2);g.fill();
      }
      g.restore();
    }
    g.strokeStyle='#34444d';g.lineWidth=4;g.strokeRect(0,0,512,512);
  });
  const panel=tile('#d0d5ce',6,1,g=>{
    const shade=g.createLinearGradient(0,0,0,512);
    for(const [p,c] of [[0,'#15243166'],[.15,'#ffffff13'],[.81,'#2b343610'],[1,'#1a302e88']])shade.addColorStop(p,c);
    g.fillStyle=shade;g.fillRect(0,0,512,512);
    for(const x of [0,256]){
      g.fillStyle='#697978';g.fillRect(x,0,2,512);
      g.fillStyle='#eff2e8';g.fillRect(x+2,0,2,512);
      for(let y=24;y<512;y+=58){
        g.fillStyle='#5f6a66';g.beginPath();g.arc(x+10,y,2.4,0,PI*2);g.fill();
        g.fillStyle='#ffffffaa';g.fillRect(x+9,y-2,2,2);
      }
    }
    for(let j=0;j<90;j++){
      g.fillStyle='#7044260c';g.fillRect(random()*512,random()*512,1+random()*4,random()*90);
    }
  });
  const enamel=tile('#bd3023',1,1,g=>{
    for(let j=0;j<750;j++){
      const x=random()*512,y=random()*512;
      g.fillStyle='#4c180d77';g.fillRect(x,y,1+random()*6,random()*3);
      g.fillStyle='#ffdaa654';g.fillRect(x,y+2,2,1);
    }
    for(const x of [14,498]){
      g.fillStyle='#421b1466';g.fillRect(x,0,4,512);
      g.fillStyle='#ff987866';g.fillRect(x+4,0,3,512);
    }
  });
  mesh(room,new T.BoxGeometry(18,.2,5),mat(white,{map:tread,roughness:.68,metalness:.29}),14,29.9,42.5);
  mesh(room,new T.BoxGeometry(18,4,.12),mat(white,{map:panel,roughness:.72}),14,32,40.06);
  box(0xbac3c2,14,34.05,42.5,18.2,.12,5.1);
  box(yellow,14,30.03,43.25,17.8,.02,.08);
  for(let i=0;i<=6;i++){
    const x=5.1+i*2.967;
    box(steel,x,32,40.18,.12,4,.14);box(steel,x,33.87,42.5,.14,.24,5);
    bar(steel,[x,29.8,44.8],[x,27.8,40.3],.18);bar(yellow,[x,30,44.92],[x,31.1,44.92],.06);
  }
  for(const y of [30.55,31.1])bar(yellow,[5,y,44.92],[23,y,44.92],.055);
  box(yellow,14,30.1,44.94,18,.16,.04);
  for(const x of [5.1,22.9])box(steel,x,32,44.9,.16,4,.16);
  for(const x of [7,11,17,21]){box(dark,x,33.68,42.3,1.5,.13,.3);box(0xffffff,x,33.6,42.3,1.4,.04,.22)}
  // Support the cantilever braces from the main deck, leaving the aisle open.
  function column(x,z){
    box(steel,x,27.9,z,.21,3.8,.21);
    box(dark,x,26.06,z,.42,.12,.42);
    box(steel,x,29.71,z,.42,.18,.38);
  }
  for(let i=0;i<=6;i++)column(5.1+i*2.967,40.3);
  box(dark,14,29.69,40.3,18,.22,.22);

  // The stair runs parallel to the deck edge, toward the crane. Keep a
  // 1.4 m opening between the side rails leading into the pump aisle.
  const landing=24.6,run=.28,rise=.2,steps=20,zStair=42.75;
  const toe=landing+(steps-1)*run;
  box(0x53636a,23.8,29.9,zStair,1.6,.2,1.6);
  column(24.43,42.16);column(24.43,43.34);
  for(const x of [5.1,22.9]){
    const spans=x<10?[[40.2,44.9]]:[[40.2,42.05],[43.45,44.9]];
    for(const [a,b] of spans){
      for(const z of [a,(a+b)/2,b])bar(yellow,[x,30,z],[x,31.1,z],.06);
      for(const h of [.55,1.1])bar(yellow,[x,30+h,a],[x,30+h,b],.055);
      box(yellow,x,30.1,(a+b)/2,.045,.16,b-a);
    }
  }
  for(const s of [-1,1]){
    const z=zStair+s*.7;
    const point=(i,h)=>[landing+i*run,30-i*rise+h,z];
    bar(dark,point(0,-.14),point(steps-1,-.14),.17,true);
    box(steel,toe,26.05,z,.38,.1,.24);
    for(const i of [0,4,8,12,16,19])bar(yellow,point(i,-.1),point(i,1.1),.06);
    for(const h of [.55,1.1]){
      bar(yellow,[22.9,30+h,z],point(0,h),.055);
      bar(yellow,point(0,h),point(steps-1,h),.055);
    }
  }
  for(let i=1;i<steps;i++){
    const x=landing+(i-.5)*run,y=30-i*rise;
    box(steel,x,y-.045,zStair,run,.09,1.4);
    box(yellow,x+run/2-.022,y+.006,zStair,.044,.012,1.39);
  }
  box(yellow,toe+.35,26.009,zStair,.09,.018,1.55);
  lamp(room,9,33.3,43,22,9);lamp(room,19,33.3,43,22,9);
  const redPaint=mat(white,{map:enamel,roughness:.39,metalness:.2,envMap:env,envMapIntensity:.45});
  function pipe(points,r,m=redPaint){
    const p=points.map(a=>V(...a)),path=new T.CurvePath();let from=p[0];
    for(let i=1;i<p.length-1;i++){
      const cut=min(r*2.6,p[i].distanceTo(p[i-1])*.45,p[i].distanceTo(p[i+1])*.45);
      const a=p[i].clone().lerp(p[i-1],cut/p[i].distanceTo(p[i-1])),b=p[i].clone().lerp(p[i+1],cut/p[i].distanceTo(p[i+1]));
      path.add(new T.LineCurve3(from,a));path.add(new T.QuadraticBezierCurve3(a,p[i],b));from=b;
    }
    path.add(new T.LineCurve3(from,p[p.length-1]));const tube=new T.TubeGeometry(path,points.length*22,r,16);
    const uv=tube.attributes.uv,length=path.getLength();
    for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*length/1.8);
    mesh(room,tube,m);
  }
  pipe([[5.1,33.15,40.65],[22.9,33.15,40.65]],.19);pipe([[5.1,30.38,40.5],[22.9,30.38,40.5]],.15);
  pipe([[5.1,32.7,40.4],[22.9,32.7,40.4]],.06,mat(0x2b7e6d));
  const dial=new T.MeshBasicMaterial({map:canvasTexture(384,384,g=>{
    g.fillStyle='#fffdf1';g.fillRect(0,0,384,384);g.translate(192,192);
    g.strokeStyle=g.fillStyle='#102432';g.textAlign='center';g.textBaseline='middle';
    for(let i=0;i<=50;i++){
      const a=(-225+5.4*i)*PI/180,r=i%5?158:143;
      g.lineWidth=i%5?3:6;g.beginPath();g.moveTo(r*cos(a),r*sin(a));g.lineTo(172*cos(a),172*sin(a));g.stroke();
      if(i%5===0){g.font='bold 36px sans-serif';g.fillText(i/5,115*cos(a),115*sin(a))}
    }
    g.font='bold 38px sans-serif';g.fillText('bar',0,97);
  })}),disc=new T.CircleGeometry(.5,48),needleGeo=new T.PlaneGeometry(),needleMat=new T.MeshBasicMaterial({color:red}),needles=[],pumps=[];
  function gauge(x,y,z,d){
    alongZ(silver,x,y,z,d*1.12,.07);alongZ(iron,x,y,z+.035,d*1.045,.01);
    bar(silver,[x,y-d*.5,z],[x,y-d,z],.03);
    mesh(room,disc,dial,x,y,z+.042,false).scale.setScalar(d);
    const n=group(x,y,z+.046,room);
    mesh(n,needleGeo,needleMat,0,d*.18,0,false).scale.set(d*.022,d*.49,1);
    alongZ(iron,x,y,z+.05,d*.1,.006);needles.push(n);
  }
  // The four units share tooling. Only draw the service details in the aisle.
  const casting=pumpCasting(T),cast=0xaabdc2,edge=0x697d88,iron=0x405663,brass=0xbe893e;
  const hex=new T.CylinderGeometry(.5,.5,1,6),cap=new T.CylinderGeometry(.5,.5,1,12);
  const shroud=new T.CylinderGeometry(.5,.5,1,32,1,true,0,Math.PI);
  const guardMat=mat(0xf6b31c,{side:T.DoubleSide,roughness:.52});
  const rib=new T.BoxGeometry();
  const fascia=new T.PlaneGeometry(.33,.142);
  const nameplate=n=>mat(0xffffff,{map:canvasTexture(512,224,g=>{
    g.fillStyle='#192c35';g.fillRect(0,0,512,224);
    g.strokeStyle='#c3d1d1';g.lineWidth=4;g.strokeRect(6,6,500,212);
    g.fillStyle='#ffcd55';g.font='bold 62px monospace';g.fillText('P-20'+(n+1),30,77);
    g.fillStyle='#d3e3e3';g.font='bold 27px monospace';g.fillText('RIG 02',352,66);
    g.fillRect(18,96,476,3);g.fillText('MOTOR  /  3~     60 Hz',28,141);
    g.fillText('1785 rpm    •    IP 56',28,188);
  })});
  // Local metric UVs keep pores and scratches at the same scale on every face.
  function baseBlock(w,h,d,colour,metal){
    const geo=new T.BoxGeometry(w,h,d),{uv,normal,position}=geo.attributes;
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,normal.getX(i)?position.getZ(i):position.getX(i),normal.getY(i)?position.getZ(i):position.getY(i));
    }
    const map=tile(colour,1,1,g=>{
      for(let i=0;i<380;i++){
        const x=512*random(),y=512*random(),r=6+random()*58;
        const shade=g.createRadialGradient(x,y,0,x,y,r);
        shade.addColorStop(0,i%2?'#30231721':'#d2e7f31d');shade.addColorStop(1,'#24232000');
        g.fillStyle=shade;g.fillRect(x-r,y-r,r*2,r*2);
      }
      for(let i=0;i<(metal?690:6200);i++){
        const x=512*random(),y=512*random(),r=1+random()*3;
        g.fillStyle=metal?'#c1d2dc60':'#1e232555';
        g.fillRect(x,y,r,metal?1:r*.65);
        if(metal&&i%5===0){
          g.strokeStyle='#e1f2fa44';g.beginPath();g.moveTo(x,y);
          g.lineTo(x+random()*46,y+random()*8-4);g.stroke();
        }
      }
    });
    return [geo,mat(white,{map,roughness:metal?.58:.95,metalness:metal?.18:0})];
  }
  const plinth=baseBlock(2.67,.28,1.26,'#919da0',false);
  const skid=baseBlock(2.59,.12,1.05,'#445d69',true);
  [7.4,10.7,17.4,20.7].forEach((x,n)=>{
    mesh(room,...plinth,x,30.14,41.45);
    finish(room,false);
    const p=group(x,31,41.5,room),spin=group(-.04,0,0,p),body=n%2?0x185682:0x186659;
    const lod=new T.LOD(),detail=new T.Group();
    lod.addLevel(detail,0);lod.addLevel(new T.Group(),17);detail.visible=false;p.add(lod);
    mesh(p,...skid,0,-.66,0);
    for(const side of [-1,1]){
      box(black,0,-.664,side*.527,2.57,.077,.01);
      for(const a of [-1,-.49]){
        box(body,a,-.46,side*.26,.145,.26,.15);
        box(body,a,-.572,side*.29,.24,.054,.22);
      }
    }
    // Finned motor, end bells, fan cover, junction box and conduit.
    alongX(body,-.757,0,0,.714,.82);
    alongX(body,-1.195,0,0,.77,.18);alongX(iron,-1.299,0,0,.704,.036);
    for(const [a,d,l] of [[-1.1,.81,.043],[-.34,.793,.05],[-.28,.7,.074],[-.224,.466,.06]])alongX(body,a,0,0,d,l);
    for(let i=0;i<32;i++){
      const a=i*PI/16;
      prim(rib,body,-.722,.376*cos(a),.376*sin(a),.73,.073,.023,new T.Quaternion().setFromAxisAngle(V(1,0,0),a));
    }
    box(body,-.74,.437,0,.38,.204,.355);box(iron,-.74,.545,0,.412,.019,.383);
    box(body,-.74,.571,0,.421,.04,.39);
    box(edge,-.74,.027,.414,.36,.168,.025);
    // Coupling inside a slotted guard and stepped bearing cartridge.
    alongX(steel,-.01,0,0,.114,.55);
    for(const [a,d,l,c] of [[.197,.32,.082,iron],[.258,.422,.056,cast],[.393,.366,.24,edge],
      [.53,.438,.06,cast],[.59,.53,.069,iron],[.631,.733,.058,cast]])alongX(c,a,0,0,d,l);
    const guard=mesh(p,shroud,guardMat,-.024,0,0);
    guard.rotation.z=PI/2;guard.scale.set(.426,.364,.426);
    for(const side of [-1,1])box(yellow,-.024,-.118,side*.207,.366,.246,.014);
    prim(casting,cast,.83,0,0,1,1,1);
    alongX(edge,1.103,0,0,.444,.06);alongX(iron,1.14,0,0,.389,.014);alongX(red,1.177,0,0,.444,.058);
    cyl(cast,.83,.446,0,.16,.36);cyl(edge,.83,.636,0,.225,.061);
    cyl(iron,.83,.676,0,.192,.02);cyl(red,.83,.716,0,.225,.061);
    for(const side of [-1,1]){
      box(cast,.804,-.016,side*.44,.29,.102,.252);
      box(iron,.804,-.332,side*.484,.22,.53,.089);
      box(edge,.804,-.565,side*.463,.32,.069,.16);
    }
    finish(p,false);
    // Anchor bolts and flange fasteners. The small heads use six sides.
    for(const side of [-1,1]){
      for(const a of [-1.21,-1,-.49,.67,.94,1.21]){
        const z=side*(a===-1||a===-.49?.327:.464);
        const y=a===-1||a===-.49?-.526:-.58;
        prim(hex,silver,a,y,z,.056,.042,.056);
      }
      for(const a of [.71,.896])prim(hex,iron,a,.05,side*.506,.055,.047,.055);
      for(const dx of [-.16,.16])prim(hex,silver,-.74+dx,.601,side*.156,.032,.024,.032);
      for(const i of [-1,1])prim(cap,silver,-.74+side*.151,.027+.054*i,.43,.009,.014,.009,qz);
    }
    mesh(detail,fascia,nameplate(n),-.74,.027,.429,false);
    for(let j=0;j<12;j++){
      const a=(j+.5)*PI/6,Y=cos(a),Z=sin(a);
      prim(hex,iron,.782,.407*Y,.407*Z,.049,.042,.049,qx);
      prim(hex,silver,.617,.406*Y,.406*Z,.047,.043,.047,qx);
      prim(hex,iron,-.308,.351*Y,.351*Z,.039,.036,.039,qx);
      if(j%2===0)prim(hex,iron,.219,.18*Y,.18*Z,.034,.04,.034,qx);
    }
    for(let j=0;j<8;j++){
      const a=(j+.5)*PI/4,Y=.186*cos(a),Z=.186*sin(a);
      prim(cap,black,1.14,Y,Z,.023,.21,.023,qx);
      prim(cap,black,.83+Y,.676,Z,.023,.211,.023);
      for(const side of [-1,1]){
        prim(hex,silver,1.14+side*.086,Y,Z,.042,.032,.042,qx);
        prim(hex,silver,.83+Y,.676+side*.086,Z,.042,.032,.042);
      }
    }
    // Ribs and breather on top of the oil housing.
    for(let j=0;j<14;j++){
      const a=PI*j/7;
      prim(rib,cast,.387,.192*cos(a),.192*sin(a),.21,.035,.011,new T.Quaternion().setFromAxisAngle(V(1,0,0),a));
    }
    cyl(steel,.334,.216,0,.037,.088);cyl(brass,.334,.265,0,.049,.028);
    alongZ(brass,.38,-.06,.199,.095,.047);alongZ(black,.38,-.06,.224,.07,.012);
    alongZ(0xffca58,.38,-.06,.232,.046,.008);
    for(let i=-4;i<=4;i++)box(iron,-.03+i*.032,-.069,.216,.014,.114,.006);
    for(let i=-7;i<=7;i++)box(edge,-1.32,i*.042,0,.009,.009,2*Math.sqrt(.11-(i*.042)**2));
    // Drain with cap and auxiliary seal tubing.
    cyl(steel,.87,-.442,0,.027,.19);alongX(steel,.954,-.528,0,.054,.194);
    prim(hex,brass,1.03,-.528,0,.085,.048,.085,qx);
    const aux=[[.59,.06,.245],[.59,.32,.245],[.69,.39,.245],[.92,.39,.245],[.98,.423,.176],[.954,.492,.02]];
    for(let j=1;j<aux.length;j++)bar(silver,aux[j-1],aux[j],.022);
    for(const v of [aux[0],aux.at(-1)])prim(hex,brass,...v,.052,.065,.052);
    // Accelerometer and lead on each bearing housing.
    prim(hex,steel,.434,.154,.14,.097,.11,.097,qz);
    alongZ(yellow,.434,.154,.217,.084,.083);alongZ(black,.434,.154,.269,.055,.032);
    const conduit=(points,d,c)=>{
      const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>V(...v))),24,d,7);
      mesh(detail,g,mat(c),0,0,0,false);
    };
    conduit([[.434,.154,.28],[.425,.103,.313],[.284,-.24,.33],[.21,-.545,.22],[.33,-.612,-.28]],.011,black);
    conduit([[-.93,.45,0],[-1.08,.46,0],[-1.17,.42,-.33],[-1.16,-.24,-.412],[-1.14,-.61,-.46]],.031,iron);
    finish(detail,false);
    alongX(silver,0,0,0,.12,.31);alongX(dark,0,0,0,.282,.14);
    for(let i=0;i<6;i++)alongX(steel,0,.107*cos(i*PI/3),.107*sin(i*PI/3),.046,.18);
    finish(spin,false);pumps.push([p,spin]);
    pipe([[x+.83,31.73,41.5],[x+.83,32.6,41.5],[x+.83,33.15,41.1],[x+.83,33.15,40.65]],.12);
    pipe([[x+1.20,31,41.5],[x+1.42,31,41.5],[x+1.42,30.4,41.2],[x+1.42,30.38,40.5]],.12);
    for(const y of [31.82,32.02,32.36])cyl(steel,x+.83,y,41.5,.21,.055);
    cyl(red,x+.83,32.19,41.5,.18,.28);bar(silver,[x+.83,32.19,41.6],[x+.83,32.19,41.97],.05);wheel(yellow,x+.83,32.19,41.95,.42);
    gauge(x-.24,32.18,41.2,.28);gauge(x+.2,32.18,41.2,.28);
    label(room,tr('SUCÇÃO'),x-.24,31.93,41.26,.39,.095,'#0b647d');
    label(room,tr('DESCARGA'),x+.2,31.93,41.26,.4,.095,'#963e1a');
    // Independent sensing lines run behind the support rail.
    for(const points of [
      [[x-.24,31.92,41.2],[x-.24,31.92,41.03],[x-.24,30.54,41.03],[x+1.42,30.54,41.03]],
      [[x+.2,31.92,41.2],[x+.2,31.92,41.03],[x+.61,31.92,41.03],[x+.61,31.92,41.5],[x+.83,31.92,41.5]]
    ])for(let j=1;j<points.length;j++)bar(silver,points[j-1],points[j],.016);
    bar(steel,[x-.45,31.9,41.17],[x+.7,31.9,41.17],.05);bar(steel,[x-.45,31.9,41.17],[x-.45,30.2,41.17],.05);
    label(room,'P-20'+(n+1),x-.3,32.62,40.14,.75,.22,'#12313d');
  });

  // ---- Sampling cabinet, needle valve and beaker, at x=14, z=42.
  box(silver,14,31.1,41.9,1.3,.06,.75);box(0x687980,14,30.54,41.85,1.15,1.05,.6);box(dark,14,31.14,41.98,.5,.025,.42);
  for(let i=-7;i<=7;i++)box(steel,14+i*.031,31.165,41.98,.012,.025,.4);
  box(0xcbd2d0,14,31.65,41.56,1.3,1.05,.05);
  label(room,tr('AMOSTRA · PETRÓLEO'),14,31.98,41.595,.75,.13,'#b9281b');
  const chrome=mat(0xcbd2d4,{metalness:.8,roughness:.2,envMap:env});
  pipe([[14,33.15,40.65],[14,32.35,40.8],[14,32.35,41.7],[14,31.86,41.7],[14,31.86,42],[14,31.66,42]],.026,chrome);
  cyl(steel,14,31.76,42,.044,.075);cyl(silver,14,31.665,42,.034,.04);
  bar(silver,[14.03,31.76,42],[14.13,31.76,42],.022);box(red,14.15,31.76,42,.025,.15,.03);
  gauge(14.32,31.7,41.62,.15);finish(room,false);
  lamp(room,14.4,31.95,42.5,1.6,2.5);
  const base=31.18,R=.105,H=.29,floor=base+.012,exit=31.645;
  const profile=[[0,0],[R-.008,0],[R,.01],[R,H-.008],[R+.008,H],[R-.004,H],[R-.004,.012],[0,.012]].map(a=>new T.Vector2(...a));
  mesh(room,new T.LatheGeometry(profile,64),clear(.23,0xdff3f5),14,base,42,false).renderOrder=3;
  const marks=canvasTexture(256,512,g=>{
    g.fillStyle=g.strokeStyle='#f4fbfa';g.lineWidth=4;g.font='bold 30px sans-serif';
    for(let i=1;i<=10;i++){const y=500-i*44;g.beginPath();g.moveTo(40,y);g.lineTo(i%2?85:120,y);g.stroke();if(i%2===0)g.fillText(i*50+(i===10?' mL':''),132,y+10)}
  });
  mesh(room,new T.CylinderGeometry(R+.001,R+.001,H-.02,24,1,true,-.65,1.3),
    new T.MeshBasicMaterial({map:marks,transparent:true,depthWrite:false}),14,base+H/2,42,false).renderOrder=4;
  const crude=new T.MeshPhysicalMaterial({color:0x170b04,roughness:.13,clearcoat:1,clearcoatRoughness:.05,envMap:env,envMapIntensity:.8,side:T.DoubleSide});
  const oil=mesh(room,new T.CylinderGeometry(R-.006,R-.006,1,48),crude,14,floor,42,false);
  const mound=mesh(room,ball,crude,14,floor,42,false);
  const rows=40,cols=12,stream=mesh(room,new T.CylinderGeometry(1,1,1,cols,rows,true),crude,14,0,42,false);
  stream.frustumCulled=false;
  const drip=mesh(room,ball,crude,14,exit,42,false),pos=stream.geometry.attributes.position;

  return (t,vibration=1,sample=t)=>{
    pumps.forEach(([p,spin],i)=>{
      const scale=i===1?vibration:1;
      p.position.y=31+.0025*scale*sin(t*91+i);p.position.z=41.5+.002*scale*sin(t*113+i*2);
      if(scale)spin.rotation.x=t*(19+i);
    });
    needles.forEach((n,i)=>{
      const pressure=i<8?pumpPressure(Math.floor(i/2),i%2,sample):3.2+.08*sin(sample*.65+5);
      n.rotation.z=(135-27*pressure)*PI/180;
    });
    const fill=T.MathUtils.clamp((t-65.4)/5.6,0,1),level=.003+.215*fill,top=floor+level;
    oil.visible=fill>0;oil.scale.y=level;oil.position.y=floor+level/2;
    // The thread falls from the nozzle, thins and coils where it meets the surface.
    const head=T.MathUtils.clamp((t-65)/.4,0,1),tail=T.MathUtils.clamp((t-71)/.45,0,1);
    const a=exit-(exit-top)*tail*tail,b=exit-(exit-top)*head*head;
    stream.visible=head>0&&tail<1;
    if(stream.visible){
      for(let i=0;i<=rows;i++){
        const k=i/rows,y=a+(b-a)*k,q=(exit-y)/(exit-top),coil=.009*pow(q,7)*head;
        const r=(.0135-.0075*pow(q,.55))*(1+.07*sin(q*24-t*17))*(1-.45*tail);
        const cx=coil*cos(t*13+q*9),cz=coil*sin(t*13+q*9);
        for(let j=0;j<=cols;j++){const u=j/cols*2*PI;pos.setXYZ(i*(cols+1)+j,cx+r*sin(u),y,cz+r*cos(u))}
      }
      pos.needsUpdate=true;stream.geometry.computeVertexNormals();
    }
    const flow=fill>0?1-T.MathUtils.clamp((t-71.3)/1.2,0,1):0;
    mound.visible=flow>0;mound.position.y=top;mound.scale.set(.065+.006*sin(t*13),.018*flow+.001,.065+.006*cos(t*13));
    const swell=t>71.4?min(1,(t-71.4)/3):0;
    drip.visible=swell>0;drip.position.y=exit-.006*swell;drip.scale.set(.02,.012+.018*swell,.02);
  };
}
