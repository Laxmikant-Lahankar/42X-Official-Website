import p from 'puppeteer-core';import fs from 'fs';
const url=process.argv[2];fs.rmSync('qc',{recursive:true,force:true});fs.mkdirSync('qc');const W=ms=>new Promise(r=>setTimeout(r,ms));
const b=await p.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist']});
const cfg={desk:{width:1440,height:900},lap:{width:1280,height:640},phone:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2},tiny:{width:360,height:640,isMobile:true,hasTouch:true,deviceScaleFactor:2},reduce:{width:1440,height:900}};
for(const[k,v]of Object.entries(cfg)){if(process.argv[3]&&!process.argv[3].split(',').includes(k))continue;const g=await b.newPage();await g.setViewport(v);if(k==='reduce')await g.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await g.evaluateOnNewDocument(()=>localStorage.setItem('42x_consent',JSON.stringify({v:1,analytics:false,marketing:false})));
 g.on('pageerror',e=>console.log(k,'ERR',e.message));g.on('console',m=>m.type()==='error'&&console.log(k,'console',m.text().slice(0,160)));g.on('response',r=>{if(r.status()>=400)console.log(k,r.status(),r.url())});
 await g.goto(url,{waitUntil:'domcontentloaded'});await W(1200);await g.screenshot({path:`qc/${k}_load.jpg`,type:'jpeg',quality:80});await W(5000);
 const info=await g.evaluate(()=>{const s=document.querySelector('[class*=walk]');const r=s.getBoundingClientRect();return {top:r.top+scrollY,h:r.height,hx:document.documentElement.scrollWidth-innerWidth}});console.log(k,JSON.stringify(info));
 const span=info.h-v.height;
 for(const q of(k==='reduce'?[0]:[0,.5,1.5,2.5,3.5,4.5,5.5,6.5,7])){await g.evaluate(y=>scrollTo({top:y,behavior:'instant'}),q===0?0:info.top+q/7*span);await W(1700);
  const s=await g.evaluate(()=>{const V=innerHeight;const on=document.querySelector('video[data-on]');return {vid:on?on.currentTime.toFixed(2)+'/'+(on.duration||0).toFixed(2):'none',panels:[...document.querySelectorAll('[class*=panel]')].filter(e=>+getComputedStyle(e).opacity>.4).map(e=>{const c=[...e.querySelectorAll('h1,h2,p,a')].map(x=>x.getBoundingClientRect());const t=Math.min(...c.map(r=>r.top)),b=Math.max(...c.map(r=>r.bottom));return Math.round(t)+'-'+Math.round(b)+(b>V||t<0?' OVERFLOW':'')})}});
  console.log(k,q,JSON.stringify(s));await g.screenshot({path:`qc/${k}_${q}.jpg`,type:'jpeg',quality:80});}
 if(k!=='reduce'){await g.evaluate(y=>scrollTo({top:y,behavior:'instant'}),info.top+info.h-40);await W(1200);}
 await g.screenshot({path:`qc/${k}_after.jpg`,type:'jpeg',quality:80});if(k==='reduce')await g.screenshot({path:'qc/reduce_full.jpg',type:'jpeg',quality:70,clip:{x:0,y:0,width:1440,height:1900}});await g.close();}
process.exit(0);
