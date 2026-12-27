'use strict';
/* Mutalampi-kalatie: "Ole taimen".
   PKV:n "kompromissi": kalatie kiertää voimalan lämpimän, hapettoman ja virrattoman metsälammen kautta.
   Pelaaja ui taimenena alhaalta ylös Jukoveteen. Happi loppuu, vesikasvit hidastavat, uppotukit ovat tiellä,
   hauki vaanii kaislikossa ja välillä taimen ei tiedä, mihin suuntaan uida.
   Läpipääsy, kolme epäonnistumista tai ohitus antaa faktakortin "Kalat eivät lue tiedotteita". */

const ML={open:false,raf:0,last:0,fails:0,state:'play',fish:null,pike:null,oxy:100,
  confuse:0,nextConfuse:0,msg:'',msgT:0,wander:0,bubbles:[],target:null,onEnd:null};
const ML_N=400, ML_SHORE=24, ML_EXIT={x:170,w:60};
const ML_LOGS=[[50,300,150,16],[210,250,150,16],[40,190,150,16],[200,130,160,16],[70,72,100,14]];  // x,y,leveys,korkeus
const ML_WEEDS=[[335,330,38],[95,252,32],[300,192,34],[118,122,36],[300,68,28]];                    // x,y,säde
const ML_PIKE_HOME={x:356,y:104};
const ML_KELOT=[[14,60],[386,160],[10,250],[390,330],[30,392],[300,10]];

function startMutalampi(onEnd){
  ML.open=true;ML.fails=0;ML.onEnd=onEnd;
  mlReset();
  $('ml').style.display='flex';$('ml').scrollTop=0;$('controls').style.opacity='0';
  ML.last=performance.now();ML.raf=requestAnimationFrame(mlLoop);
}
function mlReset(){
  ML.fish={x:200,y:372,vx:0,vy:-20,a:-Math.PI/2};
  ML.pike={x:ML_PIKE_HOME.x,y:ML_PIKE_HOME.y,state:'wait',t:0,tx:0,ty:0,a:Math.PI};
  ML.oxy=100;ML.confuse=0;ML.nextConfuse=5+Math.random()*3;ML.wander=Math.random()*6;
  ML.state='play';ML.msg='';ML.msgT=0;ML.target=null;
  $('mlResult').style.display='none';$('mlSkip').style.display='inline-block';
  mlHud();
}
function mlHud(){
  const o=$('mlOxy');o.style.width=Math.max(0,ML.oxy)+'%';o.style.background=ML.oxy>40?'#6cc26a':ML.oxy>20?'#e0b43a':'#d6503a';
  $('mlTries').textContent=`Trout ${ML.fails+1}/3`;
}
function mlEnd(result){
  ML.open=false;cancelAnimationFrame(ML.raf);
  $('ml').style.display='none';$('controls').style.opacity='1';
  const cb=ML.onEnd;ML.onEnd=null;if(cb)cb(result);
  save();updateHud();
}
function mlResult(text,btn,action){
  ML.state='over';$('mlResText').textContent=text;
  const b=$('mlBtn');b.textContent=btn;b.onclick=action;
  $('mlResult').style.display='block';$('mlSkip').style.display='none';
}
function mlFail(text){
  sfx.fail();
  ML.fails++;
  if(ML.fails>=3)return mlResult(`${text} The third trout has given up. That is evidence enough.`,"Continue ▶",()=>mlEnd('fail'));
  mlResult(text,"New trout ▶",mlReset);
}

/* ---------------- Ohjaus ---------------- */
const mlCv=$('mlCv');
function mlPointer(e){
  if(!ML.open||ML.state!=='play')return;
  const r=mlCv.getBoundingClientRect();
  ML.target={x:(e.clientX-r.left)/r.width*ML_N,y:(e.clientY-r.top)/r.height*ML_N};
}
mlCv.addEventListener('pointerdown',e=>{e.preventDefault();mlCv.setPointerCapture(e.pointerId);mlPointer(e);});
mlCv.addEventListener('pointermove',e=>{if(ML.target)mlPointer(e);});
['pointerup','pointercancel'].forEach(ev=>mlCv.addEventListener(ev,()=>{ML.target=null;}));
$('mlSkip').addEventListener('click',()=>{if(ML.open)mlEnd('skip');});

/* ---------------- Päivitys ---------------- */
function mlLoop(now){
  if(!ML.open)return;
  const dt=Math.min(0.05,(now-ML.last)/1000);ML.last=now;
  if(ML.state==='play')mlUpdate(dt);
  mlDraw(now/1000);
  ML.raf=requestAnimationFrame(mlLoop);
}
const inWeed=(x,y)=>ML_WEEDS.some(([wx,wy,r])=>Math.hypot(x-wx,y-wy)<r);

function mlUpdate(dt){
  const f=ML.fish,p=ML.pike;
  // ohjaus: nuolet/WASD tai sormi ruudulla
  let ix=0,iy=0;
  if(keys.arrowleft||keys.a)ix-=1;if(keys.arrowright||keys.d)ix+=1;
  if(keys.arrowup||keys.w)iy-=1;if(keys.arrowdown||keys.s)iy+=1;
  if(ML.target){const dx=ML.target.x-f.x,dy=ML.target.y-f.y,d=Math.hypot(dx,dy);if(d>8){ix=dx/d;iy=dy/d;}}
  const il=Math.hypot(ix,iy);if(il>1){ix/=il;iy/=il;}
  // eksyminen: välillä taimen kääntyy takaisin
  ML.nextConfuse-=dt;
  if(ML.nextConfuse<=0){ML.confuse=1.3;ML.nextConfuse=6+Math.random()*4;ML.msg="No current. The trout doesn't know which way to swim…";ML.msgT=2.2;}
  if(ML.confuse>0){ML.confuse-=dt;ix=-ix;iy=-iy;}
  // liike: kiihdytys, satunnainen ajelehtiminen ja vastus
  const weed=inWeed(f.x,f.y);
  ML.wander+=(Math.random()-.5)*dt*3;
  f.vx+=(ix*230+Math.cos(ML.wander)*22)*dt;
  f.vy+=(iy*230+Math.sin(ML.wander)*22)*dt;
  const drag=weed?4.5:1.6;f.vx*=1-Math.min(1,dt*drag);f.vy*=1-Math.min(1,dt*drag);
  const max=weed?28:85,sp=Math.hypot(f.vx,f.vy);if(sp>max){f.vx*=max/sp;f.vy*=max/sp;}
  if(sp>4)f.a=Math.atan2(f.vy,f.vx);
  f.x+=f.vx*dt;f.y+=f.vy*dt;
  if(weed&&ML.msgT<=0){ML.msg="The trout got caught in the weeds.";ML.msgT=1.4;}
  // rannat; yläreunassa on aukko Jukoveteen
  const R=7;
  f.x=Math.max(ML_SHORE+R,Math.min(ML_N-ML_SHORE-R,f.x));
  f.y=Math.min(ML_N-ML_SHORE-R,f.y);
  const inExit=f.x>ML_EXIT.x+R&&f.x<ML_EXIT.x+ML_EXIT.w-R;
  if(!inExit)f.y=Math.max(ML_SHORE+R,f.y);
  if(f.y<6){sfx.win();return mlResult("The trout made it through Mutalampi! The pond is warm, airless and still – but it got through. A wiser trout wouldn't even have tried.","Continue ▶",()=>mlEnd('win'));}
  // uppotukit
  for(const [lx,ly,lw,lh] of ML_LOGS){
    const cx=Math.max(lx,Math.min(lx+lw,f.x)),cy=Math.max(ly,Math.min(ly+lh,f.y)),dx=f.x-cx,dy=f.y-cy,d=Math.hypot(dx,dy);
    if(d<R){
      if(d>0.01){f.x=cx+dx/d*R;f.y=cy+dy/d*R;}else f.y=ly-R;
      f.vx*=0.3;f.vy*=0.3;
    }
  }
  // happi
  ML.oxy-=dt*(weed?6:3.6);
  if(ML.oxy<25){SND.beepT-=dt;if(SND.beepT<=0){SND.beepT=0.9;sfx.beep();}}   // happi vähissä
  if(ML.oxy<=0){mlHud();return mlFail("The water is warm and has no oxygen. The trout sank exhausted into the mud.");}
  // hauki vaanii kaislikossa
  p.t+=dt;
  const toFish=Math.hypot(f.x-p.x,f.y-p.y);
  if(p.state==='wait'&&p.t>1.2&&Math.hypot(f.x-ML_PIKE_HOME.x,f.y-ML_PIKE_HOME.y)<115){p.state='dash';p.t=0;p.tx=f.x;p.ty=f.y;sfx.pike();ML.msg="A pike!";ML.msgT=1;}
  const moveTo=(tx,ty,speed)=>{const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);if(d>1){p.x+=dx/d*Math.min(d,speed*dt);p.y+=dy/d*Math.min(d,speed*dt);p.a=Math.atan2(dy,dx);}return d;};
  if(p.state==='dash'){if(moveTo(p.tx,p.ty,175)<3||p.t>1.3){p.state='back';p.t=0;}if(toFish<13)return mlFail("The pike was waiting in the reeds. “Thanks for the fishway,” it says.");}
  else if(p.state==='back'){if(moveTo(ML_PIKE_HOME.x,ML_PIKE_HOME.y,55)<2){p.state='wait';p.t=0;}}
  // kuplat ja viestit
  if(Math.random()<dt*3){ML.bubbles.push({x:f.x,y:f.y,r:1+Math.random()*2,life:1.2});if(Math.random()<0.25)sfx.bubble();}
  ML.bubbles.forEach(b=>{b.y-=dt*14;b.life-=dt;});ML.bubbles=ML.bubbles.filter(b=>b.life>0);
  if(ML.msgT>0)ML.msgT-=dt;
  mlHud();
}

/* ---------------- Piirto ---------------- */
function mlDraw(time){
  const c=mlCv.getContext('2d');c.setTransform(mlCv.width/ML_N,0,0,mlCv.width/ML_N,0,0);
  // ruskea erämaalampi ja lieju
  c.fillStyle='#5b4a2c';c.fillRect(0,0,ML_N,ML_N);
  c.fillStyle='rgba(40,28,12,.35)';
  [[90,330,40],[260,300,30],[180,210,45],[330,240,25],[70,140,30],[240,90,35]].forEach(([x,y,r])=>{c.beginPath();c.ellipse(x,y,r,r*0.6,0,0,7);c.fill();});
  c.strokeStyle='rgba(255,240,200,.06)';c.lineWidth=1;
  for(let i=0;i<14;i++){const y=(i*29+time*3)%ML_N;c.beginPath();c.moveTo(40+(i*53)%300,y);c.lineTo(70+(i*53)%300,y);c.stroke();}
  // rahkasammalrannat ja aukko Jukoveteen
  c.fillStyle='#7a8a4a';
  c.fillRect(0,0,ML_EXIT.x,ML_SHORE);c.fillRect(ML_EXIT.x+ML_EXIT.w,0,ML_N,ML_SHORE);
  c.fillRect(0,ML_N-ML_SHORE,ML_N,ML_SHORE);c.fillRect(0,0,ML_SHORE,ML_N);c.fillRect(ML_N-ML_SHORE,0,ML_SHORE,ML_N);
  c.fillStyle='#9aa85a';for(let i=0;i<60;i++){const a=(i*97)%ML_N,b=(i*61)%ML_SHORE;c.fillRect(a,b,3,2);c.fillRect(a,ML_N-ML_SHORE+b,3,2);c.fillRect(b,a,2,3);c.fillRect(ML_N-ML_SHORE+b,a,2,3);}
  c.fillStyle='#3f7fa8';c.fillRect(ML_EXIT.x,0,ML_EXIT.w,ML_SHORE);
  c.fillStyle='#f3efe4';c.font='bold 10px sans-serif';c.textAlign='center';c.fillText('↑ To Jukovesi',ML_EXIT.x+ML_EXIT.w/2,15);
  c.fillText("Tailrace of the power station",200,ML_N-8);
  // kelohongat rannoilla
  c.strokeStyle='#b8b2a4';c.lineWidth=3;
  ML_KELOT.forEach(([x,y])=>{c.beginPath();c.moveTo(x,y+10);c.lineTo(x,y-14);c.moveTo(x,y-4);c.lineTo(x+7,y-10);c.moveTo(x,y-8);c.lineTo(x-6,y-13);c.stroke();});
  // vesikasvit
  ML_WEEDS.forEach(([x,y,r])=>{
    c.fillStyle='rgba(70,110,50,.45)';c.beginPath();c.arc(x,y,r,0,7);c.fill();
    c.strokeStyle='#5e8a3e';c.lineWidth=2;
    for(let i=0;i<9;i++){const a=i/9*6.28,sx=x+Math.cos(a)*r*0.6,sy=y+Math.sin(a)*r*0.6,sw=Math.sin(time*2+i)*4;
      c.beginPath();c.moveTo(sx,sy+8);c.quadraticCurveTo(sx+sw,sy,sx+sw*0.5,sy-10);c.stroke();}
  });
  // uppotukit
  ML_LOGS.forEach(([x,y,w,h])=>{
    c.fillStyle='#4a3520';c.fillRect(x,y,w,h);c.fillStyle='#6b4f30';c.fillRect(x,y,w,3);
    c.fillStyle='#8a6a45';c.beginPath();c.ellipse(x,y+h/2,3,h/2,0,0,7);c.ellipse(x+w,y+h/2,3,h/2,0,0,7);c.fill();
  });
  // kaislikko ja hauki
  c.strokeStyle='#a8a060';c.lineWidth=2;
  for(let i=0;i<12;i++){const x=ML_PIKE_HOME.x-22+i*4+Math.sin(time*1.5+i)*1.5;c.beginPath();c.moveTo(x,ML_PIKE_HOME.y+18);c.lineTo(x+Math.sin(i)*3,ML_PIKE_HOME.y-22);c.stroke();}
  mlDrawPike(c,ML.pike,time);
  // kuplat ja taimen
  c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;ML.bubbles.forEach(b=>{c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.stroke();});
  mlDrawFish(c,ML.fish,time);
  if(ML.confuse>0){c.fillStyle='#ffd36b';c.font='bold 16px sans-serif';c.fillText('?',ML.fish.x,ML.fish.y-14);}
  // tiedote ja viestit
  if(ML.msgT>0){c.fillStyle='rgba(0,0,0,.55)';c.fillRect(30,ML_N-60,ML_N-60,22);c.fillStyle='#ffe9a8';c.font='bold 11px sans-serif';c.fillText(ML.msg,ML_N/2,ML_N-45);}
}
function mlDrawFish(c,f,time){
  c.save();c.translate(f.x,f.y);c.rotate(f.a);
  const w=Math.sin(time*12)*2;
  c.fillStyle='#8a7a5a';c.beginPath();c.moveTo(-8,0);c.lineTo(-15,-5+w);c.lineTo(-15,5+w);c.closePath();c.fill();
  c.fillStyle='#c8bc98';c.beginPath();c.ellipse(0,0,10,4.5,0,0,7);c.fill();
  c.fillStyle='#7a6a48';c.beginPath();c.ellipse(0,-1.5,9,2,0,0,7);c.fill();
  c.fillStyle='#d65a4a';[[-3,0],[1,1],[4,-1],[-1,-2]].forEach(([x,y])=>c.fillRect(x,y,1.5,1.5));
  c.fillStyle='#111';c.fillRect(6,-1.5,1.6,1.6);
  c.restore();
}
function mlDrawPike(c,p,time){
  c.save();c.translate(p.x,p.y);c.rotate(p.a);
  c.fillStyle='#4a6a3a';c.beginPath();c.moveTo(-16,0);c.lineTo(-24,-6);c.lineTo(-24,6);c.closePath();c.fill();
  c.fillStyle='#6a8a4a';c.beginPath();c.ellipse(0,0,18,5,0,0,7);c.fill();
  c.fillStyle='#c8c878';[[-8,-2],[-3,1],[3,-2],[8,1]].forEach(([x,y])=>c.fillRect(x,y,2,1.5));
  c.fillStyle='#111';c.fillRect(12,-2,2,2);
  if(p.state==='dash'){c.fillStyle='#f3efe4';for(let i=0;i<3;i++)c.fillRect(15+i*1.5,1,1,1.5);}
  c.restore();
}
mlCv.width=800;mlCv.height=800;

/* ---------------- Osinkonen ja kompromissi ---------------- */
Object.assign(LOOKS,{osinkonen:{robe:'#4a4f57',hat:'hair',hatC:'#2a2a2a',sweat:true}});
NAMES.osinkonen="CEO Voitto Osinkonen";
J_NPCS.push({id:'osinkonen',look:LOOKS.osinkonen,dir:'down',
  visible:()=>!!S.turned.pieleksa&&!S.f.damDown,
  important:()=>!S.f.vaittely,
  talk:()=>{
    if(S.f.vaittely)return say(NAMES.osinkonen,["The company has always supported the welfare of fish. It says so in our press release."]);
    if(hasCard('tiedote'))return choose(NAMES.osinkonen,"Our calculations exist. They are just… in safe keeping. If you want to argue, the board is meeting in the turbine hall.",[
      {label:"⚔️ Challenge the PKV board to a debate",onPick:()=>startMinigame('vaittely')},
      {label:"Not yet"},
    ]);
    const offer=()=>choose(NAMES.osinkonen,"Try it yourself, if you don't believe the press release.",[
      {label:"🐟 Swim through Mutalampi as a trout",onPick:()=>startMutalampi(mutalampiDone)},
      {label:"Later"},
    ]);
    if(S.f.osinkonenMet)return offer();
    say(NAMES.osinkonen,[
      "Voitto Osinkonen, Pihi-Karjalan Voima. Supply security!",
      "I heard that Pieleksa changed its mind. No matter. We have a compromise: the Mutalampi fishway!",
      "The fish go round the power station through a forest pond. The name means Mud Pond. It is warm and peaceful. No current, no stress.",
      [hn(),"Trout need cool, flowing water."],
      "Details. According to our press release, the fishway works splendidly.",
    ],()=>{S.f.osinkonenMet=true;offer();});
  }});

function mutalampiDone(result){
  giveCard('tiedote',true);
  const gain=result==='win'?addSupport(3):result==='fail'?addSupport(1):'';
  const lines=result==='win'
    ?["Y-you see! The fishway works!",[hn(),"One trout got through, and even that one nearly suffocated."],"Our press release still stands."]
    :["The fish are just… bad swimmers. Our press release still stands.",[hn(),"Fish don't read press releases."]];
  say(NAMES.osinkonen,lines,()=>toast(`🃏 Fact card: Fish don't read press releases${gain?' · '+gain:''}`));
}
