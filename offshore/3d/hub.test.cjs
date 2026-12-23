// Verify guided and free inspection in the standalone viewer.
const {chromium}=require(require('os').homedir()+'/.local/share/pesado/playwright/node_modules/playwright-core');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
  const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rig-cover-'));
  const file=path.join(dir,'index.html');
  require('node:child_process').execFileSync(process.execPath,[__dirname+'/portable.cjs','--cover',file]);
  const browser=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const p=await browser.newPage({viewport:{width:1040,height:640}}),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await p.addInitScript(()=>{window.requestAnimationFrame=fn=>{window.frame=fn;return 1}});
    await p.goto(process.argv[2]||require('node:url').pathToFileURL(file).href,{timeout:90000});
    const step=()=>p.evaluate(()=>window.frame(window.testTime=(window.testTime||0)+100));
    await p.waitForFunction(()=>window.frame!=null,null,{polling:50});
    const snap=async name=>{if(process.env.PREVIEW?.split(",").includes(name)||process.env.PREVIEW==="1")await p.screenshot({path:'hub-'+name+'.png'})};
    p.on('pageerror',e=>console.log(e.message));
    const click=async s=>p.locator(s).first().click({timeout:7000});
    const shot=async n=>{await step();await snap(n)};
    await p.evaluate(()=>{
      const create=window.createHub;
      window.createHub=opts=>{
        window.hubCamera=opts.camera;window.hubRenderer=opts.renderer;
        return create(opts);
      };
    });
    await click('#twin');await step();
    await p.waitForFunction(()=>!document.getElementById('hub').hidden,null,{polling:50,timeout:60000});
    await step();await p.waitForSelector('#poster',{state:'detached'});await shot('map');
    const advanceDemo=n=>p.evaluate(n=>{
      const r=window.hubRenderer,render=r.render;r.render=()=>{};
      try{while(n--)frame(window.testTime+=100)}finally{r.render=render}
    },n);
    assert.ok(await p.isVisible('#demo'));
    assert.match(await p.textContent('#captionTitle'),/gêmeo digital/);
    assert.ok(await p.isVisible('#demoUses'));
    await click('#demoPause');
    const paused=await p.inputValue('#demoJump');
    await advanceDemo(180);assert.equal(await p.inputValue('#demoJump'),paused);
    await click('#demoPause');
    await advanceDemo(200);assert.ok(await p.isVisible('#demoPointer'));
    await advanceDemo(64);await shot('remote');
    assert.match(await p.textContent('#assetCode'),/P-202/);
    assert.match(await p.textContent('#captionTitle'),/Acompanhamento remoto/);
    await advanceDemo(64);
    const mid=await p.evaluate(()=>hubCamera.position.z);
    assert.ok(mid>42.06&&mid<44.37,'Camera moves toward the gauges');
    await advanceDemo(16);await shot('demo-gauges');
    assert.ok(Math.abs(await p.evaluate(()=>hubCamera.position.z)-42.06)<.01);
    await advanceDemo(80);await shot('demo-help');
    assert.ok(await p.isVisible('#metricHelp'));
    assert.match(await p.textContent('#meaning'),/mancal/);
    await advanceDemo(140);
    const names=['Motor','Acoplamento','Eixo','Rolamento','Selo mecânico','Rotor','Carcaça'];
    for(let i=0;i<names.length;i++){
      if(i)await advanceDemo(30);
      assert.equal(await p.textContent('#partName'),names[i]);
      assert.equal(await p.textContent('#partTag'),names[i]);
      if(i===3)await shot('demo-bearing');
    }
    await advanceDemo(47);assert.ok(+await p.inputValue('#spread')===0);
    await advanceDemo(23);await p.waitForSelector('#assetInfo');await shot('demo-end');
    assert.match(await p.textContent('#captionTitle'),/inspeção/);
    await advanceDemo(35);await shot('watch');assert.ok(await p.isVisible('#advice'));
    await advanceDemo(40);await p.waitForSelector('#overview');await step();
    await advanceDemo(78);await shot('crane');
    assert.match(await p.textContent('#assetCode'),/GR-01/);
    await advanceDemo(90);await shot('cabin');
    await advanceDemo(128);await shot('assistant');
    assert.match(await p.textContent('#reply'),/P-202/);
    await advanceDemo(60);assert.match(await p.textContent('#captionBody'),/bomba parar/);
    await advanceDemo(115);await p.waitForSelector('#case');await shot('guided-quiz');
    assert.match(await p.textContent('#captionTitle'),/Treinamento/);
    await advanceDemo(865);await shot('guided-end');
    assert.match(await p.textContent('#assessment'),/Demonstração concluída/);
    await click('#caseMap');await p.waitForSelector('#overview');await step();
    assert.ok(await p.isHidden('#demo'));
    await click('#replayDemo');await step();
    await p.selectOption('#demoJump',{label:'Cabine'});await advanceDemo(40);
    assert.equal(await p.textContent('#assetName'),'Guindaste');
    await p.selectOption('#demoJump',{label:'Treinamento'});await p.waitForSelector('#case');await step();
    await p.selectOption('#demoJump',{label:'Mapa'});await p.waitForSelector('#overview');await step();
    await click('#pins .hot');await shot('pump');
    await click('#watch');assert.match(await p.textContent('#risk'),/desgaste/);
    const first=await p.getAttribute('#series','points');
    await step();await step();await step();await step();await step();await step();
    assert.notEqual(await p.getAttribute('#series','points'),first);
    await click('#flowRate');await click('#day');
    assert.match(await p.textContent('#history'),/Vazão/);
    await click('#stats button:nth-child(1)');await p.waitForSelector('#metricHelp[open]');
    await p.keyboard.press('Escape');assert.ok(await p.isVisible('#assetInfo'));
    await click('#gaugeView');await advanceDemo(18);await shot('gauges');await click('#gaugeView');
    await p.evaluate(()=>{const el=document.querySelector('#past');el.value=-480;el.dispatchEvent(new Event('input'))});
    assert.match(await p.textContent('#assetCode'),/NORMAL/);
    assert.match(await p.textContent('#adviceStatus'),/dentro/);
    assert.match(await p.textContent('#adviceTime'),/HISTÓRICO/);
    await click('#guideBtn');await click('#examples button:nth-child(2)');await shot('flow');
    await click('#examples button:nth-child(3)');await click('#guideBtn');
    await p.evaluate(()=>{const el=document.querySelector('#spread');el.value=100;el.dispatchEvent(new Event('input'))});
    await click('#parts button:nth-child(6)');await shot('assembly');
    assert.equal(await p.textContent('#partName'),'Rotor');
    await click('#assemble');await step();assert.ok(+await p.inputValue('#spread')<100);
    await click('#walkBtn');await shot('walk');
    await p.mouse.click(360,340);await step();
    assert.match(await p.textContent('#assetCode'),/P-202/);
    await click('#guideBtn');await p.selectOption('#query',{label:'Ver radar'});
    assert.equal(await p.inputValue('#query'),'Ver radar');
    await click('#ask button');await shot('radar');
    assert.match(await p.textContent('#assetCode'),/RD-01/);
    await click('#walkBtn');await step();
    await p.keyboard.down('w');await step();await p.keyboard.up('w');
    // Move the real camera with the keyboard. Skip GPU work between landings.
    const move=async(key,n)=>{
      if(key)await p.keyboard.down(key);
      const coords=await p.evaluate(n=>{
        const render=window.hubRenderer.render;
        window.hubRenderer.render=()=>{};
        try{
          while(n--)window.frame(window.testTime+=100);
          return window.hubCamera.position.toArray();
        }finally{window.hubRenderer.render=render}
      },n);
      if(key)await p.keyboard.up(key);
      return coords;
    };
    await p.selectOption('#zone',{index:1});
    await move('',1);
    const deck=await move('w',23);
    assert.ok(Math.abs(deck[1]-31.62)<.05,'Stairs to pump gallery');
    await p.selectOption('#zone',{index:3});
    await move('w',9);await move('a',32);
    assert.ok(await p.isVisible('#hatch'));
    const closed=await move('a',5);
    assert.ok(closed[0]>=-41);
    await click('#hatch');await move('',19);const outside=await move('a',5);
    assert.ok(outside[0]<-41.6,'Open weather door');
    await p.selectOption('#zone',{index:2});await p.selectOption('#light',{index:2});await p.selectOption('#weather',{index:2});
    await shot('rain');
    await move('w',69);
    // Turn from the helideck walkway to the stairs using the drag input.
    await p.mouse.move(300,340);await p.mouse.down();await p.mouse.move(562,340);await p.mouse.up();
    const ccr=await move('w',27);
    assert.ok(Math.abs(ccr[1]-43.62)<.05,'Helideck stairs');
    await click('#mapBtn');await p.setViewportSize({width:390,height:844});
    await p.waitForFunction(()=>document.querySelector('canvas').width===390,null,{polling:50});
    await shot('mobile');
    assert.ok(await p.isVisible('#pins .hot'));
    await click('#assetList button:nth-child(2)');await shot('mobile-pump');
    await click('#inside');await shot('mobile-assembly');
    await p.goBack();await p.waitForSelector('#assetInfo');
    assert.match(await p.textContent('#assetName'),/Bomba 2/);
    await p.goForward();await p.waitForSelector('#assembly');
    await click('#backAsset');await p.waitForSelector('#assetInfo');
    await click('#backMap');await p.waitForSelector('#overview');
    await click('#assetList button');await p.goBack();await p.waitForSelector('#overview');
    await click('#practice');await p.waitForSelector('#caseMap');
    await click('#caseMap');await p.waitForSelector('#overview');
    await click('#hubExit');await step();await snap('home');
    await click('#explore');await step();assert.ok(await p.isVisible('#walkPad'));
    await p.keyboard.press('Escape');assert.ok(await p.isHidden('#hub'));
    await p.waitForFunction(()=>!history.state?.rigSession,null,{polling:50});
    await shot('ai-home');await p.click('#ia',{timeout:30000});await shot('ai-mobile');
    assert.equal(await p.locator('#agentChoices button').count(),6);
    assert.ok(await p.evaluate(()=>document.getElementById('agentAction').getBoundingClientRect().bottom<=innerHeight));
    await p.setViewportSize({width:1040,height:640});
    await shot('ai-desktop');
    for(let i=0;i<6;i++){
      await click('#agentChoices button:nth-child('+(i+1)+')');
      assert.equal(await p.isVisible('#agentChart'),i===0);
      await click('#agentAction');await step();
      if(i===0)assert.match(await p.textContent('#history'),/24 h/);
      if(i===1)assert.match(await p.textContent('#reply'),/P-202/);
      if(i===2||i===4)assert.equal(await p.textContent('#partName'),i===2?'Rolamento':'Acoplamento');
      if(i===3)assert.match(await p.textContent('#flow'),/Ocultar/);
      if(i===5)assert.ok(await p.isVisible('#case'));
      await click(i===5?'#caseMap':'#mapBtn');
      await p.waitForSelector('#agents');await step();
      assert.equal(await p.getAttribute('#agentChoices button:nth-child('+(i+1)+')','aria-pressed'),'true');
    }
    await click('#hubExit');await step();assert.ok(await p.isVisible('#ia'));
    assert.deepEqual(errors,[]);console.log('Hub map, telemetry, assistant, pump, weather, walk and mobile OK');
  }finally{await browser.close();fs.unlinkSync(file);fs.rmdirSync(dir)}
})();
