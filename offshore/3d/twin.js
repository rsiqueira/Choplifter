// Scripted training data. No connection to plant controls.
function createTwin({T,hub,renderer,camera,scene,updateOps,choose,$,reduced}){
  const panel=$('case'),aside=panel.querySelector('aside'),next=$('caseNext');
  const permits=[...$('permits').querySelectorAll('input')];
  const steps=[
    [tr('Anomalia mecânica suspeita'),tr('A vibração da P-202 subiu e o mancal aqueceu. O sensor detectou uma mudança, mas a causa ainda é desconhecida.'),tr('Comparar leituras')],
    [tr('Alerta confirmado'),tr('Sob a mesma carga, a bomba costumava operar a 1,8 mm/s e 54 °C. Uma segunda medição confirma a alteração. A operação abre a ordem de serviço 042.'),tr('Solicitar inspeção')],
    [tr('Liberação para inspeção'),tr('Após a parada simulada da P-202, confira os registros da equipe autorizada. Este exercício não concede uma liberação real.'),tr('Inspecionar conjunto')],
    [tr('Inspeção da peça'),tr('A equipe encontra uma região escurecida no anel externo. O eixo e o alojamento estão íntegros. Identifique a peça antes de simular a troca.'),tr('Simular troca')],
    [tr('Troca do rolamento'),tr('A equipe substitui o rolamento completo, verifica lubrificação e alinhamento e recompõe as proteções. O teste depende da liberação da operação.'),tr('Ver teste autorizado')],
    [tr('Teste após o reparo'),tr('Após estabilização sob a mesma carga, a vibração e a temperatura voltaram à faixa habitual. A equipe confirma a recuperação e registra as leituras.'),tr('Encerrar ocorrência')],
    [tr('Ocorrência encerrada'),tr('OS 042 • A P-202 voltou ao serviço. A vibração caiu de 7,6 para 1,8 mm/s e a temperatura de 78 para 54 °C. A equipe programou uma nova medição para acompanhar o reparo.'),tr('Voltar ao início')]
  ];
  let stage,startTime,lastSample,detail,yaw,pitch,zoom;
  const pin=new T.Vector3(),clamp=T.MathUtils.clamp;
  const ease=x=>T.MathUtils.smoothstep(x,0,1);
  // Only the first response counts. Corrections remain available for learning.
  const questions={
    0:[tr('O que o alerta permite concluir?'),[tr('O rolamento já está condenado'),tr('A leitura mudou e precisa de confirmação'),tr('O sensor está quebrado')],1,tr('Um alerta identifica um desvio. A causa ainda precisa ser investigada.'),tr('Interpretação do alerta')],
    1:[tr('Qual é a próxima decisão neste exercício?'),[tr('Solicitar avaliação da manutenção'),tr('Encerrar a ocorrência sem diagnóstico'),tr('Escolher uma peça sem inspecionar')],0,tr('A segunda medição confirma o desvio, mas ainda falta localizar o dano.'),tr('Avaliação da anomalia')],
    3:[tr('Qual componente apresenta perda de material?'),[tr('Eixo'),tr('Rotor'),tr('Rolamento')],2,tr('A marca está no anel externo do rolamento.'),tr('Identificação do componente')],
    5:[tr('Qual evidência permite avaliar o resultado?'),[tr('A nova pintura'),tr('Leituras estabilizadas sob carga equivalente'),tr('O tempo gasto na troca')],1,tr('Compare medições equivalentes e acompanhe a tendência.'),tr('Validação do reparo')]
  };
  const answers=new Map();
  let began,guided,lesson;
  const practice=()=>lesson!==null&&lesson>=0;
  function assess(i){
    const q=questions[i];
    $('quiz').hidden=!q;
    $('assessment').textContent='';
    if(i===0){answers.clear();began=performance.now()}
    if(i===6&&practice())return;
    if(i===6&&guided){
      $('assessment').textContent=tr('Demonstração concluída. Para fazer sua própria avaliação, reinicie o exercício.');
      return;
    }
    if(i===6){
      const review=[...answers].filter(([,ok])=>!ok).map(([id])=>questions[id][4]);
      const seconds=Math.round((performance.now()-began)/1000);
      $('assessment').textContent=tr('Resultado • ')+(answers.size-review.length)+tr(' de ')+answers.size+tr(' na primeira tentativa • ')+seconds+' s\n'+
        (review.length?tr('Revisar • ')+review.join(' · '):tr('Todas as decisões corretas.'));
    }
    if(!q)return;
    next.disabled=true;
    $('question').textContent=q[0];$('choices').replaceChildren();$('quizNote').textContent='';
    q[1].forEach((text,j)=>{
      const button=document.createElement('button');
      button.textContent=text;
      button.onclick=()=>{
        const ok=j===q[2];
        if(!answers.has(i))answers.set(i,ok);
        $('quizNote').textContent=(ok?tr('Correto. '):tr('Tente novamente. '))+q[3];
        if(ok){next.disabled=false;$('choices').replaceChildren();next.focus()}
        else button.disabled=true;
      };
      $('choices').append(button);
    });
  }
  function enter(i){
    stage=i;panel.dataset.stage=i;startTime=null;lastSample=-1;
    yaw=pitch=0;zoom=1;
    const [title,text,action]=steps[i];
    $('caseStep').textContent=tr('P-202  /  BOMBA    •    ')+(i+1)+tr(' DE ')+steps.length;
    if(practice())$('caseStep').textContent+=' · '+tr('Prática sem nota');
    $('caseProgress').style.width=100*(i+1)/steps.length+'%';
    $('caseTitle').textContent=title;$('caseText').textContent=text;
    $('telemetry').hidden=i>=2&&i<=4;
    $('permits').hidden=i!==2;
    if(i===0||practice())permits.forEach(c=>c.checked=false);
    next.textContent=practice()||lesson===-1&&i===steps.length-1?tr('Voltar às etapas'):action;next.disabled=i===2||i===4;
    panel.style.setProperty('--accent',i>=5?'#75e2c9':i===2?'#95d8ff':'#ffc064');
    $('casePin').textContent=[tr('P-202 • Alerta'),'P-202 • Sensor',tr('P-202 • Parada'),tr('Área danificada'),tr('Em substituição'),tr('P-202 • Teste'),'P-202 • Normal'][i];
    if((i===3||i===4)&&!detail)detail=bearingDisplay(T);
    assess(i);aside.scrollTop=0;
  }
  $('permits').onchange=()=>{next.disabled=!permits.every(c=>c.checked)};
  $('caseRestart').onclick=()=>{hub.stopDemo();guided=false;enter(practice()?lesson:0)};
  $('caseMap').onclick=hub.toMap;
  $('caseExit').onclick=hub.leave;
  next.onclick=()=>{
    if(practice()||stage===steps.length-1&&lesson===-1)hub.toMap();
    else if(stage===steps.length-1)hub.leave();
    else enter(stage+1);
  };
  addEventListener('keydown',e=>{if(!panel.hidden&&e.key==='Escape')$('caseMap').hidden?hub.leave():hub.toMap()});
  function sample(t){
    const tick=Math.floor(t*4);
    if(tick===lastSample)return;
    lastSample=tick;
    const points=[];
    let v;
    for(let n=0;n<=120;n++){
      const s=(tick+n-120)/4;
      v=1.8+.09*Math.sin(13*s)+.05*Math.cos(7*s);
      if(stage<2)v+=ease((s+21)/14)*(5.8+.23*Math.sin(4*s));
      points.push(n*2.5+','+(54-v*5.56).toFixed(1));
    }
    $('trend').setAttribute('points',points.join(' '));
    $('vib').textContent=v.toFixed(1).replace('.',english?'.':',');
    $('temp').textContent=stage<2?'78':'54';
  }
  let lastDraw;
  function draw(now){
    if(hub.paused()&&startTime!==null)startTime+=now-lastDraw;
    lastDraw=now;
    startTime??=now;
    const t=(now-startTime)/1000,part=stage===3||stage===4;
    const rect=aside.getBoundingClientRect(),mobile=rect.width>innerWidth*.8;
    const w=innerWidth,h=innerHeight,area=mobile?w:rect.left;
    camera.fov=part?48:mobile?68:53;
    const ai=panel.contains($('agents'))&&!$('agents').hidden;
    const inset=ai?$('caseTop').offsetHeight:55;
    camera.setViewOffset(w,h,(w-area)/2,((mobile?rect.height:0)-inset)/2,w,h);
    const presenting=hub.presenting();
    if(presenting){
      const cap=$('caption').offsetHeight+62;
      camera.setViewOffset(w,h,(w-area)/2,((mobile?h-rect.top:60)-cap)/2,w,h);
    }
    const fit=Math.max(1,h/area,ai?h*.62/Math.max(100,(mobile?rect.top:h)-inset):1)*zoom*(presenting?1.18:1);
    if(part){
      const phase=stage===3?0:reduced.matches?1:ease(t/2.2);
      detail.old.position.x=-3.8*ease(phase*1.35);
      detail.fresh.position.x=3.8*ease((1-phase)*1.35);
      detail.old.visible=phase<.74;detail.fresh.visible=phase>.26;
      detail.root.rotation.set(.24+pitch,-.43+yaw,0);
      if(phase===1&&next.disabled){
        next.disabled=false;$('caseTitle').textContent=tr('Rolamento substituído');
        $('casePin').textContent=tr('Rolamento novo');
        panel.style.setProperty('--accent','#75e2c9');
      }
      camera.position.set(0,0,3.95*fit);camera.lookAt(0,0,0);
      detail.root.updateMatrixWorld();
      pin.set(.72,-.67,.23).applyMatrix4(detail.root.matrixWorld);
      $('casePin').hidden=phase>0&&phase<1;
      renderer.render(detail.scene,camera);
    }else{
      if(stage!==2)sample(t);
      const approach=stage===0&&!reduced.matches?1-ease(t/2.4):0;
      const a=yaw-.23-.29*approach,r=Math.min(3.3,(2.77+approach*.53)*fit);
      const target=mobile?11.14:10.77;
      camera.position.set(target+r*Math.sin(a),31+r*(.24+pitch+.12*approach),41.5+r*Math.cos(a));
      camera.lookAt(target,31,41.5);
      pin.set(11.134,31.154,41.78);$('casePin').hidden=false;
      updateOps(now/1000%60,stage===2?0:stage<2?4:1);
      renderer.render(scene,camera);
    }
    pin.project(camera);
    const x=(pin.x+1)*w/2;
    $('casePin').style.left=x+'px';
    $('casePin').hidden ||= x<68||x>area-68;
    $('casePin').style.top=(1-pin.y)*h/2+30+'px';
    if(presenting)hub.guideTraining(now,stage,questions[stage]?.[2]);
  }
  return {draw,
    start(fromTwin){
      guided=hub.presenting();lesson=hub.lesson();
      if(lesson!==null)$('caseMap').textContent=tr('← Etapas');
      if(practice())answers.clear();
      $('caseMap').hidden=!fromTwin;
      document.body.classList.add('inspecting');panel.hidden=false;camera.near=.045;camera.fov=48;enter(practice()?lesson:0);
    },
    stop(){
      hub.stopDemo();
      if(panel.contains($('agents')))$('agents').hidden=true;
      document.body.classList.remove('inspecting');panel.hidden=true;
      camera.near=.2;camera.fov=42;camera.clearViewOffset();updateOps(0);
    },
    look(dx,dy){yaw=clamp(yaw-dx*.006,-.85,1);pitch=clamp(pitch+dy*.005,-.36,.42)},
    zoom(f){zoom=clamp(zoom*f,.62,1.31)}
  };
}

// Enlarged schematic insert, constructed only on the first inspection.
function bearingDisplay(T){
  const scene=new T.Scene(),root=new T.Group(),old=new T.Group(),fresh=new T.Group();
  scene.background=new T.Color(0x102c3d);scene.add(root);root.add(old,fresh);
  scene.add(new T.HemisphereLight(0xe1f6ff,0x537b92,1.15));
  for(const [x,y,z] of [[-3,5,3],[4,-2,2],[2,4,-3]]){
    const light=new T.DirectionalLight(0xffffff,1.35);light.position.set(x,y,z);scene.add(light);
  }
  const steel=new T.MeshPhongMaterial({color:0x92a7ba,specular:0xffffff,shininess:22});
  const brass=new T.MeshPhongMaterial({color:0xb17b37,specular:0xffe9ac,shininess:16});
  function add(g,m,x=0,y=0,z=0,parent=old){
    const obj=new T.Mesh(g,m);obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function ring(a,b,d,m){
    const f=.018;
    const profile=[[a,-d+f],[a,d-f],[a+f,d],[b-f,d],[b,d-f],[b,-d+f],[b-f,-d],[a+f,-d],[a,-d+f]];
    add(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),112),m).rotation.x=Math.PI/2;
  }
  ring(.39,.575,.23,steel);ring(.9,1.09,.23,steel);ring(.61,.86,.038,brass);
  for(const r of [.427,.54,.945,1.052])add(new T.TorusGeometry(r,.006,6,96),steel,0,0,.23);
  const ball=new T.SphereGeometry(.164,32,20),rivet=new T.SphereGeometry(.034,12,8);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,b=a+Math.PI/12;
    add(ball,steel,.737*Math.cos(a),.737*Math.sin(a));
    add(rivet,brass,.737*Math.cos(b),.737*Math.sin(b),.043);
  }
  for(const obj of old.children)fresh.add(obj.clone());
  const pit=new T.DodecahedronGeometry(1),oxide=new T.MeshPhongMaterial({color:0x75391e}),dark=new T.MeshPhongMaterial({color:0x252123});
  for(let i=0;i<62;i++){
    const a=-.76+.175*Math.sin(i*31),r=.972+.049*Math.cos(i*7);
    const chip=add(pit,i%3?dark:oxide,r*Math.cos(a),r*Math.sin(a),.231);
    chip.scale.set(.015+.025*(i%5)/4,.034,.007);chip.rotation.z=i;
  }
  return {scene,root,old,fresh};
}
