// Original low-poly offshore transport, dimensions in metres, nose along -Z.
function offshoreHeli({T,heli,prim,box,bar,cyl,ball,finish,label,rotor}){
  const blue=0x174660,trim=0xc6c88b,white=0xe4e8e6,ink=0x132330,glass=0x0b202e;
  const roll=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/2);
  // Longitudinal stations. A continuous shell keeps the paint aligned on the taper.
  const stations=[[-4.63,.09,-.73,-.55],[-4.28,.77,-1.13,-.11],[-3.8,1.06,-1.32,.19],
    [-2.88,1.15,-1.39,1],[-2,1.17,-1.41,1.21],[1.4,1.17,-1.41,1.24],[2.22,1.03,-1.18,1.18],
    [3.32,.67,-.31,1.07],[6.93,.29,.49,1.12],[8.55,.17,.81,1.22]];
  const points=[],colors=[];
  function section([z,w,b,t],side){
    return [[0,b],[.7*w,b],[w,b+.16*(t-b)],[w,b+.22*(t-b)],[w,b+.26*(t-b)],
      [w,b+.48*(t-b)],[w,b+.52*(t-b)],[.98*w,b+.83*(t-b)],[.78*w,t],[0,t]]
      .map(([x,y])=>[side*x,y,z]);
  }
  for(const s of [-1,1]){
    for(let j=1;j<stations.length;j++){
      const a=section(stations[j-1],s),b=section(stations[j],s);
      for(let i=0;i<a.length-1;i++){
        const color=new T.Color(i<2&&j<7?white:i===3||i===5?trim:j===3&&i>=5?glass:blue);
        for(const p of [a[i],a[i+1],b[i],b[i],a[i+1],b[i+1]]){
          points.push(...p);colors.push(color.r,color.g,color.b);
        }
      }
    }
    for(const [z,w] of [[-2.45,.87],[-1.39,.78],[-.39,.82],[.62,.82],[1.55,.68]]){
      box(white,1.176*s,.19,z,.05,1.06,w+.07);
      box(glass,1.2*s,.19,z,.05,.99,w);
      box(0x355568,1.23*s,.59,z,.01,.095,w*.95);
    }
    bar(blue,[s*.07,.18,-3.84],[s*.07,1.04,-2.88],.062);
    prim(ball,blue,s*.57,1.23,.21,1.11,1.04,3.88);
    prim(ball,ink,s*.57,1.34,-1.47,.67,.53,.4);
    bar(ink,[s*.52,1.44,1.55],[s*.52,1.49,2.32],.46);
    prim(ball,white,s*1.17,-1.07,.54,.68,.5,2.63);
    for(const [x,z,y] of [[s*1.26,1,-1],[s*.16,-3.34,-1.22]]){
      bar(white,[x,y,z],[x,-1.77,z],.096);
      prim(ball,ink,x,-1.78,z,.52,.21,.52,roll);
      bar(white,[x-.12,-1.78,z],[x+.12,-1.78,z],.21);
    }
    bar(blue,[0,1,7.4],[s*1.89,.99,7.58],.22,true);
  }
  bar(blue,[0,.98,7.88],[0,2.67,8.52],.62,true);
  bar(trim,[0,2.18,8.34],[0,2.31,8.39],.65,true);
  cyl(ink,0,2,0,.114,.84);cyl(blue,0,2.32,0,.41,.18);
  const shell=new T.BufferGeometry();
  shell.setAttribute("position",new T.Float32BufferAttribute(points,3));
  shell.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  shell.computeVertexNormals();
  heli.add(new T.Mesh(shell,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})));
  finish(heli);
  const main=new T.Group();heli.add(main);main.position.y=2.32;
  for(let i=0;i<5;i++){
    const blade=new T.Group();main.add(blade);blade.rotation.y=i*Math.PI*2/5;
    box(ink,3.52,0,0,6.76,.054,.32);box(trim,6.68,0,0,.44,.062,.33);
    finish(blade);
  }
  const tail=rotor(heli,.4,1.82,8.3,1.35);
  tail.rotation.z=Math.PI/2;tail.rotation.order='ZYX';
  return {main,tail};
}

// Crew member beside the entrance, facing the approaching camera.
function crew({T,prim,ball,box,bar,cyl,label,finish,rig}){
  const person=new T.Group();rig.add(person);person.position.set(-31.64,42,25.61);
  person.rotation.y=-.39;
  const suit=0xf4550a,boot=0x17202a,white=0xfffbee,skin=0xa06645;
  for(const s of [-1,1]){
    const x=s*.118;
    bar(suit,[x,.88,0],[x*1.32,.12,0],.2);
    bar(white,[x*1.25,.3,0],[x*1.22,.36,0],.205);
    prim(ball,boot,x*1.32,.077,.051,.203,.16,.34);
    bar(suit,[x*1.8,1.39,0],[x*2.42,1.11,.01],.15);
    prim(ball,suit,x*1.8,1.39,0,.156,.156,.156);
    bar(white,[x*2.34,1.15,.01],[x*2.23,1.20,.01],.159);
    bar(suit,[x*2.42,1.12,.01],[x*2.27,.91,.14],.134);
    prim(ball,boot,x*2.27,.869,.15,.105,.169,.115);
    box(0xce4109,x,1.242,.146,.164,.14,.028);
    box(white,x,1.193,.164,.164,.044,.009);
  }
  prim(ball,suit,0,1.136,0,.538,.849,.349);
  prim(ball,white,0,1.088,0,.54,.098,.35);
  cyl(boot,0,1.009,0,.202,.054);
  box(suit,0,1.288,0,.425,.286,.288);
  label(person,'FR',-.118,1.193,.17,.09,.036,'white','#aa230d');
  box(0x177446,.116,1.38,.15,.126,.078,.008);
  box(0xffde3f,.116,1.38,.156,.047,.047,.005,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),.785));
  prim(ball,0x1a4683,.116,1.38,.16,.033,.033,.006);
  cyl(skin,0,1.503,0,.083,.134);
  prim(ball,skin,0,1.65,0,.267,.335,.281);
  prim(ball,boot,0,1.672,.082,.276,.093,.149);
  prim(ball,skin,0,1.617,.137,.043,.047,.041);
  prim(ball,white,0,1.747,0,.327,.242,.346);
  prim(ball,white,0,1.729,.032,.373,.034,.418);
  finish(person);return person;
}
