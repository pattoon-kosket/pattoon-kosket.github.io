'use strict';
/* Perhokalastaja Kakkarainen ja hänen perhokojunsa Koskikylässä.

   - Kakkarainen sitoo huippuperhoja käsin. Kojulle jonottaa ostajia ulkomailta asti.
   - Jono pitenee tarinan mukana: padon purkamisen jälkeen ja epilogin vuosina ostajia on enemmän.
   - Jonon kärjessä oleva saa välillä perhonsa, kiittää omalla kielellään ja menee jonon perälle
     ostamaan toisen.
   - Kakkarainen antaa koskien puolustajalle yhden perhon ilman jonotusta. */

LOOKS.kakkarainen={robe:'#56683a',hat:'cap',hatC:'#c8a050'};
NAMES.kakkarainen='Kakkarainen';
J_SPOTS.kakkarainen=[56,10];
PLACES.jukonen.push({id:'perhokoju',name:"Kakkarainen's fly stall",x:56,y:9});

// Ostajat ulkomailta: mistä he tulivat, mitä he sanovat (ja suomeksi), ja kiitos kun perho on kädessä
const FLY_BUYERS=[
  {from:"from Norway",look:{robe:'#b03a3a',hat:'cap',hatC:'#1a2a5a',beard:'#d8b060'},
    line:'Jeg kjørte tolv timer for én flue.',fi:"I drove twelve hours for a single fly.",
    w:'Jeg kjørte tolv timer på isete veier for én flue.',wfi:"I drove twelve hours on icy roads for a single fly.",thx:'Takk!'},
  {from:"from Japan",look:{robe:'#3a5a8a',hat:'cap',hatC:'#e8e8e8'},
    line:'Hitotsu kudasai! Onegaishimasu!',fi:"One, please! If you would be so kind!",thx:'Arigatō!'},
  {from:"from Montana",look:{robe:'#7a6a3a',hat:'cap',hatC:'#5a3a1a',beard:'#7a5a3a'},
    line:'Back home we talk about these flies like they were legends.',fi:"He takes his hat off as he says it.",thx:'Thank you, sir!'},
  {from:"from Germany",look:{robe:'#4a4a4a',hat:'helmet',hatC:'#3a6a3a'},
    line:'Ich stehe seit sechs Uhr hier. Das ist es wert.',fi:"I've been standing here since six o'clock. It's worth it.",
    w:'Ich stehe seit sechs Uhr hier. Bei minus zwanzig Grad. Das ist es wert.',wfi:"I've been standing here since six o'clock, at minus twenty. It's worth it.",thx:'Danke!'},
  {from:"from Scotland",look:{robe:'#2a5a4a',hat:'cap',hatC:'#8a2a2a',beard:'#c0602a'},
    line:'I came for the flies. The midges came for me.',fi:"He scratches his neck.",
    w:'I came for the flies. At least the midges are frozen.',wfi:"He knocks the ice off his hat.",thx:'Cheers!'},
  {from:"from Iceland",look:{robe:'#d0d0c8',hat:'hair',hatC:'#e0c070'},
    line:'Á Íslandi höfum við lax. En ekki svona flugur.',fi:"We have salmon in Iceland. But no flies like these.",thx:'Takk fyrir!'},
  {from:"from France",look:{robe:'#2a3a6a',hat:'hair',hatC:'#3a2a1a'},
    line:'Magnifique ! Ce n’est pas une mouche, c’est de l’art.',fi:"Magnificent! This is not a fly, this is art.",thx:'Merci !'},
  {from:"from New Zealand",look:{robe:'#1a1a1a',hat:'cap',hatC:'#e0e0e0',beard:'#6a4a2a'},
    line:'Fourteen thousand kilometres. Worth every single one.',fi:"He shows the ticket to prove it.",
    w:'It was summer when I left home. Fourteen thousand kilometres into the snow.',wfi:"He is still wearing shorts.",thx:'Cheers, mate!'},
];
const flyQueueLen=()=>(S.epi||0)>=3?8:S.f.damDown?6:4;
// Jono: järjestys (FLY_BUYERS-indeksit), ajastin ja liukuma kun jono siirtyy eteenpäin
const FLYQ={order:FLY_BUYERS.map((_,i)=>i),t:4,slide:0,thx:null,thxT:0};

J_NPCS.push({id:'kakkarainen',look:LOOKS.kakkarainen,dir:'left',important:()=>false,
  draw:(c,n,f,time)=>drawKakkarainen(c,n,f,time),talk:kakkarainenTalk});

function kakkarainenTalk(){
  const f=S.f,first=!f.kakkaSeen;f.kakkaSeen=true;
  const fest=typeof festOn==='function'&&festOn();
  const lines=first?[
    "Kakkarainen, good afternoon. I tie flies. By hand, of course, and at night, because in the daytime there's a queue.",
    "That man came from Montana. That woman from Japan. I've never advertised. Nobody knows where they heard about me.",
  ]:[];
  lines.push(fest?"Festival day! I sold three hundred flies this morning, and the queue didn't get any shorter."
    :(S.epi||0)>=3?"I raised the price twice. The queue got longer both times."
    :f.damDown?"The trout are running! The queue now reaches almost to the monastery. Well, almost to the guest house."
    :"These days my flies are used elsewhere, because the Pattoo rapids are under the dam. If the rapids are freed, even more buyers will come.");
  if(WINTER_ON)lines.push("In winter I tie flies for next summer, and make jigs in between. The queue still stands in the yard in the frost. The buyers say it's part of the experience.");
  say(NAMES.kakkarainen,lines,()=>choose(NAMES.kakkarainen,"What can I do for you?",[
    ...(WINTER_ON?[{label:"🎣 Ask about the jigs",onPick:()=>say(NAMES.kakkarainen,[
      "A good jig is like a good fly: it has one secret.",
      "A perch doesn't look at the price. Buyers do. That's why the price is high.",
    ])}]:[]),
    {label:"🪶 Ask about the flies",onPick:()=>say(NAMES.kakkarainen,[
      "A top fly has squirrel tail, mallard feather and one secret.",
      "The secret stays secret. Even my wife doesn't know. She thinks it's the squirrel tail.",
    ])},
    {label:"🪰 Buy a fly",onPick:buyFly},
    {label:"🌍 Chat with the people in the queue",onPick:talkQueue},
    {label:"Nothing"},
  ]));
}

function buyFly(){
  if(S.f.perho)return say(NAMES.kakkarainen,["You already have a Rapids Fairy. You can have another when you go to the back of the queue. It's over there, by the guest house."]);
  say(NAMES.kakkarainen,[
    "Get in the queue, like everyone else.",
    "…Wait. You're the one defending the rapids. Defenders of the rapids don't have to queue.",
    ...(WINTER_ON?["A fly in the middle of winter? For the summer, of course. They buy now, because in summer the queue is even longer."]:[]),
    "Here: the Rapids Fairy. My best fly. Don't tell the queue.",
  ],()=>{
    S.f.perho=true;sfx.win();
    toast(`🪰 You got Kakkarainen's Rapids Fairy · ${addSupport(1)}`);
    save();updateHud();
  });
}

function talkQueue(){
  const n=flyQueueLen(),i=FLYQ.order[Math.floor(Math.random()*Math.min(n,FLYQ.order.length))],b=FLY_BUYERS[i];
  const w=WINTER_ON&&b.w;
  say(`Buyer ${b.from}`,[w?b.w:b.line,`(${w?b.wfi:b.fi})`]);
}

// Jonon kärki saa perhonsa noin kuuden sekunnin välein ja menee jonon perälle ostamaan toisen
function flyUpdate(dt){
  if(AREA.id!=='jukonen')return;
  if(FLYQ.slide>0)FLYQ.slide=Math.max(0,FLYQ.slide-dt*1.6);
  if(FLYQ.thxT>0)FLYQ.thxT-=dt;
  FLYQ.t-=dt;
  if(FLYQ.t<=0){
    FLYQ.t=5+Math.random()*3;
    const n=flyQueueLen(),front=FLYQ.order[0];
    FLYQ.thx=FLY_BUYERS[front].thx;FLYQ.thxT=2.2;
    // kärki siirtyy jonon perälle; muut liukuvat yhden paikan eteenpäin
    const rest=FLYQ.order.slice(1,n);
    FLYQ.order=[...rest,front,...FLYQ.order.slice(n)];
    FLYQ.slide=1;
    const k=feet('kakkarainen');
    if(Math.hypot(k.x-P.x,k.y-P.y)<9*T){burst(k.x-14,k.y-20,'#e0b43a',5);sfx.coin&&sfx.coin();}
  }
}

/* ---------------- Piirto ---------------- */
// Jonon paikka i (0 = kärki) maailman koordinaateissa
function flySlot(i){const k=feet('kakkarainen');return{x:k.x-52-i*27,y:k.y+(i%2?2:0)};}

function drawKakkarainen(c,n,f,time){
  if(WINTER_ON){
    // talvella kojun vieressä on jääkaira ja lyhyt pilkkivapa
    c.strokeStyle='#8a8a90';c.lineWidth=2;c.beginPath();c.moveTo(f.x+12,f.y+1);c.lineTo(f.x+15,f.y-30);c.stroke();
    c.strokeStyle='#5a5a60';c.lineWidth=1;for(let k=0;k<4;k++){c.beginPath();c.moveTo(f.x+10.5+k*0.4,f.y-2-k*4);c.lineTo(f.x+14.5+k*0.4,f.y-4-k*4);c.stroke();}
    c.fillStyle='#c0262a';c.fillRect(f.x+11,f.y-33,8,3);
    c.strokeStyle='#6a4a2a';c.lineWidth=1.5;c.beginPath();c.moveTo(f.x+17,f.y);c.lineTo(f.x+21,f.y-16);c.stroke();
    c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=0.6;c.beginPath();c.moveTo(f.x+21,f.y-16);c.lineTo(f.x+22,f.y-6+Math.sin(time*2));c.stroke();
    c.fillStyle='#e0b43a';c.fillRect(f.x+21,f.y-6+Math.sin(time*2),2,2);
  }else{
  // vapa nojaa kojuun
  c.strokeStyle='#6a4a2a';c.lineWidth=1.5;c.beginPath();c.moveTo(f.x+10,f.y);c.lineTo(f.x+18,f.y-46);c.stroke();
  c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=0.7;c.beginPath();c.moveTo(f.x+18,f.y-46);c.quadraticCurveTo(f.x+30,f.y-30+Math.sin(time*2)*3,f.x+24,f.y-8);c.stroke();
  }
  drawPerson(c,f.x,f.y,n.look,n.dir,0);
  // kalastusliivi ja hattuun pistetyt perhot
  c.fillStyle='#8a8a5a';c.fillRect(f.x-6,f.y-15,4,10);c.fillRect(f.x+2,f.y-15,4,10);
  c.fillStyle='#e0b43a';c.fillRect(f.x-2,f.y-29,2,2);c.fillStyle='#c0262a';c.fillRect(f.x+2,f.y-29,2,2);
  // pöytä perhorasioineen
  const tx=f.x-22,ty=f.y-6;
  c.fillStyle='rgba(0,0,0,.2)';c.fillRect(tx-14,ty+4,30,4);
  c.fillStyle='#8a5a2a';c.fillRect(tx-15,ty-8,30,5);c.fillRect(tx-13,ty-3,3,9);c.fillRect(tx+10,ty-3,3,9);
  const cols=['#c0262a','#e0b43a','#3a7ac0','#3fae4a','#e07a2a','#f3efe4'];
  for(let b=0;b<3;b++){c.fillStyle='#d8d0b8';c.fillRect(tx-13+b*9,ty-12,8,5);
    for(let k=0;k<4;k++){c.fillStyle=cols[(b*4+k)%cols.length];c.fillRect(tx-12+b*9+(k%2)*3.5,ty-11.5+Math.floor(k/2)*2,2,1.6);}}
  // kyltti
  c.fillStyle='#f3efe4';c.fillRect(tx-27,ty-34,54,13);c.strokeStyle='#5a3a1a';c.lineWidth=1;c.strokeRect(tx-27,ty-34,54,13);
  c.fillStyle='#5a3a1a';c.fillRect(tx-1,ty-21,2,13);
  c.fillStyle='#3a2a18';c.font='bold 6px sans-serif';c.textAlign='center';
  c.fillText("KAKKARAINEN'S",tx,ty-28);c.fillText(WINTER_ON?"FLIES · JIGS":"FLIES",tx,ty-23);
}

function drawFlyQueue(c,time){
  const n=flyQueueLen();
  for(let i=n-1;i>=0;i--){
    const b=FLY_BUYERS[FLYQ.order[i]],s=flySlot(i+FLYQ.slide),bob=Math.sin(time*2+i*1.3)*0.6;
    drawPerson(c,s.x,s.y+bob,b.look,'right',FLYQ.slide>0?time*12:0);
  }
  // jonon perällä kyltti
  const e=flySlot(n);e.x-=6;
  c.fillStyle='#5a3a1a';c.fillRect(e.x-1,e.y-24,2,24);
  c.fillStyle='#f3efe4';c.fillRect(e.x-20,e.y-34,40,11);c.strokeStyle='#5a3a1a';c.lineWidth=1;c.strokeRect(e.x-20,e.y-34,40,11);
  c.fillStyle='#3a2a18';c.font='bold 6px sans-serif';c.textAlign='center';c.fillText("QUEUE STARTS HERE",e.x,e.y-26.5);
}
function drawFlyTop(c){
  if(FLYQ.thxT>0&&FLYQ.thx){const s=flySlot(flyQueueLen()-1+FLYQ.slide);drawBubble(c,FLYQ.thx,s.x,s.y-46);}
}

Object.assign(AREAS.jukonen,(()=>{
  const u=AREAS.jukonen.update,d=AREAS.jukonen.draw,t=AREAS.jukonen.drawTop;
  return{update:dt=>{u(dt);flyUpdate(dt);},draw:(c,time)=>{d(c,time);drawFlyQueue(c,time);},drawTop:c=>{t(c);drawFlyTop(c);}};
})());
