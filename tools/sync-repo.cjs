'use strict';
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const root=path.resolve(__dirname,'..');
process.chdir(root);
const expected='https://github.com/fazalzama77-sys/midad-arabic.git';
const live='https://fazalzama77-sys.github.io/midad-arabic/';
function git(...args){
 return execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','inherit']}).trimEnd();
}
function check(ok,message){if(!ok)throw new Error(message)}
function preflight(){
 check(git('rev-parse','--show-prefix')==='' && git('branch','--show-current')==='main','Open the Midad folder on the main branch.');
 for(const flag of [[],['--push']]){
  check(git('remote','get-url',...flag,'--all','origin')===expected,'Unexpected GitHub destination. Check origin.');
 }
 for(const op of ['MERGE_HEAD','CHERRY_PICK_HEAD','REVERT_HEAD','rebase-merge','rebase-apply','sequencer','index.lock']){
  check(!fs.existsSync(git('rev-parse','--git-path',op)),'Another Git operation is pending. Finish it first.');
 }
 check(!git('ls-files','-u'),'Resolve Git conflicts first.');
}
const record='tools/android-release.json',manifest='android/AndroidManifest.xml';
function inputs(){
 const files=git('ls-files','-s','-z','--','android','web/icon192.png','web/engine','tools/build.ps1');
 return Object.fromEntries(files.split('\0').filter(Boolean).map(line=>{
  const [meta,file]=line.split('\t');
  return [file,meta.split(' ')[1]];
 }).filter(([name])=>!['web/engine/LICENSE','web/engine/listener.mjs'].includes(name)));
}
function apkPath(version){return path.join(root,'Midad-'+version+'.apk')}
function report(info,required){
 const file=apkPath(info.version);
 console.log('\n======== ANDROID ========');
 console.log(required?'INSTALL UPDATE: YES, if your phone has an older version.':'NEW APK REQUIRED: NO. No Android changes in this sync.');
 console.log('Latest version: '+info.version+'. Check Settings > Apps > Midad on your phone.');
 console.log('Already on this version? No installation needed.');
 if(fs.existsSync(file))console.log('If older, install over the existing app: '+file);
 else console.log('APK missing locally. Restore the signed file or run tools/build.ps1.');
}
function buildAndroid(base,previous,tree){
 const file=path.join(base,manifest);
 let xml=fs.readFileSync(file,'utf8');
 const name=/android:versionName="(\d+\.\d+\.\d+)"/,num=/android:versionCode="(\d+)"/;
 check(name.test(xml)&&num.test(xml),'Expected Android versionName and versionCode.');
 let version=xml.match(name)[1];
 const code=Math.max(previous.code+1,Number(xml.match(num)[1]));
 function bump(v){return v.replace(/\d+$/,n=>String(Number(n)+1))}
 if(version.localeCompare(previous.version,'en',{numeric:true})<=0)version=bump(previous.version);
 while(fs.existsSync(apkPath(version)))version=bump(version);
 xml=xml.replace(name,'android:versionName="'+version+'"').replace(num,'android:versionCode="'+code+'"');
 fs.writeFileSync(file,xml);
 console.log('Building and verifying Midad '+version+' before publishing...');
 execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',path.join(base,'tools/build.ps1')],{cwd:base,stdio:'inherit'});
 check(tree===git('write-tree')&&!git('diff','--name-only'),'Project changed during build. Run sync again.');
 const dest=apkPath(version);
 fs.copyFileSync(path.join(base,path.basename(dest)),dest,fs.constants.COPYFILE_EXCL);
 fs.writeFileSync(manifest,xml);
 git('add','--',manifest);
 const next={version,code,inputs:inputs()};
 fs.writeFileSync(record,JSON.stringify(next,null,2)+'\n');
 git('add','--',record);
 return next;
}
function validate(afterChecks){
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'midad-check-'));
 try{
  git('checkout-index','--all','--prefix='+base.replaceAll('\\','/')+'/');
  const run=(...args)=>execFileSync(process.execPath,args,{cwd:base,stdio:'inherit'});
  for(const file of fs.readdirSync(path.join(base,'web')).filter(f=>f.endsWith('.js')))run('--check','web/'+file);
  run('--check','web/engine/listener.mjs');
  run('tools/check.cjs');run('tools/sounds.cjs');
  afterChecks(base);
 }finally{
  fs.rmSync(base,{recursive:true,force:true});
 }
}
function sync(){
 preflight();
 console.log('Checking GitHub for newer changes...');
 git('fetch','--no-tags','origin','refs/heads/main');
 const remote=git('rev-parse','FETCH_HEAD'),head=git('rev-parse','HEAD');
 check(git('merge-base',head,remote)===remote,'GitHub has newer changes. Reconcile them locally before syncing.');
 const deleted=git('ls-files','--deleted');
 check(!deleted,'Review these missing files first. Restore them or stage intentional removals in Git.\n'+deleted);
 git('add','--all','--','.');
 let tree=git('write-tree');
 let info=JSON.parse(git('show',':'+record));
 const now=inputs();
 const reasons=[...new Set([...Object.keys(now),...Object.keys(info.inputs)])].filter(f=>now[f]!==info.inputs[f]);
 const prior=git('ls-tree',remote,'--',record)?JSON.parse(git('show',remote+':'+record)):info;
 const required=reasons.length>0||prior.code<info.code;
 const changed=git('diff','--cached','--name-only','-z',remote,'--');
 if(!changed&&head===remote&&!required){console.log('Already up to date. '+live);return report(info,false)}
 const blocked=changed.split('\0').filter(f=>/(^|\/)(\.env(\..*)?|signing\.txt|id_rsa|id_ed25519|credentials\.json)$|\.(apk|idsig|jks|keystore|pem|key|p12|pfx)$/i.test(f));
 check(!blocked.length,'Keep private files and Android packages out of the repo.\n'+blocked.join('\n'));
 console.log(git('diff','--cached','--stat',remote,'--'));
 console.log('Checking the staged website and lessons...');
 if(reasons.length)console.log('Android update required by: '+reasons.join(', '));
 validate(base=>{
  if(reasons.length){
   info=buildAndroid(base,info,tree);
   tree=git('write-tree');
   console.log('Signed update ready: '+apkPath(info.version));
  }
 });
 preflight();
 check(head===git('rev-parse','HEAD')&&tree===git('write-tree')&&!git('diff','--name-only')&&!git('ls-files','--others','--exclude-standard'),'Files changed during checks. Run sync again.');
 if(tree!==git('rev-parse','HEAD^{tree}')){
  console.log(git('commit','-m','Update Midad '+new Date().toISOString().slice(0,16).replace('T',' ')+' UTC'));
 }
 check(tree===git('rev-parse','HEAD^{tree}'),'Commit contents changed during validation.');
 const release=git('rev-parse','HEAD');
 git('push','origin',release+':refs/heads/main');
 check(git('ls-remote','origin','refs/heads/main').split(/\s/)[0]===release,'Could not confirm the remote commit. Run sync again.');
 console.log('GitHub confirmed '+release.slice(0,8)+'. Pages deployment runs separately.\n'+live+'\nhttps://github.com/fazalzama77-sys/midad-arabic/actions');
 report(info,required);
}
try{sync()}catch(e){
 console.error(e.message);
 console.error('Local edits may be staged or committed. Fix the problem and run sync again.');
 process.exitCode=1;
}
