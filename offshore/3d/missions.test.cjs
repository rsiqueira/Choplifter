// Run the actual portable build in Chromium. Skip GPU work between checkpoints.
const {chromium}=require(require('os').homedir()+'/.local/share/pesado/playwright/node_modules/playwright-core');
const fs=require('node:fs'),assert=require('node:assert/strict');
const os=require('node:os'),path=require('node:path');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rig-view-'));
const html=path.join(dir,'rig.html');
require('node:child_process').execFileSync(process.execPath,[__dirname+'/portable.cjs',html]);
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
   const page=await browser.newPage({viewport:{width:1040,height:640}});
   const errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   await page.addInitScript(()=>{window.requestAnimationFrame=f=>{window.frame=f;return 1}});
   const code=fs.readFileSync(html,'utf8').replace('renderer.render(scene,camera);','if(!window.skip)renderer.render(scene,camera);');
   await page.setContent(code.replace('<script>','<script>window.requestAnimationFrame=f=>{window.frame=f;return 1};'));
   const move=async(key,frames=1)=>{
     if(key)await page.keyboard.down(key);
     const tip=await page.evaluate(n=>{
       window.time??=0;window.skip=true;
       while(n--)frame(window.time+=80);
       return document.getElementById('tip').textContent;
     },frames);
     if(key)await page.keyboard.up(key);
     return tip;
   };
   const mode=async id=>{await page.evaluate(id=>document.getElementById(id).click(),id);await move()};
   const act=async()=>{assert.match(await move(),/Espaço/);await page.keyboard.press('Space')};
   const done=async()=>assert.match(await page.textContent('#data'),/concluída/);
   const snap=async id=>{
     await page.evaluate(()=>{window.skip=false;frame(window.time+=80)});
     if(process.env.PREVIEW)await page.screenshot({path:'preview-'+id+'.png'});
   };
   await mode('heli');await move('d',43);await move('w',45);await move('q',24);
   await snap('landing');await act();await done();
   await mode('drone');await move('e',27);await move('d',31);await move('w',23);await act();
   await move('s',35);await move('d',62);await move('q',16);await act();
   await move('s',6);await move('a',19);await move('q',37);await act();
   await move('a',75);await move('e',22);await move('w',19);await act();await done();
   await mode('rov');await page.keyboard.press('p');assert.match(await move('q',40),/Pausa/);
   await page.keyboard.press('Space');await move('q',310);await move('w',33);await snap('bottom');await act();
   await move('s',33);await move('e',310);await act();await done();
   assert.deepEqual(errors,[]);console.log('Portable flight, drone, ROV, pause and recovery OK');
 }finally{await browser.close();fs.unlinkSync(html);fs.rmdirSync(dir)}
})();
