// Hold animation frames to check the live sea and a click during rig construction.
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
    await p.addInitScript(()=>{
      const NativeAudio=window.Audio;
      window.Audio=class extends NativeAudio{
        constructor(src){super(src);if(src?.startsWith('data:audio/mpeg'))window.wash=this}
      };
      window.requestAnimationFrame=fn=>{window.frame=fn;return 1}});
    await p.goto(process.argv[2]||require('node:url').pathToFileURL(file).href,{timeout:90000});
    const step=()=>p.evaluate(()=>window.frame(window.testTime=(window.testTime||0)+80));
    await p.waitForFunction(()=>window.frame!=null,null,{polling:50});
    assert.ok(await p.isEnabled('#tour'));assert.ok(!await p.isVisible('#error'));
    assert.equal(await p.locator('#poster img').count(),0);
    assert.equal(await p.evaluate(()=>document.querySelector('canvas').width),1040);
    if(process.env.PREVIEW)await p.screenshot({path:'carregando-1040.png'});
    await p.click('#tour');
    assert.ok(await p.isDisabled('#tour'));assert.ok(await p.isVisible('#starting'));
    await step();
    await p.waitForFunction(()=>document.body.classList.contains('touring'),null,{polling:50,timeout:60000});
    await step();await step();
    assert.equal(await p.textContent('#play'),'Pausar');
    assert.ok(+await p.inputValue('#seek')>0);assert.ok(!await p.isVisible('#starting'));
    await p.waitForSelector('#poster',{state:'detached'});
    await p.setViewportSize({width:1040,height:640});
    await p.evaluate(()=>{const s=document.getElementById('seek');s.value=30;s.oninput()});
    await step();
    if(process.env.PREVIEW)await p.screenshot({path:'monitores.png'});
    await p.click('[data-at="310"]');await step();
    assert.equal(+await p.inputValue('#seek'),310);
    await p.evaluate(()=>{const s=document.getElementById('seek');s.value=320;s.oninput()});
    await step();
    assert.equal(await p.textContent('#chapter'),'Lavagem do tanque');
    await p.click('#play');
    await p.waitForFunction(()=>window.wash?.currentTime>=6&&!window.wash.paused&&window.wash.readyState>=2,null,{polling:50});
    await p.evaluate(()=>document.getElementById('sound').click());assert.ok(await p.evaluate(()=>wash.paused));
    await p.evaluate(()=>document.getElementById('sound').click());await p.click('#play');assert.ok(await p.evaluate(()=>wash.paused));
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
    const seek=async t=>{
      await p.evaluate(t=>{const s=document.querySelector('#seek');s.value=t;s.oninput()},t);
      await step();
    };
    await seek(519);assert.ok(await p.isHidden('#tour'));
    await seek(520);assert.ok(await p.isVisible('#tour'));
    await p.click('#play');await step();await step();
    assert.ok(Number(await p.inputValue('#seek'))>520);
    if(process.env.PREVIEW)await p.screenshot({path:'hub-late.png'});
    await p.click('#tour');await step();await step();
    assert.ok(Number(await p.inputValue('#seek'))<1);
    await p.click('#exit');await step();
    assert.equal(await p.getAttribute('#credit a:last-child','href'),'https://www.inbot.com.br/');
    await Promise.all([p.waitForURL(/lang=en/,{timeout:90000}),p.selectOption('#language','en')]);
    await p.waitForFunction(()=>window.frame!=null,null,{polling:50});
    assert.equal(await p.textContent('#tour'),'Start tour');
    assert.ok(await p.isHidden('#explore'));
    await p.mouse.click(500,290,{button:'right'});
    assert.deepEqual(await p.locator('#shortcuts button').allTextContents(),['Start tour','Digital Twin','AI','Training','Explore']);
    await p.keyboard.press('Escape');assert.ok(await p.isHidden('#shortcuts'));
    await p.click('#twin');await step();
    await p.waitForFunction(()=>!document.getElementById('hub').hidden,null,{polling:50,timeout:60000});
    await step();await p.waitForSelector('#poster',{state:'detached'});
    assert.match(await p.textContent('#captionTitle'),/digital twin/);
    if(process.env.PREVIEW)await p.screenshot({path:'hub-english.png'});
    await p.click('#pins .hot');await step();await p.click('#watch');
    assert.match(await p.textContent('#risk'),/wear/);
    await p.click('#practice');await step();
    assert.match(await p.textContent('#question'),/alert/);
    await p.click('#caseExit');await step();
    await p.waitForFunction(()=>!history.state?.rigSession,null,{polling:50});
    await p.mouse.click(510,310,{button:'right'});
    await p.click('#shortcuts [data-open=ia]');await step();
    assert.match(await p.textContent('#gallery h1'),/AI applications/);
    await p.click('#agentChoices button');await step();
    assert.match(await p.textContent('#agentText'),/vibration rose/);
    assert.match(await p.textContent('#history'),/24 h/);
    await p.click('#appTabs button:nth-child(2)');await step();
    assert.equal(await p.textContent('#aiTitle'),'Digital Twin Assistant');
    assert.match(await p.textContent('#reply'),/P-202/);
    await p.click('#appTabs button:nth-child(3)');await step();
    assert.match(await p.textContent('#modules'),/classifier/);
    if(process.env.PREVIEW)await p.screenshot({path:'hub-risk.png'});
    await p.mouse.click(210,420,{button:'right'});
    await p.click('#shortcuts [data-open=tour]');
    await p.waitForSelector('#play',{state:'visible'});await step();
    assert.equal(await p.textContent('#route'),'View path');
    await p.click('#play');await p.click('[data-at="11"]');await step();await step();
    assert.ok(+await p.inputValue('#seek')>11);
    await p.setViewportSize({width:390,height:844});await p.click('#play');
    await p.selectOption('#jump','23');await step();await step();
    assert.equal(await p.textContent('#chapter'),'Corridor');
    assert.ok(+await p.inputValue('#seek')>23);
    assert.deepEqual(errors,[]);console.log('Cover, early click, playback, monitors, exit and replay OK');
  }finally{await browser.close();fs.unlinkSync(file);fs.rmdirSync(dir)}
})();
