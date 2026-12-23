'use strict';
function graphicsInspector(renderer,scene,fps){
  const line=document.createTextNode(''),peak=document.createTextNode('');
  const dialog=document.createElement('dialog');
  dialog.id='graphics';
  dialog.setAttribute('aria-labelledby','graphicsTitle');
  dialog.innerHTML='<div class="graphicsBar"><strong id="graphicsTitle"></strong><button autofocus>×</button></div><section><div></div></section>';
  const title=dialog.querySelector('strong'),body=dialog.querySelector('section div');
  const close=dialog.querySelector('button');
  close.ariaLabel=english?'Close':'Fechar';
  close.onclick=()=>dialog.close();
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='Escape'||e.key==='?'){e.preventDefault();dialog.close()}
  };
  dialog.onclose=()=>{if(!dialog.open)body.replaceChildren()};
  document.body.append(dialog);

  function counter(open){
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-haspopup','dialog');
    button.onclick=()=>{
      body.replaceChildren();
      open();
      dialog.showModal();
      body.parentElement.scrollTop=0;
    };
    return button;
  }
  const textures=counter(showTextures),programs=counter(showPrograms);
  function update(stats,count,total,extra){
    if(!line.parentNode)fps.replaceChildren(line,textures,' · ',programs,peak);
    line.data=stats+'\n';
    textures.textContent=count+(english?' textures':' texturas');
    programs.textContent=total+' shaders';
    peak.data=extra?'\n'+extra:'';
  }

  function showTextures(){
    // Only inspect CPU images. No framebuffer readback or extra WebGL passes.
    const images=new Set(),materials=new Set();
    function collect(texture){
      if(!texture?.isTexture||!renderer.properties.get(texture).__webglTexture)return;
      const image=texture.image;
      if(image instanceof HTMLCanvasElement||image instanceof HTMLImageElement&&image.naturalWidth)
        images.add(image);
    }
    scene.traverse(obj=>{
      if(Array.isArray(obj.material))obj.material.forEach(m=>materials.add(m));
      else if(obj.material)materials.add(obj.material);
    });
    for(const material of materials){
      Object.values(material).forEach(collect);
      for(const uniform of Object.values(material.uniforms||{}))collect(uniform.value);
    }
    title.textContent=english?
      `Image previews (${images.size}) · ${renderer.info.memory.textures} GPU textures`:
      `Prévias (${images.size}) · ${renderer.info.memory.textures} texturas na GPU`;
    body.className='images';
    for(const image of images){
      const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
      const card=document.createElement('button'),preview=document.createElement('canvas');
      function draw(limit){
        const scale=Math.min(1,limit/Math.max(w,h));
        preview.width=Math.max(1,Math.round(w*scale));
        preview.height=Math.max(1,Math.round(h*scale));
        preview.getContext('2d').drawImage(image,0,0,preview.width,preview.height);
      }
      draw(360);
      card.append(preview,`${w} × ${h}`);
      card.onclick=()=>{
        const large=card.classList.toggle('large');
        draw(large?1600:360);
        card.scrollIntoView({block:'nearest'});
      };
      body.append(card);
    }
  }

  // A program can be shared by many materials. Keep a representative from the
  // scene for each compiled variant, before rendering any samples.
  function programSamples(){
    const samples=new Map();
    scene.traverse(obj=>{
      for(const material of [].concat(obj.material||[])){
        const props=renderer.properties.get(material);
        if(!props.programs)continue;
        for(const program of props.programs.values()){
          if(!samples.has(program)||props.currentProgram===program&&!samples.get(program).current)
            samples.set(program,{obj,material,current:props.currentProgram===program});
        }
      }
    });
    return samples;
  }

  async function showEffects(programs){
    const T=THREE,w=400,h=240,stage=new T.Scene(),camera=new T.PerspectiveCamera(36,w/h,.1,4500);
    const samples=programSamples();
    const target=new T.WebGLRenderTarget(w,h);
    const studio=new T.WebGLRenderTarget(w,h,{colorSpace:T.SRGBColorSpace,samples:4});
    const pixels=new Uint8Array(w*h*4);
    const cards=document.createElement('div');
    cards.className='samples';
    cards.setAttribute('aria-busy','true');
    body.append(cards);
    const sphere=new T.SphereGeometry(1,64,40);
    const key=new T.DirectionalLight(0xffecd6,2.6),rim=new T.DirectionalLight(0xb2ddff,3);
    key.position.set(-4,6,3);rim.position.set(3,2,-4);
    const clear=new T.Color();

    function capture(mesh,label,description,eye,focus,ball=false){
      mesh.layers.set(0);
      stage.add(mesh);
      camera.position.set(...eye);
      camera.lookAt(...focus);
      const output=ball?studio:target;
      const previous=renderer.getRenderTarget(),stats={...renderer.info.render};
      const alpha=renderer.getClearAlpha();
      renderer.getClearColor(clear);
      try{
        renderer.setRenderTarget(output);
        renderer.setClearColor(0x081326,ball?0:1);
        renderer.render(stage,camera);
        renderer.readRenderTargetPixels(output,0,0,w,h,pixels);
      }finally{
        stage.remove(mesh);
        renderer.setRenderTarget(previous);
        renderer.setClearColor(clear,alpha);
        Object.assign(renderer.info.render,stats);
      }
      if(ball&&!pixels.some((value,i)=>i%4===3&&value>8))return;
      const card=document.createElement('button'),canvas=document.createElement('canvas');
      canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h);
      for(let y=0;y<h;y++){
        const start=(h-1-y)*w*4;
        image.data.set(pixels.subarray(start,start+w*4),y*w*4);
      }
      ctx.putImageData(image,0,0);
      if(ball){
        // Soft contact shadow and studio backdrop, behind the rendered pixels.
        ctx.globalCompositeOperation='destination-over';
        ctx.save();ctx.translate(218,198);ctx.scale(1,.16);
        const shadow=ctx.createRadialGradient(0,0,0,0,0,113);
        shadow.addColorStop(0,'#020914ee');shadow.addColorStop(1,'#02091400');
        ctx.fillStyle=shadow;ctx.fillRect(-114,-114,228,228);ctx.restore();
        const bg=ctx.createLinearGradient(0,0,0,h);
        bg.addColorStop(0,'#182e43');bg.addColorStop(.69,'#849bac');bg.addColorStop(1,'#52697c');
        ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      }
      const caption=document.createElement('small');
      caption.textContent=description;
      card.append(canvas,label,caption);
      card.onclick=()=>{
        card.classList.toggle('large');
        card.scrollIntoView({block:'nearest'});
      };
      cards.append(card);
    }

    function effect(name,label,eye,focus){
      const source=scene.getObjectByName(name);
      if(!source)return;
      const mesh=source.clone(false);
      const program=renderer.properties.get(mesh.material).currentProgram;
      // Keep offscreen program variants out of the scene's material cache.
      mesh.geometry=source.geometry.clone();
      mesh.material=source.material.clone();
      mesh.material.uniforms={...source.material.uniforms};
      if(name==='nightLights')mesh.material.uniforms.power={value:1};
      if(name==='bridgeGlass'||name==='portGlass'){
        mesh.position.set(0,0,0);mesh.rotation.set(0,0,0);
      }
      try{
        capture(mesh,program?'#'+program.id+' · '+label:label,'ShaderMaterial',eye,focus);
      }finally{
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    }

    function swatch(program,{obj,material}){
      if(!material.isMeshStandardMaterial&&!material.isMeshBasicMaterial&&!material.isMeshPhongMaterial)return;
      if(material.map?.isFramebufferTexture)return;
      const mat=material.clone();
      mat.onBeforeCompile=material.onBeforeCompile;
      mat.customProgramCacheKey=material.customProgramCacheKey;
      const colors=material.vertexColors&&obj.geometry.attributes.color;
      if(colors)mat.color.multiply(new T.Color().fromBufferAttribute(colors,0));
      mat.vertexColors=false;
      const mesh=obj.isInstancedMesh?new T.InstancedMesh(sphere,mat,1):new T.Mesh(sphere,mat);
      if(obj.instanceColor)mesh.setColorAt(0,new T.Color().fromBufferAttribute(obj.instanceColor,0));
      const y=material.userData.subsea?-3:0;
      mesh.position.y=y;
      const finish=mat.isMeshStandardMaterial?
        (english?'Roughness ':'Rugosidade ')+mat.roughness.toFixed(2)+(english?' · Metalness ':' · Metalicidade ')+mat.metalness.toFixed(2):
        mat.isMeshPhongMaterial?(english?'Shininess ':'Brilho ')+mat.shininess:
        (english?'Unlit material':'Material sem iluminação');
      try{
        capture(mesh,'#'+program.id+' · '+material.type,finish,[0,y,4.7],[0,y-.08,0],true);
      }finally{
        if(mesh.isInstancedMesh)mesh.dispose();
        mat.dispose();
      }
    }
    const effects=[
      ['sky',english?'Sky and clouds':'Céu e nuvens',[0,10,0],[68,38,-73]],
      ['waves',english?'Wave reflections':'Reflexos nas ondas',[100,6,0],[168,-31,-73]],
      ['flare',english?'Gas flare':'Chama do queimador',[86,97,-37],[86,97,-54]],
      ['nightLights',english?'Night lights':'Luzes noturnas',[115,66,145],[0,41,0]],
      ['bridgeGlass',english?'Bridge glass':'Vidro da sala de controle',[.6,.08,2.4],[0,0,0]],
      ['portGlass',english?'Porthole':'Vigia da porta',[.23,.07,.78],[0,0,0]],
    ];
    try{
      // Yield between thumbnails so the user can scroll or close while loading.
      for(const args of effects){
        await new Promise(resolve=>setTimeout(resolve,0));
        if(!dialog.open||!cards.isConnected)return;
        effect(...args);
      }
      stage.add(key,rim,new T.HemisphereLight(0xe5f6ff,0x817986,1.15));
      for(const program of programs.sort((a,b)=>a.id-b.id)){
        if(!samples.has(program))continue;
        await new Promise(resolve=>setTimeout(resolve,0));
        if(!dialog.open||!cards.isConnected)return;
        swatch(program,samples.get(program));
      }
    }finally{
      sphere.dispose();studio.dispose();target.dispose();
      if(cards.isConnected){
        const count=cards.childElementCount;
        title.textContent=english?`Shader previews (${count})`:`Prévias de shaders (${count})`;
        cards.setAttribute('aria-busy','false');
      }
    }
  }

  function showPrograms(){
    title.textContent=english?'Rendering previews…':'Gerando prévias…';
    body.className='programs';
    showEffects(renderer.info.programs.slice());
  }
  return update;
}
