const shared=require('os').homedir()+'/.local/share/pesado/playwright/node_modules/playwright-core';
const {chromium}=require(require('node:fs').existsSync(shared)?shared:'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');

(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:960,height:540},hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      let now,frame;
      window.requestAnimationFrame=fn=>{frame=fn;return 1};
      window.tick=ms=>{
        now??=performance.now();
        for(let i=0;i<ms;i+=40)frame(now+=40);
        return document.getElementById('task').textContent;
      };
    });
    await page.goto(pathToFileURL(process.env.GAME||__dirname+'/index.html').href);
    const tick=ms=>page.evaluate(ms=>window.tick(ms),ms);
    const snap=async name=>{
      assert.deepEqual(errors,[]);
      if(process.env.PREVIEW)await page.screenshot({path:'off-'+name+'.png'});
    };
    const move=async(ms,...keys)=>{
      for(const key of keys)await page.keyboard.down(key);
      await tick(ms);
      for(const key of keys)await page.keyboard.up(key);
    };
    const act=async()=>{await page.keyboard.press('Space');return tick(40)};
    await tick(40);
    await snap('menu');
    await page.tap('#launch');
    await page.keyboard.press('p');
    await move(2400,'ArrowRight');
    await page.keyboard.press('p');
    assert.match(await tick(40),/Voe/);
    await move(2200,'ArrowRight');
    await move(2100,'ArrowDown');
    assert.match(await tick(40),/Sair/);
    await snap('land');
    assert.match(await act(),/Caminhe/);
    await move(2500,'d');
    await snap('deck');
    assert.match(await act(),/armário/);
    await move(1560,'d');
    assert.match(await tick(40),/Vestir/);
    await snap('room');
    await act();
    await move(3300,'d');
    assert.match(await tick(40),/Mergulhar/);
    await act();
    if(process.env.AIR_TEST){
      assert.match(await tick(90100),/Ar esgotado/);
      await act();
      assert.match(await page.textContent('#metrics'),/AR 100%/);
    }
    const depth=async()=>parseInt(await page.textContent('#metrics'),10);
    assert.equal(await depth(),0);
    await move(4960,'a','s');
    assert.equal(await depth(),20);
    await move(3200,'s');
    await snap('dive');
    assert.equal(await depth(),39);
    await move(3200,'s');
    assert.match(await tick(720),/Resgatar/);
    assert.equal(await depth(),60);
    await snap('sos');
    await page.keyboard.press('p');
    assert.match(await tick(40),/Espaço ou P/);
    await page.focus('#pause');
    await page.keyboard.down('Space');
    await page.keyboard.down('Space');
    await page.keyboard.up('Space');
    assert.match(await tick(40),/Resgatar/);
    await act();
    await move(6240,'ArrowRight','ArrowUp');
    assert.equal(await depth(),40);
    await move(8000,'ArrowUp');
    assert.match(await tick(800),/Voltar/);
    assert.equal(await depth(),0);
    await snap('return');
    await act();
    assert.match(await page.textContent('#kicker'),/CONCLUÍDO/);
    await page.setViewportSize({width:800,height:420});
    await page.tap('#launch');
    assert.match(await tick(40),/Voe/);
    await snap('mobile');
    console.log('Offshore rescue, pause and restart OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
