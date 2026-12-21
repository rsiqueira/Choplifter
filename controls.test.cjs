const shared=require('os').homedir()+'/.local/share/pesado/playwright/node_modules/playwright-core';
const {chromium}=require(require('node:fs').existsSync(shared) ? shared : 'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');

(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox']});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      // Drive the real game loop in 20 ms steps and record shots before audio mixing.
      window.requestAnimationFrame=fn=>{window.frame=fn; return 1};
      window.shots=0;
      let now;
      window.tick=ms=>{
        now ??= performance.now();
        for(let i=0;i<ms;i+=20) frame(now+=20);
        return [document.querySelector('#hFace').textContent,window.shots];
      };
    });
    await page.goto(pathToFileURL(__dirname+'/index.html').href);
    await page.evaluate(()=>{
      const create=createMix;
      createMix=ctx=>{
        const mix=create(ctx), play=mix.play;
        mix.play=(id,...args)=>{
          if(id==='tiro') window.shots++;
          play(id,...args);
        };
        return mix;
      };
    });
    const tick=ms=>page.evaluate(t=>tick(t),ms);
    const kb=page.keyboard;
    await kb.down('Space');
    await kb.down('Space');
    await kb.down('ArrowRight');
    assert.deepEqual(await tick(700),['◀ L',0]);
    await kb.up('Space');
    await kb.press('Enter');
    await kb.down('ArrowUp');
    await tick(200);
    await kb.up('ArrowRight');
    assert.equal((await tick(100))[0],'◀ L');
    await kb.down('ArrowRight');
    assert.equal((await tick(440))[0],'▼ F');
    assert.equal((await tick(200))[0],'R ▶');
    await kb.up('ArrowRight');
    await kb.down('ArrowLeft');
    assert.equal((await tick(620))[0],'◀ L');
    await kb.press('a');
    assert.equal((await tick(700))[0],'▼ F');
    await kb.up('ArrowLeft');
    await kb.press('p');
    assert.equal(await page.textContent('#bPause'),'RESUME');
    await kb.down('Space');
    await kb.down('Space');
    assert.equal(await page.textContent('#bPause'),'PAUSE');
    assert.equal((await tick(400))[1],0);
    await kb.up('Space');
    await kb.down('Space');
    const shots=(await tick(400))[1];
    assert(shots>=3);
    await kb.down('s');
    await kb.up('Space');
    const more=(await tick(300))[1];
    assert(more>shots);
    await kb.up('s');
    assert.equal((await tick(300))[1],more);
    assert.deepEqual(errors,[]);
    console.log('Launch, hover, reverse, turns, manual aim and held fire OK');
  }finally{await browser.close()}
})();
