// Compare the same camera poses with a reference, sea, geometry or full cover.
// The benchmark only modifies a disposable copy of the standalone viewer.
const {chromium}=require(require('os').homedir()+'/.local/share/pesado/playwright/node_modules/playwright-core');
const fs=require('node:fs'),path=require('node:path');
const dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'opening-'));
const file=path.join(dir,'index.html');
require('child_process').execFileSync(process.execPath,[__dirname+'/portable.cjs','--cover',file]);
const source=fs.readFileSync(file,'utf8');
function variant(mode){
  const sea=mode==='sea'||mode==='full'||mode==='orbit';
  const minimal=mode==='reference'||mode==='sea';
  const timing=`
    if(!window.framesAt){window.framesAt=[];seaTick=0;openingSeconds=0}
    window.framesAt.push(performance.now());
    now=100*Math.min(65,framesAt.length)+Math.max(0,framesAt.at(-1)-(framesAt[64]??framesAt.at(-1)));`;
  let html=sea?source:source.replace('const updateSea=buildSea(T,sea);','const updateSea=()=>{};');
  if(['rig','ships','other','basic','noFlare'].includes(mode)){
    html=html.replace('  if(cover)interior.visible=',`
      if('${mode}'==='ships'){rig.visible=hull.visible=lines.visible=false}
      if('${mode}'==='rig'||'${mode}'==='other'){
        sea.children.forEach(o=>o.visible=false);
        if('${mode}'==='rig')hull.visible=lines.visible=false;
        else rig.visible=false;
      }
      if('${mode}'==='basic'||'${mode}'==='noFlare')rig.traverse(o=>{
        if(o.material?.isShaderMaterial)o.visible=false;
        if('${mode}'==='basic'&&o.isMesh&&!o.isInstancedMesh)o.visible=false;
      });
      if(framesAt.length===60){
        const groups={};
        scene.traverseVisible(o=>{
          if(!o.isMesh)return;
          const g=o.geometry,k=g.type;
          groups[k]=(groups[k]||0)+(o.count||1)*(g.index||g.attributes.position).count/3;
        });
        console.log(JSON.stringify(groups));
      }
      if(cover)interior.visible=`);
  }
  if(!minimal)return html.replace('function draw(now){\n  requestAnimationFrame(draw);',
    'function draw(now){\n  requestAnimationFrame(draw);'+timing);
  const start=html.indexOf('function seaFrame(now)');
  return html.slice(0,start)+`
    const marker=new T.Mesh(new T.BoxGeometry(20,20,20),new T.MeshBasicMaterial({color:0xff9100}));
    marker.position.set(65,48,-130);
    scene.add(marker);
    renderer.setSize(innerWidth,innerHeight);
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    requestAnimationFrame(function tick(now){
      requestAnimationFrame(tick);
      ${timing}
      updateSea(coverSeconds(now));
      horizon((window.framesAt.length-1)/64);
      renderer.render(scene,camera);
    });
    })();
  `+html.slice(html.indexOf('</script>',start));
}
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  for(const mode of process.argv.length>2?process.argv.slice(2):['reference','sea','geometry','full']){
    fs.writeFileSync(file,variant(mode));
    const p=await browser.newPage({viewport:{width:640,height:360}});
    p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='log')console.log(m.text())});
    await p.goto(require('url').pathToFileURL(file).href);
    const n=mode==='orbit'?193:65;
    await p.waitForFunction(n=>window.framesAt?.length>=n,n,{timeout:300000});
    if(mode==='orbit')console.log('orbit',await p.evaluate(()=>{
      const spans=framesAt.slice(65,193).map((t,i)=>t-framesAt[i+64]).sort((a,b)=>a-b);
      return JSON.stringify({median:Math.round(spans[63]),p95:Math.round(spans[121]),
        max:Math.round(spans[127]),over150:spans.filter(d=>d>150).length});
    }));
    console.log(mode==='orbit'?'flight':mode,await p.evaluate(()=>{
      const spans=framesAt.slice(1,65).map((t,i)=>t-framesAt[i]).sort((a,b)=>a-b);
      return JSON.stringify({start:Math.round(framesAt[0]),median:Math.round(spans[31]),
        p95:Math.round(spans[60]),max:Math.round(spans[63]),over150:spans.filter(d=>d>150).length});
    }));
    await p.close();
  }
 }finally{await browser.close();fs.unlinkSync(file);fs.rmdirSync(dir)}
})();
