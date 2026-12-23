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
  await p.addInitScript(()=>{
    window.step=0;window.ticks=[];
    window.requestAnimationFrame=fn=>{window.frame=fn;return 1};
  });
  await p.goto(require('node:url').pathToFileURL(file).href,{timeout:90000});
  await p.waitForFunction(()=>window.frame!=null,null,{polling:50});
  await p.evaluate(()=>{
    const create=window.createHub;
    window.createHub=opts=>{window.cam=opts.camera;window.render=opts.renderer;return create(opts)};
    window.start=performance.now()+100;
    const original=THREE.Mesh.prototype.onBeforeRender;
    THREE.Mesh.prototype.onBeforeRender=function(...args){
      if(this.material.uniforms?.waves)ticks.push(this.material.uniforms.t.value);
      original.apply(this,args);
    };
  });
  for(let i=0;i<24;i++){
    const ready=await p.evaluate(i=>{
      if(window.cam)return true;
      if(window.frame){const next=frame;window.frame=null;next(start+i*100)}
      return false;
    },i);
    if(ready)break;
    await p.waitForFunction(()=>window.frame!=null,null,{polling:30});
  }
  const times=await p.evaluate(()=>ticks);
  assert.ok(times.length>=6);
  for(let i=1;i<times.length;i++)assert.ok(times[i]>times[i-1]&&times[i]-times[i-1]<.067);
  for(const n of [0,18,29,38,48,65]){
    const [xyz,png]=await p.evaluate(n=>{
      const renderer=window.render,draw=renderer.render;
      renderer.render=()=>{};
      while(window.step<n)frame(start+3000+100*window.step++);
      renderer.render=draw;frame(start+3000+100*n);window.step=n+1;
      return [cam.position.toArray(),renderer.domElement.toDataURL().split(',')[1]];
    },n);
    if(n===0)assert.ok(xyz[2]<-60);
    if(n===65)assert.ok(xyz[2]>160);
    if(process.env.PREVIEW)fs.writeFileSync('sunrise-'+n+'.png',Buffer.from(png,'base64'));
  }
  assert.deepEqual(errors,[]);console.log('Live sea and orbit OK');
 }finally{await b.close();fs.unlinkSync(file);fs.rmdirSync(dir)}
})();
