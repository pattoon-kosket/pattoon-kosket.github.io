'use strict';
/* Väittely turbiinihuoneessa: PKV:n hallitus ja toimitusjohtaja Osinkonen.
   Osinkonen hyökkää iskulauseilla, ja pelaaja vastaa faktakorteilla ja laskuilla.
   Voitto: hallitus hyväksyy kaupan, ja insinööri saa luvan purkaa padon. */

MINIGAMES.vaittely={
  title:"Turbine hall: the PKV board",
  wrongCard:"“What does that have to do with the matter?” asks the chairman of the board. Osinkonen sighs with relief.",
  rounds:[
    {speaker:NAMES.osinkonen,
     text:"The dividends! If the station is sold, the towns that own us will lose their dividends. Think of the towns!",
     answerCard:['siirto','v16'],
     win:"“The dividends are paid out of transmission, and they haven't been raised in over ten years.” A board member leafs through the accounts. “This is correct, Voitto.”",
     wrong:{
       taimen:"“Trout own no shares,” chuckles Osinkonen.",
       teho:"“A small station, a great significance!” cries Osinkonen. The board nods, just in case.",
       tiedote:"“The fishway has nothing to do with dividends,” says Osinkonen. And for once he is right.",
       myllykirje:"“Party politics have no place on this board,” says Osinkonen. “We are talking about dividends now. Save the letter for later.”",
     }},
    {speaker:NAMES.osinkonen,
     text:"Supply security! Finland's competitiveness! Every kilowatt is the backbone of the nation!",
     answerCard:['teho','huolto'],
     winBy:{huolto:"“The station was dark for the whole of the stormy evening, and nobody noticed a thing,” says the youngest member of the board. “Supply security won't collapse over this.”"},
     win:"“Well under a thousandth of Finland's electricity,” reckons the youngest member of the board. “Supply security won't collapse over this.”",
     wrong:{
       siirto:"“We've already done dividends. Now we're talking about supply security!” Osinkonen wipes his forehead.",
       v16:"“We've already done dividends. Now we're talking about supply security!”",
       myllykirje:"“Letters don't generate electricity,” says Osinkonen. The board agrees.",
     }},
    {speaker:NAMES.osinkonen,
     text:"And the fish are taken care of! We have the Mutalampi fishway. According to our press release it works splendidly.",
     answerCard:'tiedote',
     win:"“Fish don't read press releases.” The board looks at pictures of the pond: warm, brown and without oxygen. One of the members coughs.",
     wrong:{
       taimen:"“That is exactly why we built the fishway!” smiles Osinkonen. “A luxury pond for an endangered fish.”",
       myllykirje:"“Fish don't read letters either,” says Osinkonen. For once he is right.",
     }},
    {speaker:"Chairman of the board",
     text:"The CEO says that the company is being pressured, and that nobody really wants the dam gone. Do you have evidence to the contrary?",
     options:()=>[
       {label:"The trout wants it gone",ok:false,reply:"“The trout has not been invited to this meeting,” says the chairman drily."},
       {label:`Public support is ${S.support}%, and Pieleksa has come round`,ok:true,reply:"“Even Pieleksa?” The chairman turns to Osinkonen. “You told us the towns were on our side.”"},
       {label:"The monasteries are praying for it",ok:false,reply:"“Prayers don't show in the accounts,” the chairman remarks."},
     ].concat(hasCard('myllykirje')?[{label:"✉️ Show the MP's letter: “Who was pressuring whom?”",ok:true,strong:true,
       reply:"The chairman reads the letter aloud: “You make up your own minds, as long as you decide what it says here. – Ylipaimen, Member of Parliament.” He lays it on the table. “Who was pressuring whom?” Osinkonen studies the ceiling."}]:[])},
    {speaker:NAMES.osinkonen,
     text:"But the station is worth over 80 million! The state's 40 million is an insult!",
     options:[
       {label:"True, 80 million is more",ok:false,reply:"“Thank you,” says Osinkonen and straightens his tie."},
       {label:"Show us the calculations.",ok:true,reply:"Silence. Osinkonen opens his briefcase, closes it and opens it again. A drop of sweat falls on the table. “The calculations are… in safe keeping. For reasons of supply security.”"},
       {label:"Let's ask for 80 million, then",ok:false,reply:"“Exactly!” Osinkonen brightens. The board looks confused."},
     ]},
  ],
  drawScene:drawTurbineScene,
  onEnd(result){
    if(result==='fail')return say(NAMES.osinkonen,["The coffee has run out and the meeting is over. Supply security wins today!","You are welcome back when your facts are in better order."]);
    S.f.lupa=true;S.f.vaittely=true;
    const gain=addSupport((result==='win'?5:2)+(S.f.kirjeHallitus?3:0));
    say("Chairman of the board",[
      "The board has voted. Pihi-Karjalan Voima will sell the Pattoo power station to the state, and the dam will come down.",
      [NAMES.osinkonen,"Supply secur… yes. The company has always supported the welfare of fish. I'll put out a press release."],
      "The engineer gets her demolition permit. You still need the tools.",
    ],()=>{toast(`📋 The board approved the sale! Demolition permit granted · ${gain}`);setTimeout(()=>showPaper('act2'),1200);});
  },
};

// Turbiinihuone: iso turbiini, hallituksen pöytä ja hikoileva toimitusjohtaja
function drawTurbineScene(cv){
  const c=cv.getContext('2d');c.setTransform(4,0,0,4,0,0);c.imageSmoothingEnabled=false;
  const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  R(0,0,80,30,'#9aa3a8');R(0,22,80,8,'#5b6166');[8,24,40,56,72].forEach(x=>R(x,0,1,22,'#8a9297'));  // seinä ja lattia
  R(2,6,20,16,'#3f6a8a');R(4,8,16,12,'#5a8aaa');R(10,4,4,3,'#c0c6ca');R(8,12,8,4,'#d6503a');      // turbiini
  c.fillStyle='#2a2418';c.font='bold 3px sans-serif';c.textAlign='center';c.fillText("SUPPLY SECURITY!",51,6);
  R(36,8,30,1,'#2a2418');
  const board=[['#8a8a8a','#2a2d3a'],['#e6e6e6','#3a3a4a'],['#3a2a1a','#4a2a3a']];
  board.forEach(([hair,coat],i)=>{const x=30+i*12;
    R(x,13,7,7,coat);R(x+1,8,5,5,'#f0c8a0');R(x+1,7,5,2,hair);R(x+2,10,1,1,'#222');R(x+4,10,1,1,'#222');});
  // Osinkonen solmiossa, hiki valuu
  const x=67;R(x,12,8,8,'#4a4f57');R(x+3,13,2,6,'#c0392b');R(x+1,6,6,6,'#f3c2a0');R(x+1,5,6,2,'#2a2a2a');
  R(x+2,8,1,1,'#222');R(x+5,8,1,1,'#222');R(x+7,7,1,2,'#8fd0ff');R(x,9,1,2,'#8fd0ff');
  R(26,18,52,4,'#6b4a2a');R(26,18,52,1,'#8a6239');            // pöytä
  [34,46,58].forEach(x=>{R(x,16,3,2,'#f3efe4');R(x+3,16,1,1,'#f3efe4');});
  R(70,16,6,2,'#2a2418');                                     // salkku
}
