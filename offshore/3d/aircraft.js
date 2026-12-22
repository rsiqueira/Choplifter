// Original offshore transport in AW139 proportions, dimensions in metres, nose along -Z.
function offshoreHeli({T,heli,prim,box,bar,cyl,ball,finish}){
  const {PI,sin,cos,abs,sign,min,max,hypot}=Math,sides=[-1,1];
  const V=(...a)=>new T.Vector3(...a),turn=(axis,a)=>new T.Quaternion().setFromAxisAngle(axis,a);
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
  const navy='#0d2b47',pearl='#f1f3f1',gold='#e0a02e',ink=0x141b21,metal=0x9aa6ad,alloy=0x59656d,yellow=0xf2b51f;

  // Painted sky, horizon and sea: enough environment for gloss without loading files.
  function canvasTexture(w,h,paint){
    const el=document.createElement('canvas');el.width=w;el.height=h;paint(el.getContext('2d'));
    const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex;
  }
  const sky=canvasTexture(256,128,g=>{
    const fade=g.createLinearGradient(0,0,0,128);
    for(const [at,c] of [[0,'#7fa9c6'],[.36,'#c3d9e4'],[.49,'#f4f2e6'],[.52,'#5c7c8b'],[1,'#22404f']])fade.addColorStop(at,c);
    g.fillStyle=fade;g.fillRect(0,0,256,128);
  });
  sky.mapping=T.EquirectangularReflectionMapping;
  const mat=(color,roughness,metalness,env,more)=>new T.MeshStandardMaterial(
    {color,roughness,metalness,envMap:sky,envMapIntensity:env,side:T.DoubleSide,...more});
  const paint={navy:mat(navy,.27,.12,.6),pearl:mat(pearl,.3,.05,.35),gold:mat(gold,.34,.25,.5)};
  const rubber=mat(0x11171c,.62,0,.25),seamMat=mat(0x46525a,.8,0,.1),steel=mat(0x8b969c,.32,.85,.9),soot=mat(0x090b0d,.95,0,0);
  const clear={transparent:true,depthWrite:false};
  const screenGlass=mat(0x14303d,.06,.1,1.1,{...clear,opacity:.42}),cabinGlass=mat(0x0a1d28,.07,.1,1.1,{...clear,opacity:.68});

  // One mesh per material, so the detail costs few draw calls.
  const buckets=new Map();
  function add(geo,m,matrix){
    if(matrix)geo.applyMatrix4(matrix);
    if(!buckets.has(m))buckets.set(m,{p:[],n:[],i:[]});
    const b=buckets.get(m),base=b.p.length/3,{position,normal}=geo.attributes,index=geo.index;
    for(const v of position.array)b.p.push(v);
    for(const v of normal.array)b.n.push(v);
    for(let i=0;i<(index?index.count:position.count);i++)b.i.push(base+(index?index.getX(i):i));
    geo.dispose();
  }
  function mesh(points,index,uv){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(index);g.computeVertexNormals();return g;
  }
  // Rows of points joined into a skin; closed wraps each row onto itself.
  function skin(rows,closed,uv){
    const n=rows[0].length,index=[];
    for(let j=1;j<rows.length;j++)for(let i=0;i<(closed?n:n-1);i++){
      const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;
      index.push(a,b,a+n,a+n,b,b+n);
    }
    return mesh(rows.flat(2),index,uv);
  }

  // Lofted superellipse bodies. Stations: z, half width, bottom, top, exponent.
  function loft(stations,cx=0){
    const slope=(i,k)=>{
      const a=stations[i-1],b=stations[i],c=stations[i+1];if(!a||!c)return 0;
      const p=(b[k]-a[k])/(b[0]-a[0]),q=(c[k]-b[k])/(c[0]-b[0]);return p*q>0?2*p*q/(p+q):0;
    };
    function at(z){
      let i=0;while(i<stations.length-2&&stations[i+1][0]<z)i++;
      const a=stations[i],b=stations[i+1],h=b[0]-a[0],u=min(1,max(0,(z-a[0])/h));
      return [1,2,3,4].map(k=>a[k]+(b[k]-a[k])*u*u*(3-2*u)+h*u*(1-u)*((1-u)*slope(i,k)-u*slope(i+1,k)));
    }
    // v runs from the keel (0) to the spine (1); a negative v is the port side.
    function point(z,v,off=0){
      const [w,b,t,n]=at(z),p=v*PI,S=sin(p),C=cos(p),h=(t-b)/2;
      const base=V(cx+w*sign(S)*abs(S)**(2/n),(t+b)/2-h*sign(C)*abs(C)**(2/n),z);
      if(!off)return base;
      const e=.012,N=point(z,v+e).sub(point(z,v-e)).cross(point(z+e,v).sub(point(z-e,v))).normalize();
      return base.addScaledVector(N,off);
    }
    function height(z,y){
      const [,b,t,n]=at(z),q=min(1,max(-1,(2*y-t-b)/(t-b)));
      return Math.acos(-sign(q)*abs(q)**(n/2))/PI;
    }
    const z0=stations[0][0],z1=stations.at(-1)[0];
    function body(nz,na){
      const rows=[],uv=[];
      for(let j=0;j<=nz;j++){
        const r=j/nz,u=.45*r+.55*r*r,row=[];
        for(let i=0;i<na;i++){row.push(point(z0+(z1-z0)*u,2*i/na).toArray());uv.push(u,1-abs(1-2*i/na))}
        rows.push(row);
      }
      return skin(rows,true,uv);
    }
    return {point,height,body,z0,z1};
  }
  const hull=loft([[-4.63,.02,-.65,-.6,2],[-4.6,.17,-.78,-.47,2],[-4.52,.32,-.9,-.35,2.05],[-4.34,.53,-1.04,-.18,2.1],
    [-4.05,.76,-1.18,.01,2.2],[-3.72,.93,-1.28,.24,2.35],[-3.3,1.06,-1.35,.67,2.5],[-2.85,1.135,-1.39,1.03,2.7],
    [-2.35,1.165,-1.41,1.2,2.9],[-1.6,1.17,-1.41,1.25,3],[1.3,1.17,-1.41,1.26,3],[1.9,1.11,-1.3,1.26,2.8],
    [2.7,.87,-.76,1.24,2.5],[3.5,.63,-.13,1.21,2.3],[4.6,.46,.25,1.19,2.15],[6.9,.29,.6,1.2,2],[8.4,.18,.83,1.24,2],[8.55,.04,.98,1.12,2]]);
  const deck=loft([[-2.62,.05,1.0,1.1,2],[-2.4,.4,.92,1.28,2.1],[-1.9,.67,.88,1.51,2.2],[-1.1,.83,.86,1.76,2.3],[0,.89,.86,1.87,2.4],
    [1.1,.87,.86,1.83,2.4],[2.1,.74,.88,1.66,2.3],[3.1,.48,.92,1.45,2.1],[4.3,.2,1,1.27,2],[4.9,.03,1.1,1.18,2]]);

  // Outlines in metres. Side glazing uses (z, y); the windscreen wraps in (z, v).
  function rounded(corners,r){
    const out=[],n=corners.length;
    const ends=corners.map((c,i)=>[corners[(i+n-1)%n],corners[(i+1)%n]].map(o=>{
      const d=hypot(o[0]-c[0],o[1]-c[1]),k=min(r,d*.45)/d;return [c[0]+(o[0]-c[0])*k,c[1]+(o[1]-c[1])*k];
    }));
    corners.forEach((c,i)=>{
      const [a,b]=ends[i],next=ends[(i+1)%n][0];
      for(let k=0;k<=7;k++){const t=k/7,u=1-t;out.push([0,1].map(j=>u*u*a[j]+2*u*t*c[j]+t*t*b[j]))}
      for(let k=1;k<10;k++)out.push([0,1].map(j=>b[j]+(next[j]-b[j])*k/10));
    });
    return out;
  }
  const sideMap=body=>([z,y])=>[z,body.height(z,y)],WRAP=3.4,wrapMap=([z,a])=>[z,a/WRAP];
  function offset(line,d){
    let area=0;const n=line.length;
    line.forEach((p,i)=>{const q=line[(i+1)%n];area+=p[0]*q[1]-q[0]*p[1]});
    return line.map((p,i)=>{
      const a=line[(i+n-1)%n],b=line[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,k=sign(area)*d/l;
      return [p[0]+dy*k,p[1]-dx*k];
    });
  }
  const on=(body,map,s,off)=>p=>{const [z,v]=map(p);return body.point(z,s*v,off).toArray()};
  function pane(body,map,line,s,off,m){
    const c=[0,1].map(j=>line.reduce((sum,p)=>sum+p[j],0)/line.length),rows=[];
    for(let k=0;k<=7;k++)rows.push(line.map(p=>[0,1].map(j=>c[j]+(p[j]-c[j])*k/7)).map(on(body,map,s,off)));
    add(skin(rows,true),m);
  }
  const frameProfile=[[.05,-.004],[.041,.016],[-.006,.018],[-.014,-.03]],seamProfile=[[.007,-.002],[.004,.004],[-.004,.004],[-.007,-.002]];
  function trim(body,map,line,s,profile,m){
    add(skin(profile.map(([d,off])=>offset(line,d).map(on(body,map,s,off))),true),m);
  }
  function tube(points,r,m){add(new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length*5,r,8,false),m)}
  function trace(body,z0,z1,y,s,off,r,m){
    tube(Array.from({length:9},(_,i)=>{const z=z0+(z1-z0)*i/8;return body.point(z,s*body.height(z,y),off)}),r,m);
  }

  const side=sideMap(hull),roof=sideMap(deck),rect=(z0,z1,y0,y1,r)=>rounded([[z0,y0],[z1,y0],[z1,y1],[z0,y1]],r);
  const glazing=[
    {map:wrapMap,line:rounded([[-3.87,3.33],[-2.66,3.33],[-2.66,2.62],[-3.4,2.12],[-3.72,2.45]],.13),m:screenGlass},
    {map:side,line:rounded([[-3.2,.0],[-2.13,-.06],[-2.13,.84],[-2.62,.8]],.15),m:screenGlass},
    {map:side,line:rounded([[-4.12,-.93],[-3.6,-1.04],[-3.56,-.68],[-3.98,-.62]],.13),m:screenGlass},
    ...[-1.36,-.43,.52,1.4].map(z=>({map:side,line:rect(z-.38,z+(z>1?.3:.38),-.08,.74,.15),m:cabinGlass}))
  ];

  // Livery is drawn in the hull's own coordinates; transparent holes sit behind the glazing.
  const W=4096,H=1024,length=hull.z1-hull.z0;
  const livery=canvasTexture(W,H,g=>{
    const px=([z,v])=>[(z-hull.z0)/length*W,(1-v)*H];
    const path=points=>{g.beginPath();points.forEach((p,i)=>g[i?'lineTo':'moveTo'](...px(p)))};
    g.fillStyle=pearl;g.fillRect(0,0,W,H);
    // The dark belly sweeps up behind the cabin and swallows the tail boom.
    const edge=(z,lift)=>{const u=min(1,max(0,(z-.7)/3.9)),q=u*u*(3-2*u);const at=min(1.2,max(-4.2,z));return [z,min(1,hull.height(at,-.72+.05*at+lift*(1+q*.9))+q*1.02)]};
    const sweep=lift=>Array.from({length:161},(_,i)=>edge(hull.z0+length*i/160,lift));
    const fill=(lift,c)=>{path([...sweep(lift),[hull.z1,0],[hull.z0,0]]);g.closePath();g.fillStyle=c;g.fill()};
    fill(.17,navy);fill(.125,pearl);fill(.095,gold);fill(.02,navy);
    // Frames and riveted lap joints.
    for(const z of [-3.42,-2,.98,1.86,2.75,3.6,4.7,5.8,6.9,7.9]){
      path([[z,0],[z,1]]);g.lineWidth=2.5;g.strokeStyle='rgba(65,80,90,.5)';g.stroke();
      g.fillStyle='rgba(90,105,115,.5)';
      for(let v=.02;v<1;v+=.014)for(const d of [-.035,.035]){const [x,y]=px([z+d,v]);g.beginPath();g.arc(x,y,2,0,7);g.fill()}
    }
    g.globalCompositeOperation='destination-out';
    for(const {map,line} of glazing){path(offset(line,.012).map(map));g.closePath();g.fill()}
  });
  const shell=hull.body(150,96);
  const outer=new T.Mesh(shell,mat(0xffffff,.28,.07,.42,{map:livery,alphaTest:.5,side:T.FrontSide}));
  const liner=new T.Mesh(shell,new T.MeshStandardMaterial({color:0x424b52,map:livery,alphaTest:.5,roughness:1,side:T.BackSide}));
  heli.add(outer,liner);

  for(const s of sides){
    for(const {map,line,m} of glazing){pane(hull,map,line,s,-.012,m);trim(hull,map,line,s,frameProfile,rubber)}
    // Hinged crew door, sliding cabin door with its rail, and baggage door.
    trim(hull,side,rounded([[-3.29,-1],[-2.03,-1.08],[-2.03,.93],[-2.66,.9],[-3.29,.12]],.16),s,seamProfile,seamMat);
    trim(hull,side,rect(-1.84,.05,-1.14,.88,.17),s,seamProfile,seamMat);
    trim(hull,side,rect(2.02,2.68,-.2,.62,.1),s,seamProfile,seamMat);
    trace(hull,.08,1.88,-.24,s,.014,.017,steel);trace(hull,-1.76,1.88,.93,s,.012,.014,steel);
    for(const [z,y] of [[-2.2,-.3],[-1.66,-.3],[2.14,.2]]){
      pane(hull,side,rect(z-.1,z+.1,y-.05,y+.05,.04),s,.004,rubber);
      trace(hull,z-.075,z+.075,y+.008,s,.022,.011,steel);
    }
    for(const y of [-.72,-.2])trace(hull,-3.33,-3.23,y,s,.012,.018,steel);
    trace(hull,-1.72,-.06,-1.22,s,.13,.026,steel);
    for(const z of [-1.6,-.9,-.18])tube([hull.point(z,s*hull.height(z,-1.2)),hull.point(z,s*hull.height(z,-1.22),.13)],.016,steel);
    // Engine deck: intakes with vanes, access panels and cooling louvres.
    const intake=rounded([[-1.72,1.13],[-1.0,1.13],[-1.0,1.53],[-1.5,1.42]],.12);
    pane(deck,roof,intake,s,.004,soot);trim(deck,roof,intake,s,[[.05,-.01],[.035,.045],[.0,.05],[-.02,.0]],paint.pearl);
    for(let z=-1.6;z<-1;z+=.105)tube([1.17,1.27,1.38].map(y=>deck.point(z,s*deck.height(z,y),.016)),.009,steel);
    for(const [a,b] of [[-.86,.12],[.2,1.16],[1.24,1.86]])trim(deck,roof,rect(a,b,1.12,1.58,.07),s,seamProfile,seamMat);
    for(const z of [.44,.54,.64,.74,.84])pane(deck,roof,rect(z,z+.05,1.23,1.45,.02),s,.006,soot);
    // Flared exhaust stubs.
    const pipe=new T.Matrix4().compose(V(s*.5,1.5,1.85),new T.Quaternion().setFromUnitVectors(Y,V(s*.42,.16,1).normalize()),V(1,1,1));
    add(new T.LatheGeometry([[.2,0],[.215,.3],[.235,.72],[.247,.75],[.235,.76],[.215,.72],[.19,.3]].map(p=>new T.Vector2(...p)),36),steel,pipe);
    add(new T.CircleGeometry(.2,32).rotateX(-PI/2).translate(0,.42,0),soot,pipe);
    add(new T.TorusGeometry(.222,.014,8,36).rotateX(PI/2).translate(0,.3,0),rubber,pipe);
    // Sponson, retracting main leg, brace and wheel.
    const pod=loft([[-1.05,.02,-1.16,-1.12,2],[-.98,.1,-1.26,-1.0,2],[-.65,.23,-1.39,-.83,2.2],[0,.31,-1.47,-.73,2.5],[1.2,.32,-1.47,-.71,2.5],
      [1.9,.24,-1.36,-.76,2.2],[2.4,.1,-1.14,-.87,2],[2.58,.02,-1.03,-.98,2]],s*1.13);
    add(pod.body(48,40),paint.navy);
    trim(pod,sideMap(pod),rect(-.45,.5,-1.22,-.88,.07),s,seamProfile,seamMat);
    trace(pod,-.85,2.3,-.93,s,.002,.012,paint.gold);
  }

  // Swept aerofoil panels. Section: span, leading z, trailing z, thickness, lift.
  function wing(sections,vertical){
    const n=28,rows=sections.map(([span,a,b,t,lift=0])=>Array.from({length:n},(_,i)=>{
      const p=i/n*2*PI,u=(1-cos(p))/2,y=lift+sign(sin(p))*t*2.6*(.2969*u**.5-.126*u-.3516*u*u+.2843*u**3-.1036*u**4)/.52;
      return vertical?[y,span,a+(b-a)*u]:[span,y,a+(b-a)*u];
    }));
    const g=skin(rows,true),last=(rows.length-1)*n,index=[...g.index.array];
    for(let i=1;i<n-1;i++)index.push(0,i,i+1,last,last+i+1,last+i);
    return mesh([...g.attributes.position.array],index);
  }
  add(wing([[.95,6.55,8.5,.17],[1.2,7.12,8.53,.15],[1.75,7.62,8.63,.12],[2.12,7.89,8.71,.105]],true),paint.navy);
  add(wing([[2.12,7.89,8.71,.107],[2.24,7.97,8.735,.102]],true),paint.gold);
  add(wing([[2.24,7.97,8.735,.1],[2.6,8.22,8.81,.085],[2.7,8.36,8.8,.03]],true),paint.pearl);
  for(const s of sides){
    add(wing([[s*.1,6.98,7.76,.1,1],[s*1.66,7.22,7.76,.065,1]]),paint.navy);
    add(wing([[s*1.66,7.22,7.76,.067,1],[s*1.86,7.27,7.76,.055,1],[s*1.89,7.36,7.72,.02,1]]),paint.gold);
  }
  tube([V(0,.84,7.7),V(0,.62,8.1),V(0,.6,8.45)],.024,steel);
  add(new T.CylinderGeometry(.13,.17,.36,28).rotateZ(PI/2).translate(.19,1.82,8.3),paint.navy);

  // Registration follows the boom surface and reads correctly from both sides.
  function decal(text,s,z0,z1,y0,y1,color){
    const map=canvasTexture(1024,160,g=>{g.fillStyle=color;g.font='600 138px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,512,86,1000)});
    const rows=[],uv=[];
    for(let j=0;j<=16;j++){
      const row=[];
      for(let i=0;i<=5;i++){
        const z=z0+(z1-z0)*j/16,y=y0+(y1-y0)*i/5;
        row.push(hull.point(z,s*hull.height(z,y),.007).toArray());uv.push(s>0?1-j/16:j/16,i/5);
      }
      rows.push(row);
    }
    heli.add(new T.Mesh(skin(rows,false,uv),mat(0xffffff,.4,0,.2,{map,...clear,polygonOffset:true,polygonOffsetFactor:-2})));
  }
  for(const s of sides){decal('PR-R02',s,4.75,6.35,.76,1.03,pearl);decal('RIG 02 OFFSHORE',s,-1.46,-.06,-.52,-.31,navy)}

  // Cabin interior seen through the glass.
  box(0x30383d,0,-1.02,-.7,2.02,.08,5.2);box(0x3a444a,0,-.05,1.98,1.8,1.9,.06);
  box(ink,0,-.3,-3.32,1.36,.44,.3);prim(ball,ink,0,-.06,-3.35,1.6,.17,.62);
  for(const x of [-.5,-.18,.18,.5]){
    box(0x0a1114,x,-.27,-3.155,.29,.25,.02);box(0x2b7d92,x,-.27,-3.142,.25,.2,.006);box(0xb9d9c8,x,-.25,-3.137,.18,.012,.004);
  }
  box(0x20282d,0,-.68,-2.75,.3,.55,.95);
  function seat(x,z,c){
    box(c,x,-.55,z,.46,.13,.46);box(c,x,-.16,z+.22,.45,.74,.12,turn(X,.1));
    box(ink,x,.29,z+.27,.27,.17,.09);box(ink,x,-.8,z,.34,.38,.32);
  }
  for(const x of [-.48,.48]){
    seat(x,-2.42,0x39454c);
    prim(ball,0x263f55,x,-.14,-2.45,.42,.66,.28);prim(ball,0xb97f5f,x,.33,-2.49,.2,.25,.22);
    prim(ball,0x3b4750,x,.39,-2.45,.27,.26,.29);prim(ball,ink,x,.37,-2.54,.245,.12,.17);
    for(const k of sides){bar(0x263f55,[x+k*.2,.06,-2.46],[x+k*.22,-.24,-2.64],.11);bar(0x263f55,[x+k*.22,-.24,-2.64],[x+k*.07,-.28,-2.9],.09)}
    bar(ink,[x,-.9,-2.86],[x,-.27,-2.91],.035);
  }
  for(const z of [-1.2,-.2,.8,1.6])for(const x of [-.78,-.27,.27,.78])seat(x,z,0x35586d);

  // Undercarriage: wheels keep the original contact points.
  const lathe=(points,n=36)=>new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n).rotateZ(PI/2);
  const tyre=lathe([[.15,-.43],[.215,-.5],[.247,-.4],[.26,-.2],[.254,-.17],[.254,-.13],[.26,-.1],[.26,.1],[.254,.13],[.254,.17],[.26,.2],[.247,.4],[.215,.5],[.15,.43]]);
  const rim=lathe([[0,-.3],[.05,-.36],[.07,-.24],[.13,-.24],[.155,-.44],[.155,.44],[.13,.24],[.07,.24],[.05,.36],[0,.3]]);
  function wheel(x,z,w){
    prim(tyre,0x181b1d,x,-1.78,z,w,1,1);prim(rim,0xd4d9da,x,-1.78,z,w,1,1);
    for(let i=0;i<8;i++){const a=i*PI/4;for(const k of sides)bar(ink,[x+k*w*.23,-1.78+.1*cos(a),z+.1*sin(a)],[x+k*w*.29,-1.78+.1*cos(a),z+.1*sin(a)],.022)}
  }
  for(const s of sides){
    const x=s*1.26,leg=s*1.1;
    wheel(x,1,.21);wheel(s*.16,-3.34,.15);
    bar(0xe5e8e6,[leg,-1.3,.9],[leg,-1.58,.97],.13);bar(metal,[leg,-1.55,.96],[leg,-1.78,1],.085);
    bar(alloy,[leg,-1.78,1],[x,-1.78,1],.09);bar(metal,[leg,-1.42,.35],[leg,-1.7,.95],.055);
    bar(alloy,[leg-s*.05,-1.42,1.12],[leg-s*.05,-1.58,1.17],.035);bar(alloy,[leg-s*.05,-1.58,1.17],[leg-s*.05,-1.74,1.03],.035);
    bar(ink,[leg+s*.05,-1.38,.86],[leg+s*.05,-1.74,.94],.018);
    box(0xe5e8e6,s*1.4,-1.51,.72,.025,.2,.62,turn(Z,s*.16));box(0xe5e8e6,s*.24,-1.42,-3.42,.022,.25,.62,turn(Z,s*.2));
  }
  bar(0xe5e8e6,[0,-1.22,-3.28],[0,-1.53,-3.32],.13);bar(metal,[0,-1.5,-3.32],[0,-1.77,-3.34],.085);
  bar(alloy,[-.2,-1.78,-3.34],[.2,-1.78,-3.34],.07);bar(metal,[0,-1.32,-2.86],[0,-1.6,-3.31],.055);
  prim(ball,0xfff3cf,0,-1.47,-3.42,.13,.13,.07);

  // Wipers, probes, aerials, lights and belly equipment.
  for(const s of sides){
    const at=(z,a,off)=>hull.point(z,s*a/WRAP,off);
    tube([at(-3.83,3.2,.02),at(-3.6,3.1,.034),at(-3.3,3.02,.03)],.012,rubber);tube([at(-3.5,3.1,.02),at(-3.2,2.98,.02),at(-2.9,2.88,.02)],.014,rubber);
    const p=hull.point(-4.12,s*hull.height(-4.12,-.36));
    tube([p,p.clone().add(V(s*.09,.02,-.03)),p.clone().add(V(s*.11,.02,-.36))],.013,steel);
    prim(ball,s>0?0x20e07a:0xff2f24,s*1.9,1,7.45,.07,.07,.15);
    prim(ball,s>0?0x20e07a:0xff2f24,s*1.45,-1.03,.1,.08,.08,.18);
  }
  for(const [y,z,h] of [[1.22,5.2,.3],[-1.4,-1.9,-.24],[-1.4,.2,-.2]])add(wing([[y,z,z+.3,.035],[y+h,z+.13,z+.31,.015]],true),paint.pearl);
  prim(ball,0xeef0ed,0,1.2,6.1,.24,.13,.34);
  prim(ball,0xff3424,0,2.73,8.6,.1,.13,.15);prim(ball,0xff3424,0,-1.43,1.35,.15,.12,.15);prim(ball,0xffffff,0,1.12,8.57,.09,.09,.09);
  cyl(alloy,.42,-1.43,-2.55,.1,.1);prim(ball,ink,.42,-1.54,-2.55,.25,.25,.25);prim(ball,0xd9f0ff,.42,-1.55,-2.63,.17,.17,.14);

  // Skin the engine deck, then the fixed rotor mast.
  add(deck.body(90,64),paint.navy);
  const mast=(points,m)=>add(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),40),m);
  mast([[.5,1.72],[.4,1.86],[.27,1.93],[.2,1.95]],paint.navy);mast([[.22,1.96],[.29,1.97],[.29,2.03],[.22,2.04]],steel);
  cyl(alloy,0,2.05,0,.085,.45);
  for(const [m,b] of buckets){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));
    g.setIndex(b.i);const part=new T.Mesh(g,m);if(m.transparent)part.renderOrder=1;heli.add(part);
  }
  finish(heli);

  // Five blades: cuff, tapered aerofoil and swept tip. Radius remains 6.9 m.
  const main=new T.Group();heli.add(main);main.position.y=2.32;
  const droop=x=>-.0021*x*x+.03;
  const bladePart=(...xs)=>wing(xs.map(([x,a,b,t])=>[x,a,b,t,droop(x)]));
  const blade=[[bladePart([.98,-.09,.11,.075],[1.3,-.13,.2,.06],[1.65,-.15,.25,.05],[3.2,-.15,.25,.046],[4.6,-.15,.25,.043],[5.9,-.15,.25,.04]),0x20272c],
    [bladePart([5.9,-.151,.251,.041],[6.14,-.151,.251,.04]),0xe8eae6],
    [bladePart([6.14,-.15,.25,.04],[6.44,-.15,.25,.038]),0x20272c],
    [bladePart([6.44,-.151,.251,.039],[6.66,-.1,.25,.032],[6.85,.02,.25,.02],[6.9,.1,.25,.01]),yellow]];
  for(let i=0;i<5;i++){
    const q=turn(Y,i*2*PI/5),at=(x,y,z)=>V(x,y,z).applyQuaternion(q).toArray();
    for(const [g,c] of blade)prim(g,c,0,0,0,1,1,1,q);
    bar(alloy,at(.12,0,0),at(.62,.02,0),.15);bar(metal,at(.5,.02,0),at(1.06,.025,.01),.12);
    prim(ball,ink,...at(.42,.01,0),.25,.2,.25);
    for(const z of [-.05,.07])prim(ball,metal,...at(1.04,.055,z),.05,.05,.05);
    bar(ink,at(.24,.04,-.2),at(.8,.04,-.13),.085);bar(metal,at(.72,.04,-.14),at(.84,.03,-.05),.04);
    bar(metal,at(.27,-.31,.16),at(.55,-.02,.16),.032);bar(alloy,at(.55,-.02,.16),at(.6,.02,.03),.05);
  }
  cyl(alloy,0,-.01,0,.24,.13);cyl(metal,0,-.32,0,.27,.045);prim(ball,0x0d2b47,0,.07,0,.56,.26,.56);cyl(metal,0,.195,0,.05,.025);
  finish(main);

  // Tail rotor spins about its local Y axis before being laid on its side.
  const tail=new T.Group();heli.add(tail);tail.position.set(.4,1.82,8.3);
  const paddle=[[wing([[.2,-.05,.05,.04],[.34,-.09,.12,.032],[1.02,-.09,.12,.022]]),0x20272c],
    [wing([[1.02,-.091,.121,.023],[1.17,-.091,.121,.021]]),0xe8eae6],[wing([[1.17,-.09,.12,.021],[1.32,-.09,.12,.017],[1.35,-.05,.1,.006]]),0xd63a24]];
  for(let i=0;i<4;i++){
    const q=turn(Y,i*PI/2),at=(x,y,z)=>V(x,y,z).applyQuaternion(q).toArray();
    for(const [g,c] of paddle)prim(g,c,0,0,0,1,1,1,q);
    bar(metal,at(0,0,0),at(.29,0,0),.075);bar(alloy,at(.1,-.08,.08),at(.27,0,.08),.02);
  }
  cyl(alloy,0,0,0,.115,.12);prim(ball,metal,0,-.06,0,.17,.1,.17);
  finish(tail);
  tail.rotation.z=PI/2;tail.rotation.order='ZYX';
  return {main,tail};
}

// Crew member beside the entrance, facing the approaching camera.
// Local +Z is forward. Seated and standing figures share a uniform and face.
function crew({T,prim,ball,box,bar,cyl,finish,rig},id=0,seated=false,briefing=false,mouse=false){
  const person=new T.Group(),head=new T.Group();rig.add(person);person.add(head);
  const shade=[0x995538,0xd8986c,0x6c3b2b,0xbe7048,0xf1b889][id%5];
  const hair=[0x261d1c,0x46261a,0x16181e,0x2a1b17,0x68452e][id%5];
  const suit=id%2?0xe54c0a:0xf36714,ink=0x14232f,tape=0xd8e0d9,white=0xfff5e8;
  const base=seated?.62:.91;
  const oval=(c,...a)=>prim(ball,c,...a);
  const tablet=!briefing&&!seated;
  let forearm;
  oval(suit,0,base+.024,0,.424,.25,.31);
  oval(suit,0,base+.23,0,.435,.635,.29);
  oval(suit,0,base+.427,0,.498,.231,.293);
  oval(tape,0,base+.155,0,.436,.068,.30);
  cyl(suit,0,base+.528,0,.117,.073);
  cyl(shade,0,base+.59,0,.074,.14);
  box(0xad370b,0,base+.32,.146,.016,.4,.012);
  for(const s of [-1,1]){
    const hip=s*.106,knee=[hip*1.2,seated?.596:.5,seated?.406:.026],foot=[hip*1.32,.11,seated?.465:s*.046];
    bar(suit,[hip,base,0],knee,.192);oval(suit,...knee,.196,.196,.197);
    bar(suit,knee,foot,.168);
    const point=u=>knee.map((v,i)=>v+(foot[i]-v)*u);
    bar(tape,point(.52),point(.65),.175);
    oval(ink,foot[0],.085,foot[2]+.064,.186,.159,.31);
    const shoulder=[s*.21,base+.425,0],elbow=[s*.267,base+.15,.07];
    const working=mouse&&s===-1;
    if(working)elbow[1]=.848;
    const hand=working?[-.412,.906,.558]:tablet?[s*.185,base+.235,.269]:seated?(briefing?[hip,.731,.36]:[s*.164,.903,.535]):[s*.24,base-.075,.172];
    oval(suit,...shoulder,.16,.17,.184);bar(suit,shoulder,elbow,.147);
    bar(tape,[s*.24,base+.298,.031],[s*.252,base+.242,.047],.154);
    oval(suit,...elbow,.146,.145,.145);
    if(working){
      finish(person);
      forearm=new T.Group();forearm.position.fromArray(elbow);person.add(forearm);
    }
    const wrist=hand.slice();
    if(tablet||working)wrist[2]-=.048;
    bar(suit,elbow,wrist,.118);
    if(tablet){
      // Grip the side bezels, with thumbs on the screen and fingers wrapping around the back.
      oval(shade,...wrist,.082,.082,.104);
      oval(shade,...hand,.077,.114,.076);
      const digit=(a,b,d)=>{
        bar(shade,a,b,d);oval(shade,...b,d,d,d);
      };
      digit([s*.183,base+.25,.251],[s*.151,base+.285,.297],.034);
      for(let i=0;i<4;i++){
        const y=base+.282-i*.022,z=.34-i*.0125,d=.021-i*.001;
        const knuckle=[s*.17,y,z],tip=[s*(.131+[.005,0,.004,.015][i]),y-.004,z+.003];
        digit([s*.194,y-.014,z-.05],knuckle,d*1.1);
        digit(knuckle,tip,d);
      }
    }else{
      oval(shade,...hand,.096,working?.064:.09,.143);
      oval(shade,hand[0]-s*.038,hand[1]+(working?-.008:.036),hand[2]+.025,.043,.044,.079);
      for(let i=0;i<4;i++)oval(shade,hand[0]+(i-1.5)*.019,hand[1]-.009,hand[2]+.063,.018,.025,.063);
    }
    if(working){
      oval(ink,hand[0],.855,hand[2]+.023,.091,.062,.15);
      const parts=new T.Group();parts.position.copy(forearm.position).negate();
      finish(parts);forearm.add(parts);
    }
    box(0xcf460c,hip,base+.326,.135,.144,.116,.023);
    box(tape,hip,base+.355,.149,.141,.03,.009);
    for(const side of [-1,1])bar(tape,[hip,base+.547,0],[hip,base+.415,side*.136],.038,true);
  }
  if(tablet){
    const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.52);
    box(ink,0,base+.278,.324,.321,.205,.022,tilt);
    oval(0x98abb7,0,base+.278,.338,.047,.046,.012);
    oval(0x61778a,.132,base+.346,.38,.017,.017,.01);
  }
  box(0x106448,-.108,base+.425,.149,.094,.056,.008);
  oval(0xffd341,-.108,base+.425,.154,.06,.043,.006);
  oval(0x205392,-.108,base+.425,.158,.029,.029,.006);
  finish(person);
  head.position.set(0,base+.735,.026);
  oval(shade,0,.008,0,.259,.319,.273);oval(shade,0,-.064,.037,.204,.195,.202);
  oval(hair,0,.035,-.044,.273,.294,.239);
  oval(hair,0,.116,.014,.269,.135,.257);
  if(id%3===1)oval(hair,0,.03,-.16,.163,.167,.147);
  if(id%3===2)for(let i=0;i<13;i++)oval(hair,.11*Math.cos(i*.49),.116,.099*Math.sin(i*.49),.077,.087,.078);
  for(const s of [-1,1]){
    oval(shade,s*.123,-.013,0,.042,.077,.05);
    oval(white,s*.05,.009,.126,.054,.032,.018);
    oval(hair,s*.05,.009,.135,.026,.028,.011);
    oval(white,s*.046,.015,.141,.007,.007,.004);
    bar(hair,[s*.025,.043,.13],[s*.079,.04,.106],.011);
    bar(0x833e32,[0,-.084,.136],[s*.035,-.076,.124],.007);
    if(!briefing){
      oval(ink,s*.137,0,0,.05,.111,.09);
      oval(0x405060,s*.159,0,0,.017,.078,.059);
      bar(ink,[s*.14,.012,0],[s*.115,.14,0],.02);
    }
  }
  oval(shade,0,-.012,.133,.026,.069,.027,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.32));
  oval(shade,0,-.032,.145,.033,.028,.031);
  for(const s of [-1,1]){
    oval(shade,s*.014,-.037,.138,.018,.017,.021);
    oval(0x703e2e,s*.011,-.043,.147,.008,.004,.006);
  }
  if(!briefing){
    oval(ink,0,.151,0,.243,.076,.035);
    bar(ink,[.15,-.017,0],[.062,-.083,.16],.008);
    oval(ink,.06,-.083,.16,.037,.019,.021);
  }else if(!seated){
    oval(white,0,.13,0,.311,.178,.317);oval(white,0,.098,.03,.351,.025,.392);
  }
  finish(head);
  head.rotation.y=.18*Math.sin(id*4);
  person.userData.look=t=>{
    head.rotation.y=.31*Math.sin(.83*t+id*3.1);
    head.rotation.x=.13+.09*Math.sin(1.24*t+id);
    const ease=T.MathUtils.smoothstep;
    if(tablet){
      const glance=ease(t,25.3,26.7)*(1-ease(t,28.35,29.6));
      head.rotation.y=glance*(-.16+.91*ease(t,26.35,28.15));
      head.rotation.x=.39-.42*glance;
    }
    if(forearm){
      forearm.rotation.y=.12*ease(t,28.8,29.37)-.24*ease(t,29.81,30.48)
        +.23*ease(t,30.81,31.4)-.11*ease(t,31.65,32.05);
    }
  };
  return person;
}
