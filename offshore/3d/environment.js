// Procedural water and sky. Both use the same solar direction and horizon.
function buildSea(T,group){
  const time={value:0},dusk={value:0},evening={value:1};
  const vertexShader=`
    varying vec3 pos;
    void main(){
      pos=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`;
  const common=`
    varying vec3 pos;
    uniform float t;
    uniform float dusk,evening;
    #define solar vec3(.675,.067-.3*dusk+.26*(1.-evening),-.735)
    float hash(vec2 uv){
      vec3 p=fract(vec3(uv.xyx)*.1031);
      p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    float noise(vec2 uv){
      vec2 i=floor(uv),f=fract(uv);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
    }
    float cloud(vec2 p){
      float a=0.,k=.52;
      for(int i=0;i<5;i++){a+=k*noise(p);p=mat2(1.73,-1.25,1.25,1.73)*p;k*=.51;}
      return a;
    }
    vec3 sky(vec3 ray){
      float h=max(ray.y,0.),s=max(0.,dot(normalize(solar),ray));
      vec3 horizon=mix(vec3(.97,.59,.37),vec3(1.,.72,.41),s);
      vec3 base=mix(horizon,vec3(.17,.39,.55),smoothstep(0.,.49,h));
      base=mix(mix(vec3(.62,.8,.9),vec3(.055,.31,.62),smoothstep(.0,.52,h)),base,evening);
      base+=vec3(.4,.22,.075)*pow(s,16.);
      return base;
    }
  `;
  function surface(geo,fragment,side){
    const mat=new T.ShaderMaterial({vertexShader,uniforms:{t:time,dusk,evening},side,
      fragmentShader:common+fragment});
    const mesh=new T.Mesh(geo,mat);group.add(mesh);return mesh;
  }
  const sky=surface(new T.SphereGeometry(3600,32,16),`
    void main(){
      vec3 ray=normalize(pos-cameraPosition);
      float h=max(0.,ray.y),s=max(0.,dot(normalize(solar),ray));
      vec3 c=sky(ray);
      vec2 uv=ray.xz/(h+.025)*.73;
      float n=cloud(uv+vec2(t*.009,0.));
      c=mix(c,mix(mix(vec3(.96,.98,1.),vec3(1.,.79,.63),evening),vec3(.4,.44,.56),smoothstep(.46,.86,n)),
            smoothstep(.42,.68,n)*smoothstep(.005,.13,h)*.81);
      c+=vec3(.36,.19,.055)*pow(s,180.);
      c=mix(c,vec3(1.,.98,.78),smoothstep(.99944,.99954,s));
      if(dusk>0.){
        vec3 night=mix(vec3(.125,.214,.343),vec3(.008,.022,.092),smoothstep(0.,.35,h));
        night+=.035*n+vec3(.38,.12,.06)*exp(-h*11.)*(1.-dusk);
        vec2 star=ray.xy/(abs(ray.z)+.1)*250.;
        night+=smoothstep(.994,1.,hash(floor(star)))*(1.-smoothstep(.04,.26,length(fract(star)-.5)))*smoothstep(.05,.27,h);
        c=mix(c,night,pow(dusk,.74));
      }
      gl_FragColor=vec4(c,1.);
    }`,T.BackSide);
  const water=surface(new T.PlaneGeometry(5100,5100),`
    float wave(vec2 p){
      float a=noise(p*.26+vec2(t*.32,t*.09));
      p=mat2(.72,-.67,.67,.72)*p;
      return a+.5*noise(p*.71-vec2(.1,t*.5))+.17*noise(p*1.9+t*.64)+.09*noise(p*4.-t*.76);
    }
    void main(){
      vec3 eye=normalize(cameraPosition-pos);
      float d=length(cameraPosition-pos);
      vec2 p=pos.xz*vec2(.67,1.19);
      float w=wave(p);
      vec3 normal=normalize(vec3(w-wave(p+vec2(.13,0)),.75,w-wave(p+vec2(0,.13))));
      vec3 refl=reflect(-eye,normal);
      normal=normalize(mix(normal,vec3(0.,1.,0.),.84*smoothstep(175.,800.,d)));
      float fres=pow(1.-max(0.,dot(normal,eye)),3.);
      vec3 c=mix(vec3(.015,.125,.182),vec3(.08,.335,.41),smoothstep(.38,1.5,w));
      c=mix(c,sky(refl),.07+.55*fres);
      vec2 q=abs(abs(pos.xz)-34.5)-8.;
      float shore=max(q.x,q.y);
      c*=.59+.41*smoothstep(-2.,30.,shore);
      c*=.76+.24*smoothstep(20.,57.,length(pos.xz));
      c+=vec3(.82,.95,1.)*(1.-smoothstep(.0,2.7,shore))*smoothstep(.64,1.19,w);
      float spec=max(dot(refl,normalize(solar)),0.);
      c+=vec3(1.,.64,.27)*(pow(spec,32.)*.57+pow(spec,450.)*2.);
      c=mix(c,mix(vec3(.36,.62,.76),vec3(.9,.59,.39),evening),smoothstep(180.,1500.,d)*.92);
      if(dusk>0.){
        vec3 night=vec3(.012,.048,.103)+vec3(.065,.12,.19)*(.23*w+fres);
        // Reflected rows of work lights, broken up by the wave normals.
        vec2 foot=pos.xz+refl.xz*26./max(.085,refl.y);
        vec2 distanceToEdge=abs(abs(foot)-vec2(49.,44.));
        float row=min(distanceToEdge.x,distanceToEdge.y);
        float glint=exp(-row*.18)*(1.-smoothstep(46.,71.,max(abs(foot.x),abs(foot.y))));
        night+=glint*(.13+.87*pow(abs(sin(foot.x*.48+foot.y*.45)),6.))*vec3(1.,.59,.22);
        night+=vec3(.12,.24,.28)*(1.-smoothstep(0.,3.,shore))*w;
        c=mix(c,night,pow(dusk,.74));
      }
      gl_FragColor=vec4(c,1.);
    }`,T.FrontSide);
  water.rotation.x=-Math.PI/2;
  const lights=nightLighting(T,group);
  return (seconds,night=0,sunset=1)=>{time.value=seconds;evening.value=sunset;dusk.value=night;lights(seconds,night)};
}

// Integrate a wind-driven gas jet from the burner lip, without a billboard.
function buildFlare(T,rig){
  const time={value:0};
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time},
    vertexShader:`
      varying vec3 p;
      void main(){
        p=position+vec3(3.,5.,0.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 p;
      uniform float time;
      float hash(vec3 v){
        v=fract(v*.1031);v+=dot(v,v.zyx+33.33);
        return fract((v.x+v.y)*v.z);
      }
      float noise(vec3 q){
        vec3 i=floor(q),f=fract(q); f=f*f*(3.-2.*f);
        vec4 n;
        for(int k=0;k<4;k++){
          vec3 b=i+vec3(0.,float(k/2),mod(float(k),2.));
          n[k]=mix(hash(b),hash(b+vec3(1.,0.,0.)),f.x);
        }
        return mix(mix(n.x,n.y,f.z),mix(n.z,n.w,f.z),f.y);
      }
      void main(){
        vec3 ray=normalize(p-(cameraPosition-vec3(83.,92.,-54.)));
        vec3 col=vec3(0.);
        float opacity=0.;
        for(int i=0;i<32;i++){
          vec3 q=p+ray*(.2+.43*float(i));
          float y=q.y;
          if(y<0.||y>9.8)continue;
          float t=time-y*.16;
          q.x-=y*(.26+.062*y+.13*sin(t*3.1));
          q.z-=.10*y*sin(t*4.);
          float radius=length(q.xz);
          if(radius>2.6)continue;
          q.y=q.y*.72-time*4.5;
          float n=noise(q*.97)*.72+noise(q*2.4)*.28;
          float heat=1.15-y*.155-radius*(.67+.38*exp(-y))+(n-.5)*1.52;
          float a=smoothstep(-.08,.4,heat)*.66;
          vec3 rgb=mix(vec3(.99,.23,.025),vec3(1.,.63,.055),smoothstep(.05,.51,heat));
          rgb=mix(rgb,vec3(1.,.97,.67),smoothstep(.38,1.,heat));
          col+=rgb*a*(1.-opacity);opacity+=a*(1.-opacity);
          if(opacity>.99)break;
        }
        if(opacity<.01)discard;
        gl_FragColor=vec4(col/opacity,opacity);
      }`
  });
  const plume=new T.Mesh(new T.BoxGeometry(14,10,8),mat);
  plume.position.set(86,97,-54);rig.add(plume);
  return t=>{time.value=t};
}

// A small reef fish, with a forked tail and flexible, striped flanks.
function curiousFish(T,scene){
  const fish=new T.Group();scene.add(fish);fish.visible=false;
  const gold=0xffb325,blue=0x126397,ink=0x092039;
  function oval(c,x,y,z,w,h,d){
    const obj=new T.Mesh(new T.SphereGeometry(1,20,14),new T.MeshStandardMaterial({color:c}));
    obj.position.set(x,y,z);obj.scale.set(w,h,d);fish.add(obj);return obj;
  }
  const sections=[[-.31,.013],[-.28,.046],[-.23,.092],[-.16,.133],[-.07,.155],[.02,.15],[.12,.118],[.21,.059],[.26,.031]];
  const verts=[],colors=[],idx=[];
  for(const [i,[x,r]] of sections.entries())for(let j=0;j<32;j++){
    const a=j*Math.PI/16;
    verts.push(x,r*Math.cos(a),.48*r*Math.sin(a));
    const c=new T.Color([2,4,6].includes(i)?blue:i===3?0x59dcde:gold);
    c.multiplyScalar(.83+.17*Math.cos(a));colors.push(...c.toArray());
    const k=i*32+j,n=i*32+(j+1)%32;
    if(i)idx.push(k-32,n-32,k,k,n-32,n);
  }
  const body=new T.BufferGeometry();
  body.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  body.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  body.setIndex(idx);body.computeVertexNormals();
  fish.add(new T.Mesh(body,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})));
  function fin(x,points){
    const shape=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
    const m=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:gold,side:T.DoubleSide}));
    m.position.x=x;fish.add(m);return m;
  }
  const tail=fin(.24,[[0,.025],[.15,.127],[.11,0],[.15,-.127],[0,-.025]]);
  fin(0,[[-.17,.11],[-.06,.201],[.12,.16],[.22,.05],[.05,.083]]);
  fin(0,[[-.04,-.11],[.18,-.135],[.21,-.04]]);
  const fins=[];
  for(const s of [-1,1]){
    oval(0xffec91,-.217,.033,s*.044,.035,.034,.017);
    oval(ink,-.22,.034,s*.056,.025,.026,.012);
    oval(0xffffff,-.228,.044,s*.067,.007,.007,.004);
    fins.push(oval(blue,-.057,-.037,s*.071,.086,.026,.01));
  }
  oval(ink,-.309,-.005,0,.005,.003,.013);
  const world=new T.Vector3();
  return (t,camera)=>{
    fish.visible=t>86&&t<97;
    if(!fish.visible)return;
    const approach=T.MathUtils.smoothstep(t,86,91),leave=T.MathUtils.smoothstep(t,93,97);
    const u=approach+leave;
    world.set(4.8*(1-u),.045*Math.sin(t*3)+.45*(u-1),-1.14-1.9*Math.abs(u-1));
    fish.position.copy(world.applyQuaternion(camera.quaternion).add(camera.position));
    fish.quaternion.copy(camera.quaternion);fish.rotateY(.44-.86*leave+.09*Math.sin(t*5));
    fish.rotateZ(.085*Math.sin(t*3));
    tail.rotation.y=.58*Math.sin(t*13);
    fins.forEach((f,i)=>f.rotation.y=(i?1:-1)*(.38+.32*Math.sin(t*8)));
  };
}

// One batch of light halos, with local light on the steelwork and backlit windows.
function nightLighting(T,sea){
  const lamps=new T.Group();sea.add(lamps);lamps.visible=false;
  const locations=[],colors=[],sizes=[],warm=0xffcb79,white=0xbdeeff;
  function light(x,y,z,c,size){
    locations.push(x,y,z);colors.push(...new T.Color(c).toArray());sizes.push(size);
  }
  for(const s of [-1,1]){
    for(let i=-45;i<=45;i+=6){
      light(i,26.95,s*44.2,warm,7);
      light(s*49.2,26.95,i*.91,warm,7);
      light(i,22.6,s*44.2,white,4);
      light(s*49.2,22.6,i*.91,white,4);
    }
    for(let i=-3;i<=3;i++)light(i*11,18,s*42.5,warm,9);
    for(let i=0;i<9;i++)light(-44.2,30+4*(i%3),-8+i*4.7,white,6);
  }
  for(const [x,y,z] of [[34,45,36],[-16,45,-37],[63,65,44],[-42,65,-53],[-26,71,5],[83,92,-54]]){
    light(x,y+1,z,0xff3120,11);
    light(x,y-1,z,white,7);
  }
  for(const [x,z,w,d] of [[-26,-23,34,24],[2,14,29,33],[30,-16,25,43],[31,19,22,17],[2,-23,19,28]]){
    for(const y of [31,36])for(let i=-2;i<=2;i++){
      light(x+w*i/4,y,z+d/2+.2,y===31?white:warm,7);
      light(x-w/2-.2,y,z+d*i/4,warm,7);
    }
  }
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,r=i%3===0?12.6:13;
    light(-56+r*Math.cos(a),39.44,35+r*Math.sin(a),0x29ffb9,5);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(locations,3));
  g.setAttribute('tint',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('size',new T.Float32BufferAttribute(sizes,1));
  const power={value:0},clock={value:0};
  lamps.add(new T.Points(g,new T.ShaderMaterial({
    uniforms:{power,clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec3 tint;attribute float size;
      uniform float power,clock;varying vec3 col;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        col=tint*power;
        if(tint.g<.1)col*=.36+.64*pow(.5+.5*sin(clock*4.),6.);
        gl_PointSize=clamp(size*850./gl_Position.w,4.,90.);
      }`,
    fragmentShader:`
      varying vec3 col;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float r=length(p);
        float f=exp(-r*9.)*.42+1.7*exp(-r*r*450.)+.18*exp(-abs(p.y)*120.-abs(p.x)*9.);
        gl_FragColor=vec4(col*f,1.);
      }`
  })));
  const pane=new T.MeshBasicMaterial({transparent:true,color:0xffdc98});
  const windows=new T.InstancedMesh(new T.BoxGeometry(),pane,160),m=new T.Object3D();
  let count=0;
  function windowAt(x,y,z,w,d){
    m.position.set(x,y,z);m.scale.set(w,1.1,d);m.updateMatrix();windows.setMatrixAt(count++,m.matrix);
  }
  for(let k=0;k<4;k++)for(const s of [-1,1]){
    for(let j=0;j<12;j++)if((j+k)%4)windowAt(-32+s*10.64,28.1+4*k,-5+j*2.9,.05,1.5);
    for(let j=0;j<7;j++)if((j+2*k)%5)windowAt(-41+j*3,28.1+4*k,11+s*18.15,1.53,.05);
  }
  windows.count=count;lamps.add(windows);
  const floods=[[-51,47,30,0xadeaff],[24,43,35,0xffbe64],[-14,39,37,0xffdf9e],[78,95,-52,0xff6922]].map(([x,y,z,c])=>{
    const lamp=new T.PointLight(c,0,52,1.65);lamp.position.set(x,y,z);lamps.add(lamp);return lamp;
  });
  return (t,n)=>{
    lamps.visible=n>0;
    clock.value=t;power.value=Math.min(1,n*1.8);pane.opacity=power.value;
    floods.forEach((l,i)=>l.intensity=n*(i===3?650+110*Math.sin(t*13):320));
  };
}
