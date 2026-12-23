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

  // One snapshot per effect, sharing the actual scene materials and uniforms.
  function showEffects(){
    const T=THREE,w=400,h=240,stage=new T.Scene(),camera=new T.PerspectiveCamera(36,w/h,.1,4500);
    const target=new T.WebGLRenderTarget(w,h),previous=renderer.getRenderTarget();
    const stats={...renderer.info.render},pixels=new Uint8Array(w*h*4);
    const cards=document.createElement('div');
    cards.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px;margin-bottom:16px';
    body.append(cards);
    stage.background=new T.Color(0x081326);
    function snapshot(name,label,eye,focus){
      const mesh=scene.getObjectByName(name)?.clone(false);
      if(!mesh)return;
      mesh.layers.set(0);
      stage.add(mesh);
      camera.position.set(...eye);
      camera.lookAt(...focus);
      renderer.render(stage,camera);
      renderer.readRenderTargetPixels(target,0,0,w,h,pixels);
      const card=document.createElement('button'),canvas=document.createElement('canvas');
      canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h);
      for(let y=0;y<h;y++){
        const start=(h-1-y)*w*4;
        image.data.set(pixels.subarray(start,start+w*4),y*w*4);
      }
      ctx.putImageData(image,0,0);
      card.append(canvas,label);
      card.onclick=()=>{card.style.gridColumn=card.style.gridColumn?'':'1 / -1'};
      cards.append(card);
      stage.remove(mesh);
    }
    try{
      renderer.setRenderTarget(target);
      snapshot('sky',english?'Sky and clouds':'Céu e nuvens',[0,10,0],[68,38,-73]);
      snapshot('waves',english?'Wave reflections':'Reflexos nas ondas',[100,6,0],[168,-31,-73]);
      snapshot('flare',english?'Gas flare':'Chama do queimador',[86,97,-37],[86,97,-54]);
    }finally{
      renderer.setRenderTarget(previous);
      target.dispose();
      Object.assign(renderer.info.render,stats);
    }
  }

  function showPrograms(){
    const gl=renderer.getContext();
    title.textContent=english?'Shader programs':'Programas de shader';
    body.className='programs';
    showEffects();
    for(const program of renderer.info.programs){
      const row=document.createElement('details'),label=document.createElement('summary');
      label.textContent=`#${program.id} · ${program.name||program.type||'GLSL'}`;
      row.append(label);
      row.ontoggle=()=>{
        if(!row.open||row.childElementCount>1)return;
        for(const key of ['vertexShader','fragmentShader']){
          const code=document.createElement('pre'),shader=program[key];
          code.textContent=shader&&gl.isShader(shader)&&gl.getShaderSource(shader)||
            (english?'Source unavailable':'Código indisponível');
          row.append(key,code);
        }
      };
      body.append(row);
    }
  }
  return update;
}
