'use strict';
window.pokeFeverArt=({ctx,W,H,fill,line,polygon,ring,type})=>{
const renderScene=(()=>{
function paintedPath(d,color,width=1,fillColor=null){
 const p=new Path2D(d);
 if(fillColor){ctx.fillStyle=fillColor;ctx.fill(p)}
 if(color){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(p)}
}
function ellipse(x,y,a,b,color,tilt=0){
 ctx.beginPath();ctx.ellipse(x,y,a,b,tilt,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
}
return function scenery(world){
 const [light,mid,dark,accent,rail]=world.theme;
 const glow=ctx.createRadialGradient(171,233,12,171,233,220);
 glow.addColorStop(0,accent+'34');glow.addColorStop(1,dark+'30');
 ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
 const path=paintedPath;
 if(world.style==='forest'){
  const ray=ctx.createLinearGradient(163,55,112,401);ray.addColorStop(0,'#efffb17a');ray.addColorStop(1,'#d2ff6600');
  for(const [a,b,c,d] of [[139,154,115,20],[177,192,220,118],[196,213,310,215]])polygon([[a,52],[b,62],[c,401],[d,401]],ray);
  for(const side of [0,1]){
   ctx.save();if(side){ctx.translate(344,0);ctx.scale(-1,1)}
   path('M 28 428 Q 69 357 48 282 Q 44 247 57 226 Q 51 177 24 170 L 21 138 L 40 152 L 42 91 L 63 88 Q 60 149 75 159 L 111 129 L 128 132 L 77 188 Q 76 211 88 235 Q 66 250 76 282 Q 98 362 62 426 Z','#5bd68b65',2,'#152b27');
   path('M 44 408 Q 84 359 65 288 Q 52 253 73 227 Q 58 196 64 170 L 52 105','#b4f7a75c',2);
   for(let j=0;j<7;j++){
    const x=30+j*13,y=150+j*29;
    ellipse(x,y,18,7,j%2?'#5ad19180':'#99df9780',j%2?-.52:1);
    ellipse(x-10,y+19,17,5,'#386f5f',-.8);
   }
   ctx.restore();
  }
  path('M 89 408 Q 148 381 118 348 Q 106 325 179 321 Q 226 318 220 293 Q 216 275 168 265 Q 124 248 175 229','#c9fa9858',3);
 }else if(world.style==='cave'){
  path('M 25 98 L 84 75 L 98 152 L 126 91 L 149 124 L 153 54 L 192 60 L 206 148 L 232 86 L 268 159 L 305 94 L 328 66 L 340 224 L 306 245 L 263 192 L 229 229 L 170 202 L 108 242 L 72 190 L 22 215 Z','#ae81de6b',2,'#282142');
  for(const [x,y,k] of [[55,333,1.05],[105,365,.82],[256,361,1.16],[290,310,.8],[171,250,1.25],[207,302,.65],[68,169,.54]]){
   ctx.save();ctx.translate(x,y);ctx.scale(k,k);
   const crystal=ctx.createLinearGradient(-24,0,25,-27);crystal.addColorStop(0,'#7247a6');crystal.addColorStop(.48,'#b2bfff');crystal.addColorStop(1,'#eebeff');
   path('M -27 19 L -23 -14 L -12 -32 L -2 -14 L 4 -48 L 13 -59 L 23 -37 L 20 2 L 35 -19 L 39 -5 L 27 21 L 11 29 Z','#ddc7ffb8',1.6,crystal);
   path('M -23 -14 L -8 19 L -2 -14 M 13 -59 L 11 29 M 4 -48 L 8 -27 L 23 -37 M 35 -19 L 27 21','#432d7c8c',1.4);
   ctx.restore();
  }
 }else if(world.style==='water'){
  const tide=ctx.createLinearGradient(0,107,0,450);tide.addColorStop(0,'#46d4d9');tide.addColorStop(.52,'#287893');tide.addColorStop(1,'#123653');
  path('M 21 110 Q 109 72 178 119 T 324 126 L 319 455 L 24 455 Z','#92fff4ab',3,tide);
  for(let i=0;i<8;i++)path('M 19 '+(120+i*32)+' q 42 -22 82 0 t 84 0 t 84 0 t 84 0','#d2fff5'+(i%2?'74':'42'),i%2?1.2:2.8);
  for(const [x,y,k] of [[57,327,1],[101,391,.72],[255,381,1.2],[289,338,.88]]){
   ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(x>180?.34:-.28);
   const coral=x>180?'#ed8bc0b0':'#ffd391a4';
   path('M 0 24 Q -4 1 0 -22 M 0 12 Q 13 4 18 -14 M -2 4 Q -16 -2 -19 -17 M 0 -8 Q 10 -8 11 -23 M -10 0 Q -16 1 -22 -3',coral,4);
   ctx.restore();
  }
 }else if(world.style==='lava'){
  path('M 26 211 L 66 173 L 92 176 L 141 115 L 158 102 L 185 114 L 224 107 L 268 164 L 311 187 L 326 269 L 217 344 L 79 304 Z','#fcad7693',2,'#472c40');
  path('M 149 115 L 161 106 L 186 117 L 217 111 L 228 124 L 209 130 L 193 124 L 175 132 Z','#ffb685',2,'#ff7851');
  const magma=ctx.createLinearGradient(173,116,218,421);magma.addColorStop(0,'#fff5aa');magma.addColorStop(.32,'#ffee76');magma.addColorStop(1,'#ff6943');
  for(const [d,w] of [['M 184 121 Q 199 167 164 190 T 148 251 Q 172 284 151 310 T 178 392',12],['M 192 122 Q 195 151 229 176 T 241 235 Q 235 275 278 324',8],['M 151 254 Q 109 253 100 287 T 52 343',6]]){
   path(d,'#ff654f65',w*2.2);path(d,'#ff9057',w);path(d,magma,w*.45);
  }
  for(const [x,y] of [[53,235],[92,272],[115,180],[247,201],[281,255],[254,314],[192,366],[97,374]])path('M '+x+' '+y+' l 15 -5 l 10 10 l -4 9 l -21 4 l -8 -8 Z','#e89a8067',1.4,'#472b37');
 }else if(world.style==='ruins'){
  for(const r of [48,66,88,108]){
   ring(173,250,r,'#e9b1ff84',1.7);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6, x=173+Math.cos(a)*r,y=250+Math.sin(a)*r;
    polygon([[x,y-5],[x+3,y],[x,y+5],[x-3,y]],i%3?'#c686e081':'#ffdeffb0');
   }
  }
  for(const x of [73,272]){
   path('M '+(x-17)+' 363 v -117 q 1 -52 17 -71 q 17 22 17 71 v 117 Z','#c18ddd94',2,'#291b44');
   path('M '+(x-10)+' 355 v -107 q 0 -40 10 -55 q 10 15 10 55 v 107','#eac4f46f',1.6);
   for(let y=250;y<359;y+=19)line([x-16,y,x+16,y],'#b386ce71',1.3);
  }
  path('M 130 246 L 173 199 L 215 246 L 172 302 Z M 152 246 L 173 226 L 192 245 L 171 267 Z','#ebc8ff9c',2);
 }else{
  const halo=ctx.createRadialGradient(175,158,24,175,158,100);halo.addColorStop(0,'#eff7ffb5');halo.addColorStop(1,'#89cbfd00');fill(175,158,100,halo);
  fill(175,158,43,'#e5f2ffb0');ring(175,158,50,'#bde7ffa2',1.8);
  path('M 25 346 L 89 250 L 120 278 L 173 203 L 221 273 L 260 230 L 322 344 L 320 407 L 30 405 Z','#9fd3ff9c',2,'#354a7c');
  path('M 89 250 L 68 288 L 90 282 L 105 300 L 120 278 M 173 203 L 149 243 L 172 237 L 197 260 L 201 243 M 260 230 L 238 254 L 255 250 L 277 265','#cce8ff',2,'#b0d6f1');
  for(const [x,y] of [[74,316],[223,347],[90,385],[274,296],[270,168],[81,133]]){
   ellipse(x,y,47,10,'#b8ddfc65',-.11);ellipse(x+17,y+5,49,7,'#9ec6f74d',-.11);
  }
 }
 for(let i=0;i<86;i++){
  const x=33+((i*73)%277),y=83+((i*113)%336);
  if(i%7===0){line([x-3,y,x+3,y],accent+'6a',1);line([x,y-3,x,y+3],accent+'6a',1)}
  else fill(x,y,i%3===0?1.25:.7,accent+'58');
 }
 const fade=ctx.createLinearGradient(0,383,0,535);fade.addColorStop(0,'#0c132000');fade.addColorStop(1,'#070e1ada');
 ctx.fillStyle=fade;ctx.fillRect(21,383,302,154);
}
})();
function arcadeLamps(world,sceneTime,fever,liveBalls,routeCurve){
 const tint=world.theme[3], hot=fever>0;
 for(const x of [17,347])for(let y=96;y<515;y+=20){
  const beat=(Math.floor(sceneTime*(hot?18:6))+(x===17?y:-y)/20);
  if(Math.floor(beat)%6!==0)continue;
  fill(x,y,hot?6:4,(hot?'#ffb95b':tint)+'3e');fill(x,y,2.2,hot?'#fff0b6':tint);
 }
 for(const b of liveBalls)if(b.ride?.shot.id&&b.ride.shot.id!=='C'){
  const {shot,time}=b.ride,t=time/shot.duration;
  for(let i=0;i<8;i++){
   const [x,y]=routeCurve(shot,t-i*.023);
   fill(x,y,6-i*.46,shot.c+(i<3?'68':'28'));
  }
 }
}
function arcadeDisplay(headline){
 if(!headline)return;
 const {text,sub,color,life}=headline,opacity=Math.min(1,life*3);
 ctx.save();ctx.globalAlpha=opacity;
 polygon([[77,47],[95,35],[250,35],[268,47],[256,76],[89,76]],'#101a2af2',color,1.6);
 line([100,39,245,39],color+'8f',1);
 ctx.fillStyle=color;ctx.font='900 15px system-ui';ctx.textAlign='center';ctx.fillText(text,172,55,170);
 type(sub,172,68,'#f4f6ff',7.4);
 ctx.restore();
}
return {renderScene,arcadeLamps,arcadeDisplay};
};
