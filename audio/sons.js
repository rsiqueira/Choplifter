// Síntese determinística. O ruído e as fases do rotor se repetem a cada 4 s.
const Sons = (() => {
  const rate = 32000, sin = x => Math.sin(2*Math.PI*x);
  const clamp = x => Math.max(0, Math.min(1,x));
  let seed = 729;
  const random = Float32Array.from({length:4*rate}, () => {
    seed = (1664525*seed + 1013904223) >>> 0;
    return seed/2147483648 - 1;
  });
  function air(t,hz) {
    const pos = t*hz, i = Math.floor(pos), f = pos-i;
    const base = hz*3;
    return random[base+i%(4*hz)]*(1-f) + random[base+(i+1)%(4*hz)]*f;
  }
  function rotor(t,ear) {
    // Duas pás ligeiramente assimétricas. Pulso grave seguido do corte de ar.
    const p = 11*t + .023*sin(.75*t) + .012*sin(1.25*t);
    const blade = p%1, alt = 1+.14*sin(p/2+.21);
    const slap = Math.exp(-26*blade)*clamp(80*blade);
    const wash = (.5+.5*sin(p+.10))**4;
    const w = t+ear*.83;
    const body = .44*sin(7*p)+.26*sin(11*p)+.12*sin(19*p);
    const chop = alt*(slap*(body+.5*air(t,2100)+.23*air(w,7600))
      + wash*(.22*sin(8*p)+.31*air(t,530)+.15*air(w,1900)));
    const drive = .056*sin(9*p)+.028*sin(18*p+.24*sin(2*t))
      + .018*sin(57*p+.35*sin(3*t))+.008*sin(103*p);
    return chop+drive+.08*air(t,190)+.047*air(w,880)+.015*air(w,6200);
  }
  function jet(t,ear) {
    return .38*air(t,310)+.32*air(t,1350)+.17*air(t+ear,5800)
      +.054*sin(718*t+.3*sin(4*t))+.025*sin(1450*t)+.09*sin(93*t);
  }
  // O tempo de propagação varia com a distância até cada ouvido.
  function pass(source,speed,near,duration) {
    return (t,ear) => {
      const x = speed*(t-duration/2), sign = 2*ear-1;
      const r = Math.hypot(near,x-sign*.085);
      return source(t+4-(r-near)/343,ear)*Math.sqrt((1+.92*sign*x/r)*near/r)
        *clamp(t/.6)*clamp((duration-t)/.75);
    };
  }
  const decay = (t,k) => Math.exp(-t*k);
  function shot(t) {
    return .58*air(t,12500)*decay(t,132)+.44*air(t,3300)*decay(t,36)
      +.51*sin(96*t+2.3*(1-decay(t,58)))*decay(t,32)
      +.12*sin(1260*t)*decay(t,60);
  }
  function blast(t) {
    return .86*air(t,9800)*decay(t,26)+.65*air(t,1600)*decay(t,6)
      +.6*air(t,230)*decay(t,2.6)+.48*sin(41*t+3*(1-decay(t,14)))*decay(t,5);
  }
  function debris(t) {
    let v=0;
    for(const [start,f] of [[.05,510],[.11,730],[.19,310],[.32,1200],[.46,425],[.68,860]]) {
      const x=t-start;
      if(x>0) v+=decay(start,2)*decay(x,32)*(.32*air(t,8100)+.21*sin(f*x)+.13*sin(f*2.37*x));
    }
    return v;
  }
  const clips={};
  function add(id,label,duration,fn,loop=false) {
    clips[id]={label,duration,loop,render(){
      return [0,1].map(ear=>Float32Array.from({length:Math.round(duration*rate)},(_,i)=>{
        const t=i/rate;
        const env=loop?1:clamp(t/.0009)*clamp((duration-t)/.04);
        return .94*Math.tanh(fn(t,ear)*1.28)*env;
      }));
    }};
  }
  function fx(id,label,duration,fn) {
    add(id,label,duration,(t,ear)=>{
      const early=t-(ear?.017:.012), late=t-(ear?.061:.079);
      return fn(t)+(early>0?.22*fn(early):0)+(late>0?.13*fn(late):0);
    });
  }
  add('rotor','Rotor em voo',4,rotor,true);
  add('passagem','Passagem · esquerda → direita',8,pass(rotor,49,24,8));
  add('jato','Jato rasante',4,pass(jet,92,39,4));
  add('turbina','Turbina',4,jet,true);
  fx('tiro','Disparo',.24,shot);
  fx('impacto','Impacto metálico',.36,t=>.47*air(t,9400)*decay(t,82)+.16*sin(1580*t)*decay(t,25)+.2*sin(635*t)*decay(t,40));
  fx('canhao','Canhão do tanque',.85,t=>.63*shot(.61*t)+.5*air(t,490)*decay(t,6)+.36*sin(58*t+1.8*(1-decay(t,23)))*decay(t,11));
  fx('explosao','Explosão',2.2,t=>blast(t)+(t>.13?.37*blast((t-.13)*1.6):0));
  fx('brecha','Muro cedendo',1.45,t=>.72*blast(1.5*t)+debris(t));
  fx('pouso','Patins no solo',.5,t=>.32*shot(.55*t)+.41*sin(74*t)*decay(t,16)+.19*air(t,910)*decay(t,8));
  fx('giro','Giro',.28,t=>Math.sin(Math.PI*t/.28)*(.19*air(t,1450)+.06*sin(209*t+480*t*t)));
  // A few staggered voices. Air and a glottal pulse excite three vowel resonances.
  function crowd(id,label){
    const duration=1.48;
    let cached;
    clips[id]={label,duration,loop:false,render(){
      if(cached) return cached;
      const tracks=[0,1].map(()=>new Float32Array(Math.round(duration*rate)));
      for(let j=0;j<8;j++){
        const start=Math.round(rate*(.072*j+.021*sin(j*.38)));
        const length=.67+.17*sin(.32*j);
        const pitch=[166,246,195,280,145,220,185,260][j];
        const pan=.68*sin(j*.37+.12);
        let phase=0;
        const filters=[90,130,210].map(bw=>({a:0,b:0,r:Math.exp(-Math.PI*bw/rate)}));
        for(let i=0;i<length*rate;i++){
          const t=i/rate,u=t/length;
          const open=clamp((u-.12)*3)*(j%3===1?.36:1);
          const f=pitch*(1+.69*Math.sin(Math.PI*u)-.22*u+.028*sin(6*t+j*.41));
          phase+=f/rate;
          const p=phase%1;
          const pulse=p<.55 ? sin(p/.55) : 0;
          const excitation=pulse+.15*air(t+j*.33,11800);
          const formants=[370+open*415,930+open*380,2630+open*180];
          let voice=0;
          for(let k=0;k<3;k++){
            const q=filters[k], hz=formants[k]*(.89+pitch/1750);
            const y=(1-q.r)*excitation+2*q.r*Math.cos(hz*2*Math.PI/rate)*q.a-q.r*q.r*q.b;
            q.b=q.a; q.a=y;
            voice+=y;
          }
          const env=clamp(t/.065)*clamp((length-t)/.2);
          tracks[0][start+i]+=voice*env*(1-pan);
          tracks[1][start+i]+=voice*env*(1+pan);
        }
      }
      let peak=0;
      for(const channel of tracks) for(const value of channel) peak=Math.max(peak,Math.abs(value));
      for(const channel of tracks) for(let i=0;i<channel.length;i++) channel[i]=.83*Math.tanh(2*channel[i]/peak);
      return cached=tracks;
    }};
  }
  // Footfalls on gravel, in staggered pairs as people leave the opening.
  add('livres','Corrida para fora',1.52,(t,ear)=>{
    let v=0;
    for(let i=0;i<12;i++){
      const x=t-.108*i-.035*sin(.39*i);
      if(x<0 || x>.21) continue;
      const pan=sin(i*.31)*(ear?1:-1);
      const heel=sin((86+13*sin(i*.2))*x)*decay(x,36);
      const gravel=air(t+i*.27,1300)*decay(x,31)+.38*air(t,7800)*decay(x,23);
      v+=(.16*heel+.25*gravel)*clamp(x/.004)*(.82+.31*pan);
    }
    return v;
  });
  add('trovao','Trovão distante',3.4,(t,ear)=>{
    const rumble=air(t,91)+.47*air(t+ear*.44,178);
    const pressure=decay(t,1.25)+.61*decay(Math.abs(t-.54),4)+.42*decay(Math.abs(t-1.18),2.9);
    return clamp(t/.035)*(.52*rumble*pressure+.46*air(t+ear*.18,1450)*decay(t,9));
  });
  // Slow breakers and a broad gust of wind. Integer cycles span the eight-second loop.
  add('mar','Oceano · ondas e vento',8,(t,ear)=>{
    const x=t+ear*.39, swell=(1+sin(.25*t+.08*sin(.375*t)+ear*.045))*.5;
    const surf=.17*air(x,480)+.12*air(x,1650)+.105*air(x,7800);
    return (.28+.84*swell*swell)*surf+.11*air(x,205)*(.8+.19*sin(.375*x));
  },true);
  // Two air horns share the same pressure rise. The steel bell overtones
  // die out before the low note and its reflections across the water.
  let horn;
  clips.navio={label:'Buzina do navio',duration:4.6,rate:16000,loop:false,render(){
    if(horn) return horn;
    const hz=this.rate, dry=new Float32Array(hz*this.duration);
    for(let i=0;i<dry.length;i++){
      const t=i/hz, release=Math.max(0,t-2.55);
      const pressure=clamp(t/.19)*decay(release,5);
      const phase=t-.008*(1-decay(t,16))-.046*release*(1-decay(release,4))+.00028*sin(2.1*t);
      const a=86*phase, b=88.1*phase+.017*sin(.72*t);
      const note=sin(a)+.65*sin(b)+.68*sin(2*a)+.35*sin(2*b);
      const brass=.46*sin(3*a)+.28*sin(4*b)+.21*sin(5*a)+.12*sin(7*b)+.07*sin(9*a);
      const hiss=air(t,4400)-.53*air(t,960);
      dry[i]=.55*Math.tanh(pressure*(.62*note+.54*brass*pressure+.04*hiss))
        +.1*hiss*(decay(t,12)+.62*decay(Math.abs(t-2.57),12))*clamp(t*40);
    }
    horn=[0,1].map(ear=>{
      const out=new Float32Array(dry.length);
      const delay=4691+ear*353;
      let echo=0;
      for(let i=0;i<out.length;i++){
        echo+=.18*((i>=delay ? out[i-delay] : 0)-echo);
        out[i]=(dry[i]+.35*echo+.13*(dry[i-1254-ear*77]||0))*clamp((out.length-i)/1000);
      }
      return out;
    });
    return horn;
  }};
  add('gaivotas','Gaivotas',2.7,(t,ear)=>{
    let v=0;
    for(const start of [.08,.64,1.56,1.89]){
      const a=t-start-ear*.0004;
      if(a<0 || a>.51) continue;
      const pitch=start<1 ? 1130 : 1480;
      const phase=pitch*a-350*a*a+.056*sin(19*a);
      v+=Math.sin(Math.PI*a/.51)**2*(.21*sin(phase)+.09*sin(2*phase)+.04*air(a,6200));
    }
    return v;
  });
  add('chuva','Chuva',4,(t,ear)=>{
    const x=t+ear*.43;
    const bed=.12*air(x,900)+.09*air(x,5800)+.07*(air(x,11900)-air(x,3400));
    // Scattered close impacts over a slower wash of rain.
    const tick=x*37, n=Math.floor(tick), jitter=air(n/37,37);
    const age=(tick-n-.35-.35*jitter)/37;
    const hit=age>0 ? .38*jitter*jitter*decay(age,300)*air(x,8200) : 0;
    return bed*(1+.14*sin(.5*t)+.08*sin(1.25*x))+hit;
  },true);

  crowd('salvo','Comemoração na base');
  fx('embarque','Embarque · patins',.22,t=>.25*air(t,810)*decay(t,27)+.18*sin(114*t)*decay(t,34)
    +(t>.06?.22*air(t,2300)*decay(t-.06,58):0));
  fx('perda','Perda · rádio',.26,t=>.32*air(t,1300)*decay(t,15)+.16*air(t,5800)*decay(t,26));
  return {rate,clips};
})();

// Horizonte baixo · 8 compassos a 80 bpm. As caudas voltam ao início.
Sons.clips.trilha = {label:'Horizonte baixo',duration:24,loop:true,render(){
  const rate=Sons.rate;
  return [0,1].map(ear=>{
    const track=new Float32Array(rate*24);
    function note(start,midi,duration,level,attack){
      const hz=440*2**((midi-69)/12)*(1+ear*.0014);
      const offset=Math.round(start*rate);
      for(let i=0;i<duration*rate;i++){
        const x=i/rate, p=x*hz*2*Math.PI;
        const env=Math.min(1,x/attack)*(1-x/duration)**2;
        track[(offset+i)%track.length]+=level*env*(Math.sin(p)+.21*Math.sin(2*p));
      }
    }
    const bars=[[38,53,60,64],[38,57,60,0],[34,53,57,62],[34,52,57,60],
                [41,57,60,0],[41,55,60,64],[36,52,58,67],[36,50,55,62]];
    bars.forEach(([bass,a,b,melody],i)=>{
      const t=i*3;
      note(t,bass,3.4,.22,.13);
      note(t+.375,a,4,.135,.52);
      note(t+.75,b,3.8,.11,.55);
      if(melody){
        note(t+1.875,melody,2,.105,.042);
        note(t+2.44+ear*.035,melody,1.6,.033,.1);
      }
    });
    return track;
  });
}};

// RIFT / Resgate. Keep the original sample rate, phase integral and stereo field.
(() => {
 const rate = 24000, tau = Math.PI * 2;
 const sin = phase => Math.sin(tau * phase);
 const smooth = x => x*x*(3-2*x);
 const clamp = x => Math.max(0, Math.min(1,x));
 const fade = (t,d) => clamp(t/.005)*clamp((d-t)/.04);
 let seed = 2026;
 const noise = Float32Array.from({length:rate*4}, () => {
  seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
  return seed/2147483648-1;
 });
 // Ruído interpolado. Cada banda completa um número inteiro de ciclos em 4 s.
 function air(t,hz){
  const x=t*hz, i=Math.floor(x), n=4*hz;
  return noise[i%n]+(noise[(i+1)%n]-noise[i%n])*smooth(x-i);
 }

 function transition(id,label,d,a,b){
  const takeoff=id==='decolagem';
  let cached;
  Sons.clips[id]={label,duration:d,rate,loop:false,render(){
   if(cached) return cached;
   const left=new Float32Array(rate*d),right=new Float32Array(rate*d);
   for(let i=0;i<left.length;i++){
    const t=i/rate;
    const x=t/d, u=smooth(x), rpm=a+(b-a)*u;
    const phase=d*(a*x+(b-a)*x*x*x*(1-x/2));
    const lift=clamp(4*x)*clamp(2-2*x);
    const load=(takeoff?u:0)+(takeoff?.38*lift:0);
    const p=phase+.017*sin(t*.75)+.009*sin(t*2);
    const beat= Math.pow(.5+.5*sin(p),6);
    const slap= Math.pow(.5+.5*sin(p+.14),18);
    const flutter=1+.14*sin(p/2)+.09*sin(.75*t);
    const blade=flutter*(.65+.5*load)*(
     beat*(.32*sin(5*p)+.19*sin(8*p)+.22*air(t,430))+
     slap*(.17*air(t,1700)+.075*air(t,5700)));
    const motor=.079*sin(7*phase)+.035*sin(14*phase)+.022*sin(21*phase);
    const turbine=.038*sin(49*phase+.18*sin(t*2))+.018*sin(73*phase)+.012*sin(98*phase);
    const wash=(.05+.15*load)*air(t,140)+(.03+.08*load)*air(t,950)+.025*air(t,6000);
    const starter=!takeoff?fade(t,d)*Math.exp(-t*1.35)*
     (.16*air(t,3200)+.14*sin(130*t+115*t*t)+.23*sin(69*t)*Math.exp(-t*12)):0;
    const mid=.85*Math.tanh(starter+Math.sqrt(rpm/12)*(blade+motor+wash)+
     clamp(rpm/3)*turbine);
    // Centro estável nos graves. A turbulência lateral cresce com a sustentação.
    const wind=(.035+.085*load)*air(t+1.37,340)+(.024+.055*load)*air(t+.71,1650);
    const sweep=.32*sin(p/2)*blade+.065*slap*air(t+2.1,4700);
    const side=Math.sqrt(rpm/12)*(wind+sweep)+.41*clamp(rpm/3)*turbine
     -.32*starter;
    left[i]=mid-side;
    right[i]=mid+side;
   }
   return cached=[left,right];
  }};
 }
 transition('partida','Partida e aceleração',8,0,8);
 transition('decolagem','Decolagem',4,8,12);
})();

// RIFT Cinema siren, one tower. Rescale the motor ramp, never the pitch.
function airRaid(label,rise,fall){
  const duration=rise+fall, rate=Sons.rate;
  let cache;
  return {label,duration,loop:false,render(){
    if(cache) return cache;
    const left=new Float32Array(rate*duration), right=new Float32Array(left.length);
    const peak=(1-Math.exp(-5/1.47))/(1-Math.exp(-5/1.47-3/5.5));
    const hz=440*2**(2/12);
    const tau=2*Math.PI;
    function horn(p){
      return Math.sin(p)+.35*Math.sin(2*p)+.23*Math.sin(3*p)+.09*Math.sin(4*p)+.06*Math.sin(5*p);
    }
    let phase=0;
    for(let i=0;i<left.length;i++){
      const t=i/rate;
      const speed=t<rise
        ? .035+(peak-.035)*(1-Math.exp(-5*t/(rise*1.47)))/(1-Math.exp(-5/1.47))
        : peak*Math.exp(-3*(t-rise)/(fall*5.5));
      phase+=tau*hz*speed*2**(Math.sin(tau*1.43*t)/600)/rate;
      const level=.26*speed**1.65*Math.min(1,t/.06,(duration-t)/.46);
      const tone=level*(horn(phase)+.78*horn(1.2*phase));
      left[i]=tone+.18*(left[i-1600]||0);
      right[i]=tone+.18*(right[i-2256]||0);
    }
    return cache=[left,right];
  }};
}
Sons.clips.sirene=airRaid('Sirene · ciclo completo',5,3);
Sons.clips.alerta=airRaid('Alerta · no jogo',1.45,2.55);
Sons.clips.chamada=airRaid('Chamada do piloto',1.18,1.82);

// Short receiver noise at key-down and release. All calls are playable offline.
if(typeof transmissions!=='undefined'){
  for(const [id,[text,encoded]] of Object.entries(transmissions)){
    const rate=10000;
    const duration=(encoded.length*3/4-(encoded.endsWith('==')?2:encoded.endsWith('=')?1:0)+2000)/rate;
    Sons.clips['radio_'+id]={label:'Rádio · '+text,rate,duration,loop:false,render(){
      const pcm=atob(encoded), out=new Float32Array(pcm.length+2000);
      // Narrow receiver passband and a resonant speaker after the limiter.
      function band(hz,q){
        const w=2*Math.PI*hz/rate, a=Math.sin(w)/(2*q);
        const b=a/(1+a), c=2*Math.cos(w)/(1+a), d=(1-a)/(1+a);
        let x1=0,x2=0,y1=0,y2=0;
        return x=>{
          const y=b*(x-x2)+c*y1-d*y2;
          x2=x1;x1=x;y2=y1;y1=y;
          return y;
        };
      }
      const receiver=band(1390,.86), speaker=band(1550,.94), presence=band(1960,3);
      let seed=517;
      for(let i=0;i<out.length;i++){
        const sample=(pcm.charCodeAt(i-800)<<24)>>24;
        const hiss=(seed=seed*16807%2147483647)/1073741824-1;
        const burst=Math.exp(-i/260)+Math.exp(-Math.abs(out.length-900-i)/330);
        const env=Math.min(1,i/30,(out.length-i)/100);
        const limited=Math.tanh(receiver(sample/23)*1.9);
        const signal=speaker(limited+hiss*(.082+.86*burst));
        out[i]=env*.65*Math.tanh(signal+.75*presence(signal));
      }
      return [out,out];
    }};
  }
}
