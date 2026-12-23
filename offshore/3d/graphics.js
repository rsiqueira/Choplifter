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

  function showPrograms(){
    const gl=renderer.getContext();
    title.textContent=english?'Shader programs':'Programas de shader';
    body.className='programs';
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
