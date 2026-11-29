'use strict';
(()=>{
const suits=['♠','♥','♣','♦'],ranks=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'],names=['spades','hearts','clubs','diamonds'];
const deck=()=>{const d=Array.from({length:52},(_,i)=>i);for(let i=51;i>0;i--){const j=(Math.random()*(i+1))|0;[d[i],d[j]]=[d[j],d[i]]}return d};
const rank=n=>n%13+1, suit=n=>Math.floor(n/13),red=n=>suit(n)%2===1;
const label=n=>ranks[rank(n)]+' of '+names[suit(n)];
function markup(n,opts={}){
 const {action='',down=false,chosen=false,mark=false,disabled=false,hiddenFromScore=false}=opts;
 const classes=(down?' down':'')+(chosen?' chosen':'')+(mark?' mark':'');
 if(n===undefined)return '<button type="button" class="slot'+classes+'" aria-label="'+(opts.label||'Empty pile')+'" '+(action?'data-act="'+action+'"':'disabled')+'>'+ (opts.symbol||'·')+'</button>';
 if(!action)return '<span class="playing'+classes+(red(n)?' red':'')+'" '+(hiddenFromScore?'aria-hidden="true"':'aria-label="'+(down?'Face-down card':label(n))+'"')+'><span class="rank">'+ranks[rank(n)]+'</span><span class="corner" aria-hidden="true">'+suits[suit(n)]+'</span><span class="suit">'+suits[suit(n)]+'</span></span>';
 return '<button type="button" class="playing'+classes+(red(n)?' red':'')+'" data-act="'+action+'" aria-label="'+(down?'Face-down card':label(n))+'" '+(disabled||down?'disabled':'')+'><span class="rank">'+ranks[rank(n)]+'</span><span class="corner" aria-hidden="true">'+suits[suit(n)]+'</span><span class="suit">'+suits[suit(n)]+'</span></button>';
}
const btn=(act,text,opts={})=>'<button type="button" class="game-btn'+(opts.alt?' alt':'')+'" data-act="'+act+'" '+(opts.disabled?'disabled':'')+'>'+text+'</button>';
function handle(el,run){
 const listener=e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;const keyboard=e.detail===0;run(b.dataset.act);if(keyboard){const next=[...el.querySelectorAll('button[data-act]')].find(x=>x.dataset.act===b.dataset.act&&!x.disabled);(next||el.querySelector('button:not(:disabled)'))?.focus({preventScroll:true})}};
 el.addEventListener('click',listener);return ()=>el.removeEventListener('click',listener);
}
function klondike(el,ui){
 const id='klondike', read=()=>ui.read('run:'+id,null),save=()=>ui.write('run:'+id,state);
 let state=read(),selected=null,marks=[],history=[],note='Build each suit from Ace to King.',confirm=false;
 function deal(){const d=deck();return {col:Array.from({length:7},(_,i)=>Array.from({length:i+1},(_,j)=>[d.pop(),j===i])),stock:d,waste:[],home:[[],[],[],[]],moves:0,won:false}}
 if(!state||!Array.isArray(state.col)||state.col.length!==7||!Array.isArray(state.home)||state.home.length!==4||!Array.isArray(state.stock)||!Array.isArray(state.waste))state=deal();
 const top=a=>a.at(-1);
 const snap=()=>{history.push(JSON.stringify(state));if(history.length>120)history.shift();state.moves++;marks=[];confirm=false};
 function identify(k){const [p,a,b]=k.split(':');return {p,a:+a,b:+b,k}}
 function from(k){
  const {p,a,b}=identify(k);
  if(p==='c'&&state.col[a]?.[b]?.[1])return state.col[a].slice(b).map(x=>x[0]);
  if(p==='w'&&state.waste.length)return [top(state.waste)];
  if(p==='f'&&state.home[a]?.length)return [top(state.home[a])];
  return [];
 }
 function legal(src,dst){
  if(!src||!dst||src===dst)return false;const list=from(src),n=list[0],s=identify(src),d=identify(dst);
  if(n===undefined)return false;
  if(d.p==='f'){return list.length===1&&s.p!=='f'&&suit(n)===d.a&&rank(n)===state.home[d.a].length+1}
  if(d.p!=='c'||s.p==='c'&&s.a===d.a)return false;
  const col=state.col[d.a],t=top(col);
  return t?t[1]&&red(t[0])!==red(n)&&rank(t[0])===rank(n)+1:rank(n)===13;
 }
 function move(src,dst){
  if(!legal(src,dst))return false;
  const list=from(src),s=identify(src),d=identify(dst);snap();
  if(s.p==='w')state.waste.pop();
  if(s.p==='f')state.home[s.a].pop();
  if(s.p==='c'){state.col[s.a].splice(s.b);if(state.col[s.a].length)top(state.col[s.a])[1]=true}
  if(d.p==='f')state.home[d.a].push(list[0]);else state.col[d.a].push(...list.map(n=>[n,true]));
  selected=null;note=d.p==='f'?'Built the '+names[d.a]+' foundation.':'Nice move.';ui.ping(d.p==='f'?760:520);
  if(state.home.every(x=>x.length===13)){state.won=true;history=[];ui.write('stat:'+id,(Number(ui.read('stat:'+id,0))||0)+1);note='Table cleared! You won in '+state.moves+' moves.';ui.ping(910,.23)}
  save();return true;
 }
 function hint(){
  const sources=['w',...state.col.flatMap((c,i)=>c.map((_,j)=>'c:'+i+':'+j))],found=state.home.map((_,i)=>'f:'+i),cols=state.col.map((a,i)=>'c:'+i+':'+Math.max(0,a.length-1));
  for(const d of [...found,...cols])for(const s of sources)if(legal(s,d)){
   const si=identify(s),di=identify(d);
   if(si.p==='c'&&si.b===0&&di.p==='c'&&!state.col[di.a].length)continue;
   marks=[s,d];selected=s;note='Move '+label(from(s)[0])+' to the highlighted pile.';return
  }
  marks=[];selected=null;note=state.stock.length||state.waste.length?'Try drawing from the stock.':'No move found. Try undoing your last move.';
 }
 function render(){
  const n=state.home.reduce((x,a)=>x+a.length,0);
  el.innerHTML='<div class="felt"><div class="cardhud"><span>FOUNDATIONS <strong>'+n+' / 52</strong></span><span>MOVES <strong>'+state.moves+'</strong></span><span>STOCK <strong>'+state.stock.length+'</strong></span></div><div class="piles"><div class="stack"><button type="button" class="slot'+(state.stock.length?' playing down':'')+'" data-act="draw" aria-label="'+(state.stock.length?'Draw from stock':'Recycle stock')+'">'+(state.stock.length?'':'↻')+'</button></div>'+
  markup(top(state.waste),{action:state.waste.length?'w':'',chosen:selected==='w',mark:marks.includes('w'),label:'Empty waste'})+'<span class="pile-spacer"></span>'+
  state.home.map((a,i)=>markup(top(a),{action:'f:'+i,label:names[i]+' foundation',symbol:suits[i],chosen:selected==='f:'+i,mark:marks.includes('f:'+i)})).join('')+'</div><div class="tableau">'+
  state.col.map((a,i)=>'<div class="stack">'+(a.length?a.map(([c,up],j)=>{const k='c:'+i+':'+j;return markup(c,{down:!up,action:k,chosen:selected===k,mark:marks.includes(k)})}).join(''):markup(undefined,{action:'c:'+i+':0',label:'Empty column '+(i+1),mark:marks.includes('c:'+i+':0')}))+'</div>').join('')+
  '</div><p class="cardnote" role="status">'+note+'</p><div class="cardbar">'+btn('hint','Hint',{alt:true,disabled:state.won})+btn('undo','Undo',{alt:true,disabled:!history.length})+btn('new',confirm?'Confirm new deal':'New deal')+'</div><p class="tiny-rules">Tap a card, then its destination. Build down in alternating colors. Only Kings fill empty columns. Tap a selected card again to send it to its foundation when legal.</p></div>';
 }
 const off=handle(el,k=>{
  if(k==='new'){if(!confirm&&!state.won&&state.moves>0){confirm=true;note='Tap Confirm new deal to replace this run.';render();return}state=deal();history=[];selected=null;marks=[];confirm=false;note='A fresh deal. Find the Aces.';save()}
  else if(k==='undo'){if(history.length){state=JSON.parse(history.pop());selected=null;marks=[];note='Move undone.';confirm=false;save()}}
  else if(k==='hint'){confirm=false;hint()}
  else if(k==='draw'){
   if(!state.won&&(state.stock.length||state.waste.length)){snap();if(state.stock.length){state.waste.push(state.stock.pop());note='Drew '+label(top(state.waste))+'.'}else{state.stock=state.waste.reverse();state.waste=[];note='Stock recycled.'}selected=null;save();ui.ping(410)}
  }else if(!state.won){
   confirm=false;marks=[];
   const list=from(k);
   if(selected===k&&list.length){if(!move(k,'f:'+suit(list[0]))){selected=null;note='Selection cleared.'}}
   else if(selected&&move(selected,k)){}
   else if(list.length){selected=k;note='Selected '+label(list[0])+'. Tap its destination.'}
   else if(selected){note='That card cannot go there.'}
  }
  render();
 });
 render();return off;
}
function golf(el,ui){
 const id='golf',fresh=(hole=1,total=0)=>{const d=deck();return {cols:Array.from({length:7},()=>d.splice(0,5)),stock:d,waste:d.pop(),hole,total,done:false}};
 const loaded=ui.read('run:'+id,null);
 let state=loaded&&Array.isArray(loaded.cols)&&loaded.cols.length===7&&Array.isArray(loaded.stock)?loaded:fresh(),hist=[],note='Tap an exposed card one rank above or below the waste.',streak=0,mark=false,confirm=false;
 const remaining=()=>state.cols.reduce((x,a)=>x+a.length,0);
 const legal=i=>{const n=state.cols[i].at(-1);return n!==undefined&&[1,12].includes(Math.abs(rank(n)-rank(state.waste)))};
 function save(){ui.write('run:'+id,state)}
 function snap(){hist.push([JSON.stringify(state),streak]);mark=false;confirm=false}
 function closeHole(){state.done=true;const n=remaining();note=n===0?'Perfect hole! All 35 cards cleared.':'No legal moves with '+n+' cards left.';if(state.hole===3){const total=state.total+35-n,best=Number(ui.read('stat:'+id,0))||0;if(total>best)ui.write('stat:'+id,total);note+=' Final score: '+total+' / 105.'}}
 function move(k){
  if(k==='draw'&&!state.done&&state.stock.length){snap();state.waste=state.stock.pop();streak=0;note='New waste card: '+label(state.waste)+'.';ui.ping(450)}
  if(k.startsWith('col:')&&!state.done){
   const i=+k.split(':')[1];
   if(legal(i)){snap();state.waste=state.cols[i].pop();streak++;note=streak>1?streak+' cards in a row. Keep going.':'Good shot.';ui.ping(495+Math.min(9,streak)*37)}
   else{note='Choose a card one rank above or below the waste.'}
  }
  if(k==='hint'&&!state.done){mark=true;note=state.cols.some((_,i)=>legal(i))?'Highlighted cards can go on the waste.':'Draw a new card from the stock.'}
  if(k==='undo'&&hist.length){const [old,combo]=hist.pop();state=JSON.parse(old);streak=combo;note='Move undone.';mark=false;save();render();return}
  if(k==='next'&&state.done&&state.hole<3){state=fresh(state.hole+1,state.total+35-remaining());hist=[];streak=0;mark=false;note='A new hole. Keep clearing the board.'}
  if(k==='new'){if(!confirm&&!state.done){confirm=true;note='Tap Confirm new round to replace this run.';render();return}state=fresh();hist=[];streak=0;mark=false;confirm=false;note='Three holes. See how many cards you can clear.'}
  if(!state.done&&(remaining()===0||(!state.stock.length&&!state.cols.some((_,i)=>legal(i)))))closeHole();
  save();render();
 }
 function render(){
  const cleared=state.total+35-remaining();
  el.innerHTML='<div class="felt club"><div class="cardhud"><span>HOLE <strong>'+state.hole+' / 3</strong></span><span>CLEARED <strong>'+cleared+' / 105</strong></span><span>STREAK <strong>'+streak+'</strong></span></div>'+
  '<div class="golf-grid">'+state.cols.map((a,i)=>'<div class="stack">'+(a.length?a.map((c,j)=>markup(c,{action:'col:'+i+':'+j,disabled:j!==a.length-1||state.done,mark:mark&&j===a.length-1&&legal(i)})).join(''):markup(undefined,{symbol:'✓',label:'Column cleared'}))+'</div>').join('')+'</div>'+
  '<div class="golf-footer">'+btn('draw','Draw · '+state.stock.length,{disabled:state.done||!state.stock.length})+markup(state.waste)+'</div><p class="cardnote" role="status">'+note+'</p><div class="cardbar">'+
  (state.done&&state.hole<3?btn('next','Next hole'):'')+btn('hint','Hint',{alt:true,disabled:state.done})+btn('undo','Undo',{alt:true,disabled:!hist.length})+btn('new',confirm?'Confirm new round':'New round',{alt:true})+'</div><p class="tiny-rules">Clear as many cards as you can in three holes. Tap an exposed card one rank from the waste. Aces wrap between Kings and 2s.</p></div>';
 }
 const off=handle(el,move);render();return off;
}
function blackjack(el,ui){
 const id='blackjack',stored=Number(ui.read('bank:'+id,200));
 let credits=Number.isFinite(stored)&&stored>=0?stored:200,bet=10,stake=0,outcome='Choose a play-chip bet and deal.',player=[],dealer=[],shoe=[],phase='idle',round=0;
 const value=a=>{let ace=0,total=0;for(const n of a){const r=rank(n);total+=Math.min(r,10);if(r===1)ace++}return total+(ace>0&&total+10<=21?10:0)};
 const natural=a=>a.length===2&&value(a)===21;
 function bank(){ui.write('bank:'+id,credits);if(credits>(Number(ui.read('stat:'+id,0))||0))ui.write('stat:'+id,credits)}
 function settle(result,amount=0){credits+=amount;phase='done';outcome=result;bank();ui.ping(amount>=stake?750:285,.14)}
 function draw(){return shoe.pop()}
 function stand(){
  if(phase!=='act')return;
  const p=value(player);
  if(p>21){settle('Bust. Dealer takes the hand.');return}
  while(value(dealer)<17)dealer.push(draw());
  const d=value(dealer);
  if(d>21||p>d)settle((d>21?'Dealer busts.':'You win.')+' +'+stake+' chips.',stake*2);
  else if(d===p)settle('Push. Your stake is returned.',stake);
  else settle('Dealer wins '+d+' to '+p+'.');
 }
 function deal(){
  if(phase==='act'||credits<bet)return;
  if(shoe.length<20)shoe=deck();
  phase='act';stake=bet;credits-=stake;round++;player=[draw()];dealer=[draw()];player.push(draw());dealer.push(draw());outcome='Hit, stand, or double down.';
  if(natural(player)&&natural(dealer))settle('Both have blackjack. Push.',stake);
  else if(natural(player))settle('Blackjack! Paid 3:2.',stake*2.5);
  else if(natural(dealer))settle('Dealer has blackjack.');
  ui.ping(510,.075);
 }
 function render(){
  const play=phase==='act',reveal=!play;
  const make=(cards,hide)=>cards.length?cards.map((c,i)=>markup(c,{down:hide&&i===1})).join(''):markup(undefined,{symbol:'·',label:'Waiting for deal'});
  el.innerHTML='<div class="felt casino"><div class="cardhud"><span>PLAY CHIPS <strong id="bj-credits">'+credits+'</strong></span><span>HAND <strong>'+round+'</strong></span><span>'+ (play?'STAKE <strong>'+stake+'</strong>':'BLACKJACK PAYS 3:2')+'</span></div>'+
  '<div class="hands"><div class="hand"><small>DEALER '+(dealer.length?(reveal?value(dealer):value(dealer.slice(0,1))+' + ?'):'')+'</small>'+make(dealer,!reveal)+'</div><div class="hand"><small>YOU '+(player.length?value(player):'')+'</small>'+make(player,false)+'</div></div>'+
  '<p class="cardnote" role="status">'+outcome+'</p><div class="cardbar">'+(play?btn('hit','Hit')+btn('stand','Stand')+btn('double','Double',{alt:true,disabled:player.length!==2||credits<stake}):
  btn('bet:5','−5',{alt:true,disabled:bet<=5})+btn('deal','Deal · '+bet,{disabled:credits<bet})+btn('bet:-5','+5',{alt:true,disabled:bet>=50})+btn('refill','Refill',{alt:true,disabled:credits>=5}))+
  '</div><p class="tiny-rules">Dealer stands on all 17s. Double down takes exactly one more card. Play chips have no cash value.</p></div>';
 }
 const off=handle(el,k=>{
  if(k==='deal')deal();
  else if(k==='hit'&&phase==='act'){player.push(draw());if(value(player)>=21)stand();else {outcome='Hit or stand.';ui.ping(490)}}
  else if(k==='stand')stand();
  else if(k==='double'&&phase==='act'&&player.length===2&&credits>=stake){credits-=stake;stake*=2;player.push(draw());stand()}
  else if(k.startsWith('bet:')&&phase!=='act'){bet=Math.max(5,Math.min(50,bet-Number(k.split(':')[1])));outcome='Ready to deal.'}
  else if(k==='refill'&&phase!=='act'&&credits<5){credits=200;outcome='Play chips refilled.';bank()}
  render();
 });
 render();return off;
}
window.cards={klondike,golf,blackjack};
})();
