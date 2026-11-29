'use strict';
const library=[
 {id:'snake',name:'Neon Snake',blurb:'A clean turn makes all the difference.',genre:'ARCADE  /  SURVIVAL',color:'#98f5be',num:'02',factory:'arcadia'},
 {id:'breakout',name:'Prism Breakout',blurb:'Carve a path through the glass.',genre:'ARCADE  /  BRICK BREAKER',color:'#ff9cc3',num:'03',factory:'arcadia'},
 {id:'invaders',name:'Night Invaders',blurb:'Hold the line under a midnight sky.',genre:'ARCADE  /  SHOOTER',color:'#a5b9ff',num:'04',factory:'arcadia'},
 {id:'klondike',name:'Klondike',blurb:'The classic seven-column solitaire.',genre:'CARD ROOM  /  SOLITAIRE',color:'#a9e6cf',num:'05',factory:'cards'},
 {id:'golf',name:'Golf Solitaire',blurb:'Clear the table in long runs.',genre:'CARD ROOM  /  SOLITAIRE',color:'#d8e6a1',num:'06',factory:'cards'},
 {id:'blackjack',name:'Blackjack',blurb:'Play-chip blackjack with doubling down.',genre:'CARD ROOM  /  PLAY CHIPS ONLY',color:'#ffc788',num:'07',factory:'cards'},
 {id:'racer',name:'Overdrive',blurb:'Carve through bends and chain close passes across three routes.',genre:'ARCADE  /  RACING',color:'#ffc494',num:'08',factory:'arcadia'},
 {id:'deer',name:'Deer Country',blurb:'A timed woodland target gallery.',genre:'ARCADE  /  TARGET GALLERY',color:'#ebd3a1',num:'09',factory:'arcadia'},
 {id:'platform',name:'Orchard Hop',blurb:'Jump gaps and chase coins across three worlds.',genre:'ARCADE  /  PLATFORMER',color:'#d1eb98',num:'10',factory:'arcadia'},
 {id:'trail',name:'Tang Trail',blurb:'Build a squad and outthink wild Tangs.',genre:'TANG  /  CREATURE TACTICS',color:'#b4ec9d',num:'11',factory:'tangGames'},
 {id:'river',name:'Riverlight Run',blurb:'Build a deck. Trade cargo at three docks.',genre:'TANG  /  DECKBUILDER',color:'#aef5e4',num:'12',factory:'tangGames'}
];
const get=id=>document.getElementById(id);
const settings={read(k,fallback){try{const s=localStorage.getItem('after-hours:'+k);return s===null?fallback:JSON.parse(s)}catch{return fallback}},write(k,v){try{localStorage.setItem('after-hours:'+k,JSON.stringify(v))}catch{}}};
let audio=null,sound=settings.read('sound',false)===true;
function prepAudio(){try{const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){audio??=new Audio();audio.resume().catch(()=>{})}}catch{}}
function ping(hz=510,length=.08,shape='triangle'){
 if(!sound||audio?.state!=='running')return;
 try{const t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain();o.type=shape;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*.82,t+length);v.gain.setValueAtTime(.04,t);v.gain.exponentialRampToValueAtTime(.001,t+length);o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+length+.015)}catch{}
}
function engine(){
 let voice=null;
 return (speed,boost=false)=>{
  if(speed==null){
   if(!voice)return;
   const {o,b,g}=voice,t=audio.currentTime;voice=null;
   g.gain.setTargetAtTime(0,t,.022);o.stop(t+.12);b.stop(t+.12);return;
  }
  if(!sound||audio?.state!=='running')return;
  const t=audio.currentTime;
  if(!voice){
   const o=audio.createOscillator(),b=audio.createOscillator(),filter=audio.createBiquadFilter(),g=audio.createGain();
   o.type='sawtooth';b.type='triangle';filter.type='lowpass';filter.frequency.value=205;filter.Q.value=.7;
   g.gain.value=0;o.connect(filter);b.connect(filter);filter.connect(g);g.connect(audio.destination);
   o.start();b.start();voice={o,b,g,filter,next:t};
  }
  if(t<voice.next)return;voice.next=t+.041;
  const gear=Math.min(4,Math.floor(Math.max(0,speed-45)/61)),rev=35+(speed-gear*48)*.44;
  voice.o.frequency.setTargetAtTime(rev,t,.055);voice.b.frequency.setTargetAtTime(rev*1.5,t,.055);
  voice.filter.frequency.setTargetAtTime(boost?455:170+speed*.4,t,.065);
  voice.g.gain.setTargetAtTime(boost?.037:.024,t,.075);
 };
}
const ui={read:settings.read,write:settings.write,ping,prepAudio:()=>{if(sound)prepAudio()}};
function soundState(){get('audio').textContent=sound?'Sound on':'Sound off';get('audio').setAttribute('aria-pressed',String(sound))}
get('audio').addEventListener('click',()=>{sound=!sound;settings.write('sound',sound);soundState();if(sound){prepAudio();ping()}});
window.addEventListener('pointerdown',()=>{if(sound)prepAudio()},{passive:true});soundState();
function poster(id){
 const patterns={
  snake:['#13352f','<path d="M46 145V62q0-17 17-17h61q17 0 17 17v34q0 17 17 17h59q19 0 19-19V58" fill="none" stroke="#39d98f" stroke-width="26" stroke-linecap="round"/><circle cx="236" cy="57" r="14" fill="#9bf3bd"/><circle cx="232" cy="52" r="2"/><circle cx="240" cy="52" r="2"/><circle cx="284" cy="40" r="11" fill="#ffcd7d"/>'],
  breakout:['#41263e',Array.from({length:16},(_,i)=>'<rect x="'+(43+i%8*32)+'" y="'+(32+Math.floor(i/8)*20)+'" width="25" height="13" rx="3" fill="'+['#f9acae','#f289ba','#bd9af0','#8bc2ec'][i%4]+'"/>').join('')+'<path d="M132 151L200 89" stroke="#f19bd1" stroke-width="3" stroke-dasharray="4 6"/><circle cx="205" cy="82" r="9" fill="#fff0ad"/><rect x="94" y="137" width="65" height="9" rx="4" fill="#ffdc9c"/>'],
  invaders:['#292951','<g fill="#879bf4"><path d="M92 52h8v-9h9v9h17v-9h9v9h9v28h-9v9h-8v-9h-19v9h-8v-9h-8z"/><path d="M204 52h8v-9h9v9h17v-9h9v9h9v28h-9v9h-8v-9h-19v9h-8v-9h-8z"/></g><path d="m171 104 24 42-24-9-24 9z" fill="#f9d58e"/><path d="M171 93V78m0-9V59" stroke="#f9d58e" stroke-width="3"/><path d="M105 66h7m12 0h7m86 0h7m12 0h7" stroke="#272954" stroke-width="5"/>'],
  klondike:['#254b49','<g transform="translate(170 92) rotate(-12)"><rect x="-71" y="-56" width="90" height="124" rx="7" fill="#f8e8ce"/><text x="-64" y="-34" fill="#ad3152" font-size="19">A</text><text x="-58" y="33" fill="#ad3152" font-size="61">♥</text></g><g transform="translate(173 88) rotate(16)"><rect x="-7" y="-52" width="90" height="124" rx="7" fill="#fff1d6"/><text x="0" y="-28" fill="#24443e" font-size="19">A</text><text x="9" y="37" fill="#24443e" font-size="61">♠</text></g>'],
  golf:['#3f4b2f','<g transform="translate(168 95)"><path d="M-129 15Q-31-55 145 25" stroke="#b0c773" stroke-width="3" fill="none"/><path d="M-12-54v75m0-75 38 9-38 14" stroke="#f7db8e" stroke-width="3" fill="#f7db8e"/><ellipse cx="-12" cy="23" rx="26" ry="8" fill="#22362e"/><circle cx="-57" cy="12" r="8" fill="#fff1d6"/><g transform="translate(62 22) rotate(15)"><rect x="-21" y="-42" width="51" height="71" rx="5" fill="#f7ecd1"/><text x="-14" y="-22" fill="#a73751" font-size="17">7</text><text x="-9" y="14" fill="#a73751" font-size="33">♦</text></g></g>'],
  racer:['#332949','<path d="M20 170L143 70h50l131 100" fill="#201f2c" stroke="#ffb492" stroke-width="5"/><circle cx="250" cy="55" r="25" fill="#ffa988"/><rect x="133" y="111" width="70" height="44" rx="10" fill="#ffe1a4"/><rect x="146" y="116" width="44" height="11" rx="3" fill="#46354c"/>'],
  deer:['#354b3f','<path d="M20 156L82 57l59 99m30 0 60-104 68 104" fill="#577461"/><circle cx="260" cy="53" r="26" fill="#eecf8e"/><path d="M100 108q-10-17 20-17h70l13-25 13 3 12 14-17 3-10 41h-7v-17l-45 3v25h-8l-4-24-17-5-4 23h-7zM209 65l-4-18 8 9 10-12-5 23z" fill="#ffc891"/>'],
  platform:['#465747','<rect x="25" y="134" width="110" height="20" rx="4" fill="#afd39e"/><rect x="169" y="94" width="115" height="20" rx="4" fill="#b7d496"/><circle cx="185" cy="76" r="8" fill="#ffde85"/><circle cx="211" cy="76" r="8" fill="#ffde85"/><rect x="104" y="66" width="29" height="35" rx="6" fill="#ffbe93"/><rect x="99" y="63" width="37" height="9" rx="4" fill="#f9edab"/><circle cx="126" cy="78" r="3" fill="#363645"/>'],
  trail:['#405842','<g transform="translate(70 13) scale(1.9)">'+window.tang.portrait('sprig').replace('<svg ','<svg width="88" height="75" ')+'</g><path d="M246 43l8 14 15 5-15 5-8 15-6-15-13-5 13-5z" fill="#fff0a0"/>'],
  river:['#2e5460','<path d="M0 136q80-29 171 0t169 0m-340 22q80-29 171 0t169 0" fill="none" stroke="#9cd4cf" stroke-width="4"/><path d="M88 114h169l-31 29H120zM171 39v75H106zM183 53v53h44z" fill="#ffdf9b"/><circle cx="260" cy="48" r="22" fill="#f5b78a"/>'],
  blackjack:['#5a303b','<g transform="translate(170 85)"><circle r="62" fill="#542b3d" stroke="#f6a57c" stroke-width="8" stroke-dasharray="9 7"/><circle r="47" fill="#7c4250" stroke="#ffcd91" stroke-width="1"/><text x="0" y="19" fill="#ffdf9d" font-size="53" font-family="Georgia" text-anchor="middle">21</text><path d="M-114 0h29m-14-14v28m183-14h29m-14-14v28" stroke="#efb087" stroke-width="1.5"/></g>']
 };
 const [bg,shape]=patterns[id];return '<svg viewBox="0 0 340 172" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="340" height="172" fill="'+bg+'"/><path d="M0 27h340M0 142h340M23 0v172M317 0v172" stroke="#fff" opacity=".13"/>'+shape+'</svg>';
}
for(const g of library){
 const a=document.createElement('a');a.className='tile';a.href='#'+g.id;a.style.setProperty('--tint',g.color);
 a.innerHTML='<div class="tile-photo">'+poster(g.id)+'<span class="tile-num">'+g.num+'</span></div><div class="tile-body"><strong>'+g.name+'</strong><small>'+g.blurb+'</small><b aria-hidden="true">↗</b><span class="tile-stat" id="stat-'+g.id+'"></span></div>';
 get(g.factory==='arcadia'?'arcade-grid':g.factory==='cards'?'card-grid':'tang-grid').append(a);
}
const featured=get('pinball-feature'),recent=get('last-game'),filter=document.querySelector('.room-filter');
const teaser=document.querySelector('.tang-teaser'),groups=[...document.querySelectorAll('[data-collection]')];
function showRecent(){
 const last=settings.read('last-game',''),game=library.find(item=>item.id===last);
 recent.hidden=!game&&last!=='pinball';
 if(recent.hidden)return;
 recent.href=game?'#'+game.id:featured.href;
 recent.querySelector('strong').textContent=game?.name||'Pokémon Pinball';
}
function selectRoom(room){
 for(const btn of filter.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn.dataset.room===room));
 for(const group of groups)group.hidden=room!=='all'&&group.dataset.collection!==room;
 teaser.hidden=room!=='all'&&room!=='tang';
 featured.hidden=room!=='all'&&room!=='arcade';
 document.querySelector('.drive-feature').hidden=featured.hidden;
}
filter.addEventListener('click',e=>{const button=e.target.closest('[data-room]');if(button)selectRoom(button.dataset.room)});
featured.addEventListener('click',()=>settings.write('last-game','pinball'));
window.addEventListener('pageshow',showRecent);
const mixers={
 snake:['Portal Grid','Cross any edge to wrap to the opposite side. Four rocks are already on the board.'],
 breakout:['Armour Wall','Armoured bricks start on wave one. The paddle is narrower until you catch a Wide drop.'],
 invaders:['Twin Dive','Two invaders dive together. Pull them apart before firing down the open lane.'],
 racer:['No Free Boost','The boost tank never refills on its own. Earn it with near misses and pickups.'],
 deer:['Quick Crossing','The woodland targets run faster, with more blue decoys mixed in.'],
 platform:['One Long Hop','You get three hearts and no mid-stage checkpoints. Moving to a new world still saves your place for the run.'],
 klondike:['Last Pass','Draw three and recycle the stock once. Make each pass count.'],
 golf:['No Wrap','Aces connect to twos, and kings to queens. Aces and kings cannot connect.'],
 blackjack:['Soft Seventeen','The dealer hits a soft 17 (an ace counted as 11). Same play chips, separate bank.'],
 trail:['Wild Tempo','Wild Tangs have more health and new attack patterns. A timed Guard blocks more on a heavy strike.'],
 river:['Last Ferry','Each dock asks for four extra points and ships out after five turns.']
};
let close=null,active=null,lobbyScroll=0;
get('lobby').addEventListener('click',e=>{if(e.target.closest('a'))lobbyScroll=window.scrollY});

function navigate(){
 const [id,focus]=location.hash.slice(1).split(':'),g=library.find(x=>x.id===id);
 const remix=focus==='remix'&&Boolean(g),route=g?.id+(remix?':remix':'');
 if(g&&active===route)return;
 if(close)close();close=null;active=g?route:null;get('mount').replaceChildren();
 const hub=id==='tang';
 get('lobby').hidden=Boolean(g)||hub;get('game').hidden=!g&&!hub;
 document.body.classList.toggle('in-game',Boolean(g));
 document.body.classList.toggle('in-cabinet',g?.factory==='arcadia');
 if(hub){
  get('game-title').textContent='Tang Trailbook';get('game-description').textContent='Your teams, creatures, and arcade goals.';get('game-type').textContent='AFTER HOURS / TANG';
  document.title='Tang Trailbook · After Hours Arcade';
  const mount=get('mount');window.tang.hub(mount,focus);
  const click=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.cousin)window.tang.pick(b.dataset.cousin);
   else if(b.dataset.creature)window.tang.slot(b.dataset.creature);
   else return;
   const keys=[...mount.querySelectorAll('details[open]')].map(d=>d.querySelector('summary').firstChild.textContent.trim());
   window.tang.hub(mount,focus);
   for(const d of mount.querySelectorAll('details'))if(keys.includes(d.querySelector('summary').firstChild.textContent.trim()))d.open=true;
  };
  mount.addEventListener('click',click);close=()=>mount.removeEventListener('click',click);
 }else if(!g){
  document.title='After Hours Arcade';showRecent();
  for(const item of library){const val=settings.read('stat:'+item.id,0);get('stat-'+item.id).textContent=val?((item.factory==='arcadia'||item.id==='golf'?'BEST ':item.id==='blackjack'?'TOP STACK ':'WINS ')+val.toLocaleString()):''}
 }else{
  get('game-title').textContent=g.name;get('game-description').textContent=g.blurb;get('game-type').textContent=g.genre;
  document.title=g.name+' · After Hours Arcade';settings.write('last-game',g.id);
  const mount=get('mount'),experience={...ui,remix,remixRule:mixers[g.id][1],motor:g.id==='racer'?engine():undefined,read:(k,f)=>ui.read((remix?'remix:':'')+k,f),write:(k,v)=>ui.write((remix?'remix:':'')+k,v),track:(key,value=1,mode='add')=>window.tang.discover(g.id,key,value,mode)};
  close=window[g.factory][g.id](mount,experience);
  const [label,rule]=mixers[g.id],panel=document.createElement('div');
  panel.className='remix-choice';panel.innerHTML='<span><small>'+(remix?'REMIX ACTIVE':'EXTRA RULES')+'</small><strong>'+label+'</strong><span>'+rule+'</span></span><a class="pill" href="#'+g.id+(remix?'':':remix')+'">'+(remix?'Classic':'Play Remix')+'</a>';
  if(remix)mount.before(panel);else mount.after(panel);
  const cleanup=close;close=()=>{cleanup?.();panel.remove()};
  const a=document.createElement('a');a.href='#tang:'+g.id;a.className='challenge-jump';a.textContent='View '+g.name+' challenges in the Tang Trailbook ↗';mount.after(a);const clean=close;close=()=>{clean?.();a.remove()};
 
 }
 window.scrollTo(0,g||hub?0:lobbyScroll);
}
window.addEventListener('hashchange',navigate);navigate();
