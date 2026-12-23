// Teaching model. Distances along the shaft interpolate from assembled to exploded.
function pumpModel(T){
  const scene=new T.Scene(),root=new T.Group(),parts=[];
  scene.background=new T.Color(0x0a2231);scene.add(root);
  scene.add(new T.HemisphereLight(0xe8f7ff,0x7791ac,1.35));
  for(const [x,y,z] of [[4,6,4],[-4,2,-5],[1,-3,2]]){
    const light=new T.DirectionalLight(0xf5fbff,1.2);
    light.position.set(x,y,z);scene.add(light);
  }
  const blue=0x17628b,red=0xc54225,brass=0xe7a245,steel=0xa6bac9,black=0x263949;
  let group;
  function part(name,text,x,end){
    group=new T.Group();group.userData={name,text,x,end};root.add(group);parts.push(group);
  }
  function mesh(geo,color,x=0,y=0,z=0){
    const o=new T.Mesh(geo,new T.MeshPhongMaterial({color,shininess:32,specular:0x626b7a}));
    o.position.set(x,y,z);group.add(o);return o;
  }
  function box(c,x,y,z,w,h,d){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z)}
  function cylinder(c,r,len,x=0,y=0,z=0,n=48){
    const o=mesh(new T.CylinderGeometry(r,r,len,n),c,x,y,z);o.rotation.z=Math.PI/2;return o;
  }
  function ring(c,outer,inner,len,x=0){
    const profile=[[inner,-1],[inner,1],[outer,1],[outer,-1],[inner,-1]];
    const o=mesh(new T.LatheGeometry(profile.map(([r,s])=>new T.Vector2(r,s*len/2)),64),c,x);
    o.rotation.z=-Math.PI/2;return o;
  }
  function around(n,r,fn){
    for(let i=0;i<n;i++){
      const a=2*Math.PI*i/n;fn(r*Math.cos(a),r*Math.sin(a),a);
    }
  }
  part('Motor','Converte energia elétrica em rotação. As aletas ajudam a dissipar o calor.',-1.32,-3.65);
  cylinder(blue,.61,1.62);cylinder(black,.68,.22,-.85);
  for(const x of [-.74,.76])cylinder(steel,.65,.08,x);
  around(32,.65,(y,z,a)=>box(blue,0,y,z,1.4,.1,.045).rotation.x=a);
  box(blue,0,.72,0,.63,.29,.54);box(steel,0,.884,0,.68,.04,.58);
  for(const x of [-.55,.55])box(blue,x,-.669,0,.26,.18,1.18);
  cylinder(steel,.112,.34,.94);
  part('Acoplamento','Transmite o torque do motor ao eixo da bomba.',-.18,-2.14);
  cylinder(black,.29,.29);
  for(const x of [-.14,.14])cylinder(brass,.335,.12,x);
  around(8,.245,(y,z)=>cylinder(steel,.039,.45,0,y,z,6));
  part('Eixo','Leva o movimento do acoplamento até o rotor.',.8,-.93);
  cylinder(steel,.105,1.62);cylinder(black,.125,.11,.15);
  box(brass,.58,.106,0,.28,.032,.04);
  part('Rolamento','Sustenta o eixo e reduz o atrito. É a peça investigada no treinamento da P-202.',.32,.37);
  ring(steel,.421,.326,.21);ring(steel,.194,.11,.21);ring(brass,.31,.205,.045);
  around(12,.26,(y,z)=>mesh(new T.SphereGeometry(.065,16,10),steel,0,y,z));
  part('Selo mecânico','Limita a fuga de fluido na passagem do eixo pela carcaça.',.72,1.3);
  for(let i=-3;i<=3;i++)ring(i%2?black:steel,.25,.11,.044,i*.047);
  ring(brass,.32,.11,.06,.19);
  part('Rotor','As pás transferem energia ao líquido, que se desloca do centro para a periferia.',1.26,2.52);
  ring(brass,.68,.11,.07,-.13);ring(brass,.19,.11,.28);
  for(let i=0;i<7;i++){
    const shape=new T.Shape();
    shape.moveTo(.16,0);shape.quadraticCurveTo(.47,.06,.51,.43);
    shape.lineTo(.47,.46);shape.quadraticCurveTo(.4,.1,.16,.06);shape.closePath();
    const blade=mesh(new T.ExtrudeGeometry(shape,{depth:.23,bevelEnabled:false}),brass,-.1);
    blade.rotation.set(2*Math.PI*i/7,Math.PI/2,0);
  }
  part('Carcaça','Coleta o líquido que sai do rotor e o conduz ao bocal de descarga.',1.26,4.05);
  ring(red,.85,.71,.63);ring(red,.93,.71,.083,-.31);
  ring(red,.84,.28,.1,.32);ring(red,.33,.28,.38,.51);ring(steel,.46,.28,.09,.73);
  around(10,.79,(y,z)=>cylinder(steel,.045,.072,.39,y,z,6));
  around(8,.38,(y,z)=>cylinder(black,.027,.1,.73,y,z));
  for(const [r,h,y] of [[.2,.55,.94],[.31,.09,1.21]]){
    const outlet=ring(red,r,.156,h);outlet.rotation.z=0;outlet.position.set(0,y,.32);
  }
  box(red,0,-.825,0,.56,.14,1.06);
  function select(index){
    parts.forEach((part,i)=>part.children.forEach(o=>o.material.emissive.setHex(i===index?0x573409:0)));
  }
  function pose(amount,yaw,pitch){
    parts.forEach(o=>o.position.x=T.MathUtils.lerp(o.userData.x,o.userData.end,amount));
    root.rotation.set(.24+pitch,-.49+yaw,0);
  }
  return {scene,parts,select,pose};
}
