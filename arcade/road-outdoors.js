'use strict';
(()=>{
const W=336,H=342,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rect(c,x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function dot(c,x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function path(c,p,f){c.fillStyle=f;c.beginPath();c.moveTo(...p[0]);for(const x of p.slice(1))c.lineTo(...x);c.closePath();c.fill()}
function text(c,s,x,y,f='#fff6da',n=11){c.textAlign='center';c.font='800 '+n+'px system-ui';c.fillStyle=f;c.fillText(s,x,y)}
function sky(c,a,b){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);rect(c,0,0,W,H,g)}
function racer({active,pts,boom,end,ui}){
 const roads=[
  {name:'COUNTRY LINE',sky:'#294a71',haze:'#f8ad77',hill:'#48676c',grass:'#39473e',field:'#303d37',phase:0},
  {name:'MIDNIGHT CITY',sky:'#131736',haze:'#a96f96',hill:'#413657',grass:'#342e46',field:'#2a253e',phase:1.9},
  {name:'LAKE SHORE',sky:'#214762',haze:'#a8ded2',hill:'#457b83',grass:'#355a58',field:'#2b4e51',phase:4.1}
 ];
 const paint=['#df5855','#6ba7b5','#f0b965','#b187ce'],lane=i=>[-.68,0,.68][i],runLength=2900,view=640;
 let x=0,vx=0,aim=null,z=0,speed=110,turbo=68,lives=3,course=0,distance=0,next=115,spawned=0,grace=0,heat=0,combo=0,passed=0,traffic=[],note='',noteTime=0,tilt=0,braking=false;
 let runBest=Number(ui.read('racer:best-combo',0))||0;
 const curve=(d,r)=>Math.sin(d/340+r.phase)*.68+Math.sin(d/695+r.phase)*.32;
 const announce=(message,seconds=1.45)=>{note=message;noteTime=seconds};
 function spawn(){
  const i=spawned++===0?(Math.random()<.5?0:2):Math.floor(Math.random()*3),pickup=(ui.remix?passed%4===3:passed%6===5)&&traffic.length%2===0;
  traffic.push({u:lane(i),at:z+view,velocity:pickup?0:35+Math.random()*28,tint:paint[(passed+traffic.length)%4],pickup,live:true});
 }
 function car(c,cx,cy,k,color,angle=0){
  c.save();c.translate(cx,cy);c.rotate(angle);c.scale(k,k);
  c.beginPath();c.ellipse(1,5,29,9,0,0,Math.PI*2);c.fillStyle='#11141aba';c.fill();
  rect(c,-22,-12,8,18,'#111720',3);rect(c,14,-12,8,18,'#111720',3);
  const body=c.createLinearGradient(0,-35,0,6);body.addColorStop(0,'#fff4c7');body.addColorStop(.32,color);body.addColorStop(1,'#37404d');
  path(c,[[-21,3],[-19,-15],[-12,-31],[12,-31],[19,-15],[21,3],[15,8],[-15,8]],body);
  path(c,[[-12,-23],[-7,-30],[7,-30],[12,-23],[9,-15],[-9,-15]],'#25334a');
  path(c,[[-9,-22],[-6,-28],[7,-28],[8,-25]],'#b8d3dcaa');
  rect(c,-18,-3,8,3,'#ff524e',1);rect(c,10,-3,8,3,'#ff524e',1);
  rect(c,-5,1,10,3,'#f4efe4',1);c.restore();
 }
 function roadshape(c,y,span,center,base){
  path(c,[[0,115],[W,115],[W,H],[0,H]],base.grass);
  for(let step=0;step<44;step++){
   const p=step/44,q=(step+1)/44,m=(p+q)/2,a=y(p),b=y(q)+.65;
   const s=span(p),t=span(q),cx=center(p),dx=center(q);
   const band=Math.floor((z+view*(1-m))/29);
   if(band%2)rect(c,0,a,W,b-a,base.field);
   const quad=(l,r,color)=>path(c,[[cx+s*l,a],[cx+s*r,a],[dx+t*r,b],[dx+t*l,b]],color);
   quad(-1.08,1.08,band%2?'#dbc5aa':'#ac5751');
   quad(-1,1,band%2?'#373840':'#34353e');
   if(band%3!==0){quad(-.345,-.324,'#f1d8aa');quad(.324,.345,'#f1d8aa')}
  }
 }
 return {press:k=>{if(k==='left'||k==='right')aim=null},steer:k=>{aim=clamp((k-168)/114,-1.02,1.02)},status:()=>roads[course].name+' · '+lives+' REPAIRS',
 step(d){
  grace=Math.max(0,grace-d);noteTime=Math.max(0,noteTime-d);
  const brake=braking=active('brake'),boost=!brake&&active('fire')&&turbo>1;
  const turn=(Number(active('right'))-Number(active('left')));
  const bend=curve(distance+140,roads[course])-curve(distance,roads[course]);
  if(ui.remix&&boost&&Math.abs(x)>.86)heat*=.993;
  const wanted=aim!==null?clamp((aim-x)*5,-2.7,2.7):turn*2.15;
  vx+=(wanted-vx)*Math.min(1,d*12);
  x=clamp(x+(vx-bend*(speed/210)*.64)*d,-1.12,1.12);
  tilt+=(vx*.095-tilt)*Math.min(1,d*8);
  const shoulder=Math.abs(x)>.92;
  heat+=(Number(boost)-heat)*Math.min(1,d*4);
  turbo=clamp(turbo+(boost?-37:ui.remix?0:8)*d,0,100);
  const old=z,target=brake?70:shoulder?100:boost?303:185+course*16;
  speed+=(target-speed)*Math.min(1,d*(brake?4.7:boost?2.2:shoulder?4:1.7));
  z+=speed*d;distance+=speed*d;
  ui.motor?.(speed,boost);
  if(z>next){next=z+215+Math.random()*92-course*22;spawn()}
  for(const p of traffic){
   const before=p.at;p.at+=p.velocity*d;
   if(!p.live||old+2>=before||z+2<p.at)continue;
   p.live=false;const off=Math.abs(x-p.u);
   if(p.pickup){if(off<.24){turbo=Math.min(100,turbo+42);pts(40);ui.track?.('boost');boom(168+x*114,283,'#ffe197');announce('BOOST REFILL');ui.ping(850)}}
   else if(off<.24&&grace===0){
    lives--;grace=1.6;speed*=.42;combo=0;boom(168+x*114,286,'#ff9271',20);announce('CONTACT · '+lives+' REPAIRS LEFT');ui.ping(200,.13);
    if(!lives){end(roads[course].name+' · '+passed+' passes');return}
   }else if(off>=.24){
    passed++;ui.track?.('pass');
    if(off<.46){
     combo++;if(combo>runBest){runBest=combo;ui.write('racer:best-combo',runBest)}
     pts(50+Math.min(combo,8)*15);turbo=Math.min(100,turbo+19);announce('NEAR MISS ×'+combo);ui.ping(670+combo*38,.08);
    }else {pts(boost?30:15);turbo=Math.min(100,turbo+(ui.remix?0:7))}
   }
  }
  traffic=traffic.filter(p=>p.at>z-68);
  if(distance>=runLength){
   distance-=runLength;course=(course+1)%roads.length;const n=Math.floor(z/runLength);
   ui.track?.('route',n,'max');pts(250);turbo=Math.min(100,turbo+35);traffic=[];next=z+150;announce('ROUTE CLEARED · +250',2);ui.ping(880,.2);
  }
 },
 draw(c,t){
  const r=roads[course],horizon=116,y=p=>horizon+(H-horizon)*p*p,span=p=>14+150*p*p;
  const center=p=>168+(curve(distance+(1-p)*view,r)-curve(distance,r))*79*(1-p)*(.5+p);
  sky(c,r.sky,r.haze);dot(c,course===1?255:239,69,course===1?16:28,course===1?'#ded8f0':'#ffe4ad');
  for(let i=-1;i<12;i++){
   const u=i*35,y=76+(i*37+120)%42;
   if(course===1){
    rect(c,u,y,24,120-y,i%2?'#302c4a':'#483651');
    for(let col=0;col<2;col++)for(let h=0;h<3;h++)if((i+h+col)%3)rect(c,u+5+8*col,y+5+h*7,2,3,'#f3b774');
   }else path(c,[[u-18,118],[u+18,y],[u+52,118]],i%2?r.hill:course===2?'#497581':'#56676b');
  }
  roadshape(c,y,span,center,r);
  for(let i=14;i>=0;i--){
   const p=1-((Math.ceil(z/56)*56+56*i-z)/view);if(p<.04||p>1)continue;
   const yy=y(p),cx=center(p),s=span(p),k=.23+.84*p*p;
   for(const sign of [-1,1]){
    const xx=cx+sign*(s*1.24+5);
    if(course===0){path(c,[[xx-8*k,yy],[xx,yy-30*k],[xx+8*k,yy]],'#152e2b');path(c,[[xx-6*k,yy-7*k],[xx,yy-25*k],[xx+4*k,yy-7*k]],'#4f6b55')}
    if(course===1){rect(c,xx,yy-30*k,2*k,30*k,'#a9a1bd');dot(c,xx+sign*3*k,yy-30*k,4*k,'#f7d6a05b');dot(c,xx+sign*3*k,yy-30*k,1.8*k,'#ffe0a4')}
    if(course===2){rect(c,xx,yy-10*k,3*k,10*k,'#d1c2a6');rect(c,xx,yy-10*k,10*k,2*k,'#a6cbd0')}
   }
  }
  for(const p of [...traffic].sort((a,b)=>b.at-a.at)){
   const f=1-(p.at-z)/view;if(f<0||f>1.065||!p.live)continue;
   const py=horizon+173*f*f,px=center(Math.min(f,1))+p.u*(15+99*f*f),k=.12+.74*f*f;
   if(p.pickup){dot(c,px,py,12*k,'#ffc86266');dot(c,px,py,8*k,'#ffda80');text(c,'✦',px,py+3*k,'#4c3826',11*k)}
   else car(c,px,py,k,p.tint,(center(f+.01)-center(f))*.075);
  }
  const px=168+x*114;
  if(heat>.07){const g=c.createLinearGradient(0,280,0,H);g.addColorStop(0,'#97e6ff');g.addColorStop(1,'#f1834500');c.globalAlpha=heat;path(c,[[px-12,284],[px-5,284],[px-7,H-4],[px-10,H-12]],g);path(c,[[px+5,284],[px+12,284],[px+10,H-12],[px+7,H-4]],g);c.globalAlpha=1}
  if(grace===0||Math.floor(t*14)%2){
   car(c,px,289,1.04,'#efb75e',tilt);
   if(braking){for(const side of [-1,1]){dot(c,px+side*13,288,6,'#ff584860');dot(c,px+side*13,288,2.3,'#ffc499')}}
  }
  rect(c,10,309,96,22,'#101722ed',5);rect(c,14,324,88,3,'#ffffff35',2);rect(c,14,324,88*turbo/100,3,'#ffd27a',2);
  text(c,'BOOST '+Math.round(turbo)+'%',58,319,'#fff1d9',9);
  rect(c,241,308,85,23,'#101722ed',5);text(c,Math.round(speed*.77)+' KM/H',283,323,'#fff1d9',11);
  if(noteTime>0){
   rect(c,67,23,202,25,'#171d2fdc',6);text(c,note,168,40,'#ffe1a3',12);
  }else{
   text(c,Math.round(distance/runLength*100)+'% TO NEXT ROUTE',168,26,'#fff3e5',9);
   if(runBest)text(c,'BEST NEAR MISS CHAIN ×'+runBest,168,41,'#fff1d5',8);
  }
 }};
}
function platform({active,pts,boom,end,ui}){
 const maps=[
 {title:'ORCHARD',bg:['#345a58','#8bab77'],ground:'#657a4c',length:1632,segments:[[0,294,313],[352,282,244],[625,278,278],[951,286,280],[1272,276,360]],ledge:[[163,235,67],[402,206,62],[745,206,69],[1050,215,73],[1400,194,69]]},
 {title:'MARSH',bg:['#244962','#6b9290'],ground:'#526d5b',length:1900,segments:[[0,294,244],[293,263,230],[570,283,277],[900,241,244],[1198,283,273],[1524,252,376]],ledge:[[115,223,65],[367,187,63],[669,212,76],[973,172,49],[1260,210,62],[1588,181,85]]},
 {title:'LIGHTHOUSE',bg:['#3d3c73','#a886a0'],ground:'#635e82',length:2096,segments:[[0,294,272],[326,264,236],[616,228,205],[879,288,302],[1241,244,205],[1502,265,238],[1797,229,300]],ledge:[[150,224,67],[428,198,71],[690,155,62],[969,225,65],[1320,177,72],[1580,192,64],[1873,157,83]]}
 ];
 let level=0,lives=ui.remix?3:4,x,y,vx,vy,on=false,jump=0,grace=0,checkpoint=0,stage,platforms,coins,mobs,done=false,endWait=0;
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
  if(!ui.remix&&check>checkpoint&&check%2===0){checkpoint=check;ui.track?.('checkpoint');pts(40);ui.ping(770,.13)}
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
 function spawnTarget(){const dir=Math.random()>.5?1:-1;targets.push({x:dir>0?-34:W+34,y:108+Math.random()*141,v:dir*((ui.remix?72:52)+wave*19+Math.random()*35),type:Math.random()<(ui.remix?.37:.24)?'decoy':'buck',on:true})}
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
