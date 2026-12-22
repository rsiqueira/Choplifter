'use strict';
(()=>{
const $=id=>document.getElementById(id), canvas=$('sea'), ctx=canvas.getContext('2d');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const deck=392,sea=568,rig=buildPlatform(sea,deck,150);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), sin=Math.sin, cos=Math.cos, tau=Math.PI*2;
const keys=new Set(), pointers=new Map();
let stage='title',paused=false,muted=false,t=0,elapsed=0,notice='',until=0;
let craft,person,suit,diver,rescued,air,buddy;
const hatch={x:950,y:112}, pixelsPerMeter=30, rescueDepth=60;
const target={x:310,y:hatch.y+rescueDepth*pixelsPerMeter};
const diveLimit=target.y+5*pixelsPerMeter;
const depthAt=y=>Math.max(0,Math.round((y-hatch.y)/pixelsPerMeter));
const names={crane:'Guindaste',rov:'ROV  /  Busca',drone:'Drone  /  Inspeção',fly:'01  /  Aproximação',deck:'02  /  Helideque',module:'03  /  Plataforma',inside:'03  /  Sala de mergulho',dive:'04  /  Busca subaquática'};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clock=()=>Math.floor(elapsed/60)+':'+String(Math.floor(elapsed%60)).padStart(2,'0');
function glow(x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  rect(x-r,y-r,2*r,2*r,g);
}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function oval(x,y,w,h,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,tau);ctx.fill()}
function line(x,y,a,b,c,w=2){
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();
}
function poly(c,...xy){
  ctx.fillStyle=c;ctx.beginPath();
  for(let i=0;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1]);
  ctx.closePath();ctx.fill();
}
function grad(top,bottom,...colors){
  const g=ctx.createLinearGradient(0,top,0,bottom);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
}
function text(s,x,y,size,c='#eff7fa'){
  ctx.textAlign='center';ctx.fillStyle=c;ctx.font='bold '+size+'px system-ui';ctx.fillText(s,x,y);
}
function pin(x,y,label){
  const bob=motion.matches?0:3*sin(t*3);
  ctx.save();ctx.translate(x,y+bob);
  ctx.font='bold 15px system-ui';const w=ctx.measureText(label).width+24;
  rect(-w/2,-36,w,25,'#071e2eed');text(label,0,-18,15,'#ffcf80');
  poly('#ffb75c',-7,-8,7,-8,0,0);ctx.restore();
}

// A separate ambient bus lets the sea fall away when the player goes inside.
let ac,mix,bus,filter,bed,motor,engine;
function audio(){
  if(!window.AudioContext)return;
  if(!ac){
    ac=new AudioContext();mix=createMix(ac);
    bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination);
    motor=ac.createOscillator();engine=ac.createGain();engine.gain.value=0;
    motor.connect(engine).connect(ac.destination);motor.start();
    filter=ac.createBiquadFilter();filter.type='lowpass';filter.connect(bus);
    const noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    bed=ac.createBufferSource();bed.buffer=noise;bed.loop=true;bed.connect(filter);bed.start();
  }
  ac.resume();
}
function ping(freq,duration=.3){
  if(!ac||muted||paused)return;
  const osc=ac.createOscillator(),amp=ac.createGain(),now=ac.currentTime;
  osc.frequency.value=freq;osc.connect(amp).connect(ac.destination);
  amp.gain.setValueAtTime(0,now);amp.gain.linearRampToValueAtTime(.045,now+.012);
  amp.gain.exponentialRampToValueAtTime(.0001,now+duration);osc.start();osc.stop(now+duration);
}
function soundscape(){
  if(!mix)return;
  const active=!muted && !paused && !!names[stage];
  mix.update(active,{...craft,alive:stage==='fly'},[],1200,0,stage==='deck'?1:stage==='fly'?.78:0);
  const rpm=ops.rpm(stage);
  engine.gain.setTargetAtTime(active && rpm ? .018+rpm*.013:0,ac.currentTime,.06);
  motor.frequency.setTargetAtTime((stage==='drone'?148:54)*(1+rpm*.6),ac.currentTime,.08);
  const diving=stage==='dive',breath=(sin(t*1.72)+1)*.5;
  filter.frequency.setTargetAtTime(rpm?170+rpm*550:diving?240+breath**4*1120:150,ac.currentTime,.09);
  bus.gain.setTargetAtTime(active?(rpm?.07+rpm*.09:diving?.11+.09*breath:(stage==='inside'||stage==='module')?.08:0):0,ac.currentTime,.1);
}
function clearInput(){keys.clear();pointers.clear()}
function change(next){
  stage=next;clearInput();until=0;
  $('menu').hidden=$('open3d').hidden=$('back').hidden=!!names[stage];
  $('hud').hidden=$('pause').hidden=!names[stage];
  $('stage').textContent=names[stage]||'';
  $('leave').hidden=!names[stage];$('operate').hidden=true;
  if(stage==='done'){
    $('kicker').textContent=results[job][0]+'  /  '+clock();
    $('brief').textContent=results[job][1];
  }
}
const results={
  rescue:['RESGATE CONCLUÍDO','O mergulhador chegou à escotilha da Rig 02 e foi recebido pela equipe de bordo.'],
  night:['RONDA CONCLUÍDA','Seis áreas verificadas, três fotos registradas e drone de volta ao helideque.'],
  drone:['INSPEÇÃO CONCLUÍDA','Drone no helideque. As três imagens foram registradas no relatório de voo.'],
  rov:['ROV RECUPERADO','Os dois robôs voltaram ao convés. O ROV perdido está pronto para manutenção.']
};
let job='rescue';
const ops=createOperations({ctx,rect,line,oval,grad,glow,text,pin,poly,clamp,dist,ping,change,motion});
const initialBrief=$('brief').textContent;
$('leave').onclick=()=>{
  paused=false;$('pause').textContent='Pausar';job='rescue';change('title');
  $('kicker').textContent='BACIA DE CAMPOS  /  OPERAÇÕES';$('brief').textContent=initialBrief;
};
for(const id of ['night','drone','rov'])$(id).onclick=()=>start(id);
function start(mode='rescue'){
  job=mode;ops.reset();audio();paused=false;elapsed=0;air=100;rescued=suit=false;
  craft={x:-418,y:181,vx:0,vy:0,landed:false,heading:1};
  level=1;stairs=null;dimmed=false;person={x:166,heading:1,walk:0};
  change(({night:'module',drone:'drone',rov:'crane',rescue:'fly'})[mode]);
}
function canLaunch(){return job==='rescue' && stage==='module' && !stairs && station()==='Controle'}
$('operate').onclick=()=>{if(canLaunch()&&!paused)start('rov')};
function say(msg){notice=msg;until=t+2}
function submerge(){
  diver={...hatch,vx:0,vy:0,heading:-1};buddy={...target};
  air=100;rescued=false;change('dive');ping(505,.85);
}
// Floors are indexed from the top. Both flights meet on the middle landing.
const rooms=[['Controle','Enfermaria'],['Helideque','Mergulho'],['Alojamento','Refeitório']];
const floorHeight=280;
let level,stairs,dimmed;
const atStairs=()=>person.x>=450 && person.x<=750;
function moduleDoor(){
  if(level!==1)return '';
  return person.x<137?'Helideque':person.x>1010?'Mergulho':'';
}
function station(){
  if(level===1)return moduleDoor();
  if(person.x<335)return rooms[level][0];
  if(person.x>860)return rooms[level][1];
  return '';
}
function useModule(){
  if(stairs)return;
  if(job==='night'){ops.inspect(station(),rooms);return}
  switch(station()){
    case 'Helideque':person.x=171;person.heading=-1;change('deck');break;
    case 'Mergulho':person.x=98;person.heading=1;change('inside');break;
    case 'Controle':say('Sonar · SOS a '+rescueDepth+' m, abaixo dos flutuadores');break;
    case 'Enfermaria':say('Equipe médica a postos para receber o mergulhador');break;
    case 'Alojamento':dimmed=!dimmed;say(dimmed?'Luz de descanso ligada':'Iluminação normal');break;
    case 'Refeitório':say('Menu de bordo · Peixe grelhado, arroz e legumes');break;
    default:return;
  }
  ping(350,.16);
}
function explore(dt,dx,dy){
  const p=person;
  if(!stairs && dy && atStairs() && rooms[level+dy]){
    const start=level===1?490:710;
    stairs={next:level+dy,from:p.x,start,approach:Math.abs(p.x-start)/220,time:0,progress:0};
    until=0;
  }
  if(stairs){
    const s=stairs;
    s.time+=dt;
    const prev=p.x;
    if(s.time<s.approach)p.x=s.from+(s.start-s.from)*s.time/s.approach;
    else{
      s.progress=Math.min(1,(s.time-s.approach)/1.45);
      p.x=s.start+(1200-2*s.start)*s.progress;
    }
    p.heading=p.x>=prev?1:-1;p.walk+=dt*12;
    if(s.progress===1){level=s.next;stairs=null;clearInput();p.walk=0}
  }else{
    if(dx){p.heading=dx;until=0}
    p.walk=dx?p.walk+dt*10:0;
    p.x=clamp(p.x+dx*dt*220,82,1110);
  }
}
function moduleHint(){
  if(stairs)return [false,stairs.next<level?'Subindo…':'Descendo…'];
  if(atStairs() && job==='night')return [false,level===1?'↑ P3 · ↓ P1 · Inspecione os dois lados de cada piso':level===0?'↓ Voltar ao P2':'↑ Voltar ao P2'];
  if(atStairs())return [false,level===1?'↑ Controle / enfermaria · ↓ Cabines / refeições':
    (level===0?'↓ Descer':'↑ Subir')+' para o mergulho no piso 2'];
  if(job==='night')return ops.roundHint(station(),rooms);
  const labels={'Helideque':'Voltar ao helideque','Mergulho':'Abrir sala de mergulho','Controle':'Consultar sonar',
    'Enfermaria':'Falar com a equipe','Alojamento':'Alternar luz','Refeitório':'Ver cardápio'};
  const label=labels[station()];
  if(label)return [true,'Espaço · '+label];
  return [false,level===1?'→ Fim do corredor · ↑ ↓ Escadas centrais':
    'Explore as salas ou volte à escada central'];
}
function action(){
  if(paused)return;
  if(stage==='title'||stage==='done'){start();return}
  if(ops.handles(stage)){ops.act(stage);return}
  if(stage==='fly' && craft.landed){
    person.x=craft.x+17;change('deck');ping(430);
  }else if(stage==='deck' && person.x>=151){
    person.x=166;person.heading=1;change('module');ping(270);
  }else if(stage==='module'){
    useModule();
  }else if(stage==='inside'){
    if(person.x<=90){person.x=992;person.heading=-1;change('module')}
    else if(!suit && Math.abs(person.x-339)<=65){until=0;suit=true;ping(680)}
    else if(suit && person.x>=908)submerge();
    else say(suit?'Vá até a escotilha à direita.':'Aproxime-se do armário de mergulho.');
  }else if(stage==='dive'){
    if(!rescued && dist(diver,target)<86){
      rescued=true;ping(745);say('Contato! Volte à escotilha com o mergulhador.');
    }else if(dist(diver,hatch)<90){
      if(rescued){change('done');ping(880,.9)}
      else{air=100;say('Ar recarregado. Siga o sinal laranja.')}
    }
  }
}
function pause(){
  if(!names[stage])return;
  paused=!paused;clearInput();$('pause').textContent=paused?'Retomar':'Pausar';soundscape();
}
$('launch').onclick=()=>start();$('pause').onclick=pause;$('action').onclick=action;
$('mute').onclick=()=>{
  muted=!muted;if(!muted)audio();$('mute').textContent=muted?'Som desligado':'Som ligado';soundscape();
};
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
for(const button of document.querySelectorAll('button')){
  button.addEventListener('click',e=>{if(e.detail)button.blur()});
}
const remap={a:'ArrowLeft',w:'ArrowUp',s:'ArrowDown',d:'ArrowRight'};
const key=e=>remap[e.key.toLowerCase()]||e.key;
window.addEventListener('keydown',e=>{
  const k=key(e);
  if(paused && k===' '){
    e.preventDefault();
    if(!e.repeat){
      if(e.target.matches?.('button'))e.target.blur();
      pause();
    }
    return;
  }
  if((k==='Enter'||k===' ') && e.target.matches?.('a,button') && e.target.matches(':focus-visible'))return;
  if(k.startsWith('Arrow')||k===' ')e.preventDefault();
  if(e.repeat)return;
  if(k.toLowerCase()==='r' && canLaunch() && !paused)start('rov');
  else if(k==='p'||k==='P'||k==='Escape')pause();
  else if(k===' '||k==='Enter'){e.preventDefault();action()}
  else if(!paused)keys.add(k);
});
window.addEventListener('keyup',e=>keys.delete(key(e)));
window.addEventListener('blur',()=>{clearInput();if(!paused && names[stage])pause()});
for(const b of document.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.key)};
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>pointers.delete(e.pointerId);
}
const down=k=>Number(keys.has(k)||Array.from(pointers.values()).includes(k));
function update(dt){
  if(paused)return;
  t+=dt;if(!names[stage])return;
  elapsed+=dt;
  const dx=down('ArrowRight')-down('ArrowLeft'),dy=down('ArrowDown')-down('ArrowUp');
  if(ops.handles(stage)){ops.update(stage,dt,dx,dy);return}
  if(stage==='fly'){
    const h=craft;
    if(h.landed && dy>=0)return;
    h.landed=false;
    if(dx)h.heading=dx;
    h.vx+=(dx*190-h.vx)*(1-Math.exp(-dt*5));
    h.vy+=(dy*124-h.vy)*(1-Math.exp(-dt*6));
    h.x=clamp(h.x+h.vx*dt,-465,96);
    h.y=clamp(h.y+h.vy*dt,88,deck-22);
    if(h.y>=deck-22){
      if(Math.abs(h.x)<=103 && Math.abs(h.vx)<118){
        h.landed=true;h.vx=h.vy=0;if(!muted)mix?.play('pouso',.5);
      }else{h.y=deck-23;h.vy=0}
    }
  }else if(stage==='module'){
    explore(dt,dx,dy);
  }else if(stage==='deck'||stage==='inside'){
    const p=person;
    if(dx)p.heading=dx;
    p.walk=dx?p.walk+dt*10:0;
    p.x=stage==='deck'?clamp(p.x+dx*dt*77,-120,180):clamp(p.x+dx*dt*194,80,suit?992:396);
  }else if(stage==='dive'){
    const d=diver, speed=rescued?145:182, len=Math.max(1,Math.hypot(dx,dy));
    if(dx)d.heading=dx;
    d.vx+=(speed*dx/len-d.vx)*(1-Math.exp(-dt*4));
    d.vy+=(speed*dy/len-d.vy)*(1-Math.exp(-dt*4));
    d.x=clamp(d.x+dt*d.vx,66,1134);d.y=clamp(d.y+dt*d.vy,100,diveLimit);
    if(rescued){
      const gap=dist(d,buddy);
      if(gap>69){buddy.x+=(d.x-buddy.x)*(1-69/gap);buddy.y+=(d.y-buddy.y)*(1-69/gap)}
    }else if(Math.floor(t/3)!==Math.floor((t-dt)/3))ping(540,.76);
    air=Math.max(0,air-dt*100/90);
    if(air===0){person.x=950;change('inside');say('Ar esgotado. Tente o mergulho novamente.')}
  }
}
function info(){
  if(!names[stage])return;
  const h=craft;
  let msg,ready=false;
  $('operate').hidden=!canLaunch()||paused;
  if(ops.handles(stage)){[ready,msg]=ops.hint(stage)}
  else if(stage==='fly'){
    if(h.landed){msg='Espaço · Sair do helicóptero';ready=true}
    else if(h.x< -103)msg='→ Voe até o H da Rig 02';
    else msg=Math.abs(h.vx)>=118?'Solte a seta para frear':'↓ Desça sobre o H para pousar';
  }else if(stage==='deck'){
    ready=person.x>=151;msg=ready?'Espaço · Entrar na plataforma':'→ Caminhe até a porta do módulo';
  }else if(stage==='module'){
    [ready,msg]=moduleHint();
  }else if(stage==='inside'){
    ready=suit?person.x>=908:Math.abs(person.x-339)<=65;
    msg=suit?(ready?'Espaço · Mergulhar':'→ Desça a passarela até a escotilha'):(ready?'Espaço · Vestir equipamento':'→ Vá até o armário de mergulho');
    if(person.x<=90){ready=true;msg='Espaço · Voltar ao corredor'}
  }else{
    const goal=rescued?hatch:target;
    ready=dist(diver,goal)<(rescued?90:86);
    msg=ready?(rescued?'Espaço · Voltar à plataforma':'Espaço · Resgatar mergulhador'):
      rescued?'Leve o mergulhador até a escotilha verde':'Siga o sinal laranja até o SOS a '+rescueDepth+' m';
  }
  if(t<until && (!ready || stage==='inside'||stage==='module'))msg=notice;
  if(matchMedia('(pointer:coarse),(max-width:850px)').matches)msg=msg.replace('Espaço','AÇÃO');
  if(paused)msg='Missão pausada · Espaço ou P para retomar';
  if($('task').textContent!==msg)$('task').textContent=msg;
  $('task').classList.toggle('ready',ready);
  const metrics=ops.handles(stage)?ops.metrics(stage):job==='night'?'RONDA '+ops.count()+'/6':stage==='dive'?depthAt(diver.y)+' m  ·  AR '+Math.ceil(air)+'%  ·  '+clock():clock();
  if($('metrics').textContent!==metrics)$('metrics').textContent=metrics;
}

const ink='#0a2332',steel='#557888',light='#c0d7d8',yellow='#f6b94d',orange='#f06c2f';
function helicopter(h){
  ctx.save();ctx.translate(h.x,h.y);
  ctx.rotate(h.vx*.00075);ctx.scale(h.heading*1.38,1.38);
  // Floats, wheeled gear, raised tail and shrouded tail rotor.
  line(-16,6,-19,14,ink,3);line(18,6,20,14,ink,3);
  for(const x of [-19,20]){oval(x,14,3.6,3.6,ink);oval(x,14,1.7,1.7,steel)}
  poly('#ff782e',-17,-6,-62,-11,-73,-28,-78,-28,-73,-4,-12,6);
  poly('#f6ead1',-28,-7,-53,-10,-51,-4,-24,1);
  oval(-69,-11,9,9,ink);oval(-69,-11,6,6,steel);
  ctx.save();ctx.translate(-69,-11);ctx.rotate(t*43);
  for(let i=0;i<4;i++){ctx.rotate(Math.PI/4);rect(-.65,-6,1.3,12,light)}ctx.restore();
  rect(-7,-23,5,14,ink);rect(-18,-15,23,6,'#afc1bf');
  for(let i=0;i<6;i++)rect(-16+i*2,-14,1,5,ink);
  ctx.fillStyle=grad(-12,11,'#fffef5','#f2e7c7','#b74d26');
  ctx.beginPath();ctx.moveTo(-30,-5);ctx.quadraticCurveTo(-17,-16,12,-12);
  ctx.bezierCurveTo(30,-10,43,8,24,10);ctx.lineTo(-13,10);ctx.closePath();ctx.fill();
  poly(orange,-29,-5,-15,-9,-10,4,34,3,26,10,-15,10);
  poly(ink,11,-10,20,-9,33,1,12,1);line(22,-8,25,1,light,1.3);
  for(let i=0;i<3;i++){rect(-17+i*9,-7,7,8,ink);rect(-16+i*9,-6,6,3,'#438996')}
  rect(-18,7,38,4,'#882d22');text('SAR',1,8,7,ink);
  glow(-75,-26,8,'#ff633bbb');oval(-75,-26,1.6,1.6,'#ff8c46');
  const spin=stage==='deck'?0:t*31;
  if(spin)oval(-4,-22,72,4,'#d2eff24a');
  const length=46+25*Math.abs(cos(spin));
  rect(-4-length,-23,length*2,1.7,ink);rect(length-11,-23,7,1.7,yellow);
  oval(-4,-23,5,2,steel);ctx.restore();
}
function exterior(){
  const deckView=stage==='deck', intro=!names[stage];
  const h=intro?{x:105,y:124+5*sin(t),vx:0,heading:1}:craft;
  const px=deckView?person.x:h.x;
  const pad=stage==='drone'?380:intro?562:deckView?600-(person.x+8)*1.25:478-h.x*.37;
  const horizon=463;
  rect(0,0,1200,horizon,grad(0,horizon,'#0c3456','#457797','#e8936c','#ffd591'));
  const sx=897+pad*.12;
  glow(sx,206,272,'#ffb04acd');glow(sx,206,143,'#ffdb87c9');oval(sx,206,46,46,'#fff4cb');
  for(let i=0;i<19;i++){
    const x=(i*157+t*2)%1560-180,y=108+i*79%280;
    for(let j=0;j<6;j++)oval(x+23*j,y+sin(2*i+j)*6,39+j*6,6+j*1.6,'#fcd8b51a');
  }
  rect(0,horizon,1200,212,grad(horizon,675,'#9b8c79','#226680','#0e4459','#082136'));
  for(let i=0;i<690;i++){
    const f=(i%113)/113,y=horizon+212*f*f;
    const x=(i*137.94+sin(i)*43+t*(5+f*12))%1280-80;
    rect(x,y,6+f*59,.8+f,Math.abs(x-sx)<49+f*83?'#ffd69799':i%3?'#98e6e635':'#0d2f4480');
  }
  // Supply ship on the shipping lane.
  const boat=220+pad*.22+sin(t*.05)*50;
  poly('#224053',boat-66,470,boat+58,470,boat+48,480,boat-56,480);
  rect(boat-38,448,25,22,light);rect(boat-43,448,35,8,ink);rect(boat-27,431,2,18,ink);
  for(let i=0;i<4;i++)rect(boat-7+14*i,461,13,9,i%2?'#864838':steel);
  if(stage==='drone' && job==='night')ops.nightSky(t);
  ctx.save();
  if(deckView){
    ctx.translate(600,410);ctx.scale(2.25,2.25);ctx.translate(-600,-deck);
    rect(-100,sea-10,1600,165,'#12536d');
  }
  ctx.translate(pad,0);
  drawPlatform(ctx,rig,0,t,job==='night'&&stage==='drone'?1:.11,motion,glow);
  if(stage==='drone'){ctx.restore();ops.draw(stage,t);return}
  rect(164,deck-27,15,26,ink);rect(166,deck-25,11,22,'#2a525c');
  rect(166,deck-29,11,2,'#4fffc7');glow(171,deck-28,12,'#63ffd2be');
  if(!intro){
    if(deckView)pin(173,deck-33,'ACESSO');
    else if(!h.landed && Math.abs(px)>135)pin(0,deck-35,'RIG 02');
  }
  if(Math.abs(h.x)<139)oval(h.x,deck+1,38,5,'#03152566');
  helicopter(h);
  if(deckView)worker(person.x,deck,.47);
  ctx.restore();
}
function worker(x,y,s,actor=person,diving=actor===person && suit){
  ctx.save();ctx.translate(x,y);ctx.scale(actor.heading*s,s);ctx.lineCap='round';
  const step=sin(actor.walk),fabric=diving?ink:actor.color||orange;
  const shadow=diving?steel:actor.shadow||'#aa4d29';
  for(const side of [-1,1]){
    const k=step*side;
    line(0,-30,6+k*8,-17,side>0?fabric:shadow,10);
    line(6+k*8,-17,k*14,-5-Math.max(0,k*5),side>0?fabric:shadow,8);
    line(k*14-2,-4-Math.max(0,k*5),k*14+5,-4-Math.max(0,k*5),ink,6);
  }
  rect(-10,-57,20,28,fabric);rect(-10,-38,20,4,yellow);
  if(diving){rect(-17,-57,10,29,yellow);rect(-17,-45,10,6,ink)}
  line(-3,-51,-7*step,-39,shadow,8);
  line(-7*step,-39,6-12*step,-31,fabric,7);oval(6-12*step,-31,4,4,ink);
  oval(1,-64,11,11,diving?yellow:'#e4e8d8');rect(2,-68,11,9,ink);
  rect(5,-67,7,3,'#60ccd9');rect(-10,-63,8,7,steel);ctx.restore();
}
function handrail(x,y,u,v){
  const n=Math.ceil((u-x)/46);
  for(let i=0;i<=n;i++){
    const a=x+(u-x)*i/n,b=y+(v-y)*i/n;line(a,b,a,b-38,yellow,3);
  }
  for(const k of [18,38])line(x,y-k,u,v-k,yellow,3);
}
function port(x){
  rect(x,-163,132,92,steel);rect(x+4,-159,124,84,ink);
  rect(x+9,-154,114,75,job==='night'?grad(-154,-79,'#020f26','#132d51','#096077','#061628'):grad(-154,-79,'#cf7763','#ffca85','#377a85','#104562'));
  for(let i=0;i<9;i++)rect(x+11+(i*43)%85,-111+i*3+sin(t+i),21,1,'#ffe9aa87');
  rect(x+62,-155,7,78,ink);rect(x+5,-119,122,6,ink);
}
function bulkhead(x,sign){
  rect(x-49,-161,98,161,ink);
  ctx.save();
  ctx.beginPath();ctx.rect(x-48,-161,96,161);ctx.clip();
  const open=clamp((110-Math.abs(person.x-x))/55,0,1);
  if(level===1 && !stairs && !motion.matches)ctx.translate((x<600?-1:1)*78*open,0);
  rect(x-44,-156,88,156,'#89a4a8');
  rect(x-39,-151,78,151,'#345764');rect(x-32,-144,64,138,'#476d76');
  oval(x,-102,21,21,ink);oval(x,-102,16,16,'#173c4e');
  line(x-10,-102,x,-112,'#6ab5c5',3);line(x+20,-63,x+3,-63,ink,6);
  text(sign,x,-27,13,'#d7e9dc');ctx.restore();
  rect(x-27,-165,54,5,'#78ffcd');glow(x,-165,48,'#65fabe47');
}
function consoleRoom(){
  for(let i=0;i<3;i++){
    const x=49+109*i;
    rect(x,-163,106,83,'#65828a');rect(x+4,-159,98,75,'#021c29');
    if(i===1){
      for(const r of [11,22,32]){
        ctx.beginPath();ctx.arc(x+53,-122,r,0,tau);ctx.strokeStyle='#288e82';ctx.stroke();
      }
      line(x+53,-122,x+53+32*cos(t*2),-122+32*sin(t*2),'#54ffd0');
      oval(x+42,-108,3,3,orange);glow(x+42,-108,15,'#ff873a99');
    }else{
      for(let j=0;j<9;j++){
        const h=14+22*(1+sin(j*7+t+i));
        rect(x+10+j*10,-91-h,5,h,j===7?yellow:'#54bbae');
      }
    }
    rect(x,-75,106,75,'#142f40');rect(x,-74,106,18,steel);
    for(let j=0;j<9;j++)rect(x+8+j*10,-67,6,4,j%3?'#092134':yellow);
  }
  glow(205,-94,175,'#49f7e728');
  // Infirmary cot, ECG and oxygen cylinder.
  rect(797,-160,97,62,ink);
  for(let i=0;i<79;i++){
    const u=(i+t*35)%40;
    rect(806+i,-125+(u<8?16*sin(u*.8):2*sin(u*.4)),2,3,'#69ffc0');
  }
  for(const x of [817,992]){
    rect(x,-54,6,44,light);oval(x+3,-8,8,8,ink);
  }
  rect(791,-69,225,22,light);rect(800,-79,68,13,'#ffffff');
  rect(872,-71,137,30,'#4da6a2');rect(791,-49,225,6,steel);
  rect(1045,-159,89,78,'#d1e1db');rect(1083,-148,13,55,'#cf4130');rect(1063,-128,53,14,'#cf4130');
  worker(1032,-1,1,{walk:0,heading:-1,color:'#d4efed',shadow:'#558489'});
}
function quarters(){
  for(const x of [45,247]){
    for(const y of [-143,-65]){
      rect(x,y,167,16,'#98bdc4');rect(x,y+14,167,6,ink);
      rect(x+3,y-11,44,12,'#dfefe6');rect(x+56,y-5,110,25,'#267b86');
      line(x,y-18,x+160,y-18,steel,3);
    }
    for(const u of [x,x+137,x+165])rect(u,-170,5,170,steel);
    for(let j=0;j<7;j++)rect(x+139,-15-18*j,28,3,light);
  }
  if(dimmed)rect(0,-254,443,254,'#020a22b8');
  port(783);port(952);
  rect(766,-62,362,9,'#bd8d60');
  for(const x of [800,886,980,1070]){
    rect(x,-55,6,55,steel);rect(x-28,-33,49,7,'#da6d38');rect(x-6,-28,5,28,ink);
    oval(x,-64,19,4,light);rect(x+24,-79,11,17,'#f5deb6');
  }
  rect(1128,-137,49,137,ink);rect(1134,-130,37,45,steel);rect(1144,-123,17,6,'#76f8bd');
}
function corridor(){
  bulkhead(88,'SAÍDA');bulkhead(1104,'M 02');
  port(202);port(782);
  for(const x of [164,948]){
    rect(x,-78,29,70,'#9d3028');oval(x+14,-78,14,8,'#d54331');rect(x+4,-69,21,23,'#ffeac0');
    rect(x+9,-93,9,10,ink);line(x+12,-94,x+27,-94,ink,4);
    line(x+25,-93,x+34,-55,ink,3);
  }
  text('02',390,-98,46,'#71959a');text('→',1009,-104,34,yellow);
  const phase=t*.65;
  worker(312+88*sin(phase),-9,.92,{walk:t*7,heading:cos(phase)>0?1:-1,color:'#317e9d',shadow:'#16536b'});
}
function floorScene(i){
  rect(0,-280,1200,280,grad(-280,0,'#061320',i===2?'#4a4b46':'#2c5060','#102735'));
  for(let x=0;x<1200;x+=110){
    rect(x,-257,6,257,'#0d2534');rect(x+6,-257,1,257,'#70898d');
    for(let j=0;j<5;j++)oval(x+3,-241+j*54,1.6,1.6,steel);
  }
  for(let j=0;j<2;j++){
    const y=-254+j*12;
    rect(0,y,1200,11,grad(y,y+11,ink,j?steel:'#b84330',ink));
    for(let x=35;x<1200;x+=112)rect(x,y,5,12,'#122938');
  }
  for(const x of [222,970]){
    rect(x-60,-227,120,9,ink);rect(x-52,-221,104,4,'#dcfff9');
    glow(x,-217,130,'#a9ffec32');
    poly('#d6ffff0d',x-49,-217,x+49,-217,x+185,0,x-185,0);
    rect(x-100,-211,200,30,'#051c29');text(rooms[i][x<600?0:1].toUpperCase(),x,-189,18,i===1&&x>600?yellow:light);
  }
  if(i===0)consoleRoom();
  if(i===1)corridor();
  if(i===2)quarters();
  for(const x of [433,753]){
    rect(x,-260,14,260,ink);rect(x+3,-260,4,260,steel);
    for(let j=0;j<6;j++)rect(x,-45+j*7,14,3,yellow);
  }
  rect(0,0,1200,22,ink);rect(0,0,1200,4,'#91adb0');
  rect(444,0,312,4,yellow);
  for(let j=0;j<60;j++)rect(j*20,8,12,5,'#234154');
  if(i!==level && !stairs)rect(0,-258,1200,280,'#00142391');
}
function stairFlight(i){
  const y=i*floorHeight;
  const left=y+(i===0?floorHeight:0),right=2*y+floorHeight-left;
  for(let j=0;j<20;j++){
    const x=490+j*11,h=left+(right-left)*j/20;
    rect(x,h-3,13,18,'#112532');rect(x,h-3,13,4,'#d9b166');
  }
  line(490,left+9,710,right+9,steel,6);
  handrail(490,left,710,right);
}
function interior(){
  const pos=stairs?level+(stairs.next-level)*stairs.progress:level;
  rect(0,0,1200,675,'#061621');
  ctx.save();ctx.translate(0,409-pos*floorHeight);
  for(let i=0;i<3;i++){
    ctx.save();ctx.translate(0,i*floorHeight);floorScene(i);ctx.restore();
  }
  stairFlight(0);stairFlight(1);
  if(job==='night')ops.roundMarkers(rooms,floorHeight);
  const base=pos*floorHeight;
  if(!stairs){
    rect(545,base-104,110,28,ink);
    text(level===1?'↑  ↓':level===0?'↓  PISO 2':'↑  PISO 2',600,base-84,17,yellow);
  }
  if(!stairs && !atStairs()){
    poly('#79ffe3',person.x-7,base-110,person.x+7,base-110,person.x,base-101);
  }
  oval(person.x,base,22,4,'#030f1b77');
  worker(person.x,base,1.17);
  ctx.restore();
  // A fixed section map remains legible above the touch controls.
  rect(350,465,500,120,'#051521f2');
  for(let i=0;i<3;i++){
    const y=474+i*35;
    rect(360,y,480,32,i===level?'#224759':'#102533');
    text(rooms[i][0],472,y+21,16,light);text(rooms[i][1],730,y+21,16,i===1?yellow:light);
    text('P'+(3-i),600,y+21,15,'#8ab6be');
  }
  if(job==='night')ops.checklist(rooms);
  const x=360+person.x*.4,y=503+pos*35;
  glow(x,y,13,'#69ffdda3');oval(x,y,5,5,'#76ffe1');
}
function cabin(){
  rect(0,0,1200,675,grad(0,675,'#071928','#244555','#051624'));
  for(let x=0;x<1200;x+=145){
    rect(x,60,8,560,'#102632');rect(x+8,63,2,477,'#406170');
    for(let i=0;i<7;i++)oval(x+4,92+67*i,2,2,steel);
  }
  for(let i=0;i<4;i++){
    const y=86+i*15;rect(0,y,1200,13,grad(y,y+13,ink,i===1?'#d0502d':steel,ink));
    for(let x=33;x<1200;x+=138)rect(x,y,6,13,'#1a303d');
  }
  for(const x of [127,379,689,1012]){
    rect(x-64,142,128,12,ink);rect(x-51,151,102,5,'#dbfff9');
    glow(x,157,130,'#b6ffe432');poly('#c6f7ff0b',x-53,156,x+53,156,x+154,494,x-160,494);
  }
  for(const x of [69,755,956]){
    rect(x-4,206,156,110,'#557489');rect(x,210,148,102,ink);
    rect(x+8,218,132,86,grad(218,304,'#d58a6e','#ffce8a','#367989','#104a61'));
    for(let i=0;i<10;i++)rect(x+11+(i*43)%101,269+i*3+sin(t+i),28,1,'#ffe9aa87');
    rect(x+67,216,8,90,ink);rect(x+5,259,136,7,ink);
    if(x===69)continue;
    for(let i=0;i<3;i++){
      const a=x+i*42;
      rect(a,377,28,101,ink);oval(a+14,377,14,12,light);
      rect(a+2,377,24,92,'#7e9b9c');rect(a+5,377,6,92,'#bedbd8');
      rect(a,391,28,10,yellow);rect(a+10,353,9,12,steel);rect(a,429,28,9,ink);
    }
  }
  rect(259,208,157,145,ink);rect(265,214,145,133,'#315564');
  for(let i=0;i<3;i++){
    const x=270+47*i;
    rect(x,218,43,120,'#193643');rect(x+3,220,37,116,'#426574');
    for(let j=0;j<4;j++)rect(x+9,229+j*5,24,2,ink);
    rect(x+5,270,4,13,yellow);
  }
  if(!suit){rect(316,214,44,129,ink);oval(338,246,14,13,yellow);rect(333,242,18,8,ink);rect(328,264,22,56,orange)}
  text('MÓDULO  02',568,235,25,light);text('MERGULHO   ↘',569,266,17,yellow);
  const a=438,b=730;
  for(let x=0;x<1150;x+=98){
    line(x,510,x+98,667,ink,14);line(x+98,510,x,667,ink,14);
  }
  rect(0,354,a,320,'#112b39');rect(0,354,a,21,steel);
  for(let i=0;i<15;i++){
    const x=a+i*(b-a)/15,y=354+i*10;
    rect(x,y,22,26,ink);rect(x,y,22,5,yellow);
  }
  rect(b,504,1200-b,21,steel);rect(0,354,a,4,yellow);rect(b,504,470,4,yellow);
  handrail(a,354,b,504);handrail(1058,504,1200,504);
  rect(875,498,152,20,ink);rect(881,502,139,6,'#57eddb');
  for(let i=0;i<7;i++)rect(887,528+19*i,56,4,steel);
  for(const x of [884,943])rect(x,510,5,150,yellow);
  glow(950,503,104,'#32dddd40');
  text('← PISO 2',90,195,15,light);
  if(!suit)pin(338,204,'EQUIPAMENTO');else pin(947,406,'ESCOTILHA');
  const y=354+150*clamp((person.x-a)/(b-a),0,1);
  worker(person.x,y,1.16);
}
function swimmer(p,helper){
  ctx.save();ctx.translate(p.x,p.y+2*sin(t*2.8));
  ctx.scale(p.heading,1);
  ctx.rotate(helper?-.25:Math.atan2(p.vy,130));
  const suitColor=helper?'#f27c32':'#163b4b';
  ctx.lineCap='round';
  for(const side of [-1,1]){
    const kick=side*sin(t*5)*(helper?3:12);
    line(-15,0,-36,5+kick*.6,suitColor,10);line(-36,5+kick*.6,-52,kick,ink,8);
    poly(side===1?yellow:'#b9833b',-50,kick-3,-75,kick*1.4-7,-77,kick*1.4+3,-50,kick+3);
  }
  line(-14,0,17,0,suitColor,19);line(-16,-11,12,-12,'#a5bac1',10);
  rect(-8,-17,5,26,ink);rect(8,-17,5,20,ink);
  oval(27,-2,13,12,helper?orange:yellow);rect(29,-7,12,10,ink);rect(32,-6,8,5,'#79e7ec');
  line(10,3,22,15,suitColor,9);line(22,15,40,8,ink,7);rect(37,4,10,7,steel);
  line(30,6,26,12,ink,3);line(26,12,14,-10,ink,3);
  ctx.restore();
  ctx.strokeStyle='#ceffff80';ctx.lineWidth=1;
  for(let i=0;i<12;i++){
    const u=(t*.56+i*.083)%1;
    ctx.beginPath();ctx.arc(p.x+p.heading*27+9*sin(u*9+i),p.y-u*97,1+u*3,0,tau);ctx.stroke();
  }
}
function ocean(){
  const d=diver,goal=rescued?hatch:target;
  const camera=clamp(d.y-325,0,diveLimit-530);
  // Distant water moves more slowly than the structure and the rescue line.
  rect(0,0,1200,675,grad(-camera,2300-camera,'#267d91','#0d4b65','#08304b','#041c36','#010c1c'));
  ctx.save();ctx.translate(0,-camera*.55);
  for(let i=0;i<8;i++){
    const x=90+i*182+24*sin(t*.25+i);
    poly(grad(0,1160,'#a4faff22','#6fcce500'),x,0,x+50,0,x-280,1160,x-500,1160);
  }
  // The aft columns disappear into the haze behind the flexible risers.
  for(const x of [285,890]){
    rect(x-87,0,174,520,'#04203380');
    rect(x-74,0,32,520,'#35657636');
    for(let i=0;i<6;i++)rect(x-87,55+i*82,174,3,'#04243766');
    rect(x-164,505,328,91,'#05243199');
  }
  for(let i=0;i<32;i++){
    const x=1300-(t*29+i*95)%1450,y=210+i*14+Math.floor(i/11)*300+19*sin(t+i);
    const c=i<11?'#072d41':'#02162bcc';
    oval(x,y,13,4,c);poly(c,x+10,y,x+18,y-6,x+18,y+5);
  }
  // A drifting group of jellyfish in the deeper, darker water.
  for(let i=0;i<5;i++){
    const x=925+i*53+18*sin(t*.3+i),y=965+83*i+28*sin(t*.5+i*7);
    const r=12+6*sin(i*8)+2*sin(t*2+i);
    glow(x,y,3*r,'#62d9f21e');
    for(let j=-2;j<=2;j++){
      ctx.beginPath();ctx.moveTo(x+j*r*.28,y);
      ctx.bezierCurveTo(x+j*5+9*sin(t+i),y+r,x+j*5-9,y+r*1.4,x+j*6+8*cos(t+j),y+r*2.5);
      ctx.strokeStyle='#74cddb50';ctx.lineWidth=1;ctx.stroke();
    }
    ctx.beginPath();ctx.ellipse(x,y,r,14,0,Math.PI,tau);
    ctx.fillStyle='#87e2ee50';ctx.fill();
    oval(x,y,r,2,'#a3e5ed77');
  }
  ctx.restore();
  ctx.save();ctx.translate(0,-camera);
  if(camera<680){
    // Submerged hulls on either side of the open water beneath the rig.
    for(const x of [86,1114]){
      const paint=ctx.createLinearGradient(x-123,0,x+123,0);
      paint.addColorStop(0,'#041d2c');paint.addColorStop(.64,'#155060');paint.addColorStop(1,'#061c28');
      rect(x-123,0,246,571,paint);
      for(let j=-3;j<=3;j++)rect(x+34*j,0,2,571,'#03192750');
      for(let i=0;i<5;i++){
        const y=45+i*109;
        rect(x-123,y,246,5,'#062937');rect(x-123,y,246,1,'#4b8383');
        for(const side of [-1,1]){
          rect(x+side*92,y+28,11,49,'#4d7173');
          for(let j=0;j<24;j++)oval(x+side*116+sin(j*235+i)*9,y+sin(j*11)*34,2+j%5,2+j%4,'#34664e99');
        }
      }
      rect(x-216,565,432,110,grad(565,675,'#24515a','#092632','#031926'));
      rect(x-216,573,432,5,'#071f2d');
      for(let j=-4;j<=4;j++)rect(x+46*j,579,2,96,'#031b28');
    }
  }
  // Suspended lines continue into open water below the search area.
  for(const x of [135,1065]){
    const end=x<600?-90:1290;
    line(x,675,end,2250,'#04182a',10);
    line(x+2,675,end+2,2250,'#2b5263',2);
  }
  for(let i=0;i<6;i++){
    const offset=i-2.5;
    const pathX=y=>578+offset*(31+55*(1-Math.exp(-((y/655)**2))))+64*sin(y/455);
    for(let j=Math.floor(camera/44);j*44<camera+675;j++){
      const y=j*44,a=pathX(y),b=pathX(y+44);
      line(a,y,b,y+44,'#031422',16);line(a+2,y,b+2,y+44,'#225063',6);
      if(j%3===0)rect(a-10,y,20,8,'#826a48');
      if(j%18===7 && i%2===0){
        rect(a-14,y-33,28,66,'#7f4f26');
        rect(a-9,y-33,13,66,'#cc8841');
        for(const dy of [-29,20])rect(a-15,y+dy,30,9,ink);
      }
    }
  }
  // Graduated descent line alongside the search area.
  for(let m=20;m<=70;m+=2){
    const y=hatch.y+m*pixelsPerMeter;
    if(y<camera-60 || y>camera+740)continue;
    line(260,m===20?675:y-60,260,y,'#73a49f',2);
    rect(257,y,6,9,'#d7bf7a');
    if(m%10===0){
      rect(210,y-14,50,26,'#092332');rect(207,y-14,3,26,'#efb353');
      text(m+' m',235,y+5,15,'#f9d79d');
    }
  }
  for(let i=0;i<220;i++){
    const x=(i*137.5+sin(t+i)*5)%1200,y=800-((t*10+i*67+camera*.85)%800);
    rect(x,y+camera,1+i%2,1+i%2,'#bdfffb55');
  }
  rect(860,0,180,73,ink);rect(886,65,128,8,'#59f8d8');glow(950,73,175,'#6fffe76d');
  for(let j=0;j<5;j++)rect(924,74+j*10,52,4,'#699794');
  for(const x of [920,976])rect(x,72,4,52,yellow);
  const light=ctx.createRadialGradient(0,0,8,0,0,357);
  light.addColorStop(0,'#c2fff784');light.addColorStop(1,'#a4faff00');
  ctx.save();ctx.translate(d.x,d.y+8);ctx.rotate((d.heading<0?Math.PI:0)+d.heading*Math.atan2(d.vy,130));
  poly(light,40,-4,375,-113,375,117,40,4);ctx.restore();
  const separation=Math.max(0,52-dist(d,buddy));
  if(!rescued){
    glow(target.x,target.y,116,'#ff71215e');pin(target.x,target.y-35-separation,'SOS');
    oval(target.x,target.y-23-separation,5,5,'#ffbc55');
  }else{
    if(dist(d,hatch)>=90)pin(hatch.x,hatch.y+86,'SAÍDA ↑');
    line(buddy.x,buddy.y-separation,d.x,d.y,'#ffe2a3',2);
  }
  // Separate their silhouettes when the player hovers directly over the SOS.
  swimmer({...buddy,y:buddy.y-separation,heading:rescued?d.heading:1},true);
  swimmer(d,false);
  if(dist(d,goal)>95){
    ctx.save();ctx.translate(d.x,d.y);ctx.rotate(Math.atan2(goal.y-d.y,goal.x-d.x));
    poly(rescued?'#80fdda':'#ffc564',59,-7,74,0,59,7);ctx.restore();
  }
  ctx.restore();
  rect(22,81,175,7,'#021927');rect(22,81,air*1.75,7,air<22?'#ff7043':'#5df4d0');
}
let last=performance.now();
function frame(now){
  const dt=clamp((now-last)/1000,0,.05);last=now;
  update(dt);soundscape();
  if(stage==='crane'||stage==='rov')ops.draw(stage,t);
  else if(stage==='module')interior();
  else if(stage==='inside')cabin();
  else if(stage==='dive')ocean();
  else exterior();
  if(stage==='done')ops.report();
  info();
  if(paused)rect(0,0,1200,675,'#03132099');
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
