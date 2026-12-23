// Procedural water and sky. Both use the same solar direction and horizon.
function buildSea(T,group){
  const haze={value:0},time={value:0},dusk={value:0},evening={value:1},late={value:0},dark={value:0};
  const vertexShader=`
    varying vec3 pos;
    void main(){
      pos=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`;
  const common=`
    varying vec3 pos;
    uniform float t;
    uniform float dusk,evening,late,dark,haze;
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
    const mat=new T.ShaderMaterial({vertexShader,uniforms:{t:time,dusk,evening,late,dark,haze},side,
      fragmentShader:common+fragment});
    const mesh=new T.Mesh(geo,mat);group.add(mesh);return mesh;
  }
  const sky=surface(new T.SphereGeometry(3600,32,16),`
    uniform sampler2D coast;
    void main(){
      vec3 ray=normalize(pos-cameraPosition);
      float h=max(0.,ray.y),s=max(0.,dot(normalize(solar),ray));
      vec2 uv=ray.xz/(h+.025)*.73;
      float n=(h>.005||dusk>0.)?cloud(uv+vec2(t*.009,0.)):0.;
      vec3 c=vec3(0.);
      if(dusk<1.){
        c=sky(ray);
        c=mix(c,mix(mix(vec3(.96,.98,1.),vec3(1.,.79,.63),evening),vec3(.4,.44,.56),smoothstep(.46,.86,n)),
              smoothstep(.42,.68,n)*smoothstep(.005,.13,h)*.81);
        c+=vec3(.36,.19,.055)*pow(s,180.);
        c=mix(c,vec3(1.,.98,.78),smoothstep(.99944,.99954,s));
      }
      if(dusk>0.){
        vec3 night=mix(vec3(.125,.214,.343),vec3(.008,.022,.092),smoothstep(0.,.35,h));
        night+=.035*n+vec3(.38,.12,.06)*exp(-h*11.)*(1.-dusk);
        night*=(1.-.42*late)*(1.-dark);
        // Project from the nadir so density is independent of compass heading.
        // Filter subpixel stars over the pixel footprint as the camera turns.
        vec2 star=ray.xz*(118./(1.+h));
        vec2 delta=fract(star)-.5;
        // Express the offset in screen pixels. The four neighbouring pixels
        // share one point of light, without a Gaussian halo or a brightness jump.
        vec2 dx=dFdx(star),dy=dFdy(star);
        float area=max(abs(dx.x*dy.y-dx.y*dy.x),1e-8);
        vec2 offset=abs(vec2(delta.x*dy.y-delta.y*dy.x,
                             delta.y*dx.x-delta.x*dx.y))/area;
        vec2 weight=1.-smoothstep(vec2(0.),vec2(1.),offset);
        night+=.76*weight.x*weight.y*smoothstep(.976,1.,hash(floor(star)))*smoothstep(.05,.27,h);
        c=mix(c,night,pow(dusk,.74));
      }
      // Project a fixed strip of land onto the northern edge of the water.
      if(ray.z<-.82 && ray.y<.04 && dusk<1.){
        float altitude=ray.y-cameraPosition.y*ray.z/(2550.+cameraPosition.z);
        vec3 ridge=texture2D(coast,vec2((ray.x+.045)/.78+.5,.5)).rgb;
        vec2 cover=1.-smoothstep(vec2(-.0008),vec2(.0008),altitude-ridge.rg*.032);
        vec3 rock=mix(vec3(.25,.39,.49),vec3(.38,.29,.35),evening);
        c=mix(c,rock,.40*ridge.b*(1.-dusk)*cover.x);
        c=mix(c,rock*.74,.46*ridge.b*(1.-dusk)*cover.y);
      }
      if(haze>0.){
        vec3 grey=mix(vec3(.61,.68,.74),vec3(.047,.084,.14),dusk);
        float clouds=smoothstep(.0,.38,h)*(.29+n*.59);
        c=mix(c,grey*(1.-clouds*mix(.72,.4,dusk)),haze);
      }
      gl_FragColor=vec4(c,1.);
    }`,T.BackSide);
  // Bake both silhouettes and the haze once, rather than sampling five
  // octaves of terrain noise per pixel. Clamp the ends to open sea.
  const profile=new Uint8Array(1024*4);
  function ridge(x,seed){
    const sample=i=>{
      const v=Math.sin(i*71.3+seed*43.7)*4153.42;
      return v-Math.floor(v);
    };
    const i=Math.floor(x);
    return T.MathUtils.lerp(sample(i),sample(i+1),T.MathUtils.smoothstep(x-i,0,1));
  }
  for(let i=0;i<1024;i++){
    const x=(i/1023-.5)*.78;
    const haze=1-T.MathUtils.smoothstep(Math.abs(x),.14,.389);
    profile[4*i]=haze*(32+112*ridge(x*15,4)+48*ridge(x*47,7)+16*ridge(x*163,1));
    profile[4*i+1]=haze*(24+72*ridge(x*23,2)+16*ridge(x*98,5));
    profile[4*i+2]=haze*255;
  }
  const coast=new T.DataTexture(profile,1024,1);
  coast.minFilter=coast.magFilter=T.LinearFilter;coast.needsUpdate=true;
  sky.name='sky';
  sky.material.uniforms.coast={value:coast};
  sky.material.extensions.derivatives=true;
  // Shared texels and hardware interpolation keep wave slopes continuous
  // at cell boundaries, independent of the driver's floating point hash.
  const size=256,field=new Uint8Array(size*size);
  const fract=x=>x-Math.floor(x);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=fract((i-size/2)*.1031),y=fract((j-size/2)*.1031);
    const k=x*(y+33.33)+y*(x+33.33)+x*(x+33.33);
    field[j*size+i]=Math.round(255*fract((x+y+2*k)*(x+k)));
  }
  const waves=new T.DataTexture(field,size,size,T.RedFormat);
  waves.wrapS=waves.wrapT=T.RepeatWrapping;
  waves.minFilter=waves.magFilter=T.LinearFilter;
  waves.needsUpdate=true;
  const water=surface(new T.PlaneGeometry(5100,5100),`
    uniform sampler2D waves;
    float swell(vec2 p){
      vec2 f=fract(p);
      vec2 uv=p-f+f*f*(3.-2.*f);
      return texture2D(waves,(uv+.5)/256.+.5).r;
    }
    float ripple(vec2 p){
      return texture2D(waves,(p+.5)/256.+.5).r;
    }
    float wave(vec2 p){
      float a=swell(p*.26+vec2(t*.32,t*.09));
      p=mat2(.72,-.67,.67,.72)*p;
      return a+.5*swell(p*.71-vec2(.1,t*.5))+.17*ripple(p*1.9+t*.64)+.09*ripple(p*4.-t*.76);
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
      vec2 q=abs(abs(pos.xz)-34.5)-8.;
      float shore=max(q.x,q.y);
      vec3 c=vec3(0.);
      if(dusk<1.){
        c=mix(vec3(.015,.125,.182),vec3(.08,.335,.41),smoothstep(.38,1.5,w));
        c=mix(c,sky(refl),.07+.55*fres);
        c*=.59+.41*smoothstep(-2.,30.,shore);
        c*=.76+.24*smoothstep(20.,57.,length(pos.xz));
        c+=vec3(.82,.95,1.)*(1.-smoothstep(.0,2.7,shore))*smoothstep(.64,1.19,w);
        float spec=max(dot(refl,normalize(solar)),0.);
        c+=vec3(1.,.64,.27)*(pow(spec,32.)*.57+pow(spec,450.)*2.);
        c=mix(c,mix(vec3(.36,.62,.76),vec3(.9,.59,.39),evening),smoothstep(180.,1500.,d)*.92);
      }
      if(dusk>0.){
        vec3 night=vec3(.012,.048,.103)+vec3(.065,.12,.19)*(.23*w+fres);
        night*=(1.-.33*late)*(1.-dark);
        // Retain cool sky fill on the waves and a narrow, world-fixed moon path.
        float moon=max(dot(refl,normalize(vec3(-.94,.27,.22))),0.);
        float silver=.056*pow(moon,24.)+.23*pow(moon,185.);
        night+=dark*(vec3(.012,.029,.055)*(.48+.55*w+.83*fres)
          +vec3(.63,.81,1.)*silver*(1.-smoothstep(400.,1350.,d)));
        // Reflected rows of work lights, broken up by the wave normals.
        vec2 foot=pos.xz+refl.xz*26./max(.085,refl.y);
        vec2 distanceToEdge=abs(abs(foot)-vec2(49.,44.));
        float row=min(distanceToEdge.x,distanceToEdge.y);
        float glint=exp(-row*.18)*(1.-smoothstep(46.,71.,max(abs(foot.x),abs(foot.y))));
        night+=glint*(.13+.87*pow(abs(sin(foot.x*.48+foot.y*.45)),6.))*vec3(1.,.59,.22);
        night+=vec3(.12,.24,.28)*(1.-smoothstep(0.,3.,shore))*w;
        c=mix(c,night,pow(dusk,.74));
      }
      if(haze>0.){
        vec3 grey=mix(vec3(.61,.68,.74),vec3(.047,.084,.14),dusk);
        c=mix(c,grey,haze*smoothstep(45.,430.,d));
      }
      gl_FragColor=vec4(c,1.);
    }`,T.FrontSide);
  // Populate depth with opaque models first. Hidden fragments can skip the
  // procedural waves and clouds, including the sky behind the sea.
  water.name='waves';
  water.material.uniforms.waves={value:waves};
  water.renderOrder=1;
  sky.renderOrder=2;
  water.rotation.x=-Math.PI/2;
  const lights=nightLighting(T,group);
  return (seconds,night=0,sunset=1,deepening=0,blackout=0,overcast=0)=>{haze.value=overcast;dark.value=blackout;late.value=deepening;time.value=seconds;evening.value=sunset;dusk.value=night;lights(seconds,night)};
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
  plume.name='flare';
  plume.position.set(86,97,-54);rig.add(plume);
  return t=>{time.value=t};
}

// Angelfish flank painted in profile, mapped symmetrically to both sides.
function reefPattern(T){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=640;
  const g=canvas.getContext('2d');
  const base=g.createLinearGradient(0,0,0,640);
  ['#133484','#19a7bd','#49c3b5','#f7d96e','#efb23c'].forEach((c,i)=>base.addColorStop(i/4,c));
  g.fillStyle=base;g.fillRect(0,0,1024,640);
  for(let j=0;j<36;j++)for(let i=0;i<42;i++){
    const x=240+i*21+j%2*10+j*1.6,y=20+j*17+Math.sin(i*.15)*24;
    g.beginPath();g.ellipse(x,y,13,11,-.35,-1.6,1.6);
    g.lineWidth=4;g.strokeStyle='#07467391';g.stroke();
    g.lineWidth=2;g.strokeStyle='#ffef76ce';g.stroke();
    g.fillStyle='#ceffed77';g.fillRect(x+6,y-7,4,2);
  }
  function band(x,bend,width,c){
    g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+bend,312,x+28,640);
    g.strokeStyle=c;g.lineWidth=width;g.stroke();
  }
  const cheek=g.createRadialGradient(239,245,0,228,253,221);
  cheek.addColorStop(0,'#fff392');cheek.addColorStop(.56,'#ffbc26');cheek.addColorStop(1,'#b86418');
  band(-80,150,730,cheek);band(88,134,91,'#0dc4fc');band(88,134,74,'#11245a');
  band(930,-60,230,'#ffca27');band(803,-47,13,'#166ba5');
  for(const [width,c] of [[17,'#01476c'],[7,'#55f6ff']]){
    g.beginPath();g.moveTo(264,200);g.bezierCurveTo(344,255,334,404,234,446);
    g.strokeStyle=c;g.lineWidth=width;g.stroke();
  }
  for(let i=0;i<45;i++){
    g.fillStyle=i%3?'#a9faff':'#004577';g.beginPath();
    g.arc(210+78*Math.sin(i*51),334+41*Math.cos(i*13)+i*1.6,1+i%3,0,Math.PI*2);g.fill();
  }
  const sheen=g.createLinearGradient(0,50,0,580);
  sheen.addColorStop(0,'#002951a6');sheen.addColorStop(.23,'#d4ffff46');
  sheen.addColorStop(.54,'#50deff06');sheen.addColorStop(1,'#04275c83');
  g.fillStyle=sheen;g.fillRect(0,0,1024,640);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  return tex;
}

function curiousFish(T,scene){
  const fish=new T.Group();scene.add(fish);fish.visible=false;
  const tracks=[];
  // Interpolate the snout, forehead, belly and tail stock separately.
  const outline=new T.CatmullRomCurve3([
    [-.316,.009,.013],[-.277,.04,.026],[-.22,.105,.049],[-.135,.149,.072],
    [-.025,.166,.079],[.09,.151,.06],[.19,.094,.034],[.244,.034,.014],[.27,.028,.009]
  ].map(p=>new T.Vector3(...p)));
  function surface(rows,cols,sample,material){
    const vertices=[],uv=[],indices=[];
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      const [x,y,z,u,v]=sample(i/rows,j/cols);
      vertices.push(x,y,z);uv.push(u,v);
      const k=i*(cols+1)+j,n=k-cols-1;
      if(i&&j)indices.push(n-1,n,k-1,k-1,n,k);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(indices);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,material);fish.add(mesh);
    if(vertices.some((n,i)=>i%3===0&&n>.15))tracks.push({geo,base:vertices});
    return mesh;
  }
  surface(64,48,(u,v)=>{
    const p=outline.getPoint(u),a=v*Math.PI*2,y=p.y*Math.cos(a);
    return [p.x,y,p.z*Math.sin(a),(p.x+.316)/.586,.5+y/.364];
  },new T.MeshStandardMaterial({map:reefPattern(T),side:T.DoubleSide,roughness:.41,emissive:0x072129}));
  // Translucent membranes with radial fin rays and an electric blue margin.
  const c=document.createElement('canvas');c.width=512;c.height=128;
  const g=c.getContext('2d'),grad=g.createLinearGradient(0,0,0,128);
  for(const [k,col] of [[0,'#73ffff'],[.055,'#1381c6'],[.11,'#ffda43'],[.7,'#eea321'],[1,'#28888d']])grad.addColorStop(k,col);
  g.fillStyle=grad;g.fillRect(0,0,512,128);
  for(let i=0;i<512;i+=20){
    g.fillStyle='#72441088';g.fillRect(i,6,4,122);
    g.fillStyle='#ffffc384';g.fillRect(i+4,6,2,122);
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const membrane=new T.MeshStandardMaterial({side:T.DoubleSide,map:tex,transparent:true,opacity:.88,depthWrite:false,emissive:0x251708});
  surface(52,8,(u,v)=>{
    const a=2*u-1;
    return [.246+v*(.133-.033*a*a),a*(.023+v*.085),0,u,v];
  },membrane);
  const fins=[];
  for(const s of [-1,1]){
    surface(60,6,(u,v)=>{
      const p=outline.getPoint(.26+.62*u),rise=Math.sin(Math.PI*u);
      return [p.x+.079*v*u,s*(p.y*.81+v*(.031+.046*rise+.004*Math.cos(u*50*Math.PI))),0,u,v];
    },membrane);
    const fin=surface(32,6,(u,v)=>[v*(.11+.023*Math.sin(Math.PI*u)),v*(u*.083-.064),s*.016*v*v,u,v],membrane);
    fin.position.set(-.122,-.017,s*.074);fins.push(fin);
    function oval(color,x,y,z,w,h,d,shine=0){
      const m=new T.Mesh(new T.SphereGeometry(1,28,18),new T.MeshStandardMaterial({color,roughness:.26,emissive:shine}));
      m.position.set(x,y,s*z);m.scale.set(w,h,d);fish.add(m);
    }
    oval(0x093250,-.217,.034,.048,.029,.029,.011);
    oval(0xe9bd54,-.217,.034,.054,.024,.024,.009);
    oval(0x061829,-.22,.035,.058,.016,.017,.009);
    oval(0xe5ffff,-.225,.041,.066,.004,.004,.002,0x99cddd);
    oval(0x834321,-.274,.015,.026,.004,.002,.002);
  }
  for(const [i,y] of [.004,-.005].entries()){
    const lip=new T.Mesh(new T.SphereGeometry(1,16,10),new T.MeshStandardMaterial({color:i?0xe79137:0xffc65b}));
    lip.position.set(-.316,y,0);lip.scale.set(.008,.004,.016);fish.add(lip);
  }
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
    for(const {geo,base} of tracks){
      const pos=geo.attributes.position;
      for(let i=0;i<pos.count;i++){
        const x=base[i*3],bend=Math.max(0,x+.095);
        pos.setZ(i,base[i*3+2]+.43*bend*bend*Math.sin(12*t-9*x));
      }
      pos.needsUpdate=true;
    }
    fins.forEach((f,i)=>f.rotation.y=(i?-1:1)*(.34+.28*Math.sin(t*8)));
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
  lamps.children[0].name='nightLights';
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
    const lamp=new T.PointLight(c,0,52,1.65);lamp.position.set(x,y,z);sea.parent.add(lamp);return lamp;
  });
  return (t,n)=>{
    lamps.visible=n>0;
    clock.value=t;power.value=Math.min(1,n*1.8);pane.opacity=power.value;
    floods.forEach((l,i)=>l.intensity=n*(i===3?650+110*Math.sin(t*13):320));
  };
}
