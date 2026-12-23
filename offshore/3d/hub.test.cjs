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
    const snap=async name=>{if(process.env.PREVIEW)await p.screenshot({path:'hub-'+name+'.png'})};
    p.on('pageerror',e=>console.log(e.message));
    const click=async s=>p.locator(s).first().click({timeout:7000});
    const shot=async n=>{await step();await snap(n)};
    await click('#twin');await step();
    await p.waitForFunction(()=>!document.getElementById('hub').hidden,null,{polling:50,timeout:60000});
    await step();await shot('map');
    await click('#pins .hot');await shot('pump');
    await p.evaluate(()=>{const el=document.querySelector('#past');el.value=-480;el.dispatchEvent(new Event('input'))});
    assert.match(await p.textContent('#assetCode'),/NORMAL/);
    await click('#guideBtn');await click('#examples button:nth-child(2)');await shot('flow');
    await click('#examples button:nth-child(3)');await click('#guideBtn');
    await p.evaluate(()=>{const el=document.querySelector('#spread');el.value=100;el.dispatchEvent(new Event('input'))});
    await click('#parts button:nth-child(6)');await shot('assembly');
    assert.equal(await p.textContent('#partName'),'Rotor');
    await click('#assemble');await step();assert.ok(+await p.inputValue('#spread')<100);
    await click('#walkBtn');await shot('walk');
    await p.keyboard.down('w');await step();await p.keyboard.up('w');
    await p.selectOption('#zone',{index:2});await p.selectOption('#light',{index:2});await p.selectOption('#weather',{index:2});
    await shot('rain');
    await click('#mapBtn');await p.setViewportSize({width:390,height:844});
    await p.waitForFunction(()=>document.querySelector('canvas').width===390,null,{polling:50});
    await shot('mobile');
    await click('#assetList button:nth-child(2)');await shot('mobile-pump');
    await click('#inside');await shot('mobile-assembly');
    await click('#hubExit');await step();await snap('home');
    await click('#explore');await step();assert.ok(await p.isVisible('#walkPad'));
    await p.keyboard.press('Escape');assert.ok(await p.isHidden('#hub'));
    assert.deepEqual(errors,[]);console.log('Hub map, telemetry, assistant, pump, weather, walk and mobile OK');
  }finally{await browser.close();fs.unlinkSync(file);fs.rmdirSync(dir)}
})();
