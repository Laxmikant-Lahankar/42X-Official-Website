// node render.mjs still <w> <h> <n> T1,T2..  |  node render.mjs film <w> <h> <n> <framesPerLeg> <outdir>
import p from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';
const [,,mode,w,h,n,a,out,kind='']=process.argv;const root=process.cwd();
const ty={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':ty[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0,'127.0.0.1');
const b=await p.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:600000,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
const g=await b.newPage();g.on('console',m=>console.log('>',m.text().slice(0,900)));g.on('pageerror',e=>console.log('ERR',e.message));
await g.goto(`http://127.0.0.1:${srv.address().port}/?w=${w}&h=${h}&n=${n}&scene=${process.env.SCENE||''}&mode=${mode==='still'?out||'':kind}`);await g.waitForFunction('window.ready',{timeout:120000});
console.log(JSON.stringify(await g.evaluate('stats')));
const shot=async(T,f,q)=>fs.writeFileSync(f,Buffer.from(await g.evaluate((T,q)=>grab(T,q),T,q),'base64'));
let t0=Date.now();
if(mode==='still'){fs.mkdirSync('stills',{recursive:true});for(const T of a.split(','))await shot(+T,`stills/${+h>+w?'p':'d'}${out||''}_${T}.jpg`,.92);console.log('ms/frame',(Date.now()-t0)/a.split(',').length);}
else if(mode==='intro'){const F=+a;fs.mkdirSync(out,{recursive:true});for(let i=0;i<=F;i++){const f=`${out}/${String(i).padStart(5,'0')}.jpg`;if(!fs.existsSync(f))await shot(i/F-1,f,.98);}}
else{const F=+a;fs.mkdirSync(out,{recursive:true});for(let i=0;i<=7*F;i++){const f=`${out}/${String(i).padStart(5,'0')}.jpg`;if(fs.existsSync(f))continue;await shot(i/F,f,.98);if(i%50===0)console.log(i,'/',7*F,Math.round((Date.now()-t0)/1000)+'s');}}
try{await b.close()}catch(e){console.log("close:",e.message)}srv.close();process.exit(0);
