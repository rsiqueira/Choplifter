'use strict';
// The bridge sits on the roof at Y=42. Access from +Z and exit towards -X.
function controlRoom({T,monitors,rig,interior,V,prim,ball,box,cyl,bar,label,finish,scene,renderer}){
  const {sin,cos}=Math, dark=0x283743;
  const ivory=0xe1e0d6,steel=0x728998,ink=0x12232f,silver=0xbdcace,blue=0x175c93;
  const wall=(x,y,z,w,h,d)=>box(ivory,x,y,z,w,h,d);
  wall(-33,44,13.55,17,4,.15);wall(-24.56,44,19,.15,4,11);
  const glazing=new T.PlaneGeometry(1.78,1.33);
  for(const s of [-1,1]){
    wall(-33+s*4.65,44,24.45,7.7,4,.16);
    wall(-41.46,44,19+s*3.15,.16,4,4.7);
    box(steel,-33+s*.8,43.2,24.53,.13,2.4,.24);
    box(steel,-41.48,43.2,19+s*.8,.24,2.4,.13);
    for(let j=0;j<3;j++){
      const x=-33+s*(2.2+j*2.23);
      box(ink,x,44,24.55,1.95,1.5,.1);const glass=new T.Mesh(glazing,new T.ShaderMaterial({
        vertexShader:`varying vec3 eye;
          void main(){vec4 world=modelMatrix*vec4(position,1.);eye=cameraPosition-world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,
        fragmentShader:`varying vec3 eye;
          void main(){
            vec3 r=reflect(-normalize(eye),vec3(0.,0.,1.));
            vec3 c=mix(vec3(.028,.09,.115),vec3(.29,.47,.57),smoothstep(-.015,.012,r.y));
            c*=.66+.32*abs(r.x);
            c+=.05*smoothstep(.8,1.,sin(23.*r.x+9.*r.y));
            gl_FragColor=vec4(c,1.);
            #include <colorspace_fragment>
          }`
      }));glass.name='bridgeGlass';glass.position.set(x,44,24.66);rig.add(glass);
    }
    for(let j=0;j<2;j++)box(0x204357,-41.56,44,19+s*(2+j*2),.12,1.4,1.6);
  }
  wall(-33,45.2,24.45,1.62,1.6,.16);wall(-41.46,45.2,19,.16,1.6,1.62);
  box(steel,-33,44.4,24.53,1.72,.14,.22);
  box(steel,-41.46,44.4,19,.22,.14,1.72);

  label(rig,'SAÍDA  ←',-41.32,44.73,19,1.65,.41,'#087464','#fff',Math.PI/2);
  for(const x of [-40,-27]){
    box(0xa92b19,x,42.85,24.76,.88,1.28,.4);
    box(0xc5311c,x,42.85,24.962,.81,1.21,.012);
    box(silver,x+.31,42.69,24.986,.047,.15,.04);
    for(const y of [42.46,43.28])cyl(steel,x-.395,y,24.98,.022,.11);
    label(rig,'INCÊNDIO',x,43,24.97,.81,.21,'#c72919');
  }
  box(0x4b646b,-33,42.02,19,16.8,.04,10.78);
  for(let i=0;i<17;i++)for(let j=0;j<11;j++)
    box((i+j)%3?0xc3c9c7:0xc8d1d0,-41+i,42.04,14+j,.987,.04,.977);
  for(let j=0;j<11;j++){
    const z=14+j;
    box(0xcbcdc5,-33,45.54,z,16.84,.09,.984);
    if(j%2===0)for(const x of [-39,-35,-31,-27]){
      box(steel,x,45.43,z,2.7,.16,.44);box(0xffffff,x,45.33,z,2.48,.05,.31);
    }
  }
  for(const x of [-37,-29]){
    const lamp=new T.PointLight(0xfff3da,24,8,1.6);
    lamp.position.set(x,45,18);rig.add(lamp);
  }
  // Technical cabinets with vent grilles, sockets and status lamps.
  for(const x of [-40.6,-39.56,-26.4,-25.36]){
    box(steel,x,43.42,14.21,1.01,2.74,.94);
    box(silver,x,43.42,14.71,.92,2.62,.07);
    for(let j=0;j<16;j++){
      box(ink,x,42.52+j*.112,14.76,.7,.072,.036);
      box(j%4?0x62ffad:0xff9f25,x+.26,42.52+j*.112,14.79,.046,.042,.025);
    }
  }
  // Side bay resembles the supplied photo. Its equipment labels are fictional.
  const facing=Math.PI/2;
  // Enclosed approach from the forward landing. Door swings into the room.
  const cream=0xd6c9af;
  for(const s of [-1,1]){
    box(cream,-33+s*1.06,43.36,27.48,.12,2.72,5.9);
    box(steel,-33+s*.99,42.09,27.48,.04,.15,5.9);
    bar(silver,[-33+s*.925,42.91,s<0?25.56:24.83],[-33+s*.925,42.91,30.29],.041);
    for(const z of [s<0?25.56:24.83,25.9,27.2,28.5,30.29])
      bar(steel,[-33+s*.925,42.91,z],[-33+s,42.79,z],.027);
  }
  for(let j=0;j<6;j++){
    const z=24.97+j;
    box(ivory,-33,44.73,z,2.25,.13,.989);
    box(0xb8ad98,-33,42.014,z,2,.028,.99);
    if(j%2){
      box(silver,-33,44.61,z,.88,.095,.45);
      box(0xffffff,-33,44.54,z,.81,.048,.4);
    }
  }
  // Weather door, gasket, coaming and sliding leaf on an external track.
  const yellow=0xffba26,red=0xc33722;
  for(const s of [-1,1]){
    const x=-33+s*1.035;
    box(steel,x,43.14,30.48,.2,2.28,.2);
    box(silver,x,43.14,30.6,.158,2.28,.05);
    box(ink,x-s*.093,43.14,30.57,.028,2.28,.088);
    for(let i=0;i<9;i++)bar(dark,[x,42.14+i*.24,30.62],[x,42.14+i*.24,30.64],.026);
    box(steel,-33+s*1.24,44.8,30.42,.05,.2,1);
    bar(steel,[x,44.08,30.5],[x,44.79,30.97],.054);
    for(const z of [25.4,26.4,27.4,28.4,29.4,30.4]){
      box(0x837866,-33+s*.996,43.35,z,.01,2.66,.014);
      box(steel,-33+s*.95,44.58,z-.49,.093,.16,.96);
    }
    for(let i=0;i<3;i++)bar(i===1?red:silver,[-33+s*(.64+.1*i),44.52,24.6],[-33+s*(.64+.1*i),44.52,30.36],.055);
    for(const z of [24.7,26.7,28.7,30.25])box(steel,-33+s*.73,44.47,z,.45,.04,.047);
    box(steel,-33+s*.79,43.16,24.58,.12,2.32,.12);
    box(ink,-33+s*.72,43.16,24.56,.025,2.32,.11);
    // Fire hose risers and standoff clips.
    const px=-33+s*7.95;
    bar(red,[px,42,24.78],[px,45.53,24.78],.115);
    bar(red,[px,45.53,24.78],[-33+s*1.16,45.53,24.78],.115);
    for(let i=0;i<5;i++)box(steel,px,42.3+i*.75,24.68,.16,.064,.34);
    for(let j=0;j<3;j++){
      const x=-33+s*(2.2+j*2.23);
      box(silver,x,44.8,24.72,2.06,.06,.42);
      box(steel,x,43.21,24.63,2,.07,.24);
      for(const side of [-1,1]){
        box(silver,x+side*.937,44,24.635,.046,1.51,.075);
        for(let i=0;i<6;i++)bar(ink,[x+side*.937,43.34+i*.26,24.67],[x+side*.937,43.34+i*.26,24.69],.023);
      }
      bar(ink,[x-.73,43.29,24.73],[x+.43,43.92,24.73],.033);
      bar(dark,[x-.11,43.86,24.74],[x+.61,43.96,24.74],.042);
    }
  }
  box(steel,-33,44.91,30.46,2.73,.1,1.25);
  box(ink,-33,44.845,31.05,2.75,.07,.08);
  box(dark,-34.07,44.21,30.63,4.61,.085,.14);
  for(const x of [-36.06,-34.38]){
    box(steel,x,44.18,30.64,.16,.24,.18);
    bar(dark,[x,44.2,30.72],[x,44.2,30.76],.084);
  }
  box(red,-35.19,43.12,30.64,2.03,2.15,.12);
  box(ink,-35.19,43.54,30.714,.92,.69,.05);
  box(0x315869,-35.19,43.54,30.75,.81,.58,.037);
  bar(silver,[-34.41,42.88,30.84],[-34.41,43.31,30.84],.051);
  for(const y of [42.88,43.31])bar(steel,[-34.41,y,30.7],[-34.41,y,30.84],.044);
  label(rig,'ACESSO RESTRITO',-35.19,42.9,30.71,1.14,.2,'#ffd255','#192431');
  box(dark,-33,42.055,30.42,1.9,.077,.31);
  for(let i=0;i<10;i++)bar(yellow,[-33.93+i*.19,42.099,30.31],[-33.83+i*.19,42.099,30.54],.067,true);
  deckSurface(T,rig,-33,42.036,27.46,1.98,5.88);
  box(ink,-33,44.19,24.7,1.38,.25,.12);
  label(rig,'CCR   •   02',-33,44.19,24.77,1.24,.19,'#195961');
  const lightMat=new T.MeshBasicMaterial({color:0xfff9de});
  for(const z of [25.97,27.97,29.97,30.81]){
    const tube=new T.Mesh(new T.BoxGeometry(.82,.046,.22),lightMat);
    tube.position.set(-33,z>30?44.81:44.49,z);rig.add(tube);
  }
  const bulb=new T.PointLight(0xfff3de,4.6,4,1.7);
  bulb.position.set(-33,44.32,27.57);rig.add(bulb);
  box(steel,-33,44.52,30.42,2.24,.53,.14);
  label(rig,'CONTROLE',-33,44.51,30.51,1.69,.36,'#123e50');
  // Recessed call button and speaker behind the protective side cheeks.
  box(dark,-32.024,43.35,27.81,.066,.576,.413);
  box(0xeaa918,-32.115,43.35,27.81,.155,.524,.365);
  for(const s of [-1,1]){
    box(yellow,-32.195,43.35,27.81+s*.168,.107,.523,.026);
    for(const y of [43.136,43.56])bar(dark,[-32.19,y,27.81+s*.122],[-32.206,y,27.81+s*.122],.016);
  }
  for(let j=0;j<5;j++)box(ink,-32.197,43.475+j*.018,27.81,.013,.009,.156);
  bar(ink,[-32.18,43.234,27.81],[-32.213,43.234,27.81],.149);
  bar(red,[-32.213,43.234,27.81],[-32.239,43.234,27.81],.106);
  label(rig,'SOS',-32.203,43.389,27.81,.224,.089,'#af281e','#ffffff',-facing);
  bar(steel,[-32.08,43.61,27.81],[-32.08,44.52,27.81],.032);
  cyl(dark,-32.08,43.633,27.81,.034,.073);
  box(ink,-32.04,43.57,26.58,.07,.83,1.57);
  label(rig,'RIG 02   •   CCR   →',-32.09,43.57,26.58,1.45,.63,'#196657','#fff',-facing);
  // Lined steel jamb, compression seal, threshold and strike plate.
  for(const s of [-1,1]){
    const x=-33+s*.794;
    box(0x486273,x,43.215,24.64,.161,2.335,.145);
    box(silver,x,43.215,24.719,.119,2.32,.018);
    box(ink,x-s*.074,43.215,24.715,.022,2.32,.048);
    for(const y of [42.18,42.72,43.25,43.8,44.27])
      bar(dark,[x,y,24.726],[x,y,24.739],.023);
    for(const y of [42.27,42.37,42.47])box(steel,x,y,24.734,.074,.02,.014);
  }
  box(steel,-33,44.367,24.625,1.75,.105,.192);
  box(ink,-33,44.042,24.594,1.46,.033,.144);
  box(silver,-33,42.063,24.47,1.42,.035,.19);
  for(let i=0;i<4;i++)box(dark,-33,42.082,24.41+i*.04,1.38,.005,.013);
  box(silver,-32.272,43.09,24.496,.037,.284,.127);
  box(ink,-32.284,43.09,24.55,.026,.108,.038);

  // Wall-mounted sounder with slotted grille and ruby beacon.
  const ax=-33.877,az=25.29;
  box(dark,-33.98,44.06,az,.056,.478,.324);
  box(0xb42117,ax,43.998,az,.198,.282,.277);
  box(0x721c18,ax,43.995,az+.142,.161,.214,.016);
  for(let i=0;i<7;i++)box(red,ax,43.91+i*.029,az+.157,.17,.013,.037);
  cyl(ink,ax,44.153,az,.115,.037);
  cyl(0xe7361c,ax,44.23,az,.096,.119);
  prim(ball,0xf24324,ax,44.285,az,.192,.106,.192);
  for(let i=0;i<4;i++)cyl(0xff633d,ax,44.187+i*.024,az,.099,.007);
  for(const s of [-1,1])bar(steel,[ax+s*.079,44.16,az+.075],[ax+s*.079,44.31,az+.075],.009);
  bar(steel,[ax-.08,44.31,az+.075],[ax+.08,44.31,az+.075],.009);
  box(dark,ax,43.84,az+.128,.22,.08,.042);
  label(rig,'ALARME',ax,43.84,az+.151,.213,.056,'#ac2017');

  // Extinguisher cradle, bottle, valve, pressure dial and rubber hose.
  const ex=-33.813,ez=25.22;
  box(dark,-33.981,42.54,ez,.05,.835,.244);
  box(steel,ex,42.144,ez,.343,.037,.33);
  cyl(ink,ex,42.201,ez,.128,.078);
  cyl(0xc92616,ex,42.55,ez,.127,.648);
  prim(ball,0xd82c19,ex,42.868,ez,.254,.161,.254);
  for(const y of [42.296,42.774])cyl(dark,ex,y,ez,.131,.034);
  cyl(0xbd852e,ex,42.966,ez,.046,.079);
  box(ink,ex,43.01,ez,.086,.065,.09);
  for(const dy of [0,.068])bar(dark,[ex,43.03,ez],[ex+.043,43.02+dy,ez-.178],.025,true);
  bar(steel,[ex,43,ez],[ex,43,ez+.092],.066);
  bar(ivory,[ex,43,ez+.092],[ex,43,ez+.099],.052);
  bar(red,[ex,43,ez+.101],[ex+.011,43.016,ez+.101],.005);
  prim(new T.TorusGeometry(.03,.004,5,16),yellow,ex+.063,43.021,ez+.034,1,1,1);
  const hosePath=new T.CatmullRomCurve3([V(ex,42.99,ez),V(ex+.095,42.98,ez),
    V(ex+.158,42.884,ez),V(ex+.148,42.62,ez),V(ex+.153,42.47,ez+.046)]);
  prim(new T.TubeGeometry(hosePath,18,.014,8,false),ink,0,0,0,1,1,1);
  bar(dark,[ex+.153,42.47,ez+.046],[ex+.155,42.339,ez+.067],.044);
  label(rig,'EXTINTOR',ex,42.689,ez+.13,.174,.054,'#f2ebdd','#af2314');
  label(rig,'ABC',ex,42.585,ez+.132,.149,.093,'#901d14','#ffffff');
  for(let j=0;j<6;j++)box(ivory,ex,42.41+j*.017,ez+.13,.128,.008,.006);
  finish(rig);

  // The open leaf pivots into the room. Cut the sight glass through the
  // entire slab so the view through it moves naturally with the camera.
  const leaf=new T.Group();
  leaf.position.set(-33.694,42.096,24.39);leaf.rotation.y=-.278;rig.add(leaf);
  const outlineDoor=new T.Shape();
  outlineDoor.moveTo(0,0);outlineDoor.lineTo(1.37,0);outlineDoor.lineTo(1.37,2.19);
  outlineDoor.lineTo(0,2.19);outlineDoor.closePath();
  const aperture=new T.Path(),portY=1.527,portZ=-.748;
  aperture.absarc(-portZ,portY,.222,0,2*Math.PI,true);
  outlineDoor.holes.push(aperture);
  const slab=new T.ExtrudeGeometry(outlineDoor,{depth:.059,bevelThickness:.005,bevelSize:.005,bevelSegments:2,curveSegments:28});
  slab.rotateY(facing);
  prim(slab,0xc7d2cb,-.0295,0,0,1,1,1);
  const pane=new T.Mesh(new T.CircleGeometry(.221,56),new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,
    vertexShader:`varying vec3 eye;
      void main(){
        eye=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec3 eye;
      void main(){
        vec3 n=normalize(cross(dFdx(eye),dFdy(eye)));
        vec3 ray=normalize(eye);
        vec3 r=reflect(ray,n);
        float fresnel=pow(1.-abs(dot(ray,n)),4.);
        float strip=1.-smoothstep(.008,.029,abs(r.y+.18*r.z-.17));
        gl_FragColor=vec4(mix(vec3(.19,.44,.54),vec3(.94,.98,1.),strip),.14+.48*fresnel+.26*strip);
        #include <colorspace_fragment>
      }`
  }));
  pane.name='portGlass';pane.position.set(0,portY,portZ);pane.rotation.y=facing;leaf.add(pane);
  const trim=new T.TorusGeometry(.248,.025,8,56);
  const seal=new T.TorusGeometry(.22,.009,6,56);
  for(const s of [-1,1]){
    const q=new T.Quaternion().setFromAxisAngle(V(0,1,0),facing);
    prim(trim,silver,s*.039,portY,portZ,1,1,1,q);
    prim(seal,ink,s*.044,portY,portZ,1,1,1,q);
    for(let j=0;j<12;j++){
      const y=portY+.248*sin(j*Math.PI/6),z=portZ+.248*cos(j*Math.PI/6);
      bar(dark,[s*.06,y,z],[s*.068,y,z],.014);
    }
    box(steel,s*.037,.184,-.685,.01,.295,1.28);
    for(const z of [-.058,-1.31])box(0x899e9e,s*.037,1.244,z,.01,1.78,.016);
    box(steel,s*.045,1.005,-1.242,.025,.249,.098);
    bar(dark,[s*.04,1.06,-1.24],[s*.116,1.06,-1.24],.042);
    bar(silver,[s*.116,1.06,-1.24],[s*.116,1.06,-1.022],.031);
    bar(ink,[s*.05,.94,-1.24],[s*.07,.94,-1.24],.035);
  }
  for(const y of [.24,1.05,1.936]){
    cyl(steel,0,y,0,.029,.177);
    box(silver,.04,y,-.066,.016,.142,.095);
  }
  box(steel,.056,2.084,-.272,.047,.101,.378);
  label(leaf,'CONTROLE',.044,1.126,portZ,.466,.092,'#164556','#fff',facing);
  finish(leaf);
  const furnitureStart=rig.children.length;
  for(let i=0;i<24;i++){
    const pt=a=>[-33.694+1.37*cos(a),42.064,24.39-1.37*sin(a)];
    bar(0xc22920,pt(i*(facing-.278)/24),pt((i+1)*(facing-.278)/24),.017,true);
  }
  for(const x of [-35.22,-30.78]){
    box(ivory,x,43.77,20.87,.34,3.49,.34);
    box(ink,x,45.31,20.87,.59,.23,.59);
    label(rig,'CCR',x,43.6,21.05,.29,.13,'#196657');
  }

  box(0x976036,-41.32,43.24,15.15,.09,2.38,1.43);
  for(let k=0;k<14;k++)box(0x885334,-41.269,43.24,14.5+.098*k,.014,2.34,.012);
  bar(silver,[-41.23,43.1,15.67],[-41.23,43.1,15.45],.04);
  for(const [y,msg] of [[43.82,'AVISO'],[43.53,'MANTENHA FECHADA']])
    label(rig,msg,-41.24,y,15.15,.68,.2,'#e7e7dc','#15294b',facing);
  box(steel,-41,43.36,16.85,.84,2.63,1.28);
  box(ink,-40.56,43.57,16.85,.07,1.88,.82);
  for(const s of [-1,1]){
    box(dark,-40.51,43.57,16.85+s*.474,.14,2.15,.116);
    box(silver,-40.42,43.57,16.85+s*.408,.036,1.95,.03);
    for(let i=0;i<21;i++)box(ink,-40.398,42.67+.09*i,16.85+s*.408,.012,.024,.018);
  }
  for(let i=0;i<9;i++){
    const y=42.75+i*.185;
    box(0x354651,-40.486,y,16.85,.128,.171,.786);
    for(let j=0;j<6;j++){
      const z=16.57+j*.096;
      box(ink,-40.41,y,z,.043,.14,.085);
      box(steel,-40.38,y-.04,z,.02,.024,.06);
      box((j+i)%7?0x44efab:0xf9b531,-40.38,y+.045,z,.02,.015,.019);
    }
    for(let k=0;k<5;k++)box(ink,-40.414,y-.05+.025*k,17.163,.03,.014,.139);
  }
  label(rig,'CCR  /  SRV-02',-40.39,44.505,16.85,.73,.116,'#dce5e2','#142430',facing);
  for(let i=0;i<6;i++){
    const c=i%2?0x17a3bc:0xe9af46,z=16.54+i*.1;
    const patch=new T.CatmullRomCurve3([V(-40.38,44.31,z),V(-40.23,44.27,z),V(-40.24,44.02,16.25+i*.018),V(-40.45,43.66,16.24+i*.018)]);
    prim(new T.TubeGeometry(patch,15,.012,6,false),c,0,0,0,1,1,1);
  }
  for(let i=0;i<6;i++)box(ink,-40.566,42.24+i*.049,16.83,.06,.029,.78);
  // Four channel modules. The displays share one transparent canvas and one upload.
  const cabinetZ=20.64;
  box(dark,-41,43.46,cabinetZ,.8,2.8,1.24);
  box(ink,-40.59,43.49,cabinetZ,.06,2.62,1.19);
  box(steel,-40.53,44.59,cabinetZ,.14,.34,1.17);
  label(rig,'VÍDEO  /  01–04',-40.453,44.59,cabinetZ,1.03,.195,'#102939','#f3f8ee',facing);
  for(const s of [-1,1]){
    box(steel,-40.54,43.46,cabinetZ+s*.586,.17,2.75,.065);
    box(silver,-40.45,43.46,cabinetZ+s*.582,.013,2.68,.015);
  }
  box(steel,-40.54,42.25,cabinetZ,.16,.21,1.13);
  for(let i=0;i<19;i++)box(ink,-40.452,42.285,cabinetZ+(i-9)*.051,.022,.065,.025);
  const patchLead=new T.TubeGeometry(new T.CatmullRomCurve3([
    V(0,0,0),V(.066,-.04,0),V(.095,-.22,-.04),V(.06,-.37,-.095),V(-.04,-.39,-.095)
  ]),18,.012,7,false);
  for(let j=0;j<4;j++){
    const y=44.18-j*.43;
    box(0x9cacaf,-40.5,y,cabinetZ,.173,.403,1.09);
    box(ink,-40.393,y,cabinetZ-.144,.048,.296,.599);
    for(const s of [-1,1]){
      const z=cabinetZ+s*.505;
      for(const dy of [-.158,.158])bar(dark,[-40.42,y+dy,z],[-40.398,y+dy,z],.028);
      for(const dy of [-.11,.11])bar(steel,[-40.42,y+dy,z],[-40.334,y+dy,z],.026);
      cyl(silver,-40.334,y,z,.014,.245);
    }
    for(let i=0;i<3;i++){
      const z=cabinetZ+.393-i*.089;
      bar(ink,[-40.42,y+.018,z],[-40.38,y+.018,z],.081);
      bar(i===2?0x294855:0xba2a16,[-40.38,y+.018,z],[-40.345,y+.018,z],.062);
      box(ink,-40.409,y-.077,z,.014,.018,.056);
    }
    for(let i=0;i<9;i++)box(dark,-40.407,y+.126,cabinetZ+.22+i*.024,.018,.053,.012);
    const z=cabinetZ+.345-j*.198;
    bar(silver,[-40.58,42.59,z],[-40.478,42.59,z],.077);
    bar(dark,[-40.48,42.59,z],[-40.429,42.59,z],.047);
    bar(ink,[-40.48,42.2,z-.095],[-40.45,42.2,z-.095],.069);
    prim(patchLead,[0x157b9d,0xe19a24,ink,0x138983][j],-40.43,42.59,z,1,1,1);
  }
  const video=document.createElement('canvas');video.width=400;video.height=1200;
  const vg=video.getContext('2d'),videoMap=new T.CanvasTexture(video);
  videoMap.colorSpace=T.SRGBColorSpace;videoMap.anisotropy=4;
  const face=new T.Mesh(new T.PlaneGeometry(.56,1.72),new T.MeshBasicMaterial({map:videoMap,alphaTest:.5}));
  face.rotation.y=facing;face.position.set(-40.365,43.535,cabinetZ-.144);rig.add(face);
  function channels(t){
    const tick=Math.floor(t*8);
    const names=['HELIDEQUE','GUINDASTE','CONVÉS','BOMBAS'];
    for(let j=0;j<4;j++){
      const y=300*j+60,c=['#5bf2dd','#ffc764','#7acbff','#b0eb6e'][j];
      vg.fillStyle='#091923';vg.fillRect(0,y,400,180);
      vg.fillStyle=c;vg.font='bold 34px monospace';vg.fillText('0'+(j+1)+'  '+names[j],12,y+38);
      vg.fillStyle=(tick+j)%8<6?'#ff634f':'#753b37';vg.fillRect(357,y+15,22,22);
      for(let k=0;k<24;k++){
        const n=k+tick+j*43,h=2+Math.round(2+1.45*sin(n*.39)+1.1*cos(n*.92));
        for(let m=0;m<7;m++){
          vg.fillStyle=m<h?c:'#213946';vg.fillRect(14+k*15.6,y+125-m*11,11,8);
        }
      }
      vg.fillStyle='#cedce2';vg.font='bold 24px monospace';
      vg.fillText('REC   25 FPS    '+(5+.4*sin(tick*.32+j)).toFixed(1)+' Mb/s',14,y+166);
    }
    videoMap.needsUpdate=true;
  }
  channels(33);
  const screen=document.createElement('canvas');screen.width=1280;screen.height=800;
  const g=screen.getContext('2d'),tex=new T.CanvasTexture(screen);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  function display(map,x,y,z,w,h){
    box(ink,x,y,z-.05,w+.06,h+.065,.085);
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}));
    m.position.set(x,y,z);rig.add(m);return m;
  }
  const motion=instruments(T);
  // Bevelled cushions shared by all ten workstations.
  const outline=new T.Shape();
  outline.moveTo(-.16,-.21);outline.lineTo(.16,-.21);
  outline.quadraticCurveTo(.23,-.21,.23,-.12);outline.lineTo(.23,.12);
  outline.quadraticCurveTo(.23,.21,.16,.21);outline.lineTo(-.16,.21);
  outline.quadraticCurveTo(-.23,.21,-.23,.12);outline.lineTo(-.23,-.12);
  outline.quadraticCurveTo(-.23,-.21,-.16,-.21);
  const cushion=new T.ExtrudeGeometry(outline,{depth:.05,bevelSize:.031,bevelThickness:.028,bevelSegments:2,curveSegments:3});
  cushion.center();
  const tilt=a=>new T.Quaternion().setFromAxisAngle(V(1,0,0),a);
  function chair(x,z){
    const navy=0x204766;
    prim(cushion,navy,x,42.605,z,1,1,1,tilt(Math.PI/2));
    prim(cushion,dark,x,42.54,z,.97,.98,.6,tilt(Math.PI/2));
    prim(cushion,ink,x,43,z+.278,1,1.39,.64,tilt(.12));
    prim(cushion,blue,x,43,z+.224,.94,1.31,.77,tilt(.12));
    prim(cushion,navy,x,43.37,z+.293,.72,.32,1.28,tilt(.12));
    bar(steel,[x,42.49,z],[x,42.53,z+.28],.079);
    bar(ink,[x,42.53,z+.28],[x,43.37,z+.36],.072);
    for(const side of [-1,1]){
      bar(steel,[x,42.53,z],[x+side*.288,42.58,z],.048);
      cyl(dark,x+side*.288,42.696,z,.024,.244);
      prim(cushion,ink,x+side*.288,42.823,z-.04,.15,.66,.49,tilt(Math.PI/2));
    }
    cyl(ink,x,42.25,z,.061,.215);cyl(silver,x,42.42,z,.039,.182);
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4,u=x+.318*cos(a),v=z+.318*sin(a);
      bar(dark,[x,42.234,z],[u,42.164,v],.048,true);
      cyl(steel,u,42.14,v,.024,.052);
      bar(ink,[u-.036,42.104,v],[u+.036,42.104,v],.087);
    }
  }
  let detail;
  for(const [x,z] of [[-38,16.2],[-33,16.2],[-28,16.2],[-38,21.65],[-28,21.65]]){
    box(0xd8d7cc,x,42.84,z+.25,4.65,.094,1.27);
    for(const s of [-1,1])box(steel,x+s*1.98,42.43,z+.23,.16,.78,1.1);
    for(let j=-1;j<=1;j++){
      const u=x+j*1.1;
      box(ink,u,42.92,z-.08,.45,.056,.28);
      box(steel,u,43.12,z-.08,.105,.36,.1);
      const screens=x===-33?[0,4,1]:x<-33?[1,2,3]:[3,0,2];
      const map=j===0&&z>20?tex:motion.topics[screens[j+1]];
      const desk=display(map,u,43.32,z,.98,.6125);
      if(x===-33&&!j)detail=desk;
      box(ink,u,42.92,z+.56,.54,.06,.21);
      for(let k=0;k<5;k++)box(0x374653,u,42.955,z+.492+k*.033,.49,.018,.024);
      // The occupied right-hand station has a mouse attached to the moving hand.
      if(!(x===-38&&j===1&&z===16.2))box(ink,u+.36,42.92,z+.55,.077,.06,.117);
    }
    box(dark,x,42.8,z+.89,4.65,.09,.04);
    box(0x415466,x,42.46,z-.24,4.49,.68,.11);
    for(const s of [-1,1]){
      const u=x+1.8*s;
      box(ink,u,43,z+.44,.232,.224,.29);
      for(let k=0;k<4;k++)box(steel,u,43.05-k*.032,z+.59,.176,.009,.014);
      cyl(ink,u+.068,43.25,z+.43,.012,.34);
      cyl(0x84ff92,u-.047,43.118,z+.51,.013,.016);
    }
    for(const side of [-1,1])chair(x+side*1.04,z+1.13);
  }
  display(motion.tex,-33,44.16,13.7,3.25,2.03);
  const feeds=[];
  for(const [x,pos,look,tag] of [
    [-36.57,[-43,54,17],[-56,39,35],'01   HELIDEQUE'],
    [-29.43,[9,55,61],[43,48,35],'02   GUINDASTE']
  ]){
    const camera=new T.PerspectiveCamera(53,16/9,.25,2600);
    camera.position.set(...pos);camera.lookAt(...look);
    const panel=display(monitors?.[feeds.length]??null,x,44.16,13.7,3.7,2.08);
    label(rig,tag,x,42.94,13.72,2,.26,'#102435','#72e8c7');
    // Framebuffer pixels are already encoded for the display.
    panel.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <colorspace_fragment>','');
    };
    feeds.push({camera,panel});
  }
  function dashboard(t){
    const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const write=(s,x,y,c='#e8f7ff',size=19)=>{
      g.font='bold '+size+'px monospace';g.fillStyle=c;g.fillText(s,x,y);
    };
    const cyan='#64e7fa',mint='#80f8bc',gold='#ffd461';
    fill('#0d1537',0,0,1280,800);fill('#c9dce4',0,0,1280,42);
    write('RIG 02    /    LASTRO     •     SIMULAÇÃO',24,29,'#102747',24);
    write('CCR   /   01',1090,28,'#173050');
    for(let i=0;i<4;i++){
      const x=67+i*303,y=497;
      fill('#1a3255',x,y,168,189);
      const level=54+12*sin(i*2+t*.37);
      fill('#1789ac',x+6,y+180-1.7*level,156,1.7*level);
      g.strokeStyle=cyan;g.lineWidth=3;g.strokeRect(x,y,168,188);
      for(let j=0;j<9;j++)fill('#b9eaf7',x+4,y+14+j*19,14,2);
      write('COLUNA 0'+(i+1),x+15,y+42,cyan);
      write(level.toFixed(1)+'%',x+30,y+126,'white',30);
      fill(mint,x+80,397,4,100);fill(mint,x+80,395,305,4);
      fill(gold,x+68,449,30,21);fill('#213352',x+76,454,14,11);
      write('V'+(i+1),x+111,469,gold);
      g.lineWidth=2;g.strokeStyle='#436282';g.strokeRect(x-10,716,260,47);
      write('NÍVEL    '+level.toFixed(1)+' %',x+5,747,mint);
    }
    fill('#0d1537',1170,368,110,60);
    fill('#1e3a63',24,63,619,293);fill('#c1d2ed',24,63,619,32);
    write('EVENTOS   /   HISTÓRICO',39,86,'#0e2142');
    for(let i=0;i<8;i++){
      const id=Math.floor(t)+90-i;
      write('17:0'+Math.floor(id/60)+':'+String(id%60).padStart(2,'0')+'    SENSOR 0'+(id%4+1)+'    LEITURA REGISTRADA',43,124+29*i,i?cyan:mint);
    }
    write('TENDÊNCIAS   /   4 CANAIS',704,100,gold);
    for(let j=0;j<9;j++)fill('#294161',710,132+j*25,523,1);
    for(let i=0;i<4;i++){
      g.beginPath();g.strokeStyle=[mint,gold,cyan,'#ff8791'][i];g.lineWidth=3;
      for(let x=0;x<522;x+=2)g.lineTo(710+x,164+i*46+13*sin(x*.032+t+i)+3*cos(.15*x+t*2));
      g.stroke();
    }
    tex.needsUpdate=true;
  }
  finish(rig);
  interior.add(...rig.children.slice(furnitureStart));
  // Hinged port-side weather door, built around its aft jamb.
  const door=new T.Group();door.position.set(-41.57,42.06,18.26);rig.add(door);
  box(steel,0,1.14,.74,.11,2.28,1.48);
  box(0xb5c9c7,.063,1.14,.74,.027,2.18,1.36);
  for(const s of [-1,1]){
    bar(dark,[.09,.14,.74+s*.54],[.09,2.14,.74+s*.54],.047);
    bar(ink,[.1,1.16,.74],[.1,1.16+s*.48,.74+s*.54],.055);
    for(const y of [.27,1.2,2.03])box(ink,0,y,.015,.21,.11,.13);
  }
  label(door,'ESTANQUE',.082,1.89,.74,.76,.17,'#173646','#fff',facing);
  label(door,'ATENÇÃO',.082,.5,.74,.56,.16,'#ffd531','#121721',facing);
  finish(door);
  const wheel=new T.Group();door.add(wheel);wheel.position.set(.24,1.18,.74);
  const ring=new T.TorusGeometry(.31,.023,10,48);
  prim(ring,yellow,0,0,0,1,1,1,new T.Quaternion().setFromAxisAngle(V(0,1,0),facing));
  for(let i=0;i<4;i++)bar(silver,[0,0,0],[0,.31*cos(i*facing),.31*sin(i*facing)],.035);
  bar(dark,[-.17,0,0],[.045,0,0],.102);finish(wheel);
  const dogs=[];
  for(const s of [-1,1])for(const y of [.28,1.2,2.02]){
    const dog=new T.Group();dog.position.set(.126,y,.74+s*.54);door.add(dog);
    box(dark,0,0,s*.112,.048,.066,.29);
    bar(silver,[0,0,0],[.049,0,0],.08);finish(dog);dogs.push(dog);
  }
  door.traverse(m=>{m.castShadow=false});
  const shade=document.createElement('canvas');shade.width=shade.height=64;
  const brush=shade.getContext('2d'),fade=brush.createRadialGradient(32,32,0,32,32,32);
  fade.addColorStop(0,'#07121bc0');fade.addColorStop(1,'#07121b00');
  brush.fillStyle=fade;brush.fillRect(0,0,64,64);
  const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false});
  const seatedBall=new T.SphereGeometry(.5,11,8);
  // One smooth mesh per rigid part. Rings follow Y (upright) or Z (forearms
  // and thighs). Duplicate a ring at the edges of sewn reflective bands.
  const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.84});
  function consoleOperator(id,mouse){
    const person=new T.Group(),head=new T.Group();
    rig.add(person);person.add(head);
    const skin=[0x9a593c,0xd8986c,0x74412e,0xb9714d,0xe7ad85][id%5];
    const hair=[0x34241c,0x45271a,0x19171a,0x301d16,0x594439][id%5];
    const orange=id%2?0xe35512:0xef6415,seam=0xb63c09,tape=0xd0d6ca;
    const oval=(color,...args)=>prim(seatedBall,color,...args);
    const positions=[],colors=[],indices=[];
    function loft(color,rings,forward=false,n=14){
      let prev;
      for(const [axis,x,offset,w,d,c=color] of rings){
        const base=positions.length/3,tint=new T.Color(c);
        for(let i=0;i<n;i++){
          const a=i*2*Math.PI/n,v=d*sin(a);
          positions.push(x+w*cos(a),forward?offset-v:axis,forward?axis:offset+v);
          const shade=.91+.09*sin(a*3+.4);
          colors.push(tint.r*shade,tint.g*shade,tint.b*shade);
          if(prev!==undefined&&axis!==prev){
            const j=(i+1)%n;
            indices.push(base+i-n,base+i,base+j-n,base+j-n,base+i,base+j);
          }
        }
        prev=axis;
      }
    }
    function attach(group){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      g.setIndex(indices);g.computeVertexNormals();
      const mesh=new T.Mesh(g,fabric);mesh.castShadow=mesh.receiveShadow=true;
      group.add(mesh);finish(group);
      positions.length=colors.length=indices.length=0;
    }
    const lean=id%2?.056:.103;
    loft(orange,[
      [.55,0,0,.11,.08],[.61,0,0,.175,.141],[.69,0,.01,.178,.145],
      [.732,0,.014,.149,.116,seam],[.754,0,.018,.15,.12,seam],
      [.768,0,.017,.166,.134],[.795,0,.024,.153,.12],
      [.814,0,.02,.17,.129],[.865,0,.033,.162,.119],
      [1.016,0,lean,.194,.132],[1.016,0,lean,.194,.132,tape],
      [1.058,0,lean,.202,.128,tape],[1.058,0,lean,.202,.128],
      [1.103,0,lean,.217,.116],[1.139,0,lean,.171,.097],
      [1.165,0,lean,.09,.075],[1.182,0,lean,.093,.078,seam],
      [1.19,0,lean,.058,.054,seam]
    ],false,22);
    cyl(skin,0,1.196,lean+.013,.061,.13);
    let pivot;
    for(const s of [1,-1]){
      const hip=s*.093,knee=s*(id%2?.132:.115),ankle=knee+s*.035;
      const foot=.43+s*(id%2?.068:-.052);
      loft(orange,[
        [-.1,hip,.65,.06,.061],[0,hip,.656,.095,.094],[.16,hip,.65,.09,.086],
        [.3,knee,.622,.078,.079],[.365,knee,.607,.079,.069],
        [.424,knee,.593,.072,.073],[.47,knee,.585,.047,.049],[.486,knee,.58,.001,.001]
      ],true);
      loft(orange,[
        [.116,ankle,foot,.064,.068,seam],[.147,ankle,foot,.082,.079],
        [.17,ankle,foot-.01,.069,.068],[.187,ankle,foot,.076,.076],
        [.235,ankle,foot,.067,.068],[.235,ankle,foot,.067,.068,tape],
        [.291,ankle,foot,.071,.072,tape],[.291,ankle,foot,.071,.072],
        [.416,knee,.402,.077,.081],[.488,knee,.398,.067,.067],
        [.507,knee,.403,.077,.075],[.54,knee,.401,.071,.071],[.601,knee,.403,.077,.074]
      ]);
      loft(ink,[
        [.002,ankle,foot+.066,.069,.148],[.031,ankle,foot+.066,.069,.148],
        [.036,ankle,foot+.066,.066,.144,0x47515a],[.075,ankle,foot+.06,.064,.139],
        [.093,ankle,foot+.036,.06,.104],[.112,ankle,foot,.056,.069],[.18,ankle,foot,.055,.064]
      ]);
      const active=mouse&&s<0,elbow=s*(active?.305:.253),hand=active?-.412:s*.136;
      loft(orange,[
        [.8,elbow,.147,.012,.016],[.822,elbow,.146,.058,.067],
        [.865,elbow,.144,.069,.074],[.895,elbow,.131,.062,.064],
        [.918,elbow,.127,.073,.079],[.942,elbow*.94,.119,.067,.071],
        [.942,elbow*.94,.119,.067,.071,tape],[.99,elbow*.89,.108,.073,.079,tape],
        [.99,elbow*.89,.108,.073,.079],[1.059,s*.202,lean,.078,.089],
        [1.105,s*.19,lean,.064,.07],[1.132,s*.179,lean,.037,.047],
        [1.137,s*.17,lean,.001,.001]
      ]);
      if(active){
        attach(person);
        pivot=new T.Group();pivot.position.set(elbow,.866,.15);person.add(pivot);
      }
      const wrist=hand+(elbow-hand)*.16,h=active?.907:.934;
      loft(orange,[
        [.113,elbow,.863,.05,.051],[.167,elbow,.867,.07,.066],
        [.217,elbow,.883,.063,.053],[.235,elbow,.89,.068,.059],
        [.264,elbow*.8+hand*.2,.894,.062,.054],[.379,wrist,.91,.046,.044],
        [.409,wrist,h,.052,.044],[.421,wrist,h,.041,.035,seam],[.462,hand,h,.036,.033,seam]
      ],true);
      oval(skin,hand,h,.496,.079,.048,.134);
      oval(skin,hand-s*.034,h-.009,.535,.026,.029,.073);
      for(let i=0;i<4;i++){
        const x=hand+(i-1.5)*.017,z=.605-.009*Math.abs(i-1.4);
        bar(skin,[x,h+.006,.534],[x,h-.021,z],.016);
        oval(skin,x,h-.021,z,.016,.017,.017);
      }
      if(active){
        oval(ink,hand,.855,.573,.092,.063,.144);
        const moving=new T.Group();moving.position.copy(pivot.position).negate();
        pivot.add(moving);attach(moving);
      }
    }
    if(!mouse)attach(person);
    head.position.set(0,1.313,lean+.047);
    loft(skin,[
      [-.123,0,.062,.026,.034],[-.109,0,.047,.054,.064],
      [-.072,0,.016,.08,.092],[-.023,0,.009,.093,.106],
      [.053,0,.002,.096,.11],[.099,0,0,.079,.094],[.126,0,0,.02,.02]
    ],false,20);
    loft(hair,[
      [-.08,0,-.061,.052,.045],[-.049,0,-.053,.082,.074],
      [.008,0,-.038,.101,.097],[.057,0,-.016,.106,.107],
      [.075,0,-.003,.105,.12],[.102,.004,0,.097,.112],
      [.132,.01,0,.069,.078],[.146,.012,0,.001,.001]
    ],false,22);
    if(id%3===2){
      oval(ink,0,-.023,-.126,.09,.082,.049);
      oval(hair,0,-.038,-.162,.142,.126,.108);
    }
    for(const s of [-1,1]){
      oval(skin,s*.09,-.022,0,.026,.054,.033);
      oval(ivory,s*.038,.001,.104,.032,.014,.009);
      oval(hair,s*.038,.001,.109,.013,.014,.005);
      bar(hair,[s*.021,.022,.111],[s*.061,.023,.091],.007);
      bar(0x723124,[0,-.074,.11],[s*.022,-.072,.105],.005);
      oval(ink,s*.108,-.012,0,.047,.095,.079);
      oval(steel,s*.128,-.012,0,.012,.072,.058);
      oval(dark,s*.133,-.012,0,.014,.062,.052);
      bar(ink,[s*.117,0,0],[s*.107,.098,0],.016);
      bar(ink,[s*.107,.098,0],[s*.062,.144,0],.018);
    }
    oval(ink,0,.145,0,.156,.028,.037);
    oval(skin,0,-.022,.113,.02,.057,.02,tilt(-.3));
    oval(skin,0,-.041,.121,.03,.021,.024);
    bar(ink,[-.123,-.024,0],[-.076,-.069,.126],.006);
    oval(ink,-.064,-.069,.126,.034,.016,.017);
    attach(head);
    person.userData.look=t=>{
      const ease=T.MathUtils.smoothstep;
      head.rotation.y=.22*sin(.83*t+id*3.1);
      head.rotation.x=.08+.08*sin(1.24*t+id);
      if(pivot)pivot.rotation.y=.12*ease(t,28.8,29.37)-.24*ease(t,29.81,30.48)
        +.23*ease(t,30.81,31.4)-.11*ease(t,31.65,32.05);
    };
    return person;
  }
  const team=[],crewStart=rig.children.length;
  for(const [x,z,angle,seated] of [[-34.19,21.43,.52,false],[-36.96,17.33,3.1,true],[-39.04,17.33,3.25,true],[-36.96,22.78,3.06,true],[-29.04,17.33,3.18,true],[-29.04,22.78,3.14,true],[-34.1,17.34,3.14,true]]){
    const operator=seated?consoleOperator(team.length+1,x===-36.96&&z===17.33)
      :crew({T,prim,ball,box,bar,cyl,finish,rig},team.length+1);
    operator.position.set(x,42.06,z);operator.rotation.y=angle;team.push(operator);
    const contact=new T.Mesh(new T.PlaneGeometry(.96,.68),shadow);
    contact.rotation.x=-Math.PI/2;contact.position.set(x,42.065,z+.05);rig.add(contact);
  }
  interior.add(...rig.children.slice(crewStart));
  rig.add(interior);
  const viewport=new T.Vector4(),origin=new T.Vector2();
  // Static screens for the fly-through. Keep the time-based drawing routines
  // available for an interactive version without uploading textures each frame.
  dashboard(30);
  door.rotation.y=-1.76;
  return (t,mode,prime=false)=>{
    const unlocked=T.MathUtils.smoothstep(t,33.5,35.2);
    wheel.rotation.x=unlocked*Math.PI*1.5;
    dogs.forEach(dog=>dog.rotation.x=unlocked*facing);
    door.rotation.y=-1.76*T.MathUtils.smoothstep(t,35.15,36.75);
    for(const operator of team)operator.userData.look(t);
    detail.material.map=mode==='ballast'?tex:motion.topics[+mode];
    if(!prime)return;
    // Capture each exterior view only once, before playback begins.
    for(const f of feeds)f.panel.visible=false;
    // Render into a small viewport before the main frame. Using the same
    // framebuffer avoids recompiling scene materials for linear render targets.
    renderer.getViewport(viewport);
    const {width,height}=renderer.domElement,ratio=renderer.getPixelRatio();
    const scale=Math.floor(Math.min(24,width/16,height/9));
    if(scale>0)for(const {camera,panel} of feeds){
      const w=16*scale,h=9*scale;
      if(panel.material.map?.image.width!==w){
        panel.material.map?.dispose();
        const map=new T.FramebufferTexture(w,h);
        map.magFilter=map.minFilter=T.LinearFilter;
        panel.material.map=map;panel.material.needsUpdate=true;
      }
      renderer.setViewport(0,0,w/ratio,h/ratio);
      renderer.render(scene,camera);
      renderer.copyFramebufferToTexture(origin,panel.material.map);
    }
    renderer.setViewport(viewport);
    for(const f of feeds)f.panel.visible=true;
  };
}

// Compact induction room on the deck below the control room.
function briefingRoom({T,rig,box,bar,cyl,label,finish,prim,ball}){
  const green=0x185553,ink=0x18232b,wood=0xbe8c55,white=0xf5f4ec;
  box(0x99a8ac,-27,38.02,24,10.92,.04,9.78);
  for(let j=0;j<8;j++){
    box(0xd8d7cf,-27,41.36,19.65+j*1.2,10.94,.09,1.19);
    if(j%2)for(const x of [-30,-25])box(white,x,41.23,19.65+j*1.2,2.3,.17,.4);
  }
  const lamp=new T.PointLight(0xffeed5,38,9,1.7);
  lamp.position.set(-27,40.92,22);rig.add(lamp);
  for(let i=0;i<4;i++){
    const x=-28.53+i*1.02;
    box(wood,x,38.54,19.6,1,.99,.88);box(ink,x+.33,38.79,20.051,.15,.03,.03);
  }
  box(ink,-27,39.93,19.72,3.05,1.77,.16);
  label(rig,'RIG 02    /    INTEGRAÇÃO',-27,40.46,19.81,2.93,.55,'#0a4252','#ffce76');
  for(const [i,line] of ['01    Sala de controle','02    Helideque','03    Estrutura submersa'].entries())
    label(rig,line,-27,40.01-i*.28,19.81,2.94,.29,'#e6efeb','#16354c');
  box(0xdc4109,-31.83,38.51,21.45,1.23,.94,3.18);
  prim(ball,0xf85913,-31.83,38.98,21.45,1.24,.4,3.14);
  label(rig,'COLETES',-31.2,38.75,21.45,1.38,.27,'#cb420c','#201910',Math.PI/2);
  const audience=[];
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    const x=-30.92+i*.93+(i>3?1.15:0),z=23.46+j*1.31;
    // Seated audience faces the induction screen. Keep the centre aisle clear.
    if(j<3 && (i+j*3)%5!==1){
      audience.push([x,z,i+j*8]);
    }
    box(green,x,38.5,z,.71,.14,.67);
    box(green,x,38.87,z+.31,.74,.77,.13);
    for(const s of [-1,1]){
      for(const k of [-1,1])bar(ink,[x+.31*s,38,z+k*.26],[x+.31*s,38.68,z+k*.26],.042);
      box(ink,x+.35*s,38.7,z,.087,.056,.65);
    }
  }
  finish(rig);
  const tools={T,prim,ball,box,bar,cyl,finish,rig};
  for(const [x,z,id] of audience){
    const participant=crew(tools,id,true,true);
    participant.position.set(x,38.04,z);participant.rotation.y=Math.PI+.06*Math.sin(id);
  }
  const presenter=crew(tools,0,false,true);
  presenter.position.set(-24.82,38.04,20.6);
}
// Painted non-skid panels with seams, scuffs and stencilled deck markings.
function deckSurface(T,rig,x,y,z,w,d,pad=false,defer=false){
  const el=document.createElement('canvas'),n=pad?2048:1024;
  el.width=el.height=n;
  const g=el.getContext('2d',{willReadFrequently:true});
  let seed=71;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  if(pad){
    for(let i=0;i<8;i++){
      const a=(i+.5)*Math.PI/4;
      g.lineTo(n*(.5+.5*Math.cos(a)),n*(.5+.5*Math.sin(a)));
    }
    g.closePath();g.clip();
  }
  g.fillStyle=pad?'#17665d':'#87928e';g.fillRect(0,0,n,n);
  if(pad){
    g.strokeStyle='#ede9d3';g.lineWidth=18;g.stroke();
    g.fillStyle='#f2f1de';g.font='bold 134px sans-serif';g.textAlign='center';
    g.fillText('RIG 02',n/2,1780);g.fillText('12 t',n/2,383);
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      if(i*i+j*j>20)continue;
      const x=1024+196*i,y=1024+196*j;
      g.beginPath();g.arc(x,y,9,0,Math.PI*2);
      g.fillStyle='#15272e';g.fill();g.lineWidth=2;g.strokeStyle='#86a39a';g.stroke();
      g.fillStyle='#748a87';g.fillRect(x-8,y-2,16,4);
    }
    for(let i=0;i<32;i++){
      g.save();g.translate(n/2,n/2);g.rotate(i*Math.PI/16);
      g.fillStyle='#efd088';g.fillRect(-4,625,8,i%4?18:42);g.restore();
    }
  }else{
    g.fillStyle='#eddcb1';g.fillRect(120,0,784,n);
    g.fillStyle='#277656';g.fillRect(145,0,734,n);
    for(let i=110;i<n;i+=360){
      g.fillStyle='#fff4d5';g.beginPath();g.moveTo(512,i);g.lineTo(390,i+54);g.lineTo(634,i+54);g.fill();
      g.fillRect(467,i+53,90,54);
    }
  }
  for(let i=0;i<n;i+=pad?37:256){
    g.fillStyle='#031a2455';g.fillRect(0,i,n,2);
    g.fillStyle='#ffffff33';g.fillRect(0,i+2,n,1);
  }
  const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const plane=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map:tex,alphaTest:.5,roughness:.88}));
  plane.rotation.x=-Math.PI/2;plane.position.set(x,y,z);plane.receiveShadow=true;rig.add(plane);
  function applyWear(){
    // Rasterize wear once, outside the octagonal clip. Hundreds of thousands
    // of clipped canvas draws can otherwise stall the first WebGL frames.
    const tile=document.createElement('canvas');
    tile.width=tile.height=256;
    const grain=tile.getContext('2d',{willReadFrequently:true});
    for(let i=0;i<256*256*.065;i++){
      grain.fillStyle=rand()<.5?'#ffffff24':'#08050233';
      grain.fillRect(rand()*256,rand()*256,rand()*4,rand()*2);
    }
    g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,n,n);
    tex.needsUpdate=true;
  }
  if(!defer)applyWear();
  else return {tex,applyWear};
}
