// Build the standalone viewer, including the Three.js license and all geometry.
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const page=read('index.html')
  .replace(/<a href="\.\.\/index\.html">.*?<\/a>/,'')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>')
  .replace('</html>',()=>'<!--\n'+read('vendor/LICENSE')+'\n-->\n</html>');
fs.writeFileSync(process.argv[2]||path.join(__dirname,'../../../Rig-02-3D.html'),page);
