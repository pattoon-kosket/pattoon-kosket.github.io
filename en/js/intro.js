'use strict';
/* Intro: lyhyt kuvitettu kertomus pelin alussa.
   Näytetään uuden pelin alussa, ennen kuin sankari herää luostarissa. Intron voi ohittaa,
   ja sen voi katsoa uudelleen alkuruudun "Mistä pelissä on kyse?" -napista.
   Jokaisella sivulla on oma pieni animoitu kuva. */

const INTRO=[
  {title:'Jukovesi',scene:'jarvi',
    text:()=>"The Valumo monastery, home to monks, stands on the shore of lake Jukovesi. The Tuikkula convent, home to nuns, stands by the rapids that flow out of the lake. The rapids once roared, and lake trout swam up them to spawn in Jukovesi."},
  {title:"The Pattoo dam",scene:'pato',
    text:()=>"Then the Pattoo dam was built across the rapids. The trout can no longer reach Jukovesi, and by the shores of Tuikkula the rapids have run dry."},
  {title:'Pihi-Karjalan Voima Oy',scene:'yhtio',
    text:()=>"The power station in the dam belongs to Pihi-Karjalan Voima Oy. The towns of the province receive dividends from the company. CEO Voitto Osinkonen swears that the lights will go out without the station, although it produces well under 0.1% of Finland's electricity."},
  {title:"Your task",scene:'tehtava',
    text:()=>`${S&&S.hero?`You are ${S.hero==='munkki'?'Brother Paavali, a monk of Valumo':'Sister Anna, a nun of Tuikkula'}.`:'You play as a monk of Valumo or a nun of Tuikkula.'} Gather evidence, fill the Rapids Fund by selling monastery goods, win the towns over and beat the company board in a debate. Once you have the demolition permit, the dam comes down and the rapids run free.`},
  {title:"How to play",scene:'ohje',
    text:()=>"The task box in the top left corner always tells you the next step. Tap a place and your character walks there. Tap a person and your character goes over to talk. All people, companies and places in the game are fictional."},
];
let introOpen=false,introI=0,introDone=null,introRaf=0;

function showIntro(done){
  introOpen=true;introI=0;introDone=done||null;
  $('intro').style.display='flex';introPage();
  cancelAnimationFrame(introRaf);
  const tick=t=>{if(!introOpen)return;drawIntroScene(INTRO[introI].scene,t/1000);introRaf=requestAnimationFrame(tick);};
  introRaf=requestAnimationFrame(tick);
}
function introPage(){
  const p=INTRO[introI];
  $('iTitle').textContent=p.title;$('iText').textContent=p.text();
  $('iDots').textContent=INTRO.map((_,i)=>i===introI?'●':'○').join(' ');
  $('iNext').textContent=introI===INTRO.length-1?"Begin ▶":"Next ▶";
  $('iBack').style.visibility=introI?'visible':'hidden';
}
function introNext(){
  if(introI<INTRO.length-1){introI++;introPage();sfx.paper();}
  else closeIntro();
}
function introBack(){if(introI>0){introI--;introPage();}}
function closeIntro(){
  if(!introOpen)return;
  introOpen=false;cancelAnimationFrame(introRaf);$('intro').style.display='none';
  const d=introDone;introDone=null;if(d)d();
}
$('iNext').onclick=e=>{e.stopPropagation();introNext();};
$('iBack').onclick=e=>{e.stopPropagation();introBack();};
$('iSkip').onclick=e=>{e.stopPropagation();closeIntro();};
$('introBtn').onclick=()=>showIntro(null);
addEventListener('keydown',e=>{
  if(!introOpen)return;
  const k=e.key.toLowerCase();
  if(['enter',' ','arrowright','e'].includes(k)){e.preventDefault();e.stopPropagation();introNext();}
  else if(k==='arrowleft'){e.preventDefault();e.stopPropagation();introBack();}
  else if(k==='escape'){e.preventDefault();e.stopPropagation();closeIntro();}
},true);

/* ---------------- Kuvat ---------------- */
// Piirtoalue on 320 × 150 pikseliä; kangas skaalataan näytön tarkkuuden mukaan.
function drawIntroScene(id,t){
  const cv=$('iCanvas'),dpr=Math.min(3,window.devicePixelRatio||1),W=320,H=150;
  if(cv.width!==W*dpr){cv.width=W*dpr;cv.height=H*dpr;}
  const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
  ({jarvi:sceneLake,pato:sceneDam,yhtio:sceneCompany,tehtava:sceneGoal,ohje:sceneHowTo})[id](c,t,W,H);
}
function iSky(c,W,H,top,bot){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.fillRect(0,0,W,H);}
function iHills(c,W,y,col){c.fillStyle=col;c.beginPath();c.moveTo(0,y);for(let x=0;x<=W;x+=20)c.lineTo(x,y-8-Math.sin(x*0.03)*7-Math.sin(x*0.011)*6);c.lineTo(W,y+40);c.lineTo(0,y+40);c.fill();}
function iTree(c,x,y,s=1){c.fillStyle='#2f5f32';c.beginPath();c.moveTo(x,y-18*s);c.lineTo(x+7*s,y);c.lineTo(x-7*s,y);c.fill();c.fillStyle='#4a3420';c.fillRect(x-1,y,2,3*s);}
function iChurch(c,x,y,dome){
  c.fillStyle='#f1ece0';c.fillRect(x-12,y-18,24,18);c.fillRect(x-4,y-30,8,12);
  c.fillStyle=dome;c.beginPath();c.ellipse(x,y-33,6,6,0,0,7);c.fill();c.beginPath();c.moveTo(x-3,y-37);c.lineTo(x,y-44);c.lineTo(x+3,y-37);c.fill();
  c.fillStyle='#e0b43a';c.fillRect(x-0.5,y-50,1,6);c.fillRect(x-2,y-48,4,1);
  c.fillStyle='#6a4a2a';c.fillRect(x-3,y-8,6,8);c.fillStyle='#7aa0c8';c.fillRect(x-9,y-14,3,4);c.fillRect(x+6,y-14,3,4);
}
function iTrout(c,x,y,ang){
  c.save();c.translate(x,y);c.rotate(ang);
  c.fillStyle='#8a9a7a';c.beginPath();c.ellipse(0,0,7,2.6,0,0,7);c.fill();
  c.beginPath();c.moveTo(-6,0);c.lineTo(-10,-3);c.lineTo(-10,3);c.fill();
  c.fillStyle='#c0503a';c.fillRect(-2,-1,1.2,1.2);c.fillRect(1,0,1.2,1.2);c.fillStyle='#111';c.fillRect(4,-1,1,1);
  c.restore();
}
function iFoam(c,x,y,w,t){c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<w/4;i++){const k=(t*2+i*0.37)%1;c.beginPath();c.arc(x+i*4+Math.sin(i+t*5)*1.5,y+Math.sin(i*1.7+t*6)*2,1.2+k,0,7);c.fill();}}
function iPerson(c,x,y,look,s=2.2,dir='down'){c.save();c.translate(x,y);c.scale(s,s);drawPerson(c,0,0,look,dir,0);c.restore();}
function iLabel(c,txt,x,y,col='#2a2418'){c.font='bold 8px system-ui,sans-serif';c.textAlign='center';c.fillStyle=col;c.fillText(txt,x,y);}

// Jukovesi vasemmalla, Valumo järven rannalla. Koski laskee järvestä oikealle, ja Tuikkula on kosken rannalla.
function sceneLake(c,t,W,H){
  iSky(c,W,H,'#9fd0f0','#e8f4ff');
  c.fillStyle='#ffe9a0';c.beginPath();c.arc(290,24,11,0,7);c.fill();
  iHills(c,W,70,'#6f9a5a');
  c.fillStyle='#7aa05a';c.fillRect(0,66,W,H-66);
  c.fillStyle='#3f78a8';c.beginPath();c.moveTo(0,80);c.lineTo(176,80);c.quadraticCurveTo(190,110,170,H);c.lineTo(0,H);c.fill();
  c.fillStyle='rgba(255,255,255,.3)';for(let i=0;i<7;i++)c.fillRect((i*29+t*6)%150,92+i%3*16,12,1.5);
  // koski lähtee järvestä ja laskee alas oikealle
  c.fillStyle='#5a90c0';c.beginPath();c.moveTo(176,84);c.lineTo(W,104);c.lineTo(W,130);c.lineTo(178,114);c.fill();
  c.fillStyle='rgba(255,255,255,.85)';
  for(let r=0;r<4;r++)for(let x=184;x<W;x+=4){const y=88+(x-176)*0.14+r*6.5+Math.sin(x*0.4+t*7+r)*1.6,k=(t*2+x*0.13+r*0.3)%1;c.beginPath();c.arc(x,y,1+k*0.9,0,7);c.fill();}
  iChurch(c,64,78,'#3a6ab0');iLabel(c,'Valumo',64,92,'#f3efe4');
  iChurch(c,248,86,'#3a9a6a');iLabel(c,'Tuikkula',290,90,'#2a2418');
  [16,110,134,156,210,306].forEach((x,i)=>iTree(c,x,74+(i%2)));
  // taimen nousee koskea ylös kohti järveä
  const k=(t*0.6)%1;if(k<0.5){const u=k/0.5;iTrout(c,236-u*30,112-Math.sin(u*Math.PI)*20,Math.PI+0.6-u*1.2);}
}

// Pato on järven luusuassa. Tuikkulan kohdalla koski on kuivunut, ja taimen kimpoaa padosta takaisin.
function sceneDam(c,t,W,H){
  iSky(c,W,H,'#a8b8c8','#dde6ee');
  iHills(c,W,60,'#6a8a5a');
  c.fillStyle='#7aa05a';c.fillRect(0,58,W,10);
  c.fillStyle='#3f6f98';c.fillRect(0,68,190,H-68);
  c.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<6;i++)c.fillRect((i*37+t*3)%180,86+i%3*18,12,1.2);
  // kuivunut uoma: kiviä ja pieni noro
  c.fillStyle='#8a7a5a';c.fillRect(214,68,W-214,H-68);
  c.fillStyle='#a09070';[[228,84],[262,96],[300,80],[240,132],[290,140],[312,116]].forEach(([x,y])=>{c.beginPath();c.ellipse(x,y,6,3.5,0,0,7);c.fill();});
  c.fillStyle='#6a8ab0';c.fillRect(214,110,W-214,10);
  c.fillStyle='#9a9a9a';c.fillRect(186,52,30,H-52);c.fillStyle='#7a7a7a';for(let y=58;y<H;y+=10)c.fillRect(186,y,30,1);
  c.fillStyle='#6a6a6a';c.fillRect(182,48,38,6);
  iLabel(c,"PATTOO DAM",201,44,'#2a2418');
  iChurch(c,282,66,'#3a9a6a');iLabel(c,'Tuikkula',282,78,'#f3efe4');
  // taimen tulee alavirrasta, yrittää padon yli ja kimpoaa takaisin
  const k=(t*0.7)%1,u=Math.min(1,k/0.6);
  if(k<0.6)iTrout(c,262-u*42,114-Math.sin(u*Math.PI*0.9)*34,Math.PI+0.8-u*1.0);
  else{const v=(k-0.6)/0.4;iTrout(c,220+v*24,84+v*30,0.7);c.fillStyle='#fff';c.font='bold 12px sans-serif';c.textAlign='center';c.fillText('?',232,62);}
}

function sceneCompany(c,t,W,H){
  iSky(c,W,H,'#c8d0d8','#eef0f2');
  c.fillStyle='#8aa06a';c.fillRect(0,110,W,40);
  // voimalaitos
  c.fillStyle='#b8b0a0';c.fillRect(40,56,110,56);c.fillStyle='#8a8070';c.fillRect(40,50,110,8);
  c.fillStyle='#5a6a7a';for(let i=0;i<4;i++)c.fillRect(52+i*24,70,12,16);
  c.fillStyle='#3a5a8a';c.fillRect(70,92,50,20);
  c.fillStyle='#f3efe4';c.fillRect(66,34,58,14);c.strokeStyle='#3a5a8a';c.strokeRect(66,34,58,14);
  iLabel(c,'PKV',95,44,'#3a5a8a');
  // pieni lamppu ja "alle 0,1 %"
  c.fillStyle='#ffe066';c.beginPath();c.arc(30,96,4,0,7);c.fill();c.fillStyle='#777';c.fillRect(28,100,4,3);
  iLabel(c,'< 0,1 %',30,114,'#2a2418');
  // osinkoja lentää toimitusjohtajalle
  for(let i=0;i<5;i++){const k=(t*0.5+i/5)%1,x=150+k*110,y=70-Math.sin(k*Math.PI)*36;
    c.fillStyle='#e0b43a';c.beginPath();c.arc(x,y,5,0,7);c.fill();c.fillStyle='#8a6a1a';c.font='bold 7px sans-serif';c.textAlign='center';c.fillText('€',x,y+2.5);}
  iPerson(c,270,124,LOOKS.osinkonen||{robe:'#4a4f57',hat:'hair',hatC:'#2a2a2a',sweat:true},2.4);
  iLabel(c,'Osinkonen',270,142,'#2a2418');
}

function sceneGoal(c,t,W,H){
  iSky(c,W,H,'#8fd0ff','#e8f8ff');
  c.fillStyle='#ffe066';c.beginPath();c.arc(40,30,13,0,7);c.fill();
  iHills(c,W,62,'#5f9a4a');
  c.fillStyle='#7aa05a';c.fillRect(0,60,W,12);
  // vapaa koski: kuohuva virta ja padon jäänteet rannoilla
  c.fillStyle='#4a88c0';c.beginPath();c.moveTo(0,72);c.lineTo(W,64);c.lineTo(W,H);c.lineTo(0,H);c.fill();
  for(let r=0;r<4;r++)iFoam(c,0,82+r*14-r*2,W,t+r*0.3);
  c.fillStyle='#9a9a9a';c.fillRect(150,62,8,10);c.fillRect(176,60,10,8);
  for(let i=0;i<3;i++){const k=(t*0.55+i/3)%1;if(k<0.55){const u=k/0.55;iTrout(c,60+i*90+u*36,120-Math.sin(u*Math.PI)*36,-0.7+u*1.4);}}
  iPerson(c,250,64,LOOKS.munkki,2.3);iPerson(c,282,64,LOOKS.nunna,2.3);
}

function sceneHowTo(c,t,W,H){
  c.fillStyle='#6a9a4a';c.fillRect(0,0,W,H);
  c.fillStyle='rgba(0,0,0,.06)';for(let x=0;x<W;x+=16)for(let y=0;y<H;y+=16)if((x+y)/16%2)c.fillRect(x,y,16,16);
  // tehtäväruutu
  c.fillStyle='rgba(20,28,34,.88)';c.beginPath();c.roundRect?c.roundRect(8,8,132,30,6):c.rect(8,8,132,30);c.fill();
  c.fillStyle='#e0b43a';c.font='bold 6px sans-serif';c.textAlign='left';c.fillText("TASK",15,19);
  c.fillStyle='#f3efe4';c.font='8px system-ui,sans-serif';c.fillText(S&&S.hero==='nunna'?"Talk to the abbess":"Talk to the abbot",15,31);
  // hahmo kävelee napautettuun kohtaan
  const k=(t*0.35)%1,sx=70,sy=110,tx=230,ty=92,u=Math.min(1,k/0.75);
  c.fillStyle='rgba(255,255,255,.6)';for(let i=1;i<8;i++){const v=i/8;if(v>u)c.fillRect(sx+(tx-sx)*v-1,sy+(ty-sy)*v-1,2.5,2.5);}
  const rp=(t*1.5)%1;c.strokeStyle=`rgba(255,255,255,${1-rp})`;c.lineWidth=1.5;c.beginPath();c.ellipse(tx,ty,4+rp*10,2+rp*5,0,0,7);c.stroke();
  // sormi napauttaa
  c.fillStyle='#f0c8a0';c.beginPath();c.ellipse(tx+8,ty+14+Math.sin(t*6)*2,5,7,-0.4,0,7);c.fill();
  iPerson(c,sx+(tx-sx)*u,sy+(ty-sy)*u,S&&S.hero?LOOKS[S.hero]:LOOKS.munkki,2,'right');
  iPerson(c,272,96,S&&S.hero==='nunna'?LOOKS.igumenia:LOOKS.igumeni,2);
  if(u>=1){c.fillStyle='rgba(255,252,240,.95)';c.fillRect(244,40,56,16);c.fillStyle='#2a2418';c.font='bold 7px sans-serif';c.textAlign='center';c.fillText("Peace be with you!",272,51);}
}
