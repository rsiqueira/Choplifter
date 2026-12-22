'use strict';
// Illustrative motion and topic screens. No external data or control interface.
function instruments(T){
  function panel(){
    const el=document.createElement('canvas');el.width=960;el.height=600;
    const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    return {tex,g:el.getContext('2d')};
  }
  const {g,tex}=panel();
  const topics=[
    ['CENTRO EM TERRA','Telemetria recebida','Vídeo do convés','Registro de eventos'],
    ['MEIO AMBIENTE','Água produzida','Amostras em análise','Resíduos para terra'],
    ['SEGURANÇA','Equipe embarcada','Áreas monitoradas','Pontos de encontro'],
    ['DESCOMISSIONAMENTO','Inventário de ativos','Plano de retirada','Monitoramento ambiental']
  ].map(([name,...rows])=>{
    const {tex,g}=panel();
    g.fillStyle='#eef5f8';g.fillRect(0,0,960,600);
    g.fillStyle='#075668';g.fillRect(0,0,960,126);
    g.fillStyle='white';g.font='bold 54px sans-serif';g.fillText(name,42,82,880);
    rows.forEach((r,i)=>{
      g.fillStyle='#11a586';g.fillRect(53,191+i*108,29,29);
      g.fillStyle='#153443';g.fillText(r,123,224+i*108,807);
    });
    g.fillStyle='#284157';g.fillRect(0,508,960,92);
    g.fillStyle='white';g.font='36px monospace';g.fillText('RIG 02  /  SIMULAÇÃO',44,567);
    return tex;
  });
  const signals=[
    ['PITCH','Longitudinal','°',t=>.71*Math.sin(t*.74)+.13*Math.cos(t*1.57)],
    ['ROLL','Lateral','°',t=>1.32*Math.sin(t*.63+2)+.23*Math.cos(1.34*t)],
    ['HEAVE','Vertical',' m',t=>.48*Math.cos(t*.78-.8)]
  ];
  function draw(t){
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
  draw(0);return {tex,topics,draw};
}
