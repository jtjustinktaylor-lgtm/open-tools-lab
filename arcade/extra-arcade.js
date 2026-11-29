'use strict';
(()=>{
const W=336,H=342,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rect(c,x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function dot(c,x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function path(c,p,f){c.fillStyle=f;c.beginPath();c.moveTo(...p[0]);for(const x of p.slice(1))c.lineTo(...x);c.closePath();c.fill()}
function text(c,s,x,y,f='#fff6da',n=11){c.textAlign='center';c.font='800 '+n+'px system-ui';c.fillStyle=f;c.fillText(s,x,y)}
function sky(c,a,b){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);rect(c,0,0,W,H,g)}
function racer({active,pts,boom,end,ui}){
 const routes=[['COUNTRY LINE','#263854','#e4a87b'],['MIDNIGHT CITY','#1e245a','#b06790'],['LAKE SHORE','#1c526e','#70b1b2']];
 let x=168,aim=null,z=0,speed=107,turbo=60,lives=3,course=0,routesCleared=0,time=0,next=1,grace=0,traffic=[],passed=0;
 const colors=['#f59389','#89cfdd','#fece89','#d49df6'];
 const lane=k=>[97,168,239][k];
 function spawn(){const laneId=Math.floor(Math.random()*3);traffic.push({x:lane(laneId),z:z+360,c:colors[(passed+traffic.length)%4],kind:(passed+traffic.length+course)%5===4?'boost':'car',on:true})}
 return {press:k=>{if(k==='left'||k==='right')aim=null},steer:k=>aim=k,status:()=>routes[course][0]+' · '+lives+' REPAIRS',
 step(d){
  time+=d;next-=d;grace=Math.max(0,grace-d);
  const nitro=active('fire')&&turbo>0,old=z;
  turbo=clamp(turbo+(nitro?-42:7)*d,0,100);speed+=( (nitro?242:119+course*13)-speed)*d*3;
  x=clamp(aim!==null?x+clamp(aim-x,-245*d,245*d):x+(Number(active('right'))-Number(active('left')))*218*d,83,254);
  z+=speed*d;
  if(next<=0){next=Math.max(.55,1.27-course*.18)+Math.random()*.38;spawn()}
  for(const p of traffic)if(p.on&&old<p.z&&z>=p.z){
   const hit=Math.abs(x-p.x)<22;p.on=false;
   if(p.kind==='boost'){if(hit){turbo=Math.min(100,turbo+42);pts(40);ui.track?.('boost');boom(x,295,'#ffe197');ui.ping(850)}}
   else if(hit&&grace===0){lives--;grace=1.6;speed=36;boom(x,298,'#fea18c',18);ui.ping(210,.13);if(!lives){end('Out of repairs on '+routes[course][0].toLowerCase());return}}
   else if(!hit){passed++;ui.track?.('pass');pts(nitro?30:15);turbo=Math.min(100,turbo+10);ui.ping(nitro?660:540,.05)}
  }
  traffic=traffic.filter(v=>v.z>z-52);
  if(time>21){time=0;course=(course+1)%routes.length;routesCleared++;ui.track?.('route',routesCleared,'max');pts(250);turbo=Math.min(100,turbo+35);traffic=[];next=.2;ui.ping(880,.2)}
 },
 draw(c,t){
  const [,a,b]=routes[course];sky(c,a,b);dot(c,266,68,28,'#ffe6aa');
  for(let i=-1;i<12;i++){const y=140-(i*13)%50;path(c,[[i*36,152],[i*36+28,y],[i*36+57,152]],i%2?'#465565':'#544e67')}
  rect(c,0,151,W,H-151,course===1?'#3c3150':'#504e4e');
  path(c,[[143,152],[194,152],[304,342],[32,342]],'#272b37');
  path(c,[[143,152],[147,152],[42,342],[32,342]],'#f3ad87');path(c,[[191,152],[195,152],[304,342],[293,342]],'#f3ad87');
  for(let k=0;k<13;k++){
   const f=(k/13+z/435)%1,y=153+189*f*f,wide=f*f;
   for(const w of [-1,1])rect(c,168+w*(10+36*wide),y,1+4*wide,2+16*wide,'#fff0b0',1);
  }
  for(const p of [...traffic].reverse())if(p.on&&p.z-z<=360){
   const f=clamp(1-(p.z-z)/360,0,1),px=168+(p.x-168)*f,py=153+145*f*f,k=.3+.7*f;
   if(p.kind==='boost'){dot(c,px,py,10*k,'#ffe278');text(c,'✦',px,py+3*k,'#4c3826',11*k);continue}
   rect(c,px-12*k,py-17*k,24*k,31*k,'#1c202c',5*k);rect(c,px-10*k,py-19*k,20*k,29*k,p.c,4*k);rect(c,px-7*k,py-13*k,14*k,8*k,'#1f2a40',2);dot(c,px-7*k,py+7*k,2*k,'#ff7189');dot(c,px+7*k,py+7*k,2*k,'#ff7189');
  }
  if(grace===0||Math.floor(t*14)%2){rect(c,x-13,278,26,38,'#1e1f2e',6);rect(c,x-11,274,22,35,'#fdf2aa',5);rect(c,x-8,283,16,10,'#35566b',2);rect(c,x-7,298,14,5,'#aa653c',1)}
  rect(c,11,320,93,13,'#1b2132',4);rect(c,13,322,89*turbo/100,9,'#ffca79',3);text(c,'BOOST',56,330,'#fff1d9',8);
  text(c,'NEXT ROUTE '+Math.ceil(21-time)+'s',249,330,'#ffe8b3',9);
 }};
}
function platform({active,pts,boom,end,ui}){
 const maps=[
 {title:'ORCHARD',bg:['#345a58','#8bab77'],ground:'#657a4c',length:1632,segments:[[0,294,313],[352,282,244],[625,278,278],[951,286,280],[1272,276,360]],ledge:[[163,235,67],[402,206,62],[745,206,69],[1050,215,73],[1400,194,69]]},
 {title:'MARSH',bg:['#244962','#6b9290'],ground:'#526d5b',length:1900,segments:[[0,294,244],[293,263,230],[570,283,277],[900,241,244],[1198,283,273],[1524,252,376]],ledge:[[115,223,65],[367,187,63],[669,212,76],[973,172,49],[1260,210,62],[1588,181,85]]},
 {title:'LIGHTHOUSE',bg:['#3d3c73','#a886a0'],ground:'#635e82',length:2096,segments:[[0,294,272],[326,264,236],[616,228,205],[879,288,302],[1241,244,205],[1502,265,238],[1797,229,300]],ledge:[[150,224,67],[428,198,71],[690,155,62],[969,225,65],[1320,177,72],[1580,192,64],[1873,157,83]]}
 ];
 let level=0,lives=4,x,y,vx,vy,on=false,jump=0,grace=0,checkpoint=0,stage,platforms,coins,mobs,done=false,endWait=0;
 function field(){
  stage=maps[level];platforms=[...stage.segments,...stage.ledge];coins=[];for(const [a,b,len] of platforms)for(let j=20;j<len-12;j+=34)coins.push({x:a+j,y:b-23,on:true});
  mobs=stage.segments.slice(1,-1).map(([a,b,len])=>({x:a+57,y:b-11,dir:1,min:a+18,max:a+len-16,on:true}));checkpoint=0;reset();
 }
 function reset(){const [a,b]=stage.segments[checkpoint];x=a+27;y=b-13;vx=0;vy=0;on=true;grace=1.05;jump=0}
 function lose(){lives--;if(lives<=0){end('Out of hearts in '+stage.title.toLowerCase());return}reset();ui.ping(220,.14)}
 field();
 return {press:k=>{if(k==='fire'||k==='up')jump=.15},steer(){},status:()=>stage.title+' · '+lives+' HEARTS',
 step(d){
  if(done){endWait-=d;if(endWait<=0)end('All three stages cleared!');return}
  grace=Math.max(0,grace-d);jump=Math.max(0,jump-d);
  const dist=Number(active('right'))-Number(active('left'));vx+=((dist*158)-vx)*d*(on?16:9);
  if(on&&jump>0){on=false;jump=0;vy=-376;ui.ping(430,.08)}
  const prev=y;
  vy+=((active('fire')||active('up'))&&vy<0?840:1170)*d;y+=vy*d;x=clamp(x+vx*d,10,stage.length-8);on=false;
  for(const [a,b,len] of platforms)if(x+7>a&&x-7<a+len&&vy>=0&&prev+13<=b+.1&&y+13>=b){y=b-13;vy=0;on=true}
  const check=stage.segments.findIndex(([a,b,len])=>x>a+27&&x<a+len-12&&Math.abs(y+13-b)<1.7);
  if(check>checkpoint&&check%2===0){checkpoint=check;ui.track?.('checkpoint');pts(40);ui.ping(770,.13)}
  for(const coin of coins)if(coin.on&&Math.abs(x-coin.x)<15&&Math.abs(y-coin.y)<21){coin.on=false;ui.track?.('coin');pts(10);boom(coin.x,coin.y,'#ffdf91',6);ui.ping(650,.045)}
  for(const m of mobs)if(m.on){
   m.x+=m.dir*(47+level*9)*d;if(m.x<m.min||m.x>m.max)m.dir*=-1;
   if(Math.abs(x-m.x)<18&&Math.abs(y-m.y)<19){
    if(vy>32&&prev<m.y-7){m.on=false;vy=-270;pts(50);boom(m.x,m.y,'#e7c0ff',10);ui.ping(730)}
    else if(grace===0){lose();return}
   }
  }
  if(y>H+45){lose();return}
  if(x>stage.length-36&&on){pts(300);ui.track?.('stage',level+1,'max');if(level<2){level++;lives=Math.min(4,lives+1);field();ui.ping(950,.2)}else{done=true;endWait=.3}}
 },
 draw(c,t){
  sky(c,...stage.bg);dot(c,265,69,27,'#ffe6a9');
  const cam=clamp(x-115,0,stage.length-W);c.save();c.translate(-cam*.36,0);
  for(let i=-1;i<23;i++){const a=i*79;path(c,[[a,223],[a+36,153-(i*17%48)],[a+92,223]],i%2?'#466871a0':'#62848baa');rect(c,a,223,98,120,'#537078ab')}
  c.restore();c.save();c.translate(-cam,0);
  for(const [a,b,l] of platforms){rect(c,a,b,l,stage.ledge.some(p=>p[0]===a)?13:90,stage.ground,3);rect(c,a,b,l,4,'#dbebb3',2)}
  for(const p of coins)if(p.on){dot(c,p.x,p.y,6,'#ffd383');dot(c,p.x,p.y,2,'#fff1ce')}
  for(const m of mobs)if(m.on){rect(c,m.x-11,m.y-9,22,20,'#b796e8',7);dot(c,m.x-4,m.y-2,2,'#222c45');dot(c,m.x+4,m.y-2,2,'#222c45')}
  const cp=stage.segments[checkpoint];rect(c,cp[0]+28,cp[1]-45,2,44,'#eee6bf');path(c,[[cp[0]+30,cp[1]-45],[cp[0]+47,cp[1]-41],[cp[0]+30,cp[1]-34]],'#92ebcf');
  const finish=stage.segments.at(-1);rect(c,stage.length-35,finish[1]-71,3,71,'#f5eeb8');path(c,[[stage.length-33,finish[1]-70],[stage.length-5,finish[1]-63],[stage.length-33,finish[1]-54]],'#ffce85');
  if(grace===0||Math.floor(t*13)%2){rect(c,x-10,y-11,20,24,'#f0a97e',5);rect(c,x-12,y-12,24,6,'#faffd9',3);dot(c,x+(vx>=0?4:-4),y-3,2,'#252638');rect(c,x-8,y+10,6,5,'#393651',2);rect(c,x+2,y+10,6,5,'#393651',2)}
  c.restore();text(c,'STAGE '+(level+1)+' / 3',52,22,'#fff7d7',9);rect(c,220,16,102,5,'#1d293b',3);rect(c,220,16,102*x/stage.length,5,'#ffdb99',3);
 }};
}
function deer({pts,boom,end,ui}){
 const field=[['DAWN','#213a4b','#869b7b'],['HIGH MEADOW','#49727c','#a3b78d'],['DUSK','#30264e','#9e7471']];
 let t=0,wave=0,clock=15,spawn=.2,focus=0,ready=0,chain=0,targets=[],hits=0,total=0,flash=null;
 function spawnTarget(){const dir=Math.random()>.5?1:-1;targets.push({x:dir>0?-34:W+34,y:108+Math.random()*141,v:dir*(52+wave*19+Math.random()*35),type:Math.random()*.999<.24?'decoy':'buck',on:true})}
 function shoot(x,y){
  if(ready>0)return;ready=.165;
  const hit=targets.filter(d=>d.on&&Math.abs(d.x-x)<25&&Math.abs(d.y-y)<18).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
  if(hit){
   hit.on=false;const clean=hit.type==='buck';flash=[x,y,.35,clean?'#fff0a8':'#f4abc8'];chain=clean?chain+1:0;
   if(clean){hits++;total++;ui.track?.('hit');ui.track?.('chain',chain,'max');pts(100+Math.min(chain-1,6)*25);boom(hit.x,hit.y,'#fdd99a',12);ui.ping(720,.09)}
   else ui.ping(230,.12);
  }else{flash=[x,y,.25,'#e1edf780'];chain=0;ui.ping(300,.05)}
 }
 return {steer(){},aim:shoot,press:k=>{
  const on=targets.filter(d=>d.on&&d.x>10&&d.x<W-10);
  if(k==='left'||k==='right')focus=(focus+(k==='right'?1:-1)+Math.max(1,on.length))%Math.max(1,on.length);
  if(k==='fire'&&on.length){const d=on[focus%on.length];shoot(d.x,d.y)}
 },status:()=>field[wave][0]+' · '+Math.ceil(clock)+'s · '+chain+' CHAIN',
 step(d){
  t+=d;clock-=d;spawn-=d;ready=Math.max(0,ready-d);
  if(flash){flash[2]-=d;if(flash[2]<=0)flash=null}
  if(spawn<=0){spawn=Math.max(.46,1.15-wave*.22)+Math.random()*.42;spawnTarget()}
  for(const p of targets)p.x+=p.v*d;
  targets=targets.filter(p=>p.on&&p.x>-80&&p.x<W+80);
  if(clock<=0){
   const goal=5+wave;if(hits<goal||wave===2){if(hits>=goal){pts(500);ui.track?.('gallery',3,'max')}end(hits<goal?'Scored '+hits+' of '+goal+' buck targets':'All three galleries cleared');return}
   wave++;ui.track?.('gallery',wave,'max');hits=0;clock=15;targets=[];spawn=.18;pts(200);ui.ping(880,.18);
  }
 },
 draw(c){
  const [,a,b]=field[wave];sky(c,a,b);dot(c,256,66,31,'#ffe9b880');for(let i=0;i<24;i++){const x=i*15,y=111+(i*43)%70;
   path(c,[[x-16,y+90],[x,y],[x+18,y+90]],i%2?'#355e5d':'#466b64');}
  for(let i=0;i<5;i++)rect(c,0,203+i*27,W,26,i%2?'#47614f':'#516754');
  for(let i=0;i<24;i++){const x=(i*53)%W,y=260+(i*43)%71;path(c,[[x-4,y],[x,y-11],[x+2,y-2],[x+8,y-6],[x+5,y]],'#779576ad')}
  const on=targets.filter(p=>p.on&&p.x>10&&p.x<W-10);
  for(const p of targets){c.save();c.translate(p.x,p.y);if(p.v<0)c.scale(-1,1);
   const col=p.type==='buck'?'#ffca89':'#a6dae6';rect(c,-25,-13,51,31,'#202c3d62',6);
   rect(c,-19,-4,29,13,col,8);rect(c,6,-13,7,18,col,3);rect(c,9,-15,10,7,col,3);rect(c,-16,6,3,8,col,2);rect(c,3,6,3,8,col,2);
   if(p.type==='buck'){path(c,[[11,-13],[8,-26],[12,-22],[16,-27],[15,-12]],col)}
   else text(c,'DECOY',0,26,'#d6f3f6',7);
   c.restore();
  }
  if(on.length){const p=on[focus%on.length];c.strokeStyle='#ffefb080';c.lineWidth=1;c.strokeRect(p.x-25,p.y-16,50,34)}
  if(flash){const [x,y,life,color]=flash;c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.arc(x,y,9+(1-life)*8,0,Math.PI*2);c.stroke()}
  text(c,'BUCK TARGETS '+hits+' / '+(5+wave),80,21,'#fff2c9',10);text(c,'ROUND '+(wave+1)+' / 3',272,21,'#fff2c9',10);
 }};
}
window.extraArcade={racer,platform,deer};
})();
