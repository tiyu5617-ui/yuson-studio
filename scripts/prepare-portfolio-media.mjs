import {createRequire} from 'node:module';
import {mkdir,stat,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const sharp=require('../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp');
const output=new URL('../public/projects/c15-display/',import.meta.url);
await mkdir(output,{recursive:true});
let before=0,after=0;
for(let number=1;number<=14;number++){
  const name=`eufy-11-${String(number).padStart(2,'0')}`;
  const input=new URL(`../public/projects/${name}.png`,import.meta.url);
  const target=new URL(`${name}.webp`,output);
  await sharp(fileURLToPath(input)).resize({width:2200,height:2200,fit:'inside',withoutEnlargement:true}).webp({quality:90,effort:5}).toFile(fileURLToPath(target));
  before+=(await stat(input)).size;after+=(await stat(target)).size;
}
console.log(`C15: 14 originals preserved; display copies ${(before/1048576).toFixed(1)} → ${(after/1048576).toFixed(1)} MiB`);
const movaOutput=new URL('../public/projects/mova-display/',import.meta.url);
await mkdir(movaOutput,{recursive:true});
let movaBefore=0,movaAfter=0;
for(const file of (await readdir(new URL('../public/projects/',import.meta.url))).filter(name=>/^mova-\d+-.*\.png$/.test(name))){
  const input=new URL(`../public/projects/${file}`,import.meta.url),target=new URL(file.replace('.png','.webp'),movaOutput);
  await sharp(fileURLToPath(input)).resize({width:2400,height:2400,fit:'inside',withoutEnlargement:true}).webp({quality:90,effort:5}).toFile(fileURLToPath(target));
  movaBefore+=(await stat(input)).size;movaAfter+=(await stat(target)).size;
}
console.log(`MOVA: 9 originals preserved; display copies ${(movaBefore/1048576).toFixed(1)} → ${(movaAfter/1048576).toFixed(1)} MiB`);
