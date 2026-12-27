const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),assert=require('assert');
let revision=1;
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=url.pathname.replace(/^\/midad-arabic\//,'')||'index.html';
 if(!/^[\w./-]+$/.test(file)||file.includes('..')||!fs.existsSync('web/'+file)){res.writeHead(404).end();return}
 const mime={js:'application/javascript',mjs:'application/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml'}[file.split('.').pop()];
 if(mime)res.setHeader('Content-Type',mime+';charset=utf-8');
 if(file==='sw.js')res.end(fs.readFileSync('web/'+file,'utf8').replace('__REVISION__',revision));
 else if(file==='index.html')res.end(fs.readFileSync('web/'+file,'utf8').replace('<body>','<body data-release="'+revision+'">'));
 else fs.createReadStream('web/'+file).pipe(res)
});
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const p=await b.newPage({userAgent:'Mozilla/5.0 MidadAndroid/1.1',viewport:{width:360,height:800}});
 await p.goto('http://127.0.0.1:'+server.address().port+'/midad-arabic/');
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 for(let width of [320,390,760,1080]){
  await p.setViewportSize({width,height:820});
  assert(await p.evaluate(()=>getComputedStyle(document.querySelector('nav')).position==='fixed'&&document.querySelector('nav').getBoundingClientRect().bottom===innerHeight))
 }
 await p.evaluate(()=>{go(3);library=1;render();settings();midadBack();midadBack();midadBack()});
 assert(await p.evaluate(()=>tab===0&&!dialog.open));
 await p.evaluate(()=>{start(0);jump(1);bookmark(1,document.querySelector('.card button'));});
 revision=2;
 await p.evaluate(()=>dispatchEvent(new Event('focus')));
 await p.waitForSelector('body[data-release="2"]',{timeout:12000});
 await p.waitForFunction(()=>typeof pos!=='undefined'&&pos===1&&S.saved.includes(1));
 console.log('Live upgrade, reading position, bookmarks, native back handler and bottom tabs passed')
 }finally{server.close();await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
