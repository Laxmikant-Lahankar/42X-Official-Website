import p from 'puppeteer-core';import fs from 'fs';
const url=process.argv[2];fs.mkdirSync('qa',{recursive:true});
const b=await p.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist']});
const cfg={desk:{width:1440,height:900},small:{width:1280,height:620},phone:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2},tiny:{width:360,height:640,isMobile:true,hasTouch:true,deviceScaleFactor:2},reduce:{width:1440,height:900}};
for(const[k,v]of Object.entries(cfg)){if(process.argv[3]&&!process.argv[3].includes(k))continue;const g=await b.newPage();await g.setViewport(v);if(k==='reduce')await g.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 g.on('pageerror',e=>console.log(k,'ERR',e.message));g.on('response',r=>{if(r.status()>=400)console.log(k,r.status(),r.url())});
 await g.goto(url,{waitUntil:'networkidle0'});
 const H=v.height;for(const q of[0,.5,1.5,2.5,3.5,4.5,5.5,6.5,7]){await g.evaluate(y=>scrollTo({top:y,behavior:'instant'}),q*2*H);await new Promise(r=>setTimeout(r,1500));
  const s=await g.evaluate(()=>{const c=[...document.querySelectorAll('.sw-copy')].filter(c=>+c.style.opacity>.4);const V=innerHeight;const pb=document.querySelector('.bp').getBoundingClientRect();
   const o=c.map(c=>{const ks=[...c.children].map(x=>x.getBoundingClientRect()).filter(r=>r.height);const t=Math.min(...ks.map(r=>r.top)),b=Math.max(...ks.map(r=>r.bottom)),r=Math.max(...ks.map(r=>r.right));return [Math.round(t),Math.round(b),(t<0||b>V)?'OVERFLOW':'',(r>pb.left&&b>pb.top&&t<pb.bottom)?'HITS-PANEL':''].join(' ')});
   const vis=[...document.querySelectorAll('.sw-scene')].filter(s=>+s.style.opacity>.5).map(s=>{const v=s.querySelector('video');return v?v.currentTime.toFixed(2)+'/'+v.duration.toFixed(2):'still'});
   return {copy:o,vis,count:document.getElementById('bp-count').textContent,hx:document.documentElement.scrollWidth-innerWidth}});
  console.log(k,q,JSON.stringify(s));await g.screenshot({path:`qa/${k}_${q}.jpg`,type:'jpeg',quality:80});}
 await g.evaluate(()=>document.getElementById('blueprint').scrollIntoView({behavior:'instant'}));await new Promise(r=>setTimeout(r,600));await g.screenshot({path:`qa/${k}_after.jpg`,type:'jpeg',quality:80});await g.close();}
try{await b.close()}catch(e){console.log("close:",e.message)}process.exit(0);
