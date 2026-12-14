import p from 'puppeteer-core';
const b=await p.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11']});const g=await b.newPage();const W=ms=>new Promise(r=>setTimeout(r,ms));
g.on('pageerror',e=>console.log('ERR',e.message));
for(const v of[{width:1440,height:900},{width:390,height:844,isMobile:true,hasTouch:true}]){await g.setViewport(v);await g.goto('http://localhost:3125/learn/sap-ewm-warehouse',{waitUntil:'networkidle0'});
 if(v.width>900)for(const i of[3,0]){await g.evaluate(i=>document.querySelectorAll('#bp-list button')[i].click(),i);await W(2500);console.log('bar',i,await g.evaluate(()=>[scrollY,[...document.querySelectorAll('.sw-copy')].map(c=>(+c.style.opacity).toFixed(2)).join()]));}
 await g.evaluate(()=>scrollTo({top:document.body.scrollHeight,behavior:'instant'}));await W(1200);await g.focus('.next__btns a');
 const o=[];for(let i=0;i<3;i++){await g.keyboard.down('Shift');await g.keyboard.press('Tab');await g.keyboard.up('Shift');o.push(await g.evaluate(()=>document.activeElement.className||document.activeElement.tagName));}console.log(v.width,'shift+tab →',o.join(' | '),'barInert',await g.evaluate(()=>document.querySelector('.bp').inert));}
process.exit(0);
