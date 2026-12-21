function createMix(ctx) {
  const master=ctx.createGain(), limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-10;
  limiter.knee.value=8;
  limiter.ratio.value=12;
  limiter.attack.value=.002;
  limiter.release.value=.22;
  master.connect(limiter).connect(ctx.destination);
  const buffers=new Map(), last=new Map();
  function voice(id,level,pan=0,delay=0){
    const clip=Sons.clips[id];
    if(!buffers.has(id)){
      const data=clip.render(), b=ctx.createBuffer(2,data[0].length,clip.rate || Sons.rate);
      data.forEach((channel,i)=>b.copyToChannel(channel,i));
      buffers.set(id,b);
    }
    const source=ctx.createBufferSource(), gain=ctx.createGain(), stereo=ctx.createStereoPanner();
    source.buffer=buffers.get(id);
    source.loop=clip.loop;
    gain.gain.value=level;
    stereo.pan.value=pan;
    source.connect(gain).connect(stereo).connect(master);
    source.start(ctx.currentTime+delay);
    return {source,level:gain.gain,pan:stereo.pan,rate:source.playbackRate};
  }
  const rotor=voice('rotor',0);
  const jets=new Map();
  let rainfall, surf, horn;
  let music, enabled=false, duckUntil=0;
  function play(id,level=.6,pan=0){
    const now=ctx.currentTime;
    const interval=id==='perda' ? 1.5 : id==='embarque' ? .32 : .055;
    if(last.has(id) && now-last.get(id)<interval) return;
    last.set(id,now);
    const v=voice(id,level,Math.max(-.86,Math.min(.86,pan)),id==='livres' ? .39 : 0);
    if(id==='navio'){
      horn=v;
      v.source.onended=()=>{if(horn===v) horn=null};
    }else if(!id.startsWith('radio_') && !['perda','alerta'].includes(id))
      v.rate.value=.94+.12*Math.random();
    duckUntil=Math.max(duckUntil,now+(id==='alerta' ? 4 : Math.min(.85,Sons.clips[id].duration)));
  }
  function score(on){
    if(on && !music) music=voice('trilha',0);
    enabled=on;
  }
  // A new flight state can interrupt either ramp at any point.
  let ramp, rampEnd=0;
  function transition(id){
    if(ramp){
      ramp.level.cancelScheduledValues(ctx.currentTime);
      ramp.level.setTargetAtTime(0,ctx.currentTime,.035);
      ramp.source.stop(ctx.currentTime+.18);
      ramp=null;
      rampEnd=0;
    }
    if(!id) return;
    ramp=voice(id,0);
    rampEnd=ctx.currentTime+Sons.clips[id].duration;
    ramp.level.setTargetAtTime(id==='chamada' ? .3 : id==='partida' ? .52 : .42,ctx.currentTime,.024);
    ramp.level.setTargetAtTime(0,rampEnd-.36,.072);
  }
  function update(active,heli,planes,width,rain=0,coast=0,shipX){
    const now=ctx.currentTime;
    master.gain.setTargetAtTime(active?.87:0,now,.012);
    if(horn && active && shipX!==undefined){
      const dx=shipX-heli.x, r=Math.hypot(dx,300);
      horn.pan.setTargetAtTime(.82*dx/r,now,.045);
      horn.level.setTargetAtTime(.62*300/r,now,.045);
      horn.rate.setTargetAtTime(1+.028*heli.vx/360*dx/r,now,.08);
    }
    if(active && coast>0 && !surf) surf=voice('mar',0);
    if(surf) surf.level.setTargetAtTime(coast*.42,now,.26);
    if(active && rain>0 && !rainfall) rainfall=voice('chuva',0);
    if(rainfall) rainfall.level.setTargetAtTime(.17*rain,now,.2);
    if(music) music.level.setTargetAtTime(enabled?(now<duckUntil?.065:.21):0,now,.08);
    const flying=active && heli.alive;
    const load=Math.min(1,Math.abs(heli.vx)/480+Math.max(0,-heli.vy)/260);
    if(ramp && (!flying || now>=rampEnd)) transition(null);
    const blend=1-Math.min(1,Math.max(0,(rampEnd-now)/.36));
    rotor.level.setTargetAtTime(flying && !heli.launching ? blend*(heli.landed ? .19 : .33+.095*load) : 0,now,.05);
    rotor.rate.setTargetAtTime(heli.landed?.75:1+.065*load,now,.23);
    for(const plane of planes){
      const dx=plane.x-heli.x;
      if(!active || Math.abs(dx)>width+400) continue;
      if(!jets.has(plane)) jets.set(plane,voice('turbina',0));
      const v=jets.get(plane), dy=(plane.y-heli.y)*.45;
      const r=Math.hypot(dx,130,dy);
      const radial=((plane.vx-heli.vx)*dx+((plane.vy??0)-heli.vy)*.45*dy)/r;
      const thrust=plane.thrust??0;
      v.pan.setTargetAtTime(.93*dx/r,now,.028);
      v.level.setTargetAtTime((.56+.09*thrust)*130/r,now,.04);
      v.rate.setTargetAtTime((1+.065*thrust)/(1+radial/2100),now,.035);
    }
    for(const [plane,v] of jets){
      if(active && planes.includes(plane) && Math.abs(plane.x-heli.x)<=width+400) continue;
      v.level.setTargetAtTime(0,now,.018);
      v.source.stop(now+.12);
      jets.delete(plane);
    }
  }
  function dispose(){
    update(false,{vx:0,vy:0},[],0);
    rotor.source.stop(ctx.currentTime+.1);
    horn?.source.stop(ctx.currentTime+.1);
    surf?.source.stop(ctx.currentTime+.1);
    rainfall?.source.stop(ctx.currentTime+.1);
    music?.source.stop(ctx.currentTime+.1);
    rotor.source.onended=()=>limiter.disconnect();
  }
  return {play,score,update,dispose,transition};
}
