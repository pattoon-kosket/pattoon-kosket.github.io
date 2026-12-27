'use strict';
/* Raju-Rauno aikoo räjäyttää padon. Munkit estävät sen viskillä.

   - Kun Pieleksa on kääntynyt, Raju-Rauno ilmestyy padolle dynamiittilaatikon kanssa.
     Kokoukset, kirjeet ja kahvikupit kestävät hänen mielestään liian kauan.
   - Räjähdys tappaisi kalat ja kaataisi koko hankkeen, joten se on estettävä.
   - Munkki: hae Valumon kellarista Koskenkuohu 12 v ja järjestä maistajaiset.
   - Nunna: hae Valumon veli Ilarion avuksi. Hän tuo juhlapullon mukanaan.
   - Maistajaisten jälkeen Raju-Rauno nukahtaa dynamiittilaatikon päälle. Laatikko viedään turvaan. */

LOOKS.rauno={robe:'#6a4a2a',hat:'helmet',hatC:'#e07a2a',beard:'#8a5a2a'};
LOOKS.ilarion={robe:'#1d1d22',hat:'kalimavkion',beard:'#a0a0a0'};
Object.assign(NAMES,{rauno:'Raju-Rauno',ilarion:"Brother Ilarion"});
Object.assign(J_SPOTS,{rauno:[59,26],ilarion:[57,27]});

const raunoVisible=()=>!!(S&&S.turned.pieleksa&&!S.f.damDown);
const hasKuohu=()=>stock('kuohu')>0;

J_NPCS.push({id:'rauno',look:LOOKS.rauno,dir:'left',visible:raunoVisible,important:()=>!S.f.rauno,
  draw:(c,n,f,time)=>drawRauno(c,n,f,time),talk:raunoTalk});
J_NPCS.push({id:'ilarion',look:LOOKS.ilarion,dir:'right',visible:()=>raunoVisible()&&!!S.f.raunoIlarion,important:()=>false,
  talk:()=>say(NAMES.ilarion,[S.f.rauno?"He's sleeping like a baby. Single malt, Sister. No blend.":"I have the bottle ready. Talk to Rauno and we'll start the tasting."])});

function raunoTalk(){
  const f=S.f;
  if(f.rauno)return say(NAMES.rauno,["*Snores on top of the dynamite crate.*","…rapids… roaring… single malt…"]);
  const intro=f.raunoSeen?["You again. The fuse is almost straight."]:[
    "Raju-Rauno! Meetings, letters, coffee cups and boards. I'll settle this once and for all.",
    "A crate of dynamite at the foot of the dam, bang, and the rapids are free!",
    [hn(),"The blast would kill the trout and bring down the whole project. The dam will be opened safely and with a permit."],
    "Permits! Coffee! You can wait, I won't.",
  ];
  f.raunoSeen=true;
  // munkki tai nunna, jolla on juhlapullo valmiina
  if(hasKuohu())return say(NAMES.rauno,intro,()=>choose(hn(),"Raju-Rauno means it. Perhaps a whisky tasting would calm him down.",[
    {label:"🍾 Offer a tasting of Koskenkuohu, aged 12",onPick:()=>tasting(hn(),true)},
    {label:"Not yet"},
  ]));
  // nunnalla Valumon veli on jo paikalla
  if(S.hero==='nunna'&&f.raunoIlarion)return say(NAMES.rauno,intro,()=>choose(hn(),"Brother Ilarion is waiting with the bottle.",[
    {label:"🍾 Let Brother Ilarion start the tasting",onPick:()=>tasting(NAMES.ilarion,false)},
    {label:"Not yet"},
  ]));
  say(NAMES.rauno,intro,()=>say(hn(),[S.hero==='munkki'
    ?"This calls for a special bottle. There's a 12-year-old Koskenkuohu in the Valumo cellar. I'll fetch it from the distillery."
    :"This calls for the brothers of Valumo and their special bottle. I'll fetch Brother Ilarion from the Valumo shop."]));
}

function tasting(server,fromStock){
  if(fromStock)S.stock.kuohu=stock('kuohu')-1;
  say(server,[
    "Before the bang, let's have a tasting. Valumo Single Malt, Koskenkuohu, twelve years old.",
    [NAMES.rauno,"Single malt? Well… just a taste. Then we blow it up."],
    [NAMES.rauno,"Smooth. Smoky. Like the rapids before the dam…"],
    [NAMES.rauno,"One more drop. A tiny one. The dam isn't going anywhere…"],
    "*Raju-Rauno sits down on the crate of dynamite, sighs contentedly and falls asleep.*",
    [server,S.hero==='munkki'&&server===hn()?"Single malt, my brother. No blend.":"Single malt, Sister. No blend. That's what Brother Paavali always says."],
  ],()=>{
    S.f.rauno=true;sfx.win();
    toast(`🍾 Explosion averted! · ${addSupport(3)}`);
    setTimeout(()=>say(NAMES.insinoori,["I heard what happened. I'll take the dynamite somewhere safe when Rauno wakes up. That may take a while."]),700);
    save();updateHud();
  });
}

// Valumon myymälä: nunna hakee veli Ilarionin avuksi
const baseStationTalk=stationTalk;
stationTalk=function(st){
  if(st.id==='tislaamo'&&S.hero==='nunna'&&S.f.raunoSeen&&!S.f.rauno&&!S.f.raunoIlarion&&!hasKuohu())
    return say(NAMES.ilarion,[
      "Raju-Rauno and dynamite? Good heavens.",
      "This calls for Koskenkuohu. I'll take the special bottle from the cellar and come to the dam.",
    ],()=>{S.f.raunoIlarion=true;toast("🍾 Brother Ilarion sets off for the dam with the special bottle");save();updateHud();});
  return baseStationTalk(st);
};

// Tehtävä: lisätään kuntakierroksen jälkeen, ennen väittelyä
function raunoObjective(){
  const f=S.f;
  if(!raunoVisible()||f.rauno||f.lupa)return null;
  if(f.raunoSeen&&!hasKuohu()){
    if(S.hero==='munkki')return{t:"Fetch the 12-year-old Koskenkuohu from the distillery cellar at Valumo",g:'tislaamo'};
    if(!f.raunoIlarion)return{t:"Fetch Brother Ilarion from the Valumo shop to help",g:'tislaamo'};
  }
  return{t:"Raju-Rauno is going to blow up the dam! Stop him",g:'rauno'};
}

// Ilmoitus, kun pelaaja palaa Jukovedelle
let raunoT=0;
function raunoUpdate(dt){
  if(AREA.id!=='jukonen'||!raunoVisible()||S.f.raunoNews)return;
  raunoT+=dt;if(raunoT<1.5)return;
  S.f.raunoNews=true;toast("💥 Someone is walking around the dam with a crate of dynamite!");updateHud();
}

// Raju-Rauno, dynamiittilaatikko ja sytytyslanka, tai nukkuva Rauno laatikon päällä
function drawRauno(c,n,f,time){
  const bx=f.x+16,by=f.y;
  c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(bx,by,12,3.5,0,0,7);c.fill();
  c.fillStyle='#8a3a22';c.fillRect(bx-14,by-14,28,14);c.fillStyle='#6a2a18';c.fillRect(bx-14,by-14,28,3);
  c.fillStyle='#f3efe4';c.font='bold 5px sans-serif';c.textAlign='center';c.fillText("DYNAMITE",bx,by-5);
  if(!S.f.rauno){
    // sytytyslanka kiemurtelee laatikosta
    c.strokeStyle='#d8c8a0';c.lineWidth=1.2;c.beginPath();c.moveTo(bx+8,by-14);c.quadraticCurveTo(bx+18,by-24,bx+26,by-16);c.stroke();
    drawPerson(c,f.x,f.y,n.look,n.dir,0);
  } else {
    // nukkuu laatikon päällä
    c.save();c.translate(bx,by-16);c.rotate(-Math.PI/2);drawPerson(c,0,8,n.look,'down',0);c.restore();
    c.fillStyle='#f3efe4';c.font='bold 9px sans-serif';c.textAlign='left';
    const k=(time*0.7)%1;c.globalAlpha=1-k;c.fillText('z',bx+8+k*6,by-26-k*12);c.fillText('Z',bx+14+k*8,by-34-k*14);c.globalAlpha=1;
  }
}

Object.assign(AREAS.jukonen,(()=>{const u=AREAS.jukonen.update;return{update:dt=>{u(dt);raunoUpdate(dt);}};})());
