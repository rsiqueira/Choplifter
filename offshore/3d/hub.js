'use strict';
// Local, synthetic telemetry. Every view reads the same clock and asset registry.
function createHub({T,scene,camera,renderer,choose,$,reduced,updateOps,updateRoom,updateSea,updateFlare,updateShips,animateEquipment,sun,hemi}){
  const ui=$('hub'),desk=$('desk'),V=(...p)=>new T.Vector3(...p),clamp=T.MathUtils.clamp;
  const assets=[7.4,10.7,17.4,20.7].map((x,i)=>({
    id:'P-20'+(i+1),name:tr('Bomba ')+(i+1),point:V(x,31,41.5),eye:V(x+.98,31.84,44.37),
    purpose:tr('Bomba centrífuga horizontal de processo • OH2. Sucção na entrada e descarga na saída.'),
    manual:tr('Referência visual • Sulzer OHH. Conjunto ilustrativo com dimensões e leituras simuladas. Motor → acoplamento → eixo → rotor. Nesta simulação, a descarga alimenta o coletor comum. A parada elimina a contribuição desta bomba.'),
    metrics:[[tr('Vibração RMS'),'mm/s',1.8+i*.1,.08],[tr('Temp. mancal'),'°C',54,1],[tr('Rotação'),'rpm',1785,4],[tr('Vazão'),'m³/h',365,3],[tr('Sucção'),'bar'],[tr('Descarga'),'bar']]
  }));
  assets.push(
    {id:'AM-01',name:tr('Amostragem'),point:V(14,31.45,42),eye:V(13.9,31.67,43.25),purpose:tr('Ponto de coleta para análise do petróleo.'),manual:tr('A amostra representa o líquido da linha. As leituras são ilustrativas.'),metrics:[[tr('Temperatura'),'°C',41,.3],[tr('Pressão'),'bar',3.2,.08]]},
    {id:'GR-01',name:tr('Guindaste'),point:V(48,41,40),eye:V(53,48,99),purpose:tr('Transfere suprimentos entre a plataforma e o navio de apoio.'),manual:tr('A lança sustenta o conjunto de cabos, gancho e carga. O painel acompanha a massa suspensa e o vento.'),metrics:[[tr('Carga'),'t',2.4,0],[tr('Vento'),'km/h',18,0]]},
    {id:'RD-01',name:'Radar',point:V(-26,69,5),eye:V(-33,73,19),purpose:tr('Monitora o tráfego marítimo no entorno da plataforma.'),manual:tr('A antena gira sobre o mastro e alimenta o sistema de visualização da sala de controle.'),metrics:[[tr('Rotação'),'rpm',24,.1],[tr('Alcance'),tr('MN'),12,0]]},
    {id:'FL-01',name:'Flare',point:V(83,92,-54),eye:V(58,96,-32),purpose:tr('Queima gases encaminhados ao sistema de tocha.'),manual:tr('A tocha recebe gás do coletor. Os valores do painel são fictícios e não representam limites de operação.'),metrics:[[tr('Vazão'),'kg/h',245,9],[tr('Vento'),'km/h',18,3]]}
  );
  const hitVolumes=assets.map(({point},i)=>{
    const size=i<4?[2.6,1.4,1.1]:[[.65,1,.45],[8,7,6],[8,9,7],[5,9,5]][i-4];
    return new T.Box3().setFromCenterAndSize(point,V(...size));
  });
  const pins=[],keys=new Set(),ray=new T.Raycaster(),pos=V(),focus=V();
  const starts=[[10.8,31.62,44,0,-.22],[31.5,27.62,42.75,-Math.PI/2,.28],[-55,40.7,37.9,Math.PI/2,-.05],[-33,43.62,22,0,-.06]];
  let mode,index,chat,model,spread,target,yaw,pitch,zoom,last,clock=0,stamp,weather,flow,door,zone;
  let trend=0,live=false,closeup=false;
  // Deterministic samples keep the same past readings as the live window moves.
  function noise(id,t){
    const hash=k=>{const v=Math.sin(k*37.91+id*71.73+1)*7159;return (v-Math.floor(v))*2-1};
    const k=Math.floor(t);
    return T.MathUtils.lerp(hash(k),hash(k+1),T.MathUtils.smoothstep(t-k,0,1));
  }
  function sampleTime(minutes){return minutes?60*minutes:Math.floor(clock*2)/2}
  function reading(id,n,minutes=0,t=sampleTime(minutes)){
    const [, ,base,variation]=assets[id].metrics[n];
    // Earlier lifts vary. The current load and wind match the cabin instruments.
    if(id===5&&t<0)return base+(n?2:.18)*noise(id+n,Math.floor(t/1800));
    if(id>=4)return base+variation*Math.sin(t*(.55+n*.1)+id+n);
    if(n>=4)return pumpPressure(id,n-4,t);
    const shift=id===1?T.MathUtils.smoothstep(t,-10800,-2700):0;
    const normal=id===1?T.MathUtils.lerp(base,[7.6,78,1785,342][n],shift):base;
    const key=17*id+n;
    if(n===0)return normal+(.17+.21*shift)*(.55*noise(key,t*2)+.7*noise(key,t/6)+.32*noise(key,t/90));
    if(n===3)return normal+5*noise(key,t/17)+2*noise(key,t/4)+.6*noise(key,t*2);
    return normal+variation*noise(key,t/(n===1?28:2));
  }
  function format(value){return value.toLocaleString(english?'en-US':'pt-BR',{maximumFractionDigits:1})}
  function measure(id,n,m=0){return format(reading(id,n,m))+' '+assets[id].metrics[n][1]}
  function button(parent,text,action){
    const b=document.createElement('button');b.textContent=text;b.onclick=action;$(parent).append(b);return b;
  }
  assets.forEach((a,i)=>{
    const go=()=>open('asset',i);
    const row=button('assetList',a.id+'  ·  '+a.name,go),status=document.createElement('span');
    const pin=button('pins',a.id,go);pins.push(pin);
    status.textContent=i===1?tr('▲ Alerta'):'● Normal';row.append(status);
    pin.classList.toggle('hot',i===1);row.classList.toggle('hot',i===1);
  });
  function telemetry(){
    const m=+$('past').value,a=assets[index],t=sampleTime(0);
    const [name,unit]=a.metrics[trend];
    const values=live?Array.from({length:121},(_,k)=>reading(index,trend,0,t-60+k*.5)):
      Array.from({length:97},(_,k)=>reading(index,trend,k*15-1440));
    const selected=reading(index,trend,m);
    const pad=index<4?(trend===3?1:.1):.25;
    const lo=Math.min(...values,selected)-pad,hi=Math.max(...values,selected)+pad;
    $('high').textContent=format(hi);$('low').textContent=format(lo);
    $('series').setAttribute('points',values.map((v,k)=>[300*k/(values.length-1),59-58*(v-lo)/(hi-lo)].join(',')).join(' '));
    $('cursor').setAttribute('d','M'+(300+m*300/1440)+' 0v60');
    $('history').textContent=name+' ('+unit+') · '+(live?tr('60 s · ao vivo'):m?Math.floor(-m/60)+' h '+(-m%60)+tr(' min atrás'):'24 h');
    const d=Number(selected.toFixed(1))-Number(values[0].toFixed(1));
    $('trendChange').textContent=(d>0?'↑ +':d<0?'↓ ':'→ ')+format(d)+' '+unit+tr(' desde ')+(live?tr('60 s atrás'):tr('o início das 24 h'));
    analyse(m);
    a.metrics.forEach((metric,n)=>$('stats').children[n].lastChild.textContent=measure(index,n,m));
  }
  function setTrend(n,isLive){
    trend=n;live=isLive;
    $('past').hidden=live;
    if(live)$('past').value=0;
    for(const [key,on] of [['vibration',!trend],['flowRate',trend===3],['live',live],['day',!live]]){
      $(key).classList.toggle('chosen',on);$(key).setAttribute('aria-pressed',on);
    }
    telemetry();
  }
  $('vibration').onclick=()=>setTrend(0,live);
  $('flowRate').onclick=()=>setTrend(3,live);
  $('live').onclick=()=>setTrend(trend,true);
  $('day').onclick=()=>setTrend(trend,false);
  $('past').oninput=()=>setTrend(trend,false);
  const notes=[
    [tr('Velocidade eficaz da vibração medida no mancal. A tendência mostra o nível RMS ao longo do tempo.'),1.5,2.4,tr('Uma elevação persistente pode indicar folga, desgaste ou desalinhamento. A causa exige inspeção.')],
    [tr('O mancal sustenta o eixo. Aqui medimos sua temperatura, que pode subir durante o aquecimento.'),50,60,tr('Após estabilização, calor acima do habitual pode estar ligado à carga, à lubrificação ou ao rolamento. Compare com a vibração.')],
    [tr('Número de voltas do eixo por minuto. A referência depende da velocidade solicitada ao motor.'),1770,1795,tr('Uma queda sem mudança no comando pode acompanhar aumento de carga. Em velocidade variável a referência também muda.')],
    [tr('Volume de líquido que passa pela linha por hora.'),355,375,tr('Uma queda com a mesma rotação pode acompanhar uma restrição ou mudança na demanda. Compare as pressões.')],
    [tr('Pressão antes da bomba, indicada no manômetro esquerdo.'),1.8,2.5,tr('Uma queda pode acompanhar redução do nível de alimentação ou restrição na entrada.')],
    [tr('Pressão após a bomba, indicada no manômetro direito.'),6.2,7.1,tr('A diferença em relação à sucção mostra o aumento de pressão entre os dois pontos. Compare também a vazão.')]
  ];
  const extra=[
    [[tr('Temperatura do líquido no ponto de coleta.'),39,43],[tr('Pressão da linha de amostragem.'),3,3.4]],
    [[tr('Massa estimada da carga suspensa neste içamento.'),2.2,2.6],[tr('Velocidade do vento na área do guindaste.'),15,21]],
    [[tr('Velocidade de giro da antena.'),23,25],[tr('Escala de distância selecionada no radar.'),12,12]],
    [[tr('Vazão de gás enviada à tocha.'),75,95],[tr('Velocidade do vento junto à torre.'),14,20]]
  ];
  // Compare only samples available at the chosen point in simulated history.
  const followUp=[
    tr('Compare a tendência com períodos de carga semelhante e registre mudanças persistentes.'),
    tr('Confira se temperatura e pressão permanecem estáveis durante a coleta.'),
    tr('Compare a carga com o plano de içamento e acompanhe a evolução do vento.'),
    tr('Confira a rotação da antena e a escala de alcance selecionada.'),
    tr('Compare as mudanças de vazão com os eventos do processo e a direção do vento registrada pela equipe.')
  ];
  function analyse(m){
    const a=assets[index],rules=index<4?notes:extra[index-4];
    const flags=rules.map(([,lo,hi],n)=>{
      const value=Number(reading(index,n,m).toFixed(1));
      return value<lo||value>hi;
    });
    const alert=flags.some(Boolean);
    $('assetCode').textContent=a.id+'  /  '+(alert?tr('▲ DESVIO'):'● NORMAL');
    $('assetCode').classList.toggle('warning',alert);
    Array.from($('stats').children).forEach((cell,i)=>cell.classList.toggle('deviation',flags[i]));
    if($('advice').hidden)return;
    $('adviceTime').textContent=m?tr('HISTÓRICO · ')+(-m)+tr(' min atrás'):tr('AO VIVO · SIMULAÇÃO');
    $('adviceStatus').textContent=alert?tr('Leituras fora da referência'):tr('Leituras dentro da referência');
    $('adviceStatus').classList.toggle('warning',alert);
    const before=Math.max(-1440,m-180);
    $('evidence').textContent=a.metrics.map(([name],n)=>{
      const change=before<m&&flags[n]?measure(index,n,before)+' → ':'';
      return name+' '+change+measure(index,n,m);
    }).join('  ·  ');
    $('comparison').textContent=alert&&before<m?tr('Comparação com ')+(m-before)+tr(' min antes.'):'';
    const bearing=index<4&&flags[0]&&flags[1];
    $('risk').textContent=bearing?tr('Vibração e temperatura elevadas juntas podem indicar desgaste. Há risco de parada. A causa depende de inspeção.'):
      alert?tr('O desvio pode afetar a operação. Os dados disponíveis não confirmam a causa.'):
      tr('Nenhum desvio nas variáveis monitoradas. Outros riscos podem existir.');
    $('nextCheck').textContent=bearing?tr('Confirme as medições sob carga semelhante e solicite avaliação da manutenção.'):
      alert?tr('Confirme a leitura e encaminhe o desvio para a equipe responsável.'):followUp[Math.max(0,index-3)];
  }
  $('watch').onclick=()=>{
    const show=$('advice').hidden;
    $('advice').hidden=!show;$('watch').setAttribute('aria-expanded',show);
    if(show){
      analyse(+$('past').value);
      desk.scrollTop+=$('watch').getBoundingClientRect().top-desk.getBoundingClientRect().top-$('deskBack').offsetHeight-22;
    }
  };
  function explain(n,source){
    const [name,unit]=assets[index].metrics[n],m=+$('past').value;
    const [description,min,max,hint]=index<4?notes[n]:extra[index-4][n];
    const v=reading(index,n,m);
    $('meaning').textContent=name;
    $('definition').textContent=description;
    $('snapshot').textContent=measure(index,n,m)+(m?tr(' · histórico'):tr(' · ao abrir'))+
      (v<min||v>max?tr(' · fora da referência'):tr(' · dentro da referência'));
    $('reference').textContent=(index<4?tr('Em regime estável, sob a mesma carga'):tr('Nesta cena'))+tr(' esperamos ')+format(min)+(max===min?'':tr(' a ')+format(max))+' '+unit+'.';
    $('interpretation').textContent=hint||tr('Uma mudança pode refletir outra condição de operação. Compare com a atividade e o histórico.');
    const dialog=$('metricHelp');
    const from=source.getBoundingClientRect();
    if(demo.hidden)dialog.showModal();else dialog.show();
    const to=dialog.getBoundingClientRect();
    if(!reduced.matches){
      const dx=from.left+from.width/2-to.left-to.width/2;
      const dy=from.top+from.height/2-to.top-to.height/2;
      dialog.animate([{opacity:.5,transform:'translate('+dx+'px,'+dy+'px) scale(.06)'},
        {opacity:1,transform:'translate(0,0) scale(1)'}],{duration:460,easing:'cubic-bezier(.18,.74,.22,1)'});
    }
  }
  let selected=0;
  function part(i){
    selected=i;
    const item=model.parts[i].userData;
    $('partName').textContent=item.name;$('partInfo').textContent=item.text;
    [...$('parts').children].forEach((b,j)=>b.classList.toggle('chosen',i===j));model.select(i);
  }
  let gaugeProgress=0,craneStart=0;
  function gauges(on){
    closeup=on;zoom=1;yaw=pitch=0;
    $('gaugeView').textContent=mode==='asset'&&index===5?(on?tr('← Ver guindaste inteiro'):tr('Aproximar cabine')):on?tr('← Ver bomba inteira'):tr('Aproximar manômetros');
    $('gaugeView').setAttribute('aria-pressed',on);
  }
  $('gaugeView').onclick=()=>gauges(!closeup);
  // Keep the host page URL. Back and Forward restore the local inspection.
  const session=Date.now();
  let restoring=false,shortcut;
  function current(){
    return history.state?.rigSession===session?history.state:null;
  }
  function record(view,id){
    if(restoring)return;
    const prev=current();
    // Switching applications replaces the demo, not the gallery behind it.
    if(prev?.view==='ia'&&view!=='ia')return;
    if(prev?.view===view&&prev.id===id)return;
    if(view==='assembly'&&(prev?.view!=='asset'||prev.id!==id))record('asset',id);
    const replace=prev?.view===view&&(view==='walk'||view==='ia');
    history[replace?'replaceState':'pushState']({rigSession:session,view,id,root:prev?.root||view,depth:(current()?.depth||0)+(replace?0:1)},'');
  }
  function toMap(){
    const depth=current()?.depth||0;
    if(depth>1&&['gallery','catalog','map'].includes(current().root))history.go(1-depth);
    else if(ui.hidden)choose('twin');
    else open('map');
  }
  function leave(){
    const depth=current()?.depth;
    choose('water');
    if(depth)history.go(-depth);
  }
  addEventListener('popstate',()=>{
    if(!returning)stopDemo();
    returning=false;
    const state=current();
    if($('metricHelp').open)$('metricHelp').close();
    if(shortcut){
      const target=shortcut;shortcut=null;choose(target);return;
    }
    if(!state){
      if(!ui.hidden||!$('case').hidden)choose('water');
      return;
    }
    restoring=true;
    try{
      if(state.view==='ia')selectApplication(state.id);
      else if(state.view==='training')choose('training');
      else{
        if(ui.hidden)choose('twin');
        open(state.view,state.id);
      }
    }finally{restoring=false}
    if(pendingChapter!==null){
      const i=pendingChapter;pendingChapter=null;startChapter(i);
    }
  });
  function open(view,id=1,withChat=false){
    record(view,id);
    const gallery=view==='gallery'||view==='catalog',ai=!gallery&&current()?.view==='ia';
    $('gallery').hidden=view!=='gallery';
    $('catalog').hidden=view!=='catalog';
    $('mapBtn').hidden=gallery;
    $('advice').hidden=true;$('watch').setAttribute('aria-expanded','false');
    $('agents').hidden=!ai;
    $('guideBtn').hidden=ai||gallery;
    $('deskBack').hidden=ai?view!=='assembly':view!=='asset'&&view!=='assembly';
    $('backAsset').hidden=view!=='assembly';
    $('backMap').hidden=view!=='asset';
    $('mapBtn').textContent=ai?tr('← IA'):view==='map'?tr('Mapa'):tr('← Mapa');
    $('partTag').hidden=true;
    mode=view;index=id;chat=withChat;stamp=-1;yaw=pitch=0;zoom=1;keys.clear();
    gaugeProgress=0;gauges(false);
    if(mode==='asset'&&index===5)craneStart=clock;
    pins.forEach(pin=>pin.hidden=true);
    const walk=mode==='walk',inside=mode==='assembly';
    ui.classList.toggle('walk',walk);ui.dataset.view=mode;
    $('hubTitle').textContent=walk?tr('Explorar'):view==='catalog'?tr('Treinamento'):gallery?tr('IA'):'Digital Twin';
    $('overview').hidden=mode!=='map';$('assetInfo').hidden=mode!=='asset';
    $('assembly').hidden=!inside;$('hubBar').hidden=inside||ai||gallery;
    $('practice').hidden=ai||inside||mode==='asset'&&id!==1;
    $('walkPad').hidden=$('zone').hidden=!walk;desk.hidden=walk||gallery;
    $('hint').textContent=walk?tr('WASD ou setas • arraste para olhar'):tr('Arraste para girar • roda para zoom');
    $('walkBtn').hidden=walk||gallery||ai;$('chat').hidden=!chat;
    $('guideBtn').classList.toggle('chosen',chat);
    $('guideBtn').setAttribute('aria-expanded',chat);
    if(flow)flow.visible=false;
    $('manual').parentElement.open=false;
    $('flow').textContent=tr('Ver fluxo');
    if(walk){
      zone=id;$('zone').selectedIndex=zone;
      const [x,y,z,a,b]=starts[id];pos.set(x,y,z);yaw=a;pitch=b;door=33;$('hatch').disabled=false;$('hatch').textContent=tr('Abrir porta');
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
      a.metrics.forEach(([label],n)=>{
        const cell=document.createElement('div');const help=document.createElement('button');
        help.textContent='?';help.setAttribute('aria-label',tr('Entender ')+label);help.onclick=()=>explain(n,help);
        cell.append(help,label,document.createElement('b'));$('stats').append(cell);
      });
      $('trendTools').hidden=id>=4;
      $('gaugeView').hidden=id>=4&&id!==5;
      setTrend(0,id<4);
    }
    desk.scrollTop=0;
  }
  const helipad=2;
  $('walkBtn').onclick=()=>open('walk',helipad);
  for(const id of ['light','weather'])$(id).onchange=e=>e.target.blur();
  $('zone').onchange=e=>{open('walk',e.target.selectedIndex);e.target.blur()};
  $('backMap').onclick=$('mapBtn').onclick=toMap;
  $('inside').onclick=()=>open('assembly',index);
  $('backAsset').onclick=()=>current()?.view==='ia'?open('asset',index):history.back();
  $('practice').onclick=()=>{
    record('training',1);
    $('caseMap').textContent=current()?.root==='gallery'?tr('← IA'):tr('← Mapa');
    choose('training');
  };
  $('hubExit').onclick=leave;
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
    $('flow').textContent=tr('Ocultar fluxo');
  }
  $('flow').onclick=()=>{
    if(!flow?.visible)return showFlow();
    flow.visible=false;$('flow').textContent=tr('Ver fluxo');
  };
  $('guideBtn').onclick=()=>{
    if(mode==='walk')open('map');
    chat=!chat;$('chat').hidden=!chat;$('guideBtn').classList.toggle('chosen',chat);
    $('guideBtn').setAttribute('aria-expanded',chat);
    $('reply').textContent=tr('Escolha uma pergunta ou use um dos atalhos.');
    desk.scrollTop=0;if(chat)$('query').focus();
  };
  // The select and quick replies share commands, with no free-text inference.
  const commands=[
    [tr('Há falhas?'),()=>{
      open('asset',1,true);
      return tr('A P-202 está em alerta. Compare a vibração com o histórico. A causa depende da inspeção.');
    }],
    [tr('Se a bomba parar?'),id=>{
      open('asset',id,true);showFlow();
      return tr('Uma parada da ')+assets[id].id+tr(' retira cerca de ')+measure(id,3)+tr(' do coletor nesta simulação. O traçado mostra o fluxo antes da parada.');
    }],
    [tr('Mostrar por dentro'),id=>{
      open('assembly',id,true);
      return tr('Separei os componentes da ')+assets[id].id+tr('. Selecione uma peça para ver sua função.');
    }],
    [tr('Ver radar'),()=>{
      open('asset',6,true);
      return 'RD-01 • '+assets[6].metrics.map(([name],n)=>name+' '+measure(6,n)).join(' · ');
    }]
  ];
  // Scripted examples share P-202's simulated sensor history and inspection tools.
  const cards=english?[
    ['Detect changes','Spot unusual patterns before they interrupt operations.'],
    ['Digital Twin Assistant','Ask about an alert and find the equipment in the 3D model.'],
    ['Anticipate failures','Use trends to decide what to inspect first.'],
    ['Simulate scenarios','Estimate how a decision could affect production.'],
    ['Find answers in manuals','Connect technical instructions to the right part.'],
    ['Train teams','Practice decisions and get immediate feedback.']
  ]:[
    ['Detectar mudanças','Perceba padrões incomuns antes que afetem a operação.'],
    ['Assistente do gêmeo digital','Pergunte sobre um alerta e localize o equipamento no modelo 3D.'],
    ['Antecipar falhas','Use tendências para decidir o que inspecionar primeiro.'],
    ['Simular cenários','Estime o impacto de uma decisão sobre a produção.'],
    ['Consultar manuais','Encontre a orientação técnica e veja a peça a que ela se refere.'],
    ['Treinar equipes','Pratique decisões e receba orientação a cada escolha.']
  ];
  let renderGallery,renderCourse;
  const course=english?[
    ['Full exercise','Follow all seven steps and review your four decisions.'],
    ['Read the alert','What does a spike in vibration tell you?'],
    ['Compare readings','Decide whether to request an inspection.'],
    ['Review clearance','Check the simulated work records.'],
    ['Inspect the part','Rotate the 3D model to locate the damage.'],
    ['Watch the replacement','Compare the worn bearing with the new one.'],
    ['Verify the repair','Check the readings under the same load.'],
    ['Review the outcome','See how the team closed the work order.']
  ]:[
    ['Exercício completo','Percorra as sete etapas e reveja suas quatro decisões.'],
    ['Interpretar o alerta','O que o aumento da vibração indica?'],
    ['Comparar leituras','Decida se é hora de solicitar uma inspeção.'],
    ['Conferir a liberação','Confira os registros simulados do serviço.'],
    ['Inspecionar a peça','Gire o modelo 3D para localizar o dano.'],
    ['Observar a troca','Compare o rolamento desgastado com o novo.'],
    ['Verificar o reparo','Avalie as leituras sob a mesma carga.'],
    ['Rever o resultado','Veja como a equipe encerrou a ordem de serviço.']
  ];
  const lessons=course.map(([title,copy],i)=>{
    const tile=button('lessons','',()=>{
      record('training',i-1);
      choose('training');
    });
    const number=document.createElement('small'),heading=document.createElement('b'),text=document.createElement('span');
    number.textContent=i?'0'+i:english?'START':'INICIAR';
    heading.textContent=title;text.textContent=copy;
    tile.append(document.createElement('i'),number,heading,text);
    return tile;
  });
  const icons=[
    'M2 12h5l3-8 4 16 3-8h5',
    'M4 4h16v13H9l-5 4z M8 9h8 M8 13h5',
    'M12 3 2 20h20z M12 9v4 M12 16v.1',
    'M3 20h18 M5 16v-3 M11 16V9 M17 16V5 M14 5h3v3',
    'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    'M2 9 12 4l10 5-10 5z M6 11v6q6 5 12 0v-6 M22 9v8'
  ];
  const tiles=cards.map(([title,copy],i)=>{
    const select=()=>selectApplication(i);
    const tile=button('agentChoices','',select),tab=button('appTabs','',select);
    tab.title=title;tab.setAttribute('aria-label',title);
    tab.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[i]}"/></svg><span></span>`;
    tab.lastElementChild.textContent=title;
    const heading=document.createElement('b'),summary=document.createElement('span');
    heading.textContent=title;summary.textContent=copy;
    tile.append(document.createElement('i'),heading,summary);
    return tile;
  });

  // Proposed production components. The browser exercises below are scripted.
  const modules=english?[
    [
      ['Sensor history','Collect readings with the load and operating mode of each machine.'],
      ['Anomaly detection','A time-series model learns the normal range for each operating mode.'],
      ['Alert routing','Group persistent deviations and send the trend to the team responsible.']
    ],[
      ['Digital twin','Link each 3D object to its equipment ID, live readings and open alerts.'],
      ['Language model','Translate a question into a permitted query against the twin.'],
      ['Answer in context','Highlight the equipment and show the readings and time behind the answer.']
    ],[
      ['Maintenance history','Match vibration and temperature trends to failures, inspections and repairs.'],
      ['Risk model','With enough confirmed failures, train a classifier to estimate risk over a chosen period.'],
      ['Inspection planning','Rank equipment by risk and impact. Check the maintenance guide before assigning work.']
    ],[
      ['Operating conditions','Read current flow, pump capacity and how equipment connects to the header.'],
      ['Process simulation','Compare normal operation with a shutdown. A forecasting model can supply expected demand.'],
      ['Impact estimate','Show the delivery difference and the assumptions about backup capacity.']
    ],[
      ['Knowledge base','Index approved manuals by model, revision and part number.'],
      ['Document search','Retrieve relevant passages by meaning and part ID. A language model summarizes them.'],
      ['Source and part','Cite the manual and page, then highlight the component in the 3D model.']
    ],[
      ['Scenario library','Build exercises from past incidents and procedures approved by instructors.'],
      ['Decision simulator','Branch the scenario after each choice and check it against the assessment criteria.'],
      ['AI tutor','Explain missed steps using the procedure and suggest what to practice next.']
    ]
  ]:[
    [
      ['Histórico de sensores','Associe as leituras à carga e ao modo de operação de cada máquina.'],
      ['Detecção de anomalias','Um modelo de séries temporais aprende a faixa normal de cada modo de operação.'],
      ['Envio de alertas','Agrupe desvios persistentes e envie a tendência à equipe responsável.']
    ],[
      ['Gêmeo digital','Ligue cada objeto 3D ao código do equipamento, às leituras atuais e aos alertas em aberto.'],
      ['Modelo de linguagem','Converta a pergunta em uma consulta aos dados do gêmeo que a pessoa pode acessar.'],
      ['Resposta no modelo','Destaque o equipamento e mostre as leituras e os horários que sustentam a resposta.']
    ],[
      ['Histórico de manutenção','Relacione vibração e temperatura a falhas, inspeções e reparos de cada equipamento.'],
      ['Modelo de risco','Com falhas confirmadas suficientes, treine um classificador para estimar o risco em um período definido.'],
      ['Plano de inspeção','Priorize por risco e impacto. Consulte o manual de manutenção antes de atribuir o serviço.']
    ],[
      ['Condições de operação','Reúna vazão atual, capacidade das bombas e conexões ao coletor.'],
      ['Simulação do processo','Compare a operação normal com uma parada. Um modelo de previsão pode estimar a demanda.'],
      ['Estimativa de impacto','Mostre a diferença no volume entregue e as premissas sobre a capacidade de reserva.']
    ],[
      ['Base de conhecimento','Organize os manuais aprovados por modelo, revisão e código da peça.'],
      ['Busca em documentos','Busque trechos pelo sentido da pergunta e pelo código da peça. Um modelo de linguagem resume o conteúdo.'],
      ['Fonte e componente','Indique manual e página e destaque a peça correspondente no modelo 3D.']
    ],[
      ['Biblioteca de cenários','Crie exercícios com incidentes passados e procedimentos aprovados pelos instrutores.'],
      ['Simulador de decisões','Adapte o cenário a cada escolha e avalie a resposta com critérios definidos pela equipe.'],
      ['Tutor de IA','Explique as etapas esquecidas com base no procedimento e sugira o que praticar em seguida.']
    ]
  ];
  const applications=[
    [tr('Alerta automático'),tr('Vibração acima do habitual'),
      ()=>english?`P-202 vibration rose from ${measure(1,0,-180)} to ${measure(1,0)} in three hours. The bearing also heated up. The agent flags the change for investigation.`:`A vibração da P-202 passou de ${measure(1,0,-180)} para ${measure(1,0)} em três horas. O mancal também aqueceu. O agente sinaliza a mudança para a equipe investigar.`,
      ()=>{open('asset',1);setTrend(0,false)},
      tr('Em um centro de dados, um agente pode detectar aquecimento anormal nos servidores.')],
    [tr('Consulta operacional'),tr('Onde há um alerta?'),
      ()=>tr('O assistente localiza a Bomba 2 no modelo e reúne as leituras que motivaram o alerta. Experimente as perguntas prontas.'),
      ()=>$('examples').children[0].click(),
      tr('Em um armazém, a equipe pode perguntar quais esteiras estão paradas.')],
    [tr('Manutenção preditiva'),tr('Vale antecipar a inspeção?'),
      ()=>english?`Bearing temperature rose from ${measure(1,1,-180)} to ${measure(1,1)}. Rising vibration makes the bearing a priority for inspection. The cause and time to failure are unknown.`:`O mancal passou de ${measure(1,1,-180)} para ${measure(1,1)}. A alta da vibração indica que vale inspecionar o rolamento. A causa e o prazo até uma falha são desconhecidos.`,
      ()=>{open('assembly',1);part(3)},
      tr('Na mineração, o histórico dos motores pode ajudar a programar inspeções de britadores.')],
    [tr('Simulação de impacto'),tr('E se a bomba parar por 4 horas?'),
      ()=>english?`At ${measure(1,3)}, stopping this pump for four hours would reduce delivery to the header by about ${format(Math.round(reading(1,3)*4))} m³, assuming constant flow and no compensation by other pumps.`:`Com a vazão atual de ${measure(1,3)}, a bomba deixaria de enviar cerca de ${format(Math.round(reading(1,3)*4))} m³ ao coletor em 4 horas, se a vazão permanecesse constante e nenhuma outra bomba compensasse a parada.`,
      ()=>{open('asset',1);setTrend(3,true);showFlow()},
      tr('Em uma fábrica, a equipe pode estimar o efeito da parada de uma linha na produção.')],
    [tr('Consulta técnica'),tr('Como o motor gira o rotor?'),
      ()=>tr('O acoplamento transmite o movimento do motor ao eixo da bomba. A vista explodida mostra onde a peça fica. O exemplo usa a ficha técnica ilustrativa do modelo.'),
      ()=>{open('assembly',1);part(1)},
      tr('Em um edifício, o assistente pode localizar uma peça no manual do elevador.')],
    [tr('Instrutor virtual'),tr('O alerta já indica qual peça trocar?'),
      ()=>tr('No exercício, você interpreta o alerta e escolhe o que investigar. O instrutor explica cada resposta e indica o que revisar no final.'),
      ()=>$('practice').click(),
      tr('Na indústria de alimentos, a equipe pode praticar a resposta a um desvio na refrigeração.')]
  ];
  const agents=$('agents');
  function mountApplications(top){
    $(top).append(agents);
    agents.hidden=false;
  }
  function selectApplication(i){
    record('ia',i);
    if(ui.hidden)choose('ia');
    mountApplications('hubTop');
    for(const [n,tab] of [...$('appTabs').children].entries())tab.setAttribute('aria-pressed',n===i);
    $('brief').open=innerHeight>525;
    $('aiTitle').textContent=cards[i][0];
    const [type,title,describe,act,other]=applications[i];
    $('proposal').textContent=english?'PROPOSED MODULES':'MÓDULOS PROPOSTOS';
    $('modules').replaceChildren(...modules[i].map(([name,description])=>{
      const block=document.createElement('div'),heading=document.createElement('h3'),copy=document.createElement('p');
      heading.textContent=name;copy.textContent=description;
      block.append(heading,copy);return block;
    }));
    $('briefBody').scrollTop=0;
    $('agentType').textContent=(english?'SIMULATION · ':'SIMULAÇÃO · ')+type.toUpperCase();
    $('agentTitle').textContent=title;
    $('agentText').textContent=describe();
    $('agentOther').textContent=other;
    $('agentChart').toggleAttribute('hidden',i!==0);
    if(i===0)$('agentLine').setAttribute('points',Array.from({length:97},(_,k)=>
      [k*3,34-reading(1,0,k*15-1440)*3.8].join(',')).join(' '));
    act();
    if(!$('case').hidden)mountApplications('caseTop');
    if(!restoring)$('appTabs').children[i].focus({preventScroll:true});
  }

  function ask(){
    const command=commands[$('query').selectedIndex-1];
    if(!command)return;
    $('reply').textContent=command[1](mode==='map'||index>=4?1:index);
    $('query').selectedIndex=0;$('query').blur();
  }
  $('ask').onsubmit=e=>{e.preventDefault();ask()};
  commands.forEach(([text],i)=>{
    $('query').add(new Option(text,text));
    button('examples',text,()=>{$('query').selectedIndex=i+1;ask()});
  });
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
      door=Math.min(37,door+dt*2);$('hatch').textContent=door===37?tr('Aberta'):tr('Abrindo…');
    }
    if(zone>=2)updateRoom(door,'4');
    camera.position.copy(pos);camera.rotation.set(pitch,-yaw,0,'YXZ');
  }
  $('hatch').onclick=()=>{door=33.6;$('hatch').textContent=tr('Abrindo…');$('hatch').disabled=true};
  const moveKey=e=>e.key.toLowerCase();
  addEventListener('keydown',e=>{
    if(ui.hidden)return;
    if($('metricHelp').open)return;
    if(e.key==='Escape'){
      if(chat)$('guideBtn').click();
      else if(closeup)gauges(false);
      else if(mode==='assembly')$('backAsset').click();
      else if(mode==='asset'||mode==='walk'&&current()?.root==='map')toMap();
      else leave();
      return;
    }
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
    updateSea(clock,night,light===0?0:1,0,0,[0,.95,.8][climate]);updateFlare(clock);updateShips(clock,night);animateEquipment(clock,false,mode==='asset'&&index===5?(reduced.matches?13:5+clock-craneStart):0);
    const sample=mode==='asset'&&+$('past').value?sampleTime(+$('past').value):clock;
    updateOps(clock%60,4,sample);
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
  // One clock drives the explanatory overlay, scroll position and cursor.
  const demo=$('demo'),caption=$('caption'),pointer=$('demoPointer');
  const rows=[...$('assetList').children];
  let nextStep=0,returning=false,elapsed=0,highlight,captionKey,clickAge,px,py;
  const introSeconds=16;
  // Seconds relative to the first map caption. Land just before the corresponding click.
  const chapters=[[-introSeconds,tr('Introdução')],[0,tr('Mapa')],[9.5,tr('Bomba 2')],[16.2,tr('Manômetros')],
    [25,tr('Mancal')],[38,tr('Vista explodida')],[61,tr('Montagem')],[77,tr('Guindaste')],[85,tr('Cabine')],[97,tr('IA')],[118,tr('Treinamento')]];
  const trainingStart=chapters.at(-1)[0];
  const trainingDelays=[[9,5],[7,5],[6,2,2,5],[7,5],[5],[7,5],[10]];
  const sum=times=>times.reduce((a,b)=>a+b,0);
  const duration=introSeconds+trainingStart+sum(trainingDelays.flat());
  const formatTime=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const progress=$('demoProgress'),jump=$('demoJump');
  progress.max=duration;
  let paused=false,pendingChapter=null,activeChapter=-1,previousSecond=-1;
  function updateBar(t){
    const seconds=clamp(t+introSeconds,0,duration);
    progress.value=seconds;
    if(previousSecond!==Math.floor(seconds)){
      previousSecond=Math.floor(seconds);
      $('demoTime').textContent=formatTime(seconds)+' / '+formatTime(duration);
    }
    const i=chapters.findLastIndex(([at])=>at<=t);
    if(i===activeChapter||i<0)return;
    activeChapter=i;jump.selectedIndex=i;
    $('demoCurrent').textContent=chapters[i][1];
    Array.from($('demoSteps').children).forEach((b,j)=>{
      if(i===j)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
    });
  }
  function pauseDemo(value){
    paused=value;$('demoPause').textContent=value?tr('Retomar'):tr('Pausar');
  }
  $('demoPause').onclick=()=>pauseDemo(!paused);
  function startChapter(i){
    beginDemo();
    const at=chapters[i][0];
    elapsed=at;
    nextStep=steps.findIndex(([time])=>time>=at);
    if(at>=85)open('asset',5);
    else if(at>=61){open('assembly',1);spread=1}
    else if(at>=16.2)open('asset',1);
    if(at===trainingStart){
      $('case').append(demo);$('practice').click();
    }
    updateBar(at);
  }
  function goChapter(i){
    if(pendingChapter!==null)return;
    pointAt(null);
    if($('metricHelp').open)$('metricHelp').close();
    // Return through the existing history entry, so manual Back still reaches the map.
    const state=current();
    if(state?.root==='map'&&state.depth>1){
      pendingChapter=i;returning=true;paused=true;toMap();
    }else{
      open('map');startChapter(i);
    }
  }
  chapters.forEach(([at,label],i)=>{
    button('demoSteps',label,()=>goChapter(i));
    jump.add(new Option(label,String(i)));
  });
  jump.onchange=()=>{goChapter(jump.selectedIndex);jump.blur()};
  function pointAt(el){
    if(highlight===el)return;
    highlight?.classList.remove('demoFocus');
    highlight=el;
    highlight?.classList.add('demoFocus');
  }
  function stopDemo(){
    demo.hidden=true;paused=false;pointAt(null);
    if(!ui.contains(demo))ui.append(demo);
  }
  function beginDemo(){
    nextStep=0;returning=false;caseStage=-1;lastCaseTick=null;$('skipDemo').textContent=tr('Pular demonstração');
    pauseDemo(false);elapsed=-introSeconds;activeChapter=-1;updateBar(elapsed);highlight=captionKey=null;clickAge=1;
    px=innerWidth*.49;py=innerHeight*.52;
    demo.hidden=false;pointer.toggleAttribute('hidden',true);
  }
  $('skipDemo').onclick=stopDemo;
  $('replayDemo').onclick=()=>{open('map');beginDemo()};
  function interrupt(e){
    if(demo.hidden||$('demoBar').contains(e.target)||e.target===$('skipDemo')||e.key==='?')return;
    stopDemo();
  }
  for(const event of ['pointerdown','wheel','keydown'])addEventListener(event,interrupt,true);
  function explainStep(title,body,target,rect,mobile){
    if(captionKey!==title||$('captionBody').textContent!==body){
      captionKey=title;
      $('captionTitle').textContent=title;
      $('captionBody').textContent=body;
    }
    const w=caption.offsetWidth,h=caption.offsetHeight;
    $('demoArrow').style.display=target?'':'none';
    const aim=(target||desk).getBoundingClientRect();
    const endY=clamp(aim.top+aim.height/2,rect.top+14,rect.bottom-14);
    if(mobile){
      const x=Math.max(8,(innerWidth-w)/2),y=mode==='map'?Math.max(66,rect.top-h-44):62;
      caption.style.left=x+'px';caption.style.top=y+'px';
      $('demoArrow').style.display=mode==='map'?'':'none';
      $('demoLine').setAttribute('d','M'+(x+w*.65)+' '+(y+h)+' L'+(x+w*.65)+' '+(rect.top-6));
    }else{
      const x=Math.max(8,rect.left-w-Math.min(136,innerWidth*.095));
      const y=68;
      caption.style.left=x+'px';caption.style.top=y+'px';
      $('demoLine').setAttribute('d','M'+(x+w)+' '+(y+h*.5)+' L'+(rect.left-6)+' '+endY);
    }
  }
  // The list is scanned first. Times below are seconds from the map opening.
  const steps=[
    [9.5,()=>rows[1]],
    [16.2,()=>$('gaugeView')],
    [22,()=>$('gaugeView')],
    [26,()=>$('stats').children[1].querySelector('button')],
    [35,()=>$('metricHelp').querySelector('button')],
    [38,()=>$('inside')],
    ...Array.from({length:7},(_,i)=>[40+3*i,()=>$('parts').children[i]]),
    [61,()=>$('assemble')],
    [65,()=>$('backAsset')],
    [67,()=>$('watch')],
    [73,()=>$('backMap')],
    [77,()=>rows[5]],
    [85,()=>$('gaugeView')],
    [92,()=>$('gaugeView')],
    [97,()=>$('guideBtn')],
    [101,()=>$('examples').children[0]],
    [107,()=>$('examples').children[1]],
    [114,()=>$('guideBtn')],
    [118,()=>$('practice')]
  ];
  function demonstrate(dt,rect,mobile){
    elapsed+=dt;clickAge+=dt;updateBar(elapsed);
    caption.classList.toggle('intro',elapsed<0);
    $('demoUses').hidden=elapsed>=0;
    let dest=null;
    const step=steps[nextStep];
    if(elapsed<0){
      explainStep(tr('O que é um gêmeo digital?'), tr('É um modelo virtual de um equipamento ou processo real, atualizado com dados de sensores. Veja três aplicações.'),null,rect,mobile);
      pointer.toggleAttribute('hidden',true);
      return;
    }
    if(elapsed>112){
      explainStep(tr('Duplique o cenário para treinar'),tr('Pratique decisões sobre a P-202 em uma simulação, sem interferir na operação real.'),null,rect,mobile);
    }else if(elapsed>96){
      explainStep(tr('Assistente de IA simulado'),elapsed>105?tr('O que muda se a bomba parar? Veja a resposta e o caminho do fluido.'):tr('O assistente localiza o alerta da P-202 a partir de uma pergunta pronta.'),null,rect,mobile);
    }else if(elapsed>76.99&&mode==='asset'){
      explainStep(closeup?tr('Cabine do guindaste'):tr('Içamento de suprimentos'),closeup?tr('Veja o painel de carga e vento e os comandos do operador.'):tr('Observe a carga saindo do navio de apoio e acompanhe o vento e o peso no painel.'),null,rect,mobile);
    }else if(elapsed>72.99&&mode==='map'){
      explainStep(tr('Outros ativos'),tr('O mesmo mapa reúne equipamentos de diferentes áreas da plataforma.'),rows[5],rect,mobile);
    }else if(mode==='map'){
      const row=Math.floor((elapsed-1.6)/.72);
      if(row>=0)dest=rows[row<rows.length?row:1];
      if(row<rows.length)explainStep(tr('Sistemas e equipamentos monitorados'),tr('Nesta plataforma, o mapa reúne oito ativos. As leituras de sensores são simuladas para a demonstração.'), $('overview').querySelector('h2'),rect,mobile);
      else explainStep(tr('Alerta na Bomba 2'),tr('A vibração da P-202 aumentou. Vamos conferir as leituras.'),rows[1],rect,mobile);
    }else if(mode==='assembly'){
      yaw=.26*Math.sin((elapsed-38)*.26);
      explainStep(tr('Detalhes técnicos internos'),tr('A vista explodida mostra onde cada peça fica e qual é a sua função.'), $('partName'),rect,mobile);
    }else if(elapsed>=67){
      explainStep(tr('Acompanhar com IA'),tr('O agente compara dados do equipamento, aponta possíveis riscos e sugere o que verificar. A equipe avalia o parecer simulado.'), $('adviceStatus'),rect,mobile);
    }else if(elapsed>64.9){
      explainStep(tr('Do alerta à inspeção'),tr('O histórico ajuda a identificar mudanças. A vista interna ajuda a equipe a planejar a inspeção e treinar antes de ir a campo.'), $('assetName'),rect,mobile);
    }else if(elapsed<16.2){
      explainStep(tr('Acompanhamento remoto'),tr('Veja as leituras dos sensores em tempo real e compare com o histórico do equipamento.'), $('assetName'),rect,mobile);
    }else if(elapsed<22){
      explainStep(tr('Pressão de entrada e saída'),tr('Sucção à esquerda, descarga à direita. A escala indica a pressão em bar.'),null,rect,mobile);
    }else if(elapsed<35){
      explainStep(tr('Entenda cada indicador'),tr('O botão ? explica a leitura e a compara com a referência da simulação.'),null,rect,mobile);
    }else{
      explainStep(tr('Por dentro da bomba'),tr('Vamos separar as peças para entender o conjunto.'),null,rect,mobile);
    }
    if(step&&elapsed>=step[0]-1.25)dest=step[1]();
    if(dest&&dest!==$('guideBtn')&&dest.closest('#desk')){
      let r=dest.getBoundingClientRect();
      const top=rect.top+($('deskBack').hidden?12:$('deskBack').offsetHeight+16);
      const adjust=r.bottom>rect.bottom-12?r.bottom-rect.bottom+12:Math.min(0,r.top-top);
      if(adjust){desk.scrollTop+=adjust;r=dest.getBoundingClientRect()}
      const f=1-Math.exp(-dt*9);
      px+=(r.left+r.width*.62-px)*f;py+=(r.top+r.height*.5-py)*f;
      pointAt(dest);
    }
    if(dest===$('guideBtn')){
      const r=dest.getBoundingClientRect(),f=1-Math.exp(-dt*9);
      px+=(r.left+r.width*.5-px)*f;py+=(r.top+r.height*.5-py)*f;pointAt(dest);
    }
    if(step&&elapsed>=step[0]){
      nextStep++;
      if(dest===$('backAsset')||dest===$('backMap'))returning=true;
      if(dest===$('practice'))$('case').append(demo);
      dest.click();clickAge=0;pointAt(null);dest=null;
    }
    pointer.toggleAttribute('hidden',(!dest&&clickAge>.35)||$('metricHelp').open);
    pointer.style.transform='translate('+px+'px,'+py+'px) scale('+(clickAge<.2?.72:1)+')';
  }
  // The guided exercise only presses controls that the exercise has enabled.
  let lastCaseTick=null,caseStage=-1,caseAction=0,caseAge=0;
  function guideTraining(now,stage,answer){
    if(demo.hidden||ui.contains(demo))return;
    const panel=$('case').querySelector('aside'),rect=panel.getBoundingClientRect();
    const dt=paused?0:Math.min(.1,(now-(lastCaseTick??now))/1000);
    lastCaseTick=now;clickAge+=dt;
    if(caseStage!==stage){
      caption.classList.remove('intro');$('demoUses').hidden=true;
      caseStage=stage;caseAction=0;caseAge=0;pointAt(null);
      const titles=[tr('Treinamento com simulação de equipamento em operação'),tr('Comparação com o histórico'),tr('Parada simulada'),tr('Inspeção do componente'),tr('Troca simulada'),tr('Validação do resultado'),tr('Do monitoramento ao treinamento')];
      const copy=[tr('O participante interpreta os dados e escolhe uma resposta.'),tr('O exercício dá retorno após cada escolha.'),tr('O exercício exige a confirmação dos registros simulados.'),tr('Reconheça a peça a partir da representação em 3D.'),tr('A animação mostra a substituição do rolamento.'),tr('Compare as leituras antes e depois do reparo.'),tr('Em qualquer setor, a equipe pode praticar decisões com os dados, modelos e procedimentos da sua operação.')];
      $('captionTitle').textContent=titles[stage];$('captionBody').textContent=copy[stage];
      $('demoArrow').style.display='none';
      caption.style.left=Math.max(8,(rect.width>innerWidth*.8?innerWidth:rect.left)*.5-caption.offsetWidth*.5)+'px';
      caption.style.top='62px';
    }
    caseAge+=dt;
    const records=$('permits').querySelectorAll('input');
    const delay=trainingDelays[stage][caseAction];
    updateBar(trainingStart+sum(trainingDelays.slice(0,stage).flat())+sum(trainingDelays[stage].slice(0,caseAction))+Math.min(caseAge,delay));
    let dest=$('caseNext');
    if(stage===6){
      $('skipDemo').textContent=tr('Concluir');
      if(caseAge>=delay)stopDemo();
      return;
    }
    if(stage===2&&caseAction<3){
      dest=records[caseAction];
    }else if(answer!==undefined&&!caseAction){
      dest=$('choices').children[answer];
    }
    if(!dest||dest.disabled||caseAge<delay-1.5){
      pointer.toggleAttribute('hidden',clickAge>.35);return;
    }
    const el=dest.closest('label')||dest;
    pointAt(el);
    const r=el.getBoundingClientRect();
    if(r.bottom>rect.bottom-12)panel.scrollTop+=r.bottom-rect.bottom+12;
    else if(r.top<rect.top+12)panel.scrollTop+=r.top-rect.top-12;
    const hit=dest.getBoundingClientRect(),f=1-Math.exp(-dt*8);
    px+=(hit.left+hit.width/2-px)*f;py+=(hit.top+hit.height/2-py)*f;
    pointer.toggleAttribute('hidden',false);
    pointer.style.transform='translate('+px+'px,'+py+'px)';
    if(caseAge>=delay){
      pointAt(null);caseAge=0;caseAction++;clickAge=0;dest.click();
    }
  }
  function draw(now){
    const dt=paused?0:Math.min(.1,Math.max(0,(now-(last??now))/1000));last=now;
    if(mode==='catalog'){
      renderCourse??=createCardGallery(T,renderer,reduced,lessons.length,trainingModels);
      renderCourse(now,lessons);
      return;
    }
    if(mode==='gallery'){
      renderGallery??=createCardGallery(T,renderer,reduced,tiles.length,aiModels);
      renderGallery(now,tiles);
      return;
    }
    if(!reduced.matches)clock+=dt;
    const w=innerWidth,h=innerHeight,rect=desk.getBoundingClientRect(),mobile=rect.width>w*.8;
    if(!demo.hidden){demonstrate(dt,rect,mobile);if(ui.hidden)return}
    const walk=mode==='walk',area=walk||mobile?w:rect.left,top=mobile?rect.top:h-(demo.hidden?0:60);
    const ai=!agents.hidden;
    const baseInset=ai?$('hubTop').offsetHeight+8:mobile&&mode!=='assembly'?108:75;
    const showCard=!demo.hidden&&mode!=='map';
    $('hubBar').hidden=ai||!demo.hidden||mode==='assembly';
    const inset=showCard?Math.min(top*.52,(mobile?62:68)+caption.offsetHeight+5):baseInset;
    const available=Math.max(100,top-(walk?0:inset));
    camera.fov=walk?70:mode==='asset'?58:46;
    camera.setViewOffset(w,h,(w-area)*.5,walk?0:(h-top-inset)*.5,w,h);
    if(mode==='assembly'){
      spread=reduced.matches?target:spread+clamp(target-spread,-dt*.72,dt*.72);
      $('spread').value=spread*100;$('assemble').textContent=target>.5?tr('Montar'):tr('Separar');
      model.pose(spread,yaw,pitch,dt,reduced.matches);
      camera.position.set(0,0,zoom*Math.max(4.4*h/available,(6.45+spread*7.75)*h/area));
      camera.lookAt(0,0,0);renderer.render(model.scene,camera);
      const tag=$('partTag');tag.hidden=spread<.6;
      if(!tag.hidden){
        const pt=model.parts[selected].getWorldPosition(V()).project(camera);
        tag.textContent=model.parts[selected].userData.name;
        tag.style.left=clamp((pt.x+1)*w/2,65,area-65)+'px';
        tag.style.top=Math.min(top-40,(inset+top)/2+Math.min(available*.33,118))+'px';
      }
    }else{
      if(walk)walkStep(dt);
      else{
        const map=mode==='map',a=assets[index];
        gaugeProgress=reduced.matches?Number(closeup):clamp(gaugeProgress+(closeup?1:-1)*dt/(index===5?3.2:1.65),0,1);
        const approach=T.MathUtils.smoothstep(gaugeProgress,0,1);
        const crane=!map&&index===5;
        if(map)focus.set(8,43,-8);else focus.copy(a.point);
        const offset=map?V(0,193,132):a.eye.clone().sub(focus);
        if(crane){
          // Exponential dolly keeps the cabin in frame as the distance shrinks.
          const near=V(1.73,.46,3.23);
          const length=offset.length()*Math.pow(near.length()/offset.length(),approach);
          focus.lerp(V(35.62,44.37,39.33),approach);
          offset.normalize().lerp(near.normalize(),approach).setLength(length);
        }else if(approach){
          focus.addScaledVector(V(-.02,1.12,-.3),approach);
          offset.lerp(V(0,.02,.86),approach);
        }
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
  return {draw,toMap,leave,guideTraining,stopDemo,
    switchTo(target){
      const depth=current()?.depth;
      if(!depth)return choose(target);
      // Remove the previous inspection's Back stack before opening a new mode.
      shortcut=target;
      history.go(-depth);
    },
    lesson:()=>current()?.root==='catalog'?current().id:null,
    presenting:()=>!demo.hidden,paused:()=>paused,
    start(id){
      $('hubTop').append(agents);agents.hidden=true;
      clock=0;last=null;camera.near=.045;
      document.body.classList.add('inspecting');ui.hidden=false;
      $('weather').selectedIndex=$('light').selectedIndex=0;
      open(id==='catalog'?'catalog':id==='ia'?'gallery':id==='explore'?'walk':'map',id==='explore'?helipad:1);
      if(id==='twin'&&!restoring&&!reduced.matches)beginDemo();
    },
    stop(){
      if(ui.contains(demo))stopDemo();keys.clear();ui.hidden=true;document.body.classList.remove('inspecting');
      if(flow)flow.visible=false;if(weather)weather.visible=false;
      camera.fov=42;camera.near=.2;camera.clearViewOffset();
      updateRoom(37,'4');updateOps(0);updateSea(0);updateShips(0);
    },
    look(dx,dy){
      yaw-=dx*.006;pitch=clamp(pitch+dy*.006,-1.26,1.26);
      if(mode==='asset'&&index<=5){yaw=clamp(yaw,-1,1);pitch=clamp(pitch,-.4,.48)}
    },
    zoom(f){zoom=clamp(zoom*f,.44,mode==='asset'&&index<5?1.1:1.6)},
    pick(x,y){
      if(mode==='gallery'||mode==='catalog')return;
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
