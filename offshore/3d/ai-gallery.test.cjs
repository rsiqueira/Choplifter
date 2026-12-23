// Verify the AI gallery and all six routes in the standalone viewer.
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
    const click=async s=>p.locator(s).first().click({timeout:30000});
    const shot=async n=>{await step();await snap(n)};
    await p.setViewportSize({width:390,height:844});
    await p.click('#ia');await step();
    await p.waitForSelector('#gallery',{timeout:60000});await step();await p.waitForSelector('#poster',{state:'detached'});
    await shot('ai-mobile');
    assert.equal(await p.locator('#agentChoices button').count(),6);
    assert.ok(await p.isHidden('#desk'));
    await click('#agentChoices button');await shot('ai-detail-mobile');
    assert.ok(await p.isVisible('#history'));
    await click('#brief summary');assert.ok(!await p.isVisible('#modules'));
    await click('#brief summary');
    await p.goBack();await p.waitForSelector('#gallery');
    await p.setViewportSize({width:1040,height:640});
    await p.waitForFunction(()=>document.querySelector('canvas').width===1040,null,{polling:50});
    await step();await shot('ai-desktop');
    assert.ok(await p.evaluate(()=>document.querySelectorAll('#agentChoices i').length===6&&
      [...document.querySelectorAll('#agentChoices i')].every(el=>el.clientHeight>0)));
    for(let i=0;i<6;i++){
      await click((i?'#appTabs':'#agentChoices')+' button:nth-child('+(i+1)+')');
      await step();await snap('demo-'+i);
      assert.equal(await p.locator('#appTabs button:visible').count(),6);
      assert.equal(await p.locator('#appTabs button[aria-pressed=true]').count(),1);
      assert.equal(await p.textContent('#aiTitle'),await p.textContent('#agentChoices button:nth-child('+(i+1)+') b'));
      assert.ok(await p.evaluate(()=>{
        const rect=document.querySelector('#case:not([hidden]) aside,#hub:not([hidden]) #desk').getBoundingClientRect();
        return rect.top>=document.querySelector('#brief').getBoundingClientRect().bottom&&rect.bottom<=innerHeight+1;
      }));
      assert.equal(await p.locator('#modules h3:visible').count(),3);
      assert.equal(await p.isVisible('#agentChart'),i===0);
      assert.equal(await p.locator('#agentAction').count(),0);
      if(i===0)assert.match(await p.textContent('#history'),/24 h/);
      if(i===1)assert.match(await p.textContent('#reply'),/P-202/);
      if(i===2||i===4)assert.equal(await p.textContent('#partName'),i===2?'Rolamento':'Acoplamento');
      if(i===3)assert.match(await p.textContent('#flow'),/Ocultar/);
      if(i===5)assert.ok(await p.isVisible('#case'));
    }
    await click('#appTabs button');await step();assert.match(await p.textContent('#history'),/24 h/);
    await click('#mapBtn');await p.waitForSelector('#gallery');
    await p.goForward();await p.waitForSelector('#agents');await step();
    assert.match(await p.textContent('#history'),/24 h/);
    await click('#appTabs button:last-child');await step();
    await click('#caseMap');await p.waitForSelector('#gallery');
    await click('#hubExit');await step();assert.ok(await p.isVisible('#ia'));
    await p.waitForFunction(()=>!history.state?.rigSession,null,{polling:50});
    await Promise.all([p.waitForURL(/lang=en/,{timeout:90000}),p.selectOption('#language','en')]);
    await p.waitForFunction(()=>window.frame!=null,null,{polling:50});
    await click('#training');await step();
    await p.waitForSelector('#catalog',{timeout:60000});await step();
    assert.equal(await p.textContent('#courseTitle'),'P-202 pump maintenance');
    assert.match(await p.textContent('#catalog'),/AI tutor/);
    assert.equal(await p.locator('#lessons button:visible').count(),8);
    await snap('training-en');
    await click('#lessons button:last-child');await step();
    assert.match(await p.textContent('#caseStep'),/Ungraded practice/);
    await p.goBack();await p.waitForSelector('#catalog');
    await p.goForward();await p.waitForSelector('#case');
    assert.equal(await p.getAttribute('#case','data-stage'),'6');
    assert.deepEqual(errors,[]);console.log('AI gallery, mobile layout, six demos and return navigation OK');
  }finally{await browser.close();fs.unlinkSync(file);fs.rmdirSync(dir)}
})();
