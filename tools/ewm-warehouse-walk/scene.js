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
  const it={m,size:[w,h,d],col,zone,em:o.em||0,g:o.g||null};items[kind].push(it);return it;}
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

function hu(x,y,z,zone,o={}){ // handling unit: pallet + cartons
  const g=o.g,r=o.rot,w=r?1.2:.84,d=r?.84:1.2;
  B(x,y+.1,z,w,.05,d,C.wood,zone,{g});
  for(const k of[-1,0,1])r?B(x,y,z+k*.36,w,.1,.1,C.wood,zone,{g}):B(x+k*.36,y,z,.1,.1,d,C.wood,zone,{g});
  const L=o.l??(1+Math.floor(rnd()*3)),cols=o.cols||[C.card,C.card2,C.card3];
  if(o.wrap){B(x,y+.15,z,w*.94,1.2,d*.94,C.white,zone,{g});B(x,y+.75,z,w*.96,.16,d*.96,o.wrap,zone,{g});return;}
  for(let l=0;l<L;l++){const hh=.42,one=rnd()<.3,col=cols[Math.floor(rnd()*cols.length)];
    if(one)B(x,y+.15+l*hh,z,w*.93,hh-.015,d*.93,col,zone,{g});
    else for(const a of[-1,1])B(x+(r?a*w*.235:0),y+.15+l*hh,z+(r?0:a*d*.235),r?w*.45:w*.93,hh-.015,r?d*.93:d*.45,cols[Math.floor(rnd()*cols.length)],zone,{g});}
}
function person(x,z,zone,ry=0,vest=C.purple,y=0){const g=group(x,y,z,ry);
  for(const a of[-1,1]){B(a*.11,0,0,.16,.82,.2,C.dark,zone,{g});B(a*.3,.85,.06,.11,.6,.14,vest,zone,{g,rx:-.35});}
  B(0,.8,0,.46,.68,.28,vest,zone,{g});B(0,1.05,0,.48,.08,.3,C.white,zone,{g});S(0,1.5,0,.3,.34,.3,C.skin,zone,{g});Y(0,1.71,0,.33,.12,.33,C.white,zone,{g});return g;}

/* ---------- zone 0 · shell ---------- */
const DX=[-14,-5,4,13],ZS=34,ZN=-36;
B(0,-.35,-1,45,.35,70.6,C.slab,0);
B(0,-1.5,47,45,.3,25.6,C.yard,0);B(0,-1.5,-49,45,.3,25.6,C.yard,0);
for(const s of[-1,1]){B(s*22.35,-1.2,-1,.3,6.2,70.6,C.wall,0);B(s*22.35,5,-1,.5,.22,70.8,C.blue,0,{em:PROMO?1.5:0});}
function dockWall(z,top){let e=-22.5;const op=2.1;for(const x of[...DX,99]){const r=x===99?22.5:x-op;B((e+r)/2,-1.2,z,r-e,top+1.2,.3,C.wall,0);e=x+op;}
  for(const x of DX){B(x,4.4,z,4.2,top-4.4,.3,C.wall,0);B(x,-1.2,z,4.2,1.2,.3,C.wall,0);}B(0,top,z,45.4,.22,.5,C.blue,0,{em:PROMO?1.5:0});}
dockWall(ZS,6.6);dockWall(ZN,6);
for(const x of[-18.5,-9.5,-.5,8.5,17.5]){B(x,-1.19,47,.14,.02,22,C.lav,0);B(x,-1.19,-49,.14,.02,22,C.lav,0);}
for(const z of[27,12,-20.5,-30])for(const x of[-21.8,21.8])B(x,0,z,.5,5,.5,C.steel,0);
if(!PROMO)label('WAREHOUSE 42X1',-9.5,5.5,ZS+.17,1.5,0,{fg:'#0B1F44',min:.0});
function truck(x,zEnd,dir,zone,stripe,g=null){const z=d=>zEnd+dir*d;
  B(x,-.05,z(5.1),2.6,2.9,9.4,C.white,zone,{g});B(x,.5,z(5.1),2.64,.4,9.44,stripe,zone,{g});B(x,-.3,z(5.1),2.2,.25,9.2,C.dark,zone,{g});
  B(x,-.7,z(11.5),2.5,2.7,2.2,stripe,zone,{g});B(x,.7,z(12.62),2.2,.9,.06,C.dark,zone,{g});
  for(const d of[2.2,3.4,9,11.6])for(const s of[-1,1])Y(x+s*1.1,-.7,z(d),.95,.34,.95,C.dark,zone,{g,rz:Math.PI/2,mid:1});}
truck(-5,ZS+.3,1,0,C.blue);truck(13,ZS+.3,1,0,C.purple);

/* ---------- zone 1 · doors + staging (GR) ---------- */
function docks(z,s,zone,col,pre){DX.forEach((x,i)=>{
  for(const a of[-1,1])B(x+a*2.1,0,z,.22,4.5,.5,col,zone,{em:.25});B(x,4.4,z,4.4,.22,.5,col,zone,{em:.25});
  Y(x,4.0,z-s*.4,.5,4.0,.5,C.steel,zone,{rz:Math.PI/2,mid:1});B(x,-.02,z-s*1.2,3.2,.05,1.9,C.steel,zone);
  for(const a of[-1,1])B(x+a*1.95,-.9,z+s*.28,.24,.8,.2,C.dark,zone);
  const bg=pre==='GR'?'#0078c8':'#6a2fe6';
  label(pre+'0'+(i+1),x+(s>0?0:0),5.15,z-s*.2,.8,zone,{bg,ry:s>0?Math.PI:0});
  if(s>0)label(pre+'0'+(i+1),x-3.2,3.3,z+s*.17,.8,zone,{bg});});}
docks(ZS,1,1,C.blue,'GR');
function lane(x,z0,z1,zone,col){const w=4.4,c=(z0+z1)/2,l=Math.abs(z1-z0);for(const a of[-1,1]){B(x+a*w/2,0,c,.12,.02,l,col,zone,{em:.5});B(x,0,c+a*l/2,w,.02,.12,col,zone,{em:.5});}}
for(const x of[-14,-5,10.4]){lane(x,22,31.5,1,C.cyan);}
for(const x of[-14,-5,10.4])for(const a of[-1,1])for(let k=0;k<5;k++)if(rnd()<.86)hu(x+a*1.0,0,23+k*1.75,1);
for(const x of[-5])hu(x,.0,ZS-.9,1,{l:3});
label('STAGING AREA · GR',-9.5,.03,20.9,1.0,1,{rx:FL});label('STAGING · GR',5,.03,23,.72,1,{rx:FL});
person(-1.7,29,1,-1.9,C.orange);person(7.3,27.2,1,1.3,C.orange);

/* ---------- zone 2 · work centre ---------- */
B(13.4,0,14.2,12.6,.03,9.4,0x3f4fa8,2);
for(const s of[-1,1]){B(13.4+s*6.3,0,14.2,.12,.05,9.4,C.lav,2,{em:.5});B(13.4,0,14.2+s*4.7,12.6,.05,.12,C.lav,2,{em:.5});}
function conveyor(x0,x1,z){const l=x1-x0,c=(x0+x1)/2;for(const s of[-1,1])B(c,.66,z+s*.5,l,.16,.08,C.blue,2);for(let x=x0+.14;x<x1;x+=.24)Y(x,.74,z,.13,.94,.13,C.steel,2,{rx:Math.PI/2,mid:1});for(let x=x0+.3;x<x1;x+=1.6)for(const s of[-1,1])B(x,0,z+s*.5,.09,.68,.09,C.steel,2);}
conveyor(8,18.6,15.2);const belt=[];
for(const[x,s,c]of[[9.2,.62,C.card],[10.9,.5,C.card3],[12.4,.66,C.card2],[14.6,.5,C.card],[16,.62,C.card3],[17.6,.5,C.card2]]){const g=group(0,0,0);belt.push(g);B(x,.81,15.2,s,s*.72,s*.9,c,2,{g});B(x,.81+s*.72,15.2,s*.4,.01,s*.3,C.white,2,{g});}
for(const x of[10.4,15.4]){B(x,.86,11.6,2.6,.08,1,C.white,2);for(const a of[-1,1])for(const b of[-1,1])B(x+a*1.2,0,11.6+b*.42,.08,.86,.08,C.steel,2);
  B(x+.7,.94,11.35,.08,.42,.08,C.dark,2);B(x+.7,1.3,11.4,.86,.52,.06,C.dark,2);B(x+.7,1.34,11.44,.78,.44,.02,C.cyan,2,{em:.9});
  B(x-.55,.94,11.6,.56,.36,.5,C.card,2);person(x,12.75,2,Math.PI,C.purple);}
hu(8.6,0,17.6,2,{l:3,cols:[C.card,C.lav,0x66c8ff]});hu(10.6,0,17.6,2,{l:2});hu(17.8,0,17.4,2,{l:1});
for(const x of[8.2,18.6])B(x,0,10,.12,4.1,.12,C.steel,2);B(13.4,3.2,10,10.6,.95,.1,C.purple,2,{em:.15});
label('WORK CENTER · WC01',13.4,3.68,10.07,.82,2,{min:.1});

/* ---------- zone 3 · storage types ---------- */
const RX=[-4.65,-.35,.85,5.15,6.35,10.65],Z0=4,BAY=2.75,NB=8,LV=4,LH=1.95;
B(3,0,-7,17.4,.025,22.6,0x2a5fae,3);B(-14.6,0,-7,12.6,.025,22.6,0x55409f,3);B(17.2,0,-7,7.2,.025,22.6,0x1f7f9c,3);
for(const x of RX){for(let k=0;k<=NB;k++)for(const s of[-1,1]){B(x+s*.5,0,Z0-k*BAY,.1,LV*LH+.35,.1,C.blue,3);}
  for(let k=0;k<=NB;k++)for(let l=0;l<3;l++)B(x,1+l*2.4,Z0-k*BAY,1,.05,.05,C.blue,3);
  for(let k=0;k<NB;k++)for(let l=1;l<=LV;l++)for(const s of[-1,1])if(l<LV||true)B(x+s*.5,l*LH-.14-(l===LV?0:0),Z0-(k+.5)*BAY,.06,.13,BAY-.1,C.orange,3);}
const bulk=[0x8a6be0,C.lav,0x6f8fe8];
for(let i=0;i<7;i++)for(let k=0;k<12;k++)if(rnd()<.9){const n=rnd()<.6?2:1;for(let l=0;l<n;l++){const x=-19.6+i*1.65,z=2.8-k*1.75;Y(x-.3,.16+l*1.15,z-.3,.56,.9,.56,bulk[(i+k)%3],3);Y(x+.3,.16+l*1.15,z-.3,.56,.9,.56,bulk[(i+k)%3],3);Y(x-.3,.16+l*1.15,z+.3,.56,.9,.56,bulk[(i+k)%3],3);Y(x+.3,.16+l*1.15,z+.3,.56,.9,.56,bulk[(i+k)%3],3);B(x,.02+l*1.15,z,1.24,.13,1.24,C.wood,3);}}
for(const x of[14.6,16.9,19.2]){for(let l=0;l<4;l++)B(x,.15+l*.6,-7,.9,.04,21.5,C.white,3);for(let z=3.7;z>-18;z-=2.15)for(const s of[-1,1])B(x+s*.43,0,z,.05,2.2,.05,C.steel,3);
  for(let l=0;l<4;l++)for(let z=3.3;z>-17.5;z-=.54)if(rnd()<.85)B(x,.19+l*.6,z,.8,.3,.42,[C.cyan,C.blue,C.lav,C.orange][Math.floor(rnd()*3.3)],3);}
label('0010 HIGH RACK',3,.04,6.2,.95,3,{rx:FL});label('0020 BULK',-14.5,.04,5.5,1.2,3,{rx:FL});label('0030 SHELVING',17.2,.04,5.5,.85,3,{rx:FL});

/* ---------- zone 4 · bins ---------- */
const HERO={x:5.15,k:3,l:1};
RX.forEach((x,ri)=>{for(let k=0;k<NB;k++)for(let l=0;l<LV;l++)for(const s of[-1,1]){const z=Z0-(k+.5)*BAY-s*.66,y=l*LH+(l?.0:0);
  const hero=x===HERO.x&&k===HERO.k&&l===HERO.l&&s===1;
  if(hero){hu(x,y,z,4,{l:3,cols:[0x33b6ff,C.lav,0x8f62ff]});}else if(rnd()<.8)hu(x,y,z,4);
  if(l){const f=(ri%2===0)?1:-1; B(x+f*.545,y-.125,z,.02,.1,.42,C.white,4);
   if(x===.85||x===5.15){const bay=String((k*2+(s>0?1:2))*2-(x>3?1:0)).padStart(2,'0');label(`01-${bay}-${l+1}`,x+(x<3?.56:-.56),y-.075,z,.09,4,{fg:'#0B1F44',ry:x<3?Math.PI/2:-Math.PI/2,min:0});}}}});
const heroZ=Z0-(HERO.k+.5)*BAY-.66;
const heroBox=B(HERO.x,HERO.l*LH-.16,heroZ,1.2,1.98,1.34,C.cyan,7);heroBox.hero=1;
const heroLab=label('BIN 01-13-2',HERO.x-.62,HERO.l*LH+2.06,heroZ,.34,4,{bg:'#00b4ff',fg:'#04122e',ry:-Math.PI/2,min:0});

/* ---------- zone 5 · activity area, resource ---------- */
B(3,.026,-7,3.1,.01,22,0x5b35c9,5);
for(const s of[-1,1])B(3+s*1.5,.03,-7,.09,.02,22,C.purple,5,{em:1});
for(let z=2;z>-27;z-=1.3)B(3,.04,z,.16,.02,.7,C.cyan,5,{em:1.1});
label('ACTIVITY AREA · PICK',3,.06,-13.6,.36,5,{rx:FL,min:0});
const fk=forklift(C.purple,'FL-01',{cols:[0x33b6ff,C.lav,0x8f62ff]});
function forklift(body,tag,load){const z=5,g=group(3,0,-12); // front = -z
  B(0,.28,.35,1.15,.75,1.7,body,z,{g});B(0,1.03,.85,1.1,.35,.65,C.dark,z,{g});B(0,.45,1.22,1.05,.5,.12,C.white,z,{g});
  for(const a of[-1,1]){B(a*.5,1.0,.95,.07,1.25,.07,C.dark,z,{g});B(a*.5,1.0,-.35,.07,1.25,.07,C.dark,z,{g});B(a*.3,.1,-.62,.1,2.5,.12,C.steel,z,{g});B(a*.25,.1,-1.25,.12,.05,1.2,C.steel,z,{g});
    for(const b of[-.25,.95])Y(a*.55,.28,b,.56,.2,.56,C.dark,z,{g,rz:Math.PI/2,mid:1});}
  B(0,2.22,.3,1.15,.07,1.45,C.white,z,{g});B(0,1.05,.3,.42,.6,.3,C.orange,z,{g});S(0,1.66,.3,.28,.32,.28,C.skin,z,{g});Y(0,1.86,.3,.31,.1,.31,C.white,z,{g});
  S(.4,2.29,.8,.16,.16,.16,C.orange,z,{g,em:1.4});hu(0,.15,-1.3,z,{g,l:3,rot:1,...load});
  label(tag,0,.7,1.285,.3,5,{fg:'#0B1F44',g,min:0});return g;}

/* ---------- zone 6 · goods issue ---------- */
docks(ZN,-1,6,C.purple,'GI');
for(const x of[-14,-5,13]){lane(x,-24,-33.5,6,C.purple);for(const a of[-1,1])for(let k=0;k<5;k++)if(rnd()<.85)hu(x+a,0,-32.6+k*1.75,6,{wrap:k%2?C.blue:C.purple});}
truck(-14,ZN-.3,-1,0,C.blue);truck(-5,ZN-.3,-1,0,C.purple);
// moving things: each entry gets its group placed by update(T)
const movers=[];
if(!PROMO)truck(13,ZN-.3,-1,0,C.blue);
else{const g=group(0,0,0);truck(13,ZN-.3,-1,0,C.blue,g);movers.push([g,T=>g.position.set(0,0,-9*ss(6.35,7,T))]);
  // second forklift crosses in front of the racks
  const f=forklift(C.blue,'FL-02',{cols:[C.card,C.card3]});movers.push([f,T=>{f.position.set(mix(-15,16,lin(2.75,3.85,T)),0,7.7);f.rotation.y=-Math.PI/2;}]);
  // third one shuttles at goods receipt
  const h=forklift(C.purple,'FL-03',{cols:[C.card2,C.lav]});movers.push([h,T=>{h.position.set(1.2,0,mix(27,11,ss(1.05,2.3,T)));h.rotation.y=0;}]);
  // rooftop logo signs
  for(const[x,z,ry]of[[8.6,ZS-.1,0],[2,ZN+.1,Math.PI]]){const top=z>0?6.8:6.2;
    B(x,top+.5,z,10.4,4.5,.4,0x0a1a3d,0,{em:.35});for(const a of[-1,1])B(x+a*3.6,top,z,.25,.6,.25,C.steel,0);
    for(const a of[0,1])B(x,top+.42+a*4.5,z,10.6,.12,.5,a?C.blue:C.purple,0,{em:1.8});
    const t=new THREE.TextureLoader().load('logo-42x.png',()=>{window.logos=(window.logos||0)+1});t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(8.2,8.2*152/365),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
    m.position.set(x,top+2.8,z+(z>0?.22:-.22));m.rotation.y=ry;m.userData={zone:0,min:0,max:1};scene.add(m);labels.push(m);}
}
label('STAGING AREA · GI',-9.5,.03,-22.6,1.0,6,{rx:FL});person(-1.6,-30,6,.6,C.orange);person(9.4,-27,6,2.2,C.purple);

/* ---------- material: blueprint → solid ---------- */
const U={uP:{value:new Float32Array(8)},uTh:{value:0},uWire:{value:new THREE.Color(0x35c8ff)},uT:{value:0}};
const ZH=[PROMO?11.5:7,6,4.6,8.6,9,2.6,6,1e3];
const VH=`attribute vec3 iSize;attribute vec3 iInfo;varying vec3 vL;varying vec3 vS;varying vec2 vI;varying float vWY;\n`;
const VB=`\n vL=position*iSize;vS=iSize*.5;vI=iInfo.xy;vWY=(instanceMatrix*vec4(position,1.)).y;\n`;
const FH=(kind)=>`uniform float uP[8];uniform float uTh;uniform vec3 uWire;varying vec3 vL;varying vec3 vS;varying vec2 vI;varying float vWY;
const float ZH[8]=float[8](${ZH.map(v=>v.toFixed(2)).join(',')});float bpGlow=0.;float bpWire=0.;
float bpEdge(){${kind==='box'?`vec3 d=vS-abs(vL);return max(min(d.x,d.y),min(max(d.x,d.y),d.z));`:kind==='cyl'?`return max(vS.y-abs(vL.y),vS.x-length(vL.xz));`:`return 1.;`}}
void bp(float dist){int z=int(vI.x+.5);float p=uP[z];float f=p*(ZH[z]+1.6)-1.35;
 if((vWY<f&&p>0.)||p>=1.){bpGlow=(p<1.)?smoothstep(.3,0.,f-vWY):0.;return;}
 float e=bpEdge();float w=max(.012,fwidth(e)*.9);float a=e<w?mix(.62,.16,smoothstep(12.,95.,dist)):${kind==='sph'?'.13':'.04'};
 if(z==7)a=e<w*2.2?1.:.1;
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
if(PROMO)for(const g of belt)movers.push([g,T=>g.position.set(mix(-.75,.6,lin(1.7,3.2,T)),0,0)]);
const moving=new Set(movers.map(m=>m[0]));movers.forEach(m=>scene.add(m[0]));
const dyn=[];const mm=new THREE.Matrix4();
for(const k in items){const L=items[k],g=geos[k].clone(),n=L.length,sz=new Float32Array(n*3),inf=new Float32Array(n*3);
  const M=new THREE.InstancedMesh(g,mat(k),n);M.customDepthMaterial=dmat(k);M.castShadow=M.receiveShadow=true;M.frustumCulled=false;
  L.forEach((it,i)=>{if(it.g){it.g.updateMatrixWorld(true);mm.multiplyMatrices(it.g.matrixWorld,it.m);}else mm.copy(it.m);M.setMatrixAt(i,mm);M.setColorAt(i,tmpC.set(it.col));sz.set(it.size,i*3);inf.set([it.zone,it.em,0],i*3);if(it.g===fk||it.hero||moving.has(it.g))dyn.push([M,i,it]);});
  g.setAttribute('iSize',new THREE.InstancedBufferAttribute(sz,3));g.setAttribute('iInfo',new THREE.InstancedBufferAttribute(inf,3));scene.add(M);}
scene.add(fk);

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
 [0,  34,40,84, 0,0,0],[.5,24,27,70, 0,0,8],[1, 8,8.5,56, 4,2,30],[1.5,4,3.1,39, 6.4,1.5,23],[1.8,4,3,35, 6,1.4,23],[2,3.2,3.5,31, 8.4,1.2,21],
 [2.5,1.2,4.4,23.6, 11.6,1.3,13.4],[3,1.2,6.5,18, 4,2.2,0],[3.5,2,16,23, 3.4,.6,-5],[4,3,4.6,7.5, 3.2,3,-8],[4.5,1.9,3.3,-3.2, 5.15,3.15,-6.2],[5,3,3.6,-6.6, 3,1.6,-18],
 [5.5,3,4.4,-11.5, 3,.8,-20.5],[6,3,3.4,-19.5, 2.4,1.5,-32],[6.35,8,4,-24, -2,1.2,-33],[6.65,20,13,-35, -2,1,-24],[7,38,38,-74, 0,0,-2]
]:[
 [0,  36,29,72, 0,0,0],[.5,25,20,63, 0,0,9],[1, 9,7.5,54, 4,2,30],[1.5,4,3.1,38.4, 7,1.5,23],[1.8,4,2.9,35, 6,1.4,23],[2,3.2,3.2,31, 8,1.3,20.5],
 [2.5,2.2,3.7,22.6, 11.5,1.5,13.4],[3,.4,6.2,17.5, 4.5,2.2,0],[3.5,-1,13,19, 5.5,.6,-5.5],[4,3,4.5,7, 3.2,3,-8],[4.5,2.0,3.1,-3.6, 5.15,2.85,-6.1],[5,3,3.5,-6.6, 3,1.8,-18],
 [5.5,3,3.9,-11.6, 3,1.1,-21],[6,3,3.2,-19.5, 2.4,1.5,-32],[6.35,8,3.8,-24, -2,1.2,-33],[6.65,19,11,-34, -2,1,-24],[7,35,25.5,-57, 0,0,-3]];
function path(T){let i=0;while(i<K.length-2&&T>=K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],u=(T-a[0])/h,o=[];
  const tan=(j,c)=>{if(j===0)return(K[1][c]-K[0][c])/(K[1][0]-K[0][0]);if(j===K.length-1)return 0;const p=K[j-1],q=K[j],r=K[j+1],h0=q[0]-p[0],h1=r[0]-q[0],d0=(q[c]-p[c])/h0,d1=(r[c]-q[c])/h1;if(d0*d1<=0)return 0;const w1=2*h1+h0,w2=h1+2*h0;return(w1+w2)/(w1/d0+w2/d1);};
  for(let c=1;c<7;c++){const m0=tan(i,c)*h,m1=tan(i+1,c)*h,u2=u*u,u3=u2*u;o.push((2*u3-3*u2+1)*a[c]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b[c]+(u3-u2)*m1);}return o;}
function ss(a,b,x){x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);}function lin(a,b,x){return Math.min(1,Math.max(0,(x-a)/(b-a)));}function mix(a,b,t){return a+(b-a)*t;}
const REV=[[.12,.92],[1.02,1.55],[2,2.5],[2.98,3.5],[3.95,4.42],[4.95,5.35],[5.95,6.42]];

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
if(PROMO){const a=PORT?[0,36,38,80,0,0,2]:[0,39,25,68,-1,0,4];K[0]=a;K[1]=PORT?[.5,24,24,66,0,0,10]:[.5,25,17,60,0,0,11];K[K.length-1]=PORT?[7,38,38,-74,0,0,-2]:[7,38,26,-62,-1,0,-4];}
window.renderT=(T)=>{
  let c=path(Math.max(0,T));if(T<0){const e=1-Math.pow(-T,3);c=c.map((v,i)=>mix(IN[i],v,e));}cam.position.set(c[0],c[1],c[2]);cam.lookAt(c[3],c[4],c[5]);
  if(PROMO)BUILD.forEach(([a,b],i)=>U.uP.value[i]=lin(a,b,T+1));else REV.forEach(([a,b],i)=>U.uP.value[i]=lin(a,b,T));U.uP.value[7]=0;
  // forklift
  const a=lin(4.7,6,T),turn=ss(6,6.5,T);fk.position.set(mix(3,-1.5,turn),0,mix(-11.2,-25.5,a)-turn*3);fk.rotation.y=turn*.9;fk.updateMatrixWorld(true);
  for(const[g,up]of movers){up(T);g.updateMatrixWorld(true);}
  for(const[M,i,it]of dyn){if(it.hero){const k=ss(4.22,4.4,T)*(1-ss(4.95,5.1,T))||1e-4;mm.copy(it.m).scale(new THREE.Vector3(k,k,k));}else mm.multiplyMatrices(it.g.matrixWorld,it.m);M.setMatrixAt(i,mm);M.instanceMatrix.needsUpdate=true;}
  for(const l of labels){const z=l.userData;l.material.opacity=mix(z.min,z.max,ss(.35,.95,U.uP.value[z.zone]));}
  heroLab.material.opacity=ss(4.28,4.42,T)*(1-ss(4.95,5.1,T));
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
