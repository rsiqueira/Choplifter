'use strict';
// Rig 02 occupies the flight plane. The smaller rig stays on the horizon.
function buildPlatform(seaY,deckY,PAD_HALF){
  const sprite=document.createElement('canvas'), depth=seaY-deckY;
  const scale=Math.min(1,deckY/315), top=Math.ceil(292*scale);
  sprite.width=800*2;sprite.height=(top+depth+12)*2;
  const g=sprite.getContext('2d');
  g.scale(2,2);g.translate(180,top);
  const navy='#152e42', steel='#577082', edge='#a4bcc0', gold='#f4a925';
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const line=(x,y,u,v,c,w=2)=>{
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
  };
  function rail(x,y,w){
    for(let i=0;i<=w;i+=14) box(x+i,y-14,1.6,14,gold);
    box(x,y-14,w,2,gold);box(x,y-8,w,1,gold);
  }
  function tube(x,y,w,h,paint,shine){
    const grad=g.createLinearGradient(x,y,x+w,y);
    grad.addColorStop(0,navy);grad.addColorStop(.33,paint);
    grad.addColorStop(.72,shine);grad.addColorStop(.94,paint);grad.addColorStop(1,navy);
    box(x,y,w,h,grad);
  }
  function pipe(x,y,u,v,color){
    line(x,y,u,v,navy,7);line(x,y,u,v,color,4);
    line(x+1,y-1,u+1,v-1,'#fff7e05e',1);
  }
  function winch(x,y,r){
    g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=navy;g.fill();
    g.strokeStyle=gold;g.lineWidth=2;g.stroke();box(x-1.5,y-1.5,3,3,edge);
  }
  // Production semi-submersible. The aft pair is offset in the shadows.
  function polygon(color,...points){
    g.beginPath();
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    g.closePath();g.fillStyle=color;g.fill();
  }
  function hazard(x,y,w,h){
    box(x,y,w,h,'#151e26');
    for(let i=1;i+8<w;i+=9)polygon('#e6b94f',x+i,y+h,x+i+4,y+h,x+i+9,y,x+i+5,y);
  }
  for(const x of [107,371]){
    box(x-48,45,98,depth-45,'#112533');
    box(x-47,depth-27,94,12,'#605333');
  }
  for(let i=0;i<8;i++){
    const x=168+i*11;
    tube(x,40,8,depth-40,i%3===0?'#895433':steel,i%3===0?'#cd9559':'#859392');
    for(let y=73;y<depth;y+=39)box(x-1,y,10,4,navy);
  }
  for(const x of [35,439]){
    const h=depth-43;
    tube(x-55,43,110,h,'#1b2835','#46515a');
    box(x-53,45,106,h*.28,'#040d19a6');
    for(let i=0;i<22;i++){
      const u=x-53+i*5;
      box(u,48,1,h-6,'#07171d5e');
      box(u,57,2,(i*37%29)+4,'#ac592d45');
      box(u,depth-13-(i*31%8),4,11,'#9f633646');
    }
    hazard(x-52,depth-40,104,21);
    const dark=g.createLinearGradient(x-52,0,x+52,0);
    dark.addColorStop(0,'#08131ad9');dark.addColorStop(.7,'#08131a00');dark.addColorStop(1,'#08131a90');
    box(x-52,depth-40,104,21,dark);
    box(x-55,depth-8,110,9,'#112632');
    for(let i=0;i<8;i++)box(x+31,depth-12-i*7,i%2?4:7,1.3,'#ebdec1');
  }
  // Cantilever brackets below the flight deck.
  for(const x of [-112,-76,-40]){
    line(x,38,6,85,navy,7);line(x,36,6,83,steel,2);
  }
  box(-118,8,638,46,navy);
  for(let i=0;i<22;i++){
    const x=-111+i*28;
    line(x,13,x+27,49,steel,4);line(x+27,13,x,49,'#354d5c',4);
  }
  for(const [y,c] of [[23,'#ad4933'],[33,edge],[44,gold]]){
    box(91,y,412,5,c);box(91,y+4,412,2,'#32243288');
    for(let x=96;x<500;x+=49)box(x,y-1,3,8,navy);
  }
  box(-119,49,649,7,steel);box(-119,49,649,2,edge);
  rail(130,50,390);
  // Lower pipe rack, valves, stairs and maintenance landing.
  for(const x of [104,168,313,379,483]){
    pipe(x,13,x,43,'#b65436');
    line(x-6,30,x+6,30,steel,4);
    winch(x,30,4);
  }
  if(depth>125){
    box(83,depth-42,164,6,navy);rail(84,depth-42,163);
    line(246,depth-38,231,depth-15,steel,4);
    line(118,depth-38,84,depth-14,steel,4);
  }
  // Enclosed orange lifeboats and access ladder.
  for(const x of [200,321]){
    for(const side of [-1,1]){
      const dx=side*28;
      line(x+dx,12,x+dx+side*10,40,edge,4);
      line(x+dx+side*10,40,x+dx,59,navy,2);
    }
    g.fillStyle='#e55c22';g.beginPath();g.roundRect(x-39,52,78,19,10);g.fill();
    box(x-26,51,52,3,'#ffab62');box(x-35,65,70,3,'#b33e1f');
    box(x-37,63,74,1.6,'#fff2b0');
    for(let i=0;i<6;i++) box(x-23+i*8,55,6,5,'#29333d');
    box(x-7,48,14,5,'#ee782c');box(x-5,48,10,3,navy);
  }
  for(let y=17;y<depth;y+=7)box(114,y,12,1.6,edge);
  box(112,10,2,depth-8,gold);box(126,10,2,depth-8,gold);
  g.save();g.scale(1,scale);
  // Flare boom on the process side. The long chords share the same endpoints
  // as the cross braces so the silhouette stays continuous at small scales.
  const boom=(u,side)=>[470+116*u+side*(22-16*u),-6-245*u+side*(10-7*u)];
  for(let i=0;i<14;i++){
    const a=i/14,b=(i+1)/14, c=i>10?'#af713b':'#efe2ca';
    for(const side of [-1,1]){
      line(...boom(a,side),...boom(b,side),navy,4);
      line(...boom(a,side),...boom(b,side),c,2.6);
      line(...boom(a,side),...boom(b,-side),side<0?edge:c,1.35);
    }
    line(...boom(a,-1),...boom(a,1),c,1.6);
    line(...boom(a,0),...boom(b,0),'#794e38',3);
  }
  box(577,-254,19,5,navy);tube(582,-261,9,8,steel,edge);
  // Rear crane, hanging block and cable stays.
  tube(307,-145,18,145,'#996129',gold);
  box(299,-157,41,17,gold);box(301,-155,15,10,navy);
  line(327,-157,315,-184,navy,3);line(315,-184,300,-157,navy,2);
  line(315,-184,223,-208,navy,1.3);
  for(let i=0;i<10;i++){
    const x=307-8.4*i,y=-151-5.7*i;
    line(x,y,x-8.4,y-5.7,gold,3);line(x+6,y-11,x-2.4,y-16.7,'#ffe284',2.5);
    line(x,y,x+6,y-11,'#c6842f',2);line(x+6,y-11,x-8.4,y-5.7,gold,1.4);
  }
  winch(224,-212,4);line(224,-208,224,-174,navy,1);
  box(221,-175,6,6,gold);line(224,-169,224,-164,navy,2);
  // Exhaust stacks, framed skids and stair towers behind the service galleries.
  box(288,-98,212,98,'#1f3947');
  for(const [x,h] of [[337,165],[358,165],[393,154],[415,154],[454,102],[474,100]]){
    tube(x,-h,17,h,'#455665','#bbc0b9');
    for(let y=6;y<h;y+=17)box(x-1,y-h,19,2,'#263846');
    box(x-1,-h,19,4,'#132c3b');box(x+2,-h-2,13,2,edge);
    box(x+3,-h+4,2,21,'#6c342d80');
  }
  for(const [x,h] of [[331,163],[387,152],[448,101]]){
    for(let y=-h;y< -36;y+=30){
      line(x,y,x+48,y+30,'#829697',2);
      line(x+48,y,x,y+30,'#c1caca',1.5);
      box(x,y,48,3,steel);box(x,y,48,1,edge);
    }
    for(const u of [x,x+46])tube(u,-h,5,h,steel,edge);
  }
  for(let i=0;i<10;i++){
    const x=294+i*19,y=-60-(i*37%48);
    pipe(x,-6,x,y,i%3?steel:'#b05b34');pipe(x,y,x+11,y,edge);
    pipe(x+11,y,x+11,-12,steel);
  }
  for(const y of [-94,-57,-20]){
    box(286,y,220,7,navy);box(286,y,220,2,edge);
    for(let i=0;i<7;i++){
      const x=292+30*i;
      box(x,y+5,5,-y-5,'#425769');box(x,y+5,1,-y-5,edge);
      box(x+8,y+4,9,2,'#ffe4ab');
    }
    rail(292,y,207);
  }
  for(const [x,y,w] of [[292,-113,37],[401,-76,41],[362,-40,47]]){
    box(x,y,w,18,'#146661');box(x,y,w,2,'#8dc3ac');box(x+w-8,y,8,18,'#0a4440');
    for(let i=3;i<w-10;i+=4)box(x+i,y+4,2,12,'#153e43');
  }
  for(const [y,c] of [[-49,'#c45336'],[-41,edge],[-13,'#ae4b33']]){
    pipe(296,y,503,y,c);
    for(let x=299;x<500;x+=28)box(x,y-4,3,8,navy);
  }
  // Second pedestal crane faces outboard.
  tube(437,-121,17,120,'#9c5f1a','#ffcf53');
  for(const y of [-118,-81,-44])box(435,y,21,4,'#774826');
  box(423,-135,41,20,'#ec9e26');box(448,-132,13,11,navy);
  line(431,-135,441,-166,navy,3);line(441,-166,457,-135,navy,3);
  line(441,-166,508,-199,navy,1.2);
  for(let i=0;i<9;i++){
    const x=459+6*i,y=-125-8*i;
    line(x,y,x+6,y-8,gold,3);line(x-10,y-6,x-4,y-14,gold,3);
    line(x,y,x-10,y-6,'#ad702a',1.7);line(x-10,y-6,x+6,y-8,gold,1.5);
  }
  winch(509,-199,5);line(510,-195,510,-135,navy,1.3);box(507,-139,6,8,gold);
  // Accommodation block and bridge.
  box(145,-91,143,97,'#c7c5ad');box(259,-91,29,97,steel);
  for(let i=0;i<3;i++){
    const y=-83+30*i;
    box(146,y-7,111,4,'#1b29343b');
    for(let j=0;j<6;j++){
      box(153+j*17,y-1,14,12,'#f1e2c4');box(154+j*17,y,12,10,navy);
      box(155+j*17,y+3,10,5,'#577889');
    }
    const dx=i%2 ? 261 : 286, dy=i%2 ? 286 : 261;
    line(dx,y-13,dy,y+15,navy,6);line(dx,y-22,dy,y+6,gold,1.7);
    for(let j=0;j<8;j++) box(dx+(dy-dx)*j/8-3,y-14+j*3.5,7,2,edge);
    box(139,y+16,155,5,navy);box(140,y+15,154,2,edge);rail(144,y+15,140);
  }
  box(135,-99,160,8,navy);box(151,-126,95,27,'#e4e0c4');
  box(151,-126,95,4,'#725b423d');
  for(let i=0;i<6;i++){
    const x=157+i*14;
    box(x,-121,11,12,'#102537');box(x+1,-120,9,7,'#36566b');
    polygon('#94b6c477',x+1,-120,x+8,-120,x+3,-113,x+1,-113);
  }
  box(145,-131,108,6,navy);line(192,-131,192,-183,navy,3);
  for(const y of [-170,-160,-146])line(178,y,206,y,navy);
  box(232,-155,3,24,steel);box(218,-155,30,5,edge);
  // Satellite terminal, mast stays and antenna guard rails.
  line(192,-181,160,-132,steel,1);line(192,-181,222,-132,steel,1);
  line(151,-99,151,-157,navy,2);
  rail(250,-101,40);
  const dome=g.createRadialGradient(271,-124,1,266,-118,18);
  dome.addColorStop(0,'#fffce1');dome.addColorStop(1,'#7a929d');
  box(260,-112,14,14,navy);
  // Lattice radio tower and microwave dishes above the living quarters.
  for(let i=0;i<7;i++){
    const y=-103-i*19,w=17-i*2,c=i%4<2?'#d44c32':'#fff2d0';
    for(const side of [-1,1]){
      line(270+side*w,y,270-side*(w-2),y-19,c,1.6);
      line(270+side*w,y,270+side*(w-2),y-19,c,3);
    }
    box(270-w,y,2*w,2,steel);
  }
  box(260,-237,20,4,navy);line(270,-237,270,-253,navy,2);
  for(const side of [-1,1]){
    line(270,-225,270+side*10,-225,navy);
    box(268+side*10,-233,4,15,edge);
  }
  g.fillStyle=dome;g.beginPath();g.arc(267,-119,14,0,Math.PI*2);g.fill();
  line(254,-117,280,-117,'#62748677',1);
  // Recessed doors, emergency gear and low-level deck lighting.
  for(let i=0;i<3;i++){
    const y=-94+30*i;
    box(146,y,111,6,'#091d3066');
    for(const x of [158,207,240])box(x,y+1,9,2,'#fff1c5');
    box(149,y+9,3,12,'#b4432d');box(148,y+8,5,2,navy);
    box(251,y+12,6,10,'#bb492c');
  }
  box(164,-27,15,27,navy);box(166,-25,11,24,'#205459');box(166,-29,11,2,'#a2fce5');
  g.restore();
  box(131,0,399,13,steel);rail(294,0,235);
  g.save();g.scale(1,scale);
  // Cast shadows from the deck edge and streaks below the rainy walkways.
  for(const [x,y,w] of [[145,-91,143],[145,-64,143],[145,-34,143],[289,-88,207],[289,-51,207],[289,-14,207]]){
    const shadow=g.createLinearGradient(0,y,0,y+11);
    shadow.addColorStop(0,'#0516228c');shadow.addColorStop(1,'#05162200');
    box(x,y,w,11,shadow);
    for(let i=0;i<w;i+=7)box(x+i,y,1,2+(i*23)%10,'#9a53232b');
  }
  g.restore();
  // Outboard safety mesh and foam monitors.
  for(const side of [-1,1]){
    for(let i=0;i<5;i++)line(side*(140+i*6),6,side*(139+i*6),12,edge,1);
    line(side*146,11,side*167,13,steel);
    line(side*165,12,side*141,19,steel);
    line(side*115,-9,side*115,-22,'#ab3421',4);
    line(side*117,-22,side*104,-26,'#cd4630',4);
    line(side*106,-25,side*102,-26,navy,5);
  }
  // Octagonal landing deck in perspective, with a white H and a safety ring.
  box(-PAD_HALF,0,PAD_HALF*2,17,navy);
  g.fillStyle='#216552';g.strokeStyle='#d2e4d4';g.lineWidth=2;
  g.beginPath();
  for(const [x,y] of [[-150,-6],[-108,-16],[108,-16],[150,-6],[150,6],[106,15],[-106,15],[-150,6]])g.lineTo(x,y);
  g.closePath();g.fill();g.stroke();
  g.save();g.clip();
  for(let x=-145;x<150;x+=9) line(x,-17,x,17,'#142f2c6b',.8);
  for(const y of [-7,7])for(let x=-115;x<=115;x+=23)box(x,y,2,1.2,'#9ea99e');
  g.restore();
  g.strokeStyle='#f8cd4c';g.lineWidth=2;
  g.beginPath();g.ellipse(0,0,68,12,0,0,Math.PI*2);g.stroke();
  for(const x of [-26,16])box(x,-8,10,16,'#ffffff');
  box(-26,-2,52,4,'#ffffff');
  box(-113,17,226,27,navy);box(-113,17,226,3,edge);
  g.font='bold 14px system-ui';g.textAlign='center';g.fillStyle='#fff3ca';
  g.fillText('RIG  02',0,37);
  for(const side of [-1,1]) for(let i=0;i<6;i++){
    const x=side*(43+11*i);
    line(x,24,x-6,39,gold,5);
  }
  const shade=document.createElement('canvas');
  shade.width=sprite.width;shade.height=sprite.height;
  const mask=shade.getContext('2d');
  mask.drawImage(sprite,0,0);mask.globalCompositeOperation='source-in';
  mask.fillStyle='#051127';mask.fillRect(0,0,shade.width,shade.height);
  return {sprite,top,scale,shade,seaY,deckY};
}
function drawPlatform(ctx,platform,HELIPAD,missionTime,night,reducedMotion,glow){
  const {deckY,seaY}=platform;
  const {sprite,top,scale}=platform;
  ctx.save();ctx.translate(HELIPAD,deckY);
  const depth=seaY-deckY;
  ctx.fillStyle='#09233377';ctx.beginPath();ctx.ellipse(194,depth,367,11,0,0,Math.PI*2);ctx.fill();
  ctx.drawImage(sprite,-180,-top,sprite.width/2,sprite.height/2);
  if(night){
    ctx.save();
    ctx.globalAlpha=night*.52;
    ctx.drawImage(platform.shade,-180,-top,sprite.width/2,sprite.height/2);ctx.restore();
    ctx.fillStyle='#ffdc8c';ctx.globalAlpha=night;
    for(let i=0;i<6;i++){
      ctx.fillRect(157+i*14,-121*scale,11,10*scale);
      for(let j=0;j<3;j++) if((i+j)%3) ctx.fillRect(154+i*17,(-83+j*30)*scale,12,8*scale);
    }
    ctx.globalAlpha=1;
  }
  // Alternating fabric bands follow the gusts above the control room.
  ctx.save();ctx.translate(151,-157*scale);
  const gust=reducedMotion.matches ? 0 : Math.sin(missionTime*2.6);
  for(let i=0;i<5;i++){
    const h=5-i*.65;
    ctx.rotate(.085+.065*gust);
    ctx.fillStyle=i%2?'#f6efda':'#f05a27';
    ctx.beginPath();ctx.moveTo(0,-h);ctx.lineTo(7,-h+.65);ctx.lineTo(7,h-.65);ctx.lineTo(0,h);ctx.fill();
    ctx.translate(7,0);
  }
  ctx.restore();
  for(const x of [35,439]){
    for(let i=0;i<9;i++){
      const wave=Math.sin(missionTime*2+i*7+x);
      ctx.fillStyle=i%3 ? '#05283672':'#9edfee47';
      ctx.fillRect(x-50+wave*8,depth+i*3,100+wave*16,2);
    }
  }
  if(night){
    ctx.save();ctx.globalAlpha=night;
    for(const [x,y] of [[-95,43],[95,43],[226,19],[356,19],[457,17],[315,-96*scale],[379,-173*scale],[484,-73*scale],[150,-98*scale]]){
      glow(x,y,27,'#ffbb5380');ctx.fillStyle='#ffe5b5';ctx.fillRect(x-4,y,8,2);
    }
    ctx.restore();
  }
  for(let i=0;i<45;i++){
    ctx.fillStyle=i%2 ? '#c5edff88':'#a6daeb42';
    ctx.fillRect(-121+i*14+5*Math.sin(i+missionTime*2),depth+Math.sin(i*37+missionTime*3)*4,8+i%19,1.5);
  }
  for(const x of [-145,-107,-72,72,107,145]){
    const y=Math.abs(x)>110?0:13;
    glow(x,y,8+night*13,'#40ffd5b5');
    ctx.fillStyle='#cafff0';ctx.fillRect(x-3,y-2,6,4);
  }
  ctx.save();ctx.scale(1,scale);ctx.translate(586,-260);
  const flicker=reducedMotion.matches?0:Math.sin(12*missionTime)*3+Math.sin(27*missionTime)*2;
  glow(6,-9,30+flicker,'#ff8d30bb');
  for(const [w,h,color] of [[8,25,'#ff7323'],[6,20,'#ffbe33'],[3,13,'#fff5ad']]){
    ctx.beginPath();ctx.moveTo(-3,0);
    ctx.bezierCurveTo(-w,-h*.4,w,-h*.7,w+7+flicker,-h+flicker);
    ctx.bezierCurveTo(w,-h*.45,w*2,-h*.45,3,0);
    ctx.fillStyle=color;ctx.fill();
  }
  ctx.restore();
  for(const [x,y] of [[270,-253],[192,-183],[509,-199]]){
    if(reducedMotion.matches || missionTime%1.8<.72)glow(x,y*scale,11,'#ff3322ff');
    ctx.fillStyle='#ff6143';ctx.fillRect(x-2,y*scale-2,4,4);
  }
  ctx.restore();
}
