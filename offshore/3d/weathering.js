// Periodic paint grain shared by the rig and vessels. Coordinates stay attached
// to each parent group as the hull moves. No external texture downloads.
function marinePaint(T){
  const n=512, pixels=new Uint8Array(n*n*4);
  let state=1129;
  const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  for(const [channel,size] of [8,32,128,512].entries()){
    const noise=Float32Array.from({length:size*size},random);
    const at=(x,y)=>noise[(y%size)*size+x%size];
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const u=x*size/n,v=y*size/n,i=Math.floor(u),j=Math.floor(v);
      const a=u-i,b=v-j;
      pixels[(y*n+x)*4+channel]=255*((1-b)*((1-a)*at(i,j)+a*at(i+1,j))+b*((1-a)*at(i,j+1)+a*at(i+1,j+1)));
    }
  }
  const grain=new T.DataTexture(pixels,n,n);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipMapLinearFilter;
  grain.generateMipmaps=true;grain.needsUpdate=true;
  function paint(kind){
    const shell=kind==='ship',mat=new T.MeshStandardMaterial({
      roughness:.72,metalness:.12,vertexColors:shell,side:shell?T.DoubleSide:T.FrontSide
    });
    mat.customProgramCacheKey=()=>kind;
    mat.onBeforeCompile=shader=>{
      shader.uniforms.paintGrain={value:grain};
      const varying='varying vec3 panelPos, panelNormal; varying vec2 panelEdge;\n';
      shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          panelPos=(instanceMatrix*vec4(position,1.)).xyz;
          panelNormal=normalize(mat3(instanceMatrix)*normal);
          vec3 extent=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
          vec2 span=abs(normal.y)>.9?extent.xz:(abs(normal.x)>.9?extent.zy:extent.xy);
          panelEdge=min(uv,1.-uv)*span;
        #else
          panelPos=position;panelNormal=normal;panelEdge=vec2(10.);
        #endif`);
      shader.fragmentShader=varying+'uniform sampler2D paintGrain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 p=panelPos;
        vec3 axis=abs(panelNormal);
        bool horizontal=axis.y>.7;
        vec2 st=horizontal?p.xz:vec2(axis.x>axis.z?p.z:p.x,p.y);
        vec4 m=texture2D(paintGrain,st*.36);
        vec4 runs=texture2D(paintGrain,st*vec2(.64,.034)+.014*m.gb);
        float grain=.48*m.g+.31*m.b+.21*m.a;
        float rain=.55*runs.g+.28*runs.b+.17*runs.r;
        float edgeDist=${kind==='round'?'panelEdge.y':'min(panelEdge.x,panelEdge.y)'};
        float seam=0.;
        ${shell||kind==='hull'?`
          // Staggered butt welds at the ends of the hull plates.
          vec2 plate=vec2(st.x+floor(st.y/2.45)*4.,st.y);
          vec2 joint=abs(fract(plate/vec2(8.,2.45)+.5)-.5)*vec2(8.,2.45);
          float width=max(.018,fwidth(st.y));
          seam=(1.-smoothstep(0.,width,min(joint.x,joint.y)))*min(1.,.06/width);
          edgeDist=min(edgeDist,min(joint.x,joint.y));
        `:''}
        float rim=1.-smoothstep(.002,.045,edgeDist);
        float splash=1.-smoothstep(.08,1.65,abs(p.y-.17+(m.r-.5)*.73));
        float streak=horizontal?0.:smoothstep(.59,.89,rain)*smoothstep(.24,.74,m.r);
        float corrosion=smoothstep(.81,.95,grain+.165*rim+.18*splash+.11*streak);
        float chip=rim*smoothstep(.73,.94,m.b*.64+m.a*.36);
        vec3 coat=diffuseColor.rgb*(.79+.24*m.r+.18*(grain-.5)-.25*seam-.12*rim);
        coat=mix(coat,vec3(.36,.128,.037),streak*.37);
        coat=mix(coat,vec3(.10,.035,.013)+vec3(.29,.072,.012)*m.b,corrosion*.91);
        coat=mix(coat,vec3(.36,.38,.36),chip*.58);
        coat+=splash*vec3(.22,.23,.21)*smoothstep(.45,.86,grain);
        ${kind==='hull'||shell?'float amount=1.;':`
          // Keep the CCR, accommodation interiors and glazing clean.
          bool inside=p.x>-42.4&&p.x< -21.6&&p.y>26.&&p.y<45.8&&p.z> -7.&&p.z<24.53;
          bool passage=abs(p.x+33.)<1.01&&p.z>24.5&&p.z<30.43&&p.y>42.;
          bool glass=diffuseColor.b>diffuseColor.r*2.4&&diffuseColor.r<.045;
          float amount=inside||passage||glass?0.:.72;`}
        diffuseColor.rgb=mix(diffuseColor.rgb,coat,amount);
      `).replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+amount*(.2*corrosion-.24*chip+.19*(m.g-.5)),.25,1.);
      `);
    };
    return mat;
  }
  return {grain,box:paint('box'),round:paint('round'),hull:paint('hull'),ship:paint('ship')};
}
