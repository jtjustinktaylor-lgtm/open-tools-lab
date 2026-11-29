'use strict';
let liveBalls=[],multiReady=false,multiball=false,ballSave=0,sound=null,muted=true;
const ballCount=()=>liveBalls.length;
function makeBall(x,y,vx=0,vy=0,launching=false){return {x,y,oldX:x,oldY:y,vx,vy,trail:[],trailClock:0,roll:0,flipperFlash:0,launching,ride:null,routeCooldown:0,lastShot:null,repeatCooldown:0,stalled:0};}
function markMultiReady(reason){
 if(!multiReady&&!multiball){multiReady=true;pulse=1;status(reason+' · Scoop is lit for multiball!');tone(760,.2);return true}
 return false;
}
function startMulti(){
 if(multiball||!multiReady)return;
 multiReady=false;multiball=true;powerLatch.clear();pulse=1.1;ballSave=0;
 const a=makeBall(111,432,145,-595),b=makeBall(230,422,-162,-561);
 a.routeCooldown=b.routeCooldown=.45;
 liveBalls.push(a,b);
 status('3-ball multiball! Ramp shots score jackpots.');callout('MULTIBALL','3 BALLS  /  RAMPS PAY JACKPOTS','#83fff3');tone(360,.32,'triangle');
}

function tone(hz=420,time=.09,type='sine'){
 if(muted||!sound)return;
 try{const t=sound.currentTime,osc=sound.createOscillator(),g=sound.createGain();osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(hz*1.36,t+time);g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.001,t+time);osc.connect(g);g.connect(sound.destination);osc.start(t);osc.stop(t+time+.015)}catch{}
}
function updateSound(){
 $('sound').textContent=muted?'♪':'♫';$('sound').setAttribute('aria-pressed',String(!muted));$('sound').setAttribute('aria-label',muted?'Turn sound on':'Mute sound');
}
$('sound').addEventListener('click',()=>{
 muted=!muted;
 if(!muted){try{const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){sound??=new Audio();sound.resume().catch(()=>{});tone(390)}}catch{}}
 updateSound();
});
function routeCurve(shot,at){
 const n=shot.paths.length,f=Math.max(0,Math.min(1,at))*n,i=Math.min(n-1,Math.floor(f)),t=f-i,u=1-t,p=shot.paths[i];
 return [u*u*u*p[0]+3*u*u*t*p[2]+3*u*t*t*p[4]+t*t*t*p[6],u*u*u*p[1]+3*u*u*t*p[3]+3*u*t*t*p[5]+t*t*t*p[7]];
}
// Give the same table paths a continuous speed, even where Bézier sections have different lengths.
const railLengths=new Map(allShots.map(shot=>{
 const q=[0];let previous=routeCurve(shot,0);
 for(let i=1;i<=120;i++){const p=routeCurve(shot,i/120);q.push(q[i-1]+Math.hypot(p[0]-previous[0],p[1]-previous[1]));previous=p}
 return [shot,q];
}));
function railPoint(shot,f){
 const series=railLengths.get(shot),goal=Math.max(0,Math.min(1,f))*series[120];
 let lo=0,hi=120;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(series[mid]<goal)lo=mid;else hi=mid}
 return routeCurve(shot,(lo+(goal-series[lo])/(series[hi]-series[lo]||1))/120);
}
const ease=f=>{f=Math.max(0,Math.min(1,f));return f*f*(3-2*f)};
function shotName(shot){
 if(shot.returnFeed)return shot.name;
 if(shot.side)return shot.id==='S'?'Spark ramp':'Switchback ramp';
 if(shot.id==='X')return 'Pink crossover';
 if(shot.id==='Y')return 'Violet crossover';
 return shot.id==='C'?'Poké Ball scoop':shot.id==='L'?({grove:'Forest ramp',cave:'Crystal ramp',coast:'Tidal flume',volcano:'Lava ramp',ruins:'Spirit ramp',sky:'Cloud ramp'})[world.id]:({grove:'Canopy orbit',cave:'Moonstone orbit',coast:'Reef orbit',volcano:'Caldera orbit',ruins:'Phantom orbit',sky:'Summit orbit'})[world.id];
}
function addMultiplier(reason){
 if(multiplier<8){multiplier++;status(reason+'! '+multiplier+'× multiplier');tone(700,.2)}
 else{point(3000);status(reason+'! MAX jackpot +3,000');tone(900,.22)}
 pulse=.74;hud();
}
function beginRide(shot){
 const [x,y]=shot.entry;
 ball.ride={shot,time:0,dx:ball.x-x,dy:ball.y-y,offset:Math.max(-75,Math.min(75,ball.vx*.16))};
 ball.stalled=0;
 ball.vx=0;ball.vy=0;
 if(!multiball)status(shotName(shot)+'!');
 sparkle(x,y,shot.c);tone(520,.12);
}
function tickRide(){
 const r=ball.ride,shot=r.shot;
 r.time+=dt;
 const t=Math.min(1,r.time/shot.duration),progress=shot.id==='C'?Math.max(0,(t-.20)/.80):t;
 const pace=progress+Math.sin(Math.PI*2*progress)*.035;
 const [x,y]=railPoint(shot,pace),entryFade=1-ease(r.time/.11);
 ball.x=x+r.dx*entryFade;ball.y=y+r.dy*entryFade;
 if(t<1)return;
 const [ex,ey,vx,vy]=shot.out;
 ball.x=ex;ball.y=ey;ball.vx=shot.returnFeed?vx:vx+r.offset+(Math.random()-.5)*116;ball.vy=shot.returnFeed?vy:vy+(Math.random()-.5)*90;
 ball.ride=null;ball.routeCooldown=shot.returnFeed?.18:.60;ball.lastShot=shot.id;ball.repeatCooldown=2.4;
 sparkle(ex,ey,shot.c);
 if(shot.id!=='C')callout(shotName(shot).toUpperCase(),'CLEAN SHOT',shot.c,1.2);
 const jackpot=multiball&&shot.id!=='C';
 const value=shot.points+(jackpot?1750:0);
 const scoopLaunch=shot.id==='C'&&multiReady&&!multiball;
 const earned=award(value,...shot.entry,shot.c);tone(jackpot?880:610,.12);
 if(shot.returnFeed){
  trackCombo(shot.id);
  if(rally&&rally.next===shot.id){
   rally=null;const bonus=award(4500,...shot.out.slice(0,2),shot.c);
   callout('RETURN RALLY','+'+bonus.toLocaleString()+' POINTS',shot.c,2.2);fanfare();
   status('Return Rally! +'+bonus.toLocaleString());
  }else{
   const next=returnShots.find(v=>v!==shot);
   if(!rally){rally={next:next.id,left:8};callout('RETURN RALLY','AIM FOR '+next.short,shot.c,1.45)}
   status(shot.name+' +'+earned+' · Aim for '+next.short);
  }
  return;
 }
 if(shot.side){
  status(shotName(shot)+' +'+earned);trackCombo(shot.id);workEvent('side',shot.id);return;
 }
 const first=!shotLatch.has(shot.id);
 shotLatch.add(shot.id);
 if(shotLatch.size===shots.length){
  shotLatch.clear();addMultiplier('Five-shot combo');markMultiReady('Five-shot combo');
 }else if(jackpot)status('Multiball jackpot! +'+earned);
 else if(!multiball)status(shotName(shot)+' +'+earned+(first?' · '+shotLatch.size+'/5 shots':''));
 if(scoopLaunch)startMulti();
 trackCombo(shot.id);
 missionShot(shot.id);
}
function checkShot(b){
 if(b.routeCooldown>0)return false;
 for(const shot of allShots){
  if(shot.id===b.lastShot&&b.repeatCooldown>0)continue;
  const [x,y]=shot.entry,dx=b.x-x,dy=b.y-y;
  if(shot.id==='C'?dx*dx+dy*dy<15*15:shot.returnFeed?Math.abs(dx)<10&&Math.abs(dy)<9&&b.vy<-150:shot.side?Math.abs(dx)<13&&Math.abs(dy)<11&&(b.vy < -122||b.vy > 245):
     b.vy < -125 && Math.abs(dx)<(shot.id==='X'||shot.id==='Y'?15:17) && Math.abs(dy)<12){
   beginRide(shot);return true;
  }
 }
 return false;
}

const bestKey=()=> 'poke-kanto-best-v2-'+world.id;
let mode='ready',score=0,balls=3,caught=new Set(),ball, last=0,carry=0, pulse=0;
let sparks=[], impactRings=[], frozen=false, paused=false;
const pressed={left:new Set(),right:new Set()};const fl=[{x:112,y:532,side:1,q:.43,id:'left'},{x:230,y:532,side:-1,q:.43,id:'right'}];
function hud(){$('score').textContent=score.toLocaleString();$('best').textContent=best.toLocaleString();$('balls').textContent=balls;$('dex').textContent=caught.size+'/'+dex.length;$('bonus').textContent=multiplier+'×';}
function status(text){$('status').textContent=text}
function overlay(t,s){$('overlay').hidden=!t;$('title').textContent=t||'';$('sub').textContent=s||''}
function resetBall(){ball=makeBall(325,499);liveBalls=[];ballSave=0;}
function point(n){score+=n;if(score>best){best=score;try{localStorage.setItem(bestKey(),String(best))}catch{}}hud()}
const selector=$('world');
for(const w of worlds)selector.add(new Option(w.name+'  ·  '+w.icon,w.id));
function changeWorld(id,force=false){
 if(mode==='play'&&!force)return;
 world=worlds.find(w=>w.id===id)||worlds[0];
 selector.value=world.id;
 document.body.style.setProperty('--aura',world.theme[1]);document.body.style.setProperty('--marquee',world.theme[3]);
 resetStreak();sceneTime=0;workshop={stage:0,charges:0,hits:new Set(),gear:null};
 try{localStorage.setItem('poke-kanto-table',world.id);best=Number(localStorage.getItem(bestKey()))||0;if(world.id==='grove')best=Math.max(best,Number(localStorage.getItem('poke-grove-best-v1'))||0)}catch{best=0}
 dex=world.team.map((name,i)=>{const [c,face,kind]=species[name];return {name,a:name.toUpperCase(),c,face,kind,x:world.map[i][0],y:world.map[i][1],r:i===0?23:21,flash:0}});
 posts=world.posts.map(([x,y])=>({x,y,r:8,c:world.theme[3],flash:0,post:true}));
 posts.push({x:58,y:158,r:9,c:'#ffc16b',flash:0,post:true,rebound:1},{x:286,y:156,r:9,c:'#76e8ae',flash:0,post:true,rebound:-1});
 powerPosts=powerLayouts[world.id].map(([x,y],i)=>({x,y,r:10,c:['#ffb868','#8cf3e8','#f59bff'][i],flash:0,power:i}));
 score=0;balls=3;caught.clear();multiplier=1;sparks=[];impactRings=[];floats=[];laneLatch.clear();shotLatch.clear();powerLatch.clear();multiball=false;multiReady=false;mode='ready';paused=false;lockWorld(false);resetBall();
 tour={qual:new Set(),orbits:0,phase:badgeCount()===6?'final-ready':'qualify',todo:new Set(),time:0,limit:0,goal:0};skillWindow=0;leagueRows();missionView();
 bake();hud();workView();$('launch').textContent='LAUNCH';overlay(world.name,'Catch six Pokémon and shoot the lit ramps.');status('Tap Launch to serve.');
}
selector.addEventListener('change',()=>changeWorld(selector.value));
for(const [id,dir] of [['prev',-1],['next',1]])$(id).addEventListener('click',()=>changeWorld(worlds[(worlds.indexOf(world)+dir+worlds.length)%worlds.length].id));
function lockWorld(on){for(const id of ['world','prev','next'])$(id).disabled=on;for(const w of worlds)$('journal-'+w.id).disabled=on}
function launch(){
 if(mode==='play')return;
 if(mode==='over')changeWorld(world.id);
 resetBall(); ball=makeBall(325,499,0,-850,true);liveBalls=[ball];ballSave=3.6;skillWindow=2.5;mode='play'; lockWorld(true); $('launch').textContent='PAUSE'; overlay(); workView();status('Keep the ball in play!');
}
function controls(side,key,down){const keys=pressed[side];if(down)keys.add(key);else keys.delete(key);$(side).classList.toggle('held',keys.size>0)}
for(const side of ['left','right']){
 const b=$(side);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);controls(side,e.pointerId,true)});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>controls(side,e.pointerId,false));
 b.addEventListener('click',e=>{if(e.detail===0){controls(side,'assist',true);setTimeout(()=>controls(side,'assist',false),155)}});
}
function primaryControl(){
 if(mode!=='play'){launch();return}
 paused=!paused;last=0;carry=0;
 $('launch').textContent=paused?'RESUME':'PAUSE';
 if(paused){
  for(const side of ['left','right']){pressed[side].clear();$(side).classList.remove('held')}
  overlay('Paused','Your mission clock is stopped.');
 }else overlay();
 workView();
}
$('launch').addEventListener('click',primaryControl);
for(const event of ['keydown','keyup'])window.addEventListener(event,e=>{
 const down=event==='keydown';
 if(e.code==='KeyG'&&down&&!e.repeat&&!['BUTTON','SELECT'].includes(e.target?.tagName)){activateGadget();return}
 const side=e.code==='ArrowLeft'?'left':e.code==='ArrowRight'?'right':null;
 if(!side&&e.code!=='Space')return;
 if(e.code==='Space'&&e.target?.tagName==='BUTTON')return;
 e.preventDefault();if(side)controls(side,'keyboard',down);else if(down&&!e.repeat)primaryControl();
});
window.addEventListener('blur',()=>{for(const side of ['left','right']){pressed[side].clear();$(side).classList.remove('held')}});
document.addEventListener('visibilitychange',()=>{frozen=document.hidden;last=0;carry=0});
function segment(x1,y1,x2,y2,r=R,power=0,side=0){
 const b=ball, dx=x2-x1,dy=y2-y1,t=Math.max(0,Math.min(1,((b.x-x1)*dx+(b.y-y1)*dy)/(dx*dx+dy*dy)));
 const px=x1+t*dx,py=y1+t*dy;let nx=b.x-px,ny=b.y-py;
 const d=Math.hypot(nx,ny);
 if(d>=r)return;
 if(d<.00001){const len=Math.hypot(dx,dy);nx=dy/len;ny=-dx/len;if(b.vx*nx+b.vy*ny>0){nx=-nx;ny=-ny}}else{nx/=d;ny/=d}
 b.x=px+nx*(r+.05);b.y=py+ny*(r+.05);
 const toward=b.vx*nx+b.vy*ny;if(toward<0){b.vx-=1.82*toward*nx;b.vy-=1.82*toward*ny}
 if(power&&ny<.28){
  b.vy=-Math.max(530+225*t,Math.abs(b.vy));b.vx+=side*(122+193*t);
  if(b.flipperFlash<=0){b.flipperFlash=.12;sparkle(px,py,world.theme[3]);tone(215+.5*t*110,.052,'triangle')}
 }
 return toward<0;
}
function sparkle(x,y,c){if(calmer.matches)return;impactRings.push({x,y,c,life:.32});if(impactRings.length>14)impactRings.shift();for(let j=0;j<11;j++){const a=Math.random()*Math.PI*2,v=45+Math.random()*115;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.36,c})}}
function bump(p){
 const b=ball,dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy),rad=p.r+R;
 if(d>=rad||d<.001)return;
 const nx=dx/d,ny=dy/d;b.x=p.x+nx*(rad+.3);b.y=p.y+ny*(rad+.3);
 const v=b.vx*nx+b.vy*ny;if(v>=0)return;
 b.vx-=v*nx;b.vy-=v*ny;const kick=Math.max(300,Math.abs(v)*.94);b.vx+=kick*nx;b.vy+=kick*ny;
 if(p.flash>0)return;
 p.flash=.21; sparkle(p.x,p.y,p.c);tone(p.post?290:440+caught.size*35,.065);
 if(p.rebound){
  b.vx=p.rebound*Math.max(205,Math.abs(b.vx)*.77);
  b.vy=Math.min(b.vy,245);award(180,p.x,p.y,p.c);return;
 }
 if(p.post){award(75,p.x,p.y,'#f4eee0');return}
 if(p.power!==undefined){
  award(250,p.x,p.y,p.c);
  missionEvent('power',p.power);workEvent('power',p.power);
  if(!multiball&&!multiReady){
   powerLatch.add(p.power);
   if(powerLatch.size===powerPosts.length)markMultiReady('Power bank complete');
   else status('Power bumper '+powerLatch.size+'/3');
  }
  return;
 }
 workEvent('poke',p.name);
 const fresh=!caught.has(p.name);
 if(fresh){
  caught.add(p.name);const saved=journal.dex[world.id]??=[];
  if(!saved.includes(p.name)){saved.push(p.name);saveLeague();leagueRows()}
  missionEvent('catch',p.name);
 }
 const value=fresh?750:150;
 const earned=award(value,p.x,p.y,p.c);
 status(p.name+(fresh?' caught! +':' bumper! +')+earned);
 if(fresh&&caught.size===dex.length){point(5000);pulse=1.25;status('Table Pokédex complete! +5,000');}

}
function award(base,x,y,c){const value=base*multiplier*(fever>0?2:1);point(value);floats.push({x,y,life:.78,label:'+'+value,c});return value}
function drain(){
 const retry=closeTrial();resetStreak();workshop.gear=null;multiball=false;lockWorld(false);tone(155,.16,'triangle');
 balls--;hud();resetBall();if(balls===0){mode='over';$('launch').textContent='PLAY AGAIN';overlay('Game over',score.toLocaleString()+' points · '+caught.size+' Pokémon caught');status('Tap Play again for another round.')}
 else{mode='ready';$('launch').textContent='LAUNCH';overlay('Ball '+(4-balls),'Score and Pokédex carry over.');status(retry?'Shoot the scoop to retry the trial.':'Tap Launch when ready.')}
 workView();
}
function flipEnd(f){return [f.x+f.side*Math.cos(f.q)*47,f.y+Math.sin(f.q)*47]}
function clearWake(b){b.oldX=b.x;b.oldY=b.y;b.trail.length=0}
function markWake(b){
 const dx=b.x-b.oldX,dy=b.y-b.oldY;
 if(Math.hypot(dx,dy)>25){clearWake(b);return}
 b.roll+=(dx+dy*.46)/(R*1.3);
 if(calmer.matches)return;
 b.trailClock+=dt;if(b.trailClock<1/100)return;b.trailClock=0;
 b.trail.push({x:b.oldX,y:b.oldY,t:sceneTime});
 if(b.trail.length>22)b.trail.shift();
}
function step(){
 for(const f of fl){const q=pressed[f.id].size?-.42:.43;f.rising=q<f.q-.025;f.q+=(q-f.q)*Math.min(1,dt*(q<0?31:19))}
 for(const p of [...dex,...posts,...powerPosts,...slings])p.flash=Math.max(0,(p.flash||0)-dt);
 pulse=Math.max(0,pulse-dt);sceneTime+=dt;
 if(headline){headline.life-=dt;if(headline.life<=0)headline=null;}
 sparks=sparks.filter(p=>p.life>0);floats=floats.filter(p=>p.life>0);for(const p of floats){p.life-=dt;p.y-=37*dt}
 for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
 for(const ring of impactRings)ring.life-=dt;while(impactRings[0]?.life<=0)impactRings.shift()
 if(mode!=='play'||paused)return;
 if(comboWindow>0){comboWindow=Math.max(0,comboWindow-dt);if(comboWindow===0)combo.clear()}
 fever=Math.max(0,fever-dt);
 if(rally){rally.left-=dt;if(rally.left<=0)rally=null}
 if(workshop.gear){const g=workshop.gear,was=Math.ceil(g.time);g.time-=dt;
  if(g.time<=0){workshop.gear=null;workView()}else if(was!==Math.ceil(g.time))workView()
 }
 ballSave=Math.max(0,ballSave-dt);skillWindow=Math.max(0,skillWindow-dt);
 if(tour.phase==='trial'||tour.phase==='final'){
  tour.time-=dt;if(tour.time<=0){closeTrial();status('Time ran out. Shoot the scoop to retry.')}
  else if(Math.ceil(tour.time)!==Math.ceil(tour.time+dt))missionView();
 }
 for(const b of [...liveBalls]){
  ball=b;b.oldX=b.x;b.oldY=b.y;b.flipperFlash=Math.max(0,b.flipperFlash-dt);
  stepBall(b);markWake(b);
  if(workshop.gear?.kind==='magnet'&&!b.ride&&!b.launching&&b.y>522&&b.vy>0&&b.x>132&&b.x<213)recoverMagnet(b);
  if(b.y>H+R||b.x<-R||b.x>W+R)liveBalls=liveBalls.filter(x=>x!==b);
 }
 if(!liveBalls.length){
  if(ballSave>0||workshop.gear?.kind==='shield'){
   if(ballSave<=0){workshop.gear=null;workView();callout('SHIELD SAVE','A NEW BALL IS ON ITS WAY','#89ffed')}
   ball=makeBall(325,499,0,-850,true);liveBalls=[ball];ballSave=0;status('Ball saved! Auto launch.');tone(470,.14);
  }else drain();
 }else{
  ball=liveBalls[0];
  if(multiball&&liveBalls.length===1){multiball=false;status('Multiball finished. Keep going!')}
 }
}
function stepBall(b){
 if(b.ride){tickRide();return}
 b.routeCooldown=Math.max(0,b.routeCooldown-dt);b.repeatCooldown=Math.max(0,b.repeatCooldown-dt);
 if(b.launching){
   b.y+=b.vy*dt;
   if(b.y<=90){b.launching=false;b.x=320;b.y=90;b.vx=-535+(Math.random()-.5)*80;b.vy=-117+Math.random()*66}
   return;
 }
 b.vy+=795*dt;
 b.vx*=.9995;
 let v=Math.hypot(b.vx,b.vy);if(v>1060){b.vx*=1060/v;b.vy*=1060/v}
 b.x+=b.vx*dt;b.y+=b.vy*dt;
 if(checkShot(b))return;
 for(const w of initialWalls)segment(...w);
 for(const p of posts)bump(p);
 for(const p of powerPosts)bump(p);
 for(const p of dex)bump(p);
 for(const s of slings){if(segment(...s.w)&&s.flash<=0){
   s.flash=.24;b.vx+=s.w[0]<W/2?185:-185;b.vy-=105;award(50,s.w[2],s.w[3],world.theme[3]);
 }}
 for(const lane of lanes){if(!laneLatch.has(lane.l)&&Math.hypot(b.x-lane.x,b.y-lane.y)<13){
  laneLatch.add(lane.l);award(100,lane.x,lane.y,world.theme[3]);
  if(skillWindow>0){skillWindow=0;const earned=award(1500,lane.x,lane.y,'#fff3ad');status('Skill shot! +'+earned);callout('SKILL SHOT','+'+earned.toLocaleString()+' POINTS','#fff2ae',1.5);tone(720,.18)}
  if(laneLatch.size===3){laneLatch.clear();addMultiplier('P‑O‑K bank');missionEvent('lanes','bank');}
 }}

 for(const f of fl){const end=flipEnd(f);segment(f.x,f.y,...end,R+6,f.rising,f.side);}
 // When the ball comes to rest against a rail or pivot, nudge it clear.
 b.stalled=Math.hypot(b.vx,b.vy)<28?b.stalled+dt:0;
 if(b.stalled>.68){
  sparkle(b.x,b.y,world.theme[3]);
  const side=b.x<172?1:-1;
  if(b.y>470){b.x=side>0?142:201;b.y=481;}
  b.vx=side*130;b.vy=-155;
  b.stalled=0;clearWake(b);
  status('Ball freed from the rail.');
 }
}
