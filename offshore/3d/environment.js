// Procedural water and sky. Both use the same solar direction and horizon.
function buildSea(T,group){
  const time={value:0};
  const vertexShader=`
    varying vec3 pos;
    void main(){
      pos=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`;
  const common=`
    varying vec3 pos;
    uniform float t;
    const vec3 solar=vec3(.675,.067,-.735);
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
      base+=vec3(.4,.22,.075)*pow(s,16.);
      return base;
    }
  `;
  function surface(geo,fragment,side){
    const mat=new T.ShaderMaterial({vertexShader,uniforms:{t:time},side,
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
      c=mix(c,mix(vec3(1.,.79,.63),vec3(.4,.44,.56),smoothstep(.46,.86,n)),
            smoothstep(.42,.68,n)*smoothstep(.005,.13,h)*.81);
      c+=vec3(.36,.19,.055)*pow(s,180.);
      c=mix(c,vec3(1.,.98,.78),smoothstep(.99944,.99954,s));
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
      c=mix(c,vec3(.9,.59,.39),smoothstep(180.,1500.,d)*.92);
      gl_FragColor=vec4(c,1.);
    }`,T.FrontSide);
  water.rotation.x=-Math.PI/2;
  return seconds=>{time.value=seconds};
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
