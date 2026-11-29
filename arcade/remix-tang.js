'use strict';
(()=>{
const trails=[
 {name:'Thames Footbridge',place:'01 / RIVERBANK',type:'Tide',wild:'Creekskip',hp:25,hit:5,art:'puddle',pattern:['poke','wind','burst','brace'],rule:'The riverbank is a good place to learn the rhythm.'},
 {name:'Maple City Orchard',place:'02 / ORCHARD',type:'Grove',wild:'Thornamble',hp:37,hit:7,art:'bark',pattern:['brace','poke','wind','burst'],rule:'Braced enemies take half damage. Guard or save stamina.'},
 {name:'Railway Marsh',place:'03 / WETLAND',type:'Spark',wild:'Staticwing',hp:50,hit:8,art:'kite',pattern:['poke','spike','wind','burst','brace'],rule:'Static drains stamina. Switching avoids the drain.'},
 {name:'Lake Erie Dunes',place:'04 / SHORELINE',type:'Tide',wild:'Duneshell',hp:64,hit:9,art:'ripple',pattern:['wind','burst','brace','poke','spike'],rule:'Sand does 1 damage every fourth turn unless you guard.'},
 {name:'Lighthouse Crown',place:'05 / FINALE',type:'Grove',wild:'The Beacon Keeper',hp:86,hit:10,art:'beacon',pattern:['brace','spike','wind','burst','poke','burst'],rule:'Bring a team. The Keeper mixes feints and heavy hits.'}
];
const tells={poke:['Quick strike','A regular attack.'],wind:['Windup','No damage this turn. A heavy strike usually follows.'],burst:['Heavy strike','Guard to absorb most of it.'],brace:['Braces','Takes half damage this turn.'],spike:['Stamina drain','A strike that also drains 2 stamina. Swap to avoid the drain.']};
const allyEffect={Grove:'Tide',Tide:'Spark',Spark:'Grove'};
const btn=(key,label,opts={})=>'<button type="button" class="game-btn'+(opts.alt?' alt':'')+'" data-turn="'+key+'" '+(opts.disabled?'disabled':'')+'>'+label+'</button>';
const meter=(value,max,c)=>'<span class="tang-meter" aria-hidden="true"><i style="width:'+Math.max(0,Math.min(100,value/max*100))+'%;background:'+c+'"></i></span>';
function listen(el,fn){const click=e=>{const b=e.target.closest('button[data-turn]');if(b&&!b.disabled){fn(b.dataset.turn);if(e.detail===0)([...el.querySelectorAll('button[data-turn]')].find(v=>v.dataset.turn===b.dataset.turn&&!v.disabled)||el.querySelector('button:not(:disabled)'))?.focus({preventScroll:true})}};el.addEventListener('click',click);return ()=>el.removeEventListener('click',click)}
function trail(el,ui){
 const T=window.tang, own=T.ledger(), C=T.creatures, starter=own.squad;
 const plan=(wild,turn)=>ui.remix?['wind','burst','brace','spike','burst','poke'][(turn+trails.indexOf(wild))%6]:wild.pattern[turn%wild.pattern.length];
 let run=ui.read('trail:battle',null),note='Choose a stop along the Thames.';
 if(!run||run.who!==own.b.who||!Array.isArray(run.team)||run.team.join(',')!==starter.join(',')||!trails[run.stage])run=null;
 function stageReached(){return Math.min(5,Math.max(0,Number(T.ledger().b.stats.trail?.stage)||0))}
 function start(i){
  if(i>stageReached()||!trails[i])return;
  run={who:own.b.who,team:[...starter],health:starter.map(id=>C[id].hp),active:0,stage:i,energy:2,enemy:trails[i].hp+(ui.remix?6:0),turn:0,mode:'play'};
  note='Read the wild Tang’s intent before you act.';
 }
 function tick(k){
  if(k==='map'){run=null;note='Choose a stop along the Thames.';return}
  if(k.startsWith('stage:')){start(+k.split(':')[1]);return}
  if(!run||run.mode!=='play')return;
  if(!['strike','guard','skill'].includes(k)&&!k.startsWith('swap:'))return;
  const wild=trails[run.stage],intent=plan(wild,run.turn),messages=[];
  let p=C[run.team[run.active]],block=0,damage=0,swapped=false;
  if(k==='strike'){damage=p.pow;messages.push(p.name+' strikes')}
  else if(k==='guard'){block=8;if(ui.remix&&intent==='burst')block+=5;run.energy=Math.min(4,run.energy+1);messages.push(p.name+' guards')}
  else if(k==='skill'){
   if(run.energy<2)return;
   run.energy-=2;damage=p.pow+(p.type==='Spark'?8:4);
   if(p.type==='Grove')run.health[run.active]=Math.min(p.hp,run.health[run.active]+6);
   if(p.type==='Tide')block=6;
   messages.push(p.skill);
  }else{
   const next=+k.split(':')[1];if(next===run.active||!(run.health[next]>0))return;
   run.active=next;p=C[run.team[next]];block=4;swapped=true;messages.push(p.name+' takes over');
  }
  if(damage){
   if(allyEffect[p.type]===wild.type)damage+=3;
   if(allyEffect[wild.type]===p.type)damage=Math.max(1,damage-2);
   if(intent==='brace')damage=Math.ceil(damage/2);
   run.enemy=Math.max(0,run.enemy-damage);messages[0]+=' for '+damage;ui.ping(520+10*damage);
  }
  if(run.enemy===0){
   run.mode='won';T.discover('trail','win');T.discover('trail','stage',run.stage+1,'max');
   note=run.stage===4?'You beat the Beacon Keeper. The full Thames Trail is yours.':'Trail cleared! Check the Trailbook for new companions.';ui.ping(920,.23);return;
  }
  let counter=wild.hit+(intent==='burst'?7:0);
  if(intent==='wind'||intent==='brace')counter=0;
  if(run.stage===3&&(run.turn+1)%4===0&&k!=='guard')counter++;
  if(intent==='spike'&&!swapped)run.energy=Math.max(0,run.energy-2);
  counter=Math.max(0,counter-block);
  if(counter){run.health[run.active]=Math.max(0,run.health[run.active]-counter);messages.push(wild.wild+' lands '+counter)}
  if(run.health[run.active]===0){const next=run.health.findIndex(h=>h>0);if(next<0){run.mode='lost';note='Your team needs a rest. Change your squad or try again.';ui.ping(260,.18);return}run.active=next;messages.push(C[run.team[next]].name+' steps in')}
  run.turn++;run.energy=Math.min(4,run.energy+1);
  if(run.turn>=30){run.mode='lost';note='The wild Tang escaped. Use openings to attack.';return}
  note=messages.join(' · ')+'.';
 }
 function render(){
  if(!run){
   const reached=stageReached();
   el.innerHTML='<div class="tang-panel"><div class="tang-kicker">TRAIL CAMPAIGN  /  '+own.cousin.name.toUpperCase()+'</div><h2>Follow the river.</h2><p class="tang-note">Five wild battles from a Chatham-inspired riverbank to the lighthouse. Grove beats Tide, Tide beats Spark, Spark beats Grove.</p><div class="trail-map">'+trails.map((v,i)=>'<button data-turn="stage:'+i+'" '+(i>reached?'disabled':'')+'><small>'+v.place+'</small><strong>'+v.name+'</strong><span>'+(i<reached?'CLEARED':i===reached?'BATTLE ↗':'LOCKED')+'</span></button>').join('')+'</div><a class="game-btn alt" href="#tang">Edit '+own.cousin.name+'’s team</a></div>';return
  }
  const wild=trails[run.stage],p=C[run.team[run.active]],intent=plan(wild,run.turn),playing=run.mode==='play';
  const combatant=(id,name,type,hp,max,status)=>'<div class="combatant">'+T.portrait(id)+'<strong>'+name+'</strong><small>'+type+' · '+hp+' / '+max+' HP</small>'+meter(hp,max,T.creatures[id].c)+'<span>'+status+'</span></div>';
  el.innerHTML='<div class="tang-panel battle"><div class="score-line"><span>'+wild.place+'</span><b>TURN '+(run.turn+1)+'</b></div><div class="arena">'+combatant(run.team[run.active],p.name,p.type,run.health[run.active],p.hp,'STAMINA '+run.energy+'/4')+combatant(wild.art,wild.wild,wild.type,run.enemy,wild.hp+(ui.remix?6:0),playing?tells[intent][0].toUpperCase():'')+'</div>'+
   '<p class="intent">'+(playing?'<b>'+tells[intent][0]+':</b> '+tells[intent][1]:wild.rule)+'</p><p class="cardnote" role="status">'+note+'</p>'+
   '<div class="cardbar">'+(playing?btn('strike','Strike')+btn('guard','Guard',{alt:true})+btn('skill',p.skill+' · 2',{disabled:run.energy<2}) : btn('stage:'+run.stage,'Retry',{alt:true})+(run.mode==='won'&&run.stage<4?btn('stage:'+(run.stage+1),'Next trail'):'')+btn('map','Trail map',{alt:true}))+'</div>'+
   '<div class="bench">'+(playing?run.team.map((id,i)=>btn('swap:'+i,C[id].name+' '+run.health[i]+' HP',{alt:true,disabled:i===run.active||run.health[i]===0})).join(''):'')+'</div><p class="tiny-rules">'+(playing?p.desc+' Each action recovers 1 stamina. Switching uses a turn and blocks 4.':wild.rule)+'</p></div>';
 }
 const off=listen(el,k=>{tick(k);ui.write('trail:battle',run);render()});render();return off;
}
const cargoCards={
 grow:{name:'Orchard Basket',cost:1,text:'+2 cargo.',color:'#cbebb1'},
 catch:{name:'Fishing Skiff',cost:1,text:'+1 cargo and +1 coin.',color:'#acf0dd'},
 lane:{name:'Canal Shortcut',cost:0,text:'+1 coin. Draw a card.',color:'#a8d9f2'},
 sell:{name:'Market Stall',cost:1,text:'Spend 1 cargo. Make +4 points and +1 coin.',color:'#ffe297',cargo:1},
 ship:{name:'Dock Contract',cost:1,text:'Spend 2 cargo. Make +8 points.',color:'#ffbc8d',cargo:2},
 barter:{name:'Swap Crate',cost:1,text:'Spend 2 coins for +3 cargo.',color:'#cfcdff',coin:2},
 depot:{name:'Cold Storage',cost:1,text:'+4 cargo.',color:'#aff2d9'},
 sprint:{name:'Night Express',cost:2,text:'Spend 3 cargo. Make +15 points.',color:'#f9b3da',cargo:3},
 coupon:{name:'Market Voucher',cost:0,text:'Spend 3 coins. Make +8 points.',color:'#ffe291',coin:3},
 captain:{name:'Cousins’ Crew',cost:0,text:'+2 cargo. Draw a card.',color:'#d8e9a5'},
 bulk:{name:'Bulk Buyer',cost:1,text:'Spend 3 cargo. Make +12 points and +2 coins.',color:'#fbc3b1',cargo:3}
};
const docks=[
 {name:'King Street Dock',goal:20,rule:'Stalls pay an extra point.',upgrade:['depot','sprint','coupon']},
 {name:'Marsh Landing',goal:28,rule:'Shallow water: contracts pay +2 points.',upgrade:['captain','bulk','sprint']},
 {name:'Lake Erie Wharf',goal:37,rule:'Big buyers: every sale pays +1 point.',upgrade:[]}
];
const shuffled=arr=>{arr=[...arr];for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr};
function river(el,ui){
 const quota=stage=>docks[stage].goal+(ui.remix?4:0);
 const T=window.tang, started=T.ledger().b.who, baseline=['grow','grow','catch','lane','sell','sell','ship','barter','ship','catch'];
 const initial=(runner=started)=>({runner,stage:0,cards:[...baseline],pile:[],discard:[],inPlay:[],hand:[],phase:'intro',turn:1,actions:3,goods:0,coin:2,points:0});
 let r=ui.read('river:run',null),note='Build a deck that can reach three different markets.',confirm=false;
 if(!r||!docks[r.stage]||!Array.isArray(r.cards)||!Array.isArray(r.hand))r=initial();
 r.inPlay??=[];
 function draw(n){while(n-->0){if(!r.pile.length){r.pile=shuffled(r.discard);r.discard=[]}if(!r.pile.length)break;r.hand.push(r.pile.pop())}}
 function open(stage){
  r.stage=stage;r.hand=[];r.pile=shuffled(r.cards);r.discard=[];r.inPlay=[];r.actions=3;r.turn=1;r.points=0;r.phase='run';r.goods=Math.min(2,r.goods);r.coin=Math.max(2,Math.min(4,r.coin));draw(5);note='New dock. Load cargo before playing contracts.';
 }
 function can(id){const c=cargoCards[id];return c&&r.phase==='run'&&r.actions>=c.cost&&r.goods>=(c.cargo||0)&&r.coin>=(c.coin||0)}
 function play(i){
  const id=r.hand[i],c=cargoCards[id];if(!can(id))return;
  r.hand.splice(i,1);r.inPlay.push(id);r.actions-=c.cost;r.goods-=c.cargo||0;r.coin-=c.coin||0;
  const pts=(id,n)=>{r.points+=n+(r.stage===0&&id==='sell'?1:r.stage===1&&id==='ship'?2:r.stage===2?1:0);};
  if(id==='grow')r.goods+=2;
  if(id==='catch'){r.goods++;r.coin++}
  if(id==='lane'){r.coin++;draw(1)}
  if(id==='sell'){pts(id,4);r.coin++}
  if(id==='ship')pts(id,8);
  if(id==='barter')r.goods+=3;
  if(id==='depot')r.goods+=4;
  if(id==='sprint')pts(id,15);
  if(id==='coupon')pts(id,8);
  if(id==='captain'){r.goods+=2;draw(1)}
  if(id==='bulk'){pts(id,12);r.coin+=2}
  note='Played '+c.name+'.';ui.ping(470+(id.length%5)*48);
 }
 function advance(k){
  if(k==='restart'){
   if(r.phase==='run'&&!confirm){confirm=true;note='Tap again to abandon the current run.';return}
   r=initial();confirm=false;note='Build a deck that can reach three different markets.';return;
  }
  confirm=false;
  if(k==='start'&&r.phase==='intro'){open(0);return}
  if(k.startsWith('play:')&&r.phase==='run'){play(+k.split(':')[1]);return}
  if(k==='end'&&r.phase==='run'){
   if(r.points>=quota(r.stage)){
    T.discover('river','dock',r.stage+1,'max');r.phase=r.stage===2?'won':'reward';
    note=r.phase==='won'?'All three docks cleared! The Harbour Crown joined your Trailbook.':'Dock cleared. Draft one card to improve the next leg.';ui.ping(880,.19);return;
   }
   if(r.turn===(ui.remix?5:6)){r.phase='lost';note='Shipment missed by '+(quota(r.stage)-r.points)+' points. Start another run.';return}
   r.turn++;r.actions=3;r.discard.push(...r.hand,...r.inPlay);r.inPlay=[];r.hand=[];draw(5);note='New hand. Cargo and coins carry from turn to turn.';return;
  }
  if(k.startsWith('draft:')&&r.phase==='reward'){
   const id=k.split(':')[1];if(!docks[r.stage].upgrade.includes(id))return;
   r.cards.push(id);open(r.stage+1);
  }
 }
 const card=(id,key,frozen)=>{const c=cargoCards[id];return '<button type="button" class="cargo-card" style="--card:'+c.color+'" data-turn="'+key+'" '+(frozen?'disabled':'')+'><small>'+c.cost+' ACTION'+(c.cost===1?'':'S')+'</small><strong>'+c.name+'</strong><span>'+c.text+'</span></button>'};
 function render(){
  const d={...docks[r.stage],goal:quota(r.stage)};
  el.innerHTML='<div class="tang-panel river"><div class="score-line"><span>RIVERLIGHT SHIPPING CO.</span><b>DOCK '+(r.stage+1)+' / 3</b></div><h2>'+d.name+'</h2><p class="tang-note">'+d.rule+' '+T.cousins[r.runner].name+' has six turns to reach '+d.goal+' points.</p>'+
  (r.phase==='intro'?'<div class="river-map">'+docks.map((v,i)=>'<span><b>0'+(i+1)+'</b>'+v.name+'</span>').join('')+'</div><p class="tang-note">Play cards in any order. Gather cargo, then sell it or ship it for points. Clear a dock to draft a new card for the next one.</p>'+btn('start','Cast off'):'<div class="cargo-hud"><span>POINTS <b>'+r.points+' / '+d.goal+'</b></span><span>CARGO <b>'+r.goods+'</b></span><span>COINS <b>'+r.coin+'</b></span><span>ACTIONS <b>'+r.actions+'</b></span></div><p class="cardnote" role="status">'+note+'</p>'+
  (r.phase==='run'?'<div class="cargo-hand">'+r.hand.map((id,i)=>card(id,'play:'+i,!can(id))).join('')+'</div><div class="cardbar">'+btn('end',r.points>=d.goal?'Clear dock':'End turn · '+r.turn+'/'+(ui.remix?5:6)+'')+btn('restart',confirm?'Confirm restart':'Restart',{alt:true})+'</div>':
   r.phase==='reward'?'<div class="cargo-hand">'+d.upgrade.map(id=>card(id,'draft:'+id,false)).join('')+'</div>':'<div class="cardbar">'+btn('restart','New run')+'<a class="game-btn alt" href="#tang">Trailbook</a></div>'))+'</div>';
 }
 const off=listen(el,k=>{advance(k);ui.write('river:run',r);render()});render();return off;
}
window.tangGames={trail,river};
})();
