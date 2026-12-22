// Distant shipping, independent of the playable vessels. Bows point towards -Z.
function shipping({T,sea,box,cyl,bar,finish,label}){
  const white=0xe6e2d7,black=0x203042,rust=0x8f3822,green=0x287769,yellow=0xf7ad28;
  const ships=[];
  function ship(x,z,angle,length,width,height,color,pad){
    const group=new T.Group(),big=length>120;
    group.position.set(x,0,z);group.rotation.y=angle;sea.add(group);ships.push(group);
    const bow=-length*.5,stern=-bow,deck=big?0xb09e88:green;
    for(let i=0;i<40;i++){
      const w=width*Math.min(1,Math.sqrt((i+.4)/6),Math.sqrt((41-i)/3));
      const p=bow+length*(i+.5)/40;
      box(rust,0,0,p,w,height*.78,length/40+.04);
      box(color,0,height*.68,p,w,height*.64,length/40+.04);
      box(deck,0,height,p,w,.21,length/40+.04);
      for(const s of [-1,1]){
        box(white,s*w*.49,height+.54,p,.12,1.2,.11);
        box(white,s*w*.49,height+1,p,.12,.13,length/40);
        if(i%3===0)box(0x704138,s*w*.501,height*.47,p,.1,height*(.21+.18*Math.sin(i)),.62);
      }
    }
    const bridge=length*(big?.32:-.23);
    for(let j=0;j<(big?5:3);j++){
      const y=height+1.6+j*3.2;
      box(white,0,y,bridge,width*.77,3.2,length*.14);
      box(black,0,y+.46,bridge,width*.78,1,length*.143);
      box(white,0,y+1.6,bridge,width*.86,.24,length*.155);
    }
    const roof=height+(big?16:9.6);
    cyl(white,0,roof+3,bridge,.32,8);
    for(let i=0;i<3;i++)box(white,0,roof+3+i*2,bridge,7-i,.22,.31);
    if(pad){
      const y=roof-1,p=(big?stern:bow)*.91,r=big?15:10;
      for(const s of [-1,1])bar(white,[s*5,height,p*.87],[s*6,y,p],.64);
      cyl(green,0,y,p,r,.77);
      for(let i=0;i<32;i++){
        const point=a=>[r*.73*Math.cos(a),y+.46,p+r*.73*Math.sin(a)];
        bar(yellow,point(i*Math.PI/16),point((i+1)*Math.PI/16),.54);
      }
      for(const s of [-1,1])box(white,s*1.65,y+.48,p,1,.15,6);
      box(white,0,y+.48,p,4,.16,1);
    }
    if(!big){
      for(const s of [-1,1]){
        box(color,s*width*.474,height+.55,length*.19,.54,1.13,length*.5);
        for(let k=0;k<3;k++){
          const p=length*(.1+k*.105);
          box(k===1?0x4a6578:0xd9dbca,s*4.6,height+1.39,p,3.22,2.77,5.8);
          for(let j=0;j<9;j++)box(0x94a0a4,s*4.6,height+2.81,p-2.6+j*.62,3.2,.09,.14);
        }
        cyl(white,s*4.4,roof+1.52,bridge+length*.05,.99,3);
        cyl(black,s*4.4,roof+3,bridge+length*.05,1,.61);
      }
    }
    if(big){
      for(let j=-4;j<=4;j++)bar(white,[j*1.41,height+1,bow*.65],[j*1.41,height+1,stern*.5],.65);
      for(let i=0;i<12;i++)for(const s of [-1,1]){
        const p=bow*.6+i*length*.047;
        box(0x756d60,s*12,height+1,p,6,2,6);
        bar(white,[0,height+2,p],[s*15,height+2,p],.49);
      }
      const p=bow*.78;
      cyl(black,0,height+10,p,6,20);
      for(const s of [-1,1]){
        for(const a of [-1,1])bar(white,[s*9,height,p+a*9],[s*5,height+25,p+a*5],.52);
        for(let j=0;j<5;j++)box(white,s*(9-j*.84),height+j*5,p,.52,.55,18-j*1.65);
      }
    }
    cyl(yellow,5,height+4,0,1,8);bar(yellow,[5,height+8,0],[width*.65,height+14,6],1);
    finish(group);
  }
  ship(300,53,-1.33,235,41,13,black,true);
  ship(243,138,-1.12,76,18,6,0xad2325,true);
  ship(450,99,-2.5,58,15,5,0x18537d,false);
  return t=>ships.forEach((m,i)=>{m.position.y=.27*Math.sin(t*.73+i);m.rotation.z=.009*Math.sin(t*.57+i)});
}
