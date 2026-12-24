'use strict';
function createTour({T,sunBlockers,monitors,renderer,camera,scene,sea,immersion,collars,sun,hemi,plankton,updateFlight,updateShips,updateRoom,updateSea,updateFlare,choose,$}){
  // Seconds, eye (metres), unwrapped heading, pitch and vertical field of view.
  const keys=[
    [0,-161,70,142,52,-12,44],[5,-106,55,90,38,-11,44],
    [10,-65,46,60,17,-10,42],[12,-56,43,47,0,-9,51],
    [13.4,-52,40.85,39,-24,-5,67],[14.6,-50,40.77,37.7,70,-9,71],
    [16.7,-40,40.72,37.98,88,-8,70],[17.95,-34.6,40.69,38.2,48,-6,74],
    [18.7,-33,40.69,37.7,0,-4,74],[19.9,-33,42.18,35.45,0,-5,74],
    [21.1,-33,43.65,33.2,0,-13,71],[22,-33,43.69,31.65,0,-7,69],
    [24,-33,43.62,28,0,-5,70],[26,-33,43.67,24.48,0,-4,66],
    [26.95,-33,43.64,23.16,-18,-9,72],[28,-33,43.62,21.45,-8,-5,72],[29.6,-33.32,43.63,19.65,-21,-6,74],
    // Drift past the video rack without stopping or zooming, then clear the hatch.
    [31,-35.51,43.59,19.02,-58,-7,75],[32.2,-36.89,43.56,19.22,-92,-4,73],
    [32.7,-37.36,43.55,19.27,-96,-3,72],[34.45,-38.9,43.56,19.11,-91,-3,69],
    [35.7,-40.02,43.58,19,-90,-2,66],[36.8,-41.2,43.61,19,-90,-1,64],
    [37.65,-42.9,43.7,19,-90,0,60],[39.6,-57,47,21,-170,-19,65],[41,-69,49,33,-259,-30,58],[43,-62,54,40,-302,-28,62],
    [46,-44,61,24,-313,3,52],[49,-31,66,18,-336,9,59],[51,-23,65,18,-373,9,61],[52,-19,64,19,-389,5,60],
    [55,-9,51,43,-385,-28,63],[58,-8,36,54,-351,-22,65],[59.5,-4,34,55,-319,-13,69],
    [61,3,32,49,-312,-7,63],[63,8,31.67,44.42,-317,-8,66],
    [65,12.9,31.47,43.79,-332,-6,55],[68,14,31.42,42.94,-360,-1,45],
    [70,14.22,31.42,42.97,-373,-2,46],[73,19,31.65,44.34,-400,-7,64],
    [76,12,30,50,-435,-16,67],[79,1.4,27.8,41.15,-526,-18,66],
    [81,-.8,27.35,42,-543,-19,62],[83,-4,27.8,46,-630,-32,67],
    [86,-4,19.8,50,-692,-7,64],[89,0,19.78,49.12,-720,-3,65],
    [92,4,19.8,50,-746,-6,61],[95,6,6,57,-730,-8,64],
    [97,4,.75,58,-720,-3,66],[99,3,0,56,-720,0,66],
    [101,2,-.75,53,-720,-4,66],[105,0,-12,36,-720,-12,62],[109,6,-16,24,-723,-8,60],
    [112,10,-14,23,-742,-10,62],[115,12,-14.6,18.7,-784,-5,64],
    [118,10,-17,19,-746,-54,67],[121,9.6,-32,17,-727,-76,68],
    [125,9,-72,15.5,-722,-76,70],[127.5,9.4,-82,15,-717,-30,71],
    [130,11,-77,17,-704,39,72],[133,17,-61,18,-668,58,74],
    [137,36,-39,21,-641,39,74],[140,53,-24,24,-632,51,74],
    [143,64,-15,33,-703,66,78],[146,63,-11,53,-717,60,76],[148,58,-9,62,-706,28,72],
    [150,47,-7,61,-724,12,72],[153,30,-5,55,-724,5,69],[157,21,-.75,53,-718,4,68],[159,26,0,59,-697,0,68],
    [161,32,.75,64,-680,6,68],[164,54,12,70,-703,-6,62],
    [167,72,14,57,-754,-16,58],[171,75,23,48,-791,-10,58],
    [176,71,35,38,-846,-9,62],[179,65,39,30,-898,-12,63],
    [182,56,34,16,-791,-15,67],[185,50,30.3,10,-744,-9,61],
    [187,49,29.4,8.6,-720,0,60],[190,54,31,7,-755,-9,64],
    [194,66,44,14,-690,-59,73],[198,87,24,33,-666,-48,72],
    [202,110,23,42,-676,-20,65],[206,128,21,46,-688,-10,49],
    [211,181,27,62,-699,-12,50],[218,275,34,73,-686,-11,51],
    [223,341,46,89,-734,-15,51],[228,237,75,9,-785,-7,54],
    [233,129,92,-63,-819,3,53],[237,97,94,-71,-862,4,53],
    [240,72,94,-76,-928,2,56],[244,11,91,-119,-958,-14,51],
    [251,-150,70,-61,-1013,-11,48],[258,-192,62,151,-1028,-6,42],
    [260,-191,63,152,-1028,-6,42],[265,-108,84,95,-1039,-20,25],
    [269,-70,126,111,-1056,-39,24],[273,27,161,129,-1085,-43,29],
    [277,150,174,105,-1112,-43,32],[280,209,151,32,-1130,-42,35],
    [284,225,109,-65,-1155,-41,40],[288,207,70,-132,-1190,-38,43],
    [292,184,32,-138,-1210,-24,47],[296,182,24,-139,-1205,-9,53],
    [300,186,23,-138,-1201,4,63],
    [306,201,26,-126,-1202,4,63],
    [310,233,31,-64,-1235,-12,60],[313,254,23,-22,-1251,-40,69],
    [315,256.5,15,-11.5,-1260,-80,80],[316,256.5,11.7,-11.5,-1260,-49,86],
    [318,256.2,8.7,-12.8,-1262,-15,78],[320,255,7.4,-13.7,-1254,-15,74],
    [323,253,6.4,-11,-1234,-13,69],[325,254,7,-9.5,-1278,5,70],
    [327,256.5,9,-11.5,-1260,-21,84],[328.5,256.5,12,-11.5,-1260,-56,86],
    [330,256.5,17,-11.5,-1260,-69,78],[332,263,29,-23,-1230,-28,61],
    [334,265,45,-30,-1196,-4,53],
    [336,258,58,-17,-1174,-3,49],[346,222,74,64,-1154,-8,45],
    [356,157,81,141,-1128,-11,48],[366,72,83,176,-1103,-13,48],
    [376,-21,79,174,-1075,-14,48],[386,-98,75,127,-1044,-15,54],
    [396,-130,72,89,-1026,-15,55],
    [406,-147,68,36,-1004,-13,54],[416,-151,64,-17,-984,-11,53],
    [426,-139,62,-75,-965,-8,56],[436,-111,64,-129,-947,-6,57],
    [446,-61,68,-174,-925,-6,55],[456,10,71,-203,-901,-7,52],
    [466,94,70,-212,-876,-7,49],[476,186,62,-174,-857,-4,49],
    [486,254,46,-118,-835,0,52],[496,283,35,-75,-825,2,55]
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
  // An expanded hull envelope fades direct light just before the refracted
  // sightline hits steel. Independent of playback direction and camera zoom.
  const sunRay=new T.Ray(new T.Vector3(),new T.Vector3(.27,1,-.34).normalize());
  const envelope=new T.Box3();
  function sunlight(eye){
    sunRay.origin.copy(eye);
    let clearance=3;
    for(const bounds of sunBlockers){
      if(!sunRay.intersectsBox(envelope.copy(bounds).expandByScalar(clearance)))continue;
      if(sunRay.intersectsBox(bounds))return 0;
      let low=0;
      for(let i=0;i<8;i++){
        const mid=(low+clearance)*.5;
        if(sunRay.intersectsBox(envelope.copy(bounds).expandByScalar(mid)))clearance=mid;
        else low=mid;
      }
    }
    return T.MathUtils.smoothstep(clearance,0,3);
  }
  // Looking up through the moving surface. The bright refracted sky is
  // confined to Snell's window and attenuated by the water column.
  const underwater=new T.Mesh(new T.PlaneGeometry(1400,1400),new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{seconds:{value:0},tint:{value:fog.color},sun:{value:sunRay.direction},direct:{value:0},weight:{value:0}},
    vertexShader:`varying vec3 world;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`varying vec3 world;
      uniform vec3 tint,sun;
      uniform float seconds,direct,weight;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),f=smoothstep(0.,1.,fract(p));
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
          mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 view=world-cameraPosition;
        float d=length(view);
        vec3 ray=view/d;
        vec2 p=world.xz*vec2(.62,1.3);
        float t=seconds;
        p+=vec2(noise(.57*p+t*.24),noise(.41*p-t*.33))*1.6;
        float w=noise(p+vec2(.41*t,0.))+.48*noise(p*3.2-.47*t)+.24*noise(p*8.+t);
        float window=smoothstep(.55,.83,ray.y+.19*(w-.83));
        float caustic=pow(max(0.,1.-abs(w-.86)*3.),5.);
        float beam=direct*pow(max(0.,dot(ray,sun)),16.);
        vec3 c=vec3(.018,.19,.24)+vec3(.21,.55,.59)*window*(.34+.7*w)
          +vec3(.62,.86,.88)*(beam*.54+.21*caustic);
        vec3 ambient=linearToOutputTexel(vec4(tint,1.)).rgb;
        // Shade only the water surface, so opaque geometry at any distance
        // masks the shafts using the same depth test as the refracted sky.
        vec3 sky=mix(ambient,c,exp(-.038*d)*smoothstep(.03,.42,ray.y));
        if(weight>0.){
          vec2 offset=ray.xz-ray.y*sun.xz/sun.y;
          float radius=length(offset);
          float a=atan(offset.y,offset.x);
          float bands=.5+.23*sin(19.*a+t)+.16*sin(37.*a-1.3*t)+.11*sin(71.*a+t);
          float v=weight*smoothstep(.04,.35,radius)*bands*bands*smoothstep(.03,.59,ray.y)*(1.-smoothstep(.12,1.2,radius));
          sky+=vec3(.28,.76,1.)*v;
        }
        gl_FragColor=vec4(sky,1.);
      }`
  }));
  underwater.rotation.x=Math.PI/2;immersion.add(underwater);
  const abyss=new T.Color(0x01091a);
  const routeEnd=keys[keys.length-1][0];
  const seek=$('seek'),end=+seek.max;
  if(document.documentElement.hasAttribute('data-cover')){
    new ResizeObserver(()=>document.body.style.setProperty('--player-height',$('player').offsetHeight+'px')).observe($('player'));
  }
  const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  $('duration').textContent=clock(end);
  function updateTime(seconds){
    const value=clock(seconds);
    if($('elapsed').textContent===value)return;
    $('elapsed').textContent=value;
    seek.setAttribute('aria-valuetext',value+tr(' de ')+clock(end));
  }
  updateTime(0);
  const hover=$('hoverTime');
  seek.onpointermove=e=>{
    const rect=seek.getBoundingClientRect(),x=T.MathUtils.clamp(e.clientX-rect.left,0,rect.width);
    hover.textContent=clock(end*T.MathUtils.clamp((x-8)/(rect.width-16),0,1));
    hover.style.left=T.MathUtils.clamp(x,24,rect.width-24)+'px';
    hover.hidden=false;
  };
  seek.onpointerleave=seek.onpointercancel=()=>{hover.hidden=true};
  let toothRate=0,feedsReady=!!monitors;
  let active=false,running=false,time=0,t=0,last=null,changed=true,audio,muted=false;
  const tankerHold=2.25;
  const washSound=new Audio('tank.mp3');
  washSound.preload='none';
  function ambience(){
    if(!audio&&!muted&&running&&window.AudioContext){
      const ctx=new AudioContext(),src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
      const master=ctx.createGain();
      ctx.createMediaElementSource(washSound).connect(master);
      master.gain.value=0;master.connect(ctx.destination);
      src.buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
      const a=src.buffer.getChannelData(0);
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      gain.gain.value=0;src.loop=true;src.connect(filter).connect(gain).connect(master);src.start();
      // Rotor pulse shares the wind source and fades as the aircraft spools down.
      const low=ctx.createBiquadFilter(),chop=ctx.createGain(),pulse=ctx.createOscillator(),depth=ctx.createGain();
      low.frequency.value=165;chop.gain.value=depth.gain.value=0;
      src.connect(low).connect(chop).connect(master);
      pulse.connect(depth).connect(chop.gain);pulse.start();
      audio={ctx,filter,gain,surf:seaSound(ctx,src.buffer,master),chop,pulse,depth,master,reel:reelSound(ctx,master),
        supplyHorn:shipHorn(ctx,master,[123,124.1],1.55),
        tankerHorn:shipHorn(ctx,master,[82.4,83.1],tankerHold)};
    }
    if(!audio)return;
    if(running&&audio.ctx.state==='suspended'&&navigator.userActivation?.isActive)audio.ctx.resume();
    const {ctx,filter,gain}=audio,inside=t>=22&&t<38,wet=t>=99&&t<123;
    // Renew after each frame. Web Audio can fade independently if rendering stalls.
    const now=ctx.currentTime,volume=audio.master.gain;
    volume.cancelScheduledValues(now);
    const fade=1-T.MathUtils.smoothstep(time,end-4,end);
    volume.setTargetAtTime(running&&!muted?fade:0,now,.015);
    if(running&&!muted)volume.setTargetAtTime(0,now+.25,.035);
    const audible=running&&!muted;
    const offset=time-314;
    if(audible&&offset>=0&&offset<16){
      if(Math.abs(washSound.currentTime-offset)>.32)washSound.currentTime=offset;
      if(washSound.paused)washSound.play().catch(()=>{});
    }else if(!washSound.paused)washSound.pause();
    audio.supplyHorn(audible?t-130:-1);
    const sinceHorn=t-183,repeatAfter=tankerHold+2;
    audio.tankerHorn(!audible?-1:sinceHorn<repeatAfter?sinceHorn:sinceHorn-repeatAfter);
    audio.reel(running&&!muted?toothRate:0);
    const rpm=1-T.MathUtils.smoothstep(t,12,24)+T.MathUtils.smoothstep(t,218,225)-T.MathUtils.smoothstep(t,257,264);
    const distanceFade=1-.65*T.MathUtils.smoothstep(camera.position.y,95,170);
    const rotor=audible?.32*rpm*distanceFade:0;
    audio.pulse.frequency.setTargetAtTime(17.5*rpm,ctx.currentTime,.12);
    audio.chop.gain.setTargetAtTime(rotor,ctx.currentTime,.12);
    audio.depth.gain.setTargetAtTime(rotor*.72,ctx.currentTime,.12);
    const splash=Math.exp(-Math.min(Math.abs(t-99),Math.abs(t-123))*3);
    filter.frequency.setTargetAtTime((inside?360:wet?170:210+65*Math.sin(t*.83))+splash*1800,ctx.currentTime,.09);
    // Fade only the surface wash as the camera climbs above the decks.
    const seaLevel=.11*(1-.95*T.MathUtils.smoothstep(time,314,316)*(1-T.MathUtils.smoothstep(time,328,330)))*(1-.43*T.MathUtils.smoothstep(camera.position.y,50,94));
    audio.surf(t,audible&&!inside&&!wet?seaLevel:0);
    const ambient=inside?.055:wet?.22:seaLevel*.52;
    gain.gain.setTargetAtTime(audible?ambient+.18*splash:0,ctx.currentTime,.08);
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
    const control=$('play');
    control.dataset.state=time>=end?'replay':running?'pause':'play';
    control.textContent=time>=end?tr('Repetir'):running?tr('Pausar'):tr('Continuar');
    control.title=control.textContent+tr(' (Espaço)');
    ambience();
  }
  $('play').onclick=()=>{if(time>=end){time=0;dolly=target=0}play(!running)};
  let map;
  function showRoute(on){
    if(on&&!map)map=tourMap(T,scene,pose,routeEnd);
    if(map)map.group.visible=on;
    $('routeInfo').hidden=!on;
    $('route').setAttribute('aria-pressed',String(on));
    $('route').classList.toggle('active',on);
    $('route').textContent=on?tr('Voltar à câmera'):tr('Ver trajeto');
    changed=true;
  }
  $('route').onclick=()=>showRoute(!map?.group.visible);
  $('exit').onclick=()=>choose('water');
  const sound=$('sound');
  sound.onclick=()=>{
    muted=!muted;
    sound.classList.toggle('muted',muted);
    sound.title=muted?tr('Ativar som'):tr('Silenciar');
    sound.setAttribute('aria-label',sound.title);
    ambience();
  };
  $('instrument').onchange=()=>{changed=true;$('instrument').blur()};
  function seekTo(seconds,resume){
    dolly=target=0;time=Number(seconds);seek.value=time;updateTime(time);play(resume);
  }
  seek.oninput=()=>seekTo(seek.value,false);
  const jump=$('jump');
  for(const b of document.querySelectorAll('[data-at]')){
    jump.add(new Option(b.textContent,b.dataset.at));
    b.onclick=()=>seekTo(b.dataset.at,true);
  }
  jump.onchange=()=>{
    if(jump.value){seekTo(jump.value,true);jump.value=''}
    jump.blur();
  };
  addEventListener('keydown',e=>{
    if(active&&e.key.toLowerCase()==='t'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat){
      $('route').click();return;
    }
    if(!active||((e.target===$('instrument')||e.target===jump)&&e.key===' ')||![' ','p','P','Escape'].includes(e.key))return;
    e.preventDefault();if(!e.repeat)$(e.key==='Escape'?'exit':'play').click();
  });
  let pan=0,tilt=0,dolly=0,target=0,returnAt=0;
  const chapters=[[0,tr('Aproximação')],[9,tr('Pouso')],[14,tr('Helideque')],[18,tr('Escada')],[22,tr('Corredor')],[26,tr('Sala de controle')],[30,tr('Supervisório')],[32,tr('Painel de vídeo')],[34.5,tr('Saída')],
    [37.65,tr('Helideque')],[45,tr('Comunicações')],[55,tr('Área de carga')],[61,tr('Casa de bombas')],
    [65,tr('Amostragem')],[72,tr('Casa de bombas')],[76,'Riser Balcony'],[84,tr('Baleeira')],
    [95,tr('Linha d’água')],[101,tr('Estrutura submersa')],[111,tr('Inspeção com ROV')],[118,tr('Descida pelos dutos')],[128,tr('Profundezas')],[134,tr('Subida')],[139,tr('Sob o casco')],[150,tr('Superfície')],
    [163,tr('Içamento')],[183,tr('Carretel de proa')],[193,tr('Transferência de óleo · 90 m')],
    [209,tr('Embarcações')],[226,tr('Entardecer')],[232,'Flare'],[247,tr('Rig 02 à noite')],[260,tr('Decolagem')],[268,tr('Voo noturno')],
    [286,tr('Pouso no navio')],[296,tr('Rig 02 ao fundo')],
    [314,tr('Lavagem do tanque')],[331,tr('Entre os navios')],[350,tr('Guindaste à noite')],[381,tr('Vista do heliponto')],
    [416,tr('Volta noturna')],[486,tr('Panorama entre os navios')]];
  return {
    zoom(factor){
      if(map?.group.visible){map.zoom(factor);changed=true;return}
      target=T.MathUtils.clamp(target-Math.log(factor),-1,1);
      returnAt=time+1.5;
      changed=true;
    },
    look(dx,dy){
      if(map?.group.visible){map.orbit(dx,dy);changed=true;return}
      const scale=camera.fov*Math.PI/180/renderer.domElement.clientHeight;
      pan=T.MathUtils.clamp(pan+dx*scale,-Math.PI,Math.PI);
      tilt=T.MathUtils.clamp(tilt+dy*scale,-1,1);
      changed=true;
    },
    start(){pan=tilt=dolly=target=0;active=true;time=0;$('instrument').value='4';document.body.classList.add('touring');camera.near=.045;play(true)},
    stop(){
      immersion.visible=false;scene.background.set(0x7799ab);plankton.material.opacity=.54;plankton.scale.y=1;
      showRoute(false);active=false;play(false);document.body.classList.remove('touring','nightMenu');
      camera.near=.2;camera.fov=42;camera.updateProjectionMatrix();lens.clear();split.clear();updateSea(0);updateShips(0);
    },
    draw(now,dirty,held){
      if(!running&&!changed&&!dirty&&!pan&&!tilt&&dolly===target)return;
      if(running&&time>=returnAt)target=0;
      const dt=last===null?16:Math.max(1,now-last);
      dolly+=(target-dolly)*(1-Math.exp(-dt/(target===0?350:85)));
      if(Math.abs(target-dolly)<.0001)dolly=target;
      if(!held&&last!==null){
        const decay=Math.exp(-.004*(now-last));
        pan*=decay;tilt*=decay;
        if(Math.abs(pan)+Math.abs(tilt)<.0001)pan=tilt=0;
      }
      if(running&&last!==null)time=Math.min(end,time+Math.min(.1,(now-last)/1000));
      document.body.classList.toggle('nightMenu',time>=520&&document.documentElement.hasAttribute('data-cover'));
      if(time>=end)play(false);
      last=now;changed=false;seek.value=time;updateTime(time);
      // Keep the original equipment and sound cues while the extra dive
      // stretches six seconds of deck activity into 42 seconds of tour time.
      t=time-36*T.MathUtils.clamp((time-115)/42,0,1);
      $('chapter').textContent=chapters.filter(([start])=>start<=time).pop()[1];
      const deg=Math.PI/180;
      const [x,y,z,yaw,pitch,fov]=pose(Math.min(time,routeEnd));
      camera.position.set(x,y,z);camera.rotation.set(pitch*deg,-yaw*deg,0,'YXZ');
      camera.fov=Math.min(105,2*Math.atan(Math.tan(fov*deg/2)*Math.max(1,1.48/camera.aspect))/deg);
      camera.updateProjectionMatrix();
      const night=T.MathUtils.smoothstep(t,191,215);
      // Initialise the two CCTV textures before starting the playback clock.
      if(!feedsReady){
        scene.fog=fog;fog.density=0;
        updateFlight(24);updateSea(24,0,0);updateShips(24,0,true);
        updateRoom(24,'4',true);
        feedsReady=true;last=null;
      }
      toothRate=updateShips(t,night,true,time);
      const aircraft=updateFlight(t);
      if(t>224){
        const follow=T.MathUtils.smoothstep(t,224,229)*(1-T.MathUtils.smoothstep(t,257,264));
        const dx=aircraft.x-x,dy=aircraft.y-y,dz=aircraft.z-z;
        const delta=Math.atan2(dx,-dz)-yaw*deg;
        camera.rotation.y-=Math.atan2(Math.sin(delta),Math.cos(delta))*follow;
        camera.rotation.x=T.MathUtils.lerp(pitch*deg,Math.atan2(dy,Math.hypot(dx,dz)),follow);
      }
      updateSea(t,night,T.MathUtils.smoothstep(t,133,186),T.MathUtils.smoothstep(t,270,300),T.MathUtils.smoothstep(t,355,routeEnd-36));updateFlare(t);
      // Apply the viewer's gaze only after placing the fish along the authored path.
      camera.rotation.y+=pan;
      camera.rotation.x=T.MathUtils.clamp(camera.rotation.x+tilt,-1.53,1.53);
      const overview=map?.group.visible;
      if(!overview&&dolly&&(time<311||time>332)){
        // Small steps indoors, longer travel for the wide aerial shots.
        const wide=Math.max(T.MathUtils.smoothstep(t,260,290),
          .52*T.MathUtils.smoothstep(y,48,95),.48*(1-T.MathUtils.smoothstep(t,0,9)));
        const clearance=T.MathUtils.smoothstep(Math.abs(y),.75,4);
        camera.translateZ(-dolly*clearance*(.42+wide*42));
      }
      const eyeHeight=camera.position.y;
      $('instrument').hidden=overview||t<29||t>31;
      if(overview){
        map.frame(camera,renderer.domElement);
        $('routeInfo').querySelector('time').textContent=clock(time);
      }
      const depth=T.MathUtils.smoothstep(-eyeHeight,10,88);
      plankton.position.set(x,-38,z-20);plankton.scale.y=2.45;
      const surface=underwater.material.uniforms;
      surface.direct.value=eyeHeight<1?sunlight(camera.position):0;
      surface.weight.value=surface.direct.value*.135*(1-depth)*T.MathUtils.smoothstep(-eyeHeight,1,9);
      plankton.material.opacity=.54-.36*depth;
      underwater.material.uniforms.seconds.value=time;
      fog.color.set(0x09536b).lerp(abyss,depth);
      function render(wet){
        if(!overview)camera.position.y=wet?Math.min(-.05,eyeHeight):Math.max(.05,eyeHeight);
        sea.visible=!wet;plankton.visible=wet;immersion.visible=wet;
        collars.visible=wet;fog.density=wet?.031:0;scene.fog=fog;scene.background.set(wet?fog.color:0x7799ab);
        hemi.intensity=wet?.88-.79*depth:1.75-1.52*night;sun.intensity=wet?.78-.76*depth:2.5-2.37*night;
        if(!overview&&t>=20&&t<38)updateRoom(t,$('instrument').value);
        // The entrance is behind the eye and the exit is still shut. Restore
        // the exterior for free look, route overview and the opening door.
        const enclosed=!overview&&t>=22.8&&t<35.1&&Math.abs(pan)+Math.abs(tilt)+Math.abs(dolly)<.01;
        if(enclosed)camera.layers.set(1);
        renderer.render(scene, camera);
        if(enclosed)camera.layers.set(0);
        // Wet only the air exposure before compositing the two sides of the wave.
        if(!overview&&!wet&&t>=121&&t<129)lens.show(t-121,camera.aspect);
      }
      if(overview)render(false);
      else if(Math.abs(y)<.75)split.show(t,y/.75,render);
      else render(y<0);
      ambience();
    }
  };
}

// Refract the actual rendered frame through sliding beads, as the lens emerges.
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
      float radius=(.048+.136*r)*(1.-smoothstep(3.+r,5.+3.*r,age));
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
      // Water drains down the lens as the exposed area grows.
      float wash=1.-smoothstep(0.,1.25,age-(3.4-2.8*v.y));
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
      float ripple(float x){
        float i=floor(x),f=smoothstep(0.,1.,fract(x));
        vec2 h=fract(sin(vec2(i,i+1.))*4375.23);
        return mix(h.x,h.y,f)*2.-1.;
      }
      void main(){
        float x=v.x;
        float swell=ripple(5.3*x+.76*t);
        float chop=ripple(13.7*x-1.25*t);
        float fine=ripple(39.*x+1.9*t);
        float d=v.y-.5+height*.64+.012*swell+.005*chop+.0016*fine;
        // Refract the scene through the meniscus, retaining the local water colour.
        float rim=exp(-abs(d)*145.);
        vec2 p=clamp(v+rim*vec2(.003*chop,.009*(2.*smoothstep(-.007,.007,d)-1.)+.002*fine),.001,.999);
        vec3 air=texture2D(above,p).rgb,water=texture2D(below,p).rgb;
        vec3 col=mix(water,air,smoothstep(-.003,.003,d));
        col*=1.-.19*rim;
        float sparkle=smoothstep(.05,.85,chop+.42*fine)*exp(-abs(d-.003)*530.);
        col=mix(col,air*.65+.35,.32*sparkle);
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

// Independent wave trains. The low surge leads the short break and the
// receding foam. Drive envelopes from tour time so scrubbing needs no timers.
function seaSound(ctx,buffer,master){
  function train(side,period,offset){
    const source=ctx.createBufferSource(),pan=ctx.createStereoPanner();
    source.buffer=buffer;source.loop=true;
    source.playbackRate.value=side<0?.83:1.07;
    pan.pan.value=side*.58;pan.connect(master);
    function band(q){
      const filter=ctx.createBiquadFilter(),level=ctx.createGain();
      filter.type='bandpass';filter.Q.value=q;level.gain.value=0;
      source.connect(filter).connect(level).connect(pan);
      return (frequency,volume,now)=>{
        filter.frequency.setTargetAtTime(frequency,now,.09);
        level.gain.setTargetAtTime(volume,now,.065);
      };
    }
    const swell=band(.94),foam=band(.78);
    source.start(0,offset);
    return (t,level,now)=>{
      const cycle=(t+offset+.34*Math.sin(.73*t+side)+.21*Math.sin(.39*t))/period;
      const phase=cycle-Math.floor(cycle);
      const strength=level*(.76+.24*Math.sin(2.37*Math.floor(cycle)+side));
      const surge=Math.sin(Math.PI*phase)**2;
      const age=period*(phase-.41);
      const crest=Math.exp(-Math.abs(age)*(age<0?6:1.42));
      const retreat=Math.exp(-(((age-.88)/.56)**2));
      swell(105+125*surge+85*crest,strength*(.82*surge+.32*crest),now);
      foam(620+1060*crest+230*retreat,strength*(.28*crest+.094*retreat),now);
    };
  }
  const left=train(-1,5.7,.25),right=train(1,7.3,3.1);
  return (t,level)=>{
    const now=ctx.currentTime;
    left(t,level,now);right(t,level,now);
  };
}

// Motor whine, low rumble and short metal impacts. The loop contains 32
// tooth contacts over two seconds at reference speed, with a heavier fourth beat.
function reelSound(ctx,master){
  const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
  const samples=buffer.getChannelData(0),tau=2*Math.PI;
  for(let i=0;i<samples.length;i++){
    const t=i/ctx.sampleRate,beat=Math.floor(16*t),dt=t-beat/16;
    const ring=Math.sin(tau*690*dt)+.45*Math.sin(tau*1260*dt);
    const hit=(beat%4?.28:.46)*Math.exp(-dt*145)*(ring+Math.random()-.5);
    samples[i]=.21*Math.sin(tau*96*t)+.085*Math.sin(tau*192*t)+.045*Math.sin(tau*384*t)+hit;
  }
  const drive=ctx.createBufferSource(),level=ctx.createGain();
  level.gain.value=0;drive.buffer=buffer;drive.loop=true;
  drive.connect(level).connect(master);drive.start();
  let silent=true;
  return rate=>{
    if(silent&&!rate)return;
    silent=!rate;
    const now=ctx.currentTime;
    if(rate)drive.playbackRate.setTargetAtTime(rate/16,now,.07);
    level.gain.setTargetAtTime(.21*Math.min(1,rate/10),now,silent?.012:.09);
  };
}

// Low brass tone with a slightly detuned second pipe. Drive the envelope
// from the tour clock so pausing or seeking never leaves a horn playing.
function shipHorn(ctx,master,frequencies,hold){
  const wave=ctx.createPeriodicWave(new Float32Array(8),
    new Float32Array([0,1,.63,.43,.19,.12,.09,.05]));
  const gain=ctx.createGain();
  gain.gain.value=0;gain.connect(master);
  let pipes=[];
  return age=>{
    const now=ctx.currentTime;
    if(age<0||age>=hold+1.1){
      if(pipes.length){
        gain.gain.setTargetAtTime(0,now,.012);
        for(const pipe of pipes)pipe.stop(now+.08);
        pipes=[];
      }
      return;
    }
    const attack=1-Math.exp(-age*16);
    if(!pipes.length)pipes=frequencies.map(hz=>{
      const pipe=ctx.createOscillator();pipe.setPeriodicWave(wave);
      pipe.frequency.value=hz-3*(1-attack);
      pipe.frequency.setTargetAtTime(hz,now,.085);
      pipe.connect(gain);pipe.start();return pipe;
    });
    const release=Math.exp(-Math.max(0,age-hold)*5.2);
    gain.gain.setTargetAtTime(.112*attack*release,now,.018);
  };
}
