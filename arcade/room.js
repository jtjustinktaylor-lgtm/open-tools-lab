'use strict';
const library=[
 {id:'snake',name:'Neon Snake',blurb:'A clean turn makes all the difference.',genre:'ARCADE  /  SURVIVAL',color:'#98f5be',num:'02',factory:'arcadia'},
 {id:'breakout',name:'Prism Breakout',blurb:'Carve a path through the glass.',genre:'ARCADE  /  BRICK BREAKER',color:'#ff9cc3',num:'03',factory:'arcadia'},
 {id:'invaders',name:'Night Invaders',blurb:'Hold the line under a midnight sky.',genre:'ARCADE  /  SHOOTER',color:'#a5b9ff',num:'04',factory:'arcadia'},
 {id:'klondike',name:'Klondike',blurb:'The classic seven-column solitaire.',genre:'CARD ROOM  /  SOLITAIRE',color:'#a9e6cf',num:'05',factory:'cards'},
 {id:'golf',name:'Golf Solitaire',blurb:'Clear the table in long runs.',genre:'CARD ROOM  /  SOLITAIRE',color:'#d8e6a1',num:'06',factory:'cards'},
 {id:'blackjack',name:'Blackjack',blurb:'Play-chip blackjack with doubling down.',genre:'CARD ROOM  /  PLAY CHIPS ONLY',color:'#ffc788',num:'07',factory:'cards'}
];
const get=id=>document.getElementById(id);
const settings={read(k,fallback){try{const s=localStorage.getItem('after-hours:'+k);return s===null?fallback:JSON.parse(s)}catch{return fallback}},write(k,v){try{localStorage.setItem('after-hours:'+k,JSON.stringify(v))}catch{}}};
let audio=null,sound=settings.read('sound',false)===true;
function prepAudio(){try{const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){audio??=new Audio();audio.resume().catch(()=>{})}}catch{}}
function ping(hz=510,length=.08,shape='triangle'){
 if(!sound||audio?.state!=='running')return;
 try{const t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain();o.type=shape;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*.82,t+length);v.gain.setValueAtTime(.04,t);v.gain.exponentialRampToValueAtTime(.001,t+length);o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+length+.015)}catch{}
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
  blackjack:['#5a303b','<g transform="translate(170 85)"><circle r="62" fill="#542b3d" stroke="#f6a57c" stroke-width="8" stroke-dasharray="9 7"/><circle r="47" fill="#7c4250" stroke="#ffcd91" stroke-width="1"/><text x="0" y="19" fill="#ffdf9d" font-size="53" font-family="Georgia" text-anchor="middle">21</text><path d="M-114 0h29m-14-14v28m183-14h29m-14-14v28" stroke="#efb087" stroke-width="1.5"/></g>']
 };
 const [bg,shape]=patterns[id];return '<svg viewBox="0 0 340 172" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="340" height="172" fill="'+bg+'"/><path d="M0 27h340M0 142h340M23 0v172M317 0v172" stroke="#fff" opacity=".13"/>'+shape+'</svg>';
}
for(const g of library){
 const a=document.createElement('a');a.className='tile';a.href='#'+g.id;a.style.setProperty('--tint',g.color);
 a.innerHTML='<div class="tile-photo">'+poster(g.id)+'<span class="tile-num">'+g.num+'</span></div><div class="tile-body"><strong>'+g.name+'</strong><small>'+g.blurb+'</small><b aria-hidden="true">↗</b><span class="tile-stat" id="stat-'+g.id+'"></span></div>';
 get(g.factory==='arcadia'?'arcade-grid':'card-grid').append(a);
}
let close=null,active=null;
function navigate(){
 const id=location.hash.slice(1),g=library.find(x=>x.id===id);
 if(g&&active===g.id)return;
 if(close)close();close=null;active=g?.id||null;get('mount').replaceChildren();
 get('lobby').hidden=Boolean(g);get('game').hidden=!g;
 if(!g){
  document.title='After Hours Arcade';
  for(const item of library){const val=settings.read('stat:'+item.id,0);get('stat-'+item.id).textContent=val?((item.factory==='arcadia'||item.id==='golf'?'BEST ':item.id==='blackjack'?'TOP STACK ':'WINS ')+val.toLocaleString()):''}
 }else{
  get('game-title').textContent=g.name;get('game-description').textContent=g.blurb;get('game-type').textContent=g.genre;
  document.title=g.name+' · After Hours Arcade';close=window[g.factory][g.id](get('mount'),ui);
 }
 window.scrollTo(0,0);
}
window.addEventListener('hashchange',navigate);navigate();
