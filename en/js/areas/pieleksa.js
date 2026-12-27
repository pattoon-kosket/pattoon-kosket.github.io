'use strict';
/* Pieleksa – kunta, jossa kaikki menee pieleen.
   Valtuuston ongelma: "Osinkomme! Puoli miljoonaa vuodessa!"
   Valtuuston kokous (laskupeli) on tiedostossa js/minigames/pieleksa.js. */

const P_BUILDINGS=[
  {x:14,y:6, w:7,h:3,style:'hall',   label:"Pieleksa town hall"},
  {x:28,y:6, w:4,h:2,style:'plant',  label:"PKV substation"},
  {x:25,y:11,w:3,h:2,style:'house',  label:"Market kiosk"},
  {x:4, y:10,w:3,h:2,style:'cottage',label:''},
  {x:7, y:22,w:3,h:2,style:'house',  label:''},
  {x:27,y:22,w:3,h:2,style:'cottage',label:''},
];
const P_SPOTS={
  bussi:[18,21], puheenjohtaja:[17,10], raili:[22,13], pertti:[9,15], jonna:[9,7], toimittaja:[26,15],
};

function buildPieleksa(){
  const w=36,h=26,rnd=mulberry32(4242);
  const m=Array.from({length:h},()=>new Array(w).fill(G));
  const inb=(x,y)=>x>=0&&y>=0&&x<w&&y<h;
  // Järvenranta pohjoisessa
  for(let x=0;x<w;x++){
    const shore=4+Math.round(Math.sin(x*0.5)*0.8);
    for(let y=0;y<shore;y++)m[y][x]=WA;
    m[shore][x]=SA;
  }
  // Puut ja kukat
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(m[y][x]===G){const r=rnd();if(r<0.1)m[y][x]=TR;else if(r<0.14)m[y][x]=FL;}
  const clear=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inb(x,y)&&(m[y][x]===TR||m[y][x]===FL))m[y][x]=G;};
  P_BUILDINGS.forEach(b=>clear(b.x-1,b.y-1,b.x+b.w,b.y+b.h));
  Object.values(P_SPOTS).forEach(([x,y])=>clear(x-1,y-1,x+1,y+1));
  clear(21,20,25,23);                                    // tervetulokyltin paikka
  // Tori ja tiet
  for(let y=10;y<=16;y++)for(let x=12;x<=23;x++)m[y][x]=RO;
  for(let x=1;x<w-1;x++)m[20][x]=RO;
  for(let y=9;y<=20;y++)m[y][17]=RO;
  // Reunat: metsää, paitsi järven puolella
  for(let x=0;x<w;x++)m[h-1][x]=TR;
  for(let y=0;y<h;y++){if(m[y][0]!==WA)m[y][0]=TR;if(m[y][w-1]!==WA)m[y][w-1]=TR;}
  P_BUILDINGS.forEach(b=>{for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)m[y][x]=BU;});
  return m;
}

// Tervetulokyltti, josta on pudonnut kirjain
function drawPieleksa(c){
  const x=22*T,y=22*T+6;
  c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x+2,y,60,4);
  c.fillStyle='#5a3d22';c.fillRect(x+6,y-30,4,30);c.fillRect(x+52,y-30,4,30);
  c.fillStyle='#2f6b3f';c.fillRect(x,y-44,62,24);
  c.strokeStyle='#e8e2c8';c.lineWidth=1.5;c.strokeRect(x+2,y-42,58,20);
  c.fillStyle='#f3efe4';c.textAlign='center';
  c.font='bold 7px sans-serif';c.fillText("WELCOME",x+31,y-34);
  c.font='bold 8px sans-serif';c.fillText("TO PI  LEKSA",x+31,y-25);
  c.save();c.translate(x+42,y+3);c.rotate(0.9);c.fillText('E',0,0);c.restore();
}

Object.assign(LOOKS,{
  puheenjohtaja:{robe:'#2a2d3a',hat:'hair',hatC:'#8a8a8a',pin:true},
  raili:        {robe:'#b0503a',hat:'scarf',hatC:'#3a6aa8'},
  pertti:       {robe:'#5a5a5a',hat:'cap',hatC:'#2a2a2a',beard:'#bbbbbb'},
  jonna:        {robe:'#3a8a5a',hat:'hair',hatC:'#7a3a1a'},
  toimittaja:   {robe:'#c9b38a',hat:'hair',hatC:'#2a2a2a'},
});
Object.assign(NAMES,{puheenjohtaja:"Chair of the council",raili:"Raili from the market",pertti:"Pertti the pensioner",jonna:"Jonna the entrepreneur",toimittaja:"Reporter from Karjalan Kaiku"});
CUSTOMERS.raili={wants:['viini','tee','tuohus'],greet:"Welcome to the Pieleksa market! The new paving has gone wrong twice already."};

const P_NPCS=[
  {id:'puheenjohtaja',important:()=>!S.f.pieleksaMet||(hasCard('siirto')&&!S.turned.pieleksa)||(S.turned.pieleksa&&!S.f.myllykirje),talk:()=>{
    if(S.turned.pieleksa&&!S.f.myllykirje)return giveLetter();
    if(S.turned.pieleksa)return say(NAMES.puheenjohtaja,["Pieleksa supports the sale. Of course. I said so from the very beginning."]);
    if(S.f.pieleksaMet&&!(hasCard('siirto')&&hasCard('v16')))return say(NAMES.puheenjohtaja,["I won't call a council meeting without evidence. There's a reporter from Karjalan Kaiku wandering around the market, try asking him."]);
    if(S.f.pieleksaMet)return choose(NAMES.puheenjohtaja,"The council is assembled and the coffee is ready. Shall we begin?",[
      {label:"🏛️ Start the council meeting",onPick:()=>startMinigame('pieleksa')},
      {label:"Not yet"},
    ]);
    say(NAMES.puheenjohtaja,[
      "Aha, monastery folk. Have you come about the sale of the power station?",
      [hn(),"The Pattoo rapids should be set free. The state will pay well for the power station."],
      "And Pieleksa loses its dividends! Half a million a year! That's what keeps this town on its feet.",
      [hn(),"Where do those dividends actually come from?"],
      "From the power station, of course. Or… from the company. Same thing. CEO Osinkonen said so, and he is an expert.",
      "The council won't change its mind without proper figures. Put the facts on the table and I'll call the council. The coffee is already made.",
    ],()=>{S.f.pieleksaMet=true;});
  }},
  {id:'raili',important:()=>false,talk:()=>sellTalk('raili')},
  {id:'toimittaja',important:()=>S.f.pieleksaMet&&!hasCard('siirto'),talk:()=>{
    if(hasCard('siirto')&&hasCard('v16'))return say(NAMES.toimittaja,[S.turned.pieleksa?"The Pieleksa story made the front page. Thanks for the tips!":"Do tell me how the meeting went. The story is already half written."]);
    say(NAMES.toimittaja,[
      "Karjalan Kaiku, good afternoon. I'm writing a story about Pieleksa's dividends.",
      [hn(),"The council thinks the dividends come from the Pattoo power station."],
      "I went through the company's accounts. The dividends are paid out of electricity transmission, that is, the grid. One small power station has next to nothing to do with them.",
      "And another thing: the dividend hasn't been raised in over ten years. Take these notes, you're welcome to use them.",
    ],()=>{giveCard('siirto',true);giveCard('v16',true);toast("🃏 You got 2 fact cards about dividends");});
  }},
  {id:'pertti',important:()=>false,talk:()=>say(NAMES.pertti,[
    "Everything goes wrong here. First the bank left, then the post office, and now they're after our dividends.",
    "But if someone showed me in black and white that the dividends come from the grid and not from that little power station, I would listen.",
  ])},
  {id:'jonna',important:()=>false,talk:()=>say(NAMES.jonna,[
    "If the Pattoo rapids are set free, I'll start a river tour company. Visiting anglers need guides!",
    "The council is afraid of change. They once laughed at Koli and Ruunaa too, and now those are the top sights in the province.",
  ])},
];
P_NPCS.forEach(n=>{n.look=LOOKS[n.id];n.dir='down';});

AREAS.pieleksa={id:'pieleksa',name:'Pieleksa',w:36,h:26,build:buildPieleksa,
  buildings:P_BUILDINGS,spots:P_SPOTS,npcs:P_NPCS,draw:drawPieleksa,
  objective:()=>{
    if(S.turned.pieleksa)return S.f.myllykirje?null:{t:"The chair of the council wants another word with you",g:'puheenjohtaja'};
    if(!S.f.pieleksaMet)return{t:"Talk to the chair of the Pieleksa council",g:'puheenjohtaja'};
    if(!hasCard('siirto'))return{t:"Where do the dividends come from? Ask the Karjalan Kaiku reporter in the market square",g:'toimittaja'};
    return{t:"Take the facts to the council meeting",g:'puheenjohtaja'};
  },
  arrive:()=>say(hn(),["Pieleksa. A letter falls off the welcome sign before the bus has even stopped."])};
