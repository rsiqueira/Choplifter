const {chromium}=require(require('os').homedir()+'/.local/share/pesado/playwright/node_modules/playwright-core');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1280,height:760}});
 const errors=[];
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.goto(pathToFileURL(__dirname+'/index.html').href);
 await p.waitForFunction(()=>document.getElementById('error').hidden,null,{timeout:12000}).catch(()=>{throw Error(errors.join('\n'))});
 for(const id of process.argv.slice(2)){
 await p.click('#'+id);await p.waitForTimeout(500);
 await p.screenshot({path:'preview-'+id+'.png'});
 }
 if(errors.length)throw Error(errors.join('\n'));console.log('WebGL OK',process.argv.slice(2));
 }finally{await browser.close()}
})();
