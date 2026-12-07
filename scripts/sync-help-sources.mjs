import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';

const folder=new URL('../data/',import.meta.url);
const dest=new URL('help-sources.json',folder), temp=new URL('help-sources.json.tmp',folder);
const base='https://raw.githubusercontent.com/fafa888uk/LilaShift-3.0/main/docs/';
// Do not mirror arbitrary document bodies. These reviewed, literal markers only
// corroborate a small set of safe public support facts; edits fail closed.
const approved=[
 {file:'INSTALL_ZH-CN.md',heading:'第 4 步：验证 SHA256',marker:'SHA-256 是文件的「指纹」',title:'校验文件',target:'#install',summary:'安装前请根据所选版本核对 SHA-256；摘要不一致时停止安装。'},
 {file:'INSTALL_ZH-CN.md',heading:'第 12 步：证书过期后的处理',marker:'覆盖刷新而不是卸载重装',title:'证书到期',target:'#troubleshoot',summary:'按可信签名工具流程处理证书；在条件允许时先保留数据与备份，避免反复卸载重装。'},
 {file:'FAQ_ZH-CN.md',heading:'证书过期了怎么办？',marker:'过期前先导出配置备份',title:'备份提醒',target:'#recovery',summary:'提前导出配置备份，避免等应用无法打开后再寻找容器内的数据。'}
];
const now=()=>new Date().toISOString();
async function get(file){
 for(let i=0;i<2;i++){
  try{
   const r=await fetch(base+file,{signal:AbortSignal.timeout(12000),redirect:'error'});
   if(!r.ok)throw Error('HTTP '+r.status);
   const t=await r.text();
   if(t.length>180000)throw Error('unexpected doc length');
   return t;
  }catch{}
 }
 const r=spawnSync(process.platform==='win32'?'curl.exe':'curl',['-fsS','--max-time','15','--max-filesize','180000',base+file],{encoding:'utf8',windowsHide:true});
 if(r.status!==0||!r.stdout)throw Error('public documentation unavailable');
 return r.stdout;
}
const block=(s,h)=>{
 const lines=s.split(/\r?\n/);
 const idx=lines.findIndex(line=>line.replace(/^#{1,6}\s+/, '').trim()===h&&/^#{1,6}\s/.test(line));
 if(idx<0)return '';
 let end=idx+1;while(end<lines.length&&!/^#{1,6}\s/.test(lines[end]))end++;
 return lines.slice(idx+1,end).join('\n');
};
let current;
try{
 const files=new Map(await Promise.all([...new Set(approved.map(r=>r.file))].map(async f=>[f,await get(f)])));
 const items=approved.map(({file,heading,marker,title,target,summary})=>{
   const raw=files.get(file);
   if(!block(raw,heading).includes(marker))throw Error('a reviewed documentation marker changed');
   return {file,title,target,summary,sha256:createHash('sha256').update(raw).digest('hex')};
 });
 current={state:'verified',lastSuccess:now(),lastAttempt:now(),items};
}catch(error){
 const previous=JSON.parse(await readFile(dest,'utf8'));
 current={...previous,state:'stale',lastAttempt:now()};
 console.error('Help kept the previous approved excerpt set:',error.message);
}
await mkdir(folder,{recursive:true});
await writeFile(temp,JSON.stringify(current,null,2)+'\n');
await rename(temp,dest);
console.log('Help excerpts: '+current.state+' / '+current.items.length+' reviewed items.');
