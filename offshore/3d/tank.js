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
  // Streaked plating darkens near the oil line.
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
        vec3 N=normalize(n),v=normalize(eye);
        vec2 uv=vec2(p.x+p.z,p.y);
        float t=seconds;
        float streak=noise(uv*vec2(9.,.29)+vec2(0,t*.35));
        float grain=noise(uv*vec2(64.,3.)+vec2(0,t*2.));
        N=normalize(N+vec3(.055*(grain-.5),.02*(streak-.5),.055*(grain-.5)));
        float tar=1.-smoothstep(4.,8.,p.y-3.*streak-grain);
        vec3 base=mix(vec3(.24,.19,.15)*(.65+.55*grain),vec3(.004,.003,.003),tar);
        vec3 col=base*.14;
        for(int i=0;i<4;i++){
          vec3 l=vec3(i<2?250.:263.,10.9,mod(float(i),2.)<.5?-12.:-3.)-p;
          float shine=pow(max(0.,dot(N,normalize(normalize(l)+v))),34.);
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
  // Wave phases and gradients travel together so the lamp reflections follow
  // the actual crests, including ripples where the runoff reaches the pool.
  const oil=new T.ShaderMaterial({
    uniforms:{seconds},
    vertexShader:`uniform float seconds;
      varying vec3 eye,n,p;
      vec3 wave(vec2 q,vec2 k,float speed,float amp){
        float a=dot(q,k)+speed*seconds;
        return amp*vec3(k*cos(a),sin(a));
      }
      void main(){
        vec2 q=vec2(position.x,-position.y);
        vec3 w=wave(q,vec2(1.7,.65),-1.6,.115)+wave(q,vec2(-.8,2.25),1.85,.069)
              +wave(q,vec2(2.1,-3.4),2.4,.027)+wave(q,vec2(5.4,4.2),-3.,.012);
        for(int i=0;i<2;i++){
          vec2 d=q-vec2(i==0?-7.6:7.6,3.7);
          float r=length(d),phase=7.*r-5.*seconds;
          w+=.06*exp(-.38*r)*vec3(d/max(r,.01)*7.*cos(phase),sin(phase));
        }
        p=(modelMatrix*vec4(q.x,w.z,q.y,1.)).xyz;
        n=mat3(modelMatrix)*vec3(-w.x,1.,-w.y);
        eye=cameraPosition-p;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec3 eye,n,p;
      void main(){
        vec3 v=normalize(eye),N=normalize(n),r=reflect(-v,N);
        float fresnel=pow(1.-max(0.,dot(v,N)),4.);
        vec3 col=vec3(.0018,.0016,.0015);
        float wall=exp(-7.*abs(r.y-.24));
        col+=vec3(.092,.079,.067)*wall*(.4+fresnel);
        for(int i=0;i<4;i++){
          vec3 l=normalize(vec3(i<2?250.:263.,10.9,mod(float(i),2.)<.5?-12.:-3.)-p);
          float a=max(0.,dot(l,r));
          col+=vec3(1.,.68,.36)*(.032*pow(a,12.)+.52*pow(a,155.));
        }
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  const pool=mesh(room,new T.PlaneGeometry(16,16,176,176),oil,0,2.65,2);
  pool.frustumCulled=false;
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
  // Closed cross-sections expand into a sheet down the steel wall. Sample
  // earlier nozzle positions downstream to give the liquid a flight time.
  const crude=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`varying vec3 eye,N;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        eye=cameraPosition-p.xyz;N=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`varying vec3 eye,N;
      void main(){
        vec3 n=normalize(N),v=normalize(eye),r=reflect(-v,n);
        float band=exp(-10.*abs(r.y-.57));
        float rim=pow(1.-min(1.,abs(dot(n,v))),3.);
        vec3 col=vec3(.0015,.0013,.0011)+vec3(.95,.74,.51)*(.115*band+.05*rim);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  const rings=120,segments=24;
  const jets=[-1,1].map(side=>{
    const geo=new T.PlaneGeometry(1,1,segments,rings);
    const jet=mesh(room,geo,crude,0,0,0);jet.frustumCulled=false;
    const coords=geo.attributes.position;
    coords.setUsage(T.DynamicDrawUsage);
    return time=>{
      for(let i=0;i<=rings;i++){
        const f=Math.min(i/80,1),drop=Math.max(0,(i-80)/40);
        const t=time-.34*f-.68*drop;
        const a=.33*Math.sin(t*1.15),slope=.23+.19*Math.cos(t*1.4);
        const x=1.04+(7.78/Math.cos(a)-1.04)*f;
        const y=7.7-slope*(x-1)-.62*f*f;
        const z=5.7-side*x*Math.sin(a);
        const phase=44*t;
        for(let j=0;j<=segments;j++){
          const angle=j*Math.PI*2/segments;
          const ripple=.09*Math.sin(5*angle+phase)+.075*Math.sin(9*angle-phase*.45)
            +.08*Math.cos(3*angle+phase*.29);
          const radius=(.164+.127*f*f)*(1+ripple*f+.042*Math.cos(phase));
          const width=radius*(1+1.5*f*f+3.2*drop);
          const bend=Math.min(1,drop*7);
          const cross=radius*Math.cos(angle);
          coords.setXYZ(i*(segments+1)+j,
            side*(x*Math.cos(a)+bend*cross*.64),
            y+(2.18-y)*drop+cross*(1-bend),
            z+width*Math.sin(angle));
        }
      }
      coords.needsUpdate=true;geo.computeVertexNormals();
    };
  });
  // Dark rivulets thrown back by the impact, falling under gravity.
  const drops=new T.InstancedMesh(new T.SphereGeometry(1,6,4),
    new T.MeshBasicMaterial({color:0x100d0b}),380);
  drops.frustumCulled=false;room.add(drops);
  const m=new T.Matrix4();
  return time=>{
    room.visible=time>=305&&time<=335;
    cover.visible=!room.visible;
    if(!room.visible)return;
    seconds.value=time;
    head.rotation.y=.33*Math.sin(time*1.15);
    for(const update of jets)update(time);
    for(let i=0;i<drops.count;i++){
      const side=i%2?1:-1,u=(time+i*.618034)%1;
      const t=time-u-.34,a=.33*Math.sin(t*1.15),x=7.78/Math.cos(a);
      const r=.025+.014*Math.cos(i*71);
      m.makeScale(r,r*(1.4+5*u),r).setPosition(
        side*(7.78-u*(2.1+1.4*Math.cos(i*53))),
        7.08-(.23+.19*Math.cos(t*1.4))*(x-1)+u*(1.6*Math.sin(i)-4.9*u),
        5.7-side*x*Math.sin(a)+(.55+u)*Math.sin(i*45));
      drops.setMatrixAt(i,m);
    }
    drops.instanceMatrix.needsUpdate=true;
  };
}
