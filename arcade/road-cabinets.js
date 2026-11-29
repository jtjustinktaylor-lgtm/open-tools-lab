'use strict';
(()=>{
const W=336,H=342,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rect(c,x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function text(c,t,x,y,color='#ecedef',size=13){c.fillStyle=color;c.textAlign='center';c.font='800 '+size+'px system-ui';c.fillText(t,x,y)}
function cabinet(el,ui,id){
 const spec={
  snake:{tone:'#96f2bf',help:'Swipe the field, use the four buttons, or press the arrow keys. Grab gold fruit. Dodge walls, your tail, and the rocks that appear as you grow.',controls:[['up','▲'],['left','◀'],['down','▼'],['right','▶']]},
  breakout:{tone:'#ff8fca',help:'Drag across the field or use ◀ ▶ to move. Tap Serve or press Space to launch. Catch W, S, and P drops for wide paddle, slow ball, and pierce.',controls:[['left','◀'],['fire','Serve'],['right','▶']]},
  invaders:{tone:'#99aeff',help:'Drag and hold to move and fire, or use ◀ ▶ and Space. Watch for diving enemies. Chain quick hits for bonus points.',controls:[['left','◀'],['fire','Fire'],['right','▶']]},
  racer:{tone:'#ffc494',help:'Drag to steer or use ◀ ▶. Hold Boost to accelerate. Brake before a tight gap (B on keyboard).',controls:[['left','◀'],['fire','Boost'],['right','▶'],['brake','Brake']]},
  platform:{tone:'#d1eb98',help:'Hold ◀ ▶ to run. Tap or hold Jump to cross gaps and land on enemies. Checkpoints stay lit after a fall.',controls:[['left','◀'],['fire','Jump'],['right','▶']]},
  deer:{tone:'#ebd3a1',help:'Tap the orange buck targets. Skip the blue decoys. On a keyboard use ◀ ▶ and Space, or tap the aim buttons.',controls:[['left','◀ Aim'],['fire','Tag'],['right','Aim ▶']]}
 }[id];
 el.innerHTML='<div class="machine" data-cabinet="'+id+'"><div class="ticker"><span>Score <b data-score>0</b></span><span data-state></span><span>Best <b data-best>0</b></span></div><div class="canvas-wrap"><canvas width="672" height="684" aria-label="'+id+' playfield"></canvas><div class="screen-message"><b></b><p></p><button class="game-btn" type="button"></button></div></div><div class="arc-tools"></div><p class="arc-help">'+spec.help+'</p></div>';
 const q=x=>el.querySelector(x),wrap=q('.arc-tools'),cv=q('canvas'),c=cv.getContext('2d'),cover=q('.screen-message'),abort=new AbortController(),signal=abort.signal;
 c.scale(2,2);
 let best=Number(ui.read('stat:'+id,0))||0,score=0,mode='ready',raf,last=0,carry=0,pointer=null;
 let g, epoch=0; const keys=new Map(),particles=[],stars=Array.from({length:61},(_,i)=>[(i*83+11)%W,(i*119+62)%H,1+i%3]);
 const active=q=>{for(const value of keys.values())if(value===q)return true;return false};
 const scoreNode=q('[data-score]'),bestNode=q('[data-best]'),stateNode=q('[data-state]');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let savedBest=best,status='';
 wrap.style.setProperty('--control-tone',spec.tone);
 function saveBest(){if(best>savedBest){ui.write('stat:'+id,best);savedBest=best}}
 function clearInput(){keys.clear();pointer=null;for(const b of wrap.querySelectorAll('.held'))b.classList.remove('held')}
 function pts(n){score+=n;if(score>best)best=score;scoreNode.textContent=score;bestNode.textContent=best}
 function boom(x,y,tint,count=10){if(reduced.matches)return;for(let i=0;i<count;i++){const a=i/count*Math.PI*2,w=25+Math.random()*90;particles.push([x,y,Math.cos(a)*w,Math.sin(a)*w,.3+Math.random()*.3,tint])}}
 function screen(title,sub,button){cover.querySelector('b').textContent=title;cover.querySelector('p').textContent=sub;cover.querySelector('button').textContent=button;cover.hidden=false}
 function end(sub){ui.motor?.(null);mode='over';clearInput();saveBest();pause.hidden=true;screen('Game over',sub+' • '+score+' points','Play again');ui.ping(220,.24,'sine')}
 const env={active,pts,boom,end,ui,stars,tone:spec.tone};
 const game={snake:snakeGame,breakout:breakoutGame,invaders:invaderGame,...window.extraArcade}[id];
 function reset(){score=0;pts(0);particles.length=0;g=game(env)}
 function begin(){if(mode==='over'||mode==='ready')reset();mode='play';cover.hidden=true;ui.prepAudio();pause.hidden=false;pause.textContent='Pause';last=0;carry=0}
 function toggle(){if(mode==='play'){ui.motor?.(null);mode='pause';clearInput();saveBest();pause.textContent='Resume';screen('Paused','Pick up where you left off.','Resume')}else if(mode==='pause')begin()}
 cover.querySelector('button').addEventListener('click',begin,{signal});
 function press(control,key){if(mode!=='play')return;keys.set(key,control);g.press(control)}
 const order=k=>k==='brake'?2:k==='fire'?1:0;
 for(const [control,label] of [...spec.controls].sort((a,b)=>order(a[0])-order(b[0]))){
  const b=document.createElement('button');b.className='game-btn';b.type='button';b.dataset.control=control;b.textContent=label;b.setAttribute('aria-label',control==='fire'||control==='brake'?label:control);wrap.append(b);
  b.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('held');press(control,e.pointerId)},{signal});
  for(const evt of ['lostpointercapture','pointerup','pointercancel'])b.addEventListener(evt,e=>{keys.delete(e.pointerId);b.classList.remove('held')},{signal});
  b.addEventListener('click',e=>{if(e.detail===0){press(control,'assist');setTimeout(()=>keys.delete('assist'),145)}},{signal});
 }
 const pause=document.createElement('button');pause.className='pill cabinet-pause';pause.type='button';pause.hidden=true;pause.textContent='Pause';document.querySelector('.game-top').append(pause);pause.addEventListener('click',toggle,{signal});
 const codes={ArrowUp:'up',ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',Space:'fire',KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',KeyB:'brake'};
 window.addEventListener('keydown',e=>{if(e.code==='Escape'){toggle();return}const t=codes[e.code];if(!t||e.target.tagName==='BUTTON'&&e.code==='Space')return;e.preventDefault();if(!e.repeat)press(t,e.code)},{signal});
 window.addEventListener('keyup',e=>keys.delete(e.code),{signal});
 function pos(e){const b=cv.getBoundingClientRect(),scale=Math.min(b.width/W,b.height/H);return [(e.clientX-b.left-(b.width-W*scale)/2)/scale,(e.clientY-b.top-(b.height-H*scale)/2)/scale]}
 cv.addEventListener('pointerdown',e=>{if(mode!=='play'||pointer)return;e.preventDefault();cv.setPointerCapture(e.pointerId);pointer={id:e.pointerId,p:pos(e)};if(g.aim)g.aim(...pointer.p);else if(id==='platform')g.press('fire');else if(id!=='snake'){g.steer(pointer.p[0]);if(id==='invaders')press('fire','drag')}},{signal});
 cv.addEventListener('pointermove',e=>{if(e.pointerId!==pointer?.id||mode!=='play')return;const p=pos(e);if(id==='snake'){const dx=p[0]-pointer.p[0],dy=p[1]-pointer.p[1];if(Math.max(Math.abs(dx),Math.abs(dy))>14){g.press(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');pointer.p=p}}else g.steer(p[0])},{signal});
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(evt,e=>{if(pointer?.id===e.pointerId){pointer=null;keys.delete('drag')}},{signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')toggle()},{signal});
 window.addEventListener('blur',()=>{if(mode==='play')toggle();else clearInput()},{signal});
 window.addEventListener('pagehide',saveBest,{signal});
 let paintedMode='';
 function frame(t){
  const d=last?Math.min(.032,(t-last)/1000):0;last=t;
  if(mode==='play'){carry+=d;while(carry>=1/120&&mode==='play'){g.step(1/120);carry-=1/120}epoch+=d}
  if(mode!=='play'&&mode===paintedMode&&!particles.length){raf=requestAnimationFrame(frame);return}
  g.draw(c,reduced.matches?0:epoch);
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];if(mode!=='pause'){p[0]+=p[2]*d;p[1]+=p[3]*d;p[4]-=d}if(p[4]<=0)particles.splice(i,1);else {c.globalAlpha=Math.min(1,p[4]*2);dot(c,p[0],p[1],2,p[5])}}c.globalAlpha=1;
  const next=g.status();if(next!==status){stateNode.textContent=next;status=next}
  paintedMode=mode;
  raf=requestAnimationFrame(frame);
 }
 reset();screen({snake:'Into the grid',breakout:'Break the prism',invaders:'Defend the skyline',racer:'Start your engines',platform:'Follow the orchard trail',deer:'The woodland gallery'}[id],ui.remix?ui.remixRule:{snake:'Gold fruit is worth extra when you find it in time.',breakout:'Three balls. Clear each wave to level up.',invaders:'Three shields. Watch the wings of each formation.',racer:'Dodge traffic. Hold Boost on an open road.',platform:'Three worlds, with checkpoints along the way.',deer:'Fifteen seconds a round. Hit the bucks and skip decoys.'}[id],'Start');
 raf=requestAnimationFrame(frame);return ()=>{ui.motor?.(null);saveBest();abort.abort();cancelAnimationFrame(raf);pause.remove()};
}
function snakeGame({pts,boom,end,ui}){
 const N=18,C=17,X=15,Y=18,dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
 let body=[[7,9],[6,9],[5,9]],dir=dirs.right,queue=[],food=[11,9],gold=false,clock=0,bonusClock=0,eaten=0,level=1;const rocks=ui.remix?[[4,4],[13,4],[4,13],[13,13]]:[];
 function spawn(){const empty=[];for(let i=0;i<N*N;i++){const x=i%N,y=(i/N)|0;if(!body.some(b=>b[0]===x&&b[1]===y)&&!rocks.some(b=>b[0]===x&&b[1]===y))empty.push([x,y])}
  if(!empty.length){pts(500);end('Perfect board');return}food=empty[(Math.random()*empty.length)|0];gold=eaten%5===4;bonusClock=gold?5:0;
 }
 function turn(k){const d=dirs[k],tail=queue.at(-1)||dir;if(d&&queue.length<2&&(d[0]!==tail[0]||d[1]!==tail[1])&&(d[0]!==-tail[0]||d[1]!==-tail[1]))queue.push(d)}
 return {press:turn,steer(){},status:()=>gold?'GOLD '+Math.ceil(bonusClock)+'s':'PACE '+level,
  step(d){clock+=d;if(gold){bonusClock-=d;if(bonusClock<=0)spawnRegular()}
   if(clock<Math.max(.067,.177-(level-1)*.013))return;clock=0;
   dir=queue.shift()||dir;const x=(body[0][0]+dir[0]+(ui.remix?N:0))%(ui.remix?N:Infinity),y=(body[0][1]+dir[1]+(ui.remix?N:0))%(ui.remix?N:Infinity),eat=x===food[0]&&y===food[1];
   if(x<0||x>=N||y<0||y>=N||rocks.some(p=>p[0]===x&&p[1]===y)||body.slice(0,eat?body.length:-1).some(p=>p[0]===x&&p[1]===y)){boom(X+body[0][0]*C+8,Y+body[0][1]*C+8,'#8cffe0',22);end('Snake hit a wall or its tail');return}
   body.unshift([x,y]);if(!eat)body.pop();else{pts(gold?50:10);ui.track?.('eat');if(gold)ui.track?.('gold');eaten++;level=1+Math.floor(eaten/5);
    if(eaten%6===0&&rocks.length<5){
     const dist=(i,j)=>Math.abs(x-i)+Math.abs(y-j),spots=[];
     for(let i=2;i<N-2;i++)for(let j=2;j<N-2;j++)if(dist(i,j)>5&&rocks.every(([a,b])=>Math.abs(a-i)+Math.abs(b-j)>3)&&body.every(([a,b])=>a!==i||b!==j))spots.push([i,j]);
     if(spots.length)rocks.push(spots[Math.floor(Math.random()*spots.length)]);
    }boom(X+x*C+8,Y+y*C+8,gold?'#ffe097':'#f4a9be');ui.ping(gold?810:580);spawn()}
  },
  draw(c,t){
   rect(c,0,0,W,H,'#102622');rect(c,X-3,Y-3,N*C+6,N*C+6,'#294b46',7);rect(c,X,Y,N*C,N*C,'#132d2a',4);
   for(let i=0;i<N;i++)for(let j=0;j<N;j++){if((i+j)%2)rect(c,X+i*C,Y+j*C,C,C,'#1a3631');dot(c,X+i*C+8,Y+j*C+8,.8,'#587a5fb0')}
   for(const [x,y] of rocks){rect(c,X+x*C+1,Y+y*C+1,C-2,C-2,'#526d89',3);rect(c,X+x*C+4,Y+y*C+4,C-8,2,'#b6cef4',1)}
   body.forEach(([x,y],i)=>{rect(c,X+x*C+1,Y+y*C+1,C-2,C-2,i===0?'#bbffe0':i%2?'#54d49d':'#71e5ad',4);if(i===0){dot(c,X+x*C+8+dir[0]*3-dir[1]*3,Y+y*C+8+dir[1]*3+dir[0]*3,1.55,'#193926');dot(c,X+x*C+8+dir[0]*3+dir[1]*3,Y+y*C+8+dir[1]*3-dir[0]*3,1.55,'#193926')}});
   if(ui.remix){for(const x of [X-4,X+N*C+4])rect(c,x-2,Y+2,4,N*C-4,'#cf93ff',2);for(const y of [Y-4,Y+N*C+4])rect(c,X+2,y-2,N*C-4,4,'#cf93ff',2)}
   const [x,y]=food,fx=X+x*C+8.5,fy=Y+y*C+8.5;dot(c,fx,fy,10+Math.sin(t*7)*2,gold?'#ffd86b40':'#ff9fb02a');dot(c,fx,fy,5.5,gold?'#ffe083':'#ff9db7');dot(c,fx-1.5,fy-2,1.4,'#fff2dc');
  }};
 function spawnRegular(){gold=false;bonusClock=0}
}
function breakoutGame({active,pts,boom,end,ui}){
 let paddle=136,target=null,ball={x:168,y:302,vx:0,vy:0},lives=3,level=1,serve=true,bricks=[],drops=[],buff='',buffTime=0,broken=0;
 const colors=['#ffabbd','#f28abc','#bc9df8','#89bee8','#9de8d9','#fde097'];const baseWidth=ui.remix?54:63;let P=baseWidth;
 function wall(){bricks=[];for(let i=0;i<48;i++){const row=(i/8)|0,col=i%8,hp=(ui.remix&&((col+row)%3===0)||level>1&&row<Math.min(3,level-1))?2:1;bricks.push({x:10+col*40,y:34+row*19,hp,c:colors[row],on:true})}}
 function launch(){if(!serve)return;serve=false;ball.vx=70+(Math.random()-.5)*145;ball.vy=-200-level*15;ui.ping(420)}
 wall();
 function reset(){serve=true;drops=[];buff='';buffTime=0;P=baseWidth;ball={x:paddle+P/2,y:305,vx:0,vy:0}}
 return {press:k=>{if(k==='fire')launch();else if(k==='left'||k==='right')target=null},steer:x=>target=x-P/2,status:()=>buffTime>0?buff.toUpperCase()+' '+Math.ceil(buffTime)+'s · '+lives+' LEFT':serve?'SERVE · '+lives+' LEFT':'WAVE '+level+' · '+lives+' LEFT',
  step(d){
   if(target!==null)paddle+=clamp(target-paddle,-445*d,445*d);else paddle+=(Number(active('right'))-Number(active('left')))*315*d;paddle=clamp(paddle,5,W-P-5);
   if(serve){ball.x=paddle+P/2;return}
   if(buffTime>0){buffTime=Math.max(0,buffTime-d);if(!buffTime){buff='';P=baseWidth}}
   for(const item of drops){item.y+=77*d;
    if(item.y>299&&item.y<325&&item.x>paddle-4&&item.x<paddle+P+4){
     item.y=H+20;buff=item.kind;buffTime=9;P=buff==='wide'?99:baseWidth;
     if(buff==='slow'){ball.vx*=.76;ball.vy*=.76}
     ui.track?.('boost');pts(75);boom(item.x,313,'#ffe1a1',19);ui.ping(870,.12);
    }
   }
   drops=drops.filter(i=>i.y<H+8);
   const px=ball.x,py=ball.y;ball.x+=ball.vx*d;ball.y+=ball.vy*d;
   if(ball.x<=5||ball.x>=W-5){ball.vx*= -1;ball.x=clamp(ball.x,5,W-5)}
   if(ball.y<=5){ball.vy=Math.abs(ball.vy);ball.y=5}
   if(ball.vy>0&&py<=315&&ball.y>=309&&ball.x>=paddle-5&&ball.x<=paddle+P+5){
    const a=clamp((ball.x-paddle-P/2)/(P/2),-.97,.97),speed=Math.min(385,Math.hypot(ball.vx,ball.vy)*1.03);ball.vx=speed*a*.93;ball.vy=-Math.sqrt(speed*speed-ball.vx*ball.vx);ball.y=308;ui.ping(375,.055);
   }
   for(const b of bricks)if(b.on&&ball.x>b.x-5&&ball.x<b.x+39&&ball.y>b.y-5&&ball.y<b.y+18){
    if(buff!=='pierce'){if(py<=b.y-4||py>=b.y+17||px>=b.x&&px<=b.x+34)ball.vy*= -1;else ball.vx*= -1;ball.x=px;ball.y=py;}
    b.hp--;if(!b.hp){b.on=false;pts(25);ui.track?.('break');broken++;if(broken%6===0)drops.push({x:b.x+17,y:b.y+7,kind:['wide','slow','pierce'][(broken/6-1)%3]});boom(b.x+17,b.y+8,b.c,7);ui.ping(670)}else{pts(5);ui.ping(510)}break;
   }
   if(bricks.every(b=>!b.on)){pts(250);level++;ui.track?.('wave',level,'max');wall();reset();ui.ping(910,.18);return}
   if(ball.y>H+6){lives--;if(!lives)end('Out of balls on wave '+level);else reset()}
  },
  draw(c,t){
   const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#30223f');bg.addColorStop(1,'#131b32');rect(c,0,0,W,H,bg);
   for(let y=12;y<H;y+=16)rect(c,6,y,W-12,1,'#fbb9ee14');
   for(const b of bricks)if(b.on){rect(c,b.x,b.y,35,13,b.c,3);rect(c,b.x+3,b.y+2,29,2,'#fff4e383',1);if(b.hp>1)rect(c,b.x+5,b.y+7,25,3,'#3e2b615f',1)}
   for(const i of drops){dot(c,i.x,i.y,9,'#ffefae');text(c,i.kind[0].toUpperCase(),i.x,i.y+3,'#32283a',9)}
   rect(c,0,318,W,24,'#1b2439');rect(c,paddle,313,P,9,'#fba9d3',5);rect(c,paddle+6,312,P-12,3,'#ffe4ae',3);
   if(!serve)for(let i=5;i>0;i--)dot(c,ball.x-ball.vx*i*.004,ball.y-ball.vy*i*.004,4-i*.42,'#ffcb9c38');
   dot(c,ball.x,ball.y,6,'#ffca8c75');dot(c,ball.x,ball.y,4,'#fff3bf');if(serve)text(c,'READY TO SERVE',168,278,'#ffdcac',11);
  }};
}
function invaderGame({active,pts,boom,end,ui,stars}){
 let ship=168,wave=1,lives=3,clock=0,cd=0,enemyClock=0,invulnerable=0,target=null,dir=1,diveClock=0,streak=0,streakTime=0,enemies=[],bolts=[],rays=[];
 function fleet(){const n=Math.min(8,wave+5);enemies=[];for(let r=0;r<3;r++)for(let col=0;col<n;col++)enemies.push({x:168+(col-(n-1)/2)*30,y:40+r*27,r,on:true});enemyClock=.6;dir=1;bolts=[];rays=[];diveClock=1.65}
 fleet();
 function location(p){if(!p.dive)return [p.x,p.y];const n=1-p.dive/2.25;return [clamp(p.x+p.bend*84*Math.sin(n*Math.PI*2),15,W-15),p.y+160*Math.sin(n*Math.PI)]}
 function fire(){if(cd>0)return;cd=.219;bolts.push({x:ship,y:301,v:-352});ui.ping(520,.035,'sine')}
 return {press:k=>{if(k==='fire')fire();else if(k==='left'||k==='right')target=null},steer:x=>target=x,status:()=>streak>=2?streak+' HIT STREAK · '+lives+' SHIELDS':'WAVE '+wave+' · '+lives+' SHIELDS',
  step(d){
   clock+=d;cd-=d;diveClock-=d;streakTime=Math.max(0,streakTime-d);if(streakTime===0)streak=0;invulnerable=Math.max(0,invulnerable-d);ship=clamp(target!==null?ship+clamp(target-ship,-420*d,420*d):ship+(Number(active('right'))-Number(active('left')))*236*d,15,W-15);
   if(active('fire'))fire();
   const f=enemies.filter(p=>p.on),speed=Math.min(125,22+wave*8+(enemies.length-f.length)*2.4);
   if(f.some(p=>(dir>0?p.x>W-14:p.x<14))){dir*=-1;for(const p of f)p.y+=12}
   for(const p of f){p.x+=dir*speed*d;if(p.dive>0)p.dive=Math.max(0,p.dive-d)}
   if(diveClock<=0){
    const candidates=f.filter(p=>!p.dive),p=candidates[Math.floor(Math.random()*candidates.length)];
    if(p){p.dive=2.25;p.bend=ship>=p.x?1:-1}
    if(ui.remix&&candidates.length>1){const opponent=candidates.find(a=>a!==p);opponent.dive=2.25;opponent.bend=ship>=opponent.x?1:-1}
    diveClock=Math.max(1,(ui.remix?2.65:3.1)-wave*.24);
   }
   if(f.some(p=>p.y>=291)){end('The fleet reached the skyline');return}
   enemyClock-=d;if(enemyClock<=0&&f.length){const p=f[(Math.random()*f.length)|0];const [x,y]=location(p);rays.push({x,y:y+8,v:125+wave*16});enemyClock=Math.max(.24,1.03-wave*.093)+Math.random()*.29}
   for(const b of bolts){b.y+=b.v*d;for(const p of f){const [x,y]=location(p);if(p.on&&Math.abs(b.x-x)<13&&Math.abs(b.y-y)<10){p.on=false;b.y=-50;streak++;streakTime=2.05;pts((p.dive?50:30)-p.r*5+Math.min(8,streak-1)*5);ui.track?.('hit');ui.track?.('combo',streak,'max');boom(x,y,'#a7b6ff',12);ui.ping(680+streak*10,.06);break}}}
   for(const r of rays){r.y+=r.v*d;if(invulnerable===0&&Math.abs(r.x-ship)<13&&Math.abs(r.y-310)<12){r.y=H+50;lives--;boom(ship,310,'#ffb081',19);ui.ping(170,.15);if(!lives){end('Shields down on wave '+wave);return}invulnerable=1.1}}
   bolts=bolts.filter(b=>b.y>-6);rays=rays.filter(b=>b.y<H+6);
   if(enemies.every(p=>!p.on)){pts(200);wave++;ui.track?.('wave',wave,'max');if(wave%3===0)lives=Math.min(3,lives+1);fleet();ui.ping(920,.2)}
  },
  draw(c,t){
   rect(c,0,0,W,H,'#151a35');for(const [x,y,i] of stars)dot(c,x,(y+t*i*9)%H,i*.48,i===1?'#485780':'#7e8eb8');
   const dusk=c.createLinearGradient(0,225,0,H);dusk.addColorStop(0,'#252b5500');dusk.addColorStop(1,'#59374c');rect(c,0,225,W,117,dusk);
   for(let j=0;j<20;j++){const h=10+(j*17)%27;rect(c,j*18,H-h,16,h,'#201f39');if(j%2)rect(c,j*18+5,H-h+4,2,4,'#ffc283')}
   for(const p of enemies)if(p.on){const [x,y]=location(p),color=p.dive?'#ffad9d':['#d9acfc','#9fbbff','#87e9d0'][p.r];rect(c,x-11,y-6,22,13,color,4);rect(c,x-8,y+5,4,5,color,2);rect(c,x+4,y+5,4,5,color,2);dot(c,x-4,y,1.7,'#251d36');dot(c,x+4,y,1.7,'#251d36')}
   for(const b of bolts)rect(c,b.x-1,b.y-5,2,10,'#ffe7ad',1);for(const r of rays)rect(c,r.x-2,r.y-4,4,9,'#ff92a9',2);
   if(invulnerable===0||Math.floor(clock*14)%2){c.fillStyle='#ffe1a3';c.beginPath();c.moveTo(ship,296);c.lineTo(ship-14,319);c.lineTo(ship,314);c.lineTo(ship+14,319);c.closePath();c.fill();dot(c,ship,307,3,'#72c9e5')}
  }};
}
window.arcadia=Object.fromEntries(['snake','breakout','invaders','racer','deer','platform'].map(id=>[id,(el,ui)=>cabinet(el,ui,id)]));
})();
