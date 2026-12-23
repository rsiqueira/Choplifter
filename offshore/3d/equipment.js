'use strict';
function tourEquipment({T,rig,scene,box,bar,cyl,prim,ball,label,finish}){
  const {sin,cos,PI}=Math,steel=0x899ba2,red=0xb42b1c,gold=0xffaf16,dark=0x1a2a34,white=0xf2efe1;
  const signs=[-1,1],smooth=T.MathUtils.smoothstep;
  function group(parent,x,y,z){
    const obj=new T.Group();parent.add(obj);obj.position.set(x,y,z);return obj;
  }
  function crate(x,y,z,c){
    box(c,x,y,z,2.38,2.52,5.85);
    for(const s of signs){
      for(let j=0;j<22;j++)box(c,x+s*1.21,y,z-2.8+j*.265,.076,2.42,.103);
      for(const v of signs){
        box(steel,x+1.21*s,y,z+v*2.95,.11,2.62,.11);
        box(steel,x,y+1.26*s,z+v*2.95,2.5,.105,.11);
        box(steel,x+1.21*s,y+1.26*v,z,.09,.09,6);
        box(c,x+.59*s,y,z+v*2.95,1.15,2.39,.07);
        for(let i=0;i<2;i++)bar(steel,[x+s*(.26+i*.65),y-1.16,z+v*3.01],[x+s*(.26+i*.65),y+1.16,z+v*3.01],.049);
      }
    }
    box(white,x+.59,y+.47,z+3.02,.54,.35,.016);
  }
  // Raised cargo landing clear of the riser handrails.
  for(const x of [-14.9,-3.1]){
    for(const z of [39,41,43,44.83])cyl(gold,x,30.59,z,.036,1.18);
    for(const y of [30.6,31.18])bar(gold,[x,y,39],[x,y,44.83],.066);
  }
  for(let x=-14.9;x<=-3;x+=1.96)cyl(gold,x,30.59,44.84,.036,1.18);
  for(const y of [30.6,31.18])bar(gold,[-14.9,y,44.84],[-3.1,y,44.84],.066);
  box(steel,-9,29.84,41.9,12,.32,5.9);
  for(const x of [-14,-10,-6,-3.3])for(const z of [40,43.4])box(steel,x,28,z,.21,4,.21);
  for(const x of [-13,-10]){
    crate(x,31.31,41.8,x===-13?0x196997:0xb34b36);
    label(rig,'RIG 02',x,31,44.85,1.07,.29,'#18374a');
  }
  const rolledRim=new T.TorusGeometry(.387,.018,6,32);
  const horizontal=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),PI/2);
  for(let i=0;i<6;i++){
    const x=-7.7+i%3*.83,z=42.6+Math.floor(i/3)*.86;
    // The shell ends inside both end caps, leaving a single exposed lid.
    cyl(i%2?0x2066a4:red,x,30.58,z,.39,1.12);
    cyl(steel,x,30.02,z,.405,.04);
    for(const y of [30.4,30.77])cyl(steel,x,y,z,.405,.04);
    cyl(steel,x,31.14,z,.397,.04);
    prim(rolledRim,0xb9c4cb,x,31.17,z,1,1,1,horizontal);
    for(const [dx,r] of [[.22,.064],[-.24,.033]]){
      cyl(0x47535a,x+dx,31.168,z,r+.018,.022);
      cyl(dark,x+dx,31.187,z,r,.032);
      box(steel,x+dx,31.205,z,r*1.32,.008,.012);
    }
  }
  for(let i=0;i<5;i++){
    const x=-8+i*.51;
    cyl(0x007262,x,30.87,41,.223,1.67);prim(ball,0x007262,x,31.7,41,.44,.36,.44);
    cyl(gold,x,31.93,41,.063,.17);
  }
  for(const y of [30.55,31.36])box(steel,-7,y,41.27,2.7,.1,.1);
  box(0xb37a42,-4.5,30.83,42,1.94,1.66,3);
  for(const s of signs){
    box(dark,-4.5+s*.6,30.84,42,.095,1.71,3.05);
    bar(gold,[-4.5+s*1.42,30,43.84],[-4.5,31.74,43.52],.049);
  }
  // Antenna platform, rotating marine radar and obstruction lamps.
  box(steel,-26,63.7,5,6,.24,5);
  // Access from the roof. The caged ladder clears the tapering truss.
  for(let i=0;i<=72;i++)bar(steel,[-26.36,42.24+i*.298,7.84],[-25.64,42.24+i*.298,7.84],.043);
  for(let i=0;i<=16;i++){
    const y=44.5+i*1.25;
    for(let k=0;k<10;k++){
      const hoop=n=>[-26+.46*cos(n*PI/10),y,7.84+.78*sin(n*PI/10)];
      bar(gold,hoop(k),hoop(k+1),.045);
    }
    if(i%2===0)for(const s of signs){
      const w=2-.058*(y-42);
      bar(steel,[-26+s*w,y,5+w],[-26+s*.36,y,7.84],.092);
    }
  }
  for(const x of [-.32,0,.32])cyl(gold,-26+x,54.5,7.84+.78*Math.sqrt(1-(x/.46)**2),.018,20);
  box(steel,-26,63.7,7.64,.9,.23,.31);
  for(const s of signs){
    const x=-26+s*2.94;
    cyl(gold,-26+s*.36,53.45,7.84,.042,22.9);
    for(const y of [64.35,64.93]){
      bar(red,[x,y,7.4],[x,y,2.6],.076);
      bar(red,[x,y,2.6],[-26,y,2.6],.076);
      bar(red,[x,y,7.4],[-26+s*.46,y,7.4],.076);
      bar(gold,[-26+s*.46,y,7.4],[-26+s*.36,y,7.84],.068);
    }
    for(const z of [2.6,7.4]){
      for(let j=0;j<3;j++)cyl(red,x-s*j*1.24,64.36,z,.041,1.16);
      bar(steel,[-26+s*1.13,57,5+Math.sign(z-5)*1.13],[x,63.62,z],.17);
    }
    cyl(red,x,64.36,5,.041,1.16);
    box(red,x,63.9,5,.07,.18,4.94);
    box(red,-26+s*1.73,63.9,7.4,2.49,.18,.07);
    bar(white,[-26+s*.55,67,5-.55],[-26,69.05,5],.125);
    bar(white,[-26+s*.55,67,5+.55],[-26,69.05,5],.125);
    bar(steel,[-26+s*4,56.5,5],[-26+s*4,59,5],.34);
    cyl(white,-26+s*4,61,5,.139,9);cyl(red,-26+s*4,66,5,.074,4);
    cyl(white,-26+s*4,69,5,.052,3);bar(steel,[-26,59,5],[-26+s*4,59,5],.27);
    prim(ball,white,-26+s*3.65,56.6,5,2.64,2.84,2.64);
    bar(steel,[-26,55,5],[-26+s*3.65,55,5],.35);
  }
  box(red,-26,67,5,1.54,.26,1.54);
  cyl(white,-26,68.94,5,.27,3.82);
  for(const y of [67.2,69.03,70.68]){
    cyl(steel,-26,y,5,.415,.114);
    for(let j=0;j<8;j++)cyl(dark,-26+.35*sin(j*PI/4),y,5+.35*cos(j*PI/4),.035,.167);
  }
  cyl(steel,-26,71,5,.55,.6);
  cyl(dark,-26,71.32,5,.47,.09);
  finish(rig);
  const radar=group(rig,-26,71.55,5);
  box(white,0,0,0,7,.42,.38);box(dark,0,0,.201,6.73,.19,.03);cyl(white,0,-.14,0,.49,.48);
  finish(radar);
  const beacon=new T.MeshBasicMaterial({color:0xff3521});
  for(const s of signs){
    const lamp=new T.Mesh(ball,beacon);lamp.scale.set(.3,.5,.3);lamp.position.set(-26+s*4,70.6,5);rig.add(lamp);
  }
  const fire=new T.PointLight(0xff822e,200,39,1.62);fire.position.set(84,94,-53);rig.add(fire);
  const load=group(rig,63,7.32,44);
  crate(0,0,0,0x1b7593);label(load,'SUPRIMENTOS',0,.05,3.035,1.95,.32,'#134964');
  label(load,'RIG 02',1.26,.12,0,2.25,.55,'#134964','#fff',PI/2);
  for(const s of signs)for(const v of signs)bar(dark,[s*1.19,1.34,v*2.94],[0,5,0],.052);
  box(gold,0,5.55,0,1,1.23,.61);
  for(const s of signs)bar(dark,[0,5.68,s*.31],[0,5.68,s*.36],.6);
  finish(load);
  const wires=signs.map(()=>{
    const wire=new T.Mesh(new T.CylinderGeometry(.041,.041,1,8),new T.MeshStandardMaterial({color:dark}));
    rig.add(wire);return wire;
  });
  const up=new T.Vector3(0,1,0),tip=new T.Vector3(),hook=new T.Vector3();
  // Inspection vehicle faces the near row of risers at Z=14.
  const rov=group(scene,8,-15,17.9);
  box(gold,0,.56,0,2,.44,2.32);box(dark,0,0,.06,1.48,.63,1.72);
  label(rov,'ROV  02',1.008,.57,0,1,.25,'#d78800','#11182b',PI/2);
  const lights=[],arms=[];
  for(const s of signs){
    for(const k of signs){
      bar(steel,[s*.95,-.7,k*1.1],[s*.95,.49,k*1.1],.112,true);
      bar(steel,[s*.95,k*.59,-1.17],[s*.95,k*.59,1.17],.103,true);
      cyl(dark,s*.76,.81,k*.64,.3,.088);
      for(let i=-2;i<=2;i++)box(steel,s*.76+i*.098,.86,k*.64,.024,.017,.39);
    }
    bar(dark,[s*.97,0,.28],[s*1.12,0,.28],.59);
    bar(steel,[s*1.12,0,.28],[s*1.15,0,.28],.51);
    bar(dark,[s*1.15,0,.28],[s*1.18,0,.28],.44);
    for(let j=0;j<6;j++){
      const a=j*PI/3;
      bar(steel,[s*1.18,0,.28],[s*1.18,.21*cos(a),.28+.21*sin(a)],.039);
    }
    for(let j=0;j<7;j++)box(steel,s*.75,0,-.64+j*.18,.055,.57,.044);
    bar(gold,[s*.91,.38,-1.02],[s*.91,-.52,1.02],.08);
    bar(dark,[s*.67,.25,-.88],[s*.67,.25,-1.28],.37);
    const eye=new T.Mesh(ball,new T.MeshBasicMaterial({color:0xe5ffff}));
    eye.position.set(s*.67,.25,-1.29);eye.scale.set(.3,.3,.12);rov.add(eye);
    const light=new T.SpotLight(0xa8edff,0,7,.39,.57,1.45);
    light.position.copy(eye.position);light.target.position.set(s*.77,-.26,-4.2);
    rov.add(light,light.target);lights.push(light);
    const beam=new T.Mesh(new T.CylinderGeometry(1.12,.09,3.15,24,1,true),new T.MeshBasicMaterial({color:0xabefff,transparent:true,opacity:.065,depthWrite:false,blending:T.AdditiveBlending}));
    beam.rotation.x=-1.42;beam.position.set(s*.67,.025,-2.88);rov.add(beam);
    bar(gold,[s*.55,-.2,-.7],[s*.89,-.78,-1.87],.162);
    bar(steel,[s*.6,-.1,-.75],[s*.8,-.52,-1.64],.076);
    prim(ball,dark,s*.89,-.78,-1.87,.29,.29,.29);
  }
  const tether=new T.CatmullRomCurve3([[0,.6,0],[0,2,1],[-1,6,2],[-3,18,4],[-4,34,6]].map(a=>new T.Vector3(...a)));
  rov.add(new T.Mesh(new T.TubeGeometry(tether,42,.033,6,false),new T.MeshStandardMaterial({color:gold})));
  finish(rov);
  for(const s of signs){
    const arm=group(rov,s*.89,-.78,-1.87);
    bar(gold,[0,0,0],[-s*.23,.44,-1.12],.13);
    bar(steel,[0,.08,0],[-s*.23,.52,-1.12],.058);
    prim(ball,dark,-s*.23,.44,-1.12,.244,.226,.23);
    for(const k of signs){
      bar(steel,[-s*.23,.44,-1.12],[-s*.23,.44+k*.16,-1.33],.065,true);
      bar(steel,[-s*.23,.44+k*.16,-1.33],[-s*.23,.44+k*.085,-1.55],.052,true);
    }
    finish(arm);arms.push(arm);
  }
  for(const obj of [load,radar,rov])obj.traverse(m=>{m.castShadow=false});
  return (t,onTour,hoistAge=0)=>{
    beacon.color.set(sin(t*4)>.58?0xffefad:0xdd160a);
    radar.rotation.y=t*1.42;
    fire.intensity=onTour?(170+50*sin(t*13))*smooth(t,175,197):0;
    const age=onTour?Math.max(0,t-129):hoistAge;
    const lift=smooth(age,0,13);
    // Clear the neighbouring containers before the first broad pendulum swing.
    // Integrate an increasing swing rate as the hoist shortens, then damp it.
    const swing=smooth(age,.65,4.2)*Math.exp(-.095*Math.max(0,age-4));
    const phase=.42*age+.005*Math.min(age,13)**2+.13*Math.max(0,age-13);
    const dx=1.19*swing*sin(phase),dz=.68*swing*sin(phase+.98);
    const y=7.34+26*lift+.27*sin(t*.73+2)*(1-smooth(age,0,1.8));
    const rope=65-y;
    load.position.set(63+dx,y+(dx*dx+dz*dz)/(2*rope),44+dz);
    load.rotation.set(-dz/rope,.108*swing*sin(.82*age),dx/rope);
    wires.forEach((wire,i)=>{
      const offset=i?.24:-.24;
      hook.set(offset,6,0).applyQuaternion(load.quaternion).add(load.position);
      tip.set(63+offset,65,44);
      wire.position.lerpVectors(hook,tip,.5);
      tip.sub(hook);wire.scale.y=tip.length();wire.quaternion.setFromUnitVectors(up,tip.normalize());
    });
    // Keep spotlight count stable between the cover and the tour.
    // The water occludes the ROV, and its spotlights stay dark until the dive.
    rov.visible=true;
    lights.forEach(light=>light.intensity=onTour&&t>98&&t<124?44:0);
    rov.position.y=-15+.095*sin(t*1.7);
    arms.forEach((arm,i)=>{arm.rotation.x=.21*sin(t*2+i*2);arm.rotation.y=.17*cos(t+i)});
  };
}
