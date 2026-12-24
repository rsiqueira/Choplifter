// Cargo wash compartment. Coordinates follow the world axes at zero roll,
// with the origin under the centre of the access hatch.
function cargoTank(T,ship){
  const room=new T.Group();
  room.position.set(11.5,0,0);room.rotation.y=-Math.PI/2;ship.add(room);
  const steel=new T.MeshStandardMaterial({color:0x887d71,metalness:.47,roughness:.35}),
    dark=new T.MeshStandardMaterial({color:0x393537}),
    safety=new T.MeshStandardMaterial({color:0xff9b12}),
    lamp=new T.MeshBasicMaterial({color:0xffe5a8});
  function mesh(parent,geo,mat,x,y,z){
    const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
  }
  const cube=new T.BoxGeometry();
  function box(mat,x,y,z,w,h,d){
    const m=mesh(room,cube,mat,x,y,z);m.scale.set(w,h,d);return m;
  }
  // Keep the deck closed whenever the detailed interior is culled.
  const cover=mesh(ship,cube,dark,11.5,13,0);cover.scale.set(4.51,.05,5.89);
  const half=235/80;
  for(const s of [-1,1]){
    box(safety,s*half,13.24,0,.16,.56,4.65);
    box(safety,0,13.24,s*2.25,half*2,.56,.16);
    box(dark,s*(8+half)/2,12.88,0,8-half,.2,4.5);
    box(dark,0,12.88,s<0?-4.125:6.125,16,.2,s<0?3.75:7.75);
  }
  box(steel,0,13.19,-4.27,5.85,.25,3.94);
  for(let i=-2;i<=2;i++)box(dark,i,13.35,-4.27,.1,.1,3.86);
  const seconds={value:0};
  // Streaked plating and a rippled oil surface reflecting the inspection lamps.
  const wet=new T.ShaderMaterial({
    uniforms:{seconds},side:T.DoubleSide,
    vertexShader:`varying vec3 p,n,eye;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        eye=cameraPosition-p;n=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec3 p,n,eye; uniform float seconds;
      float hash(vec2 a){return fract(sin(dot(a,vec2(41.7,289.1)))*43758.54);}
      float noise(vec2 a){
        vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        bool pool=abs(n.y)>.9;
        vec3 N=normalize(n),v=normalize(eye);
        vec2 uv=pool?p.xz:vec2(p.x+p.z,p.y);
        float t=seconds;
        float streak=noise(uv*vec2(9.,.29)+vec2(0,t*.35));
        float grain=noise(uv*vec2(64.,3.)+vec2(0,t*2.));
        float wave=noise(uv*vec2(3.,12.)+vec2(t,t*2.))+noise(uv*28.-t)*.36;
        if(pool)N=normalize(N+vec3(.16*(wave-.65),0.,.21*(noise(uv*6.+t)-.5)));
        else N=normalize(N+vec3(.055*(grain-.5),.02*(streak-.5),.055*(grain-.5)));
        float tar=pool?1.:1.-smoothstep(4.,8.,p.y-3.*streak-grain);
        vec3 base=mix(vec3(.24,.19,.15)*(.65+.55*grain),vec3(.017,.009,.005),tar);
        vec3 col=base*.14;
        for(int i=0;i<4;i++){
          vec3 l=vec3(i<2?250.:263.,10.9,mod(float(i),2.)<.5?-12.:-3.)-p;
          float shine=pow(max(0.,dot(N,normalize(normalize(l)+v))),pool?85.:34.);
          col+=(base*max(0.,dot(N,normalize(l)))+shine*1.15)*vec3(1.,.61,.28)*32./(4.+dot(l,l));
        }
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  function plate(x,y,z,w,h,angle){
    mesh(room,new T.PlaneGeometry(w,h),wet,x,y,z).rotation.y=angle;
  }
  for(const s of [-1,1]){
    plate(s*8,7.5,2,16,11,-s*Math.PI/2);
    plate(0,7.5,2+s*8,16,11,s>0?Math.PI:0);
    for(let i=-1;i<=1;i++){
      box(steel,s*7.87,7.5,2+i*4,.26,11,.16);
      box(steel,i*4,7.5,2+s*7.88,.16,11,.24);
      box(dark,i*4,12.58,6,.2,.45,7.5);
    }
    for(const z of [0,9]){
      box(dark,s*6.5,11,z,1.75,.48,.53);
      box(lamp,s*6.5,10.91,z,1.5,.15,.57);
    }
    for(const y of [3,6,9,12])box(dark,0,y,9.95,16,.065,.1);
    box(safety,2.62,8,.57*s,.085,11,.085);
  }
  for(let i=0;i<28;i++)box(steel,2.62,2.65+i*.39,0,.08,.065,1.16);
  mesh(room,new T.PlaneGeometry(16,16),wet,0,2,2).rotation.x=-Math.PI/2;
  const light=new T.PointLight(0xffcc88,95,16);
  light.position.set(-3,10,1);room.add(light);
  const head=new T.Group();head.position.set(0,7.7,5.7);room.add(head);
  function cylinder(parent,mat,y,r,h){
    return mesh(parent,new T.CylinderGeometry(r,r,h,32),mat,0,y,0);
  }
  cylinder(room,steel,10.5,.24,5.1).position.z=5.7;
  for(const y of [8.25,10.6,12.6]){
    for(const dy of [-.08,.08])cylinder(room,steel,y+dy,.41,.115).position.z=5.7;
    for(let i=0;i<10;i++)mesh(room,cube,dark,.35*Math.cos(i*.628),y,5.7+.35*Math.sin(i*.628)).scale.set(.07,.36,.07);
  }
  cylinder(head,safety,0,.48,.77);
  for(const y of [-.38,.38])cylinder(head,steel,y,.52,.12);
  // A pair of opposed nozzles sweep across the side walls.
  for(const s of [-1,1]){
    const nozzle=cylinder(head,steel,0,.21,.68);
    nozzle.rotation.z=Math.PI/2;nozzle.position.x=s*.72;
    const lip=cylinder(head,dark,0,.25,.1);
    lip.rotation.z=Math.PI/2;lip.position.x=s*1.03;
  }
  const count=9500,coords=new T.BufferAttribute(new Float32Array(count*6),3);
  const spray=new T.BufferGeometry();spray.setAttribute('position',coords);
  const colors=[],seeds=[];
  let seed=24;
  function rand(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
  for(let i=0;i<count;i++){
    seeds.push([rand(),rand()-.5,rand()-.5,rand()]);
    const c=new T.Color([0xffdf93,0xb96923,0x592609,0xffbb52,0xfff3cd][i%5]);
    colors.push(c.r,c.g,c.b,c.r,c.g,c.b);
  }
  spray.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const jets=new T.LineSegments(spray,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.49,depthWrite:false}));
  jets.frustumCulled=false;room.add(jets);
  return time=>{
    room.visible=time>=305&&time<=335;
    cover.visible=!room.visible;
    if(!room.visible)return;
    seconds.value=time;
    const a=head.rotation.y=.33*Math.sin(time*1.15),slope=.23+.19*Math.cos(time*1.4);
    for(let i=0;i<count;i++){
      const [phase,b,c,speed]=seeds[i],side=i%2?1:-1;
      const hit=i%5<2,u=(phase+time*(hit?.65:1.85)*(1+speed*.5))%1;
      for(let j=0;j<2;j++){
        const f=hit?1:Math.min(1,u+j*(.008+speed*.065));
        const x=1.05+(7.93/Math.cos(a)-1.05)*f;
        const spread=.13+f*f*(.55+speed);
        const drop=hit?u+j*.015:0;
        coords.setXYZ(i*2+j,side*(x*Math.cos(a)-drop*(1-drop)*speed*5),
          Math.max(2.02,7.7-slope*(x-1)-.62*f*f+b*spread+drop*(4*speed-10*drop)),
          5.7-side*x*Math.sin(a)+c*(spread+drop*4));
      }
    }
    coords.needsUpdate=true;
  };
}
