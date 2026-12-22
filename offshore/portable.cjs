// Bundle only the independent mission, with no link back to the main game.
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const html=read('index.html')
  .replace(/<a id="open3d".*?<\/a>/,'<span id="open3d" style="display:none"></span>')
  .replace(/<a id="back".*?<\/a>/,'<span id="back" style="display:none"></span>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>');
fs.writeFileSync(process.argv[2]||path.join(__dirname,'../../Rescue-Flight-Offshore.html'),html);
