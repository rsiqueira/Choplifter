// Hold animation frames to check the cover and a click before WebGL startup.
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
    const step=()=>p.evaluate(()=>window.frame(window.testTime=(window.testTime||0)+80));
    await p.waitForFunction(()=>window.frame!=null,null,{polling:50});
    assert.ok(await p.isEnabled('#tour'));assert.ok(!await p.isVisible('#error'));
    for(const [width,height,size] of [[1040,640,1920],[390,844,828]]){
      await p.setViewportSize({width,height});
      await p.waitForFunction(size=>document.querySelector('#poster img').naturalWidth===size,size,{polling:50});
      if(process.env.PREVIEW)await p.screenshot({path:'carregando-'+width+'.png'});
    }
    await p.click('#tour');
    assert.ok(await p.isDisabled('#tour'));
    await step();
    await p.waitForFunction(()=>document.body.classList.contains('touring'),null,{polling:50,timeout:60000});
    await step();await step();
    assert.equal(await p.textContent('#play'),'Pausar');
    assert.ok(+await p.inputValue('#seek')>0);
    await p.waitForSelector('#poster',{state:'detached'});
    await p.setViewportSize({width:1040,height:640});
    await p.evaluate(()=>{const s=document.getElementById('seek');s.value=30;s.oninput()});
    await step();
    if(process.env.PREVIEW)await p.screenshot({path:'monitores.png'});
    // Observe the real camera on return to the sunset cover.
    await p.evaluate(()=>{
      window.orbit=[];
      const look=THREE.PerspectiveCamera.prototype.lookAt;
      THREE.PerspectiveCamera.prototype.lookAt=function(...args){
        if(this.far===4500)window.orbit.push(Math.atan2(this.position.x,this.position.z));
        return look.apply(this,args);
      };
    });
    await p.click('#exit');await step();await step();
    const orbit=await p.evaluate(()=>window.orbit);
    assert.ok(orbit.at(-1)>orbit[0]&&orbit.at(-1)-orbit[0]<.01,'Slow counterclockwise orbit');
    assert.equal(await p.textContent('#tour'),'Iniciar passeio');
    await p.click('#tour');await step();await step();
    assert.equal(await p.textContent('#play'),'Pausar');
    assert.deepEqual(errors,[]);console.log('Cover, early click, playback, monitors, exit and replay OK');
  }finally{await browser.close();fs.unlinkSync(file);fs.rmdirSync(dir)}
})();
