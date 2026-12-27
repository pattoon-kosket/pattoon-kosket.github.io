'use strict';
/* Epilogi: "Vuodet kuluvat".

   1. Koskijuhlat heti padon purun jälkeen (aina aurinko):
      Ylipaimen leikkaa nauhan ("Olen aina ollut koskien puolella"), ja tuuli lennättää hänen vanhan
      myllykirjeensä ilmaan. Joutsen soittaa, Marski heiluttaa banderollia, Luhuvaiset sukeltavat koskeen,
      Saappo ajaa kunniakierroksen, Jussi Ulappa saa ensimmäisen taimenen, ja Savolaisen pystykorva
      haukkuu hyppiville taimenille.
   2. Aikahypyt (igumeni tai igumenia): 1 vuosi, 3 vuotta, 5 vuotta. Kartta muuttuu joka kerta.
      Maakunnan kassa: matkailutulot kasvavat, ja PKV:n osinko kunnille Pattoon voimalasta on viiva,
      joka ei liiku. Rahaa kilahtaa myös vastustaneille kunnille.
   3. Viiden vuoden kohdalla "Kaikki olivat aina puolesta": Karjalan Kaiun etusivu.
   4. Valinnainen sivutehtävä: perusta yritys koskikylään (kalastusopas, koskivene tai luostarin majatalo).
   5. Loppuruutu: pelaajan perintö.

   Luvut ovat pelin omia, kuvitteellisia lukuja. */

/* ---------------- Luvut ---------------- */
const EPI_YEARS=[1,3,5];
const TOURISM=[0,0.12,0.25,0.48,0.74,1.05];   // matkailutulot maakuntaan, milj. € / vuosi
const DIVIDEND=0.30;                           // PKV:n osinko kunnille Pattoon voimalasta, milj. € / vuosi (ei muutu)
const KASSA_PARTS=[['🎣',"Fishing permits",0.22],['🛏️',"Accommodation",0.38],['🍽️',"Food",0.30],['🕯️',"Candles and souvenirs",0.10]];
const TOWN_SHARE=[['Pieleksa',0.06],['Nurinmes',0.05],['Juuttuka',0.04],['Kaavake',0.03],['Rääkyylä',0.04],['Tohinajärvi',0.04],['Ilottomantsi',0.05]];
const BIZ={
  opas:   {name:"Fishing guide",      label:"River guiding",       desc:"Guided fishing trips to the rapids",tour:2600,jobs:4,eur:0.06},
  vene:   {name:"River boat",         label:"River boats",        desc:"River boat trips and paddling courses",tour:3400,jobs:6,eur:0.07},
  majatalo:{name:"Monastery guest house",label:"Monastery guest house",desc:"Silent retreats and morning porridge",tour:2100,jobs:5,eur:0.08},
};
const tourismYear=y=>TOURISM[y]+(S.biz&&y>=5?BIZ[S.biz].eur:0);
const kassaTotal=y=>{let s=0;for(let i=1;i<=y;i++)s+=tourismYear(i);return s;};
const eur=m=>Math.round(m*1e6).toLocaleString('en-GB').replace(/^/,'€');

/* ---------------- Uudet rakennukset ja kartan muutokset ---------------- */
const EPI_BUILDINGS=[
  {x:52,y:16,w:3,h:2,style:'shed',   label:"Canoe rental", epi:3},
  {x:60,y:16,w:2,h:2,style:'cottage',label:"Rapids Café",      epi:3},
  {x:50,y:7, w:4,h:2,style:'hall',   label:"Rapids Guest House",     epi:5},
  {x:59,y:9, w:3,h:2,style:'hall',   label:"Visitor centre",       epi:5},
  {x:52,y:12,w:2,h:2,style:'house',  label:"Valumo Whisky Bar",epi:5},
  {x:61,y:12,w:2,h:2,style:'cottage',label:"Tuikkula herb shop and candle workshop",epi:5},
];
function syncEpiBuildings(){
  for(let i=J_BUILDINGS.length-1;i>=0;i--)if(J_BUILDINGS[i].epi)J_BUILDINGS.splice(i,1);
  const y=S.epi||0;
  EPI_BUILDINGS.forEach(b=>{if(y>=b.epi)J_BUILDINGS.push(b);});
  if(S.biz)J_BUILDINGS.push({x:56,y:15,w:2,h:2,style:'shed',label:BIZ[S.biz].label,epi:5});
}
const baseApply=AREAS.jukonen.apply;
AREAS.jukonen.apply=()=>{
  baseApply();
  if((S.epi||0)>=1)for(let y=21;y<=25;y++)if(world[y][61]===WA||world[y][61]===SA)world[y][61]=DO;   // silta koskien yli
};
// Rakentaa Jukoveden kartan uudelleen (pelaaja pysyy paikallaan)
function rebuildJukonen(){
  syncEpiBuildings();applyEpiSpots();
  if(AREA.id==='jukonen'){setArea('jukonen');const f=nearestFree(Math.floor(P.x/T),Math.floor((P.y-4)/T),true);if(f&&!free(P.x,P.y)){P.x=(f[0]+.5)*T;P.y=f[1]*T+22;}}
}

/* ---------------- Koskijuhlat: henkilöiden paikat ---------------- */
const FEST_SPOTS={ylipaimen:[59,27],joutsen:[62,30],marski:[57,31],luhuvaiset:[61,25],savolainen:[59,25],tikari:[58,33],outilainen:[61,33]};
const MOKKI_HOME={};
MOKKI_IDS.forEach(id=>MOKKI_HOME[id]=J_SPOTS[id].slice());
J_SPOTS.ylipaimen=FEST_SPOTS.ylipaimen.slice();
J_SPOTS.elinkeino=[58,19];
const festOn=()=>!!(S&&S.f.juhlat&&!S.epi);
function applyEpiSpots(){
  MOKKI_IDS.forEach(id=>{
    if(BOATS[id])return;
    const want=festOn()&&FEST_SPOTS[id]?FEST_SPOTS[id]:MOKKI_HOME[id];
    J_SPOTS[id][0]=want[0];J_SPOTS[id][1]=want[1];
    if(typeof HOME_SPOT!=='undefined')delete HOME_SPOT[id];
  });
  if(typeof PIERS!=='undefined')Object.keys(PIERS).forEach(k=>delete PIERS[k]);
}
// Juhlien veneretket: Saappo ajaa kunniakierroksen koskessa, Jussi uistelee koskien alapuolella
BOATS.saappo.fest={path:[[48,19],[57,21],[62,23],[57,23],[48,21]],speed:2.8};
BOATS.jussi.fest ={path:[[56,22],[62,23]],speed:0.3};

Object.assign(NAMES,{elinkeino:"Business adviser"});
LOOKS.elinkeino={robe:'#4a6a8a',hat:'hair',hatC:'#c98a3a'};

const FEST_LINES={
  joutsen:"Welcome to the festival! This riff is dedicated to the trout. It isn't listening, but it's jumping in time.",
  marski:"FREE RAPIDS! The banner finally tells the truth. It used to be wishful thinking.",
  luhuvaiset:"We dived in the rapids! Helmets on and big smiles. A trout looked at us as if we were tourists.",
  saappo:"A lap of honour! Slowly… no, make that fast!",
  savolainen:"The dog barks at jumping trout as if they were wood grouse. I haven't the heart to tell her they're fish.",
  tikari:"A nice party. Perfectly ordinarily nice.",
  outilainen:"The rapids roar so loudly that I can't hear Ylipaimen's speech. Perfect.",
  putti:"My partner promised to swim to the mainland for joy. There he goes!",
  huiska:"The nets can rest now. Today we celebrate.",
};
const EPI_LINES={   // mökkiläiset vuosien kuluttua
  1:{jussi:"A year ago I caught a trout. Now there are more of them than I have lures.",joutsen:"The rapids are now a permanent member of the band."},
  3:{huiska:"The canoe rental gets all the customers, but the café gets its fish. From my nets.",marski:"The banner now hangs on the wall of the Rapids Café. Tourists take pictures of it."},
  5:{saappo:"I guide river boaters now. Slowly. Almost always.",savolainen:"The dog is the festival mascot. She still barks at trout.",tikari:"Rapids Village has grown. It grew perfectly ordinarily."},
};

/* ---------------- Koskijuhlat ---------------- */
function startFestival(){
  if(S.f.juhlat)return;
  S.f.juhlat=true;weatherForce('aurinko');rebuildJukonen();
  sfx.bells();toast("🎉 The Rapids Festival is starting!");
  setTimeout(()=>say(hn(),["The whole village has gathered by the rapids. The sun is shining.","Ylipaimen, Member of Parliament, has come to cut the ribbon. After all, he has always been on the side of the rapids."]),500);
  save();updateHud();
}
const FLY=[];   // tuulessa lentävä myllykirje
function cutRibbon(){
  say(NAMES.ylipaimen,[
    "Ylipaimen, Member of Parliament, from Ilottomantsi.",
    "Dear listeners. I have always been on the side of the rapids.",
    [hn(),"What about the letter?"],
    "What letter?",
  ],()=>{
    S.f.nauha=true;sfx.win();
    const f=feet('ylipaimen');burst(f.x+20,f.y-10,'#d6503a',14);burst(f.x+20,f.y-10,'#ffd36b',10);
    FLY.push({x:f.x+6,y:f.y-18,t:0});
    toast("✂️ The ribbon is cut! The Rapids Festival is open.");
    setTimeout(()=>toast("💨 A gust of wind snatches an old letter from Ylipaimen's pocket!"),2600);
    setTimeout(()=>{if(!dlg)say(NAMES.ylipaimen,["…That was a general reminder. To private individuals."])},5200);
    setTimeout(catchTrout,9000);
    save();updateHud();
  });
}
function catchTrout(){
  if(S.f.taimen)return;
  S.f.taimen=true;
  const f=feet('jussi'),n=NPCS.find(n=>n.id==='jussi');
  for(let i=0;i<4;i++)setTimeout(()=>fishes.push({x:f.x+10,y:f.y,t:0,dur:1.1,h:40,dx:-24}),i*250);
  burst(f.x,f.y-4,'#e8f4ff',16);
  if(n){n.waveT=4;n.bubble="A TROUT! First one in decades!";}
  sfx.win();bark();
  toast("🐟 Jussi Ulappa caught the first trout in decades!");
  save();
}
function bark(){tone(520,0.07,{type:'square',vol:0.05,to:380});tone(560,0.07,{type:'square',vol:0.05,to:400,when:0.16});DOG.t=1.2;}
const DOG={t:0,nextT:4};

/* ---------------- Aikahypyt ja maakunnan kassa ---------------- */
let epiOpen=false,epiAnim=null;
function nextYear(){const y=S.epi||0;return EPI_YEARS.find(v=>v>y);}
function timeSkip(){
  const prev=S.epi||0,year=nextYear();if(!year)return;
  epiOpen=true;cancelNav();
  $('epiTitle').textContent=year===1?"1 year later":`${year} years later`;
  const lines={
    1:["The rapids roar, and a free river runs through all nine of them again.","The first trout have come up to the spawning beds.","A bridge has been built across the rapids. Paddlers shoot the rapids all summer long."],
    3:["Visiting anglers line the banks from morning till night.","A canoe rental and the Rapids Café have opened on the north bank.","The bus now runs twice a day. It is still late."],
    5:["Rapids Village has got a guest house and a visitor centre, and every summer there is a rapids music festival.","The brothers of Valumo have opened a whisky bar, and the sisters of Tuikkula a herb shop and candle workshop.","The trout are jumping, and Savolainen's spitz still barks at them."],
  }[year];
  const ul=$('epiList');ul.textContent='';lines.forEach(t=>{const li=document.createElement('li');li.textContent=t;ul.appendChild(li);});
  $('epiNote').textContent='';$('epiTowns').textContent='';$('epiBtn').style.visibility='hidden';
  $('epi').style.display='flex';$('epi').scrollTop=0;$('controls').style.opacity='0';
  sfx.bells();
  epiAnim={from:prev,to:year,t:0};requestAnimationFrame(epiFrame);
}
let epiLast=0;
function epiFrame(now){
  if(!epiAnim)return;
  const dt=Math.min(0.05,(now-(epiLast||now))/1000);epiLast=now;
  const a=epiAnim;a.t=Math.min(1,a.t+dt/2.6);
  const yNow=a.from+(a.to-a.from)*easeOut(a.t);
  drawKassa($('epiCv'),yNow);
  // eurot juoksevat
  const tot=kassaPartial(yNow);
  $('epiSum').textContent=eur(tot);
  $('epiParts').textContent=KASSA_PARTS.map(([i,n,s])=>`${i} ${n} ${eur(tot*s)}`).join('   ');
  if(Math.random()<dt*14&&a.t<1)tone(1319+Math.random()*400,0.05,{type:'square',vol:0.025});
  if(a.t<1)return requestAnimationFrame(epiFrame);
  epiAnim=null;epiLast=0;
  const y=a.to;
  if(y>=3)$('epiNote').textContent=`📈 Tourism has overtaken the lost dividends! It now brings in ${eur(tourismYear(y))} a year, while the station's dividend to the towns was ${eur(DIVIDEND)}.`;
  else $('epiNote').textContent=`Tourism brings in ${eur(tourismYear(y))} a year. The station's dividend to the towns was ${eur(DIVIDEND)}. That line hasn't moved.`;
  if(y>=3){
    const box=$('epiTowns');box.textContent='';
    const h=document.createElement('b');h.textContent="The money also reaches the towns that were against it:";box.appendChild(h);
    TOWN_SHARE.forEach(([n,s],i)=>setTimeout(()=>{const e=document.createElement('span');e.textContent=`🪙 ${n} +${eur(tourismYear(y)*s)}`;box.appendChild(e);sfx.coin();},300+i*260));
  }
  $('epiBtn').style.visibility='visible';
}
const easeOut=t=>1-Math.pow(1-t,3);
// kertynyt summa murtovuodelle (animaatiota varten)
function kassaPartial(y){const w=Math.floor(y);let s=kassaTotal(Math.min(5,w));if(w<5)s+=tourismYear(w+1)*(y-w);return s;}

// Kaavio: matkailutulot vuodessa (kasvaa) ja PKV:n osinko kunnille (ei liiku). Yksi akseli: milj. € / vuosi.
function drawKassa(cv,yNow){
  const c=cv.getContext('2d'),W0=cv.width,H0=cv.height,L=48,R=118,Tp=14,B=30;
  const pw=W0-L-R,ph=H0-Tp-B,xs=y=>L+y/5*pw,ys=v=>Tp+ph-v/1.2*ph;
  c.clearRect(0,0,W0,H0);
  c.font='11px system-ui,sans-serif';c.fillStyle='#5a5240';c.strokeStyle='rgba(90,82,64,.18)';c.lineWidth=1;
  [0,0.3,0.6,0.9,1.2].forEach(v=>{c.beginPath();c.moveTo(L,ys(v)+.5);c.lineTo(L+pw,ys(v)+.5);c.stroke();c.textAlign='right';c.fillText(v.toLocaleString('en-GB'),L-6,ys(v)+4);});
  c.textAlign='center';for(let y=0;y<=5;y++)c.fillText(y?`yr ${y}`:'removal',xs(y),H0-10);
  c.save();c.translate(12,Tp+ph/2);c.rotate(-Math.PI/2);c.fillText('€ million / year',0,0);c.restore();
  // osinko: katkoviiva, ei liiku
  c.strokeStyle='#b0503a';c.lineWidth=2;c.setLineDash([6,4]);c.beginPath();c.moveTo(xs(0),ys(DIVIDEND));c.lineTo(xs(5),ys(DIVIDEND));c.stroke();c.setLineDash([]);
  // matkailutulot: piirretään nykyiseen vuoteen asti
  c.strokeStyle='#1f8a70';c.lineWidth=2;c.beginPath();
  const val=y=>{const w=Math.floor(y);return w>=5?tourismYear(5):tourismYear(w)+(tourismYear(w+1)-tourismYear(w))*(y-w);};
  for(let i=0;i<=60;i++){const y=yNow*i/60;i?c.lineTo(xs(y),ys(val(y))):c.moveTo(xs(y),ys(val(y)));}
  c.stroke();
  c.fillStyle='#1f8a70';c.beginPath();c.arc(xs(yNow),ys(val(yNow)),4,0,7);c.fill();
  c.strokeStyle='#efe5c8';c.lineWidth=2;c.stroke();
  // ohituskohta
  const cross=2+(DIVIDEND-TOURISM[2])/(TOURISM[3]-TOURISM[2]);
  if(yNow>=cross){c.fillStyle='#2a2418';c.beginPath();c.arc(xs(cross),ys(DIVIDEND),4,0,7);c.fill();c.textAlign='left';c.font='bold 10px system-ui,sans-serif';c.fillText('ohitus',xs(cross)+6,ys(DIVIDEND)+14);}
  // suorat nimet viivojen päihin (teksti tekstivärillä, merkki viivan värillä)
  c.font='bold 11px system-ui,sans-serif';c.textAlign='left';
  const lab=(col,dash,txt,y)=>{c.strokeStyle=col;c.lineWidth=2;c.setLineDash(dash);c.beginPath();c.moveTo(L+pw+8,y-4);c.lineTo(L+pw+22,y-4);c.stroke();c.setLineDash([]);c.fillStyle='#2a2418';txt.forEach((t,i)=>c.fillText(t,L+pw+26,y+i*12));};
  const ty=ys(val(yNow)),dy=ys(DIVIDEND);
  const sep=Math.abs(ty-dy)<26?(ty<dy?-13:13):0;
  lab('#1f8a70',[],["Tourism",'income'],ty+sep);
  lab('#b0503a',[6,4],["Station",'dividend'],dy-sep);
}
$('epiBtn').addEventListener('click',()=>{
  const year=nextYear();
  $('epi').style.display='none';epiOpen=false;$('controls').style.opacity='1';
  S.epi=year;weatherForce(null);rebuildJukonen();save();updateHud();
  if(year===5)setTimeout(()=>showPaper('epi5',()=>say(hn(),["Rapids Village has grown. On the north bank, the business adviser is looking for entrepreneurs for an empty plot.","When I'm ready, I'll tell the abbot how the story ends."].map(t=>S.hero==='nunna'?t.replace('the abbot','the abbess'):t))),500);
});

/* ---------------- Karjalan Kaiku viiden vuoden kuluttua ---------------- */
PAPERS.epi5=()=>({
  date:"Pattoo · June, five years later · Price €3",
  kicker:"Rapids Village",
  head:"Rapids run free – nobody remembers being against it",
  lead:`Tens of thousands of visitors come to the Pattoo rapids every summer. In five years the province has earned ${eur(kassaTotal(5))}. Nobody who was ever against taking down the dam can be found.`,
  body:[
    "The Nurinmes council demands a share of the tourist income. “The price is too low!” it now says about its own share.",
    "The Ilottomantsi council has finally taken a position: “We support things that have already been decided.”",
    "Ylipaimen MP reminds everyone that he was always on the side of the rapids. His old letter has not been seen since the Rapids Festival. The wind took it.",
    "The chair of the Pieleksa council says she knew from the very beginning that the dividends came from electricity transmission.",
  ],
  side:{title:"Tourism overtakes the dividends",
    text:`Tourism now brings in ${eur(tourismYear(5))} a year. The dividend the towns received from the Pattoo station was ${eur(DIVIDEND)} a year.`},
  brief:{title:"Spitz becomes festival mascot",
    text:"The mascot of the Rapids Music Festival is Savolainen's Finnish spitz, who barks at trout as if they were wood grouse."},
  ads:["PIHI-KARJALAN VOIMA – a friend of the rapids.","VALUMO WHISKY BAR – single malt by the rapids. No blend."],
  pic:'epi5',
});
PAPER_PICS.epi5=(c,R)=>{
  R(0,0,80,35,'#cfd8d6');R(0,17,80,18,'#5c86a3');
  for(let i=0;i<26;i++){const x=(i*29)%78,y=18+(i*11)%16;R(x,y,2+(i%3),1,'#eef5f8');}
  R(0,15,80,2,'#5d7356');
  [[6,7,'#e8d9b5','#8a3b2e',12],[24,9,'#b5452f','#4a4a4a',8],[40,8,'#e8d9b5','#8a3b2e',10],[58,10,'#a83e2a','#3f3a35',7]].forEach(([x,y,w,r,wd])=>{R(x,y,wd,15-y,w);R(x-1,y-2,wd+2,3,r);});
  R(70,4,1,11,'#6b6f73');R(71,4,7,4,'#f3efe4');                 // festivaalilippu
  pix(c,PIX_FISH,20,20,{s:'#c9d3dc'});pix(c,PIX_FISH,50,22,{s:'#c9d3dc'});pix(c,PIX_FISH,64,19,{s:'#c9d3dc'});
  R(30,28,8,3,'#d6503a');R(46,30,8,3,'#e0b43a');                 // kanootit
  R(68,2,6,6,'#f2d36b');                                        // aurinko
};

/* ---------------- Sivutehtävä: oma yritys ---------------- */
J_NPCS.push({id:'elinkeino',look:LOOKS.elinkeino,dir:'down',visible:()=>(S.epi||0)>=5,important:()=>(S.epi||0)>=5&&!S.biz,talk:()=>{
  if(S.biz)return say(NAMES.elinkeino,[`${BIZ[S.biz].label}: business is booming. Just what Rapids Village needed.`]);
  choose(NAMES.elinkeino,"This plot is waiting for an entrepreneur. More visitors come to Rapids Village every summer. What would you start?",[
    ...Object.entries(BIZ).map(([k,b])=>({label:`${b.name}: ${b.desc}`,onPick:()=>{
      S.biz=k;rebuildJukonen();sfx.win();
      toast(`🏗️ You started a business: ${b.label} · ${b.jobs} jobs`);
      save();updateHud();
    }})),
    {label:"I'll think about it"},
  ]);
}});

/* ---------------- Igumeni: aikahypyt ja loppu ---------------- */
['igumeni','igumenia'].forEach(id=>{
  const n=J_NPCS.find(n=>n.id===id),orig=n.talk,origImp=n.important;
  n.talk=()=>{
    if(!S.f.juhlat||!S.f.nauha)return orig();
    const y=nextYear();
    if(y)return choose(NAMES[id],y===1
      ?"The Rapids Festival has been beautiful. Shall we let the years go by? Let's see what the free river brings."
      :"Shall we let more years go by?",[{label:y===1?"⏳ Let a year go by":`⏳ Let the years go by (${y} years)`,onPick:timeSkip},{label:"Not yet"}]);
    choose(NAMES[id],"Five years have passed. The rapids roar and the village is alive. Shall we tell how the story ended?",[
      {label:"📜 End the story",onPick:showLegacy},
      ...(S.biz?[]:[{label:"I still want to start a business in Rapids Village",onPick:()=>say(NAMES[id],["The business adviser is waiting on the north bank, across the bridge."])}]),
      {label:"Not yet"},
    ]);
  };
  n.important=()=>origImp()||(S.f.nauha&&(S.hero==='munkki')===(id==='igumeni')&&(!!nextYear()||(S.epi>=5&&!S.f.epiDone)));
});

/* ---------------- Tehtävät ---------------- */
AREAS.jukonen.objective=()=>{
  if(!S.f.damDown||!S.f.juhlat)return null;
  const ab=S.hero==='munkki'?'igumeni':'igumenia',abName=S.hero==='munkki'?'the abbot':'the abbess';
  if(!S.f.nauha)return{t:"The Rapids Festival! Ylipaimen MP is cutting the ribbon",g:'ylipaimen'};
  if(!S.epi)return{t:`Celebrate with the village. When you're ready, talk to ${abName}`,g:ab};
  if(S.epi<5)return{t:`Year ${S.epi}: explore Rapids Village. Then talk to ${abName}`,g:ab};
  if(!S.biz&&!S.f.epiDone)return{t:`Optional: start a business in Rapids Village · or talk to ${abName}`,g:'elinkeino'};
  if(!S.f.epiDone)return{t:`Tell ${abName} how the story ended`,g:ab};
  return{t:"The rapids are free. Explore Rapids Village.",g:null};
};

/* ---------------- Ylipaimen Jukovedellä ---------------- */
J_NPCS.push({id:'ylipaimen',look:LOOKS.ylipaimen,dir:'down',visible:()=>festOn(),important:()=>festOn()&&!S.f.nauha,talk:()=>{
  if(!S.f.nauha)return cutRibbon();
  say(NAMES.ylipaimen,["Ylipaimen, Member of Parliament, from Ilottomantsi.","I have always been on the side of the rapids. I don't remember anything about any letters."]);
}});

/* ---------------- Päivitys ---------------- */
function epiUpdate(dt){
  if(AREA.id!=='jukonen'||!S.f.juhlat)return;
  for(let i=FLY.length-1;i>=0;i--){const l=FLY[i];l.t+=dt;l.x+=70*dt;l.y-=(40-l.t*4)*dt;if(l.t>14)FLY.splice(i,1);}
  if(festOn()){
    DOG.nextT-=dt;DOG.t=Math.max(0,DOG.t-dt);
    if(DOG.nextT<=0){DOG.nextT=5+Math.random()*5;const f=feet('savolainen');
      fishes.push({x:f.x+40+Math.random()*30,y:f.y-50,t:0,dur:0.9,h:24,dx:-18});
      if(Math.hypot(f.x-P.x,f.y-P.y)<9*T)bark();else DOG.t=1.2;}
  }
}

/* ---------------- Piirto ---------------- */
function drawEpi(c,time){
  if(AREA.id!=='jukonen')return;
  if(festOn()){
    // juhlanauha ja tolpat Ylipaimenen edessä
    const f=feet('ylipaimen'),y=f.y+14,x0=f.x-30,x1=f.x+34;
    c.fillStyle='#e8e2c8';c.fillRect(x0-2,y-22,3,22);c.fillRect(x1-1,y-22,3,22);
    c.fillStyle='#d6503a';
    if(!S.f.nauha)c.fillRect(x0,y-17,x1-x0,3);
    else{const s=Math.sin(time*3)*2;c.fillRect(x0,y-17,12,3);c.fillRect(x0+12,y-15+s,3,8);c.fillRect(x1-14,y-17,14,3);c.fillRect(x1-15,y-15-s,3,8);}
    c.fillStyle='#ffd36b';c.beginPath();c.arc(f.x+2,y-16,4,0,7);c.fill();
    // juhlaliput
    for(let i=0;i<10;i++){const fx=56.5*T+i*20,fy=29.2*T+Math.sin(i*1.3)*3;c.fillStyle=['#d6503a','#e0b43a','#3f9a4a','#3a7ac0'][i%4];c.beginPath();c.moveTo(fx,fy);c.lineTo(fx+10,fy);c.lineTo(fx+5,fy+9);c.closePath();c.fill();}
    c.strokeStyle='#8a7a5a';c.lineWidth=1;c.beginPath();c.moveTo(56.5*T,29.2*T);c.lineTo(56.5*T+200,29.2*T);c.stroke();
    // Luhuvaiset sukeltavat koskessa
    [[60.6,23.1],[61.4,23.6]].forEach(([x,y],i)=>{const px=x*T,py=y*T+Math.sin(time*2+i)*3;
      c.fillStyle='#1a2a3a';c.beginPath();c.arc(px,py,5,0,7);c.fill();c.fillStyle=i?'#e0b43a':'#2a2a2a';c.beginPath();c.arc(px,py-2,5,Math.PI,0);c.fill();
      c.fillStyle='#9fd0ff';c.fillRect(px-3,py-1,6,2);
      const k=(time*1.5+i*.5)%1;c.strokeStyle=`rgba(255,255,255,${1-k})`;c.beginPath();c.arc(px+4,py-6-k*12,1.5+k,0,7);c.stroke();});
    // Marskin kädessä banderolli
    const m=feet('marski'),wv=Math.sin(time*4)*3;
    c.fillStyle='#d8d8d8';c.fillRect(m.x+8,m.y-40,2,30);
    c.fillStyle='#f3efe4';c.fillRect(m.x+10,m.y-40+wv*.3,46,12);c.strokeStyle='#3a7ac0';c.strokeRect(m.x+10,m.y-40+wv*.3,46,12);
    c.fillStyle='#3a7ac0';c.font='bold 6px sans-serif';c.textAlign='center';c.fillText("FREE RAPIDS",m.x+33,m.y-32+wv*.3);
    // Joutsenen vahvistin juhlissa
    const j=feet('joutsen');c.fillStyle='#1a1a1a';c.fillRect(j.x+12,j.y-14,12,14);c.fillStyle='#555';c.fillRect(j.x+14,j.y-12,8,8);
    const jn=NPCS.find(n=>n.id==='joutsen');if(jn&&jn.playing){c.fillStyle='#2a2a2a';c.font='bold 10px sans-serif';c.fillText('♪',j.x+28,j.y-20+Math.sin(time*6)*3);c.fillText('♫',j.x+34,j.y-28+Math.cos(time*5)*3);}
    // pystykorva haukkuu
    if(DOG.t>0){const s=feet('savolainen');drawBubble(c,"Woof! Woof!",s.x+20,s.y-18);}
  }
  // kalastusmatkailijat rannoilla (vuodesta 3)
  if((S.epi||0)>=3)[[53,24,'right'],[56,25,'up'],[62,25,'up']].forEach(([x,y,d],i)=>{
    const px=(x+.5)*T,py=y*T+26;drawPerson(c,px,py,{robe:['#2f9a8f','#7a6a4a','#c86a2a'][i],hat:'cap',hatC:'#f4f1e8'},d,0);
    c.strokeStyle='#5a3a1a';c.lineWidth=1.2;c.beginPath();c.moveTo(px+6,py-14);c.lineTo(px+22,py-34);c.stroke();
    c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=.7;c.beginPath();c.moveTo(px+22,py-34);c.lineTo(px+26,py-6+Math.sin(time*2+i)*2);c.stroke();});
  // koskifestivaalien lava ja teltat (vuosi 5)
  if((S.epi||0)>=5){
    const sx=56*T,sy=11*T;
    c.fillStyle='#5a3a24';c.fillRect(sx,sy,3*T,10);c.fillStyle='#2a2a3a';c.fillRect(sx+4,sy-34,3*T-8,34);
    c.fillStyle='#d6503a';c.fillRect(sx,sy-40,3*T,8);c.fillStyle='#f3efe4';c.font='bold 8px sans-serif';c.textAlign='center';c.fillText("RAPIDS MUSIC FESTIVAL",sx+1.5*T,sy-33);
    [[54.5,19.5,'#e0b43a'],[56,20,'#3a7ac0']].forEach(([x,y,col])=>{c.fillStyle=col;c.beginPath();c.moveTo(x*T-12,y*T);c.lineTo(x*T,y*T-16);c.lineTo(x*T+12,y*T);c.closePath();c.fill();});
  }
}
// lentävä kirje piirretään kaiken päälle
function drawEpiTop(c){
  FLY.forEach(l=>{c.save();c.translate(l.x,l.y);c.rotate(Math.sin(l.t*5)*0.7);
    c.fillStyle='#f1e6c8';c.fillRect(-8,-6,16,12);c.fillStyle='#3fae4a';c.beginPath();c.arc(3,-1,1.8,0,7);c.arc(1,2,1.8,0,7);c.arc(5,2,1.8,0,7);c.fill();
    c.fillStyle='#8a7a5a';c.fillRect(-6,-3,6,1);c.fillRect(-6,1,5,1);c.restore();});
}
const mokkiTopBase=AREAS.jukonen.drawTop,mokkiDrawBase=AREAS.jukonen.draw,mokkiUpdBase=AREAS.jukonen.update;
Object.assign(AREAS.jukonen,{
  draw:(c,t)=>{mokkiDrawBase(c,t);drawEpi(c,t);},
  drawTop:(c,t)=>{mokkiTopBase(c,t);drawEpiTop(c);},
  update:dt=>{mokkiUpdBase(dt);epiUpdate(dt);},
});

/* ---------------- Loppuruutu: perintö ---------------- */
function legacy(){
  const b=S.biz?BIZ[S.biz]:null;
  return{
    fish:1200+(S.fund>0?300:0),   // Koskirahasto kunnosti kutusoraikkoja
    tourists:18000+(b?b.tour:0),
    jobs:42+(b?b.jobs:0),
    euros:kassaTotal(5),
  };
}
function showLegacy(){
  S.f.epiDone=true;save();
  const L=legacy(),m=Math.floor(S.time/60),fmt=n=>n.toLocaleString('en-GB');
  $('endTitle').textContent="Legacy";
  $('endText').textContent=`${hn()} set the Pattoo rapids free. Five years later, this is what remains:`;
  const rows=[
    ['🐟',`${fmt(L.fish)} trout`,"come up to the spawning beds every year"],
    ['🧳',`${fmt(L.tourists)} visitors`,"come to the rapids every summer"],
    ['🛠️',`${fmt(L.jobs)} jobs`,"in Rapids Village and the province"],
    ['💶',eur(L.euros),"earned by the province in five years"],
  ];
  if(S.biz)rows.push(['🏗️',BIZ[S.biz].label,"is your own business in Rapids Village"]);
  rows.push(['📣',`${S.support} %`,"public support"]);
  if(S.f.kylanTuttu)rows.push(['🏅',"Friend of the village","all the cottagers waved"]);
  const box=$('endLegacy');box.textContent='';
  rows.forEach(([i,a,b])=>{const d=document.createElement('div');const ic=document.createElement('span');ic.className='lgI';ic.textContent=i;
    const t=document.createElement('b');t.textContent=a;const s=document.createElement('small');s.textContent=b;d.append(ic,t,s);box.appendChild(d);});
  const foot=document.createElement('p');foot.className='lgFoot';foot.textContent=`Playing time: ${m} min. The rapids roar, and nobody remembers being against it.`;box.appendChild(foot);
  sfx.bells();sfx.win();
  endShown=true;$('endScreen').style.display='flex';
}
