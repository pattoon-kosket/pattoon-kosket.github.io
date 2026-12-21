'use strict';
/* Piirtäminen: ulkoasut, laatat, rakennukset, hahmot ja efektit */

/* ---------------- Ulkoasu ---------------- */
const LOOKS = {
  munkki:   {robe:'#1d1d22',hat:'kalimavkion',beard:'#5b4230'},
  nunna:    {robe:'#1d1d22',hat:'veil'},
  igumeni:  {robe:'#1d1d22',hat:'kalimavkion',beard:'#d6d6d6',cross:true},
  igumenia: {robe:'#1d1d22',hat:'veil',cross:true},
  eero:     {robe:'#2f5f8a',hat:'cap',hatC:'#1f3550',beard:'#8a6a40'},
  erakko:   {robe:'#7b7466',hat:'hair',hatC:'#cfcfcf',beard:'#e6e6e6',longBeard:true},
  sanna:    {robe:'#4f7a3a',hat:'hair',hatC:'#c98a3a'},
  johtaja:  {robe:'#2c2f4a',hat:'hair',hatC:'#3a2a1a'},
  hilja:    {robe:'#7a4a8a',hat:'scarf',hatC:'#d64a4a'},
  matti:    {robe:'#8a5a2a',hat:'cap',hatC:'#3a6a3a'},
  aino:     {robe:'#e07a2a',hat:'hair',hatC:'#f0d070'},
  metsuri:  {robe:'#a8322d',hat:'cap',hatC:'#e0a030',beard:'#5b4230'},
  insinoori:{robe:'#3a5a8a',hat:'helmet',hatC:'#f2c230'},
  turisti:  {robe:'#2f9a8f',hat:'cap',hatC:'#f4f1e8',beard:'#a0743c'},
  kuljettaja:{robe:'#2f6fb0',hat:'cap',hatC:'#1f3550',beard:'#6a5a4a'},
};
const STY = {
  church:{wall:'#f1ece0',roof:'#3d6b4f',ridge:'#2c5039'},
  hall:{wall:'#e8d9b5',roof:'#8a3b2e',ridge:'#6a2b20'},
  house:{wall:'#b5452f',roof:'#4a4a4a',ridge:'#333'},
  cottage:{wall:'#a83e2a',roof:'#3f3a35',ridge:'#2a2622'},
  plant:{wall:'#a3abb3',roof:'#6b737a',ridge:'#555c62'},
  shed:{wall:'#7a5a3a',roof:'#5a4a3a',ridge:'#43372b'},
  hut:{wall:'#8a6a45',roof:'#6b5a3a',ridge:'#4f422b'},
};

/* ---------------- Piirtofunktiot ---------------- */
function drawTile(c,x,y,t,time){
  const px=x*T,py=y*T,h=hash(x,y);
  if(WINTER_ON&&winterTile(c,x,y,t,time,px,py,h))return;   // talvella lunta ja jäätä (js/talvi.js)
  const grass=()=>{
    c.fillStyle=h<0.5?'#5f9341':'#5a8d3d';c.fillRect(px,py,T+1,T+1);
    c.fillStyle='rgba(255,255,255,.07)';c.fillRect(px+(h*997%1)*26,py+(h*131%1)*26,3,3);
    c.fillStyle='rgba(0,0,0,.08)';c.fillRect(px+(h*577%1)*26,py+(h*313%1)*26,4,2);
  };
  const water=()=>{
    c.fillStyle='#2c6e9b';c.fillRect(px,py,T+1,T+1);
    const o=Math.sin(time*1.4+x*0.8+y*1.1)*4;
    c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1.5;c.beginPath();
    c.moveTo(px+6+o,py+8+h*14);c.lineTo(px+16+o,py+8+h*14);c.stroke();
  };
  switch(t){
    case WA: water(); break;
    case SA:
      c.fillStyle='#d9c48c';c.fillRect(px,py,T+1,T+1);
      c.fillStyle='rgba(120,90,40,.18)';c.fillRect(px+h*24,py+(h*7%1)*24,2,2);c.fillRect(px+(h*13%1)*24,py+(h*29%1)*24,2,2);
      break;
    case RO:
      c.fillStyle='#b89d6c';c.fillRect(px,py,T+1,T+1);
      c.fillStyle='rgba(80,60,30,.2)';c.fillRect(px+(h*17%1)*26,py+(h*41%1)*26,3,2);
      break;
    case FL:
      grass();
      [['#f4e04d',0.2],['#ffffff',0.5],['#e46a9b',0.8]].forEach(([col,k])=>{c.fillStyle=col;c.beginPath();c.arc(px+((h*k*53)%1)*24+4,py+((h*k*97)%1)*24+4,2.2,0,7);c.fill();});
      break;
    case TR: {
      grass();
      const cx=px+16+(h-0.5)*6, cy=py+14+((h*7)%1-0.5)*4;
      c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(cx+3,py+28,12,4,0,0,7);c.fill();
      c.fillStyle='#5a3d22';c.fillRect(cx-2,cy+6,4,10);
      c.fillStyle=h<0.5?'#2e5e2c':'#28552a';c.beginPath();c.arc(cx,cy,13,0,7);c.fill();
      c.fillStyle='rgba(255,255,255,.09)';c.beginPath();c.arc(cx-4,cy-4,6,0,7);c.fill();
      break; }
    case BU: grass(); break;
    case RK:
      c.fillStyle='#b89d6c';c.fillRect(px,py,T+1,T+1);
      c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(px+17,py+26,14,5,0,0,7);c.fill();
      c.fillStyle='#7f7f86';c.beginPath();c.ellipse(px+16,py+17,14,12,0,0,7);c.fill();
      c.fillStyle='#9a9aa2';c.beginPath();c.ellipse(px+12,py+12,6,4,-.4,0,7);c.fill();
      break;
    case DA:
      c.fillStyle='#8d949b';c.fillRect(px,py,T+1,T+1);
      c.fillStyle='#737a81';c.fillRect(px,py+T-4,T,4);c.fillRect(px+T-2,py,2,T);
      c.fillStyle='rgba(255,255,255,.15)';c.fillRect(px,py,T,3);
      break;
    case DO:
      water();
      c.fillStyle='#8a6239';c.fillRect(px+4,py,T-8,T);
      c.fillStyle='#6d4b2a';for(let i=0;i<4;i++)c.fillRect(px+4,py+i*8+7,T-8,1.5);
      break;
    default: grass();
  }
}

function drawBuilding(c,b){
  const x=b.x*T,y=b.y*T,w=b.w*T,h=b.h*T,st=STY[b.style];
  const wallH=Math.max(14,h*0.4), roofH=h-wallH;
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+5,y+7,w,h);
  c.fillStyle=st.wall;c.fillRect(x,y+roofH,w,wallH);
  c.fillStyle=st.roof;c.fillRect(x-3,y,w+6,roofH+2);
  c.fillStyle=st.ridge;c.fillRect(x-3,y+roofH/2-1,w+6,3);
  if(WINTER_ON)roofSnow(c,x,y,w,roofH);
  // ovi ja ikkunat
  c.fillStyle='#3b2a1c';c.fillRect(x+w/2-6,y+roofH+4,12,wallH-4);
  c.fillStyle=b.style==='plant'?'#cfe3f0':'#f7e7a1';
  for(let wx=x+8;wx<x+w-10;wx+=22){if(Math.abs(wx+3-(x+w/2))<14)continue;c.fillRect(wx,y+roofH+5,7,7);}
  if(b.style==='church'){
    const domes=b.w>=6?[x+w*0.25,x+w*0.5,x+w*0.75]:[x+w*0.3,x+w*0.7];
    domes.forEach((dx,i)=>{
      const big=(domes.length===3&&i===1), r=big?9:7, by=y+roofH/2-(big?6:2);
      c.fillStyle='#e9e2d0';c.fillRect(dx-r*0.6,by,r*1.2,8);
      c.fillStyle=big?'#d9a92b':'#3b6fb6';
      c.beginPath();c.moveTo(dx-r,by);c.quadraticCurveTo(dx-r,by-r*1.4,dx,by-r*2);c.quadraticCurveTo(dx+r,by-r*1.4,dx+r,by);c.closePath();c.fill();
      c.strokeStyle='#d9a92b';c.lineWidth=1.5;c.beginPath();
      c.moveTo(dx,by-r*2);c.lineTo(dx,by-r*2-9);c.moveTo(dx-3.5,by-r*2-6);c.lineTo(dx+3.5,by-r*2-6);c.stroke();
    });
  }
  if(b.style==='plant'){c.fillStyle='#555c62';c.fillRect(x+w-14,y-14,8,16);}
}

// Luostarien työpisteet: tislaamo (kuparipannu ja tynnyri) ja yrttitarha (penkki ja tuohukset)
function drawStation(c,st,time){
  const f=feet(st.id),x=f.x,y=f.y;
  c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(x,y,16,5,0,0,7);c.fill();
  if(st.id==='tislaamo'){
    c.fillStyle='#6b4a2a';c.fillRect(x+6,y-14,10,14);c.fillStyle='#4f361e';c.fillRect(x+6,y-10,10,2);c.fillRect(x+6,y-5,10,2);
    c.fillStyle='#b8733a';c.beginPath();c.ellipse(x-4,y-9,9,8,0,0,7);c.fill();
    c.fillStyle='#d99a5b';c.beginPath();c.ellipse(x-7,y-12,3,2,0,0,7);c.fill();
    c.strokeStyle='#b8733a';c.lineWidth=2;c.beginPath();c.moveTo(x-4,y-17);c.lineTo(x-4,y-23);c.lineTo(x+10,y-18);c.stroke();
    c.fillStyle='rgba(230,230,230,.35)';const k=(time*0.8)%1;c.beginPath();c.arc(x-4+k*3,y-25-k*10,2+k*3,0,7);c.fill();
  } else {
    c.fillStyle='#6b4a2a';c.fillRect(x-14,y-8,22,8);
    [['#5aa64a',-10],['#7cc26a',-4],['#4f9a3f',2]].forEach(([col,dx])=>{c.fillStyle=col;c.beginPath();c.arc(x+dx,y-10,3.5,0,7);c.fill();});
    c.fillStyle='#f1ead2';c.fillRect(x+10,y-14,3,12);c.fillRect(x+15,y-11,3,9);
    const fl=Math.sin(time*9)*0.6;c.fillStyle='#ffcc4a';c.beginPath();c.ellipse(x+11.5,y-16,1.6,2.6+fl,0,0,7);c.fill();c.beginPath();c.ellipse(x+16.5,y-13,1.6,2.6-fl,0,0,7);c.fill();
  }
}

// Bussipysäkki: tolppa ja sininen kyltti
function drawBusStop(c){
  const f=feet('bussi'),x=f.x+10,y=f.y;
  c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(x,y,6,2.5,0,0,7);c.fill();
  c.fillStyle='#6b6f73';c.fillRect(x-1.5,y-30,3,30);
  c.fillStyle='#2f6fb0';c.fillRect(x-10,y-42,20,13);c.strokeStyle='#f3efe4';c.lineWidth=1;c.strokeRect(x-8.5,y-40.5,17,10);
  c.fillStyle='#f3efe4';c.font='bold 7px sans-serif';c.textAlign='center';c.fillText('BUSSI',x,y-33);
}

function drawLabel(c,text,x,y){
  c.font='bold 11px system-ui,sans-serif';c.textAlign='center';
  c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.65)';c.strokeText(text,x,y);
  c.fillStyle='#fff6dc';c.fillText(text,x,y);
}

function drawPerson(c,x,y,L,dir,walk){
  const sw=walk?Math.sin(walk)*2:0;
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x,y,9,3.5,0,0,7);c.fill();
  c.fillStyle='#2a1f18';c.fillRect(x-5+sw,y-3,4,3);c.fillRect(x+1-sw,y-3,4,3);
  c.fillStyle=L.robe;c.beginPath();c.moveTo(x-6,y-16);c.lineTo(x+6,y-16);c.lineTo(x+8,y-2);c.lineTo(x-8,y-2);c.closePath();c.fill();
  if(!L.noArms){c.fillRect(x-9,y-15+sw*0.5,3,8);c.fillRect(x+6,y-15-sw*0.5,3,8);}
  if(L.pin){c.fillStyle='#3fae4a';c.fillRect(x+2,y-15,2,2);c.fillRect(x+1,y-13,2,2);c.fillRect(x+3,y-13,2,2);}  // kolmiapilapinssi
  if(L.cross){c.fillStyle='#e0b43a';c.fillRect(x-1,y-14,2,7);c.fillRect(x-3,y-12,6,2);}
  const hy=y-21, skin='#f0c8a0', back=dir==='up', eo=dir==='left'?-2:dir==='right'?2:0;
  if(L.hat==='veil'||L.hat==='scarf'){
    const col=L.hat==='veil'?'#18181c':L.hatC;
    c.fillStyle=col;c.beginPath();c.arc(x,hy-0.5,7.5,0,7);c.fill();c.fillRect(x-7.5,hy,15,8);
    if(!back){c.fillStyle=skin;c.beginPath();c.ellipse(x+eo*0.5,hy+0.5,4.3,5,0,0,7);c.fill();}
  } else {
    c.fillStyle=skin;c.beginPath();c.arc(x,hy,6,0,7);c.fill();
    if(L.hat==='kalimavkion'){c.fillStyle='#18181c';c.fillRect(x-6.5,hy-14,13,10);c.fillRect(x-7.5,hy-5,15,2);if(back)c.fillRect(x-6,hy-4,12,9);}
    else if(L.hat==='cap'){c.fillStyle=L.hatC;c.beginPath();c.arc(x,hy-1,6.4,Math.PI,0);c.fill();if(!back)c.fillRect(x-7+eo*2,hy-2,14,2.5);}
    else if(L.hat==='helmet'){c.fillStyle=L.hatC;c.beginPath();c.arc(x,hy-1,7,Math.PI,0);c.fill();c.fillRect(x-8.5,hy-2,17,2.5);}
    else if(L.hat==='hair'){c.fillStyle=L.hatC;c.beginPath();c.arc(x,hy-1,6.6,Math.PI*(back?-0.05:1),back?Math.PI*1.05:0);c.fill();if(back){c.beginPath();c.arc(x,hy,6.6,0,7);c.fill();}}
  }
  if(!back){
    c.fillStyle='#222';c.fillRect(x-3+eo,hy-1,1.7,1.7);c.fillRect(x+1.5+eo,hy-1,1.7,1.7);
    if(L.beard){c.fillStyle=L.beard;c.beginPath();c.moveTo(x-5+eo*0.5,hy+1.5);c.quadraticCurveTo(x+eo*0.5,hy+(L.longBeard?16:10),x+5+eo*0.5,hy+1.5);c.closePath();c.fill();}
    if(L.sweat){const k=(performance.now()/450)%1;c.fillStyle='#8fd0ff';c.beginPath();c.ellipse(x+7,hy-3+k*7,1.4,2.2,0,0,7);c.fill();}  // hikipisara
  }
}

/* ---------------- Efektit ---------------- */
function burst(x,y,col,n){for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-.5)*160,vy:-Math.random()*160-20,life:0.9+Math.random()*0.5,col,s:2+Math.random()*3});}
function riverY(tx){return(Math.floor(20+(tx-50)*0.3))*T+T/2;}
function spawnFish(){
  let tx;
  if(S.f.damDown)tx=50+Math.random()*13; else tx=60+Math.random()*3;
  fishes.push({x:tx*T,y:riverY(Math.floor(tx))+(Math.random()-.5)*20,t:0,dur:0.9,h:18+Math.random()*14,dx:(S.f.damDown?-1:-1)*(16+Math.random()*16)});
}

/* ---------------- Kanoottimelojat ----------------
   Kun pato on purettu, kanootit laskevat vapaata koskea alas järvestä itään. */
const canoes=[];let canoeTimer=1.5;
const CANOE_COLS=['#d6503a','#e0b43a','#3f9a4a','#3a7ac0','#e07a2a'];
const HELMETS=['#f3efe4','#ffd36b','#d6503a','#3a7ac0'];
const riverYc=px=>(20+(px/T-50)*0.3)*T+T/2;          // kosken keskilinja pikseleinä
function spawnCanoe(){
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  canoes.push({x:46*T,sp:55+Math.random()*45,col:pick(CANOE_COLS),two:Math.random()<0.6,
    ph:Math.random()*6,off:(Math.random()-.5)*14,helm:[pick(HELMETS),pick(HELMETS)]});
}
function updateCanoes(dt){
  if(AREA.id!=='jukonen'||!S.f.damDown){canoes.length=0;return;}
  if(damAnim&&damAnim.t<4.2)return;                 // ensin kalat, sitten kanootit
  canoeTimer-=dt;
  if(canoeTimer<=0){canoeTimer=4+Math.random()*5;spawnCanoe();}
  for(let i=canoes.length-1;i>=0;i--){
    const c=canoes[i],fast=c.x>56*T;                 // koskessa vauhti kiihtyy
    c.x+=c.sp*(fast?1.6:1)*dt;c.ph+=dt*(fast?9:6);
    if(fast&&Math.random()<dt*6)burst(c.x+18,riverYc(c.x)+c.off,'#e8f4ff',2);
    if(c.x>W*T+40)canoes.splice(i,1);
  }
}
function drawCanoe(ctx,c,time){
  const y=riverYc(c.x)+c.off+Math.sin(time*5+c.ph)*1.5,a=Math.atan(0.3),ca=Math.cos(a),sa=Math.sin(a);
  ctx.save();ctx.translate(c.x,y);ctx.rotate(a+Math.sin(time*4+c.ph)*0.06);
  ctx.fillStyle=c.col;ctx.beginPath();ctx.ellipse(0,0,21,5.5,0,0,7);ctx.fill();          // runko
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(0,-0.5,17,3,0,0,7);ctx.fill();
  ctx.restore();
  (c.two?[-8,8]:[0]).forEach((s,i)=>{
    const px=c.x+s*ca,py=y+s*sa,sw=Math.sin(c.ph+i*Math.PI)*5;
    ctx.strokeStyle='#8a6239';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(px-9,py-4+sw);ctx.lineTo(px+9,py-4-sw);ctx.stroke();   // mela
    ctx.fillStyle='#5a3a1a';ctx.fillRect(px-11,py-6+sw,3,4);ctx.fillRect(px+8,py-6-sw,3,4);
    ctx.fillStyle='#e05a2a';ctx.fillRect(px-3,py-9,6,7);                                    // pelastusliivi
    ctx.fillStyle='#f0c8a0';ctx.beginPath();ctx.arc(px,py-12,3,0,7);ctx.fill();
    ctx.fillStyle=c.helm[i];ctx.beginPath();ctx.arc(px,py-13,3.2,Math.PI,0);ctx.fill();     // kypärä
  });
}

/* ---------------- Piirto ---------------- */
const cv=$('game'), ctx=cv.getContext('2d');
let vw=0,vh=0,dpr=1,zoom=1;
const CAM={x:0,y:0};   // kameran vasen yläkulma maailmassa (napauta ja liiku -ohjaus tarvitsee)
function resize(){
  dpr=Math.min(window.devicePixelRatio||1,2);vw=innerWidth;vh=innerHeight;
  cv.width=vw*dpr;cv.height=vh*dpr;
  zoom=Math.max(1,Math.min(2.2,Math.min(vw,vh)/(10*T)));
}
addEventListener('resize',resize);resize();

function render(time){
  ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle='#0b1a24';ctx.fillRect(0,0,cv.width,cv.height);
  if(!S)return;
  const sw=vw/zoom, sh=vh/zoom;
  let camX=Math.max(0,Math.min(W*T-sw,P.x-sw/2)), camY=Math.max(0,Math.min(H*T-sh,P.y-sh/2));
  CAM.x=camX;CAM.y=camY;
  if(shake){camX+=(Math.random()-.5)*shake;camY+=(Math.random()-.5)*shake;}
  ctx.setTransform(dpr*zoom,0,0,dpr*zoom,-camX*dpr*zoom,-camY*dpr*zoom);
  const x0=Math.max(0,Math.floor(camX/T)-1),y0=Math.max(0,Math.floor(camY/T)-1);
  const x1=Math.min(W-1,Math.ceil((camX+sw)/T)+1),y1=Math.min(H-1,Math.ceil((camY+sh)/T)+1);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)drawTile(ctx,x,y,world[y][x],time);
  // padon vesiputous alapuolella ennen purkua
  if(AREA.id==='jukonen'&&!S.f.damDown&&!damAnim){ctx.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<3;i++){const yy=(21+i)*T+((time*40+i*11)%T);ctx.fillRect(60*T,yy-2,6,3);}}
  BUILDINGS.forEach(b=>drawBuilding(ctx,b));
  STATIONS.forEach(st=>drawStation(ctx,st,time));
  if(SPOTS.bussi)drawBusStop(ctx);
  if(AREA.draw)AREA.draw(ctx,time);
  drawCandles(ctx,time);
  drawPiers(ctx);
  drawNavMark(ctx);
  // esineet
  ITEMS.forEach(it=>{if(!it.active())return;const f=feet(it.id),bob=Math.sin(time*3)*2;
    ctx.fillStyle='rgba(255,230,120,.25)';ctx.beginPath();ctx.arc(f.x,f.y-8,14+Math.sin(time*4)*2,0,7);ctx.fill();
    if(it.id==='arkku'){ctx.fillStyle='#7a4f24';ctx.fillRect(f.x-10,f.y-16+bob,20,13);ctx.fillStyle='#a06a32';ctx.fillRect(f.x-10,f.y-19+bob,20,5);ctx.fillStyle='#e0b43a';ctx.fillRect(f.x-2,f.y-14+bob,4,4);}
    else{ctx.strokeStyle='#e8e2c8';ctx.lineWidth=1;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(f.x+i*4,f.y-18+bob);ctx.lineTo(f.x+i*4,f.y-4+bob);ctx.stroke();ctx.beginPath();ctx.moveTo(f.x-9,f.y-11+i*3+bob);ctx.lineTo(f.x+9,f.y-11+i*3+bob);ctx.stroke();}
      ctx.fillStyle='#e05a3a';ctx.beginPath();ctx.arc(f.x+9,f.y-18+bob,2.5,0,7);ctx.fill();}
  });
  // vene laiturissa
  if(AREA.id==='jukonen'&&!P.onWater){const bx=40.5*T,by=24*T;ctx.fillStyle='#7a4a24';ctx.beginPath();ctx.ellipse(bx,by,7,15,0,0,7);ctx.fill();ctx.fillStyle='#a8743c';ctx.beginPath();ctx.ellipse(bx,by,5,12,0,0,7);ctx.fill();}
  // hahmot y-järjestyksessä
  const actors=activeNpcs().map(n=>({y:feet(n.id).y,draw:()=>{const f=feet(n.id);n.draw?n.draw(ctx,n,f,time):drawPerson(ctx,f.x,f.y,n.look,n.dir,0);}}));
  actors.push({y:P.y,draw:()=>{
    if(P.onWater&&!iceAt(P.x,P.y-2)){ctx.fillStyle='#7a4a24';ctx.beginPath();ctx.ellipse(P.x,P.y-4,16,8,0,0,7);ctx.fill();ctx.fillStyle='#a8743c';ctx.beginPath();ctx.ellipse(P.x,P.y-5,13,6,0,0,7);ctx.fill();
      ctx.save();ctx.beginPath();ctx.rect(P.x-20,P.y-40,40,34);ctx.clip();drawPerson(ctx,P.x,P.y-4,HERO().look,P.dir,0);ctx.restore();
      ctx.strokeStyle='#5a3a1a';ctx.lineWidth=2;const a=Math.sin(P.walk*0.6)*5;ctx.beginPath();ctx.moveTo(P.x-12,P.y-8);ctx.lineTo(P.x-22,P.y-4+a);ctx.moveTo(P.x+12,P.y-8);ctx.lineTo(P.x+22,P.y-4+a);ctx.stroke();}
    else drawPerson(ctx,P.x,P.y,HERO().look,P.dir,P.walk);
  }});
  actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());
  drawSlap(ctx,time);
  // kalat
  fishes.forEach(f=>{const k=f.t/f.dur,x=f.x+f.dx*k,y=f.y-Math.sin(k*Math.PI)*f.h;
    ctx.save();ctx.translate(x,y);ctx.rotate((k-.5)*1.6*Math.sign(f.dx));ctx.fillStyle='#c9d3dc';ctx.beginPath();ctx.ellipse(0,0,7,3,0,0,7);ctx.fill();
    ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(11,-3);ctx.lineTo(11,3);ctx.fill();ctx.fillStyle='#d65a4a';ctx.fillRect(-2,-1,1.5,1.5);ctx.fillRect(1,0,1.5,1.5);ctx.restore();});
  canoes.forEach(c=>drawCanoe(ctx,c,time));
  particles.forEach(p=>{ctx.globalAlpha=Math.min(1,p.life);ctx.fillStyle=p.col;ctx.fillRect(p.x,p.y,p.s,p.s);});ctx.globalAlpha=1;
  drawWeather(ctx,time);
  // nimet ja merkit
  STATIONS.forEach(st=>{const f=feet(st.id);drawLabel(ctx,st.owner===S.hero?st.label:st.shopLabel,f.x,f.y-34);});
  BUILDINGS.forEach(b=>{if(b.label){const hh=b.h*T,roofH=hh-Math.max(14,hh*0.4);drawLabel(ctx,b.label,(b.x+b.w/2)*T,b.y*T+roofH-4);}});
  activeNpcs().forEach(n=>{const f=feet(n.id);
    if(n.important()){const by=f.y-44+Math.sin(time*4)*2;ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(f.x,by,7,0,7);ctx.fill();ctx.fillStyle='#3a2a00';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillText('!',f.x,by+4);}
  });
  if(AREA.drawTop)AREA.drawTop(ctx,time);
  const o=(!dlg&&!damAnim&&!slap&&!endShown&&!uiBlocked())?nearest():null;
  if(o){const txt=o.kind==='npc'?`${o.label}: ${NAMES[o.ref.id]}`:o.label;drawLabel(ctx,txt,o.x,o.y-(o.kind==='npc'?54:o.kind==='station'?48:28));}
  // nuoli tavoitteeseen
  // jos tavoite on toisella alueella, nuoli osoittaa bussipysäkille
  const g0=objective().g, g=g0&&(SPOTS[g0]?g0:SPOTS.bussi?'bussi':null);
  if(g){const f=feet(g);const sx=(f.x-camX)*zoom,sy=(f.y-camY)*zoom;
    if(sx<0||sy<0||sx>vw||sy>vh){
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const cx=vw/2,cy=vh/2,ang=Math.atan2(sy-cy,sx-cx);
      const m=46, ex=Math.max(m,Math.min(vw-m,cx+Math.cos(ang)*vw)), ey=Math.max(m+60,Math.min(vh-m-(isTouch?170:0),cy+Math.sin(ang)*vh));
      ctx.translate(ex,ey);ctx.rotate(ang);ctx.fillStyle='rgba(255,210,63,.9)';ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-10,-11);ctx.lineTo(-4,0);ctx.lineTo(-10,11);ctx.closePath();ctx.fill();ctx.stroke();
    }
  }
  drawFlash(ctx);
}
