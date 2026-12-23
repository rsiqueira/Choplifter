// Sample the real dolly shot at several positions without drawing every frame.
const {chromium}=require(require('os').homedir()+'/.local/share/pesado/playwright/node_modules/playwright-core');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rig-intro-')),file=path.join(dir,'intro.html');
 require('node:child_process').execFileSync(process.execPath,[__dirname+'/portable.cjs','--cover',file]);
 const b=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:960,height:560}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{window.step=0;window.requestAnimationFrame=fn=>{window.frame=fn;return 1}});
  await p.goto(require('node:url').pathToFileURL(file).href,{timeout:90000});
  await p.waitForFunction(()=>window.frame!=null,null,{polling:50});
  await p.evaluate(()=>{const create=window.createHub;window.createHub=opts=>{window.cam=opts.camera;window.render=opts.renderer;return create(opts)};frame(10)});
  await p.waitForFunction(()=>window.cam!=null,null,{polling:50});
  for(const n of [0,18,29,38,48,65]){
    const [xyz,png]=await p.evaluate(n=>{
      const renderer=window.render,draw=renderer.render;
      renderer.render=()=>{};
      while(window.step<n)frame(200+100*window.step++);
      renderer.render=draw;frame(200+100*n);window.step=n+1;
      return [cam.position.toArray(),renderer.domElement.toDataURL().split(',')[1]];
    },n);
    if(n===0)assert.ok(xyz[2]<-60);
    if(n===65)assert.ok(xyz[2]>160);
    if(process.env.PREVIEW)fs.writeFileSync('sunrise-'+n+'.png',Buffer.from(png,'base64'));
  }
  assert.deepEqual(errors,[]);console.log('Live sea and orbit OK');
 }finally{await b.close();fs.unlinkSync(file);fs.rmdirSync(dir)}
})();
