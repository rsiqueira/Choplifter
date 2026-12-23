// Verify the maintenance scenario from an early cover click through return to tour.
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
    const step=()=>p.evaluate(()=>window.frame(window.testTime=(window.testTime||0)+2500));
    await p.waitForFunction(()=>window.frame!=null,null,{polling:50});
    const snap=async name=>{if(process.env.PREVIEW)await p.screenshot({path:'twin-'+name+'.png'})};
    const check=async n=>assert.equal(await p.getAttribute('#case','data-stage'),String(n));
    const advance=async n=>{
      const correct={1:1,2:0,4:2,6:1}[n];
      if(correct!=null){
        assert.ok(await p.isDisabled('#caseNext'));
        if(n===1){await p.locator('#choices button').first().click();assert.ok(await p.isDisabled('#caseNext'))}
        await p.locator('#choices button').nth(correct).click();
      }
      await p.click('#caseNext');await step();await check(n);
    };
    await p.click('#training');await step();
    await p.waitForSelector('#catalog',{timeout:60000});await step();
    assert.equal(await p.locator('#lessons button').count(),8);
    await snap('catalog');
    await p.setViewportSize({width:390,height:844});await step();await snap('catalog-mobile');
    await p.setViewportSize({width:1040,height:640});
    const lesson=async n=>{
      await p.locator('#lessons button').nth(n+1).click();
      await p.waitForSelector('#case');await step();await check(Math.max(0,n));
    };
    for(const n of [4,0,1,2,3,5,6]){
      await lesson(n);
      assert.match(await p.textContent('#caseStep'),/sem nota/);
      assert.equal(await p.textContent('#assessment'),'');
      if(n===4){await step();assert.ok(await p.isEnabled('#caseNext'))}
      if(n===2)assert.ok(await p.isDisabled('#caseNext'));
      if(n===6)await p.click('#caseNext');
      else if(n===0)await p.keyboard.press('Escape');
      else await p.click('#caseMap');
      await p.waitForSelector('#catalog');await step();
    }
    await lesson(-1);
    await step();await step();await check(0);await snap(0);
    await p.setViewportSize({width:390,height:844});await step();await snap('phone');
    await advance(1);await advance(2);await snap('permits');
    for(const box of await p.locator('#permits input').all()){
      assert.ok(await p.isDisabled('#caseNext'));await box.check();
    }
    await advance(3);await snap('detail');
    await p.setViewportSize({width:1040,height:640});
    await p.waitForFunction(()=>document.querySelector('canvas').width===1040,null,{polling:50});
    // Capture the pixels before WebGL discards its drawing buffer.
    assert.ok(await p.evaluate(()=>{
      window.frame(window.testTime+=2500);
      const gl=document.querySelector('canvas').getContext('webgl2'),pixel=new Uint8Array(4);
      gl.readPixels(440,292,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
      return pixel[0]>35;
    }),'Metal visible after resize');
    await snap(3);
    await advance(4);assert.ok(await p.isDisabled('#caseNext'));await step();
    await advance(5);assert.ok(parseFloat(await p.textContent('#vib'))<3);
    await advance(6);assert.match(await p.textContent('#assessment'),/3 de 4/);await p.click('#caseNext');await step();
    await p.waitForSelector('#catalog');
    await p.click('#hubExit');await p.waitForFunction(()=>!history.state?.rigSession,null,{polling:50});
    await p.click('#training');await p.waitForSelector('#catalog');await p.keyboard.press('Escape');
    await p.click('#tour');await step();assert.equal(await p.textContent('#play'),'Pausar');
    assert.deepEqual(errors,[]);console.log('Digital Twin, isolation gate, repair, test and return to tour OK');
  }finally{await browser.close();fs.unlinkSync(file);fs.rmdirSync(dir)}
})();
