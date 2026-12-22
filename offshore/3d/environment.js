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
