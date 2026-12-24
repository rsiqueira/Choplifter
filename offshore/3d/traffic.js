// Local bow points to -Z. The tanker receives oil in a fictional offloading scene.
function shipping({T,sea,immersion,sunBlockers,shipPad,paint:coatings,prim,box,cyl,bar,finish,label}){
  const ivory=0xf4eee1,ink=0x142439,red=0xc5351a,orange=0xff651b,gold=0xffbb40,
    steel=0x89969d,glass=0x163447,green=0x186759,ships=[],sides=[-1,1];
  const glow=new T.MeshBasicMaterial({color:0xffdf9c,transparent:true,depthWrite:false});
  const edge=49,gap=90,L=235,beam=41,freeboard=13;
  let cabinWindows;
  const keel=new T.Group(),keelBounds=new T.Box3(),shadowBounds=new T.Box3();
  sunBlockers.push(shadowBounds);immersion.add(keel);
  function ship(name,x,z,angle,length,width,h,paint,pad=false){
    const group=new T.Group(),big=length>120;
    group.name=name;
    group.position.set(x,0,z);group.rotation.y=angle;sea.add(group);ships.push(group);
    const bow=-length/2,stern=-bow,deck=big?0xa23b25:green;
    // Loft the flared stem, parallel midbody and round transom as continuous bands.
    const points=[],colors=[];
    function quad(a,b,c,d,color){
      const col=new T.Color(color);
      for(const p of [a,b,c,a,c,d]){points.push(...p);colors.push(col.r,col.g,col.b)}
    }
    for(const s of sides){
      let prev;
      for(let i=0;i<=80;i++){
        const u=i/80,p=bow+length*u;
        const w=width*.5*Math.sin(Math.PI*.5*Math.min(1,(u/.22)**.64))*
          (1-.32*Math.max(0,(u-.9)*10)**2);
        const rise=h*.16*Math.max(0,1-u/.17)**2,y=h+rise;
        const a=[[0,-3,p],[s*w*.88,-3,p+rise],[s*w*.96,h*.22,p+rise*.7],
          [s*w,h*.33,p+rise*.45],[s*w,y-.25,p],[s*w,y,p],[0,y,p]];
        if(prev){
          [ink,0x722829,0x972d25,paint,paint,deck].forEach((c,k)=>{
            if(big&&s===1&&k===5&&(i===40||i===41)){
              // Split the two deck strips around the hatch.
              for(const [left,right] of [[w,13.75],[9.25,0]])
                quad([left,h,prev[5][2]],[left,h,p],[right,h,p],[right,h,prev[5][2]],c);
            }else quad(prev[k],a[k],a[k+1],prev[k+1],c);
          });
          for(const dy of [.5,1.06])bar(ivory,[prev[5][0],prev[5][1]+dy,prev[5][2]],[w*s,y+dy,p],.075);
        }
        if(i%(big?1:2)===0)bar(ivory,a[5],[w*s,y+1.06,p],.085);
        if(i===80)for(let k=1;k<5;k++)quad(a[k],a[k+1],[0,a[k+1][1],p],[0,a[k][1],p],k<3?0x722829:paint);
        prev=a;
      }
    }
    const shell=new T.BufferGeometry();
    shell.setAttribute('position',new T.Float32BufferAttribute(points,3));
    shell.setAttribute('color',new T.Float32BufferAttribute(colors,3));shell.computeVertexNormals();
    group.add(new T.Mesh(shell,coatings.ship));
    if(!big&&!pad){
      // Share the supply vessel shell with the submerged pass, without deck clutter.
      keel.add(new T.Mesh(shell,coatings.ship));
      shell.computeBoundingBox();keelBounds.copy(shell.boundingBox);
      const blade=new T.SphereGeometry(.5,12,8);
      for(const s of sides){
        const x=s*2.8;
        bar(steel,[x,-2.93,stern-8],[x,-4.12,stern-2.6],.31);
        bar(ink,[x,-4.12,stern-3.2],[x,-4.12,stern-2.2],.52);
        for(let i=0;i<4;i++){
          const a=i*Math.PI/2+.38;
          const angle=new T.Quaternion().setFromEuler(new T.Euler(.52*s,0,a,'ZXY'));
          prim(blade,0xb38b48,x+.56*Math.cos(a),-4.12+.56*Math.sin(a),stern-2.58,1.04,.49,.096,angle);
        }
        box(0x602c25,x,-4.1,stern-1.16,.24,2.3,1.32);
        box(0x37404a,s*4.85,-3.15,-1,.15,.41,31);
      }
      finish(keel);
    }
    const bridge=length*(big?.343:-.21),levels=big?5:3,depth=big?19:10,bw=width*.65;
    for(let j=0;j<levels;j++){
      const y=h+1.5+3*j;
      box(ivory,0,y,bridge,bw,3,depth);
      box(ivory,0,y+1.49,bridge,bw+1,.19,depth+1);
      for(const s of sides){
        for(let k=-2;k<=2;k++)box(glass,s*(bw/2+.04),y+.16,bridge+k*depth*.17,.12,1,depth*.095);
        for(let k=-3;k<=3;k++)box(glass,k*bw*.12,y+.16,bridge+s*(depth/2+.04),bw*.056,.95,.12);
        bar(steel,[s*(bw/2+.45),y-1,bridge-depth*.48],[s*(bw/2+.45),y+2,bridge+depth*.35],.17);
      }
    }
    const roof=h+levels*3+3;
    box(ivory,0,roof-1.5,bridge,bw+2,3,depth+2);
    box(ivory,0,roof,bridge,bw+3,.31,depth+3);
    for(const s of sides){
      for(let i=-6;i<=6;i++)box(glass,i*bw/13,roof-1.22,bridge+s*(depth/2+1.06),bw/14.8,1.48,.16);
      for(let i=-3;i<=3;i++)box(glass,s*(bw/2+1.06),roof-1.22,bridge+i*depth/7,.16,1.48,depth/8);
      box(ivory,s*width*.422,roof-2.7,bridge-2,width*.23,.49,5);
      bar(ivory,[s*bw*.45,roof-8,bridge-2],[s*width*.51,roof-2.7,bridge-2],.8,true);
      cyl(ink,s*width*.24,roof+1,bridge+depth*.33,.82,3);
      cyl(orange,s*width*.24,roof+1,bridge+depth*.33,.84,.6);
      bar(ivory,[s*2,roof,bridge],[0,roof+7,bridge],.22);
      cyl(ivory,s*width*.34,roof+1.3,bridge,.05,2.8);
    }
    cyl(ivory,0,roof+4,bridge,.19,9);
    for(let i=0;i<3;i++)box(ivory,0,roof+3+i*2,bridge,7-i,.19,.31);
    box(ink,0,roof+8.6,bridge,3.7,.42,.48);
    const lamps=[];
    let cabin;
    const lamp=(x,y,z,w,d,height=.85)=>lamps.push([x,y,z,w,d,height]);
    for(const s of sides){
      for(let i=-3;i<=3;i++)lamp(s*(bw/2+1.16),roof-1.22,bridge+i*depth/7,.08,depth/8);
      for(let i=-6;i<=6;i++)lamp(i*bw/13,roof-1.22,bridge+s*(depth/2+1.16),bw/14.8,.08);
      for(let i=0;i<levels;i++)for(let j=-2;j<=2;j++){
        if(pad&&s===1&&i===1&&j===0)cabin=lamps.length;
        if((i+j)%3)lamp(s*(bw/2+.15),h+1.66+i*3,bridge+j*depth*.17,.08,depth*.09);
      }
      for(let i=-4;i<=4;i++)lamp(s*width*.495,h+1.08,length*i*.08,.25,.45);
    }
    if(big){
      // Aft exhaust stacks, rescue craft, winches and rails around the bridge.
      for(const s of sides){
        const x=8*s;
        box(ivory,x,h+7,stern-20,7,14,8);
        box(red,x,h+14,stern-20,7.1,3,8.1);
        for(const d of sides){
          cyl(ink,x+1.6*d,h+16.5,stern-20,1.27,4);
          cyl(steel,x+1.6*d,h+18.48,stern-20,1.29,.24);
          const z=stern-8;
          cyl(ink,x+d*1.3,h+1,z,1.06,2);
          cyl(steel,x+d*1.3,h+2,z,1.29,.28);
          bar(ivory,[s*14,h,bridge+d*4],[s*18,h+7,bridge+d*4],.38,true);
        }
        prim(new T.CapsuleGeometry(1.27,6,4,12).rotateX(Math.PI/2),orange,s*17,h+4,bridge,1,1,1);
        box(orange,s*17,h+5,bridge,2,1.23,5.8);
        for(let k=-2;k<=2;k++)box(glass,s*18.02,h+5.1,bridge+k, .1,.61,.73);
        for(let i=-6;i<=6;i++){
          const z=i*10;
          bar(steel,[s*17,h,z],[s*17,h+3,z],.14);
          bar(steel,[s*17,h+3,z],[s*16,h+3,z],.14);
          lamp(s*16,h+2.95,z,.54,.64);
          if(i<6)bar(steel,[s,h+3.7,z],[s,h+4.7,z],.09);
        }
        // Red fire main along the outer service lane.
        bar(red,[s*15,h+.75,-68],[s*15,h+.75,65],.41);
        for(let k=0;k<8;k++){
          const z=bow+22+4*k,w=width*.5*Math.sin(Math.PI*.5*Math.min(1,((22+4*k)/(.22*length))**.64));
          bar(ink,[s*(w-.48),h-1,z],[s*(w+.25),h-1,z],.83);
        }
        for(let i=0;i<6;i++)bar(ivory,[s*11,h+3.8,bridge-11+i*4],[s*11,h+4.9,bridge-11+i*4],.08);
        bar(ivory,[s*11,h+4.9,bridge-11],[s*11,h+4.9,bridge+9],.12);
        box(ivory,s*11,h+3.8,bridge-1,3,.19,21);
      }
      label(group,'NO SMOKING',0,roof-5.5,bridge-depth/2-.13,11,1.7,'#eee8df','#ac1921',Math.PI);
      // Bow loading station, fairleads and paired anchors.
      const p=bow+12;
      for(const s of sides){
        box(red,s*4.5,h+3.16,p,5.6,5.7,9);
        box(ink,s*4.5,h+4,p-4.54,2,.78,.2);
        bar(gold,[s*5,h+6,p],[s*5,h+11,p],.45);
        const a=[s*10.65,8,bow+9];
        bar(ink,a,[s*12.1,8,bow+8],1.6);
        bar(steel,[s*12.1,8.6,bow+8],[s*12.5,5,bow+8],.51);
        for(const d of sides)bar(ink,[s*12.5,5,bow+8],[s*12.5,6,bow+8+d*1.5],.61,true);
        label(group,name,s*(width/2+.08),h*.74,bow+64,15,2.7,'#b42f19','#fff4d4',s*Math.PI/2,true);
        for(let j=0;j<7;j++)box(ivory,s*(width/2+.05),3+j*.74,bow+53,.12,.18,j%2?.55:1);
      }
      box(gold,0,h+11,p,11,.62,.6);
      bar(ink,[0,h+5,p],[0,h+1.65,bow],1.55);
      bar(gold,[0,h+1.65,bow],[0,h+1.5,bow-.4],1.8);
      for(let j=-5;j<=5;j++)bar(j%3?0xe96b42:ivory,[j*1.12,h+1.4,bow+22],[j*1.12,h+1.4,bridge-12],.52);
      for(let j=0;j<13;j++){
        const z=bow+31+j*10;
        box(steel,0,h+.81,z,17,.54,.48);
        for(const s of sides){
          cyl(0x842519,s*12,h+.4,z,2.2,.75);cyl(orange,s*12,h+.84,z,1.73,.15);
          bar(red,[s*4,h+2,z],[s*12,h+2,z],.49);
          cyl(red,s*12,h+1.42,z,.24,1.23);
          box(ivory,s*7,h+2.2,z,.19,3.6,.19);
        }
        box(ivory,0,h+3.6,z,14,.23,.24);
      }
      box(steel,0,h+3.8,0,2,.16,137);
      for(const s of sides)bar(ivory,[s,h+4.7,-68],[s,h+4.7,68],.11);
    }else{
      for(const s of sides){
        box(paint,s*width*.482,h+.6,length*.19,.55,1.2,length*.52);
        for(let i=-4;i<=4;i++)box(ink,s*width*.5,h*.66,length*i*.075,.38,1.35,1.15);
        for(let k=0;k<4;k++){
          const p=length*(.04+k*.101),c=[0x366690,0xc0552d,0x21736c,0xece5cd][k];
          box(c,s*4,h+1.39,p,3.22,2.77,5.65);
          for(let j=0;j<10;j++)box(c,s*4,h+1.5,p-2.6+j*.57,3.39,2.78,.14);
        }
      }
      if(!pad){
        // Flat transom of the supply vessel. Match the end points of both side rails.
        const half=width*.34;
        box(paint,0,h+.13,stern-.09,2*half,.26,.18);
        for(const s of sides){
          for(let j=0;j<3;j++)cyl(ivory,s*(half-j*1.85),h+.64,stern-.08,.052,1.05);
          for(const dy of [.5,1.06])bar(ivory,[s*half,h+dy,stern],[s*1.4,h+dy,stern],.085);
          box(gold,s*1.4,h+.64,stern,.14,1.11,.14);
          box(ink,s*3.95,h+.09,stern-1.26,1.69,.18,1.08);
          for(const dx of [-.43,.43]){
            cyl(ink,s*3.95+dx,h+.47,stern-1.26,.21,.71);
            cyl(gold,s*3.95+dx,h+.83,stern-1.26,.25,.085);
          }
          for(const dz of [0,1]){
            const x=s*(3.34+dz*1.18);
            box(ink,x,h-1.87,stern+.14,.61,3.24,.31);
            for(let j=0;j<7;j++)box(0x27313c,x,h-.59-j*.415,stern+.306,.64,.34,.105);
          }
          for(let k=0;k<2;k++){
            const u=s*4+(k-.5)*1.52,z=length*.343+2.86;
            box(0xdcd9ce,u,h+1.4,z,1.47,2.61,.086);
            for(const dx of [-.46,.46]){
              bar(steel,[u+dx,h+.14,z+.075],[u+dx,h+2.65,z+.075],.059);
              box(ink,u+dx,h+.89,z+.11,.34,.067,.067);
            }
          }
        }
        for(let j=0;j<=6;j++){
          const point=k=>[-1.4+2.8*k/7,h+1.06-.23*Math.sin(k*Math.PI/7),stern];
          bar(gold,point(j),point(j+1),.047);
        }
      }
      const hullColor=pad?'#9d2722':'#18537d';
      label(group,name,0,h-1.16,stern+.035,5.25,.96,hullColor,'#f6f6ec');
      label(group,'MACAÉ',0,h-2.08,stern+.035,2.27,.48,hullColor,'#f6f6ec');
      if(pad){
        const y=roof-4,p=bow*.82;
        for(const s of sides)bar(ivory,[s*4,h,p*.82],[s*6,y,p],.52);
        // A single mipmapped surface keeps the markings stable at long range.
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=512;
        const g=canvas.getContext('2d');
        g.scale(512/18,512/18);g.translate(9,9);
        g.fillStyle='#186759';g.fillRect(-9,-9,18,18);
        g.strokeStyle='#ffbb40';g.lineWidth=.33;
        g.beginPath();g.arc(0,0,6,0,2*Math.PI);g.stroke();
        g.fillStyle='#f4eee1';
        for(const s of sides)g.fillRect(s*1.65-.5,-3,1,6);
        g.fillRect(-1.65,-.5,3.3,1);
        const map=new T.CanvasTexture(canvas);
        map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
        const deckGeo=new T.CylinderGeometry(9,9,.58,64);
        const {normal,uv}=deckGeo.attributes;
        // Side and underside sample an unmarked green corner of the texture.
        for(let i=0;i<uv.count;i++)if(normal.getY(i)<.99)uv.setXY(i,0,0);
        const deckMesh=new T.Mesh(deckGeo,new T.MeshStandardMaterial({map,roughness:.85}));
        deckMesh.position.set(0,y,p);deckMesh.castShadow=deckMesh.receiveShadow=true;
        group.add(deckMesh);
        shipPad.position.set(0,y+.29,p);
        group.add(shipPad);
        const edgeLights=new T.InstancedMesh(new T.CylinderGeometry(.115,.15,.16,10),
          new T.MeshBasicMaterial({color:0x66ffca}),24);
        for(let i=0;i<24;i++){
          const a=i*Math.PI/12;
          edgeLights.setMatrixAt(i,new T.Matrix4().makeTranslation(8.65*Math.cos(a),.085,8.65*Math.sin(a)));
        }
        shipPad.add(edgeLights);
        for(const s of sides){
          bar(steel,[s*4,h,p+4],[s*6,y-.22,p-4],.34);
          bar(steel,[s*4,h,p+4],[s*6,y-.22,p+4],.34);
        }
      }
    }
    // Both vessels use the same hydraulic deck crane, batched with their hull.
    if(big||pad){
      const x=big?11:0,y=h+8,carbon=0x263440,chrome=0xc2cbd0;
      for(const z of big?[-41.5,38.5]:[length*.02]){
        cyl(gold,x,h+3.8,z,1.12,7.6);
        for(const [dy,r,d,c] of [[.24,1.68,.46,red],[.59,1.42,.26,gold],[7.18,1.36,.25,carbon],[7.48,1.58,.32,gold]])
          cyl(c,x,h+dy,z,r,d);
        box(gold,x,y-.24,z,4.7,.3,5.2);
        box(gold,x-.36,y+1,z-.55,2.7,2.22,3.85);
        for(const s of sides){
          cyl(ivory,x+s*.34,h+3.84,z-1.19,.054,7.63);
          for(const dz of [-2.52,-1.28,0,1.4,2.52])
            cyl(ivory,x+s*2.28,y+.45,z+dz,.048,1.12);
          for(const dy of [.5,1.02])box(ivory,x+s*2.28,y+dy,z,.084,.084,5.1);
        }
        for(let k=1;k<=20;k++)box(steel,x,h+k*.35,z-1.19,.69,.052,.065);
        // Outboard cab, sun visor and window mullions.
        box(gold,x+1.62,y+.51,z+.75,1.58,1.22,2.56);
        box(glass,x+1.62,y+1.84,z+.75,1.56,1.46,2.52);
        box(ivory,x+1.62,y+2.66,z+.8,1.86,.18,2.94);
        for(const dz of [-.5,.74,2])box(gold,x+2.39,y+1.84,z+dz,.09,1.48,.085);
        for(const s of sides)for(let j=0;j<5;j++)
          box(carbon,x-.36+s*1.35,y+.43+j*.23,z-1.51,.085,.103,1.38);
        if(pad){
          for(const dz of [.12,1.37])lamp(x+2.41,y+1.87,z+dz,.04,1.04,.96);
          lamp(x+1.62,y+1.87,z+2.03,1.28,.04,.96);
          lamp(x-4,y+6.56,z+14,.29,.29,.22);
        }
        const root=[x-.5,y+1.67,z+1.1],end=[x-4,y+6,z+14];
        const point=(f,lift=0)=>root.map((v,i)=>v+(end[i]-v)*f+(i===1?lift:0));
        bar(gold,root,end,1.06,true);
        bar(gold,point(0,-.47),point(.48,-.47),.74,true);
        bar(gold,point(.54),point(.95),1.12,true);
        bar(carbon,point(.51),point(.54),1.16,true);
        bar(gold,[x-.5,y,z+2.16],point(.25,-1.38),.56);
        bar(chrome,point(.25,-1.38),point(.43,-.58),.31);
        const mast=[x-.46,y+4.1,z-1.95];
        for(const s of sides)bar(gold,[x-.46+s,y+2,z-1.95],mast,.26);
        bar(carbon,mast,point(1,.53),.085);
        for(const [u,v,w] of [root,mast,end]){
          bar(carbon,[u-.66,v,w],[u+.66,v,w],.85);
          bar(gold,[u-.71,v,w],[u+.71,v,w],.57);
        }
        for(const s of sides)bar(carbon,[x-4+s*.24,y+6,z+14],[x-4+s*.16,y+.54,z+14],.064);
        box(gold,x-4,y+.26,z+14,.6,.78,.45);
        box(carbon,x-4,y+.24,z+14,.62,.17,.47);
        const hook=[[0,-.11],[0,-.46],[.22,-.69],[.54,-.61],[.6,-.39]];
        for(let j=1;j<hook.length;j++){
          const pin=([u,v])=>[x-4+u,y+v,z+14];
          bar(steel,pin(hook[j-1]),pin(hook[j]),.14);
        }
      }
    }
    // Put one cabin last so switching it off needs no extra draw call.
    if(pad)lamps.push(lamps.splice(cabin,1)[0]);
    const windows=new T.InstancedMesh(new T.BoxGeometry(),glow,lamps.length);
    lamps.forEach(([x,y,z,w,d,height],i)=>windows.setMatrixAt(i,new T.Matrix4().makeScale(w,height,d).setPosition(x,y,z)));
    if(pad)cabinWindows=windows;
    group.add(windows);
    finish(group,true);
  }
  const nose=edge+gap;
  ship('HORIZONTE',nose+L/2,0,Math.PI/2,L,beam,freeboard,0xb42f19);
  ship('ALVORADA',133,-114,-1.14,76,18,6,0x9d2722,true);
  ship('MAR AZUL',63,24,0,58,15,6,0x18537d);
  // Hose reel on the gallery. Its axis runs parallel to the deck edge.
  const reel=new T.Group();sea.add(reel);
  for(const s of sides){
    const z=s*2.55;
    bar(steel,[49,29.4,z],[49,29.4,z+s*.23],.77);
    for(const d of sides)bar(steel,[49,29.4,z],[49+2*d,26,z],.42,true);
  }
  box(steel,49,25.8,0,6,.41,6);
  finish(reel,true);
  const spool=new T.Group();spool.position.set(49,29.4,0);reel.add(spool);
  const teeth=new T.TorusGeometry(1.18,.135,8,48),rim=new T.TorusGeometry(3,.11,8,64);
  for(const s of sides){
    prim(rim,ivory,0,0,s*2.54,1,1,1);
    prim(teeth,steel,0,0,s*2.79,1,1,1);
    for(let n=0;n<40;n++){
      const a=n*Math.PI/20;
      box(ink,1.32*Math.cos(a),1.32*Math.sin(a),s*2.79,.155,.155,.23,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a));
      if(n%5===0)bar(ivory,[0,0,s*2.68],[3*Math.cos(a),3*Math.sin(a),s*2.68],.21,true);
    }
    bar(gold,[0,0,s*2.69],[0,0,s*2.94],1.09);
    bar(ink,[0,0,s*2.94],[0,0,s*3.03],.53);
  }
  const coil=new T.TorusGeometry(2.35,.38,10,48);
  for(let j=-2;j<=2;j++)prim(coil,orange,0,0,j*.83,1,1,1);
  finish(spool,true);
  const hose=new T.Group();sea.add(hose);
  const N=96;
  for(let i=0;i<N;i++)bar(i%12===0?ink:orange,[0,0,0],[0,1,0],.92);
  finish(hose);
  const tube=hose.children[0],tool=new T.Object3D(),up=new T.Vector3(0,1,0);
  tube.frustumCulled=false;tube.castShadow=false;
  // The thin messenger leads to the bow fairlead. The coupling moves toward
  // that point first across the water, then vertically into the receiver.
  const messenger=new T.Mesh(new T.CylinderGeometry(.095,.095,1,10),
    new T.MeshStandardMaterial({color:0xffe0a3,emissive:0x624621}));
  const coupling=new T.Group();hose.add(messenger,coupling);
  for(const [y,r,h,c] of [[-.51,.52,.86,ink],[-.76,.54,.15,gold],[-.23,.55,.14,gold],[0,.63,.17,steel],[.14,.4,.18,ink]])
    cyl(c,0,y,0,r,h);
  for(let i=0;i<12;i++)cyl(ivory,.53*Math.sin(i*Math.PI/6),.1,.53*Math.cos(i*Math.PI/6),.032,.091);
  finish(coupling);
  const V=(...a)=>new T.Vector3(...a),a=V(),b=V(),dir=V(),socket=V();
  const path=new T.CatmullRomCurve3([[49,31.75,0],[53,30,0],[55,18,-2],[60,3,-5],[72,.35,-7],
    [80,.3,-6],[90,.3,-4],[105,.3,-3],[120,.3,-2],[130,.3,-1],[135,.4,0]].map(p=>V(...p)));
  const points=path.points,tip=points[10];
  path.arcLengthDivisions=96;
  const smooth=T.MathUtils.smoothstep;
  function layout(time,heave){
    const tow=smooth(time,148,166),lift=smooth(time,164,169);
    tip.set(76+59*tow+3.6*lift,.35+(14.5+heave-.35)*lift,-7*(1-tow));
    for(let j=1;j<=4;j++){
      const f=j/5,bulge=Math.sin(f*Math.PI);
      // Cross-current bows the floating portion, while the leader stays taut.
      points[4+j].lerpVectors(points[4],tip,f);
      points[4+j].z+=bulge*18*tow;
      points[4+j].y=.30+.17*Math.sin(7*f+time*.8)*bulge;
    }
    points[9].set(tip.x-.45-1.95*tow,.33+lift*2.1,tip.z+2.15*tow);
    path.updateArcLengths();
    return path.getLength();
  }
  const wash=cargoTank(T,ships[0]);
  const initialLength=layout(148,0);
  return (t,night=0,touring=false,tourSeconds=0)=>{
    wash(tourSeconds);
    cabinWindows.count=cabinWindows.instanceMatrix.count-(tourSeconds>=540?1:0);
    glow.opacity=night;glow.visible=night>0;
    ships.forEach((m,i)=>{m.position.y=.27*Math.sin(t*.73+i);m.rotation.z=.009*Math.sin(t*.57+i)});
    keel.position.copy(ships[2].position);keel.quaternion.copy(ships[2].quaternion);
    keel.updateMatrix();
    shadowBounds.copy(keelBounds).applyMatrix4(keel.matrix);
    const time=touring?t:169;
    const heave=ships[0].position.y;
    const previous=time>148&&time<169?layout(time-.05,heave):0;
    const length=layout(time,heave);
    spool.rotation.z=-(length-initialLength)/2.35;
    socket.set(138.6,14.5+heave,0);
    dir.subVectors(socket,tip);
    messenger.visible=dir.length()>.18;
    messenger.position.lerpVectors(socket,tip,.5);messenger.scale.y=dir.length();
    if(messenger.visible)messenger.quaternion.setFromUnitVectors(up,dir.normalize());
    coupling.position.copy(tip);
    coupling.quaternion.setFromUnitVectors(up,dir.subVectors(tip,points[9]).normalize());
    a.copy(points[0]);
    for(let i=1;i<=tube.count;i++){
      path.getPointAt(i/tube.count,b);
      dir.subVectors(b,a);tool.position.lerpVectors(a,b,.5);
      tool.scale.set(1,dir.length()+.1,1);
      tool.quaternion.setFromUnitVectors(up,dir.normalize());tool.updateMatrix();
      tube.setMatrixAt(i-1,tool.matrix);a.copy(b);
    }
    tube.instanceMatrix.needsUpdate=true;
    // Derivative of payout converted to teeth per second on the 40-tooth wheel.
    if(time<=148||time>=169)return 0;
    const speed=Math.abs(length-previous)/.05;
    return speed*40/(2*Math.PI*2.35);
  };
}
