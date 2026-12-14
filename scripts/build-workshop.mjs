// Run with Node 22+ and sharp installed. The web and print layouts share the same drawing code.
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {proof,artName} from '../exhibit/workshop.js';
const sharp=createRequire(import.meta.url)('sharp');
const asset=p=>new URL('../exhibit/assets/'+p,import.meta.url);
for(const name of ['process-bitmap',artName('03'),artName('04')]){
  await sharp(readFileSync(asset('stages/'+name+'.png'))).webp({quality:93,effort:6,smartSubsample:true}).toFile(fileURLToPath(asset('stages/'+name+'.webp')));
}
for(const id of ['03','04']){
  const uri='data:image/webp;base64,'+readFileSync(asset('stages/'+artName(id)+'.webp')).toString('base64');
  for(const mobile of [false,true]){
    writeFileSync(asset('plates/'+(mobile?'mobile/':'')+id+'.svg'),proof(id,mobile,uri)+'\n');
  }
}
