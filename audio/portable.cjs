// Generate a single offline audition file, without the game.
const fs=require('node:fs');
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8');
const page=read('index.html')
  .replace(/<a href="\.\.\/index\.html">[^<]*<\/a>/,'')
  .replace(/<script src="(radio.js|sons.js|mix.js)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>');
fs.writeFileSync(process.argv[2] || 'resgate.html',page);
