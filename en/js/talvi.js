'use strict';
/* Vuodenajat: talvi ja joulu. Kaikki talven sisältö liittyy talvikalastukseen.

   - Vuodenaika tulee laitteen päivämäärästä: joulu-, tammi- ja helmikuussa on talvi.
     Valikosta (☰) voi valita myös talven, joulun tai kesän käsin.
   - Talvella maassa on lunta, katoilla lumikinokset ja puissa lumihatut. Jukovesi on jäässä,
     mutta kosket padon alapuolella eivät jäädy. Sade on lumisadetta.
   - Kyläläiset ovat pilkillä: jäällä istuu pilkkijöitä kairanreikiensä äärellä, ja välillä
     joku saa ahvenen. Mökkiläisillä on talvirepliikit, ja veneet ovat talviteloilla.
     Kakkarainen sitoo talvella pilkkejä.
   - Joulukuussa joulupukki lentää poronsa kanssa taivaalla, ja kulkuset kilisevät. */

const SEASON_KEY='pattoon-kosket-vuodenaika';
const SEASON_MODES=['auto','talvi','joulu','kesa'];
let WINTER_ON=false,XMAS_ON=false;

function seasonMode(){const m=localStorage.getItem(SEASON_KEY);return SEASON_MODES.includes(m)?m:'auto';}
function seasonRefresh(){
  const m=seasonMode(),mo=new Date().getMonth();
  const autoWinter=mo===11||mo<=1;
  WINTER_ON=m==='talvi'||m==='joulu'||(m==='auto'&&autoWinter);
  XMAS_ON=m==='joulu'||(WINTER_ON&&m!=='talvi'&&mo===11);
  applySeasonWeather();
  const b=document.getElementById('mSeason');if(b)b.textContent=seasonLabel();
  const t=document.getElementById('titleSeason');if(t)t.textContent=seasonLabel();
  const h=document.getElementById('seasonBtn');if(h)h.textContent=XMAS_ON?'🎄':WINTER_ON?'❄️':'🌻';
}
// Kesä/talvi-nappi: vaihtaa kesän ja talven välillä. Jos valinta osuu samaan kuin
// päivämäärän mukainen vuodenaika, palataan automaattiseen tilaan.
function seasonToggle(){
  const mo=new Date().getMonth(),autoWinter=mo===11||mo<=1;
  const want=!WINTER_ON;                       // talvi päälle vai pois
  localStorage.setItem(SEASON_KEY,want===autoWinter?'auto':want?'talvi':'kesa');
  seasonRefresh();
  if(XMAS_ON)SANTA.next=1.5;
  if(typeof S!=='undefined'&&S)toast(seasonLabel());
}
function seasonLabel(){
  const m=seasonMode();
  if(m==='auto')return`🗓️ Season: automatic (${XMAS_ON?'Christmas':WINTER_ON?'winter':'summer'})`;
  return{talvi:"❄️ Season: winter",joulu:"🎅 Season: Christmas",kesa:"☀️ Season: summer"}[m];
}

// Talvella sääilmoitukset kertovat talvesta. Alkuperäiset tekstit tallennetaan kesää varten.
const SUMMER_WX=JSON.parse(JSON.stringify(WEATHERS));
const WINTER_WX={
  aurinko:{icon:'☀️',name:"Frosty day",msg:"☀️ A clear, frosty day. The villagers are off ice fishing."},
  sade:   {icon:'🌨️',name:"Snow",   msg:"🌨️ It's snowing. The perch are biting!"},
  sumu:   {icon:'🌫️',name:"Freezing fog", msg:"🌫️ Freezing fog. It's easy to lose your way on the ice."},
  tuuli:  {icon:'💨',name:"Drifting snow",     msg:"💨 Drifting snow. The ice fishers turn their backs to the wind."},
  ukkonen:{icon:'⛈️',name:"Blizzard", msg:"⛈️ Blizzard and thunder! Rare, but it happens."},
  ilta:   {icon:'🌇',name:"Winter evening", msg:"🌇 A winter evening. The saunas are warming up, and after the ice fishing comes a dip in the lake."},
};
function applySeasonWeather(){
  Object.keys(WEATHERS).forEach(k=>Object.assign(WEATHERS[k],WINTER_ON?WINTER_WX[k]:{icon:SUMMER_WX[k].icon,name:SUMMER_WX[k].name,msg:SUMMER_WX[k].msg}));
  const b=document.getElementById('wxBtn');if(b&&S)b.textContent=WEATHERS[weather()].icon;
}

/* ---------------- Jää ---------------- */
// Jukovesi jäätyy, mutta padon kohta ja kosket sen alapuolella pysyvät sulana.
function frozenTile(x,y){return !(x>=56&&y>=19&&y<=26);}
function iceAt(px,py){
  if(!WINTER_ON)return false;
  const x=Math.floor(px/T),y=Math.floor(py/T),t=tileAt(x,y);
  return (t===WA||t===DO)&&frozenTile(x,y);
}

/* ---------------- Talviset laatat ---------------- */
function winterTile(c,x,y,t,time,px,py,h){
  const snow=()=>{
    c.fillStyle=h<0.5?'#edf2f6':'#e6edf3';c.fillRect(px,py,T+1,T+1);
    c.fillStyle='rgba(150,175,200,.22)';c.fillRect(px+(h*577%1)*26,py+(h*313%1)*26,5,2);
    c.fillStyle='rgba(255,255,255,.9)';c.fillRect(px+(h*997%1)*28,py+(h*131%1)*28,1.5,1.5);
  };
  const ice=()=>{
    c.fillStyle=h<0.5?'#cfe3ee':'#c8dee9';c.fillRect(px,py,T+1,T+1);
    if(h>0.4&&h<0.7){c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1;c.beginPath();c.moveTo(px+4,py+6+h*18);c.lineTo(px+20,py+3+h*18);c.stroke();}
    if(h>0.88){c.strokeStyle='rgba(110,145,170,.28)';c.lineWidth=1;c.beginPath();c.moveTo(px+6,py+10);c.lineTo(px+16,py+16);c.lineTo(px+26,py+13);c.stroke();}
    if(h<0.35){c.fillStyle='rgba(244,248,251,.85)';c.beginPath();c.ellipse(px+16,py+18,12,5,0.2,0,7);c.fill();}   // lumikinos jäällä
  };
  switch(t){
    case WA:
      if(!frozenTile(x,y))return false;   // kosket ovat sulana: tavallinen vesi
      ice();return true;
    case DO:
      if(!frozenTile(x,y))return false;
      ice();
      c.fillStyle='#8a6239';c.fillRect(px+4,py,T-8,T);
      c.fillStyle='#6d4b2a';for(let i=0;i<4;i++)c.fillRect(px+4,py+i*8+7,T-8,1.5);
      c.fillStyle='rgba(245,248,251,.9)';c.fillRect(px+6,py,T-14,T);   // lunta laiturilla
      return true;
    case SA:
      c.fillStyle='#ebe8e0';c.fillRect(px,py,T+1,T+1);
      c.fillStyle='rgba(160,150,130,.2)';c.fillRect(px+h*24,py+(h*7%1)*24,3,2);
      return true;
    case RO:
      c.fillStyle='#dcd8cd';c.fillRect(px,py,T+1,T+1);
      c.fillStyle='rgba(140,130,110,.22)';c.fillRect(px+(h*17%1)*24,py+(h*41%1)*24,4,2);c.fillRect(px+(h*71%1)*24,py+(h*23%1)*24,3,2);   // tallattua lunta
      return true;
    case TR: {
      snow();
      const cx=px+16+(h-0.5)*6, cy=py+14+((h*7)%1-0.5)*4;
      c.fillStyle='rgba(60,80,100,.2)';c.beginPath();c.ellipse(cx+3,py+28,12,4,0,0,7);c.fill();
      c.fillStyle='#4a3420';c.fillRect(cx-2,cy+6,4,10);
      c.fillStyle=h<0.5?'#24452a':'#203f26';c.beginPath();c.arc(cx,cy,13,0,7);c.fill();
      c.fillStyle='#f4f8fb';c.beginPath();c.arc(cx,cy-1,12,Math.PI*1.08,Math.PI*1.92);c.quadraticCurveTo(cx,cy-4,cx-11,cy-5);c.fill();   // lumihattu
      c.beginPath();c.arc(cx-6,cy+3,3,0,7);c.arc(cx+5,cy+5,2.5,0,7);c.fill();
      return true; }
    case RK:
      c.fillStyle='#dcd8cd';c.fillRect(px,py,T+1,T+1);
      c.fillStyle='rgba(60,80,100,.25)';c.beginPath();c.ellipse(px+17,py+26,14,5,0,0,7);c.fill();
      c.fillStyle='#7f7f86';c.beginPath();c.ellipse(px+16,py+17,14,12,0,0,7);c.fill();
      c.fillStyle='#f4f8fb';c.beginPath();c.ellipse(px+16,py+10,11,6,0,0,7);c.fill();
      return true;
    case DA:
      return false;   // pato piirretään tavalliseen tapaan
    default:
      snow();return true;
  }
}
// Lumikinos katolla ja jääpuikot räystäällä
function roofSnow(c,x,y,w,roofH){
  c.fillStyle='#f4f8fb';
  c.beginPath();c.moveTo(x-3,y);c.lineTo(x+w+3,y);c.lineTo(x+w+3,y+roofH*0.42);
  for(let i=w+3;i>=-3;i-=8)c.quadraticCurveTo(x+i-4,y+roofH*0.42+4,x+i-8,y+roofH*0.42);
  c.closePath();c.fill();
  c.fillStyle='rgba(220,236,248,.95)';
  for(let i=4;i<w;i+=9)c.fillRect(x+i,y+roofH+2,1.5,3+((i*7)%5));
}

/* ---------------- Pilkkijät ---------------- */
// Jäällä kairanreikien äärellä. Kolme istuu rannan tuntumassa, joten heille voi jutella rannalta.
const PILKKI=[
  {id:'pilkki1',spot:[38,23],look:{robe:'#b03a3a',hat:'cap',hatC:'#2a4a8a',beard:'#7a5a3a'}},
  {id:'pilkki2',spot:[21,24],look:{robe:'#3a5a8a',hat:'cap',hatC:'#e0b43a'}},
  {id:'pilkki3',spot:[30,25],look:{robe:'#2f6a4a',hat:'cap',hatC:'#c0262a',beard:'#c0c0c0'}},
  {id:'pilkki4',spot:[53,23],look:{robe:'#6a3a8a',hat:'cap',hatC:'#f3efe4'}},
  {id:'pilkki5',spot:[33,17],look:{robe:'#8a5a2a',hat:'cap',hatC:'#3a8a5a',beard:'#5b4230'}},
  {id:'pilkki6',spot:[12,15],look:{robe:'#2a2a3a',hat:'cap',hatC:'#e07a2a'}},
];
const PILKKI_LINES=[
  "Ice fishing. The perch are biting, but nobody has seen a trout since the dam was built.",
  "I drilled a hole and made coffee. Now we wait. Just like at the town council, except that here something does bite.",
  "The most important thing in ice fishing is patience. And woollen socks. Especially woollen socks.",
  "Thirty centimetres of ice. Three perch. An even sort of day.",
  "Kakkarainen made this jig. People come from abroad to queue for them, but I live here, so I was first in line.",
  "The rapids below the dam don't freeze. That's where the trout would be waiting, if they could get up there.",
];
const PILKKI_FREE=[
  "A winter trout bit! First one in decades. The dam is gone, and the fish remember the way.",
  "The rapids roar all winter. In spring the trout will come up to spawn again.",
  "People from three countries came to the ice fishing contest. Kakkarainen's queue reached all the way to the ice.",
];
const XMAS_LINES=[
  "Perch for Christmas dinner. Santa just flew over, and the reindeer took a long look at my fishing hole.",
  "I asked Santa for a trout. He said I have to ask the town council.",
  "Merry Christmas! I caught six perch. That's one more than last Christmas.",
];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const PK={};   // pilkkijöiden saalisanimaatiot: {t, catchT, txt}

PILKKI.forEach((p,i)=>{
  LOOKS[p.id]=p.look;NAMES[p.id]="Ice fisher";J_SPOTS[p.id]=p.spot;
  PK[p.id]={t:0,catchT:6+i*3+Math.random()*8,txt:null};
  J_NPCS.push({id:p.id,look:p.look,dir:'right',visible:()=>WINTER_ON&&!(typeof festOn==='function'&&festOn()),important:()=>false,
    draw:(c,n,f,time)=>drawPilkkija(c,n,f,time),talk:()=>pilkkiTalk(p.id)});
});
function pilkkiTalk(id){
  const pool=XMAS_ON&&Math.random()<0.4?XMAS_LINES:S.f.damDown&&Math.random()<0.6?PILKKI_FREE:PILKKI_LINES;
  const n=NPCS.find(n=>n.id===id);if(n)n.dir=P.x<feet(id).x?'left':'right';
  say(NAMES[id],[pick(pool)],()=>{if(n)n.dir='right';});
}
function drawPilkkija(c,n,f,time){
  const hx=f.x+16,hy=f.y-1;   // kairanreikä
  c.fillStyle='#e8f0f5';c.beginPath();c.ellipse(hx,hy,7,3.5,0,0,7);c.fill();
  c.fillStyle='#1d3a52';c.beginPath();c.ellipse(hx,hy,4.5,2.2,0,0,7);c.fill();
  c.fillStyle='#d8d0b8';c.fillRect(f.x-6,f.y-7,12,7);c.fillStyle='#b0a890';c.fillRect(f.x-6,f.y-7,12,2);   // ämpäri istuimena
  drawPerson(c,f.x,f.y-5,n.look,n.dir,0);
  // pilkkivapa ja nykivä pilkki
  const jig=Math.sin(time*3+f.x)*2;
  c.strokeStyle='#3a2a1a';c.lineWidth=1.4;c.beginPath();c.moveTo(f.x+7,f.y-14);c.lineTo(hx-1,f.y-17+jig*0.5);c.stroke();
  c.strokeStyle='rgba(40,40,40,.6)';c.lineWidth=0.6;c.beginPath();c.moveTo(hx-1,f.y-17+jig*0.5);c.lineTo(hx,hy-1+jig*0.3);c.stroke();
  // saalis lennähtää reiästä
  const st=PK[n.id];
  if(st.t>0){const k=1-st.t/1.2,x=hx+k*-10,y=hy-Math.sin(k*Math.PI)*22;
    c.save();c.translate(x,y);c.rotate(k*3);c.fillStyle=st.txt==="A trout!"?'#9aa88a':'#7a9a5a';c.beginPath();c.ellipse(0,0,5,2.2,0,0,7);c.fill();
    c.fillStyle='#d06a3a';c.beginPath();c.moveTo(-4,0);c.lineTo(-7,-2.5);c.lineTo(-7,2.5);c.fill();c.restore();}
}

/* ---------------- Joulupukki ja poro ---------------- */
const SANTA={x:0,y:0,dir:1,on:false,next:6,greeted:false};
function santaUpdate(dt){
  if(!XMAS_ON||!S||(AREA&&AREA.id!=='jukonen'&&AREA.id!=='pieleksa')){SANTA.on=false;return;}
  const sw=vw/zoom,sh=vh/zoom;
  if(SANTA.on){
    SANTA.x+=SANTA.dir*95*dt;
    if(Math.random()<dt*14)particles.push({x:SANTA.x-SANTA.dir*40,y:SANTA.y+6,vx:-SANTA.dir*20,vy:20,life:0.8,col:Math.random()<.5?'#ffe680':'#ffffff',s:1.8,g:0});
    if(SANTA.dir>0?SANTA.x>CAM.x+sw+120:SANTA.x<CAM.x-120)SANTA.on=false;
    return;
  }
  SANTA.next-=dt;
  if(SANTA.next<=0&&!dlg&&!uiBlocked()){
    SANTA.next=35+Math.random()*25;SANTA.on=true;SANTA.dir=Math.random()<.5?1:-1;
    SANTA.x=SANTA.dir>0?CAM.x-110:CAM.x+sw+110;SANTA.y=CAM.y+sh*(0.2+Math.random()*0.12);
    sfx.jingle();
    if(!SANTA.greeted){SANTA.greeted=true;toast("🎅 Santa and his reindeer are flying over Jukovesi!");}
  }
}
function drawSanta(c,time){
  if(!SANTA.on)return;
  const d=SANTA.dir,bob=Math.sin(time*4)*3,x=SANTA.x,y=SANTA.y+bob;
  c.save();c.translate(x,y);c.scale(d*1.6,1.6);
  // poro edellä
  const rx=34,ry=-6+Math.sin(time*4+1)*2,leg=Math.sin(time*10)*4;
  c.strokeStyle='#5a3a1a';c.lineWidth=1;c.beginPath();c.moveTo(8,-2);c.lineTo(rx-8,ry+2);c.stroke();   // valjaat
  c.fillStyle='#8a5a32';c.beginPath();c.ellipse(rx,ry,11,5,0,0,7);c.fill();
  c.fillRect(rx-8,ry+3,2,6+leg*0.5);c.fillRect(rx-4,ry+3,2,6-leg*0.5);c.fillRect(rx+5,ry+3,2,6+leg*0.5);c.fillRect(rx+8,ry+3,2,6-leg*0.5);
  c.beginPath();c.ellipse(rx+12,ry-6,4.5,3.5,-0.3,0,7);c.fill();c.fillRect(rx+8,ry-6,4,5);
  c.strokeStyle='#c8a070';c.lineWidth=1.2;c.beginPath();
  c.moveTo(rx+11,ry-9);c.lineTo(rx+9,ry-16);c.moveTo(rx+10,ry-13);c.lineTo(rx+6,ry-15);
  c.moveTo(rx+13,ry-9);c.lineTo(rx+15,ry-16);c.moveTo(rx+14,ry-13);c.lineTo(rx+18,ry-14);c.stroke();   // sarvet
  c.fillStyle='#e8302a';c.beginPath();c.arc(rx+16.5,ry-5,1.8,0,7);c.fill();                          // punainen nenä
  c.fillStyle='#fff';c.fillRect(rx+12,ry-8,1.2,1.2);
  // reki ja pukki
  c.fillStyle='#c0262a';c.beginPath();c.moveTo(-14,-8);c.lineTo(10,-8);c.lineTo(8,2);c.lineTo(-12,2);c.closePath();c.fill();
  c.strokeStyle='#e0b43a';c.lineWidth=1.5;c.beginPath();c.moveTo(-16,4);c.lineTo(10,4);c.quadraticCurveTo(15,4,14,-1);c.stroke();   // jalas
  c.fillStyle='#7a4a24';c.beginPath();c.arc(-9,-11,5,0,7);c.fill();                                     // lahjasäkki
  c.fillStyle='#d8302a';c.fillRect(-2,-19,8,11);
  c.fillStyle='#f0c8a0';c.beginPath();c.arc(2,-22,3.5,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.moveTo(-1,-21);c.quadraticCurveTo(2,-13,5,-21);c.fill();          // parta
  c.fillStyle='#d8302a';c.beginPath();c.moveTo(-1.5,-24);c.lineTo(5.5,-24);c.lineTo(0,-31);c.fill();
  c.fillStyle='#fff';c.fillRect(-1.5,-25,7,2);c.beginPath();c.arc(0,-31,1.5,0,7);c.fill();
  c.restore();
}

/* ---------------- Lumisade ---------------- */
function drawSnowfall(c,time,heavy){
  const x0=CAM.x,y0=CAM.y,sw=vw/zoom,sh=vh/zoom,k=weather(),wind=k==='tuuli'?120:15;
  if(heavy){c.fillStyle='rgba(200,210,225,.18)';c.fillRect(x0-10,y0-10,sw+20,sh+20);}
  const n=heavy?170:k==='aurinko'?0:55;
  c.fillStyle='rgba(255,255,255,.85)';
  for(let i=0;i<n;i++){
    const sp=22+(i%5)*9,rx=x0+((i*137.5+time*wind+Math.sin(time*1.3+i)*12)%sw+sw)%sw,ry=y0+((i*91.3+time*sp)%sh);
    c.beginPath();c.arc(rx,ry,0.8+(i%3)*0.6,0,7);c.fill();
  }
  if(k==='aurinko'){   // pakkaspäivänä lumi kimaltelee
    for(let i=0;i<14;i++){const ph=(time*0.7+i*0.37)%1,rx=x0+hash(i,Math.floor(time*0.7+i*0.37))*sw,ry=y0+hash(i+50,Math.floor(time*0.7+i*0.37))*sh;
      c.globalAlpha=Math.sin(ph*Math.PI);c.fillStyle='#fff';c.fillRect(rx-1.5,ry,3,0.8);c.fillRect(rx,ry-1.5,0.8,3);}
    c.globalAlpha=1;
  }
}

/* ---------------- Kytkökset muuhun peliin ---------------- */
// Sää: lumisade sateen sijaan, kevyttä lumisadetta muulloinkin, ja joulupukki taivaalla
const baseDrawWeather=drawWeather;
drawWeather=function(c,time){
  const k=weather();
  if(WINTER_ON&&(k==='sade'||k==='ukkonen')){
    if(k==='ukkonen'){c.fillStyle='rgba(10,15,35,.3)';c.fillRect(CAM.x-10,CAM.y-10,vw/zoom+20,vh/zoom+20);}
    drawSnowfall(c,time,true);
  } else {
    baseDrawWeather(c,time);
    if(WINTER_ON)drawSnowfall(c,time,false);
  }
  drawSanta(c,time);
};
const baseWeatherUpdate=weatherUpdate;
weatherUpdate=function(dt){baseWeatherUpdate(dt);talviUpdate(dt);};

// Jäällä ei hypi kaloja. Lumisateella pilkkijä saa saaliin.
const baseLakeFish=lakeFish;
lakeFish=function(){if(!WINTER_ON)return baseLakeFish();const ids=PILKKI.map(p=>p.id);pilkkiCatch(pick(ids));};
function pilkkiCatch(id){
  const st=PK[id];if(st.t>0)return;
  st.t=1.2;st.txt=S.f.damDown&&Math.random()<0.25?"A trout!":pick(["A perch!","A perch!","A ruffe!","A roach!","A perch!"]);
  st.bubbleT=2.2;
}

// Veneet ovat talviteloilla (paitsi koskijuhlissa), eikä kanootteja lasketa
const baseBoatUpdate=boatUpdate;
boatUpdate=function(id,dt){
  if(WINTER_ON&&!(typeof festOn==='function'&&festOn())){
    const st=BOAT[id];if(st.mode!=='home'){st.mode='home';st.t=0;[st.x,st.y]=st.home;st.dir='down';}
    J_SPOTS[id][0]=st.x;J_SPOTS[id][1]=st.y;
    const n=NPCS.find(n=>n.id===id);if(n)n.dir=st.dir;
    return;
  }
  baseBoatUpdate(id,dt);
};
const baseSpawnCanoe=spawnCanoe;
spawnCanoe=function(){if(!WINTER_ON)baseSpawnCanoe();};

// Mökkiläisten talvirepliikit: talvikalastusta ja joulua
const WINTER_LINES={
  putti:     "My partner drilled a hole in the ice. Now he sits next to it and says it's meditation.",
  saappo:    "I swapped the boat for a snowmobile. I drive to the fishing hole slowly. Almost always.",
  huiska:    "The nets are put away for the winter, but the jig is going. Perch, yes. Trout, no. The dam sees to that.",
  joutsen:   "The amp doesn't like the frost, but I play anyway. Winter blues. The ice fishers tap along on the ice.",
  savolainen:"The dog is barking at the hole in the ice. She thinks there's a grouse down there.",
  marski:    "The banner has frozen to the pole. It still says FREE RAPIDS, even with the lake under ice.",
  luhuvaiset:"Ice diving is the best. One dives through the hole, the other holds the rope. We swap when the coffee gets cold.",
  jussi:     "The lure's put away for winter, the jig's on the ice. Perch are biting. I'll go for trout when the dam is down.",
  tikari:    "I drilled a hole for every child in the village. The ice fishing contest is on Saturday.",
  outilainen:"Thirty centimetres of ice. I measured. Twice.",
};
// Talvella tervehdykset ja juonirepliikit eivät puhu soutamisesta, veneistä tai sukeltamisesta
const WINTER_GREET={
  putti:["Hello, Brother! Careful on the ice!","Afternoon, Sister! Come to the island for coffee, the ice will hold!"],
  huiska:["Hello, Brother! The jig's in the water.","Afternoon, Sister! You'll know me by the green stool."],
  saappo:["Ahoy, Brother! Out of the way, snowmobile coming through!","Hey, Sister! Hop on the snowmobile, if you dare!"],
  luhuvaiset:["Hello, Brother! One of us is under the ice right now!","Afternoon, Sister! It's clear under the ice today!"],
  jussi:["Afternoon, Brother! Haven't had a trout on me jig in decades, but when that dam goes…",
         "Afternoon, Sister! Haven't had a trout on me jig in decades, but when that dam goes…"],
};
const WINTER_STAGE={
  putti:{1:"My partner says that if even Pieleksa comes round, he'll skate to the mainland for joy. Let's hope it doesn't come to that."},
  saappo:{0:"Saappo Hullonen, afternoon! Just out for a spin on the snowmobile. No fish, but the petrol goes down nicely.",
          3:"I drove the snowmobile to the rapids! A trout jumped out of the water, right over it. Or maybe it was me."},
  luhuvaiset:{0:"We're the Luhuvainens. In winter we dive under the ice. There are plenty of stones on the bottom of the lake, and not many fish.",
              1:"You can see a long way under the ice. Not a single trout comes from the direction of the dam. The door is shut.",
              2:"When the ice goes and the dam goes, we'll be the first to dive in the rapids. Until then, the hole in the ice will do.",
              3:"There was a trout under the ice! It was heading for the rapids as if it were going home."},
  jussi:{0:"Jussi Ulappa, pensioner. Winters I chop firewood and go ice fishing. I get firewood, but no fish.",
         1:"Fished all morning. Caught two ruffe and a rubber boot.",
         2:"I sharpened my chainsaw and my ice drill on the same day. Both are ready."},
};
/* ---------------- Luhuvaisten jääsukellus ----------------
   Toinen Luhuvaisista sukeltaa avannosta jään alle, toinen pitää rannalla turvaköydestä kiinni.
   Kierto: valmistautuu reunalla, hyppää, on jään alla (kuplia), nousee pintaan ja kiipeää ylös. */
const AVANTO={x:51.6*T,y:17.4*T,cycle:16,lastPhase:''};
function avantoPhase(time){
  const k=time%AVANTO.cycle;
  return k<3?['reuna',k]:k<3.6?['hyppy',k-3]:k<11?['alla',k-3.6]:k<13?['pinta',k-11]:k<14.2?['nousu',k-13]:['reuna',k-14.2];
}
function drawAvantoDive(c,f,time){
  const hx=AVANTO.x,hy=AVANTO.y,[ph,t]=avantoPhase(time);
  // avanto: lumireunat ja tumma vesi
  c.fillStyle='#f3f7fa';c.beginPath();c.ellipse(hx,hy+1,17,8,0,0,7);c.fill();
  c.fillStyle='#cfdde6';c.beginPath();c.ellipse(hx,hy+2,14,6,0,0,7);c.fill();
  c.fillStyle='#173246';c.beginPath();c.ellipse(hx,hy+2,11,4.5,0,0,7);c.fill();
  // turvaköysi rannalla seisovalta avantoon
  const dx=ph==='alla'?hx+Math.sin(time*1.3)*3:hx+(ph==='reuna'||ph==='nousu'?10:0);
  c.strokeStyle='#e0b43a';c.lineWidth=1;c.beginPath();c.moveTo(f.x+7,f.y-12);
  c.quadraticCurveTo((f.x+dx)/2,hy+8,dx,ph==='alla'?hy+2:hy-8);c.stroke();
  const diver={robe:'#1a2a3a',hat:'helmet',hatC:'#e0b43a'};
  if(ph==='reuna'){drawPerson(c,hx+12,hy-2,diver,'left',0);
    c.fillStyle='#3a6a8a';c.fillRect(hx+15,hy-21,4,9);}                         // happipullo
  else if(ph==='hyppy'){const y=hy-2+t*t*40;c.save();c.beginPath();c.rect(hx-30,hy-60,60,58+t*2);c.clip();
    drawPerson(c,hx+12-t*18,y-Math.sin(t*5)*8,diver,'left',0);c.restore();}
  else if(ph==='alla'){for(let i=0;i<3;i++){const b=((time*0.9+i*0.33)%1);
    c.fillStyle=`rgba(220,240,255,${0.8-b*0.6})`;c.beginPath();c.arc(hx-4+i*4+Math.sin(time*3+i)*1.5,hy+2-b*2,1.2+b*0.8,0,7);c.fill();}}
  else if(ph==='pinta'){c.save();c.beginPath();c.rect(hx-14,hy-40,28,41);c.clip();
    drawPerson(c,hx,hy+16-Math.min(1,t*2)*4,diver,'down',0);c.restore();
    if(t>0.6){const sw=Math.sin(time*12)*3;c.strokeStyle=diver.robe;c.lineWidth=3;c.beginPath();c.moveTo(hx+5,hy-4);c.lineTo(hx+9+sw,hy-14);c.stroke();}}
  else if(ph==='nousu'){c.save();c.beginPath();c.rect(hx-20,hy-50,50,51);c.clip();drawPerson(c,hx+t*10,hy+12-t*14,diver,'right',time*8);c.restore();}
  // roiskeet ja ääni vaiheen vaihtuessa
  if(ph!==AVANTO.lastPhase){
    if(ph==='alla'||ph==='pinta'){burst(hx,hy,'#dcecf6',ph==='alla'?10:6);
      if(Math.hypot(hx-P.x,hy-P.y)<10*T&&typeof noiseBurst==='function'&&sndReady())noiseBurst(ph==='alla'?0.35:0.2,{vol:0.12,type:'lowpass',f:900});}
    AVANTO.lastPhase=ph;
  }
}
const baseMokkiTalk=mokkiTalk;
mokkiTalk=function(id){
  const fest=typeof festOn==='function'&&festOn();
  if(!WINTER_ON||fest||(S.epi&&Math.random()<0.5)||Math.random()<0.25)return baseMokkiTalk(id);
  const n=NPCS.find(n=>n.id===id);if(n){n.waveT=0;n.bubble=null;}
  if(id==='joutsen')sfx.riff();
  let line=WINTER_LINES[id]||PILKKI_LINES[0];
  if(id==='jussi'&&S.f.damDown)line="A winter trout on the jig! The dam is gone and the trout are back. This one isn't for Christmas dinner, this one's going on the wall.";
  if(XMAS_ON&&Math.random()<0.4)line=pick(XMAS_LINES);
  if(id==='joutsen'&&XMAS_ON)line=pick(["At Christmas I play Jingle Bells. As rock! The drums pound, the bells jingle, and I sing at the top of my voice.","I play the solo with the guitar behind my neck. You don't need to see it, you need to feel it.","Jingle Bells is the oldest Christmas rock song I know. It has four chords. One extra, as a Christmas present."]);
  say(NAMES[id],[line]);
};

// Kulkuset
sfx.jingle=function(){
  if(!sndReady())return;
  for(let i=0;i<10;i++){const w=i*0.14+(i%2)*0.02;tone(2637+(i%3)*190,0.12,{type:'triangle',vol:0.05,when:w});tone(3951,0.08,{type:'sine',vol:0.025,when:w+0.01});}
  [0,0.28,0.56,0.84].forEach(w=>noiseBurst(0.08,{vol:0.08,type:'highpass',f:6000,when:w}));
};

/* ---------------- Päivitys ---------------- */
const TALVI={greeted:false,refreshT:0};
function talviUpdate(dt){
  TALVI.refreshT-=dt;if(TALVI.refreshT<=0){TALVI.refreshT=60;seasonRefresh();}
  if(!WINTER_ON)return;
  if(!TALVI.greeted&&!dlg&&!uiBlocked()&&S.time>4){
    TALVI.greeted=true;toast(XMAS_ON?"🎄 It is December. Jukovesi is frozen, and the villagers are out ice fishing.":"❄️ It is winter. Jukovesi is frozen, and the villagers are out ice fishing.");
  }
  santaUpdate(dt);
  if(AREA.id!=='jukonen')return;
  PILKKI.forEach(p=>{const st=PK[p.id];
    if(st.t>0)st.t=Math.max(0,st.t-dt);
    if(st.bubbleT>0)st.bubbleT-=dt;
    st.catchT-=dt;
    if(st.catchT<=0){st.catchT=12+Math.random()*18;if(Math.random()<0.6)pilkkiCatch(p.id);}
  });
}
// Saaliskupla pilkkijän pään yläpuolella
function drawPilkkiTop(c){
  if(!WINTER_ON)return;
  PILKKI.forEach(p=>{const st=PK[p.id];if(st.bubbleT>0&&st.txt){const f=feet(p.id);drawBubble(c,st.txt,f.x,f.y-50);}});
}
Object.assign(AREAS.jukonen,(()=>{
  const t=AREAS.jukonen.drawTop;
  return{drawTop:(c,time)=>{t(c,time);drawPilkkiTop(c);}};
})());

seasonRefresh();
document.getElementById('seasonBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();seasonToggle();});
document.getElementById('titleSeason').onclick=()=>{const m=SEASON_MODES[(SEASON_MODES.indexOf(seasonMode())+1)%SEASON_MODES.length];localStorage.setItem(SEASON_KEY,m);seasonRefresh();};
