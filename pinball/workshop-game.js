'use strict';
(()=>{
const $=id=>document.getElementById(id), cv=$('game'), ctx=cv.getContext('2d'), W=360,H=568,R=7, dt=1/240;
ctx.scale(2,2);
const {renderScene,arcadeLamps,arcadeDisplay}=window.pokeFeverArt({ctx,W,H,fill,line,polygon,ring,type});
const worlds=[
 {id:'grove',name:'Viridian Forest',sub:'01 / VERDANT TRAIL',icon:'❋',theme:['#325846','#152f28','#111e24','#b5e385','#50795e'],style:'forest',
  team:['Pikachu','Bulbasaur','Caterpie','Oddish','Pidgey','Butterfree'],map:[[174,130],[94,193],[249,193],[111,285],[230,294],[173,365]],posts:[[54,290],[279,346]]},
 {id:'cave',name:'Mt. Moon',sub:'02 / MOONSTONE CAVERN',icon:'◆',theme:['#54496b','#292541','#1b1931','#e9baff','#8867af'],style:'cave',
  team:['Clefairy','Zubat','Geodude','Paras','Jigglypuff','Onix'],map:[[110,137],[234,145],[168,217],[83,285],[254,277],[171,361]],posts:[[254,345],[72,362]]},
 {id:'coast',name:'Cerulean Coast',sub:'03 / TIDAL RESERVE',icon:'≋',theme:['#1f6071','#173b54','#101e37','#83f3eb','#62a3b6'],style:'water',
  team:['Squirtle','Psyduck','Staryu','Magikarp','Horsea','Lapras'],map:[[112,141],[236,141],[176,211],[97,281],[244,287],[175,362]],posts:[[58,238],[280,349]]},
 {id:'volcano',name:'Cinnabar Volcano',sub:'04 / EMBER CALDERA',icon:'▲',theme:['#763d3b','#4b2630','#231f2a','#ffb66f','#b96a52'],style:'lava',
  team:['Charmander','Vulpix','Growlithe','Ponyta','Magmar','Flareon'],map:[[172,125],[100,193],[246,206],[172,267],[82,329],[240,353]],posts:[[53,239],[275,313]]},
 {id:'ruins',name:'Lavender Ruins',sub:'05 / TWILIGHT SANCTUM',icon:'☾',theme:['#553f6a','#382a55','#181e36','#f1b3fa','#9575b1'],style:'ruins',
  team:['Gastly','Haunter','Cubone','Abra','Drowzee','Gengar'],map:[[100,143],[230,153],[166,220],[85,300],[247,300],[174,372]],posts:[[273,226],[62,358]]},
 {id:'sky',name:'Indigo Summit',sub:'06 / CLOUD ARENA',icon:'✦',theme:['#343f77','#2b3158','#151b34','#bad4ff','#748ec5'],style:'sky',
  team:['Eevee','Dratini','Pidgeotto','Dragonair','Zapdos','Articuno'],map:[[173,126],[93,200],[251,192],[113,269],[227,273],[173,364]],posts:[[58,320],[283,333]]}
];
const species={
 Pikachu:['#ffe25b','mouse','electric'],Bulbasaur:['#83e1a4','bulb','leaf'],Caterpie:['#c2ec70','bug','leaf'],Oddish:['#a3adff','bulb','leaf'],Pidgey:['#efc798','bird','air'],Butterfree:['#e8c3f8','wing','air'],
 Clefairy:['#ffc8dc','ears','moon'],Zubat:['#a4a7ff','bat','moon'],Geodude:['#ccc2ab','stone','stone'],Paras:['#ffa87a','bug','leaf'],Jigglypuff:['#ffc2dd','ears','moon'],Onix:['#bfc0ce','snake','stone'],
 Squirtle:['#8eddfb','turtle','water'],Psyduck:['#ffe790','bill','water'],Staryu:['#ffc777','star','water'],Magikarp:['#ff9b8e','fish','water'],Horsea:['#9be3ef','fish','water'],Lapras:['#abaeff','turtle','water'],
 Charmander:['#ffac6c','flame','fire'],Vulpix:['#ffac91','ears','fire'],Growlithe:['#ffce81','ears','fire'],Ponyta:['#fff0b0','flame','fire'],Magmar:['#ffa284','bill','fire'],Flareon:['#ffc189','ears','fire'],
 Gastly:['#d1adfa','ghost','moon'],Haunter:['#bfaff8','ghost','moon'],Cubone:['#e5d9bc','stone','stone'],Abra:['#f3d184','ears','moon'],Drowzee:['#edd784','bill','moon'],Gengar:['#cab1ff','ghost','moon'],
 Eevee:['#e8bd92','ears','air'],Dratini:['#9ac8ff','snake','water'],Pidgeotto:['#f2be86','bird','air'],Dragonair:['#add5ff','snake','air'],Zapdos:['#ffe977','bird','electric'],Articuno:['#b6eaff','bird','air']
};
const initialWalls=[[25,509,25,107],[25,107,48,54],[48,54,105,28],[105,28,247,28],[247,28,307,50],[307,50,340,91],[340,91,340,529],[310,116,310,512],[310,512,270,529],[25,509,112,533],[310,486,230,533]];
const slings=[[43,407,91,454],[293,407,250,453]].map(w=>({w,flash:0}));
const lanes=[{x:110,y:92,l:'P'},{x:174,y:92,l:'O'},{x:239,y:92,l:'K'}];
let world, dex=[], posts=[], powerPosts=[], artboard, floats=[], laneLatch=new Set(), multiplier=1;
let best=0;
const shots=[
 {id:'L',c:'#7effb3',points:450,entry:[74,397],out:[135,110,-105,235],duration:1.12,
  paths:[[74,397,60,369,47,332,44,272],[44,272,37,207,36,142,51,108],[51,108,66,76,102,78,135,110]]},
 {id:'R',c:'#ffab71',points:500,entry:[271,395],out:[208,111,103,245],duration:1.17,
  paths:[[271,395,281,365,293,325,291,265],[291,265,293,205,306,139,286,107],[286,107,274,79,243,72,208,111]]},
 {id:'X',c:'#ff86c6',points:850,entry:[113,402],out:[254,161,-125,250],duration:1.23,
  paths:[[113,402,119,357,131,295,149,256],[149,256,179,192,223,145,254,161]]},
 {id:'Y',c:'#c3a6ff',points:850,entry:[230,402],out:[91,160,119,251],duration:1.23,
  paths:[[230,402,222,355,211,295,193,253],[193,253,167,196,123,145,91,160]]},
 {id:'C',c:'#86d8ff',points:650,entry:[171,479],out:[202,396,126,-423],duration:.77,
  paths:[[171,479,172,458,182,426,202,396]]}
];
const sideShots=[
 {id:'S',short:'SPARK',side:true,c:'#ffdb72',points:700,entry:[91,346],out:[103,215,117,205],duration:.95,
  paths:[[91,346,77,327,63,304,65,270],[65,270,64,234,83,202,103,215]]},
 {id:'T',short:'SWITCH',side:true,c:'#78f7e5',points:700,entry:[251,346],out:[239,215,-117,205],duration:.95,
  paths:[[251,346,264,327,280,303,278,269],[278,269,279,232,256,201,239,215]]}
];
const allShots=[...shots,...sideShots];
const powerLayouts={grove:[[171,205],[66,257],[266,259]],cave:[[170,142],[104,222],[238,220]],coast:[[173,145],[78,208],[264,204]],volcano:[[177,190],[103,262],[221,294]],ruins:[[168,139],[89,223],[245,229]],sky:[[174,190],[69,269],[272,254]]};
const powerLatch=new Set(),shotLatch=new Set();
const missions={
 grove:{name:'Forest Patrol',qual:'Catch 3 Pokémon',event:'catch',count:3,targets:['L','X'],limit:32},
 cave:{name:'Moonstone Run',qual:'Hit 3 power bumpers',event:'power',count:3,targets:['Y','L'],limit:32},
 coast:{name:'Tidal Relay',qual:'Shoot the right orbit twice',event:'R',count:2,targets:['R','Y'],limit:32},
 volcano:{name:'Eruption Escape',qual:'Shoot both crossover ramps',event:'cross',count:2,targets:['X','Y','R'],limit:43},
 ruins:{name:'Phantom Hunt',qual:'Light the P–O–K bank',event:'lanes',count:1,targets:['Y','X','L'],limit:43},
 sky:{name:'Summit Sprint',qual:'Make 4 different ramp or orbit shots',event:'route',count:4,targets:['L','R','X','Y'],limit:52}
};
const missionShots={L:'left ramp',R:'right orbit',X:'pink crossover',Y:'violet crossover'};
const leagueKey='poke-indigo-league-v1';
let journal={badges:{},dex:{},wins:0};
try{
 const saved=JSON.parse(localStorage.getItem(leagueKey)||'null');
 if(saved&&typeof saved==='object'){
  for(const w of worlds){
   if(saved.badges?.[w.id]===true)journal.badges[w.id]=true;
   journal.dex[w.id]=w.team.filter(n=>Array.isArray(saved.dex?.[w.id])&&saved.dex[w.id].includes(n));
  }
  if(Number.isSafeInteger(saved.wins)&&saved.wins>=0)journal.wins=saved.wins;
 }
}catch{}
const badgeCount=()=>Object.keys(journal.badges).length;
let tour, displayKey='', skillWindow=0;
let comboWindow=0, fever=0, headline=null, sceneTime=0;
const combo=new Set();
const workshopJobs=[
 {name:'Ramp survey',label:'Hit the two side ramps',event:'side',target:2},
 {name:'Power audit',label:'Hit 3 different lightning bumpers',event:'power',target:3},
 {name:'Field samples',label:'Hit 3 different Pokémon bumpers',event:'poke',target:3}
];
let workshop;
function workView(){
 const job=workshopJobs[workshop.stage%workshopJobs.length],g=workshop.gear;
 $('work-title').textContent='◆ '+job.name+'  ·  '+workshop.charges+'/2 charges';
 $('work-goal').textContent=job.label+' · '+workshop.hits.size+'/'+job.target;
 const b=$('gadget-use');b.disabled=mode!=='play'||paused||workshop.charges===0||Boolean(g);
 b.textContent=g?g.kind.toUpperCase()+' '+Math.ceil(g.time):'FIRE';
}
function workEvent(event,id){
 const job=workshopJobs[workshop.stage%workshopJobs.length];
 if(job.event!==event)return;
 const old=workshop.hits.size;workshop.hits.add(id);
 if(workshop.hits.size===old)return;
 if(workshop.hits.size>=job.target){
  const full=workshop.charges===2;
  workshop.charges=Math.min(2,workshop.charges+1);workshop.hits.clear();workshop.stage++;
  point(full?2200:1500);callout('JOB COMPLETE',full?'CHARGES FULL  /  +2,200':'GADGET CHARGED  /  +1,500','#ffda91');fanfare();
 }
 workView();
}
function recoverMagnet(b){
 b.x=171+(b.x<171?-36:36);b.y=495;b.vy=-590;b.vx=b.x<171?72:-72;b.stalled=0;
 const g=workshop.gear;workshop.gear=null;
 callout('MAGNET SAVE','BALL PULLED BACK INTO PLAY','#89ffed');sparkle(b.x,b.y,'#89ffed');tone(690,.17);
 if(g)workView();
}
function activateGadget(){
 if(mode!=='play'||paused||!workshop.charges||workshop.gear)return;
 const kind=$('gadget').value;
 if(kind==='rocket'){
  const targets=liveBalls.filter(b=>!b.ride&&!b.launching);
  if(!targets.length){status('Wait for a ball to leave the ramp.');return}
  for(const b of targets){b.vy=-Math.max(530,Math.abs(b.vy));b.vx+=b.x<171?103:-103;sparkle(b.x,b.y,'#ffc483')}
  callout('ROCKET BOOST','BALLS BOOSTED UPFIELD','#ffc483');tone(820,.16);
 }else{
  workshop.gear={kind,time:kind==='shield'?13:9};
  callout(kind.toUpperCase()+' ARMED',kind==='shield'?'SAVES THE NEXT DRAIN':'RECOVERS ONE LOW BALL','#89ffed');
 }
 workshop.charges--;workView();
}
$('gadget-use').addEventListener('click',activateGadget);
function resetStreak(){combo.clear();comboWindow=0;fever=0;headline=null}
function callout(text,sub,color,life=2.4){headline={text,sub,color,life};pulse=Math.max(pulse,.55)}
function trackCombo(id){
 if(id==='C'||fever>0)return;
 if(combo.has(id))return;
 combo.add(id);comboWindow=9;
 if(combo.size===3){
  combo.clear();comboWindow=0;fever=12;callout('FEVER MODE','DOUBLE POINTS  /  12 SECONDS','#ffe378',3.1);
  sparkle(145,435,'#ffca6a');sparkle(199,435,'#ff7bac');fanfare();
 }else if(combo.size===2){
  callout('2-SHOT CHAIN','HIT A DIFFERENT RAMP OR ORBIT','#96fff3',1.5);tone(710,.14,'triangle');
 }
}
const setRoute=(event,id)=>event==='route'?id!=='C':event==='cross'?['X','Y'].includes(id):event===id;
function saveLeague(){try{localStorage.setItem(leagueKey,JSON.stringify(journal))}catch{}}
function leagueRows(){
 $('badge-total').textContent=badgeCount()+' / 6 badges'+(journal.wins?' · '+journal.wins+(journal.wins===1?' title':' titles'):'');
 for(const w of worlds){
  const row=$('journal-'+w.id);
  row.querySelector('strong').textContent=(journal.badges[w.id]?'◆ ':'◇ ')+w.name;
  row.querySelector('small').textContent=missions[w.id].name+' · '+(journal.dex[w.id]?.length||0)+' / 6 Pokémon';
 }
}
for(const w of worlds){
 const row=document.createElement('button');row.type='button';row.className='league-row';row.id='journal-'+w.id;
 row.append(document.createElement('strong'),document.createElement('small'));$('league-list').append(row);
 row.addEventListener('click',()=>{changeWorld(w.id);$('league-guide').open=false});
}
function missionView(){
 const spec=missions[world.id], phase=tour.phase, next=tour.todo.values().next().value, final=phase==='final', active=final||phase==='trial';
 const label=final?'Champion Final':phase==='final-ready'?'Champion Final ready':spec.name+(phase==='earned'?' · Badge earned':'');
 const count=active?Math.ceil(tour.time)+'s':badgeCount()+'/6 badges';
 const done=spec.event==='R'?tour.orbits:tour.qual.size;
 const goal=active?(tour.goal-tour.todo.size)+'/'+tour.goal+' shots · Aim for '+(missionShots[next]||'the flashing arrows'):phase==='ready'||phase==='final-ready'?'Shoot the glowing blue scoop':phase==='earned'?'Choose another table or chase a high score':spec.qual+' · '+done+'/'+spec.count;
 const progress=active?tour.time/tour.limit:phase!=='qualify'?1:done/spec.count;
 const key=[label,count,goal,active,Math.round(progress*100)].join('|');
 if(key===displayKey)return;displayKey=key;
 $('mission-label').textContent=label;$('mission-clock').textContent=count;$('mission-goal').textContent=goal;
 $('mission-fill').style.width=Math.round(progress*100)+'%';$('mission-label').parentElement.dataset.live=String(active);
}
function missionEvent(event,id){
 const spec=missions[world.id];
 if(tour.phase!=='qualify')return;
 if(spec.event==='R'&&event==='shot'&&id==='R')tour.orbits++;
 else if(spec.event===event||event==='shot'&&setRoute(spec.event,id))tour.qual.add(id);
 else return;
 if((spec.event==='R'?tour.orbits:tour.qual.size)>=spec.count){
  tour.phase='ready';pulse=.7;tone(690,.17);
 }
 missionView();
}
function fanfare(){
 tone(523,.22,'triangle');tone(659,.33,'sine');tone(784,.43,'triangle');
}
function startTrial(final){
 const spec=missions[world.id];
 tour.phase=final?'final':'trial';tour.todo=new Set(final?['L','R','X','Y']:spec.targets);
 tour.goal=tour.todo.size;tour.limit=final?50:spec.limit;tour.time=tour.limit;pulse=1;
 if(final){
  if(!multiball){multiReady=true;startMulti()}
  while(liveBalls.length<4){
   const i=liveBalls.length,b=makeBall(182+(i-2)*27,455,(i%2?1:-1)*(120+i*22),-680+i*21);
   b.routeCooldown=.32;liveBalls.push(b);
  }
  multiball=true;
 }
 status(final?'4-ball Champion Final! Hit the flashing arrows.':'Trial started! Hit the flashing arrows.');
 callout(final?'CHAMPION FINAL':spec.name.toUpperCase(),final?'4 BALLS  /  4 FLASHING SHOTS':'SHOOT THE FLASHING ARROWS',final?'#ffe380':'#a8f8fa');
 fanfare();missionView();
}
function missionShot(id){
 if(id==='C'&&(tour.phase==='ready'||tour.phase==='final-ready')){startTrial(tour.phase==='final-ready');return}
 missionEvent('shot',id);
 if((tour.phase!=='trial'&&tour.phase!=='final')||!tour.todo.delete(id))return;
 if(tour.todo.size){missionView();return}
 const final=tour.phase==='final';
 if(final){journal.wins++;point(100000);tour.phase='earned';status('Indigo Champion! Super Jackpot +100,000');callout('INDIGO CHAMPION','SUPER JACKPOT  +100,000','#ffe27e',3.5);}
 else{
  const fresh=!journal.badges[world.id];journal.badges[world.id]=true;point(fresh?18000:9000);
  tour.phase=badgeCount()===6&&journal.wins===0?'final-ready':'earned';
  status(tour.phase==='final-ready'?'Six badges earned! Shoot the scoop for the Champion Final.':(fresh?'Badge earned! +18,000':'Trial completed again! +9,000'));
 }
 if(!final)callout('BADGE EARNED',missions[world.id].name.toUpperCase(),'#bdffc6');
 saveLeague();leagueRows();fanfare();pulse=1.2;missionView();
}
function closeTrial(){
 if(tour.phase!=='trial'&&tour.phase!=='final')return false;
 tour.phase=tour.phase==='final'?'final-ready':'ready';tour.todo.clear();tour.time=0;missionView();return true;
}
let liveBalls=[],multiReady=false,multiball=false,ballSave=0,sound=null,muted=true;
const ballCount=()=>liveBalls.length;
function makeBall(x,y,vx=0,vy=0,launching=false){return {x,y,vx,vy,launching,ride:null,routeCooldown:0,lastShot:null,repeatCooldown:0,stalled:0};}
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
function shotName(shot){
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
 ball.ride={shot,time:0,offset:Math.max(-75,Math.min(75,ball.vx*.16))};
 ball.stalled=0;
 ball.x=x;ball.y=y;ball.vx=0;ball.vy=0;
 if(!multiball)status(shotName(shot)+'!');
 sparkle(x,y,shot.c);tone(520,.12);
}
function tickRide(){
 const r=ball.ride,shot=r.shot;
 r.time+=dt;
 const t=Math.min(1,r.time/shot.duration),progress=shot.id==='C'?Math.max(0,(t-.28)/.72):t;
 const [x,y]=routeCurve(shot,progress);
 ball.x=x;ball.y=y;
 if(t<1)return;
 const [ex,ey,vx,vy]=shot.out;
 ball.x=ex;ball.y=ey;ball.vx=vx+r.offset+(Math.random()-.5)*116;ball.vy=vy+(Math.random()-.5)*90;
 ball.ride=null;ball.routeCooldown=.60;ball.lastShot=shot.id;ball.repeatCooldown=2.4;
 const jackpot=multiball&&shot.id!=='C';
 const value=shot.points+(jackpot?1750:0);
 const scoopLaunch=shot.id==='C'&&multiReady&&!multiball;
 const earned=award(value,...shot.entry,shot.c);tone(jackpot?880:610,.12);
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
  if(shot.id==='C'?dx*dx+dy*dy<15*15:shot.side?Math.abs(dx)<13&&Math.abs(dy)<11&&(b.vy < -122||b.vy > 245):
     b.vy < -125 && Math.abs(dx)<(shot.id==='X'||shot.id==='Y'?15:17) && Math.abs(dy)<12){
   beginRide(shot);return true;
  }
 }
 return false;
}

const bestKey=()=> 'poke-kanto-best-v2-'+world.id;
let mode='ready',score=0,balls=3,caught=new Set(),ball, last=0,carry=0, pulse=0;
let sparks=[], frozen=false, paused=false;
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
 powerPosts=powerLayouts[world.id].map(([x,y],i)=>({x,y,r:10,c:['#ffb868','#8cf3e8','#f59bff'][i],flash:0,power:i}));
 score=0;balls=3;caught.clear();multiplier=1;sparks=[];floats=[];laneLatch.clear();shotLatch.clear();powerLatch.clear();multiball=false;multiReady=false;mode='ready';paused=false;lockWorld(false);resetBall();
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
 if(power&&ny<.28){b.vy=-Math.max(490+230*t,Math.abs(b.vy));b.vx+=side*(120+200*t)}
 return toward<0;
}
function sparkle(x,y,c){for(let j=0;j<13;j++){const a=Math.random()*Math.PI*2,v=45+Math.random()*115;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.36,c})}}
function bump(p){
 const b=ball,dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy),rad=p.r+R;
 if(d>=rad||d<.001)return;
 const nx=dx/d,ny=dy/d;b.x=p.x+nx*(rad+.3);b.y=p.y+ny*(rad+.3);
 const v=b.vx*nx+b.vy*ny;if(v>=0)return;
 b.vx-=v*nx;b.vy-=v*ny;const kick=Math.max(300,Math.abs(v)*.94);b.vx+=kick*nx;b.vy+=kick*ny;
 if(p.flash>0)return;
 p.flash=.21; sparkle(p.x,p.y,p.c);tone(p.post?290:440+caught.size*35,.065);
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
function step(){
 for(const f of fl){const q=pressed[f.id].size?-.42:.43;f.rising=q<f.q-.025;f.q+=(q-f.q)*Math.min(1,dt*(q<0?31:19))}
 for(const p of [...dex,...posts,...powerPosts,...slings])p.flash=Math.max(0,(p.flash||0)-dt);
 pulse=Math.max(0,pulse-dt);sceneTime+=dt;
 if(headline){headline.life-=dt;if(headline.life<=0)headline=null;}
 sparks=sparks.filter(p=>p.life>0);floats=floats.filter(p=>p.life>0);for(const p of floats){p.life-=dt;p.y-=37*dt}
 for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
 if(mode!=='play'||paused)return;
 if(comboWindow>0){comboWindow=Math.max(0,comboWindow-dt);if(comboWindow===0)combo.clear()}
 fever=Math.max(0,fever-dt);
 if(workshop.gear){const g=workshop.gear,was=Math.ceil(g.time);g.time-=dt;
  if(g.time<=0){workshop.gear=null;workView()}else if(was!==Math.ceil(g.time))workView()
 }
 ballSave=Math.max(0,ballSave-dt);skillWindow=Math.max(0,skillWindow-dt);
 if(tour.phase==='trial'||tour.phase==='final'){
  tour.time-=dt;if(tour.time<=0){closeTrial();status('Time ran out. Shoot the scoop to retry.')}
  else if(Math.ceil(tour.time)!==Math.ceil(tour.time+dt))missionView();
 }
 for(const b of [...liveBalls]){
  ball=b;
  stepBall(b);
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
  b.stalled=0;
  status('Ball freed from the rail.');
 }
}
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
 for(const shot of sideShots)steel(shot);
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
function draw(){
 const accent=world.theme[3];
 ctx.drawImage(artboard,0,0,W,H);arcadeLamps(world,sceneTime,fever,liveBalls,routeCurve);
 for(const lane of lanes){const lit=laneLatch.has(lane.l);fill(lane.x,lane.y,9,'#152334');ring(lane.x,lane.y,9,lit?'#fff2b7':accent+'96',1.4);
 if(lit)fill(lane.x,lane.y,6,accent+'b5');type(lane.l,lane.x,lane.y+3,lit?'#242b38':'#f3ecd4',8);}
 for(const s of slings){const side=s.w[0]<W/2?1:-1;const [a,b,c,d]=s.w;
  polygon([[a,b],[c,d],[a+side*4,d]],s.flash?accent+'b6':'#263747',world.theme[4],1.4);
  line(s.w,'#101923',9);line(s.w,s.flash?'#fff0b1':accent,3.5);line([a+side*8,b+17,c-side*9,d-1],accent+'77',1);
 }
 for(const p of posts){fill(p.x,p.y,9,'#132031');fill(p.x,p.y,6,p.flash?'#fff5c5':world.theme[4]);ring(p.x,p.y,6,accent);fill(p.x-1.5,p.y-1.8,1.8,'#fcf2ce');}
 for(const p of powerPosts)drawPower(p);
 for(const p of dex)art(p);
 type(multiplier+'×',172,445,accent,17);
 for(const shot of allShots)shotMarker(shot);
 if(fever>0)type('FEVER  ×2   ·   '+Math.ceil(fever)+'s',172,414,'#fff09d',8.5);
 else if(combo.size===2)type('CHAIN 2/3   ·   '+Math.ceil(comboWindow)+'s',172,414,'#a4fff1',8);
 else if(tour.phase==='final')type('CHAMPION FINAL',172,414,'#fff0ae',8);
 else if(multiball)type(ballCount()+' BALL MULTIBALL',172,414,'#fff0ae',8);
 else if(skillWindow>0)type('SKILL SHOT: TOP LANES',172,414,'#bbedf8',7);
 else if(ballSave>0)type('BALL SAVE',172,414,'#bbedf8',7);
 cabinetInserts();
 for(const f of fl){
   const end=flipEnd(f), a=[f.x,f.y,...end];line(a,'#101d23',17);line(a,pressed[f.id].size?'#ffea90':world.theme[4],12);line(a,accent,3);fill(f.x,f.y,4,'#263640');ring(f.x,f.y,4,accent+'a0');
 }
 for(const p of sparks){ctx.globalAlpha=Math.max(0,p.life/.36);fill(p.x,p.y,2.4,p.c)}ctx.globalAlpha=1;
 for(const p of floats){ctx.globalAlpha=Math.min(1,Math.max(0,p.life*2));type(p.label,p.x,p.y-22,'#101a25',11);type(p.label,p.x,p.y-23,p.c,11)}ctx.globalAlpha=1;
 if(pulse){ctx.fillStyle='rgba(255,235,124,'+pulse*.14+')';ctx.fillRect(0,0,W,H)}
 if(mode==='play')arcadeDisplay(headline);
 if(mode!=='over')for(const b of liveBalls.length?liveBalls:[ball])drawBall(b);
}
function drawBall(b){
 if(!b)return;
 const {x,y,ride}=b;
 if(ride&&ride.shot.id!=='C'){const t=ride.time/ride.shot.duration;for(let i=5;i>0;i--){const [tx,ty]=routeCurve(ride.shot,t-i*.016);fill(tx,ty,2+i*.5,ride.shot.c+'68')}}
 if(b.launching||Math.abs(b.vy)>420)for(let i=4;i>0;i--){ctx.globalAlpha=(5-i)*.075;fill(x-b.vx*i*.006,y-b.vy*i*.006,R-i*.6,'#fff0a3')}ctx.globalAlpha=1;
 if(ride?.shot.id==='C'&&ride.time<.25)ctx.globalAlpha=.5;
 fill(x+1,y+2,R+1,'#0d1524b0');fill(x,y,R+1,'#101b25');fill(x,y,R-1,'#fff5df');
 ctx.beginPath();ctx.arc(x,y,R-1,Math.PI,Math.PI*2);ctx.fillStyle=multiball?'#f4ba44':'#fb665e';ctx.fill();line([x-5,y,x+5,y],'#242937',1.6);fill(x,y,2.3,'#1b2330');fill(x,y,1.25,'#fff5df');fill(x-2.5,y-3.5,1.15,'#fff9ed');ctx.globalAlpha=1;
}
function frame(t){if(frozen||paused){requestAnimationFrame(frame);return}if(last)carry+=Math.min(.045,(t-last)/1000);last=t;while(carry>=dt){step();carry-=dt}draw();requestAnimationFrame(frame)}
updateSound();let start='grove';try{start=localStorage.getItem('poke-kanto-table')||start}catch{}changeWorld(start,true);requestAnimationFrame(frame);
})();
