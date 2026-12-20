const fs=require('fs'),path=require('path');const root=__dirname;
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
let html=read('source/atlas.html').replace('<!--STYLE-->','<style>'+read('source/atlas.css')+'</style>');
html=html.replace(/src="(before\/[^"]+\.webp)"/g,(_,p)=>'src="data:image/webp;base64,'+fs.readFileSync(path.join(root,p)).toString('base64')+'"');
const sources=['source/geometry.js','source/demo-data.js','recovered/renderFingerprint.original.js','source/atlas.js'];
html=html.replace('<!--SCRIPTS-->',sources.map(p=>'<script>\n'+read(p).replace(/<\/script/gi,'<\\/script')+'\n</script>').join('\n'));
fs.writeFileSync(path.join(root,'index.html'),html);
console.log('Offline self-contained index.html built');
