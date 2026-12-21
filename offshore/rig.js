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
  // Rear trusses are in shadow. Group the risers in one bay.
  for(const x of [-61,79,219,359]){
    line(x+18,48,x,depth-7,'#213845',13);
    line(x,depth-8,x+140,depth-8,navy,6);
    line(x,depth-8,x+159,51,'#233b4b',5);
    line(x,depth-8,x-16,depth,'#334857',5);
  }
  for(let i=0;i<7;i++){
    const x=100+i*10;
    tube(x,40,8,depth-40,i%3===0?'#9c6635':steel,i%3===0?'#eca252':'#95aaaa');
    box(x-1,depth-30,10,4,navy);
  }
  // Jacket legs, diagonal braces, tide stains and machinery below the deck.
  for(let x=-80;x<480;x+=140){
    const a=x+140;
    line(x,50,a,depth,navy,11);line(x,49,a,depth,steel,6);
    line(a,49,x,depth,navy,12);line(a,49,x,depth,steel,7);
    line(x,49,x-44,depth,steel,6);
  }
  for(let x=-80;x<=480;x+=140){
    tube(x-14,12,28,depth-10,'#485867','#819595');
    tube(x-16,depth-39,32,25,'#a55e32','#e49342');
    for(let i=0;i<19;i++){
      const dx=(i*17+x+110)%27;
      box(x-14+dx,depth-17-(i*9)%8,2,4+i%9,'#653a3080');
    }
    for(let y=70;y<depth-47;y+=32)box(x-14,y,28,2,'#192e40aa');
    box(x-17,depth-16,34,17,'#173747');
    box(x-18,54,36,7,navy);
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
    box(42,depth-42,128,6,navy);rail(45,depth-42,119);
    line(169,depth-38,130,depth-13,steel,4);
    line(42,depth-38,56,depth-18,steel,4);
  }
  // Enclosed orange lifeboats and access ladder.
  for(const x of [260,401]){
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
  for(let y=17;y<depth;y+=7)box(71,y,12,1.6,edge);
  box(69,10,2,depth-8,gold);box(83,10,2,depth-8,gold);
  g.save();g.scale(1,scale);
  // Skid-mounted vessels, vents and pipe loops behind the derrick.
  for(const [x,h] of [[285,112],[307,135],[384,111],[410,92],[477,67],[504,76]]){
    tube(x,-h,20,h,steel,'#c3c6b5');
    for(let y=-h+6;y<0;y+=25)box(x-1,y,22,3,navy);
    box(x+6,-h-5,8,6,edge);pipe(x+10,-h-4,x+10,-h-17,steel);
    pipe(x+10,-h-17,x+24,-h-17,steel);pipe(x+24,-h-17,x+24,-22,steel);
  }
  for(const y of [-72,-37]){
    box(290,y,240,6,navy);box(290,y,240,2,edge);rail(298,y,227);
  }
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
  for(let i=0;i<6;i++)box(157+i*14,-121,11,12,'#244159');
  box(145,-131,108,6,navy);line(192,-131,192,-183,navy,3);
  for(const y of [-170,-160,-146])line(178,y,206,y,navy);
  box(232,-155,3,24,steel);box(218,-155,30,5,edge);
  // Satellite terminal, mast stays and antenna guard rails.
  line(192,-181,160,-132,steel,1);line(192,-181,222,-132,steel,1);
  line(151,-99,151,-157,navy,2);
  rail(250,-101,40);
  const dome=g.createRadialGradient(271,-124,1,266,-118,18);
  dome.addColorStop(0,'#fffce1');dome.addColorStop(1,'#7a929d');
  box(260,-112,14,14,navy);g.fillStyle=dome;
  g.beginPath();g.arc(267,-119,14,0,Math.PI*2);g.fill();
  line(254,-117,280,-117,'#62748677',1);
  // Tapered derrick with open lattice and work platforms.
  box(308,-63,99,65,steel);
  for(let i=0;i<8;i++){
    const y=-47-i*25,a=44-4*i;
    const c=i>=6 ? (i===6?'#ffedd0':'#cd4e31') : '#bd6428';
    for(const sign of [-1,1]){
      line(357+sign*a,y,357-sign*(a-4),y-25,navy,3);
      line(357+sign*a,y,357+sign*(a-4),y-25,c,7);
    }
    box(357-a,y-2,2*a,4,gold);
  }
  for(const y of [-97,-172,-247]){
    const w=128+(y+97)*.5;
    box(357-w/2,y,w,6,navy);rail(357-w/2,y,w);
  }
  line(357,-247,357,-272,navy);
  for(let x=311;x<403;x+=13)tube(x,-57,8,59,steel,edge);
  for(let i=0;i<6;i++) line(352+i*2,-245,352+i*2,-153,navy,.8);
  box(350,-158,15,17,'#c35224');box(352,-156,11,6,gold);
  line(357,-140,357,-44,steel,5);
  for(const y of [-78,-48,-17]){
    pipe(298,y,430,y,y===-48?'#ae412f':steel);
    for(let x=330;x<435;x+=42)box(x,y-5,3,10,navy);
  }
  for(let i=0;i<4;i++){
    const x=391+i*18;
    pipe(x,-12,x,-59,'#bd6439');pipe(x,-59,x+10,-59,'#bd6439');
    pipe(x+10,-59,x+10,-20,'#bd6439');
  }
  // Crane boom, hoist and hook.
  box(440,-94,31,96,gold);box(431,-106,57,28,'#bf632a');box(451,-103,31,14,navy);
  tube(441,-77,29,71,'#a14c22','#ffb638');
  box(437,-80,37,8,navy);box(439,-79,34,3,gold);
  box(456,-101,22,5,'#597684');box(468,-103,2,14,navy);
  line(442,-106,450,-151,navy,4);line(450,-151,470,-106,navy,4);
  line(450,-151,582,-202,navy,1.4);line(450,-151,413,-106,navy,1.4);
  box(408,-109,34,25,navy);box(408,-110,34,7,gold);
  line(466,-100,590,-196,gold,5);line(457,-115,582,-202,'#e88e27',4);
  for(let i=0;i<10;i++){
    const u=i/10,v=u+.1;
    line(466+124*u,-100-96*u,457+125*u,-115-87*u,'#b65224',2);
    line(457+125*u,-115-87*u,466+124*v,-100-96*v,'#d67b21',2);
  }
  winch(586,-198,5);winch(450,-151,4);
  line(588,-196,588,-91,navy,1.5);line(584,-196,584,-91,navy,1.5);
  box(581,-95,10,10,gold);line(586,-85,586,-77,navy,3);line(586,-77,592,-80,navy,3);
  g.restore();
  box(131,0,399,13,steel);rail(294,0,235);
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
  for(const x of [-80,60,200,340,480]){
    for(let i=0;i<9;i++){
      const wave=Math.sin(missionTime*2+i*7+x);
      ctx.fillStyle=i%3 ? '#05283672':'#9edfee47';
      ctx.fillRect(x-13+wave*8,depth+i*3,25+wave*10,2);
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
  for(const [x,y] of [[357,-272],[192,-183],[588,-196]]){
    if(reducedMotion.matches || missionTime%1.8<.72)glow(x,y*scale,11,'#ff3322ff');
    ctx.fillStyle='#ff6143';ctx.fillRect(x-2,y*scale-2,4,4);
  }
  ctx.restore();
}
