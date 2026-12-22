const {chromium}=require(require('os').homedir()+'/.local/share/pesado/playwright/node_modules/playwright-core');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1040,height:640}});
 const errors=[];
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.addInitScript(()=>{window.requestAnimationFrame=fn=>{window.frame=fn;return 1}});
 await p.goto(pathToFileURL(__dirname+'/index.html').href);

 for(const id of process.argv.length>2?process.argv.slice(2):['hull','rig','water']){
 const png=await p.evaluate(id=>{const [mode,time]=id.split('-');document.getElementById(mode==='route'?'tour':mode).click();
 if(mode==='route')document.getElementById('route').click();
 if(time){const seek=document.getElementById('seek');seek.value=time;seek.dispatchEvent(new Event('input'))}
 window.frame(1200);if(mode==='tour')return document.querySelector('canvas').toDataURL().split(',')[1]},id);
 if(id.startsWith('tour-'))require('node:fs').writeFileSync('preview-'+id+'.png',Buffer.from(png,'base64'));
 else await p.screenshot({timeout:90000,path:'preview-'+id+'.png'});
 }
 if(errors.length)throw Error(errors.join('\n'));console.log('WebGL OK',process.argv.slice(2));
 }finally{await browser.close()}
})();
