import {cp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
const pages=['navigation','vpn','nfc','display','hash'];await rm('dist',{recursive:true,force:true});await mkdir('dist/src/vendor',{recursive:true});await cp('src','dist/src',{recursive:true});await cp('assets','dist/assets',{recursive:true});for(const file of ['manifest.webmanifest','index.html'])await cp(file,'dist/'+file);await writeFile('dist/.nojekyll','');
const template=await readFile('index.html','utf8');for(const page of pages){await mkdir('dist/'+page,{recursive:true});await writeFile(`dist/${page}/index.html`,template.replace('data-page="home"','data-page="'+page+'"').replaceAll('./assets/','../assets/').replaceAll('./src/','../src/').replace('./manifest.webmanifest','../manifest.webmanifest'))}
export {pages};
