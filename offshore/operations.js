'use strict';
function createOperations({ctx,rect,line,oval,grad,glow,text,pin,poly,clamp,dist,ping,change,motion}){
  const orange='#fc6437',light='#d6e7eb';
  const {sin,cos,PI}=Math,ink='#061827',mint='#65fadd',gold='#ffc24f',steel='#658395';
  const checks=new Set(),photos=new Map();
  const sites=[
    {name:'Antena',x:650,y:140},{name:'Guindaste',x:890,y:198},
    {name:'Baleeira',x:701,y:453}
  ];
  const home={name:'Helideque',x:380,y:366};
  const floor=1225, wreck={x:310,y:floor-10};
  let drone,crane,rov,returning,flash,step,signal,pending;
  function reset(){
    pending=null;checks.clear();photos.clear();flash=0;step=0;signal=0;returning=false;
    drone={x:home.x,y:home.y,vx:0,vy:0};
    crane={x:500,y:365,vx:0,vy:0,swing:0,omega:0};
    rov={x:850,y:0,vx:0,vy:0,arm:0};
  }
  reset();
  function inspect(room,rooms){
    if(!room)return;
    if(checks.size===rooms.flat().length && room==='Controle'){change('drone');return}
    if(!checks.has(room)){checks.add(room);ping(620)}
  }
  function roundHint(room,rooms){
    if(checks.size===6)return room==='Controle'?[true,'Espaço · Pilotar drone']:[false,'Vá ao Controle no P3 para pilotar o drone'];
    if(room&&!checks.has(room))return [true,'Espaço · Inspecionar '+room];
    const next=rooms.flat().find(r=>!checks.has(r));
    const n=3-rooms.findIndex(row=>row.includes(next));
    return [false,(room?'Verificado · ':'')+'Pendente: '+next+' no P'+n];
  }
  function roundMarkers(rooms,h){
    rooms.forEach((row,i)=>row.forEach((r,j)=>{
      if(!checks.has(r)||checks.size===6&&r==='Controle')
        pin(i===1?(j?1104:88):(j?974:223),i*h-113,checks.size===6?'DRONE':'INSPECIONAR');
    }));
  }
  function checklist(rooms){
    rooms.forEach((row,i)=>row.forEach((r,j)=>{
      const x=j?816:385,y=490+i*35;
      rect(x-8,y-8,16,16,checks.has(r)?mint:gold);
      if(checks.has(r)){line(x-5,y,x-1,y+4,ink,2);line(x-1,y+4,x+5,y-5,ink,2)}
      else rect(x-6,y-6,12,12,ink);
    }));
  }
  const subject=()=>sites.filter(s=>!photos.has(s)).sort((a,b)=>dist(a,drone)-dist(b,drone))[0]||home;
  const speed=v=>Math.hypot(v.vx,v.vy);
  const hook=()=>crane.x+crane.swing;
  const overSea=()=>hook()>=810;
  const overDeck=()=>hook()<=560;
  const reach=()=>Math.hypot(rov.x-wreck.x,(rov.y-wreck.y)*4)<102;
  const dock=()=>rov.y<15 && Math.abs(rov.x-850)<100;
  function hint(stage){
    if(stage==='drone'){
      const s=subject(),land=s===home;
      if(dist(drone,s)>65)return [false,land?'Volte ao H para pousar':'Voe até o alvo · '+s.name];
      if(speed(drone)>45)return [false,'Solte as setas para estabilizar'];
      return [true,land?'Espaço · Pousar drone':'Espaço · Fotografar '+s.name];
    }
    if(stage==='crane'){
      if(returning?overDeck():overSea()){
        if(crane.y<(returning?365:497))return [false,returning?'↓ Apoie os robôs no convés':'↓ Baixe o ROV até a água'];
        return [true,returning?'Espaço · Desengatar carga':'Espaço · Pilotar ROV'];
      }
      if(crane.y>282)return [false,'↑ Içe a carga acima da faixa amarela'];
      return [false,returning?'← Leve a carga até o convés':'→ Desloque a carga sobre a água'];
    }
    if(rov.arm>0 && !returning)return [false,'Braço mecânico · Acoplando…'];
    if(returning){
      if(dock())return [true,'Espaço · Engatar no guindaste'];
      return [false,rov.y>15?'↑ Suba com o ROV recuperado':(rov.x<850?'→':'←')+' Aproxime-se do gancho'];
    }
    if(reach())return [true,'Espaço · Acoplar braço mecânico'];
    return [false,rov.y<1160?'↓ Desça até o sinal a 1.225 m':(Math.abs(rov.x-wreck.x)<85?'↓':rov.x<310?'→':'←')+' Aproxime-se do ROV laranja'];
  }
  function act(stage){
    if(!hint(stage)[0])return;
    if(stage==='drone'){
      const s=subject();
      if(s===home){change('done');return}
      pending=s;flash=.17;ping(995,.12);
    }else if(stage==='crane'){
      change(returning?'done':'rov');ping(380);
    }else if(returning){
      crane.x=850;crane.y=497;crane.swing=crane.omega=crane.vx=crane.vy=0;change('crane');
    }else{rov.arm=.01;rov.vx=rov.vy=0;ping(310)}
  }
  function move(v,dt,dx,dy,sx,sy){
    const a=1-Math.exp(-dt*6);
    v.vx+=(dx*sx-v.vx)*a;v.vy+=(dy*sy-v.vy)*a;
    v.x+=dt*v.vx;v.y+=dt*v.vy;
  }
  function update(stage,dt,dx,dy){
    step+=dt;
    if(stage==='drone'){
      flash=Math.max(0,flash-dt);
      move(drone,dt,dx,dy,200,180);
      drone.x=clamp(drone.x,65,1135);drone.y=clamp(drone.y,95,525);
    }else if(stage==='crane'){
      const c=crane,old=c.vx;
      if(c.y>282)dx=0;
      c.vx=dx*176;c.vy=dy*152;
      c.x=clamp(c.x+c.vx*dt,500,860);
      c.omega+=(-19*c.swing-3.7*c.omega)*dt-(c.vx-old)*.4;
      c.swing+=dt*c.omega;
      c.y=clamp(c.y+c.vy*dt,212,overSea()?497:overDeck()?365:282);
    }else if(rov.arm && !returning){
      rov.arm=Math.min(1,rov.arm+dt);
      if(rov.arm===1){returning=true;ping(680)}
    }else{
      move(rov,dt,dx,dy,182,returning?62:70);
      rov.y=clamp(rov.y,0,floor-8);rov.x=clamp(rov.x,100,1100);
      signal-=dt;
      if(signal<0){
        signal=returning?3:clamp((floor-rov.y)/180,.8,4);
        ping(returning?460:620,.65);
      }
    }
  }
  function metrics(stage){
    if(stage==='drone')return 'FOTOS '+photos.size+'/3';
    if(stage==='crane')return returning?'RECOLHIMENTO':'LANÇAMENTO';
    return Math.round(rov.y)+' m · '+(returning?'RETORNO':'BUSCA');
  }
  function rpm(stage){
    if(stage==='drone')return .28+speed(drone)/360;
    if(stage==='rov')return .12+speed(rov)/235;
    if(stage==='crane')return speed(crane)/250;
    return 0;
  }
  function nightSky(t){
    rect(0,0,1200,463,grad(0,463,'#030c25','#112c51','#3a627c'));
    for(let i=0;i<145;i++)rect(i*319%1200,i*i*117%409,2,2,'#e4f6ff96');
    glow(260,154,135,'#bde6ff69');oval(260,154,34,34,'#f2fafb');
    rect(0,463,1200,212,'#02142ae2');
    for(let i=0;i<89;i++)rect(250+sin(i*71+t)*i*.65,465+i*2,10+i%28,2,'#bbe9ff42');
  }
  function report(){
    for(const [site,shot] of photos){
      const x=634+sites.indexOf(site)*176;
      rect(x-4,461,168,141,ink);ctx.drawImage(shot,x,465,160,106);
      text(site.name,x+80,591,16,mint);
    }
  }
  function aircraft(t){
    // Capture the scene before drawing the aircraft, reticle and labels.
    if(pending){
      const shot=document.createElement('canvas');shot.width=170;shot.height=112;
      shot.getContext('2d').drawImage(ctx.canvas,pending.x-85,pending.y-56,170,112,0,0,170,112);
      photos.set(pending,shot);pending=null;
    }
    const d=drone,s=subject();
    ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.vx*.00065);
    poly('#adfaff29',-4,8,4,8,72,115,-72,115);
    for(const side of [-1,1]){
      line(0,1,side*28,-5,ink,5);line(side*28,-5,side*28,-12,steel,5);
      oval(side*28,-12,16,2,'#d6f7ffa6');
      line(side*28,-12,side*28+15*sin(t*62),-12,'white',2);
      rect(side*28-3,-7,6,4,side<0?orange:mint);
      glow(side*28,-6,12,side<0?'#ff5533bf':'#33ffcea9');
    }
    rect(-17,-7,34,12,'#dae5e6');rect(-9,-8,18,5,gold);
    oval(0,8,7,6,ink);oval(0,8,3,3,mint);ctx.restore();
    const near=dist(d,s)<65,col=near?mint:gold;
    for(const x of [-1,1])for(const y of [-1,1]){
      line(d.x+x*52,d.y+y*36,d.x+x*35,d.y+y*36,col);
      line(d.x+x*52,d.y+y*36,d.x+x*52,d.y+y*21,col);
    }
    pin(s.x,s.y-38,s.name.toUpperCase());
    for(const [site,shot] of photos){
      const y=108+sites.indexOf(site)*97;
      rect(30,y,116,91,ink);ctx.drawImage(shot,34,y+4,108,64);text(site.name,88,y+84,14,mint);
    }
    if(flash>0&&!motion.matches){ctx.save();ctx.globalAlpha=flash;rect(0,0,1200,675,'white');ctx.restore()}
  }
  function robot(x,y,lost=false){
    ctx.save();ctx.translate(x,y);
    const paint=lost?orange:gold;
    rect(-53,-25,106,42,ink);
    for(let i=-1;i<=1;i++){
      oval(i*32,-4,15,15,steel);oval(i*32,-4,12,12,ink);
      const ang=lost?0:step*27;
      for(let j=0;j<3;j++)line(i*32,-4,i*32+10*cos(ang+j*2.094),-4+10*sin(ang+j*2.094),'#a2b9b4',4);
    }
    for(const k of [-1,1]){
      rect(k*53-3,-25,6,53,paint);
      rect(k*53-6,-13,12,8,lost?'#873421':mint);
      if(!lost)glow(k*53,-9,22,'#d7ffff86');
    }
    rect(-59,-32,118,14,paint);rect(-57,-31,114,3,'#ffde94');
    rect(-59,18,118,6,paint);rect(-47,24,94,7,ink);
    rect(-18,-42,36,12,ink);rect(-9,-39,18,5,lost?'#fd5343':mint);
    rect(-22,10,44,14,ink);text(lost?'R–01':'R–02',0,21,12,'white');
    ctx.restore();
  }
  function hoist(){
    const c=crane,x=hook(),y=c.y;
    rect(0,0,1200,675,grad(0,675,'#092a47','#548b9f','#ffca80','#112c46'));
    glow(962,276,210,'#ffc85a88');oval(962,276,45,45,'#ffdf9e');
    rect(0,436,1200,239,grad(436,675,'#577e83','#12485e','#061f36'));
    for(let i=0;i<192;i++)rect((i*273.7+sin(step+i)*12)%1200,440+i*1.22,25+i%74,2,'#d4faff3a');
    rect(0,398,688,277,ink);rect(0,397,688,12,steel);
    for(let i=0;i<34;i++)line(i*20,415,i*20+10,436,gold,8);
    for(let j=0;j<4;j++){
      const u=26+86*j;
      rect(u,206,69,191,grad(206,397,'#a3b3ab','#183549'));oval(u+34,206,34,10,steel);
      for(let k=0;k<4;k++)rect(u-2,230+k*43,73,7,ink);
    }
    rect(255,105,70,292,'#ad642b');rect(264,107,24,291,gold);
    rect(223,171,139,83,'#19506a');rect(229,176,127,47,ink);rect(242,179,42,40,steel);
    for(let i=0;i<17;i++){
      const u=191+i*44;
      line(u,99,u+44,143,gold,5);line(u,143,u+44,99,'#9a5226',4);
    }
    for(const v of [99,143])rect(182,v,766,9,gold);
    rect(c.x-33,137,66,18,ink);rect(c.x-29,141,58,9,orange);
    line(c.x,154,x,y-84,ink,4);
    for(const u of [-1,1])line(x,y-84,x+u*(returning?62:44),y-27,ink,3);
    oval(x,y-84,8,8,gold);
    for(let i=0;i<26;i++)rect(418+i*20,282,12,2,'#ffe59eaa');
    if(returning){
      robot(x+62,y,true);robot(x-62,y);line(x-10,y,x+10,y,gold,6);
    }else robot(x,y);
    if(!returning&&!overSea())pin(857,486,'LANÇAR');
    if(returning&&!overDeck())pin(489,396,'CONVÉS');
    if(y>404&&overSea())rect(x-124,436,248,Math.max(0,y-404),'#02618c99');
  }
  function abyss(){
    const r=rov,d=r.y,lightness=Math.max(0,1-d/620);
    const y=clamp(148+d,148,326)-Math.max(0,d-1180)*1.5;
    const bottom=y+4*(floor-d)+94;
    rect(0,0,1200,675,grad(0,675,'#082338','#031426','#010817'));
    ctx.save();ctx.globalAlpha=lightness;
    rect(0,0,1200,675,grad(0,675,'#2a98a9','#024765','#01152a'));
    for(let i=0;i<7;i++)poly('#bbffe917',i*199,0,i*199+100,0,i*199-190,650,i*199-415,650);
    ctx.restore();
    if(d<110){
      for(const x of [130,1020]){
        rect(x-80,y-320-d*4,160,364,'#103448');rect(x-108,y+44-d*4,216,60,ink);
      }
      if(returning&&!dock())pin(850,y-25-d*4,'GANCHO');
    }
    for(let i=0;i<5;i++){
      const x=470+i*63+80*sin(d*.0018+i);
      line(x,0,x-44,675,'#03111fc9',17);
      line(x+6,0,x-38,675,'#24506487',4);
      for(let j=0;j<4;j++){
        const a=(j*200+800-(d*3)%800)%800;
        rect(x-12-a*.065,a,24,12,'#625442');
      }
    }
    for(let i=0;i<21;i++){
      const x=1300-(step*24+i*99)%1460,v=(i*237+2200-d*1.4)%1100;
      if(d<460){
        oval(x,v,17,5,ink);poly(ink,x+12,v,x+25,v-8,x+25,v+8);
      }else{
        glow(x,v,15,'#52ffdc60');oval(x,v,3,2,mint);
        line(x,v,x+13,v+4*sin(step+i),'#5588b1',1);
      }
    }
    for(let i=0;i<264;i++)rect((i*39.77+sin(step+i)*8)%1200,(i*113+8000-4*d-step*9)%800,2,2,'#bbffff59');
    if(bottom<750){
      rect(0,bottom,1200,675,grad(bottom,bottom+260,'#3c5860','#082233','#010c1a'));
      for(let i=0;i<78;i++)oval(i*17,bottom+sin(i)*13,29,15,'#25424b');
      for(let i=0;i<135;i++)oval(i*79%1200,bottom+i*43%240,2+i%9,2+i%3,'#04182288');
      for(const x of [540,678,816]){
        rect(x,bottom-144,93,152,ink);rect(x+11,bottom-140,40,131,'#365361');
        for(let j=0;j<4;j++)rect(x-5,bottom-37*j,103,9,'#a97639');
        line(x+46,bottom-144,x+46,bottom-202,steel,18);
        line(x+46,bottom-202,x+102,bottom-202,steel,16);
      }
    }
    ctx.strokeStyle='#c19e56';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(837,-20);
    ctx.bezierCurveTo(800,85,r.x+68*sin(step),y-156,r.x,y-30);ctx.stroke();
    for(const dir of [-1,1]){
      ctx.save();ctx.translate(r.x+dir*53,y);ctx.scale(dir,1);
      const beam=ctx.createRadialGradient(0,0,0,0,0,356);
      beam.addColorStop(0,'#defff9a8');beam.addColorStop(1,'#71e7ff00');
      poly(beam,0,-12,330,40,270,284,0,-5);ctx.restore();
    }
    const bx=returning?r.x:wreck.x,by=returning?y+78:bottom-37;
    if(!returning){glow(bx,by,99,'#ff602566');if(!reach())pin(bx,by-47,'R–01')}
    robot(bx,by,true);
    if(r.arm){
      const ax=r.x+(bx-r.x)*r.arm,ay=y+19+(by-51-y)*r.arm;
      line(r.x,y,r.x-28,y+41,steel,10);line(r.x-28,y+41,ax,ay,gold,7);
      oval(ax,ay,6,6,steel);
    }
    robot(r.x,y);
    // Sonar shows relative direction with range compressed at large depths.
    const dx=(returning?850:wreck.x)-r.x,dy=((returning?0:wreck.y)-d)*4;
    const range=Math.max(1,Math.hypot(dx,dy)/61);
    oval(112,173,78,78,'#001421e6');
    for(const radius of [23,46,69]){
      ctx.strokeStyle='#20746f';ctx.lineWidth=1;ctx.beginPath();ctx.arc(112,173,radius,0,PI*2);ctx.stroke();
    }
    line(112,173,112+68*cos(step*2),173+68*sin(step*2),mint);
    oval(112+dx/range,173+dy/range,5,5,returning?mint:orange);
    text('SONAR',112,274,14,mint);
    rect(977,113,184,54,'#031622ca');
    text('FUNDO   1.225 m',1069,136,15,light);
    text('ALT   '+Math.round(floor-d)+' m',1069,157,15,mint);
  }
  function draw(stage,t){
    if(stage==='drone')aircraft(t);
    if(stage==='crane')hoist();
    if(stage==='rov')abyss();
  }
  return {reset,report,inspect,roundHint,roundMarkers,checklist,nightSky,draw,update,act,hint,rpm,metrics,
    handles:s=>['crane','rov','drone'].includes(s),count:()=>checks.size};
}
