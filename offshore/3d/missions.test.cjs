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
   const code=fs.readFileSync(html,'utf8').replace('renderer.render(scene,camera);dirty=false;', 'if(!window.skip)renderer.render(scene,camera);dirty=false;');
   const tracked=code.replace('camera.rotation.y+=pan;', 'camera.rotation.y+=pan;window.gaze=camera.rotation.y;')
     .replace('const eyeHeight=camera.position.y;', 'const eyeHeight=camera.position.y;window.eye=[...camera.position.toArray(),camera.rotation.y,camera.rotation.x,camera.fov];')
     .replace('if(pad)cabinWindows=windows;', 'if(pad)window.cabins=cabinWindows=windows;')
     .replace('return heli.position;', 'window.onDeck=shipPad.worldToLocal(heli.position.clone()).toArray();return heli.position;');
   await page.setContent(tracked.replace('<script>','<script>window.requestAnimationFrame=f=>{window.frame=f;return 1};'));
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
   await mode('tour');
   for(const muted of [true,false]){
     await page.evaluate(()=>document.getElementById('sound').click());
     assert.equal(await page.isVisible('#sound .mute'),muted);
     assert.equal(await page.isVisible('#sound .waves'),!muted);
     assert.equal(await page.getAttribute('#sound','aria-label'),muted?'Ativar som':'Silenciar');
     assert.equal(await page.textContent('#play'),'Pausar');
   }
   // The playback control stays clickable even after the timeline fades out.
   await page.evaluate(()=>document.body.classList.add('cinema'));
   assert.equal(await page.getAttribute('#play','data-state'),'pause');
   await page.click('#play');
   assert.equal(await page.getAttribute('#play','data-state'),'play');
   await move('',3);
   assert.equal(await page.inputValue('#seek'),'0');
   await page.click('#play');await move('',3);
   const beforeBlur=+await page.inputValue('#seek');
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
   await move('',3);
   assert.ok(+await page.inputValue('#seek')>beforeBlur,'Tour continues when the window loses focus');
   for(const [at,name] of [[11,'Pouso'],[19,'Escada'],[23,'Corredor'],[29,'Sala de controle'],[30,'Supervisório'],
     [33,'Painel de vídeo'],[41,'Helideque'],[49,'Comunicações'],[58,'Área de carga'],[64,'Casa de bombas'],[68,'Amostragem'],
     [81,'Riser Balcony'],[89,'Baleeira'],[99,'Linha d’água'],[108,'Estrutura submersa'],
     [115,'Inspeção com ROV'],[123,'Descida pelos dutos'],[129,'Profundezas'],[143,'Sob o casco'],[159,'Superfície'],[172,'Içamento'],[187,'Carretel de proa'],
     [202,'Transferência de óleo · 90 m'],[217,'Embarcações'],[238,'Flare'],[254,'Rig 02 à noite'],[261,'Decolagem'],[289,'Pouso no navio']]){
     await page.evaluate(at=>document.querySelector('[data-at="'+at+'"]').click(),at);
     await move();
     assert.equal(await page.getAttribute('#play','data-state'),'pause');
     assert.equal(await page.textContent('#chapter'),name);
     assert.equal(+await page.inputValue('#seek'),at);
     assert.equal(await page.textContent('#elapsed'),Math.floor(at/60)+':'+String(at%60).padStart(2,'0'));
     assert.equal(await page.textContent('#duration'),'10:00');
     if(at===11){
       await move();assert.ok(+await page.inputValue('#seek')>at);
       await page.click('#play');
     }
     if(at===108){
       await page.click('#play');
       await page.keyboard.press('t');await move();
       assert.equal(await page.isVisible('#routeInfo'),true);
       assert.equal(await page.textContent('#routeInfo time'),'1:48');
       await page.mouse.wheel(0,-300);await move();
       await page.click('#route');await move();
       assert.equal(await page.isVisible('#routeInfo'),false);
       assert.equal(+await page.inputValue('#seek'),at);
     }
     if(at===30){
       assert.equal(await page.inputValue('#instrument'),'4');
       for(const value of ['ballast','0','1','2','3','4']){
         await page.selectOption('#instrument',value);await move();
         assert.equal(await page.inputValue('#instrument'),value);
       }
     }
   }
   await page.click('#play');
   const heading=()=>page.evaluate(()=>window.gaze);
   const initial=await heading();
   await page.mouse.move(310,245);await page.mouse.down();await page.mouse.move(540,275);
   await move();
   assert.ok(Math.abs(await heading()-initial)>.1);
   await page.mouse.up();await page.evaluate(()=>{window.time+=3000});await move();
   assert.equal(await heading(),initial);
   // Check the exact final frame and replay after the night lighting has ramped up.
   const seekTo=seconds=>page.evaluate(s=>{const seek=document.getElementById('seek');seek.value=s;seek.oninput()},seconds);
   await seekTo(396);await move();
   const helipadView=await page.evaluate(()=>window.eye);
   await page.mouse.move(520,320);
   await page.dispatchEvent("canvas","wheel",{deltaY:-200});await move('',12);
   const closer=await page.evaluate(()=>window.eye);
   assert.ok(closer[0]>helipadView[0]&&closer[2]<helipadView[2]);
   assert.equal(+await page.inputValue('#seek'),396);
   await page.dispatchEvent("canvas","wheel",{deltaY:400});await move('',12);
   assert.ok(await page.evaluate(()=>window.eye[0])<helipadView[0]);
   await seekTo(326);await move();
   const firstPass=await page.evaluate(()=>window.eye);
   await seekTo(496);await move();
   const panorama=await page.evaluate(()=>window.eye);
   assert.deepEqual(panorama.slice(0,3),firstPass.slice(0,3));
   assert.ok(Math.abs(Math.abs(panorama[3]-firstPass[3])-2*Math.PI)<1e-6);
   const lit=await page.evaluate(()=>window.cabins.count);
   for(const seconds of [501,539,540,598,530,600]){
     await seekTo(seconds);await move();
     assert.deepEqual(await page.evaluate(()=>window.eye),panorama);
     assert.equal(await page.evaluate(()=>window.cabins.count),lit-(seconds>=540?1:0));
   }
   assert.equal(await page.textContent('#play'),'Repetir');
   assert.equal(await page.textContent('#chapter'),'Panorama entre os navios');
   const [x,y,z]=await page.evaluate(()=>window.onDeck);
   assert.ok(Math.hypot(x,y-2.065,z)<.001,'Helicóptero centralizado no helideque móvel');
   await page.keyboard.press('Space');await move();
   assert.equal(await page.inputValue('#seek'),'0');
   assert.equal(await page.textContent('#chapter'),'Aproximação');
   await page.keyboard.press('Escape');
   assert.equal(await page.isVisible('#player'),false);
   assert.equal(await page.isVisible('#play'),false);
   await mode('heli');await move('d',43);await move('w',45);await move('q',24);
   await snap('landing');await act();await done();
   await mode('drone');await move('e',27);await move('d',31);await move('w',23);await act();
   await move('s',35);await move('d',62);await move('q',16);await act();
   await move('s',6);await move('a',19);await move('q',37);await act();
   await move('a',75);await move('e',22);await move('w',19);await act();await done();
   await mode('rov');await page.keyboard.press('p');assert.match(await move('q',40),/Pausa/);
   await page.keyboard.press('Space');await move('q',310);await move('w',33);await snap('bottom');await act();
   await move('s',33);await move('e',310);await act();await done();
   require('node:child_process').execFileSync(process.execPath,[__dirname+'/portable.cjs','--tour',html]);
   await page.goto(require('node:url').pathToFileURL(html).href,{timeout:90000});
   assert.equal(await page.textContent('#play'),'Pausar');
   await move("",4);
   assert.equal(await page.textContent("#chapter"),"Aproximação");
   assert.ok(+await page.inputValue('#seek')>0);
   for(const full of [true,false]){
     await page.evaluate(()=>{
       window.fullChange=new Promise(resolve=>{
         const timer=setTimeout(()=>resolve('timeout'),5000);
         document.addEventListener('fullscreenchange',()=>{clearTimeout(timer);resolve(!!document.fullscreenElement)},{once:true});
       });
     });
     await page.keyboard.press('f');
     assert.equal(await page.evaluate(()=>window.fullChange),full);
     assert.equal(await page.textContent('#play'),'Pausar');
   }
   assert.deepEqual(errors,[]);console.log('Portable tour, flight, drone, ROV, pause and recovery OK');
 }finally{await browser.close();fs.unlinkSync(html);fs.rmdirSync(dir)}
})();
