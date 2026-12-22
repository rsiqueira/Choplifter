'use strict';
// Illustrative motion and topic screens. No external data or control interface.
function instruments(T){
  function panel(){
    const el=document.createElement('canvas');el.width=960;el.height=600;
    const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    return {tex,g:el.getContext('2d')};
  }
  const {g,tex}=panel();
  const pages=[
    ['Comunicação / Terra',['Enlace A','Enlace B','Latência','Recepção'],[84,71,128,16],['%','%','ms','Mb/s']],
    ['Água produzida',['Vazão','Temperatura','Nível','Salinidade'],[342,40.8,64,31],['m³/h','°C','%','g/L']],
    ['Sumário de alarmes',['Processo','Utilidades','Comunicação','Elétrica'],[4,2,3,1],['','','','']],
    ['Inventário técnico',['Linhas','Vasos','Motores','Válvulas'],[84,28,43,126],['','','','']],
    ['Produção / Gás',['Admissão','Filtro A','Filtro B','Exportação'],[40.8,31.2,30.6,28.1],['°C','°C','°C','°C']]
  ].map(([title,names,base,units],id)=>{
    const {g,tex}=panel();
    const ink='#15212f',paper='#d6dcdb',colors=['#70ebf8','#ffc54c','#e8a6ff','#acfb82'];
    function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
    function print(s,x,y,c=ink,size=19){
      g.fillStyle=c;g.font='bold '+size+'px monospace';g.fillText(s,x,y);
    }
    function refresh(t){
      const stamp=s=>new Date((18*3600+8*60+s)*1000).toISOString().slice(11,19);
      rect(paper,0,0,960,600);rect(ink,0,0,960,43);
      print('CCR-02  |  '+title,14,29,'white',23);
      print('SIM   '+stamp(t),733,29,'#8cedc4',22);
      // Sample by simulation time so seeking reproduces the same history.
      function signal(i,s){
        const phase=s*(.31+.07*i)+i*1.9+id;
        return Math.sin(phase)+.42*Math.cos(phase*3.6)+.19*Math.sin(7*s+i)+.08*Math.cos(13*s);
      }
      const reading=(i,s)=>base[i]*(1+.043*signal(i,s));
      names.forEach((name,i)=>{
        const x=10+i*237;
        rect('#889597',x,53,228,98);rect('#edf1ed',x+2,55,224,94);
        print(name,x+10,80);
        const val=id<2||id===4?reading(i,t).toFixed(1).replace('.',','):base[i];
        rect(ink,x+9,91,176,46);print(val+' '+units[i],x+16,123,colors[i],24);
        rect('#a5b2b6',x+197,65,16,72);
        const h=30+7*i+8*signal(i,t);
        rect('#277c78',x+197,137-h,16,h);
      });
      if(id===0){
        rect(ink,10,162,940,420);
        for(let i=0;i<2;i++){
          const y=213+83*i;
          print('LINK '+(i?'B':'A'),35,y,colors[i],24);
          const strength=Math.round(reading(i,t)*.34);
          for(let j=0;j<34;j++)rect(j<strength?colors[i]:'#394658',150+j*18,y-27,14,34);
          print(i?'RESERVA':'ATIVO',794,y,colors[i],23);
        }
        const events=['Recepção de telemetria','Sincronismo confirmado','Pacote de vídeo recebido','Dados do convés recebidos'];
        for(let i=0;i<6;i++){
          const n=Math.floor(t)-i,y=365+i*38;
          rect(i%2?'#233444':'#31465a',22,y-25,914,34);
          print(stamp(n)+'    RX-'+(n%2?'B':'A')+'    '+events[n%4],40,y,paper,21);
          print('OK  '+(4000+n),790,y,'#82efb6',20);
        }
      }else if(id===2){
        rect(ink,10,162,940,420);
        print('HORA       TAG          ESTADO    DESCRIÇÃO',26,192,paper);
        const events=['Falha de comunicação com o host','Defeito no driver de comunicação','Desvio de temperatura','Canal 2 indisponível','Retorno do sinal'];
        for(let i=0;i<10;i++){
          const y=228+i*36,c=['#ff8377','#ffda74','#a6ebba'][i%3];
          if(i%2===0)rect('#263444',15,y-23,930,32);
          print(stamp(t-i*13),26,y,c);print('SIM-'+(245+i*12),151,y,c);
          print(['ATIVO','RECONH.','NORMAL'][i%3],301,y,c);
          print(events[i%5],418,y,c);
        }
      }else{
        if(id===1){
          rect('#f3f6f4',10,162,940,206);
          for(let i=0;i<4;i++){
            const x=41+237*i,level=i?47+13*signal(i,t):reading(2,t);
            rect('#566579',x,180,76,168);rect('#d3e1e6',x+4,184,68,160);
            rect('#1589ae',x+4,344-level*1.6,68,level*1.6);
            for(let k=0;k<11;k++)rect(ink,x,183+k*16,k%5?11:22,2);
            print('TK-0'+(i+1),x+87,227);
            print(level.toFixed(1)+'%',x+87,289,ink,24);
          }
        }
        if(id===4){
          // Simulated process schematic with two parallel filter trains.
          rect('#f0f3f1',10,162,940,206);
          const pipe='#16766f';
          rect(pipe,65,262,830,7);
          for(const x of [238,630]){
            rect(pipe,x,214,7,104);
            for(const y of [214,311])rect(pipe,238,y,398,7);
          }
          rect('#f0f3f1',245,254,385,22);
          for(const [x,y,tag] of [[74,265,'V-01'],[394,217,'F-A'],[394,314,'F-B'],[733,265,'E-02']]){
            g.beginPath();g.roundRect(x,y-33,127,66,28);
            g.fillStyle='#bbd5d6';g.fill();g.strokeStyle=ink;g.lineWidth=3;g.stroke();
            print(tag,x+31,y+8,ink,25);
            g.fillStyle=pipe;g.beginPath();g.moveTo(x+150,y-12);g.lineTo(x+166,y);g.lineTo(x+150,y+12);g.fill();
          }
          for(const y of [214,311]){
            for(let x=252+t*63%48;x<388;x+=48)rect('#83efb9',x,y,17,7);
          }
          print('ENTRADA',94,207);print('SAÍDA',762,207);
        }
        for(let row=id===3?0:1;row<2;row++){
          const y=162+row*216;
          rect(ink,10,y,940,206);
          for(let j=0;j<13;j++)rect('#42505d',173+62*j,y+12,1,157);
          for(let j=0;j<6;j++)rect('#42505d',173,y+13+j*31,745,1);
          for(let i=0;i<2;i++){
            const k=id===1?i:row*2+i;
            print(names[k],21,y+48+i*70,colors[k],17);
            print('CH-0'+(k+1),21,y+71+i*70,paper,16);
            g.beginPath();
            for(let j=0;j<=372;j++){
              const s=t-60+j/6.2;
              const wave=16*signal(k,s);
              const step=37*(1-((s+120+k*4)%17)/17)-18;
              g.lineTo(173+2*j,y+54+i*69-(id===3?step:wave));
            }
            g.lineWidth=3;g.strokeStyle=colors[k];g.stroke();
          }
          for(let j=0;j<=4;j++)print(stamp(t-60+15*j),134+186*j,y+192,paper,15);
        }
      }
      tex.needsUpdate=true;
    }
    return {tex,refresh};
  });
  const topics=pages.map(p=>p.tex);
  const ticks=pages.map(()=>null);
  let attitudeTick=-1;
  const signals=[
    ['PITCH','Longitudinal','°',t=>.71*Math.sin(t*.74)+.13*Math.cos(t*1.57)],
    ['ROLL','Lateral','°',t=>1.32*Math.sin(t*.63+2)+.23*Math.cos(1.34*t)],
    ['HEAVE','Vertical',' m',t=>.48*Math.cos(t*.78-.8)]
  ];
  function draw(t){
    // Offset the uploads instead of replacing five large textures in one frame.
    pages.forEach((page,i)=>{
      const tick=Math.floor(t*4-i/pages.length);
      if(ticks[i]===tick)return;
      ticks[i]=tick;page.refresh((tick+i/pages.length)/4);
    });
    const tick=Math.floor(t*6);
    if(tick===attitudeTick)return;
    attitudeTick=tick;
    const text=(s,x,y,size,color='#e3f6fa')=>{
      g.font='bold '+size+'px monospace';g.fillStyle=color;g.fillText(s,x,y);
    };
    g.fillStyle='#0c2036';g.fillRect(0,0,960,600);
    text('RIG 02    /    MOVIMENTO',30,52,32);
    text('SIMULAÇÃO',737,50,26,'#7ce8ba');
    const pitch=signals[0][3](t),roll=signals[1][3](t);
    g.save();g.translate(230,295);
    g.beginPath();g.arc(0,0,189,0,2*Math.PI);g.clip();
    g.save();g.rotate(-roll*Math.PI/180);g.translate(0,pitch*20);
    g.fillStyle='#23739d';g.fillRect(-220,-250,440,250);
    g.fillStyle='#795640';g.fillRect(-220,0,440,250);
    g.fillStyle='white';g.fillRect(-220,-2,440,4);
    for(let i=-4;i<=4;i++)if(i){
      const w=i%2?44:84;
      g.fillRect(-w/2,-i*40,w,2);if(!(i%2))text(String(2*i),54,-i*40+7,19);
    }
    g.restore();
    g.fillStyle='#ffcf46';g.fillRect(-150,-4,108,8);g.fillRect(42,-4,108,8);g.fillRect(-6,-6,12,12);
    g.restore();
    text('ATITUDE',159,535,29);
    signals.forEach(([name,desc,unit,fn],i)=>{
      const y=92+i*154;
      g.fillStyle='#163850';g.fillRect(457,y,473,145);
      text(name,473,y+36,28);text(desc,619,y+36,24,'#aecddc');
      text(fn(t).toFixed(2).replace('.',',')+unit,473,y+103,37,'#ffdc93');
      g.beginPath();
      for(let j=0;j<=240;j++)g.lineTo(674+j,y+90-28*fn(t+(j-240)*.12));
      g.strokeStyle='#76efea';g.lineWidth=3;g.stroke();
    });
    text('Histórico de 30 s   •   Sensores virtuais',290,583,22,'#9abacf');
    tex.needsUpdate=true;
  }
  draw(30);return {tex,topics,draw};
}
