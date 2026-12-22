'use strict';
function createTour({T,renderer,camera,scene,sea,sun,hemi,plankton,updateShips,updateRoom,updateSea,updateFlare,choose,$}){
  // Seconds, eye (metres), unwrapped heading, pitch and vertical field of view.
  const keys=[
    [0,-260,88,305,45,-8,48],[6,-104,64,121,38,-10,52],[11,-52,48,58,33,-11,58],
    [13,-33,43.87,32,0,-5,62],[15,-33,43.65,29.86,0,-5,72],[17,-33,43.62,27.21,0,-5,70],[19,-33,43.67,24.48,0,-4,66],
    [23,-33,43.7,20,0,-4,65],[26,-33,43.55,18.15,0,-5,54],
    [29,-33,43.32,17.09,0,0,51],[34,-33,43.32,17.09,0,0,51],[37,-33,43.7,19,0,-4,62],
    [40,-36.6,43.6,19,-82,-3,70],[42,-38,43.6,19,-99,-5,74],[45,-42.9,43.7,19,-90,0,60],
    [47,-59,47,21,-168,-19,65],[49,-71,46,37,-273,-17,68],[51,-56,43,48,-360,-9,54],
    [53,-56,43,49,-360,-9,54],[57,-39,21,69,-325,0,68],[60,-16,3,61,-341,5,66],
    [62,-10,0,56,-350,-16,66],[66,0,-12,36,-360,-12,62],[70,6,-16,23,-363,-8,60],
    [74,21,-9,49,-357,5,68],[77,27,0,61,-380,24,68],[80,38,8,78,-388,20,63],
    [87,46,48,147,-380,-5,55],[93,-58,80,189,-344,-12,48]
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
  const fog=new T.FogExp2(0x09536b,.031),lens=wetLens(T,renderer);
  const seek=$('seek'),end=+seek.max;
  let active=false,running=false,time=0,t=0,last=null,changed=true,audio,muted=false;
  function ambience(){
    if(!audio&&!muted&&running&&window.AudioContext){
      const ctx=new AudioContext(),src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
      src.buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
      const a=src.buffer.getChannelData(0);
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      gain.gain.value=0;src.loop=true;src.connect(filter).connect(gain).connect(ctx.destination);src.start();
      audio={ctx,filter,gain};
    }
    if(!audio)return;
    const {ctx,filter,gain}=audio,inside=t>=13&&t<45,wet=t>=62&&t<77;
    const splash=Math.exp(-Math.min(Math.abs(t-62),Math.abs(t-77))*3);
    filter.frequency.setTargetAtTime((inside?360:wet?170:880+130*Math.sin(t))+splash*1800,ctx.currentTime,.09);
    gain.gain.setTargetAtTime(!running||muted?0:(inside?.055:wet?.22:.11)+.18*splash,ctx.currentTime,.08);
  }
  function play(on){
    running=on;last=null;changed=true;
    $('play').textContent=time>=end?'Repetir':running?'Pausar':'Continuar';
    ambience();
  }
  $('play').onclick=()=>{if(time>=end)time=0;play(!running)};
  $('exit').onclick=()=>choose('water');
  $('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'Sem som':'Som ligado';ambience()};
  $('instrument').onchange=()=>{changed=true;$('instrument').blur()};
  seek.oninput=()=>{time=+seek.value;play(false)};
  for(const b of document.querySelectorAll('[data-at]'))b.onclick=()=>{seek.value=b.dataset.at;seek.oninput()};
  addEventListener('keydown',e=>{
    if(!active||(e.target===$('instrument')&&e.key===' ')||![' ','p','P','Escape'].includes(e.key))return;
    e.preventDefault();if(!e.repeat)$(e.key==='Escape'?'exit':'play').click();
  });
  addEventListener('blur',()=>{if(active)play(false)});
  const chapters=[[0,'Aproximação'],[13,'Corredor'],[19,'Sala de controle'],[26,'Supervisório'],[38,'Painel de vídeo'],
    [44,'Helideque'],[55,'Linha d’água'],[62,'Estrutura submersa'],[77,'Superfície'],[86,'Bacia de Campos']];
  return {
    start(){active=true;time=0;$('instrument').value='motion';document.body.classList.add('touring');camera.near=.045;play(true)},
    stop(){
      active=false;play(false);document.body.classList.remove('touring');
      camera.near=.2;camera.fov=42;camera.updateProjectionMatrix();lens.clear();
    },
    draw(now,dirty){
      if(!running&&!changed&&!dirty)return;
      if(running&&last!==null)time=Math.min(end,time+Math.min(.25,(now-last)/1000));
      if(time>=end)play(false);
      last=now;changed=false;seek.value=time;
      const briefing=time>=13&&time<20,balcony=time>=60&&time<65,ships=time>=105;
      t=time<13?time:briefing?13:time-7-Math.min(5,Math.max(0,time-60));
      $('chapter').textContent=chapters.filter(([start])=>start<=t).pop()[1];
      const deg=Math.PI/180;
      let [x,y,z,yaw,pitch,fov]=pose(Math.min(t,93));
      if(briefing){
        $('chapter').textContent='Integração';
        const u=(time-13)/7;
        [x,y,z,yaw,pitch,fov]=[-27.1,40.05,27.85-4.65*u,-10+12*u,-8,66-9*u];
      }
      if(balcony){
        $('chapter').textContent='Riser Balcony';
        const u=(time-60)/5;
        [x,y,z,yaw,pitch,fov]=[.62-1.42*u,27.58-.36*u,41.28+.91*u,199-22*u,-19,62];
      }
      if(ships){
        $('chapter').textContent='Embarcações';
        const u=(time-105)/8;
        [x,y,z,yaw,pitch,fov]=[199+111*u,148-30*u,322,28-25*u,-29,48];
      }
      camera.position.set(x,y,z);camera.rotation.set(pitch*deg,-yaw*deg,0,'YXZ');
      camera.fov=Math.min(105,2*Math.atan(Math.tan(fov*deg/2)*Math.max(1,1.48/camera.aspect))/deg);
      camera.updateProjectionMatrix();
      const wet=y<0;
      sea.visible=!wet;plankton.visible=wet;plankton.position.set(x,0,z-20);
      scene.fog=wet?fog:null;scene.background.set(wet?0x09536b:0x7799ab);
      hemi.intensity=wet?.88:1.75;sun.intensity=wet?.78:2.5;
      updateSea(time);updateShips(time);updateFlare(time);
      $('instrument').hidden=t<26||t>36;
      if(!briefing&&t>=13&&t<45)updateRoom(t,$('instrument').value);
      renderer.render(scene, camera);
      if(t>=77&&t<87)lens.show(t-77,camera.aspect);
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
