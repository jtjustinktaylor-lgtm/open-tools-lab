'use strict';
const $=id=>document.getElementById(id), cv=$('game'), ctx=cv.getContext('2d'), W=360,H=568,R=7, dt=1/240;
ctx.scale(2,2);
const calmer=matchMedia("(prefers-reduced-motion: reduce)");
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
const returnShots=[
 {id:'A',short:'AMBER',name:'Amber return',returnFeed:true,c:'#ffc16b',points:950,entry:[141,435],out:[214,504,60,198],duration:1.09,
  paths:[[141,435,130,414,128,381,148,378],[148,378,184,369,179,452,198,471],[198,471,208,481,211,493,214,504]]},
 {id:'J',short:'JADE',name:'Jade return',returnFeed:true,c:'#76e8ae',points:950,entry:[204,435],out:[130,504,-60,198],duration:1.09,
  paths:[[204,435,215,414,218,381,196,378],[196,378,160,369,166,452,146,471],[146,471,136,481,133,493,130,504]]}
];
const allShots=[...shots,...sideShots,...returnShots];
let rally=null;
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
 clearWake(b);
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
function resetStreak(){combo.clear();comboWindow=0;fever=0;headline=null;rally=null}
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
