// Build the standalone viewer, including the Three.js license and all geometry.
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const asset=name=>'data:image/'+path.extname(name).slice(1)+';base64,'+fs.readFileSync(path.join(__dirname,name)).toString('base64');
const page=read('index.html')
  .replace(/<a href="\.\.\/index\.html">.*?<\/a>/,'')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>')
  .replace("'tank.mp3'",()=>"'data:audio/mpeg;base64,"+fs.readFileSync(path.join(__dirname,'tank.mp3')).toString('base64')+"'")
  .replace('</html>',()=>'<!--\n'+read('vendor/LICENSE')+'\n-->\n</html>');
const tour=process.argv.includes('--tour');
const cover=process.argv.includes('--cover');
const output=process.argv.slice(2).find(arg=>!arg.startsWith('--'));
if(cover&&tour)throw Error('Choose either --cover or --tour');
const filename=cover?'Plataforma.html':tour?'Passeio-Rig-02.html':'Rig-02-3D.html';
fs.writeFileSync(output||path.join(__dirname,'../../..',filename),
  cover?page.replace('<html ','<html data-cover ')
    .replace('Rig 02 · Rescue Flight Offshore 3D','Rig 02 · Passeio 3D pela plataforma')
    .replace('</nav>', '</nav><div id="credit">Criado por <a href="https://www.linkedin.com/in/rodrigosiqueira/" target="_blank" rel="noopener noreferrer"><b>Rodrigo Siqueira</b></a> - <a href="https://www.inbot.com.br/" target="_blank" rel="noopener noreferrer"><b>InBot</b></a></div>')
    .replace('<canvas></canvas>', '<canvas></canvas><div id="poster" aria-hidden="true"></div>')
    .replace('<script>',()=>['cctv-0.webp','cctv-1.webp']
      .map(name=>`<img hidden alt="" data-baked="${path.parse(name).name}" src="${asset(name)}">`).join('')+'<script>')
    .replace('<div id="error">Preparando o modelo 3D…</div>', '<div id="error" role="alert" hidden></div>')
    .replace('▶ Passeio automático','Iniciar passeio')
    .replace('</nav>', `</nav><script>
      for(const id of ['tour','twin','explore','ia','training'])document.getElementById(id).onclick=function(){
        if(document.querySelector('nav button:disabled,#explore:disabled'))return;
        if(id==='tour')document.getElementById('starting').hidden=false;
        this.disabled=true;
        this.textContent=new URLSearchParams(location.search).get('lang')==='en'?'Loading 3D…':'Carregando 3D…';
      };
    </script>`):tour?page.replace('<html ','<html data-tour '):page);
