'use strict';
/* Pieleksan valtuuston kokous: laskupeli osingoista.
   Väite: "Osinkomme tulevat voimalasta!" Pelaaja näyttää faktakorteilla ja laskuilla,
   että osingot tulevat sähkönsiirrosta ja ettei pieni voimala ole huoltovarmuuden kannalta tärkeä. */

MINIGAMES.pieleksa={
  title:"Pieleksa council meeting",
  wrongCard:"“What does that have to do with dividends?” asks the chair. Coffee is consumed.",
  rounds:[
    {speaker:"Chair of the council",
     text:"Pieleksa gets half a million euros a year in dividends. That money comes from the Pattoo power station! Prove otherwise, if you can.",
     answerCard:'siirto',
     win:"Councillor Ahonen's coffee cup stops halfway. “Transmission? You mean the grid that brings electricity to our homes?”",
     wrong:{
       taimen:"“Trout pay no dividends,” snorts the chair. Coffee is consumed.",
       teho:"“A small power station and a big dividend. That proves the station is efficient!” The council nods contentedly.",
       v16:"“The dividends haven't gone up? That doesn't tell us where they come from.”",
     }},
    {speaker:"Councillor Ahonen",
     text:"Very well. If the dividends are paid out of transmission and the company sells only the Pattoo power station, how much of Pieleksa's €500,000 disappears?",
     options:[
       {label:'€500,000 – all of it',ok:false,reply:"“All of it? But the company keeps the grid,” someone points out from the back row."},
       {label:'€250,000 – half of it',ok:false,reply:"“Half? Where did you get half from?” The chair asks for more coffee."},
       {label:"Next to nothing – the company keeps the grid",ok:true,reply:"“The company keeps the grid, and it earns the same as before,” Ahonen reckons aloud. “And we'd get the price of the station on top.”"},
     ]},
    {speaker:"Councillor Kärkkäinen",
     text:"But the dividends have grown every year! Without the power station, growth will stop!",
     answerCard:'v16',
     win:"“The same dividend for over ten years…” Kärkkäinen leafs through old minutes. “It's true. Why did nobody tell us?”",
     wrong:{
       siirto:"“We know, they come from transmission. But what about growth?” asks Kärkkäinen.",
       teho:"“Even a small power station can grow!” Kärkkäinen insists.",
     }},
    {speaker:"Chair of the council",
     text:"What about supply security? CEO Osinkonen says that without the Pattoo station the lights go out! The station produces well under 0.1% of Finland's electricity. How many stations like it would it take to make even one per cent?",
     options:[
       {label:"Two or three",ok:false,reply:"“Two or three? Count again,” says the youngest member of the council, pulling out a calculator."},
       {label:"Dozens",ok:true,reply:"“Dozens of Pattoos for one per cent,” the chair repeats quietly. “Perhaps the lights won't go out after all.”"},
       {label:"One is enough",ok:false,reply:"“One? Then Pattoo would produce a whole per cent, and it certainly doesn't.” Coffee is consumed."},
     ]},
  ],
  drawScene:drawCouncilScene,
  onEnd(result){
    if(result==='fail')return say(NAMES.puheenjohtaja,["The coffee ran out and the council went home. Come back when you've thought things through."]);
    S.turned.pieleksa=true;
    const gain=result==='win'?5:2;
    const msg=`🏛️ Pieleksa changed its mind! · ${addSupport(gain)}`;
    say(NAMES.puheenjohtaja,[
      result==='win'?"The council has voted. Pieleksa supports the sale of the power station!":"All right, let's vote. Pieleksa supports the sale of the power station! I think.",
      "And if anyone asks, I've supported it from the very beginning.",
    ],()=>{toast(msg);setTimeout(()=>showPaper('pieleksa',giveLetter),900);});
  },
};

// Kokoushuone: pitkä pöytä, valtuutetut, kahvikupit ja seinällä kolmiapilataulu
function drawCouncilScene(cv){
  const c=cv.getContext('2d');c.setTransform(4,0,0,4,0,0);c.imageSmoothingEnabled=false;
  const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  R(0,0,80,30,'#d9cfb4');R(0,22,80,8,'#8a6a45');                 // seinä ja lattia
  R(6,3,14,9,'#9cc0d6');R(12,3,1,9,'#6b5a3a');R(6,7,14,1,'#6b5a3a');   // ikkuna
  R(34,3,12,10,'#6b4a2a');R(35,4,10,8,'#efe5c8');                // taulu
  R(40,8,1,4,'#2f7a36');                                                    // kolmiapila: varsi ja kolme pyöreää lehteä
  [[39,4],[36,7],[42,7]].forEach(([x,y])=>{R(x,y,3,3,'#3fae4a');[[0,0],[2,0],[0,2],[2,2]].forEach(([dx,dy])=>R(x+dx,y+dy,1,1,'#5cc466'));});
  R(54,3,22,6,'#efe5c8');c.fillStyle='#2a2418';c.font='bold 3px sans-serif';c.textAlign='center';c.fillText("AGENDA",65,7);
  const heads=[['#3a2a1a','#2a2d3a'],['#8a8a8a','#2a2d3a'],['#c98a3a','#7a3a3a'],['#e6e6e6','#3a5a8a'],['#5b4230','#4a6a3a']];
  heads.forEach(([hair,coat],i)=>{if(i===2)return;                // keskipaikka jätetään tyhjäksi, jotta apilataulu näkyy
    const x=10+i*14;
    R(x,13,7,7,coat);R(x+1,8,5,5,'#f0c8a0');R(x+1,7,5,2,hair);R(x+2,10,1,1,'#222');R(x+4,10,1,1,'#222');
    if(i===1)R(x+2,14,2,2,'#3fae4a');                            // puheenjohtajan pinssi
  });
  R(4,18,72,4,'#6b4a2a');R(4,18,72,1,'#8a6239');                 // pöytä
  [12,26,40,54,68].forEach(x=>{R(x,16,3,2,'#f3efe4');R(x+3,16,1,1,'#f3efe4');});  // kahvikupit
  R(75,12,5,6,'#333');R(76,10,3,2,'#555');R(76,13,3,3,'#a0522d');   // kahvinkeitin pöydän päässä
}

// Karjalan Kaiun etusivu, kun Pieleksa kääntyy
PAPERS.pieleksa=()=>({
  date:"Pieleksa · July · Price €3",
  kicker:"Tour of the towns",
  head:"Pieleksa changes its mind: “The dividends come from the grid after all”",
  lead:"The Pieleksa council now supports selling the Pattoo power station. What tipped the scales were the facts brought by the monastery folk, and four pots of coffee. The chair of the council says she knew it all along.",
  body:[
    "“The dividends are paid out of transmission, and the company keeps the grid. That much is obvious,” says the chair.",
    "Voitto Osinkonen, CEO of Pihi-Karjalan Voima, declined to comment. He says the calculations still exist, but showing them would endanger supply security.",
    "The tour continues. Next in line are the towns whose bus service has been cancelled to save money.",
  ],
  side:{title:`Support is now ${S.support}%`,
    text:"Pieleksa's change of mind raised public support. Kanto-Kustaa, district boss of the Clover Party, handed out clover badges in the market square, but nobody took one."},
  brief:{title:"Coffee machine repaired",
    text:"The town hall coffee machine has finally been repaired. The repair cost more than a new machine."},
  ads:["VALUMO SINGLE MALT – KOSKENKUOHU, AGED 12. The special bottle for important tastings.","TUIKKULA HERBAL TEA – calms even the fiercest meeting."],
  pic:'pieleksa',
});
PAPER_PICS.pieleksa=(c,R)=>{
  R(0,0,80,35,'#cfd8d6');R(0,26,80,9,'#b89d6c');
  R(18,10,40,16,'#e8d9b5');R(15,6,46,5,'#8a3b2e');R(15,8,46,1,'#6a2b20');   // kunnantalo
  R(35,16,6,10,'#3b2a1c');[21,27,46,52].forEach(x=>R(x,13,4,4,'#f7e7a1'));
  R(64,4,1,22,'#6b6f73');R(65,4,9,6,'#3f9a4a');                          // vihreä lippu salossa
  R(6,24,8,7,'#333');R(7,22,6,2,'#555');R(8,26,4,3,'#a0522d');          // kahvinkeitin
  [[9,19],[11,17],[8,15]].forEach(([x,y])=>R(x,y,1,2,'#eef2ef'));         // höyry
  pix(c,PIX_MONK,26,23,{k:'#1d1d22',f:'#f0c8a0'});pix(c,PIX_NUN,31,23,{k:'#1d1d22',f:'#f0c8a0'});
};
