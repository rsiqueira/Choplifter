'use strict';
// Local, synthetic telemetry. Every view reads the same clock and asset registry.
function createHub({T,scene,camera,renderer,choose,$,reduced,updateOps,updateRoom,updateSea,updateFlare,updateShips,animateEquipment,sun,hemi}){
  const ui=$('hub'),desk=$('desk'),V=(...p)=>new T.Vector3(...p),clamp=T.MathUtils.clamp;
  const assets=[7.4,10.7,17.4,20.7].map((x,i)=>({
    id:'P-20'+(i+1),name:'Bomba '+(i+1),point:V(x,31,41.5),eye:V(x+.98,31.84,44.37),
    purpose:'Bomba centrífuga horizontal de processo • OH2. Sucção axial e descarga vertical.',
    manual:'Referência visual • Sulzer OHH. Conjunto ilustrativo com dimensões e leituras simuladas. Motor → acoplamento → eixo → rotor. Nesta simulação, a descarga alimenta o coletor comum. A parada elimina a contribuição desta bomba.',
    metrics:[['Vibração','mm/s',1.8+i*.1,.08],['Mancal','°C',54,1],['Rotação','rpm',1785,4],['Vazão','m³/h',365,3]]
  }));
  assets.push(
    {id:'AM-01',name:'Amostragem',point:V(14,31.45,42),eye:V(13.9,31.67,43.25),purpose:'Ponto de coleta para análise do petróleo.',manual:'A amostra representa o líquido da linha. As leituras são ilustrativas.',metrics:[['Temperatura','°C',41,.3],['Pressão','bar',3.2,.08]]},
    {id:'GR-01',name:'Guindaste',point:V(34,45,36),eye:V(17,56,70),purpose:'Transfere suprimentos entre a plataforma e o navio de apoio.',manual:'A lança sustenta o conjunto de cabos, gancho e carga. O painel acompanha a massa suspensa e o vento.',metrics:[['Carga','t',2.4,.08],['Vento','km/h',18,3]]},
    {id:'RD-01',name:'Radar',point:V(-26,69,5),eye:V(-33,73,19),purpose:'Monitora o tráfego marítimo no entorno da plataforma.',manual:'A antena gira sobre o mastro e alimenta o sistema de visualização da sala de controle.',metrics:[['Rotação','rpm',24,.1],['Alcance','MN',12,0]]},
    {id:'FL-01',name:'Flare',point:V(83,92,-54),eye:V(58,96,-32),purpose:'Queima gases encaminhados ao sistema de tocha.',manual:'A tocha recebe gás do coletor. Os valores do painel são fictícios e não representam limites de operação.',metrics:[['Vazão','kg/h',245,9],['Vento','km/h',18,3]]}
  );
  const hitVolumes=assets.map(({point},i)=>{
    const size=i<4?[2.6,1.4,1.1]:[[.65,1,.45],[8,7,6],[8,9,7],[5,9,5]][i-4];
    return new T.Box3().setFromCenterAndSize(point,V(...size));
  });
  const pins=[],keys=new Set(),ray=new T.Raycaster(),pos=V(),focus=V();
  const starts=[[10.8,31.62,44,0,-.22],[31.5,27.62,42.75,-Math.PI/2,.28],[-55,40.7,37.9,Math.PI/2,-.05],[-33,43.62,22,0,-.06]];
  let mode,index,chat,model,spread,target,yaw,pitch,zoom,last,clock=0,stamp,weather,flow,door,zone;
  function reading(id,n,minutes=0){
    const [, ,base,noise]=assets[id].metrics[n],t=(minutes?0:clock)+60*minutes;
    const shift=id===1?T.MathUtils.smoothstep(minutes,-180,-45):0;
    const value=id===1?T.MathUtils.lerp([1.8,54,1785,365][n],[7.6,78,1785,342][n],shift):base;
    return value+noise*Math.sin(t*(.55+n*.1)+id+n);
  }
  function format(value){return value.toLocaleString('pt-BR',{maximumFractionDigits:1})}
  function measure(id,n,m=0){return format(reading(id,n,m))+' '+assets[id].metrics[n][1]}
  function button(parent,text,action){
    const b=document.createElement('button');b.textContent=text;b.onclick=action;$(parent).append(b);return b;
  }
  assets.forEach((a,i)=>{
    const go=()=>open('asset',i);
    const row=button('assetList',a.id+'  ·  '+a.name,go),status=document.createElement('span');
    const pin=button('pins',a.id,go);pins.push(pin);
    status.textContent=i===1?'▲ Alerta':'● Normal';row.append(status);
    pin.classList.toggle('hot',i===1);row.classList.toggle('hot',i===1);
  });
  function telemetry(){
    const m=+$('past').value,a=assets[index],values=Array.from({length:97},(_,k)=>reading(index,0,k*15-1440));
    const lo=Math.min(...values)-.25,hi=Math.max(...values)+.25;
    $('series').setAttribute('points',values.map((v,k)=>[300*k/96,55-50*(v-lo)/(hi-lo)].join(',')).join(' '));
    $('cursor').setAttribute('d','M'+(300+m*300/1440)+' 0v60');
    $('history').textContent=a.metrics[0][0]+' • 24 h / '+(m?Math.floor(-m/60)+' h '+(-m%60)+' min atrás':'agora');
    $('assetCode').textContent=a.id+'  /  '+(index===1&&m>=-120?'▲ DESVIO':'● NORMAL');
    $('assetCode').classList.toggle('warning',index===1&&m>=-120);
    a.metrics.forEach((metric,n)=>$('stats').children[n].lastChild.textContent=measure(index,n,m));
  }
  $('past').oninput=telemetry;
  function part(i){
    const item=model.parts[i].userData;
    $('partName').textContent=item.name;$('partInfo').textContent=item.text;
    [...$('parts').children].forEach((b,j)=>b.classList.toggle('chosen',i===j));model.select(i);
  }
  function open(view,id=1,withChat=false){
    mode=view;index=id;chat=withChat;stamp=-1;yaw=pitch=0;zoom=1;keys.clear();
    pins.forEach(pin=>pin.hidden=true);
    const walk=mode==='walk',inside=mode==='assembly';
    ui.classList.toggle('walk',walk);ui.dataset.view=mode;
    $('hubTitle').textContent=walk?'Explorar':'Digital Twin';
    $('overview').hidden=mode!=='map';$('assetInfo').hidden=mode!=='asset';
    $('assembly').hidden=!inside;$('hubBar').hidden=inside;
    $('practice').hidden=inside||mode==='asset'&&id!==1;
    $('walkPad').hidden=$('zone').hidden=!walk;desk.hidden=walk;
    $('hint').textContent=walk?'WASD ou setas • arraste para olhar':'Arraste para girar • roda para zoom';
    $('walkBtn').hidden=walk;$('chat').hidden=!chat;
    $('guideBtn').classList.toggle('chosen',chat);
    if(flow)flow.visible=false;
    $('manual').parentElement.open=false;
    $('flow').textContent='Ver fluxo';
    if(walk){
      zone=id;$('zone').selectedIndex=zone;
      const [x,y,z,a,b]=starts[id];pos.set(x,y,z);yaw=a;pitch=b;door=33;$('hatch').disabled=false;$('hatch').textContent='Abrir porta';
    }else if(inside){
      if(!model){
        model=pumpModel(T);
        model.parts.forEach((p,i)=>button('parts',p.userData.name,()=>part(i)));
      }
      spread=reduced.matches?1:0;target=1;part(0);
    }else if(mode==='asset'){
      const a=assets[id];
      $('assetName').textContent=a.name;$('purpose').textContent=a.purpose;$('manual').textContent=a.manual;
      $('inside').hidden=$('flow').hidden=$('pumpSource').hidden=id>=4;$('past').value=0;
      $('stats').replaceChildren();
      a.metrics.forEach(([label])=>{
        const cell=document.createElement('div');cell.textContent=label;cell.append(document.createElement('b'));$('stats').append(cell);
      });
      telemetry();
    }
    desk.scrollTop=0;
  }
  $('walkBtn').onclick=()=>open('walk',0);
  for(const id of ['light','weather'])$(id).onchange=e=>e.target.blur();
  $('zone').onchange=e=>{open('walk',e.target.selectedIndex);e.target.blur()};
  $('mapBtn').onclick=()=>open('map');
  $('inside').onclick=()=>open('assembly',index);
  $('backAsset').onclick=()=>open('asset',index);
  $('practice').onclick=()=>choose('training');
  $('hubExit').onclick=()=>choose('water');
  $('assemble').onclick=()=>{target=target>.5?0:1};
  $('spread').oninput=e=>spread=target=e.target.value/100;
  function showFlow(){
    if(!flow){
      flow=new T.Group();scene.add(flow);
      const path=[V(1.42,-.62,-1),V(1.42,-.62,0),V(1.42,0,0),V(.83,0,0),V(.83,2.15,0),V(.83,2.15,-.85),V(2,2.15,-.85)];
      flow.userData.path=new T.CatmullRomCurve3(path);
      const line=new T.Mesh(new T.TubeGeometry(flow.userData.path,90,.032,8),new T.MeshBasicMaterial({color:0x26ccce,depthTest:false,depthWrite:false,transparent:true,opacity:.7}));
      line.renderOrder=20;flow.add(line);
      const bead=new T.SphereGeometry(.06,10,8),mat=new T.MeshBasicMaterial({color:0xffed89,depthTest:false,depthWrite:false,transparent:true});
      for(let j=0;j<11;j++){const dot=new T.Mesh(bead,mat);dot.renderOrder=21;flow.add(dot)}
    }
    flow.position.copy(assets[index].point);flow.visible=true;
    $('flow').textContent='Ocultar fluxo';
  }
  $('flow').onclick=()=>{
    if(!flow?.visible)return showFlow();
    flow.visible=false;$('flow').textContent='Ver fluxo';
  };
  $('guideBtn').onclick=()=>{
    if(mode==='walk')open('map');
    chat=!chat;$('chat').hidden=!chat;$('guideBtn').classList.toggle('chosen',chat);
    $('reply').textContent='Posso localizar equipamentos, mostrar leituras e explicar a bomba. Experimente “Qual é a vibração da P-202?”';
    desk.scrollTop=0;if(chat)$('query').focus();
  };
  function ask(raw){
    const q=raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[- ]/g,'');
    const found=assets.findIndex(a=>q.includes(a.id.toLowerCase().replace('-',''))||q.includes(a.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f ]/g,'')));
    let id=found>=0?found:mode==='map'?1:index,view='asset',answer,trace=false;
    if(found<0&&id>=4&&q.includes('bomba'))id=1;
    if(/falha|anomalia|errad|alerta|problema|desvio/.test(q)){
      id=1;answer='A P-202 está em alerta. Compare a vibração com o histórico. A causa depende da inspeção.';
    }else if(/dentro|explod|desmont|pecas|rolamento|rotor|eixo|motor/.test(q)&&(id<4||found<0)){
      if(id>=4)id=1;
      view='assembly';answer='Separei os componentes. Selecione uma peça para ver a função dela.';
    }else if(/parar|parada|consequencia|fluxo|caminho/.test(q)&&(id<4||found<0)){
      if(id>=4)id=1;
      trace=true;answer='Na hipótese de parada, o coletor perde a contribuição da '+assets[id].id+' de cerca de '+measure(id,3)+'. O traçado mostra o fluxo local antes da parada.';
    }else if(/mapa|visaogeral|plataforma/.test(q)){view='map';answer='O mapa mostra os oito pontos instrumentados deste exercício.'}
    else if(found>=0||/leitura|temperatura|vibracao|vazao|bomba|pressao|medicao/.test(q)){
      const a=assets[id];answer=a.id+' • '+a.metrics.map(([name],n)=>name+' '+measure(id,n)).join(' · ');
    }else{
      $('reply').textContent='Não reconheci a pergunta. Posso explicar o alerta, localizar o radar ou mostrar a bomba por dentro.';return;
    }
    open(view,id,true);$('reply').textContent=answer;
    if(trace)showFlow();
    if(view==='assembly'){
      const i=model.parts.findIndex(p=>q.includes(p.userData.name.toLowerCase()));
      if(i>=0)part(i);
    }
  }
  $('ask').onsubmit=e=>{e.preventDefault();ask($('query').value);$('query').value='';$('query').blur()};
  for(const b of $('examples').children)b.onclick=()=>ask(b.textContent);
  // Walkable strips follow the two stair flights, deck edges and the CCR aisle.
  function floor(x,z){
    function inside(l,r,a,b){return x>=l&&x<=r&&z>=a&&z<=b}
    if(zone<2){
      if(inside(5.5,22.6,42.54,44.48))return 30;
      if(inside(22.5,30,42.38,43.12))return 30-4*clamp((x-24.6)/5.32,0,1);
      if(inside(30,48,40.15,43.52)||inside(38,48,29,40.2)||inside(44,48,-42,29))return 26;
    }else{
      if(Math.hypot(x+56,z-35)<12||inside(-45,-34.7,31.4,38.62)||inside(-35,-32,37.7,38.62))return 39.09;
      if(inside(-33.8,-32.2,31,37.7))return 42-2.91*clamp((z-33.2)/4.5,0,1);
      if(inside(-33.72,-32.28,18.9,31.1)||inside(-37,-33,18.65,19.58)||inside(door>=36.7?-42.7:-41,-36.9,18.76,19.32))return 42;
    }
  }
  function walkStep(dt){
    const held=(a,b)=>Number(keys.has(a)||keys.has(b));
    const fw=held('w','arrowup')-held('s','arrowdown'),side=held('d','arrowright')-held('a','arrowleft');
    const speed=dt*3.2/Math.max(1,Math.hypot(fw,side));
    const dx=(fw*Math.sin(yaw)+side*Math.cos(yaw))*speed,dz=(side*Math.sin(yaw)-fw*Math.cos(yaw))*speed;
    if(floor(pos.x+dx,pos.z)!=null)pos.x+=dx;
    if(floor(pos.x,pos.z+dz)!=null)pos.z+=dz;
    pos.y=(floor(pos.x,pos.z)??pos.y-1.62)+1.62;
    $('hatch').hidden=zone<2||pos.x>-38.3||pos.z>20||pos.z<18;
    if(door>33&&door<37){
      door=Math.min(37,door+dt*2);$('hatch').textContent=door===37?'Aberta':'Abrindo…';
    }
    if(zone>=2)updateRoom(door,'4');
    camera.position.copy(pos);camera.rotation.set(pitch,-yaw,0,'YXZ');
  }
  $('hatch').onclick=()=>{door=33.6;$('hatch').textContent='Abrindo…';$('hatch').disabled=true};
  const moveKey=e=>e.key.toLowerCase();
  addEventListener('keydown',e=>{
    if(ui.hidden)return;
    if(e.key==='Escape'){choose('water');return}
    if(mode!=='walk'||e.target.tagName==='SELECT'||e.metaKey||e.altKey||e.ctrlKey)return;
    if(['w','s','a','d','arrowup','arrowdown','arrowleft','arrowright'].includes(moveKey(e))){
      e.preventDefault();keys.add(moveKey(e));
    }
  });
  addEventListener('keyup',e=>keys.delete(moveKey(e)));
  addEventListener('blur',()=>keys.clear());
  for(const b of document.querySelectorAll('[data-move]')){
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.move)};
    b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys.delete(b.dataset.move);
  }
  function rain(){
    const drops=new Float32Array(900*6);
    for(let i=0;i<drops.length;i+=6){
      const x=Math.random()*42-21,y=Math.random()*24,z=Math.random()*42-21;
      drops.set([x,y,z,x-.09,y+.51,z],i);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(drops,3));
    const lines=new T.LineSegments(g,new T.LineBasicMaterial({color:0xbde4ff,transparent:true,opacity:.47,depthWrite:false}));
    scene.add(lines);return lines;
  }
  const fog=new T.FogExp2(0x9badbd,0);
  function atmosphere(){
    const climate=$('weather').selectedIndex,light=$('light').selectedIndex;
    const night=light===2?1:0;
    const roof=mode==='asset'&&index<5||mode==='walk'&&(zone>=2&&pos.z<30&&pos.x>-41.7||zone<2&&pos.x<23);
    const cloudy=climate&&!roof;
    fog.color.setHex(night?0x101e31:0x9badbd);
    fog.density=cloudy?(mode==='map'?.004:climate===1?.018:.009):0;
    scene.fog=fog;
    hemi.intensity=(night?.53:1.75)*(cloudy?.78:1);
    sun.intensity=(night?.22:2.5)*(cloudy?.36:1);
    updateSea(clock,night,light===0?0:1,0,0,[0,.95,.8][climate]);updateFlare(clock);updateShips(clock,night);animateEquipment(clock,false);
    updateOps(clock%60,4);
    if(climate===2&&!weather)weather=rain();
    if(weather){
      weather.visible=climate===2&&!roof;
      if(weather.visible){
        weather.position.copy(camera.position);weather.position.y-=12;
        const attr=weather.geometry.attributes.position;
        const delta=(clock*13)%24;
        if(!weather.userData.orig)weather.userData.orig=attr.array.slice();
        for(let i=1;i<attr.array.length;i+=6){
          attr.array[i]=(weather.userData.orig[i]+24-delta)%24;
          attr.array[i+3]=attr.array[i]+.51;
        }
        attr.needsUpdate=true;
      }
    }
  }
  function showPins(w,h,left,top){
    camera.updateMatrixWorld();
    assets.forEach((asset,i)=>{
      const pin=pins[i],cluster=mode==='map'&&i===1;
      pin.hidden=mode==='assembly'||mode==='map'&&i<5&&!cluster||mode==='asset';
      if(pin.hidden)return;
      const p=asset.point.clone(),d=p.distanceTo(camera.position);
      if(mode==='walk'&&(d>16||i>=5)){pin.hidden=true;return}
      p.project(camera);
      const x=(p.x+1)*w/2,y=(1-p.y)*h/2;
      pin.hidden=p.z>1||p.z< -1||x<23||x>left-20||y<70||y>top-18;
      pin.style.left=x+'px';pin.style.top=y+'px';
      pin.textContent=cluster?'▲ P-202':asset.id;
    });
  }
  function draw(now){
    const dt=Math.min(.1,Math.max(0,(now-(last??now))/1000));last=now;
    if(!reduced.matches)clock+=dt;
    const w=innerWidth,h=innerHeight,rect=desk.getBoundingClientRect(),mobile=rect.width>w*.8;
    const walk=mode==='walk',area=walk||mobile?w:rect.left,top=mobile?rect.top:h;
    const inset=mobile&&mode!=='assembly'?108:75;
    const available=Math.max(100,top-(walk?0:inset));
    camera.fov=walk?70:mode==='asset'?58:46;
    camera.setViewOffset(w,h,(w-area)*.5,walk?0:(h-top-inset)*.5,w,h);
    if(mode==='assembly'){
      spread=reduced.matches?target:spread+clamp(target-spread,-dt*.72,dt*.72);
      $('spread').value=spread*100;$('assemble').textContent=target>.5?'Montar':'Separar';
      model.pose(spread,yaw,pitch);
      camera.position.set(0,0,zoom*Math.max(4.4*h/available,(6.45+spread*7.75)*h/area));
      camera.lookAt(0,0,0);renderer.render(model.scene,camera);
    }else{
      if(walk)walkStep(dt);
      else{
        const map=mode==='map',a=assets[index];
        if(map)focus.set(8,43,-8);else focus.copy(a.point);
        const offset=map?V(0,193,132):a.eye.clone().sub(focus);
        const r=offset.length(),az=Math.atan2(offset.x,offset.z)+yaw;
        const el=clamp(Math.asin(offset.y/r)+pitch,map?.15:-1.18,1.52);
        const fit=map?Math.max(1,h/area,h/available*.9):Math.max(1,h/area*.94,h/available*.63);
        if(!map&&index<5){
          camera.fov=2*Math.atan(Math.tan(.506)*fit)*180/Math.PI;camera.updateProjectionMatrix();
        }
        const distance=r*zoom*(map||index>=5?fit:1);
        camera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(distance).add(focus);
        camera.lookAt(focus);
      }
      if(mode==='asset'&&stamp!==Math.floor(clock*2)){stamp=Math.floor(clock*2);telemetry()}
      if(flow?.visible)flow.children.slice(1).forEach((o,i)=>flow.userData.path.getPointAt((i/11+clock*.26)%1,o.position));
      atmosphere();renderer.render(scene,camera);
    }
    showPins(w,h,area,top);
  }
  return {draw,
    start(id){
      clock=0;last=null;camera.near=.045;
      document.body.classList.add('inspecting');ui.hidden=false;
      $('weather').selectedIndex=$('light').selectedIndex=0;
      open(id==='explore'?'walk':'map',id==='explore'?0:1);
    },
    stop(){
      keys.clear();ui.hidden=true;document.body.classList.remove('inspecting');
      if(flow)flow.visible=false;if(weather)weather.visible=false;
      camera.fov=42;camera.near=.2;camera.clearViewOffset();
      updateRoom(37,'4');updateOps(0);updateSea(0);updateShips(0);
    },
    look(dx,dy){
      yaw-=dx*.006;pitch=clamp(pitch+dy*.006,-1.26,1.26);
      if(mode==='asset'&&index<5){yaw=clamp(yaw,-1,1);pitch=clamp(pitch,-.4,.48)}
    },
    zoom(f){zoom=clamp(zoom*f,.44,mode==='asset'&&index<5?1.1:1.6)},
    pick(x,y){
      ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
      if(mode!=='assembly'){
        let distance=mode==='walk'?16:Infinity,nearest=-1;
        hitVolumes.forEach((box,i)=>{
          const pt=ray.ray.intersectBox(box,V());
          if(!pt)return;
          const d=pt.distanceTo(camera.position);
          if(d<distance){distance=d;nearest=i}
        });
        if(nearest>=0&&!(mode==='asset'&&nearest===index))open('asset',nearest);
        return;
      }
      const hit=ray.intersectObjects(model.parts,true)[0];
      if(hit)part(model.parts.indexOf(hit.object.parent));
    }
  };
}
