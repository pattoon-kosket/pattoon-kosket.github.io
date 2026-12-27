'use strict';
/* Tehtävät, NPC:t, esineet ja dialogien sisältö */

/* ---------------- Tehtävät ---------------- */
function objective(){
  const f=S.f;
  // kunnalla voi olla oma tehtävänsä, kun pelaaja on siellä
  if(AREA&&AREA.objective){const o=AREA.objective();if(o)return o;}
  if(f.damDown)return{t:"The dam is down! Explore the free Jukovesi.",g:null};
  if(!f.intro&&!f.verkkoQuest&&!f.verkko)return{t:S.hero==='munkki'?"Talk to the abbot of Valumo":"Talk to the abbess of Tuikkula",g:S.hero==='munkki'?'igumeni':'igumenia'};
  if(!f.airot){
    if(f.verkko)return{t:"Take the net to Eero the fisherman on the Pattoo pier",g:'eero'};
    if(f.verkkoQuest)return{t:"Find Eero's net on the western beach",g:'verkko'};
    return{t:"Find Eero the fisherman on the Pattoo pier",g:'eero'};
  }
  if(!f.kartta&&!f.tutkimus)return{t:talvella()?"Walk across the ice to the hermit's island. Step onto the ice from the pier.":"Row to the hermit's island. Step into the water from the pier.",g:'erakko'};
  if(!f.tutkimus)return{t:"Take the log-driving map to Sanna the biologist below the dam",g:'sanna'};
  if(!f.kierros&&!f.adressi&&!f.lupa)return{t:"Take the report to the mayor at the town hall",g:'johtaja'};
  if(!f.lupa){
    // kuntakierros: käännä Pieleksa, todista kalatie turhaksi ja voita väittely
    if(!S.turned.pieleksa)return{t:"Take the county bus to Pieleksa",g:'bussi'};
    const r=raunoObjective();if(r)return r;   // Raju-Rauno ja dynamiitti (js/rauno.js)
    if(!hasCard('tiedote'))return{t:"CEO Osinkonen is waiting at the power station",g:'osinkonen'};
    return{t:"Challenge the PKV board to a debate. Talk to Osinkonen.",g:'osinkonen'};
  }
  if(!f.tyokalut)return f.rockMoved?{t:"Fetch the tools from the old storehouse",g:'arkku'}:{t:"Fetch the tools from the storehouse south of Valumo. The road is blocked!",g:'rock'};
  return{t:"Take the permit and the tools to the engineer at the power station",g:'insinoori'};
}

function inventory(){
  const f=S.f,i=[];
  if(f.verkko&&!f.airot)i.push('🥅');
  if(f.airot)i.push(talvella()?'🧊':'🛶');
  if(f.kartta&&!f.tutkimus)i.push('🗺️');
  if(f.tutkimus&&!f.adressi&&!f.kierros)i.push('📄');
  if(f.adressi&&!f.lupa)i.push('📜');
  if(f.lupa&&!f.damDown)i.push('📋');
  if(f.tyokalut&&!f.damDown)i.push('🔨');
  if(f.myllykirje)i.push('✉️');
  if(f.perho)i.push('🪰');
  if(S.cards.length)i.push(`🃏${S.cards.length}`);
  return i.join('');
}

/* ---------------- NPC:t ja dialogit ---------------- */
function hn(){return HERO().name;}
function sign(id,lines){
  const f=S.f;
  if(!f.adressi||f.lupa)return false;
  if(S.names.includes(id)){say(NAMES[id],["My name is already on the list. Good luck on your journey!"]);return true;}
  say(NAMES[id],lines,()=>{S.names.push(id);toast(`📜 Name on the petition (${S.names.length}/3) · ${addSupport(2)}`);});
  return true;
}
const NAMES={igumeni:"Abbot Sergei",igumenia:"Abbess Marina",eero:"Eero the fisherman",erakko:"Suni the hermit",sanna:"Sanna the biologist",johtaja:"Mayor Lehtonen",hilja:"Granny Hilja",matti:"Matti from the cottage",aino:"Hiker Aino",metsuri:"Ville the lumberjack",insinoori:"Kaarina the engineer",turisti:"Visiting angler"};

function abbotTalk(id){
  const f=S.f, own=(id==='igumeni')===(S.hero==='munkki');
  if(!f.intro&&!f.verkkoQuest){
    say(NAMES[id],[
      own?`Peace be with you, ${hn()}. I have been expecting you.`:`Peace be with you, ${hn()}. Welcome.`,
      "The Pattoo dam has cut off the path of the lake trout. The fish can no longer swim up the river to spawn in Jukovesi.",
      "The town is willing to consider taking down the dam, if someone sees the matter through from start to finish.",
      [hn(),"I will see to it. Where do I begin?"],
      "Begin at the Pattoo pier. Eero the fisherman knows these waters better than anyone.",
      "One more thing: a project like this costs money. We have set up the Rapids Fund, and you'll need it for your travels and for restoring the rapids.",
      S.hero==='munkki'
        ?"The Valumo distillery is east of the monastery. Make whisky and wine and sell them to the villagers. From the sisters of Tuikkula you can buy candles and herbal tea."
        :"The Tuikkula herb garden is east of the convent. Make candles and herbal tea and sell them to the villagers. From the brothers of Valumo you can buy whisky and wine.",
    ],()=>{f.intro=true;toast("🛒 The monastery shop is open!");});
  } else {
    say(NAMES[id],[`God keep you on your way. Remember: ${objective().t}.`]);
  }
}

// Talvella järvi on jäässä: soutamisen sijaan kuljetaan jäällä (talvi.js asettaa WINTER_ON)
function talvella(){return typeof WINTER_ON!=='undefined'&&WINTER_ON;}
const J_NPCS=[
  {id:'igumeni',talk:()=>abbotTalk('igumeni'),important:()=>!S.f.intro&&!S.f.verkkoQuest&&S.hero==='munkki'},
  {id:'igumenia',talk:()=>abbotTalk('igumenia'),important:()=>!S.f.intro&&!S.f.verkkoQuest&&S.hero==='nunna'},
  {id:'eero',important:()=>!S.f.airot&&(!S.f.verkkoQuest||S.f.verkko),talk:()=>{
    const f=S.f;
    if(f.airot)return say(NAMES.eero,[talvella()?"Safe journey on the ice! The hermit's island is in the middle of the lake, to the north. Don't go near the dam, there's open water.":"Happy rowing! The hermit's island is in the middle of the lake, to the north."]);
    if(f.verkko)return say(NAMES.eero,[
      f.verkkoQuest?"There it is! Thank you.":"Hey, that's my net! Where did you find it?",
      "Take down the dam, you say? I've waited for that all my life.",
      talvella()?"Here are some ice picks. The ice will hold, it's thirty centimetres thick. Step onto the ice from the end of the pier and you can walk out on the lake.":"Here are the oars. The boat is at the pier. Step into the water from the end of the pier and you can row.",
      "An old hermit lives on an island in Jukovesi. They say he has old log-driving maps that show where the trout used to spawn.",
    ],()=>{f.airot=true;f.intro=true;toast(talvella()?"🧊 You got the ice picks! Now you can walk on the ice.":"🛶 You got the oars! Now you can row.");});
    if(!f.verkkoQuest)return say(NAMES.eero,[
      "Afternoon! From the monastery, I see.",
      [hn(),talvella()?"I need ice picks. I'm going to have the Pattoo dam taken down.":"I need a boat. I'm going to have the Pattoo dam taken down."],
      talvella()?"Hah! I've waited for that all my life. But first: an autumn storm took my net before the lake froze.":"Hah! I've waited for that all my life. But first: the storm took my net.",
      talvella()?"It must have drifted to the western beach, north of Matti's cottage. Bring it back and I'll lend you my ice picks.":"It must have drifted to the western beach, north of Matti's cottage. Bring it back and I'll lend you my boat.",
    ],()=>{f.verkkoQuest=true;f.intro=true;});
    say(NAMES.eero,[talvella()?"The net is on the western shore, under the snow. It won't come back by itself.":"The net is on the western shore. It won't swim back by itself."]);
  }},
  {id:'erakko',important:()=>S.f.airot&&!S.f.kartta&&!S.f.tutkimus,talk:()=>{
    const f=S.f;
    if(f.kartta||f.tutkimus)return say(NAMES.erakko,["A river remembers its way, when it is given room."]);
    say(NAMES.erakko,[
      talvella()?"It's not often anyone comes here, and even less in winter. Sit down for a moment, the tea is hot.":"It's not often anyone rows out here. Sit down for a moment.",
      "Take down the dam, you say? I remember the river before the dam. The rapids roared, and the trout leapt like silver.",
      "Take this old log-driving map. It shows the rocks and the spawning beds.",
      "Take it to the biologist. Papers speak to the council better than an old man's memories.",
    ],()=>{f.kartta=true;toast("🗺️ You got the old log-driving map");});
  }},
  {id:'sanna',important:()=>S.f.kartta&&!S.f.tutkimus,talk:()=>{
    const f=S.f;
    if(f.tutkimus)return say(NAMES.sanna,["Take the report to the mayor. The town hall is in the centre of Heinälahti, by the road."]);
    if(f.kartta)return say(NAMES.sanna,[
      "The log-driving map! These are the very gravel beds I've been looking for.",
      "Now I can show that the river has good spawning beds, if only the fish can get up there.",
      "Here's the finished report. Take it to the mayor.",
      "Take these fact cards too. The trout is critically endangered, and the Pattoo station produces well under 0.1 per cent of Finland's electricity. They could be useful in debates.",
    ],()=>{f.tutkimus=true;giveCard('taimen',true);giveCard('teho',true);toast("📄 You got the research report and 2 fact cards");setTimeout(()=>showPaper('act1',busNews),900);});
    say(NAMES.sanna,[
      "I'm studying the river below the dam. There are trout, but they can't get upstream.",
      "If I could find old maps of the original channel, I could finish my research.",
    ]);
  }},
  {id:'johtaja',important:()=>S.f.tutkimus&&!S.f.kierros&&!S.f.adressi&&!S.f.lupa,talk:()=>{
    const f=S.f;
    if(f.lupa)return say(NAMES.johtaja,["The permit has been granted. The engineer at the power station is waiting for you."]);
    if(f.kierros)return say(NAMES.johtaja,[S.turned.pieleksa?"Pieleksa has changed its mind! Now the PKV board has to listen. Osinkonen is hanging around the power station.":"The county bus leaves from the Pattoo stop. Start with Pieleksa."]);
    if(f.adressi&&S.names.length>=3)return say(NAMES.johtaja,[
      "Three names, all of them local. Splendid!",
      "The council approved it unanimously. Here is the demolition permit.",
      "You still need tools. There is an old storehouse south of Valumo that should have crowbars and a sledgehammer.",
    ],()=>{f.lupa=true;toast(`📋 You got the demolition permit! · ${addSupport(3)}`);});
    if(f.adressi)return say(NAMES.johtaja,[`There are ${S.names.length}/3 names on the petition. Ask Granny Hilja, Matti at his cottage and Aino the hiker on the small island.`]);
    if(f.tutkimus)return say(NAMES.johtaja,[
      "A research report… Hmm. Impressive.",
      "But the dam doesn't belong to the town. It belongs to Pihi-Karjalan Voima, and the company belongs to the towns of the province.",
      "The towns are afraid of losing their dividends, so the board won't agree to the sale.",
      "Tour the towns on the county bus and win them over. Start with Pieleksa, they talk about dividends the most.",
    ],()=>{f.kierros=true;toast("🚌 The tour of the towns begins!");});
    say(NAMES.johtaja,["Take down the dam? It's not that simple. I need research before I can take this to the council."]);
  }},
  {id:'hilja',important:()=>S.f.adressi&&!S.f.lupa&&!S.names.includes('hilja'),talk:()=>{
    if(sign('hilja',["Trout back in Jukovesi? Of course I'll sign!","My father fished the Pattoo rapids before the dam. He would be proud."]))return;
    sellTalk('hilja');
  }},
  {id:'matti',important:()=>S.f.adressi&&!S.f.lupa&&!S.names.includes('matti'),talk:()=>{
    const lines=S.hero==='nunna'
      ?["Hmm, will my waterline move?",[hn(),"Only a little. And on summer evenings you'll see the trout jump."],"Well… since you put it so nicely, Sister. Put my name on the list."]
      :["Hmm, will my waterline move?",[hn(),"Only a little. I'll bring you some monastery bread when it's all settled."],"Monastery bread? Well, at that price. Put my name on the list."];
    if(sign('matti',lines))return;
    sellTalk('matti');
  }},
  {id:'aino',important:()=>S.f.adressi&&!S.f.lupa&&!S.names.includes('aino'),talk:()=>{
    if(sign('aino',["I paddle the Heinälahti route every summer. Free-flowing rapids would be wonderful!","I'll gladly give my name."]))return;
    sellTalk('aino');
  }},
  {id:'turisti',important:()=>false,talk:()=>sellTalk('turisti')},
  {id:'metsuri',important:()=>!S.f.rockMoved&&S.f.lupa,talk:()=>{
    const f=S.f;
    if(f.rockMoved)return say(NAMES.metsuri,["The way is clear. The storehouse is old, but the tools are sound."]);
    if(S.hero==='nunna')return say(NAMES.metsuri,[
      "A boulder in the way? It rolled down the hill last autumn.",
      [hn(),"Could you help? I need the tools in the storehouse to take down the dam."],
      "To take down the dam? Well, since you ask so nicely, Sister, I'll shift it.",
      "*Ville levers the boulder into the forest with a crowbar.*",
    ],()=>{openRock();});
    say(NAMES.metsuri,[
      "A boulder in the way? It rolled down the hill last autumn.",
      "My back isn't up to it any more. But you're a sturdy fellow, Brother. Roll it yourself.",
    ]);
  }},
  {id:'insinoori',important:()=>S.f.lupa&&S.f.tyokalut&&!S.f.damDown,talk:()=>{
    const f=S.f;
    if(f.damDown)return say(NAMES.insinoori,["Can you hear it? That is the sound of a free river."]);
    if(f.lupa&&f.tyokalut)return say(NAMES.insinoori,[
      "Demolition permit and tools. All in order!",
      "The machines are already stopped. Let's begin!",
    ],startDamRemoval);
    if(f.lupa)return say(NAMES.insinoori,["The permit is in order, but we need tools. Fetch them from the old storehouse."]);
    say(NAMES.insinoori,["This dam has stood here for decades. I can't do anything without a decision by the company's board."]);
  }},
];
J_NPCS.forEach(n=>{n.look=LOOKS[n.id];n.dir='down';});

const J_ITEMS=[
  {id:'verkko',active:()=>!S.f.verkko,pick:()=>{S.f.verkko=true;toast("🥅 You found the fishing net!");}},
  {id:'arkku',active:()=>!S.f.tyokalut,pick:()=>{S.f.tyokalut=true;toast("🔨 You found the crowbar and the sledgehammer!");}},
];

function openRock(){S.f.rockMoved=true;world[SPOTS.rock[1]][SPOTS.rock[0]]=RO;burst((SPOTS.rock[0]+.5)*T,(SPOTS.rock[1]+.5)*T,'#8a8a90',14);save();updateHud();}
function rockTalk(){
  if(S.hero==='munkki')say(hn(),["*Hnngh!* Paavali leans on the boulder with all his weight…","The boulder rolls into the forest. The road is clear!"],openRock);
  else say(hn(),["The boulder is far too heavy for me. Perhaps the lumberjack nearby could help?"]);
}

function startDamRemoval(){sfx.crash();S.f.damDown=true;damAnim={t:0,done:0};save();updateHud();}
function applyWorldState(){
  if(S.f.rockMoved)world[SPOTS.rock[1]][SPOTS.rock[0]]=RO;
  if(S.f.damDown)world.damOrig.forEach(([x,y,o])=>world[y][x]=o);
}

AREAS.jukonen={id:'jukonen',name:'Pattoo',w:64,h:48,build:buildJukonen,
  buildings:J_BUILDINGS,spots:J_SPOTS,npcs:J_NPCS,items:J_ITEMS,stations:J_STATIONS,apply:applyWorldState};
