// Sample the real dolly shot at several positions without drawing every frame.
const {chromium}=require(require('os').homedir()+'/.local/share/pesado/playwright/node_modules/playwright-core');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rig-intro-')),file=path.join(dir,'intro.html');
 require('node:child_process').execFileSync(process.execPath,[__dirname+'/portable.cjs','--cover',file]);
 const b=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:960,height:560}}),errors=[];
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
    window.step=0;window.ticks=[];window.lead=[];
    window.requestAnimationFrame=fn=>{window.frame=fn;return 1};
  });
  await p.goto(require('node:url').pathToFileURL(file).href,{timeout:90000});
  await p.waitForFunction(()=>window.frame!=null,null,{polling:50});
  await p.evaluate(()=>{
    const create=window.createHub;
    window.createHub=opts=>{window.world=opts.scene;window.cam=opts.camera;window.render=opts.renderer;
      window.shadow=world.children.find(o=>o.isDirectionalLight).shadow;
      return create(opts);
    };
    window.start=performance.now()+100;
    const original=THREE.Mesh.prototype.onBeforeRender;
    THREE.Mesh.prototype.onBeforeRender=function(...args){
      if(this.material.uniforms?.waves){
        ticks.push(this.material.uniforms.t.value);
        lead.push(args[2].position.z);
      }
      original.apply(this,args);
    };
  });
  for(let i=0;i<24;i++){
    const ready=await p.evaluate(i=>{
      if(window.cam)return true;
      if(window.frame){const next=frame;window.frame=null;next(start+i*100)}
      return false;
    },i);
    if(ready)break;
    await p.waitForFunction(()=>window.frame!=null,null,{polling:30});
  }
  const times=await p.evaluate(()=>ticks);
  assert.ok(times.length>=6);
  for(let i=1;i<times.length;i++)assert.ok(times[i]>times[i-1]&&times[i]-times[i-1]<.067);
  const lead=await p.evaluate(()=>window.lead);
  console.log('Ocean lead-in Z',lead);
  assert.ok(lead.every((z,i)=>z<-45*Math.cos(.42)&&(!i||z>lead[i-1]&&z-lead[i-1]<.6)),
    'Camera moves smoothly over open water throughout construction');

  const shaderCounts=[],textureCounts=[],track=[];
  for(const n of [0,36,58,76,96,130]){
    const [xyz,png,programs,textures]=await p.evaluate(n=>{
      const renderer=window.render,draw=renderer.render;
      renderer.render=()=>{};
      while(window.step<n)frame(start+3000+50*window.step++);
      renderer.render=draw;frame(start+3000+50*n);window.step=n+1;
      return [cam.position.toArray(),renderer.domElement.toDataURL().split(",")[1],renderer.info.programs.length,renderer.info.memory.textures];
    },n);
    shaderCounts.push(programs);textureCounts.push(textures);
    if(n<130)track.push(xyz);
    if(n===0){
      assert.ok(xyz[2]>lead.at(-1)&&xyz[2]-lead.at(-1)<.6,'No jump at scene handoff');
    }
    if(n===36)assert.ok(xyz[2]>0,'Camera advances during the initial flight');
    if(n<130)assert.ok(await p.evaluate(()=>{
      let diffuse=0,mapped=0;
      world.traverseVisible(o=>{
        if(!o.isMesh||!o.material.visible||o.material.isShaderMaterial)return;
        if(o.material.isMeshLambertMaterial)diffuse++;
        if(o.material.map||o.material.envMap)mapped++;
      });
      return diffuse>0&&!mapped&&!shadow.map;
    }),'No surface texture, reflection or shadow pass during the fly-in');
    if(n===130)assert.ok(xyz[2]>160);
    if(process.env.PREVIEW)fs.writeFileSync('sunrise-'+n+'.png',Buffer.from(png,'base64'));
  }
  const [x0,y0,z0]=track[0], [x1,y1,z1]=track.at(-1);
  for(let i=1;i<track.length;i++){
    const [x,y,z]=track[i],u=(z-z0)/(z1-z0);
    assert.ok(z>track[i-1][2]&&y>track[i-1][1],'Continuous retreat and climb');
    assert.ok(Math.abs(x-x0-u*(x1-x0))<1e-5&&Math.abs(y-y0-u*(y1-y0))<1e-5,
      'Opening camera stays on one inclined line');
  }
  console.log('Shader counts during pullback',shaderCounts);
  assert.ok(shaderCounts[4]-shaderCounts[2]<=2,'Avoid a shader burst during reveal');
  console.log('Textures during pullback',textureCounts);
  assert.ok(textureCounts[4]===textureCounts[0],'Avoid texture uploads at the helipad');
  const restored=await p.evaluate(async()=>{
    const draw=render.render;
    render.render=()=>{};
    let tick=start+9600;
    // Simulate a busy display, then idle slots. Verify that the camera
    // continues even while the browser gives the queue no budget.
    let idle;
    window.requestIdleCallback=fn=>{idle=fn};
    const z=cam.position.z;
    for(let i=0;i<20;i++)frame(tick+=80);
    if(idle||shadow.map||cam.position.z===z)throw Error('Work queued under load or camera stopped');
    const receiver=world.children.flatMap(o=>o.children).find(o=>o.isInstancedMesh&&o.visible&&o.geometry.type==='BoxGeometry');
    const deadline=performance.now()+120000;
    while(performance.now()<deadline){
      if(render.shadowMap.needsUpdate)render.render=draw;
      frame(tick+=17);
      if(idle){
        const fn=idle;idle=null;
        fn({timeRemaining:()=>8});
      }
      if(shadow.map){
        render.render=()=>{};
        if(receiver.receiveShadow)break;
      }
      await new Promise(resolve=>setTimeout(resolve,4));
    }
    render.render=draw;
    window.start=tick-9384;
    frame(start+9400);
    let mapped=0,reflective=0;
    world.traverseVisible(o=>{
      if(o.material?.map)mapped++;
      if(o.material?.envMap)reflective++;
    });
    return [mapped,reflective,!!shadow.map&&receiver.receiveShadow&&!render.getRenderTarget()];
  });
  console.log('Orbit maps, reflections, shadows',restored);
  assert.ok(restored[0]>10&&restored[1]>0&&restored[2]);
  await p.locator('#query').evaluate(el=>el.dispatchEvent(new KeyboardEvent('keydown',{key:'?',bubbles:true})));
  assert.ok(!await p.isVisible('#fps'));
  await p.keyboard.press('?');
  assert.ok(await p.isVisible('#fps'));
  const timer=await p.textContent('#fpsTime');
  assert.match(timer,/^Tempo total \d+:\d{2},\d · Sombras \d+:\d{2},\d$/);
  console.log(timer);
  await p.keyboard.press('?');
  await p.waitForTimeout(120);
  await p.keyboard.press('?');
  const reopened=await p.textContent('#fpsTime');
  assert.notEqual(reopened,timer);
  assert.equal(reopened.split(' · ')[1],timer.split(' · ')[1]);
  const count=await p.evaluate(()=>{
    const before=render.info.render.frame;
    frame(start+9516);frame(start+9532);
    return render.info.render.frame-before;
  });
  assert.equal(count,2,'Cover should draw on consecutive frames');
  await p.evaluate(()=>frame(Math.max(start+11000,performance.now()+600)));
  assert.match(await p.textContent('#fps'),/^\d+ FPS .*chamadas.*triângulos[\s\S]*Pico \d+ ms[\s\S]*Δ texturas/);
  await p.locator('#fpsStats button').first().evaluate(b=>b.click());
  assert.ok(await p.locator('#graphics canvas').count()>0);
  console.log('Image previews',await p.locator('#graphics canvas').count());
  await p.locator('#graphics .images button').first().evaluate(b=>b.click());
  assert.ok(await p.isVisible('#graphics .large'));
  await p.keyboard.press('Escape');
  await p.waitForSelector('#graphics',{state:'hidden',timeout:2000});
  assert.ok(!await p.isVisible('#graphics'));
  assert.deepEqual(await p.evaluate(()=>['HORIZONTE','ALVORADA','MAR AZUL'].map(name=>
    world.getObjectByName(name).children.filter(o=>o.material?.map?.image?.width===512).length>=2)),[true,true,true]);
  const counts=()=>p.evaluate(()=>[render.info.programs.length,render.info.memory.textures,render.info.memory.geometries]);
  const before=await counts();
  await p.locator('#fpsStats button').last().evaluate(b=>b.click());
  await p.waitForFunction(()=>document.querySelector('#graphics .samples')?.ariaBusy==='false',null,{polling:100,timeout:90000});
  const captions=await p.locator('#graphics .samples button').allTextContents();
  console.log('Shader samples',captions.length,'resources',before,await counts());
  assert.deepEqual(await counts(),before);
  for(const text of ['Céu e nuvens','Reflexos nas ondas','Chama do queimador','Luzes noturnas','Vidro','Vigia','MeshPhongMaterial'])
    assert.ok(captions.some(c=>c.includes(text)),text);
  const standard=await p.evaluate(()=>render.info.programs.filter(p=>p.type==='MeshStandardMaterial').map(p=>p.id));
  console.log('Standard material programs',standard);
  assert.ok(standard.length>1);
  for(const id of standard)assert.ok(captions.some(c=>c.startsWith('#'+id+' · MeshStandardMaterial')),String(id));
  assert.equal(await p.locator('#graphics pre,#graphics code,#graphics details').count(),0);
  assert.doesNotMatch(await p.textContent('#graphics'),/void main|gl_FragColor/);
  const effects=await p.locator('#graphics canvas').evaluateAll(list=>list.map(c=>c.toDataURL()));
  for(const effect of effects)assert.ok(effect.length>10000);
  if(process.env.SAVE_EFFECTS)effects.forEach((url,i)=>fs.writeFileSync('effect-'+i+'.png',Buffer.from(url.split(',')[1],'base64')));
  await p.locator('#graphics .samples button').last().evaluate(b=>b.click());
  assert.ok(await p.isVisible('#graphics .large'));
  await p.keyboard.press('Escape');
  await p.waitForSelector('#graphics',{state:'hidden',timeout:2000});
  await p.locator('#fpsStats button').last().evaluate(b=>b.click());
  await p.waitForFunction(()=>document.querySelector('#graphics .samples canvas'),null,{polling:20});
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.querySelector('#graphics').open&&!document.querySelector('#graphics .samples'),null,{polling:50});
  await p.waitForFunction(expected=>render.info.memory.textures===expected,before[1],{polling:50});
  assert.deepEqual(await counts(),before);
  await p.keyboard.press('?');
  assert.ok(!await p.isVisible('#fps'));
  await p.keyboard.press('?');
  await p.locator('#fpsClose').evaluate(b=>b.click());
  assert.ok(!await p.isVisible('#fps'));
  assert.equal(await p.evaluate(()=>render.info.autoReset),true);
  assert.deepEqual(errors,[]);console.log('Live sea and orbit OK');
 }finally{await b.close();fs.unlinkSync(file);fs.rmdirSync(dir)}
})();
