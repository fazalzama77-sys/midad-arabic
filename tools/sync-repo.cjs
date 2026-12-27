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
function validate(){
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'midad-check-'));
 try{
  git('checkout-index','--all','--prefix='+base.replaceAll('\\','/')+'/');
  const run=(...args)=>execFileSync(process.execPath,args,{cwd:base,stdio:'inherit'});
  for(const file of fs.readdirSync(path.join(base,'web')).filter(f=>f.endsWith('.js')))run('--check','web/'+file);
  run('--check','web/engine/listener.mjs');
  run('tools/check.cjs');run('tools/sounds.cjs');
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
 const tree=git('write-tree');
 const changed=git('diff','--cached','--name-only','-z',remote,'--');
 if(!changed&&head===remote){console.log('Already up to date. '+live);return}
 const blocked=changed.split('\0').filter(f=>/(^|\/)(\.env(\..*)?|signing\.txt|id_rsa|id_ed25519|credentials\.json)$|\.(apk|idsig|jks|keystore|pem|key|p12|pfx)$/i.test(f));
 check(!blocked.length,'Keep private files and Android packages out of the repo.\n'+blocked.join('\n'));
 console.log(git('diff','--cached','--stat',remote,'--'));
 console.log('Checking the staged website and lessons...');
 validate();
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
}
try{sync()}catch(e){
 console.error(e.message);
 console.error('Local edits may be staged or committed. Fix the problem and run sync again.');
 process.exitCode=1;
}
