// Finance company for /learn/sap-fico-company and /courses/sap-fico (mode=promo).
// Renderer, shader and labels are the same as scene.js; the building, boards and camera differ.
import * as THREE from './three/build/three.module.js';
const Q=new URLSearchParams(location.search);
const W=+Q.get('w')||1920,H=+Q.get('h')||1080,PORT=H>W,N=+Q.get('n')||16;
// mode=promo is the course-page film: built at the start, lit, with moving traffic.
const PROMO=Q.get('mode')==='promo';
const C={bg:PROMO?0x040817:0x081633,slab:0x32477f,yard:0x1b2a56,wall:0xc9d3f2,blue:0x00a0f0,purple:0x7b3dff,cyan:0x00d0f0,lav:0xc8b8ff,wood:0xc99b66,card:0xd9a873,card2:0xc58f5c,card3:0xe6c197,white:0xf1f4ff,dark:0x1a2444,steel:0x8fa2cf,skin:0xe0ac84,orange:0xff9d3c};
const renderer=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
renderer.setSize(W,H);document.body.style.margin=0;document.body.appendChild(renderer.domElement);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color(C.bg).multiplyScalar(1/1.18);scene.fog=new THREE.Fog(scene.background.getHex(),55,170);
const cam=new THREE.PerspectiveCamera(PORT?60:42,W/H,.15,400);

/* ---------- instanced parts ---------- */
const items={box:[],cyl:[],sph:[]};
const tmpC=new THREE.Color();
let rs=7;const rnd=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
function add(kind,x,y,z,w,h,d,col,zone,o={}){ // y = bottom
  const m=new THREE.Matrix4(),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0));
  m.compose(new THREE.Vector3(x,y+(o.mid?0:h/2),z),q,new THREE.Vector3(w,h,d));
  const it={m,size:[w,h,d],col,zone,em:o.em||0,gl:o.gl||0,g:o.g||null};items[kind].push(it);return it;}
const B=(...a)=>add('box',...a),Y=(...a)=>add('cyl',...a),S=(...a)=>add('sph',...a);
function group(x,y,z,ry=0){const g=new THREE.Object3D();g.position.set(x,y,z);g.rotation.y=ry;return g;}

/* ---------- labels ---------- */
const labels=[];
function label(txt,x,y,z,h,zone,o={}){
  const c=document.createElement('canvas'),g=c.getContext('2d'),f=`${o.w||700} 150px Montserrat`;g.font=f;
  const lines=txt.split('\n'),pad=o.bg?56:10;let tw=0;lines.forEach(l=>tw=Math.max(tw,g.measureText(l).width));
  c.width=tw+pad*2;c.height=180*lines.length+(o.bg?50:0);
  if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,c.width,c.height);}
  g.font=f;g.fillStyle=o.fg||'#fff';g.textBaseline='middle';g.textAlign='center';
  lines.forEach((l,i)=>g.fillText(l,c.width/2,(o.bg?25:0)+180*(i+.54)));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(h*c.width/c.height,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:o.two?2:0}));
  m.position.set(x,y,z);m.rotation.order='YXZ';m.rotation.set(o.rx||0,o.ry||0,0);m.userData={zone,min:o.min??.28,max:o.max??1};
  (o.g||scene).add(m);labels.push(m);return m;}
const FL=-Math.PI/2;

function person(x,z,zone,ry=0,vest=C.purple,y=0){const g=group(x,y,z,ry);
  for(const a of[-1,1]){B(a*.11,0,0,.16,.82,.2,C.dark,zone,{g});B(a*.3,.85,.06,.11,.6,.14,vest,zone,{g,rx:-.35});}
  B(0,.8,0,.46,.68,.28,vest,zone,{g});B(0,1.12,.12,.16,.34,.1,C.white,zone,{g});S(0,1.5,0,.3,.34,.3,C.skin,zone,{g});S(0,1.6,-.035,.34,.29,.33,[0x2b1d18,0x3a2a22,0x1a1a22][Math.floor(rnd()*3)],zone,{g});return g;}

/* ---------- boards: small ledgers with a title, rows and amounts ---------- */
function board(title,rows,x,y,z,h,zone,o={}){ // rows: [side,text,amount,strong]; y = bottom
  const c=document.createElement('canvas'),g=c.getContext('2d'),RH=120,TH=160;c.width=o.cw||1280;c.height=TH+rows.length*RH+40;
  g.fillStyle='#0a1b40';g.fillRect(0,0,c.width,c.height);const gr=g.createLinearGradient(0,0,c.width,0);gr.addColorStop(0,'#0087d6');gr.addColorStop(1,'#7b3dff');g.fillStyle=gr;g.fillRect(0,0,c.width,TH-20);
  g.textBaseline='middle';g.fillStyle='#fff';g.font='700 84px Montserrat';g.fillText(title,48,(TH-20)/2+4);
  rows.forEach((r,i)=>{const yy=TH+20+RH*(i+.5);if(r[3]){g.fillStyle='#ffffff14';g.fillRect(24,yy-RH/2+4,c.width-48,RH-8);}
    g.textAlign='left';g.font='700 72px Montserrat';g.fillStyle='#6fd6ff';g.fillText(r[0],48,yy);g.fillStyle='#fff';g.font=`${r[3]?700:600} 72px Montserrat`;g.fillText(r[1],r[0]?190:48,yy);
    g.textAlign='right';g.fillText(r[2],c.width-48,yy);});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;const w=h*c.width/c.height,ry=o.ry||0;
  const nx=Math.sin(ry),nz=Math.cos(ry);B(x-nx*.1,y-.08,z-nz*.1,w+.18,h+.16,.16,C.dark,zone,{ry});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  m.position.set(x,y+h/2,z);m.rotation.y=ry;m.userData={zone,min:0,max:1};scene.add(m);labels.push(m);
  if(o.legs!==0)for(const a of[-1,1])B(x+nz*a*w*.4-nx*.12,0,z-nx*a*w*.4-nz*.12,.14,y,.14,C.steel,zone);
  return w;}
function sign(txt,x,y,z,w,zone,o={}){const ry=o.ry||0;B(x,y,z,w,1,.16,o.col||C.purple,zone,{ry,em:.15});label(txt,x+Math.sin(ry)*.1,y+.5,z+Math.cos(ry)*.1,o.h||.78,zone,{ry,min:.1});}
function desk(x,z,zone,ry=0,o={}){ // worker sits behind the desk, facing local +z
  const g=group(x,0,z,ry);B(0,.76,0,2.1,.07,.95,C.white,zone,{g});for(const a of[-1,1])B(a*.98,0,0,.07,.76,.85,C.steel,zone,{g});
  B(.45,.83,.1,.07,.3,.07,C.dark,zone,{g});B(.45,1.08,.13,.85,.5,.05,C.dark,zone,{g});B(.45,1.11,.1,.78,.43,.02,C.cyan,zone,{g,em:.8});
  for(let k=0;k<3;k++)B(-.55+k*.03,.83+k*.035,.05-k*.02,.34,.03,.46,k%2?C.lav:C.white,zone,{g});
  const p=person(x-Math.sin(ry)*.85,z-Math.cos(ry)*.85,zone,ry,o.vest||C.purple);return p;}
function plant(x,z,zone,k=1){Y(x,0,z,.55*k,.5*k,.55*k,C.white,zone);S(x,.4*k,z,1*k,1.2*k,1*k,0x2bb3a3,zone);S(x+.2*k,.9*k,z-.1,.7*k,.9*k,.7*k,0x3fcab6,zone);}
function tree(x,z,k=1){Y(x,0,z,.3*k,1.8*k,.3*k,0x8a6a55,0);S(x,1.4*k,z,2.4*k,2.6*k,2.4*k,0x1f9c90,0);S(x+.4*k,2.5*k,z+.2,1.7*k,1.9*k,1.7*k,0x34b8a8,0);}
const AMT={b:'1,00,000',bg:'18,000',bt:'1,18,000',s:'1,50,000',sg:'27,000',st:'1,77,000'};

/* ---------- zone 0 · the company ---------- */
const ZS=34,ZN=-36,WH=4.6,DOOR=-2.5;
B(0,-.35,-1,45,.35,70.6,C.slab,0);B(0,-.4,50,45,.35,31.4,C.yard,0);B(0,-.4,-48.2,45,.35,23.8,C.yard,0);
function glassWall(a,b,fix,along){const l=b-a,c=(a+b)/2,n=Math.max(1,Math.round(l/3)),P=(u,y,w,h,d,col,o)=>along?B(u,y,fix,w,h,d,col,0,o):B(fix,y,u,d,h,w,col,0,o);
  P(c,0,l,.7,.3,C.wall);P(c,.7,l,WH-.7,.06,0x58b8f0,{gl:.26});for(let i=0;i<=n;i++)P(a+l*i/n,0,.16,WH,.34,C.white);
  P(c,WH,l,1,.36,C.wall);P(c,WH+1,l+.2,.2,.5,C.blue,{em:PROMO?1.5:.5});}
glassWall(-22.4,DOOR-3,ZS,1);glassWall(DOOR+3,22.4,ZS,1);glassWall(-36.2,34.2,-22.35);glassWall(-36.2,34.2,22.35);glassWall(-22.4,22.4,ZN,1);
for(const a of[-1,1])B(DOOR+a*3,0,ZS+.4,.4,WH,1.6,C.purple,0,{em:.3});B(DOOR,WH,ZS+.6,7.4,1.2,2.2,C.purple,0,{em:.2});
label('42X1',DOOR,WH+.62,ZS+1.72,1,0,{min:.0});
if(!PROMO){B(11,WH+1.3,ZS,15.4,1.9,.3,0x0a1a3d,0,{em:.3});label('COMPANY CODE 42X1',11,WH+2.25,ZS+.17,1.25,0,{min:0});}
for(const x of[-19,-13.5,8,13.5,19])tree(x,41,x%2?1:1.15);for(const x of[-18,18])tree(x,49,1.25);
for(const x of[-9.5,4.5])B(x,0,44,3,.45,.8,C.white,0);
B(DOOR,-.04,48,5,.05,27,0x31467f,0);B(0,-.04,58.5,45,.03,7,0x111d42,0);for(let x=-21;x<22;x+=3.5)B(x,0,58.5,1.8,.02,.14,C.lav,0,{em:.4});
for(const x of[-16,-6,6,16])tree(x,-43,1.1);
function car(col){const g=group(0,0,0);B(0,.3,0,4.2,.75,1.8,col,0,{g});B(-.2,1.05,0,2.3,.65,1.6,C.dark,0,{g});for(const a of[-1.3,1.3])for(const b of[-.85,.85])Y(a,.35,b,.7,.25,.7,C.dark,0,{g,rx:Math.PI/2,mid:1});B(2.1,.6,0,.05,.18,1.5,C.white,0,{g,em:1.3});return g;}
const movers=[],belt=[];
for(const[col,z,x0,x1,ry]of[[C.blue,56.8,-18,12,0],[C.purple,60.2,18,-9,Math.PI]]){const g=car(col);movers.push([g,T=>{g.position.set(mix(x0,x1,lin(-1,1.3,T)),0,z);g.rotation.y=ry;}]);}
person(1.5,39,0,-.5,C.orange);person(-6.5,46,0,2.6,C.blue);person(-5.4,46.6,0,-2.2,C.purple);
// wireframe city around the company
for(let x=-34;x>-96;x-=13)for(let z=-84;z<84;z+=15){const h=7+rnd()*rnd()*34;B(x-rnd()*4,-1.5,z+rnd()*4,8+rnd()*3,h,9+rnd()*3,C.blue,7);}
for(let x=-26;x<-2;x+=13)for(const z of[-88,-104,-120])B(x,-1.5,z,9,8+rnd()*24,10,C.blue,7);
for(let x=-26;x<12;x+=13)for(const z of[92,108])B(x,-1.5,z,9,8+rnd()*20,10,C.blue,7);

/* ---------- zone 1 · general ledger ---------- */
B(9.6,0,20.5,20,.025,14.5,0x2a5fae,1);
const BAYS=[['ASSETS',C.blue],['LIABILITIES',C.purple],['EQUITY',C.cyan],['INCOME',C.lav],['EXPENSES',C.orange]];
BAYS.forEach(([n,col],i)=>{const x=2+i*3.8,z=14;for(const a of[-1,1])B(x+a*1.82,0,z,.1,5.2,.95,C.white,1);B(x,0,z-.46,3.6,5.2,.05,C.wall,1);
  for(let l=0;l<6;l++){const y=.12+l*.86;B(x,y-.07,z,3.6,.07,.95,C.white,1);
    for(let u=-1.66;u<1.7;){const w=.15+rnd()*.13;if(rnd()<.93){const h=.56+rnd()*.16;B(x+u+w/2,y,z+.05,w-.02,h,.7,rnd()<.72?col:[C.white,C.lav,0x6f8fe8][Math.floor(rnd()*3)],1);B(x+u+w/2,y+h*.55,z+.405,w*.6,.14,.01,C.white,1);}u+=w;}}
  B(x,5.2,z+.1,3.7,.85,.9,0x10295e,1);B(x,5.2,z+.56,3.7,.08,.02,col,1,{em:1});label(n,x,5.66,z+.57,n.length>8?.52:.56,1,{min:.1});});
label('GENERAL LEDGER',9.6,.04,23.6,.95,1,{rx:FL});
desk(6.4,21,1,.3);desk(12.6,21,1,-.2,{vest:C.blue});person(9.6,16.6,1,Math.PI,C.orange);person(16.2,17,1,2.4,C.purple);plant(20.2,16,1,1.5);

/* the document that travels through every stop, and the line it follows */
function dash(x0,z0,x1,z1,zone){const n=Math.round(Math.hypot(x1-x0,z1-z0)/1.2),v=Math.abs(z1-z0)>Math.abs(x1-x0);for(let i=0;i<n;i++){const t=(i+.5)/n;B(mix(x0,x1,t),.03,mix(z0,z1,t),v?.14:.65,.02,v?.65:.14,C.cyan,zone,{em:1});}}
dash(-2.5,46,-2.5,17,1);dash(-2.5,17,-2.5,-6,2);dash(-2.5,9,-7,9,2);dash(-2.5,2,2,2,3);dash(-2.5,-6,-2.5,-18,4);dash(-2.5,-9.5,-11,-9.5,4);dash(-2.5,-15.8,2,-15.8,5);dash(-2.5,-18,-2.5,-27.4,6);
const DP=[[0,-2.5,46],[1,-2.5,30],[1.5,3.4,24.5],[2.1,-2.5,16],[2.5,-9.2,8.2],[3.1,-2.5,6],[3.5,3.8,2],[4,-2.5,-4],[4.5,PORT?-6.2:-8.65,PORT?-5.4:-9],[5,-2.5,-10.5],[5.5,-.6,-12.5],[6,-2.5,-22],[6.3,-2.5,-26],[7,-2.5,-26]];
{const g=group(0,0,0);B(0,1.15,0,.95,1.3,.05,C.white,0,{g,em:.3});B(0,2.2,.03,.95,.25,.02,C.purple,0,{g,em:.5});for(const[y,w]of[[1.98,.7],[1.82,.7],[1.66,.5],[1.36,.62]])B((w-.7)/2,y,.03,w,.06,.02,0x7f93c8,0,{g});
 movers.push([g,T=>{let i=0;while(i<DP.length-2&&T>=DP[i+1][0])i++;const a=DP[i],b=DP[i+1],u=ss(a[0],b[0],T);g.position.set(mix(a[1],b[1],u),Math.sin(T*9)*.06,mix(a[2],b[2],u));g.rotation.y=Math.sin(T*4)*.35;}]);}

/* ---------- zone 2 · accounts payable ---------- */
B(-13.6,0,2.6,15.4,.025,17.4,0x55409f,2);sign('ACCOUNTS PAYABLE',-13.4,4.4,-4.9,9.4,2);
board('VENDOR INVOICE',[['Dr','Expense',AMT.b],['Dr','Input GST',AMT.bg],['Cr','Vendor',AMT.bt,1]],-13.4,1.35,-4.8,2.9,2);
function conveyor(x0,x1,z,zone){const l=x1-x0,c=(x0+x1)/2;for(const s of[-1,1])B(c,.66,z+s*.5,l,.16,.08,C.blue,zone);B(c,.72,z,l,.04,.92,C.dark,zone);for(let x=x0+.3;x<x1;x+=1.8)for(const s of[-1,1])B(x,0,z+s*.5,.09,.68,.09,C.steel,zone);}
conveyor(-20.4,-7.6,5.2,2);
for(let i=0;i<7;i++){const g=group(0,0,0);belt.push(g);const x=-18.6+i*1.6;for(let k=0;k<1+i%3;k++)B(x,.77+k*.05,5.2,.62,.045,.82,k%2?C.lav:C.white,2,{g});B(x,.77+(1+i%3)*.05,4.95,.62,.012,.16,C.purple,2,{g});}
desk(-17.4,.6,2,0);desk(-13.4,.6,2,0,{vest:C.blue});desk(-9.4,.6,2,0);person(-19.6,7.2,2,2.6,C.orange);plant(-20.6,-3.6,2,1.4);plant(-6.6,-3.8,2,1.3);

/* ---------- zone 3 · accounts receivable ---------- */
B(12.2,0,2,17,.025,16.6,0x1f7f9c,3);const WR=-Math.PI/2;sign('ACCOUNTS RECEIVABLE',20.6,4.4,1,10.6,3,{ry:WR,col:0x0078c8});
board('CUSTOMER INVOICE',[['Dr','Customer',AMT.st,1],['Cr','Revenue',AMT.s],['Cr','Output GST',AMT.sg]],20.5,1.35,1,2.9,3,{ry:WR});
for(const z of[-3.6,1,5.6]){B(13.4,0,z,1,1.05,2.9,C.white,3);B(13.4,1.05,z,1.2,.07,3.1,C.blue,3);B(13.5,1.12,z+.6,.06,.5,.75,C.dark,3);B(13.46,1.16,z+.6,.02,.42,.68,C.cyan,3,{em:.8});
  for(let k=0;k<3;k++)B(13.3,1.12+k*.035,z-.6,.46,.03,.34,k%2?C.lav:C.white,3);person(14.9,z,3,WR,C.blue);}
person(11.7,1.2,3,Math.PI/2,C.orange);person(11.6,-3.4,3,Math.PI/2,C.purple);person(10.2,-3.8,3,1.2,C.lav);person(11.7,5.5,3,Math.PI/2,C.white);plant(19.8,8.6,3,1.4);plant(19.8,-5.4,3,1.3);

/* ---------- zone 4 · house bank ---------- */
B(-14.4,0,-14.6,14.6,.025,15.4,0x2f4c9c,4);
const VX=-16.4,VZ=-13.4;B(VX-3.5,0,VZ,2.2,4.4,.6,C.steel,4);B(VX+3.5,0,VZ,2.2,4.4,.6,C.steel,4);B(VX,3.9,VZ,4.9,.5,.6,C.steel,4);
for(const a of[-1,1])B(VX+a*4.5,0,VZ-4.2,.3,4.4,8.9,C.steel,4);B(VX,0,VZ-8.5,9.2,4.4,.3,C.steel,4);
for(let i=0;i<28;i++){const a=i/28*6.2832;B(VX+Math.cos(a)*2.02,2.02+Math.sin(a)*1.92,VZ+.34,.5,.34,.2,i%2?C.cyan:C.white,4,{rz:a+1.5708,mid:1,em:i%2?.7:0});}
{const g=group(VX-2.5,0,VZ+.5,-1.25);Y(1.9,2.02,-.28,2.9,.12,2.9,C.lav,4,{g,rx:Math.PI/2,mid:1});Y(1.9,2.02,0,3.7,.5,3.7,C.purple,4,{g,rx:Math.PI/2,mid:1});Y(1.9,2.02,.28,2.9,.12,2.9,C.lav,4,{g,rx:Math.PI/2,mid:1});Y(1.9,2.02,.4,.6,.3,.6,C.dark,4,{g,rx:Math.PI/2,mid:1});for(let i=0;i<3;i++)B(1.9,2.02,.48,2.1,.12,.1,C.white,4,{g,rz:i*1.0472,mid:1});}
for(let i=0;i<9;i++)for(let k=0;k<4;k++){const n=3+Math.floor(rnd()*12);for(let l=0;l<n;l++)Y(VX-3.4+i*.85,.03+l*.13,VZ-1.6-k*1.35,.66,.115,.66,l%5===4?0xffd27a:0xffb938,4,{em:.12});}
for(let k=0;k<3;k++)for(let l=0;l<3+k;l++)B(VX+3.4,.03+l*.3,VZ-2-k*1.6,.9,.28,.6,l%2?0x6fd0c4:C.lav,4);
sign('HOUSE BANK · HB01',VX,4.5,VZ+.1,9.2,4,{col:0x0078c8,h:.74});
board('BANK STATEMENT',[['+','Customer paid',AMT.st],['−','Vendor paid',AMT.bt],['','Balance','59,000',1]],PORT?-9.9:-9,1.3,PORT?-12.2:-13.7,1.95,4,{cw:1400,ry:.2});
person(PORT?-6.4:-12.5,-12.2,4,.4,C.blue);plant(-20.6,-11.4,4,1.2);

/* ---------- zone 5 · cost centres ---------- */
[['1000 ADMIN',6,-12.8,.2,C.blue,0x2a5fae,'20,000'],['2000 SALES',15.6,-12.8,.3,C.purple,0x55409f,'30,000'],['3000 OPERATIONS',6,-21.4,.4,C.cyan,0x1f7f9c,'40,000'],['4000 IT',15.6,-21.4,.1,C.lav,0x4a4fa8,'10,000']].forEach(([n,x,z,v,col,fl,amt])=>{
  B(x,0,z,9,.06,7.9,fl,5);for(const s of[-1,1]){B(x+s*4.5,0,z,.1,.09,7.9,col,5,{em:.6});B(x,0,z+s*3.95,9,.09,.1,col,5,{em:.6});}
  label(n,x+(n[0]==='4'?1.8:0),.08,z+3.15,.78,5,{rx:FL});desk(x-2.6,z-1.2,5,.15,{vest:col});desk(x-.1,z-1.4,5,-.1,{vest:C.blue});desk(x-1.5,z+1.1,5,.1,{vest:C.orange});
  const h=v*11;B(x+3,.06,z-1.2,1.5,h,1.5,col,5,{em:.25});B(x+3,.06+h,z-1.2,1.6,.08,1.6,C.white,5,{em:.5});label(amt,x+3,.06+h+.72,z-1.2,.74,5,{min:0,ry:-.6});});

/* ---------- zone 6 · closing room ---------- */
B(0,0,-31,20,.025,8.6,0x3f4fa8,6);B(1.4,0,-35.5,12,7.6,.3,0x10295e,6);B(1.4,7.6,-35.5,12.2,.14,.5,C.purple,6,{em:1});label('PERIOD 09 · DECEMBER',1.4,7.08,-35.33,.66,6,{min:.1});
board('PROFIT AND LOSS',[['','Revenue',AMT.s],['','Expenses',AMT.b],['','Profit','50,000',1]],1.4,4.2,-35.12,2.4,6,{cw:1900,legs:0});
board('BALANCE SHEET',[['','Bank 59,000','Output GST 27,000'],['','Input GST 18,000','Profit 50,000'],['','Assets 77,000','Liabilities + equity 77,000',1]],1.4,1.55,-35.12,2.4,6,{cw:1900,legs:0});
Y(1.4,.7,-30.6,5,.1,2.6,C.white,6);Y(1.4,0,-30.6,.6,.7,.6,C.steel,6);for(const[a,b]of[[-.9,.2],[.7,-.3],[1.5,.4]])B(1.4+a,.81,-30.6+b,.5,.03,.36,C.lav,6);
person(-1.7,-31.2,6,1.9,C.purple);person(4.6,-31.2,6,-1.9,C.blue);person(6.6,-33.2,6,-.5,C.orange);plant(-9,-29,6,1.4);plant(9.2,-29,6,1.4);

if(PROMO)for(const[x,z,ry]of[[8.6,ZS,0],[2,ZN,Math.PI]]){const top=WH+1.2;
  B(x,top+.5,z,10.4,4.5,.4,0x0a1a3d,0,{em:.35});for(const a of[-1,1])B(x+a*3.6,top,z,.25,.6,.25,C.steel,0);
  for(const a of[0,1])B(x,top+.42+a*4.5,z,10.6,.12,.5,a?C.blue:C.purple,0,{em:1.8});
  const t=new THREE.TextureLoader().load('logo-42x.png',()=>{window.logos=(window.logos||0)+1});t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(8.2,8.2*152/365),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  m.position.set(x,top+2.8,z+(z>0?.22:-.22));m.rotation.y=ry;m.userData={zone:0,min:0,max:1};scene.add(m);labels.push(m);}

/* ---------- material: blueprint → solid ---------- */
const U={uP:{value:new Float32Array(8)},uTh:{value:0},uWire:{value:new THREE.Color(0x35c8ff)},uT:{value:0}};
const ZH=[PROMO?11.5:7.6,6.4,5.4,5.4,5.6,5.6,9,1e3];
const VH=`attribute vec3 iSize;attribute vec3 iInfo;varying vec3 vL;varying vec3 vS;varying vec3 vI;varying float vWY;\n`;
const VB=`\n vL=position*iSize;vS=iSize*.5;vI=iInfo;vWY=(instanceMatrix*vec4(position,1.)).y;\n`;
const FH=(kind)=>`uniform float uP[8];uniform float uTh;uniform vec3 uWire;varying vec3 vL;varying vec3 vS;varying vec3 vI;varying float vWY;
const float ZH[8]=float[8](${ZH.map(v=>v.toFixed(2)).join(',')});float bpGlow=0.;float bpWire=0.;
float bpEdge(){${kind==='box'?`vec3 d=vS-abs(vL);return max(min(d.x,d.y),min(max(d.x,d.y),d.z));`:kind==='cyl'?`return max(vS.y-abs(vL.y),vS.x-length(vL.xz));`:`return 1.;`}}
void bp(float dist){int z=int(vI.x+.5);float p=uP[z];float f=p*(ZH[z]+1.6)-1.35;
 if((vWY<f&&p>0.)||p>=1.){if(vI.z>0.&&uTh>vI.z)discard;bpGlow=(p<1.)?smoothstep(.3,0.,f-vWY):0.;return;}
 float e=bpEdge();float w=max(.012,fwidth(e)*.9);float a=e<w?mix(.62,.16,smoothstep(12.,95.,dist)):${kind==='sph'?'.13':'.04'};
 if(z==7)a=e<w?.34:0.;
 if(uTh>a)discard;bpWire=1.;}\n`;
function mat(kind){const m=new THREE.MeshStandardMaterial({roughness:.82,metalness:0});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=VH+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'+VB);
    s.fragmentShader=FH(kind)+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n bp(length(vViewPosition));')
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vI.y+uWire*bpGlow*1.3;')
    .replace('#include <opaque_fragment>','if(bpWire>.5)outgoingLight=uWire*.85;\n#include <opaque_fragment>');};m.customProgramCacheKey=()=>'m'+kind;return m;}
function dmat(kind){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=VH+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'+VB);
    s.fragmentShader=FH(kind)+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n bp(0.);if(bpWire>.5)discard;');};m.customProgramCacheKey=()=>'d'+kind;return m;}
const geos={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.5,.5,1,20),sph:new THREE.SphereGeometry(.5,20,14)};
for(const g of belt)movers.push([g,T=>g.position.set(mix(-1,1,lin(1.6,3.3,T)),0,0)]);
const moving=new Set(movers.map(m=>m[0]));movers.forEach(m=>scene.add(m[0]));
const dyn=[];const mm=new THREE.Matrix4();
for(const k in items){const L=items[k],g=geos[k].clone(),n=L.length,sz=new Float32Array(n*3),inf=new Float32Array(n*3);
  const M=new THREE.InstancedMesh(g,mat(k),n);M.customDepthMaterial=dmat(k);M.castShadow=M.receiveShadow=true;M.frustumCulled=false;
  L.forEach((it,i)=>{if(it.g){it.g.updateMatrixWorld(true);mm.multiplyMatrices(it.g.matrixWorld,it.m);}else mm.copy(it.m);M.setMatrixAt(i,mm);M.setColorAt(i,tmpC.set(it.col));sz.set(it.size,i*3);inf.set([it.zone,it.em,it.gl],i*3);if(moving.has(it.g))dyn.push([M,i,it]);});
  g.setAttribute('iSize',new THREE.InstancedBufferAttribute(sz,3));g.setAttribute('iInfo',new THREE.InstancedBufferAttribute(inf,3));scene.add(M);}

/* ground grid */
const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600).rotateX(FL),new THREE.ShaderMaterial({uniforms:{bg:{value:scene.background},ln:{value:new THREE.Color(0x2a86e0)}},
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p;uniform vec3 bg,ln;float g(float s){vec2 q=abs(fract(p.xz/s-.5)-.5)*s,w=fwidth(p.xz);vec2 l=(1.-smoothstep(w*.6,w*1.6,q))*(1.-smoothstep(.1,.5,w/s*2.));return max(l.x,l.y);}
 void main(){float r=length(p.xz-vec2(0.,-1.));float f=1.-smoothstep(35.,120.,r);float a=max(g(2.)*.16,g(10.)*.42)*f;gl_FragColor=vec4(mix(bg*(1.+.5*f),ln,a),1.);}`}));
ground.position.y=-1.55;scene.add(ground);

/* ---------- lights ---------- */
const mkL=(i,c)=>{const l=new THREE.DirectionalLight(c,i);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0006;l.shadow.normalBias=.03;scene.add(l,l.target);return l;};
const sun=mkL(2.5,0xfff1e0),dome=mkL(1.75,0xaec4ff);scene.add(new THREE.HemisphereLight(0xbccbff,0x56659f,1.0));

/* ---------- camera path ---------- */
const K=PORT?[
 [0,  34,40,84, 0,0,0],[.5,20,24,70, 0,0,12],[1, 0,7.5,55, 0,2.4,30],[1.5,-2.4,3.8,35.3, 8.8,2.7,14],[1.85,-2.5,4,30, 5,2.2,14],[2.1,-3.5,4.2,25, -5,1.9,8],
 [2.5,-7.5,4.4,18.5, -12.6,1.9,-.5],[3,-3,4.6,13, 2,1.6,-2],[3.5,-4.6,4.5,9.5, 12.6,1.6,2.2],[4,-2.6,5,2, -4,1.8,-13],[4.5,-1.4,4.8,-1.2, -11.6,2.2,-13.6],[5,-2,6.6,-1, 3,1,-17],
 [5.5,-.4,11.5,-1, 9.8,.2,-17],[6,-1.4,5.2,-12.5, 1,3.4,-34],[6.3,-.4,4.8,-15.5, 1.4,3.7,-35],[6.5,2.4,7.4,-16.5, 1.8,3,-35],[6.68,14,18,-28, -1,1,-26],[7,38,38,-74, 0,0,-2]
]:[
 [0,  39,25,68, -1,0,4],[.5,20,15,59, 0,0,12],[1, 0,6.2,50, 0,2.4,30],[1.5,-1.6,3.5,34, 8.2,2.6,15],[1.85,-2.5,3.7,27.5, 4,2.2,14],[2.1,-3.5,3.9,24, -5,1.9,8],
 [2.5,-7.5,4,15.5, -12.6,1.9,-.5],[3,-3,4.3,11, 2,1.6,-2],[3.5,-2,4,7, 13.4,1.9,.8],[4,-2.6,4.8,1, -4,1.8,-13],[4.5,-3.6,4.1,-3, -11.6,2.2,-13.6],[5,-2.2,6.2,-3.6, 3,1,-17],
 [5.5,-1.6,8.8,-3.6, 10,.2,-16.4],[6,-1.4,5,-16, 1,3.4,-34],[6.3,-.8,4.7,-18, -.5,3.7,-35],[6.5,1.6,6.4,-17.8, -.1,3.3,-35],[6.68,14,15,-29, -1,1,-26],[7,41,28,-67, -1,0,-3]];
const REV=[[.12,.92],[1.02,1.5],[2,2.45],[2.98,3.45],[3.95,4.42],[4.95,5.4],[5.9,6.22]];
function path(T){let i=0;while(i<K.length-2&&T>=K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],u=(T-a[0])/h,o=[];
  const tan=(j,c)=>{if(j===0)return(K[1][c]-K[0][c])/(K[1][0]-K[0][0]);if(j===K.length-1)return 0;const p=K[j-1],q=K[j],r=K[j+1],h0=q[0]-p[0],h1=r[0]-q[0],d0=(q[c]-p[c])/h0,d1=(r[c]-q[c])/h1;if(d0*d1<=0)return 0;const w1=2*h1+h0,w2=h1+2*h0;return(w1+w2)/(w1/d0+w2/d1);};
  for(let c=1;c<7;c++){const m0=tan(i,c)*h,m1=tan(i+1,c)*h,u2=u*u,u3=u2*u;o.push((2*u3-3*u2+1)*a[c]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b[c]+(u3-u2)*m1);}return o;}
function ss(a,b,x){x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);}function lin(a,b,x){return Math.min(1,Math.max(0,(x-a)/(b-a)));}function mix(a,b,t){return a+(b-a)*t;}

/* ---------- accumulation ---------- */
const RT=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:0}),AC=new THREE.WebGLRenderTarget(W,H,{type:THREE.FloatType,depthBuffer:false});
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene(),qc=new THREE.Camera();quad.frustumCulled=false;qs.add(quad);
const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const addM=new THREE.ShaderMaterial({uniforms:{t:{value:RT.texture},k:{value:1/N}},vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(4.))*k,1.);}',blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,depthTest:false,depthWrite:false});
const bw=W>>2,bh=H>>2,B1=new THREE.WebGLRenderTarget(bw,bh,{type:THREE.HalfFloatType,depthBuffer:false}),B2=B1.clone();
const blM=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()},th:{value:0}},vertexShader:vs,depthTest:false,fragmentShader:`varying vec2 u;uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-14;i<=14;i++){float g=exp(-float(i*i)/70.);vec3 c=texture2D(t,u+d*float(i)).rgb;s+=(th>0.?max(c-th,0.):c)*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`});
const bloomAmt=PROMO?.9:0;
const outM=new THREE.ShaderMaterial({uniforms:{t:{value:AC.texture},b:{value:B1.texture},k:{value:bloomAmt}},vertexShader:vs,depthTest:false,fragmentShader:`varying vec2 u;uniform sampler2D t,b;uniform float k;vec3 s(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
 void main(){vec3 c=texture2D(t,u).rgb*1.18+texture2D(b,u).rgb*k;vec3 h=max(c-.7,0.);c=min(c,.7)+.3*(1.-exp(-h/.3));gl_FragColor=vec4(s(c),1.);}`});
const hal=(i,b)=>{let f=1,r=0;i++;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b);}return r;};
renderer.autoClear=false;
// promo: T in [-1,0] is the autoplay intro (everything builds), T>=0 the scrolled walk
const IN=PORT?[58,34,66,0,0,0]:[54,25,56,0,0,0],BUILD=[[0,.45],[.22,.6],[.3,.68],[.36,.78],[.5,.9],[.55,.85],[.45,.8]];
window.renderT=(T)=>{
  let c=path(Math.max(0,T));if(T<0){const e=1-Math.pow(-T,3);c=c.map((v,i)=>mix(IN[i],v,e));}cam.position.set(c[0],c[1],c[2]);cam.lookAt(c[3],c[4],c[5]);
  if(PROMO)BUILD.forEach(([a,b],i)=>U.uP.value[i]=lin(a,b,T+1));else REV.forEach(([a,b],i)=>U.uP.value[i]=lin(a,b,T));U.uP.value[7]=0;
  for(const[g,up]of movers){up(T);g.updateMatrixWorld(true);}
  for(const[M,i,it]of dyn){mm.multiplyMatrices(it.g.matrixWorld,it.m);M.setMatrixAt(i,mm);M.instanceMatrix.needsUpdate=true;}
  for(const l of labels){const z=l.userData;l.material.opacity=mix(z.min,z.max,ss(.35,.95,U.uP.value[z.zone]));}
  // shadow volume follows the view
  const air=Math.max(1-ss(.5,1.4,T),ss(6.4,6.95,T)),R=mix(24,56,air),f=new THREE.Vector3(c[3]-c[0],0,c[5]-c[2]).normalize().multiplyScalar(R*.6*(1-air)),ctr=new THREE.Vector3(mix(c[0],0,air),0,mix(c[2],-1,air)).add(f);
  for(const l of[sun,dome]){const s=l.shadow.camera;s.left=s.bottom=-R;s.right=s.top=R;s.near=1;s.far=220;s.updateProjectionMatrix();l.target.position.copy(ctr);l.target.updateMatrixWorld();}
  renderer.setRenderTarget(AC);renderer.setClearColor(0,1);renderer.clear();
  for(let i=0;i<N;i++){const h1=hal(i,2),h2=hal(i,3),h3=hal(i,5),h4=hal(i,7);
    U.uTh.value=(((i*7)%N)+.5)/N;
    const ox=PORT?0:-.115*W,oy=PORT?.17*H:0;cam.setViewOffset(W,H,ox+h1-.5,oy+h2-.5,W,H);
    const sa=h3*6.283,sr=Math.sqrt(h4)*.1;sun.position.copy(ctr).add(new THREE.Vector3(.55+Math.cos(sa)*sr,1.05,.42+Math.sin(sa)*sr).normalize().multiplyScalar(110));
    const ph=h1*6.283+.4,ct=Math.sqrt(1-h2*.86),st=Math.sqrt(1-ct*ct);dome.position.copy(ctr).add(new THREE.Vector3(Math.cos(ph)*st,ct,Math.sin(ph)*st).multiplyScalar(110));
    renderer.setRenderTarget(RT);renderer.setClearColor(scene.background,1);renderer.clear();renderer.render(scene,cam);
    quad.material=addM;renderer.setRenderTarget(AC);renderer.render(qs,qc);}
  if(PROMO){const pass=(src,dst,dx,dy,th)=>{blM.uniforms.t.value=src.texture;blM.uniforms.d.value.set(dx/bw,dy/bh);blM.uniforms.th.value=th;quad.material=blM;renderer.setRenderTarget(dst);renderer.render(qs,qc);};
    pass(AC,B2,1,0,.95);pass(B2,B1,0,1,0);pass(B1,B2,2.2,0,0);pass(B2,B1,0,2.2,0);}
  quad.material=outM;renderer.setRenderTarget(null);renderer.render(qs,qc);
};
window.grab=async(T,q)=>{renderT(T);const b=await new Promise(r=>renderer.domElement.toBlob(r,'image/jpeg',q||.97));const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);};
if(PROMO)while((window.logos||0)<2)await new Promise(r=>setTimeout(r,50));
window.ready=true;window.stats=Object.fromEntries(Object.entries(items).map(([k,v])=>[k,v.length]));
