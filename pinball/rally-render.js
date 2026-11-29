'use strict';
const {renderScene,arcadeLamps,arcadeDisplay}=window.pokeFeverArt({ctx,W,H,fill,line,polygon,ring,type});
function fill(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=color;ctx.fill()}
function line(points,color,width){ctx.beginPath();ctx.moveTo(points[0],points[1]);ctx.lineTo(points[2],points[3]);ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function polygon(points,fillColor,stroke,width=1){
 ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(const [x,y] of points.slice(1))ctx.lineTo(x,y);ctx.closePath();
 if(fillColor){ctx.fillStyle=fillColor;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function ring(x,y,r,color,width=1){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function type(text,x,y,color,size,align='center'){ctx.fillStyle=color;ctx.font=size+'px system-ui';ctx.textAlign=align;ctx.fillText(text,x,y)}
function trace(shot){ctx.beginPath();ctx.moveTo(...shot.entry);for(const p of shot.paths)ctx.bezierCurveTo(...p.slice(2));}
function steel(shot){
 if(shot.side){
  for(const [color,width] of [['#101a28',12],[shot.c+'79',8],['#1e2936',5],[shot.c,1.8]]){
   trace(shot);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
  }
  return;
 }
 const c=shot.c;
 function stroke(color,width){trace(shot);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}
 if(shot.returnFeed){
  stroke('#081421db',13);stroke('#a0afb38c',9);stroke('#17303c',7);stroke(c+'ca',2.4);
  ctx.save();ctx.setLineDash([3,7]);stroke('#e9fbef9a',1);ctx.restore();
  const [x,y]=shot.out;ring(x,y,6.5,c,1.2);ring(x,y,4,'#263a45',1.4);
  return;
 }
 if(shot.id==='C'){
   ctx.save();ctx.setLineDash([3,4]);stroke('#070f1988',13);stroke(c+'65',7);stroke('#dff8fa8a',1);ctx.restore();
   const [ex,ey]=shot.out;ring(ex,ey,7,c+'99',1);ring(ex,ey,10,c+'4d',1);type('RETURN',ex+11,ey+2,c+'b5',6,'left');
   return;
 }
 ctx.save();ctx.translate(2,4);stroke('#070e1ccc',18);ctx.restore();
 stroke('#171927',18);stroke('#b9bcd1',13);stroke('#293143',10);
 const cross=shot.id==='X'||shot.id==='Y';
 stroke(shot.id==='L'?'#2d6259':shot.id==='R'?'#6b482f':shot.id==='X'?'#7a456f':'#53467a',7);
 if(cross){ctx.save();ctx.setLineDash([5,7]);stroke(c+'b0',3);ctx.restore();}
 ctx.save();ctx.translate(-2.25,0);stroke('#edf4f3ec',1.45);ctx.restore();
 ctx.save();ctx.translate(2.25,0);stroke(c+'ee',1.6);ctx.restore();
 for(const t of [.10,.18,.26,.34,.43,.52,.61,.70,.79,.88,.97]){
  const [x,y]=routeCurve(shot,t),[nx,ny]=routeCurve(shot,t+.004),a=Math.atan2(ny-y,nx-x),cos=Math.cos(a+Math.PI/2),sin=Math.sin(a+Math.PI/2);
  line([x-cos*6,y-sin*6,x+cos*6,y+sin*6],'#ccd4dfac',1.3);
  fill(x-cos*6,y-sin*6,1.5,'#e1f3f2');fill(x+cos*6,y+sin*6,1.45,c);
 }
 const [x,y]=shot.out;ring(x,y,7,'#25394d',2);
}
function shotMarker(shot){
 const [x,y]=shot.entry,c=shot.c,lit=shotLatch.has(shot.id),active=liveBalls.some(b=>b.ride?.shot===shot);
 if(shot.returnFeed){
  const ready=rally?.next===shot.id,lit=active||ready;
  if(ready){const f=calmer.matches?0:Math.sin(sceneTime*11)*2;ring(x,y,14+f,c,1.5)}
  polygon([[x-10,y+7],[x-10,y-2],[x,y-11],[x+10,y-2],[x+10,y+7]],lit?c:'#12222d',c,1.7);
  type(shot.id,x,y+3,lit?'#132127':'#f6f2e7',9);
  type(shot.short,x,y+18,c,7);
  return;
 }
 if(shot.side){
  const job=workshopJobs[workshop.stage%workshopJobs.length],goal=job.event==='side'&&!workshop.hits.has(shot.id);
  if(goal)fill(x,y,16,c+'63');
  polygon([[x-11,y+4],[x-7,y-7],[x+6,y-7],[x+11,y+4],[x+5,y+11],[x-5,y+11]],goal?c:'#162333',c,1.2);
  type(shot.id,x,y+4,goal?'#202634':c,9);
  return;
 }
 if(shot.id==='C'){
  const missionReady=['ready','final-ready'].includes(tour.phase), armed=multiReady||missionReady;
  const hue=missionReady?'#8af8ff':multiReady?'#fff09e':active||lit?'#e9f8fc':c;
  if(armed){fill(x,y,23,hue+'40');ring(x,y,20,hue+'b0',1.3);}
  fill(x,y,16,'#111b29');ring(x,y,15,hue,2);
  fill(x,y,11,'#070d19');ctx.beginPath();ctx.arc(x,y,11,Math.PI,7);ctx.strokeStyle='#2c5678';ctx.lineWidth=3;ctx.stroke();
  ringBolts(x,y,15);
  type(missionReady?(tour.phase==='final-ready'?'FINAL':'TRIAL'):multiReady?'MULTIBALL':'SCOOP',x,y+28,hue,8);
 }else{
  const cross=shot.id==='X'||shot.id==='Y';
  const sl=shot.id==='L'||shot.id==='Y'?-1:1;
  const points=[[x-11,y+16],[x-10,y+4],[x-15,y+1],[x+sl*4,y-13],[x+14,y+4],[x+7,y+5],[x+6,y+16]];
  const target=tour.todo.has(shot.id), blink=target&&Math.floor(tour.time*5)%2===0;
  if(target)ring(x,y+3,20,blink?'#fff8bf':'#b5edee80',2);
  polygon(points,blink?'#fff4ad':lit||active?c:'#12242e',target?'#fff4ad':c,1.6);
  type(shot.id,x,y+10,blink||lit||active?'#132127':'#f0faee',9);
  type(cross?'CROSS':shot.id==='L'?'RAMP':'ORBIT',x,y+28,c,7);
 }
}
function ringBolts(x,y,r){for(let i=0;i<3;i++){const a=i*Math.PI/1.5+.4;fill(x+Math.cos(a)*r,y+Math.sin(a)*r,1.6,'#fff1bb')}}
function cabinetInserts(){
 
 for(const [i,s] of shots.entries()){
  const x=128+i*22,y=455,c=s.c,lit=shotLatch.has(s.id);
  polygon([[x-9,y],[x-5,y-6],[x+5,y-6],[x+9,y],[x+5,y+6],[x-5,y+6]],lit?c:'#132733',c,1.2);
  type(s.id,x,y+2.5,lit?'#102332':c,7);
 }
}

function background(){
 const [light,mid,dark,accent,rail]=world.theme;
 const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,light);bg.addColorStop(.55,mid);bg.addColorStop(1,dark);
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.beginPath();ctx.moveTo(28,516);ctx.lineTo(28,107);ctx.lineTo(51,55);ctx.lineTo(106,29);ctx.lineTo(246,29);ctx.lineTo(305,53);ctx.lineTo(308,498);ctx.lineTo(234,554);ctx.lineTo(104,554);ctx.closePath();ctx.clip();
 renderScene(world);
 ctx.restore();
 for(const x of [17,347]){
  ctx.fillStyle='#0b1725';ctx.fillRect(x-4,83,8,436);
  line([x,83,x,519],'#738b9c55',1.3);
  for(let y=96;y<515;y+=20){
    fill(x,y,2.6,'#162c3a');fill(x,y,1.3,y%40===16?'#f1c782':'#91e0c3');
  }
 }
 const shade=ctx.createLinearGradient(0,395,0,568);shade.addColorStop(0,'#10172000');shade.addColorStop(1,'#080e19dd');ctx.fillStyle=shade;ctx.fillRect(0,395,W,173);
 for(const w of initialWalls){
  line(w,'#111b25',12);line(w,rail,7);line([w[0]-1,w[1]-1,w[2]-1,w[3]-1],accent+'a0',1.2);line([w[0]+2,w[1]+2,w[2]+2,w[3]+2],'#16202d88',1.5);
 }
 for(const [x,y] of [[27,490],[331,109],[331,512],[50,54],[106,28],[247,28],[306,50],[55,518],[270,520]]){
  fill(x,y,4.2,'#101823');fill(x,y,2.5,rail);line([x-1.3,y-1.3,x+1.3,y+1.3],accent,1);
 }
 ctx.save();ctx.translate(325,485);ctx.rotate(-Math.PI/2);type('P L U N G E R',0,3,accent+'a0',8);ctx.restore();
 for(let i=0;i<5;i++)line([317,475+i*9,333,475+i*9],accent+'70',1);
 polygon([[80,48],[98,37],[246,37],[263,48],[251,75],[93,75]],'#0d1927e8',accent+'aa');
 polygon([[86,50],[100,41],[245,41],[257,50],[248,71],[96,71]],null,rail);
 type(world.sub,172,51,accent,7);type(world.name.toUpperCase(),172,66,'#fcf5df',13);
 type(world.icon,65,68,accent,12);type(world.icon,281,68,accent,12);
 for(const [x,name] of [[54,world.team[0]],[290,world.team[5]]]){
  const [color,face]=species[name];
  ring(x,84,15,'#20344a',3);fill(x,84,12,'#182b3a');ring(x,84,12,color,1.3);
  portrait({x,y:84,c:color,face});
 }
 for(const shot of [...sideShots,...returnShots])steel(shot);
 for(const index of [0,1,3,2,4])steel(shots[index]);
 for(const x of [98,244]){
  polygon([[x-16,477],[x,462],[x+16,477],[x,495]],'#172231',rail);
  polygon([[x-8,477],[x,469],[x+8,477],[x,486]],null,accent+'99');
 }
 polygon([[127,430],[143,416],[200,416],[217,430],[200,456],[143,456]],'#152630ed',rail,1.5);
 type('BONUS MULTIPLIER',172,427,accent+'c0',7);
 for(const side of [-1,1]){
  const x=172+side*112;
  polygon([[x-20,460],[x+12,450],[x+22,465],[x+10,493],[x-23,490]],'#131c29',accent+'89',1.3);
  polygon([[x-17,462],[x+10,455],[x+18,466],[x+7,489],[x-19,487]],side<0?'#386371':'#694563',accent+'48');
  for(let i=0;i<5;i++)line([x-16+i*5,485,x-2+i*4,463],'#e2d8ab83',1);
 }
 type('KANTO  ·  ARCADE',172,558,accent+'90',7);
}
function bake(){artboard=document.createElement('canvas');artboard.width=720;artboard.height=1136;background();artboard.getContext('2d').drawImage(cv,0,0)}
function portrait(p){
 const {x,y,c,face}=p,ink='#223043',deep='#182731';
 ctx.save();ctx.translate(x,y);
 const d=(a,b,r,k=c)=>fill(a,b,r,k);
 const poly=(pts,k=c)=>polygon(pts,k);
 const l=(a,b,d,e,k,w)=>line([a,b,d,e],k,w);
 if(face==='mouse'){l(-7,-6,-13,-16,ink,5);l(7,-6,13,-16,ink,5);l(-7,-6,-11,-13,c,3);l(7,-6,11,-13,c,3)}
 if(face==='ears'){poly([[-11,-1],[-13,-16],[-2,-9]]);poly([[11,-1],[13,-16],[2,-9]]);poly([[-11,-6],[-11,-12],[-7,-8]],'#b97383');poly([[11,-6],[11,-12],[7,-8]],'#b97383')}
 if(face==='bird'||face==='wing'||face==='bat'){poly([[-4,0],[-16,-10],[-16,5],[-9,2],[-11,10]],c);poly([[4,0],[16,-10],[16,5],[9,2],[11,10]],c)}
 if(face==='ghost'){poly([[-13,5],[-12,-14],[-7,-7],[0,-14],[8,-8],[13,-13],[14,5],[9,11],[2,7],[-7,12]],c)}
 if(face==='snake'){l(4,5,11,10,c,6);l(11,10,13,4,c,5);d(-3,-2,9);}
 if(face==='fish'){poly([[5,1],[15,-8],[15,9]],c);d(-3,0,10);}
 if(face==='star'){poly([[0,-15],[4,-5],[15,-5],[7,1],[11,11],[0,6],[-11,11],[-7,1],[-15,-5],[-4,-5]]);d(0,0,5,'#cb5269')}
 if(face==='stone'){poly([[-15,-2],[-9,-10],[1,-13],[10,-7],[15,2],[7,11],[-7,10]]);l(-11,2,-6,-2,'#7d746c',2);l(10,4,6,7,'#7d746c',2)}
 if(face==='turtle'){d(5,5,11,'#e0bd8d');ring(5,5,9,'#8f745d',1.5);d(-4,-2,9);}
 if(face==='flame'){poly([[5,9],[12,8],[16,2],[13,-9],[11,-2],[8,-5],[8,2]],'#ff7552');d(12,4,2.7,'#fff0a4')}
 if(face==='bug'){d(-13,3,4);d(10,3,5);d(-8,-9,3,'#fccc86');d(5,-9,3,'#fccc86')}
 if(face==='bulb'){d(3,-7,10,'#509d72');poly([[2,-6],[5,-17],[10,-5]],'#7dbd66');d(-6,5,3,'#4e9d81')}
 if(!['star','fish','snake','turtle','stone','ghost'].includes(face))d(0,2,10.5);
 if(face==='mouse'){d(-8,5,3.5,'#f36057');d(8,5,3.5,'#f36057')}
 if(face==='bill') {d(0,5,6,'#db9851');l(-4,5,4,5,ink,1);}
 if(face==='bird'||face==='wing'){poly([[-3,4],[0,8],[3,4]],'#d18d53')}
 if(face!=='star'){
  const ox=['fish','snake','turtle'].includes(face)?-3:0;
  d(ox-3.8,-1,2,deep);d(ox+3.8,-1,2,deep);d(ox-4.3,-1.6,.62,'#f3f7e6');d(ox+3.3,-1.6,.62,'#f3f7e6');
 }
 ctx.restore();
}
function art(p){
 const {x,y,r,c}=p,known=caught.has(p.name);
 if(p.flash>0){const glow=ctx.createRadialGradient(x,y,r*.5,x,y,r+26);glow.addColorStop(0,c+'cf');glow.addColorStop(1,c+'00');fill(x,y,r+26,glow)}
 fill(x+1,y+4,r+5,'#0b1520a0');
 fill(x,y,r+4,known?world.theme[3]:world.theme[4]);ring(x,y,r+3,known?'#fff9cb':'#dfedf29a',1);
 fill(x,y,r+1,'#172334');
 const cap=ctx.createRadialGradient(x-7,y-9,2,x,y,r+1);cap.addColorStop(0,'#fff8e8');cap.addColorStop(.22,c+'bb');cap.addColorStop(1,'#23354b');
 fill(x,y,r-1,cap);ring(x,y,r-4,c+'ab');
 for(let i=0;i<8;i++){const a=i*Math.PI/4;fill(x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2),1.12,known?'#fffadb':c+'8c')}
 portrait(p);
 ctx.font='800 8px system-ui';const w=ctx.measureText(p.a).width+15;
 ctx.fillStyle='#101c29ed';ctx.beginPath();ctx.roundRect(x-w/2,y+r+5,w,13,4);ctx.fill();
 type(p.a,x,y+r+14,known?'#fff3ba':'#e8f3ef',8);
}
function drawPower(p){
 const l=powerLatch.has(p.power)||multiReady;
 fill(p.x+1,p.y+2,14,'#0a101bca');
 if(p.flash>0)fill(p.x,p.y,18,p.c+'69');
 for(let i=0;i<6;i++){const a=Math.PI*i/3;fill(p.x+Math.cos(a)*11,p.y+Math.sin(a)*11,2.5,l?'#fff7c9':p.c+'bb')}
 fill(p.x,p.y,10,l?p.c:'#192537');ring(p.x,p.y,9,p.c,1.4);
 polygon([[p.x+2,p.y-7],[p.x-4,p.y+1],[p.x,p.y+1],[p.x-2,p.y+7],[p.x+5,p.y-2],[p.x+1,p.y-2]],l?'#1a2231':p.c);
}
function draw(blend=1){
 const accent=world.theme[3];
 ctx.drawImage(artboard,0,0,W,H);arcadeLamps(world,sceneTime,fever,liveBalls,railPoint);
 for(const b of liveBalls)if(b.ride)illuminateRail(b);
 for(const lane of lanes){const lit=laneLatch.has(lane.l);fill(lane.x,lane.y,9,'#152334');ring(lane.x,lane.y,9,lit?'#fff2b7':accent+'96',1.4);
 if(lit)fill(lane.x,lane.y,6,accent+'b5');type(lane.l,lane.x,lane.y+3,lit?'#242b38':'#f3ecd4',8);}
 for(const s of slings){const side=s.w[0]<W/2?1:-1;const [a,b,c,d]=s.w;
  polygon([[a,b],[c,d],[a+side*4,d]],s.flash?accent+'b6':'#263747',world.theme[4],1.4);
  line(s.w,'#101923',9);line(s.w,s.flash?'#fff0b1':accent,3.5);line([a+side*8,b+17,c-side*9,d-1],accent+'77',1);
 }
 for(const p of posts){
  if(p.rebound){
   if(p.flash)fill(p.x,p.y,17,p.c+'5b');
   fill(p.x,p.y,11,'#0b1722');fill(p.x,p.y,8,p.flash?'#fff6d0':'#2a3c46');
   ring(p.x,p.y,9,p.c,1.7);line([p.x-3,p.y,p.x+3,p.y],p.c,2.1);continue;
  }
  fill(p.x,p.y,9,'#132031');fill(p.x,p.y,6,p.flash?'#fff5c5':world.theme[4]);ring(p.x,p.y,6,accent);fill(p.x-1.5,p.y-1.8,1.8,'#fcf2ce');}
 for(const p of powerPosts)drawPower(p);
 for(const p of dex)art(p);
 type(multiplier+'×',172,445,accent,17);
 for(const shot of allShots)shotMarker(shot);
 if(fever>0)type('FEVER  ×2   ·   '+Math.ceil(fever)+'s',172,414,'#fff09d',8.5);
 else if(rally)type('RETURN RALLY  ·  '+Math.ceil(rally.left)+'s',172,414,'#fff2b9',8);
 else if(combo.size===2)type('CHAIN 2/3   ·   '+Math.ceil(comboWindow)+'s',172,414,'#a4fff1',8);
 else if(tour.phase==='final')type('CHAMPION FINAL',172,414,'#fff0ae',8);
 else if(multiball)type(ballCount()+' BALL MULTIBALL',172,414,'#fff0ae',8);
 else if(skillWindow>0)type('SKILL SHOT: TOP LANES',172,414,'#bbedf8',7);
 else if(ballSave>0)type('BALL SAVE',172,414,'#bbedf8',7);
 cabinetInserts();
 for(const f of fl){
   const end=flipEnd(f), a=[f.x,f.y,...end];
   const feeding=liveBalls.find(b=>b.ride?.shot.returnFeed&&b.ride.time/b.ride.shot.duration>.73&&(b.ride.shot.out[0]>172)===(f.id==='right'));
   if(feeding)line(a,feeding.ride.shot.c+'75',24);
   line(a,'#101d23',17);line(a,pressed[f.id].size?'#ffea90':world.theme[4],12);line(a,accent,3);fill(f.x,f.y,4,'#263640');ring(f.x,f.y,4,accent+'a0');
 }
 for(const fx of impactRings){const f=fx.life/.32;ctx.globalAlpha=f*.6;ring(fx.x,fx.y,9+(1-f)*22,fx.c,1+3*f)}ctx.globalAlpha=1;
 for(const p of sparks){ctx.globalAlpha=Math.max(0,p.life/.36);fill(p.x,p.y,2.4,p.c)}ctx.globalAlpha=1;
 for(const p of floats){ctx.globalAlpha=Math.min(1,Math.max(0,p.life*2));type(p.label,p.x,p.y-22,'#101a25',11);type(p.label,p.x,p.y-23,p.c,11)}ctx.globalAlpha=1;
 if(pulse){ctx.fillStyle='rgba(255,235,124,'+pulse*.14+')';ctx.fillRect(0,0,W,H)}
 if(mode==='play')arcadeDisplay(headline);
 if(mode!=='over')for(const b of liveBalls.length?liveBalls:[ball])drawBall(b,blend);
}
function illuminateRail(b){
 if(calmer.matches||b.ride.shot.id==='C')return;
 const {shot,time}=b.ride,t=time/shot.duration,p=t+Math.sin(Math.PI*2*t)*.035;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
 for(let i=0;i<=20;i++){
  const [x,y]=railPoint(shot,p-.29+i*.018);
  if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
 }
 ctx.strokeStyle=shot.c;ctx.globalAlpha=.19;ctx.lineWidth=19;ctx.stroke();
 ctx.globalAlpha=.59;ctx.lineWidth=5;ctx.stroke();ctx.restore();
}
function drawBall(b,blend){
 if(!b)return;
 const x=b.oldX+(b.x-b.oldX)*blend,y=b.oldY+(b.y-b.oldY)*blend,ride=b.ride;
 const tint=ride?.shot.c||(multiball?'#ffbc61':'#b5f2ff');
 if(!calmer.matches&&(ride||b.launching||Math.hypot(b.vx,b.vy)>300)){
  ctx.save();ctx.lineCap='round';const tail=ride?.shot.id==='C'?.055:ride?.shot?.side?.14:.15;
  for(let i=0;i<b.trail.length;i++){
   const p=b.trail[i],n=b.trail[i+1]||{x,y},f=1-(sceneTime-p.t)/tail;
   if(f>0) {ctx.globalAlpha=f*.35;line([p.x,p.y,n.x,n.y],tint,2+8*f);ctx.globalAlpha=f*.67;line([p.x,p.y,n.x,n.y],'#f7fcff',1+2*f)}
  }
  ctx.restore();
 }
 ctx.save();if(ride?.shot.id==='C'&&ride.time<.18)ctx.globalAlpha=.45;
 const lift=ride&&ride.shot.id!=='C'?4:0;
 fill(x+2+lift,y+3+lift,R+1,'#08111ab5');
 const steel=ctx.createRadialGradient(x-2.6,y-3,0,x,y,R+1.2);
 steel.addColorStop(0,'#ffffff');steel.addColorStop(.25,'#e5f6ff');steel.addColorStop(.50,tint);steel.addColorStop(.76,'#687b91');steel.addColorStop(.91,'#d7e9ed');steel.addColorStop(1,'#0f1a2b');
 fill(x,y,R+1,steel);
 ctx.translate(x,y);ctx.rotate(b.roll);ctx.beginPath();ctx.arc(0,0,R-1,.10,Math.PI-.10);ctx.strokeStyle=multiball?'#4f2338b9':'#25374d9c';ctx.lineWidth=1.15;ctx.stroke();
 ctx.restore();
}
function frame(t){
 if(frozen||paused){requestAnimationFrame(frame);return}
 if(last)carry+=Math.min(.045,(t-last)/1000);last=t;
 while(carry>=dt){step();carry-=dt}
 draw(Math.min(1,carry/dt));requestAnimationFrame(frame);
}
updateSound();let start='grove';try{start=localStorage.getItem('poke-kanto-table')||start}catch{}changeWorld(start,true);requestAnimationFrame(frame);
