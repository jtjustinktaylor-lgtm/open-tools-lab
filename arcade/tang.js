'use strict';
(()=>{
const prefix='after-hours:',key=prefix+'tang:trailbook';
function read(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const cousins={
 lonny:{name:'Lonny',color:'#ffbb84',line:'Leads from the front.',starter:'sprig'},
 juca:{name:'Juca',color:'#a6ddff',line:'Looks for the clever move.',starter:'puddle'}
};
const creatures={
 sprig:{name:'Spriggle',type:'Grove',hp:31,pow:7,mark:'✿',c:'#b4ec9d',skill:'Root Mender',style:'leaf',desc:'Strike and heal 6 HP.'},
 puddle:{name:'Puddlefin',type:'Tide',hp:34,pow:6,mark:'◉',c:'#9fddf9',skill:'Backwash',style:'fin',desc:'Strike and block 6 damage.'},
 ember:{name:'Cinderkit',type:'Spark',hp:29,pow:9,mark:'✦',c:'#ffa88e',skill:'Flash Tail',style:'cat',desc:'A high power attack.'},
 bark:{name:'Bramblebuck',type:'Grove',hp:39,pow:7,mark:'⚑',c:'#d4e8a2',skill:'Root Mender',style:'horn',desc:'Strike and heal 6 HP.'},
 kite:{name:'Skydart',type:'Spark',hp:30,pow:10,mark:'◆',c:'#c8b6ff',skill:'Flash Tail',style:'fin',desc:'A high power attack.'},
 lamp:{name:'Docklight',type:'Tide',hp:38,pow:8,mark:'●',c:'#a7ede5',skill:'Backwash',style:'round',desc:'Strike and block 6 damage.'},
 pebble:{name:'Rivertop',type:'Grove',hp:43,pow:8,mark:'➶',c:'#b9d9a3',skill:'Root Mender',style:'horn',desc:'Strike and heal 6 HP.'},
 clove:{name:'Clovetail',type:'Grove',hp:32,pow:9,mark:'♣',c:'#e4efa2',skill:'Root Mender',style:'leaf',desc:'Strike and heal 6 HP.'},
 soot:{name:'Sootwing',type:'Spark',hp:35,pow:10,mark:'♠',c:'#fab2b7',skill:'Flash Tail',style:'cat',desc:'A high power attack.'},
 ripple:{name:'Ripplefox',type:'Tide',hp:43,pow:8,mark:'◒',c:'#ade2ff',skill:'Backwash',style:'fin',desc:'Strike and block 6 damage.'},
 fog:{name:'Marshwisp',type:'Spark',hp:38,pow:11,mark:'✧',c:'#e9c1ff',skill:'Flash Tail',style:'round',desc:'A high power attack.'},
 beacon:{name:'Harbour Crown',type:'Tide',hp:47,pow:10,mark:'♜',c:'#ffdaa1',skill:'Backwash',style:'horn',desc:'Strike and block 6 damage.'},
 dash:{name:'Motordash',type:'Spark',hp:36,pow:10,mark:'ϟ',c:'#f5c286',skill:'Flash Tail',style:'cat',desc:'A high power attack.'},
 fawn:{name:'Meadowfawn',type:'Grove',hp:43,pow:8,mark:'◇',c:'#f0ceab',skill:'Root Mender',style:'horn',desc:'Strike and heal 6 HP.'},
 hop:{name:'Orchard Pip',type:'Grove',hp:34,pow:9,mark:'✿',c:'#d9ed9d',skill:'Root Mender',style:'leaf',desc:'Strike and heal 6 HP.'}
};
const cabinets=[
 {name:'Neon Snake',href:'#snake',tasks:[['eat',15,'Eat 15 fruit'],['gold',3,'Grab 3 gold fruit'],['score',180,'Score 180 in one run']]},
 {name:'Prism Breakout',href:'#breakout',tasks:[['break',50,'Break 50 bricks'],['boost',3,'Catch 3 power-ups'],['wave',3,'Reach wave 3']]},
 {name:'Night Invaders',href:'#invaders',tasks:[['hit',35,'Take down 35 invaders'],['combo',5,'Land a 5-hit streak'],['wave',3,'Reach wave 3']]},
 {name:'Klondike',href:'#klondike',tasks:[['home',25,'Move 25 cards to foundations'],['draw3',13,'Build 13 foundation cards in Draw 3'],['win',1,'Win a deal']]},
 {name:'Golf Solitaire',href:'#golf',tasks:[['clear',30,'Clear 30 cards'],['chain',5,'Clear 5 cards in a row'],['course',65,'Clear 65 cards in one course']]},
 {name:'Blackjack',href:'#blackjack',tasks:[['win',5,'Win 5 hands'],['double',2,'Win 2 doubled hands'],['split',1,'Win a split hand']]},
 {name:'Pokémon Pinball',href:'../pinball/?v=workshop',tasks:[['score',18000,'Score 18,000 on one table'],['badge',3,'Earn 3 League badges'],['title',1,'Win the Champion Final']]},
 {name:'Tang Trail',href:'#trail',tasks:[['win',1,'Win a wild battle'],['stage',3,'Clear the third trail'],['stage',5,'Clear the whole trail']]},
 {name:'Riverlight Run',href:'#river',tasks:[['dock',1,'Clear a dock'],['dock',2,'Clear two docks in one run'],['dock',3,'Complete the river run']]},
 {name:'Overdrive',href:'#racer',tasks:[['pass',12,'Pass 12 cars'],['boost',5,'Collect 5 boost pickups'],['route',3,'Finish all 3 routes in one run']]},
 {name:'Deer Country',href:'#deer',tasks:[['hit',12,'Hit 12 buck targets'],['chain',5,'Tag 5 in a row'],['gallery',3,'Clear all 3 galleries']]},
 {name:'Orchard Hop',href:'#platform',tasks:[['coin',20,'Collect 20 coins'],['checkpoint',3,'Reach 3 checkpoints'],['stage',3,'Finish all 3 worlds']]}
];
const ids=['snake','breakout','invaders','klondike','golf','blackjack','pinball','trail','river','racer','deer','platform'];
const companions={ember:['snake',0],bark:['breakout',0],kite:['invaders',0],lamp:['klondike',0],pebble:['golf',0],clove:['blackjack',0],soot:['pinball',0],ripple:['trail',0],fog:['trail',1],beacon:['river',2],dash:['racer',0],fawn:['deer',0],hop:['platform',0]};
function book(){
 const v=read(key,{});
 return {who:v.who==='juca'?'juca':'lonny',squads:{lonny:v.squads?.lonny??['sprig'],juca:v.squads?.juca??['puddle']},stats:v.stats&&typeof v.stats==='object'?v.stats:{}};
}
function discover(id,k,amount=1,mode='add'){
 const b=book(),table=b.stats[id]??(b.stats[id]={}),old=Number(table[k])||0;
 table[k]=mode==='max'?Math.max(old,amount):old+amount;put(key,b);
}
function ledger(b=book()){
 const stats={...b.stats};
 for(const id of ['snake','breakout','invaders'])stats[id]={...stats[id],score:read(prefix+'stat:'+id,0)};
 stats.klondike={...stats.klondike,win:Math.max(stats.klondike?.win||0,read(prefix+'stat:klondike',0))};
 stats.golf={...stats.golf,course:read(prefix+'stat:golf',0)};
 const p=read('poke-indigo-league-v1',{}),pb=Math.max(0,...['grove','cave','coast','volcano','ruins','sky'].map(w=>Number(read('poke-kanto-best-v2-'+w,0))||0));
 stats.pinball={score:pb,badge:Object.values(p.badges||{}).filter(v=>v===true).length,title:Number(p.wins)||0};
 const tasks=cabinets.map((c,i)=>({...c,id:ids[i],tasks:c.tasks.map(([k,t,text])=>({text,target:t,actual:Math.max(0,Number(stats[ids[i]]?.[k])||0)}))}));
 const caught=['sprig','puddle',...Object.keys(companions).filter(id=>{const [c,i]=companions[id],t=tasks.find(x=>x.id===c).tasks[i];return t.actual>=t.target})];
 const squad=Array.isArray(b.squads[b.who])?[...new Set(b.squads[b.who].filter(x=>caught.includes(x)))].slice(0,3):[];
 if(!squad.length)squad.push(cousins[b.who].starter);
 return {b,tasks,caught,squad,cousin:cousins[b.who]};
}
function pick(who){if(!cousins[who])return;const b=book();b.who=who;put(key,b)}
function slot(id){const s=ledger();if(!s.caught.includes(id))return;
 if(s.squad.includes(id)){if(s.squad.length===1)return;s.squad=s.squad.filter(x=>x!==id)}
 else{if(s.squad.length===3)return;s.squad.push(id)}
 s.b.squads[s.b.who]=s.squad;put(key,s.b);
}
function portrait(id){
 const d=creatures[id],body={leaf:'M22 33Q12 10 22 12Q42 13 44 30Q47 12 65 11Q74 20 59 36',fin:'M25 30L10 19Q7 45 25 51L60 51Q80 35 77 18L58 30',cat:'M19 38L19 12L37 26L51 26L69 12L68 38',horn:'M22 36Q11 31 12 14L26 22L33 31L55 31L66 17L75 13Q77 32 64 40',round:'M23 31Q27 26 35 27Q32 6 45 9Q58 11 52 29Q61 26 66 32'}[d.style];
 return '<svg viewBox="0 0 88 75" aria-hidden="true"><ellipse cx="44" cy="65" rx="26" ry="5" fill="#191c2b5a"/><path d="'+body+'" fill="'+d.c+'" stroke="#202433" stroke-width="2.8" stroke-linejoin="round"/><ellipse cx="44" cy="45" rx="25" ry="20" fill="'+d.c+'" stroke="#202433" stroke-width="2.8"/><ellipse cx="43" cy="55" rx="14" ry="6" fill="#fff6cb70"/><circle cx="35" cy="43" r="3" fill="#202433"/><circle cx="54" cy="43" r="3" fill="#202433"/><circle cx="34" cy="42" r="1" fill="#fff"/><circle cx="53" cy="42" r="1" fill="#fff"/><path d="M41 50q3 4 7 0" fill="none" stroke="#202433" stroke-width="1.7" stroke-linecap="round"/><path d="m66 7 3 5 5 2-5 2-3 6-2-6-5-2 5-2z" fill="#fff0bc"/></svg>';
}
function hub(el,focus=null){
 const state=ledger(),completed=state.tasks.flatMap(x=>x.tasks).filter(t=>t.actual>=t.target).length;
 const tab=Object.entries(cousins).map(([id,c])=>'<button type="button" class="game-btn '+(id===state.b.who?'':'alt')+'" data-cousin="'+id+'" aria-pressed="'+(id===state.b.who)+'">'+c.name+'</button>').join('');
 const deck=Object.entries(creatures).map(([id,c])=>{
  const known=state.caught.includes(id),on=state.squad.includes(id),goal=companions[id],cab=goal&&state.tasks.find(r=>r.id===goal[0]),task=cab&&cab.tasks[goal[1]];
  return '<button class="creature-card'+(known?'':' unknown')+(on?' chosen':'')+'" data-creature="'+id+'" '+(!known||on&&state.squad.length===1||!on&&state.squad.length===3?'disabled':'')+' aria-pressed="'+on+'">'+
  portrait(id)+'<strong>'+c.name+'</strong><small>'+ (known?(on?'On team · ':'')+c.type:(cab?cab.name+': '+task.text:'Starter'))+'</small></button>';
 }).join('');
 el.innerHTML='<div class="tang-panel"><div class="tang-hero"><div><span class="tang-kicker">THE THAMES TRAILBOOK</span><h2>Two cousins.<br>One big adventure.</h2><p>Pick Lonny or Juca, build each cousin’s own team of up to three Tangs, and discover creatures in the arcade.</p></div><div class="portrait-pair">'+portrait('sprig')+portrait('puddle')+'</div></div>'+
 '<div class="tang-actions">'+tab+'<a class="game-btn" href="#trail">Start a battle</a><a class="game-btn alt" href="#river">Run the river</a></div><p class="tang-score">'+state.cousin.name+'’s team '+state.squad.length+' / 3 · '+state.caught.length+' / '+Object.keys(creatures).length+' Tangs discovered · '+completed+' / '+state.tasks.length*3+' challenges</p><div class="creature-grid">'+deck+'</div><div class="mastery"><h3>Arcade challenges</h3>'+
 state.tasks.map(c=>'<details '+(c.id===focus?'open':'')+'><summary>'+c.name+' <mark>'+c.tasks.filter(t=>t.actual>=t.target).length+' / 3</mark></summary>'+c.tasks.map(t=>'<div class="goal-line"><span>'+t.text+'</span><b>'+Math.min(t.actual,t.target)+' / '+t.target+'</b></div>').join('')+'<a class="goal-link" href="'+c.href+'">Play '+c.name+' ↗</a></details>').join('')+'</div></div>';
}
window.tang={ledger,discover,creatures,cousins,portrait,pick,slot,hub};
})();
