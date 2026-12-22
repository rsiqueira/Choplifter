// Build the standalone viewer, including the Three.js license and all geometry.
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const page=read('index.html')
  .replace(/<a href="\.\.\/index\.html">.*?<\/a>/,'')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>')
  .replace('</html>',()=>'<!--\n'+read('vendor/LICENSE')+'\n-->\n</html>');
const tour=process.argv.includes('--tour');
const cover=process.argv.includes('--cover');
const output=process.argv.slice(2).find(arg=>!arg.startsWith('--'));
if(cover&&tour)throw Error('Choose either --cover or --tour');
const filename=cover?'Plataforma.html':tour?'Passeio-Rig-02.html':'Rig-02-3D.html';
fs.writeFileSync(output||path.join(__dirname,'../../..',filename),
  cover?page.replace('<html ','<html data-cover ')
    .replace('Rig 02 · Rescue Flight Offshore 3D','Rig 02 · Passeio 3D pela plataforma')
    .replace('</nav>', '</nav><a id="credit" href="https://www.linkedin.com/in/rodrigosiqueira/" target="_blank" rel="noopener noreferrer" aria-label="Criado por Rodrigo Siqueira · LinkedIn">Criado por <b>Rodrigo Siqueira</b> ↗</a>')
    .replace('▶ Passeio automático','Iniciar passeio'):tour?page.replace('<html ','<html data-tour '):page);
