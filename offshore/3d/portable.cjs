// Build the standalone viewer, including the Three.js license and all geometry.
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const page=read('index.html')
  .replace(/<a href="\.\.\/index\.html">.*?<\/a>/,'')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>')
  .replace('</html>',()=>'<!--\n'+read('vendor/LICENSE')+'\n-->\n</html>');
const tour=process.argv.includes('--tour');
const output=process.argv.slice(2).find(arg=>arg!=='--tour');
const filename=tour?'Passeio-Rig-02.html':'Rig-02-3D.html';
fs.writeFileSync(output||path.join(__dirname,'../../..',filename),
  tour?page.replace('<html ','<html data-tour '):page);
