'use strict';
function createTour({T,renderer,camera,scene,sea,sun,hemi,plankton,updateFlight,updateShips,updateRoom,updateSea,updateFlare,choose,$}){
  // Seconds, eye (metres), unwrapped heading, pitch and vertical field of view.
  const keys=[
    [0,-161,70,142,52,-12,44],[5,-106,55,90,38,-11,44],
    [10,-65,46,60,17,-10,42],[14,-48,43.8,49,-26,-9,47],
    [16,-39,45,43,-23,-10,59],[18,-33.6,44.2,36,-2,-6,64],
    [20,-33,43.87,32,0,-5,62],[22,-33,43.65,29.86,0,-5,72],[24,-33,43.62,27.21,0,-5,70],[26,-33,43.67,24.48,0,-4,66],
    [30,-33,43.7,20,0,-4,65],[33,-33,43.55,18.15,0,-5,54],
    [36,-33,43.32,17.09,0,0,51],[41,-33,43.32,17.09,0,0,51],[44,-33,43.7,19,-4,-4,62],
    [47,-36.6,43.6,19,-82,-3,70],[49,-38,43.6,19,-99,-5,74],[52,-42.9,43.7,19,-90,0,60],
    [55,-57,47,21,-170,-19,65],[58,-70,45,36,-264,-14,58],[61,-56,43,52,-355,-7,50],
    [64,-35,39,55,-366,-17,61],[67,-10,32,47,-305,-22,61],
    [69,-2,28.6,41.25,-227,-19,66],[72,.62,27.58,41.28,-166,-19,62],
    [74,-.8,27.35,42,-183,-19,62],[76,-4,29,49,-272,-31,67],
    [79,-9,5,60,-349,-9,65],[81,-9,.75,58,-350,-3,66],[83,-9,0,56,-350,0,66],
    [85,-8,-.75,53,-350,-4,66],[89,0,-12,36,-360,-12,62],[93,6,-16,23,-363,-8,60],
    [97,19,-7,50,-357,5,68],[99,25,-.75,57,-371,5,68],[101,27,0,61,-380,0,68],
    [103,30,.75,65,-385,5,68],[106,38,8,78,-388,20,63],
    [112,46,48,147,-380,-5,55],[117,74,59,117,-337,-22,56],
    [122,105,31,60,-320,-18,54],[126,128,21,46,-328,-10,49],
    [131,181,27,62,-339,-12,50],[138,275,34,73,-326,-11,51],
    [143,341,46,89,-374,-15,51],[150,252,72,174,-403,-13,51],
    [156,113,57,202,-389,-9,48],[163,-44,48,182,-348,-4,49],
    [170,-161,56,161,-314,-4,43],[175,-192,62,151,-308,-6,42]
  ];
  // Monotone Hermite interpolation keeps the eye within the doorway on each axis.
  function pose(t){
    let i=0;
    while(i<keys.length-2&&keys[i+1][0]<t)i++;
    const a=keys[i],b=keys[i+1],h=b[0]-a[0],u=(t-a[0])/h;
    return a.slice(1).map((v,k)=>{
      const j=k+1;
      function slope(n){
        const l=keys[n-1],m=keys[n],r=keys[n+1];
        if(!l||!r)return 0;
        const p=(m[j]-l[j])/(m[0]-l[0]),q=(r[j]-m[j])/(r[0]-m[0]);
        return p*q>0?2*p*q/(p+q):0;
      }
      return v+(b[j]-v)*u*u*(3-2*u)+h*u*(1-u)*((1-u)*slope(i)-u*slope(i+1));
    });
  }
  const fog=new T.FogExp2(0x09536b,.031),lens=wetLens(T,renderer),split=waterline(T,renderer);
  const seek=$('seek'),end=+seek.max;
  let active=false,running=false,time=0,t=0,last=null,changed=true,audio,muted=false;
  function ambience(){
    if(!audio&&!muted&&running&&window.AudioContext){
      const ctx=new AudioContext(),src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
      src.buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
      const a=src.buffer.getChannelData(0);
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      gain.gain.value=0;src.loop=true;src.connect(filter).connect(gain).connect(ctx.destination);src.start();
      // Rotor pulse shares the wind source and fades as the aircraft spools down.
      const low=ctx.createBiquadFilter(),chop=ctx.createGain(),pulse=ctx.createOscillator(),depth=ctx.createGain();
      low.frequency.value=165;chop.gain.value=depth.gain.value=0;
      src.connect(low).connect(chop).connect(ctx.destination);
      pulse.connect(depth).connect(chop.gain);pulse.start();
      audio={ctx,filter,gain,chop,pulse,depth};
    }
    if(!audio)return;
    if(running&&audio.ctx.state==='suspended'&&navigator.userActivation?.isActive)audio.ctx.resume();
    const {ctx,filter,gain}=audio,inside=t>=20&&t<52,wet=t>=83&&t<101;
    const rpm=1-T.MathUtils.smoothstep(t,12,24),rotor=running&&!muted ? .32*rpm : 0;
    audio.pulse.frequency.setTargetAtTime(17.5*rpm,ctx.currentTime,.12);
    audio.chop.gain.setTargetAtTime(rotor,ctx.currentTime,.12);
    audio.depth.gain.setTargetAtTime(rotor*.72,ctx.currentTime,.12);
    const splash=Math.exp(-Math.min(Math.abs(t-83),Math.abs(t-101))*3);
    filter.frequency.setTargetAtTime((inside?360:wet?170:880+130*Math.sin(t))+splash*1800,ctx.currentTime,.09);
    gain.gain.setTargetAtTime(!running||muted?0:(inside?.055:wet?.22:.11)+.18*splash,ctx.currentTime,.08);
  }
  // Leave the frame clear during playback. Touch, mouse or keyboard brings controls back.
  let timer;
  function reveal(){
    clearTimeout(timer);document.body.classList.remove('cinema');
    if(active&&running)timer=setTimeout(()=>document.body.classList.add('cinema'),2300);
  }
  for(const event of ['pointermove','pointerdown','keydown','focusin'])addEventListener(event,()=>{if(active)reveal()});
  function play(on){
    running=on;last=null;changed=true;reveal();
    $('play').textContent=time>=end?'Repetir':running?'Pausar':'Continuar';
    ambience();
  }
  $('play').onclick=()=>{if(time>=end)time=0;play(!running)};
  let map;
  function showRoute(on){
    if(on&&!map)map=tourMap(T,scene,pose,end);
    if(map)map.group.visible=on;
    $('routeInfo').hidden=!on;
    $('route').setAttribute('aria-pressed',String(on));
    $('route').classList.toggle('active',on);
    $('route').textContent=on?'Voltar à câmera':'Trajeto';
    changed=true;
  }
  $('route').onclick=()=>showRoute(!map?.group.visible);
  $('exit').onclick=()=>choose('water');
  const sound=$('sound');
  sound.onclick=()=>{
    muted=!muted;
    sound.classList.toggle('muted',muted);
    sound.title=muted?'Ativar som':'Silenciar';
    sound.setAttribute('aria-label',sound.title);
    ambience();
  };
  $('instrument').onchange=()=>{changed=true;$('instrument').blur()};
  seek.oninput=()=>{time=+seek.value;play(false)};
  for(const b of document.querySelectorAll('[data-at]'))b.onclick=()=>{seek.value=b.dataset.at;seek.oninput()};
  addEventListener('keydown',e=>{
    if(active&&e.key.toLowerCase()==='t'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat){
      $('route').click();return;
    }
    if(!active||(e.target===$('instrument')&&e.key===' ')||![' ','p','P','Escape'].includes(e.key))return;
    e.preventDefault();if(!e.repeat)$(e.key==='Escape'?'exit':'play').click();
  });
  addEventListener('blur',()=>{if(active)play(false)});
  let pan=0,tilt=0;
  const chapters=[[0,'Aproximação'],[9,'Pouso'],[20,'Corredor'],[26,'Sala de controle'],[33,'Supervisório'],[45,'Painel de vídeo'],
    [51,'Helideque'],[67,'Riser Balcony'],[76,'Linha d’água'],[84,'Estrutura submersa'],[100,'Superfície'],
    [112,'Bacia de Campos'],[117,'Transferência de óleo · 90 m'],[129,'Embarcações'],[149,'Entardecer'],[165,'Rig 02 à noite']];
  return {
    zoom(factor){
      if(map?.group.visible){map.zoom(factor);changed=true}
    },
    look(dx,dy){
      if(map?.group.visible){map.orbit(dx,dy);changed=true;return}
      const scale=camera.fov*Math.PI/180/renderer.domElement.clientHeight;
      pan=T.MathUtils.clamp(pan+dx*scale,-Math.PI,Math.PI);
      tilt=T.MathUtils.clamp(tilt+dy*scale,-1,1);
      changed=true;
    },
    start(){pan=tilt=0;active=true;time=0;$('instrument').value='motion';document.body.classList.add('touring');camera.near=.045;play(true)},
    stop(){
      showRoute(false);active=false;play(false);document.body.classList.remove('touring');
      camera.near=.2;camera.fov=42;camera.updateProjectionMatrix();lens.clear();split.clear();updateSea(0);updateShips(0);
    },
    draw(now,dirty,held){
      if(!running&&!changed&&!dirty&&!pan&&!tilt)return;
      if(!held&&last!==null){
        const decay=Math.exp(-.004*(now-last));
        pan*=decay;tilt*=decay;
        if(Math.abs(pan)+Math.abs(tilt)<.0001)pan=tilt=0;
      }
      if(running&&last!==null)time=Math.min(end,time+Math.min(.25,(now-last)/1000));
      if(time>=end)play(false);
      last=now;changed=false;seek.value=time;
      t=time;
      $('chapter').textContent=chapters.filter(([start])=>start<=t).pop()[1];
      const deg=Math.PI/180;
      const [x,y,z,yaw,pitch,fov]=pose(t);
      camera.position.set(x,y,z);camera.rotation.set(pitch*deg,-yaw*deg,0,'YXZ');
      camera.fov=Math.min(105,2*Math.atan(Math.tan(fov*deg/2)*Math.max(1,1.48/camera.aspect))/deg);
      camera.updateProjectionMatrix();
      const night=T.MathUtils.smoothstep(t,148,169);
      updateFlight(t);updateSea(t,night,T.MathUtils.smoothstep(t,100,142));updateShips(t,night);updateFlare(t);
      // Apply the viewer's gaze only after placing the fish along the authored path.
      camera.rotation.y+=pan;
      camera.rotation.x=T.MathUtils.clamp(camera.rotation.x+tilt,-1.53,1.53);
      const overview=map?.group.visible;
      $('instrument').hidden=overview||t<33||t>43;
      if(overview){
        map.frame(camera,renderer.domElement);
        $('routeInfo').querySelector('time').textContent=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
      }
      plankton.position.set(x,0,z-20);
      function render(wet){
        if(!overview)camera.position.y=wet?Math.min(-.05,y):Math.max(.05,y);
        sea.visible=!wet;plankton.visible=wet;
        scene.fog=wet?fog:null;scene.background.set(wet?0x09536b:0x7799ab);
        hemi.intensity=wet?.88:1.75-1.52*night;sun.intensity=wet?.78:2.5-2.37*night;
        if(!overview&&t>=20&&t<52)updateRoom(t-7,$('instrument').value);
        renderer.render(scene, camera);
      }
      if(overview)render(false);
      else if(Math.abs(y)<.75)split.show(t,y/.75,render);
      else render(y<0);
      if(!overview&&t>=103&&t<113)lens.show(t-103,camera.aspect);
      ambience();
    }
  };
}

// Refract the actual rendered frame through sliding beads, only after surfacing.
function wetLens(T,renderer){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const uniforms={frame:{value:null},age:{value:0},aspect:{value:1}};
  const mat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
    uniform sampler2D frame;
    uniform float aspect,age;
    varying vec2 v;
    float hash(vec2 n){return fract(sin(dot(n,vec2(37.3,91.7)))*4153.42);}
    vec3 drops(vec2 p,float scale,float speed){
      vec2 uv=p*scale;
      float lane=hash(vec2(floor(uv.x),scale));
      uv.y+=age*speed*(.12+lane*lane);
      vec2 cell=floor(uv),q=fract(uv)-.5;
      float r=hash(cell);
      if(r<.35)return vec3(0.);
      q.x+=(r-.5)*.54+.034*sin(uv.y*5.);
      q.y+=(hash(cell+3.)-.5)*.46;
      q.y*=.86;
      float radius=(.048+.136*r)*(1.-smoothstep(1.+r*3.,6.+4.*r,age));
      float d=length(q)/max(radius,.0001);
      float mask=(1.-smoothstep(.86,1.,d))*smoothstep(.0,.03,radius);
      vec2 n=q/max(.001,radius);
      float glint=exp(-32.*dot(n-vec2(-.29,.52),n-vec2(-.29,.52)));
      float streak=(1.-smoothstep(.0,.024,abs(q.x)))*smoothstep(.0,.15,q.y)*(1.-smoothstep(.2,.43,q.y));
      return vec3(n*mask*(.38+d*d)/scale,mask*(.55*glint-.13*d+.08*n.y)+streak*.19*radius);
    }
    void main(){
      vec2 ratio=vec2(aspect,1.),p=v*ratio;
      vec3 bead=drops(p,5.,.83)+drops(p+.24,11.,.56)+drops(p+.76,23.,.19);
      float wash=1.-smoothstep(.0,1.15,age);
      vec2 wave=.018*wash*sin(p.yx*48.+age*16.);
      vec3 c=texture2D(frame,clamp(v-bead.xy/ratio+wave,.001,.999)).rgb;
      gl_FragColor=vec4(mix(c,vec3(.34,.71,.78),wash*.38)+bead.z,1.);
    }`});
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));
  const origin=new T.Vector2();
  function clear(){uniforms.frame.value?.dispose();uniforms.frame.value=null}
  return {clear,show(age,aspect){
    const {width,height}=renderer.domElement,old=uniforms.frame.value;
    if(!old||old.image.width!==width||old.image.height!==height){
      clear();uniforms.frame.value=new T.FramebufferTexture(width,height);
    }
    uniforms.age.value=age;uniforms.aspect.value=aspect;
    renderer.copyFramebufferToTexture(origin,uniforms.frame.value);
    renderer.render(scene, camera);
  }};
}

// Capture both sides through the same lens. Keep the horizon stable at half immersion.
function waterline(T,renderer){
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const u={above:{value:null},below:{value:null},t:{value:0},height:{value:0}};
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 v;
      uniform sampler2D above,below;
      uniform float height,t;
      void main(){
        float w=sin(15.*v.x+t*3.)+.34*sin(38.*v.x-t*4.)+.1*sin(94.*v.x+6.*t);
        float d=v.y-.5+height*.64+.035*w;
        float rim=exp(-abs(d)*70.);
        vec2 p=clamp(v+rim*vec2(.006*w,.024*sin(d*132.+w)),.001,.999);
        vec3 col=mix(texture2D(below,p).rgb,texture2D(above,p).rgb,smoothstep(-.005,.005,d));
        col=mix(col,vec3(.07,.49,.55),rim*.72);
        col+=vec3(.57,.79,.82)*exp(-abs(d-.006)*400.);
        gl_FragColor=vec4(col,1.);
      }`
  })));
  function clear(){for(const key of ['above','below']){u[key].value?.dispose();u[key].value=null}}
  return {clear,show(t,h,render){
    const {width,height}=renderer.domElement;
    for(const key of ['below','above']){
      render(key==='below');
      const tex=u[key];
      if(!tex.value||tex.value.image.width!==width||tex.value.image.height!==height){
        tex.value?.dispose();tex.value=new T.FramebufferTexture(width,height);
      }
      renderer.copyFramebufferToTexture(new T.Vector2(),tex.value);
    }
    u.height.value=h;u.t.value=t;renderer.render(scene,cam);
  }};
}
// Draw the same Hermite curve used by the tour. A screen-space strip stays
// readable at every zoom, even where the camera passes through the rig.
function tourMap(T,scene,pose,end){
  const group=new T.Group();
  scene.add(group);
  const xyz=[],next=[],side=[],colors=[],indices=[];
  const air=new T.Color(0xffbd37),water=new T.Color(0x2afaff);
  for(let i=0;i<=end*10;i++){
    const a=pose(i/10),b=pose(Math.min(end,(i+1)/10));
    if(i===end*10){
      const prev=pose(end-.1);
      for(let j=0;j<3;j++)b[j]=2*a[j]-prev[j];
    }
    for(const k of [-1,1]){
      xyz.push(...a.slice(0,3));next.push(...b.slice(0,3));side.push(k);
      colors.push(...(a[1]<0?water:air).toArray());
    }
    const n=2*i;
    if(i)indices.push(n-2,n-1,n,n,n-1,n+1);
  }
  const geo=new T.BufferGeometry();
  for(const [key,data,size] of [['position',xyz,3],['ahead',next,3],['offsetSide',side,1],['tint',colors,3]])
    geo.setAttribute(key,new T.Float32BufferAttribute(data,size));
  geo.setIndex(indices);
  const mat=new T.ShaderMaterial({
    uniforms:{size:{value:new T.Vector2()}},side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`attribute vec3 ahead,tint;attribute float offsetSide;
      uniform vec2 size; varying float border;varying vec3 paint;
      void main(){
        mat4 transform=projectionMatrix*modelViewMatrix;
        vec4 a=transform*vec4(position,1.),b=transform*vec4(ahead,1.);
        vec2 d=normalize((b.xy/b.w-a.xy/a.w)*size);
        a.xy+=vec2(-d.y,d.x)*offsetSide*5./size*a.w;
        gl_Position=a;border=offsetSide;paint=tint;
      }`,
    fragmentShader:`varying float border;varying vec3 paint;
      void main(){
        gl_FragColor=vec4(mix(paint,vec3(.003,.012,.03),smoothstep(.45,.84,abs(border))),1.);
        #include <colorspace_fragment>
      }`
  });
  const ribbon=new T.Mesh(geo,mat);ribbon.renderOrder=20;group.add(ribbon);
  const marker=new T.Group();group.add(marker);
  for(const [i,color] of [0x051d31,0xffffff,0xe95214].entries()){
    const disc=new T.Mesh(new T.CircleGeometry(8-i*2.5,32),new T.MeshBasicMaterial({color,transparent:true,depthTest:false,depthWrite:false}));
    disc.renderOrder=21+i;marker.add(disc);
  }
  let az=-.17,el=.95,zoom=1;
  const center=new T.Vector3(72,25,83);
  return {
    group,
    orbit(dx,dy){az-=dx*.006;el=T.MathUtils.clamp(el+dy*.006,.09,1.56)},
    zoom(factor){zoom=T.MathUtils.clamp(zoom*factor,.22,2)},
    frame(camera,canvas){
      marker.position.copy(camera.position);
      const r=zoom*Math.max(600,820/camera.aspect);
      center.set(72,25,83).lerp(new T.Vector3(0,20,26),T.MathUtils.smoothstep(1-zoom,0,.78));
      camera.position.set(r*Math.sin(az)*Math.cos(el),r*Math.sin(el),r*Math.cos(az)*Math.cos(el)).add(center);
      camera.fov=47;camera.lookAt(center);camera.updateProjectionMatrix();
      marker.quaternion.copy(camera.quaternion);
      const depth=marker.position.clone().sub(camera.position).dot(camera.getWorldDirection(new T.Vector3()));
      marker.scale.setScalar(depth*2*Math.tan(camera.fov*Math.PI/360)/canvas.clientHeight);
      mat.uniforms.size.value.set(canvas.clientWidth,canvas.clientHeight);
    }
  };
}
