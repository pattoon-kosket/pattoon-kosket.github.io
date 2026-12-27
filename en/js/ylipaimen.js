'use strict';
/* Kansanedustaja Ylipaimen ja myllykirje.

   Ylipaimen on Apilapuolueen kansanedustaja Ilottomantsista. Ilottomantsin valtuusto ei ota kantaa,
   mutta sen oma kansanedustaja lähettää myllykirjeitä muiden kuntien puoluetovereille.
   Linja: Ylipaimenen teot perustuvat julkisesti uutisoituun (kirje), ja niitä liioitellaan
   selvästi vitsiksi. Uusia tekoja, jotka voisi luulla todeksi, ei keksitä.

   - Ylipaimen seisoo Pieleksan torilla.
   - Kun Pieleksa on kääntynyt, valtuuston puheenjohtaja antaa pelaajalle myllykirjeen.
   - Kirjeen voi lukea uudelleen napauttamalla ✉️-kuvaketta.
   - Väittelyssä kirje on vahvin vastaus väitteeseen "Meitä painostetaan!": "Kuka tässä painosti ketä?"
   - Väittelyn jälkeen Karjalan Kaiku julkaisee etusivun "Paimenkirje paljastui – lauma eksyi". */

const YP_INTRO="Ylipaimen, Member of Parliament, from Ilottomantsi.";

LOOKS.ylipaimen={robe:'#2a3a2e',hat:'hair',hatC:'#b8b8b8',pin:true};
NAMES.ylipaimen="Ylipaimen MP";
P_SPOTS.ylipaimen=[13,15];

P_NPCS.push({id:'ylipaimen',look:LOOKS.ylipaimen,dir:'down',important:()=>false,talk:()=>{
  const f=S.f;
  if(f.damDown)return say(NAMES.ylipaimen,[YP_INTRO,"I have always been on the side of the rapids."]);
  if(f.paper_act2)return say(NAMES.ylipaimen,[YP_INTRO,
    "There was a story about my letter in the paper. It was a general reminder. To private individuals.",
    [hn(),"What does the Ilottomantsi council think of the letter?"],
    "The Ilottomantsi council takes no position on my letters. Nor on whether it will take a position."]);
  if(f.myllykirje)return say(NAMES.ylipaimen,[YP_INTRO,
    "I heard that Pieleksa came round. The flock didn't read the letter to the end.",
    "That letter was… confidential. Who has it now?",
    [hn(),"It's in safe keeping."],
    "Good. Safe keeping is a good place. Safe keeping is better than on the table."]);
  say(NAMES.ylipaimen,[YP_INTRO+" Good afternoon.",
    [hn(),"What does Ilottomantsi think about selling the power station?"],
    "The Ilottomantsi council takes no position. That is our line, and we do not budge from it.",
    "But here in Pieleksa the clover brothers and sisters need a little guidance. I sent them a small letter. Just as a reminder.",
    [hn(),"What does the letter say?"],
    "I can't tell you. It is confidential. But it does say so in the letter."]);
}});

/* ---------------- Myllykirje ---------------- */
CARDS.myllykirje={title:"The MP's letter: “as long as you decide what it says here”",from:"Ylipaimen MP"};

function giveLetter(){
  if(S.f.myllykirje)return;
  say(NAMES.puheenjohtaja,[
    "One more thing. This letter came before the meeting from Ylipaimen MP, of Ilottomantsi. To all clover brothers and sisters.",
    "The council just decided the exact opposite of what the letter says, so I don't know what use it is any more. You take it.",
  ],()=>{S.f.myllykirje=true;giveCard('myllykirje',true);toast("✉️ You got the MP's letter and a fact card");setTimeout(openLetter,700);});
}

let letterOpen=false;
function openLetter(){
  if(!S||!S.f.myllykirje||letterOpen)return;
  letterOpen=true;sfx.paper();drawStamp($('lStamp'));
  $('letter').style.display='flex';$('controls').style.opacity='0';
}
function closeLetter(){
  if(!letterOpen)return;
  letterOpen=false;$('letter').style.display='none';$('controls').style.opacity='1';
  if(!S.f.letterRead){S.f.letterRead=true;setTimeout(()=>say(hn(),["“You make up your own minds, as long as you decide what it says here.”","This could come in handy if anyone still claims that he is the one being pressured."]),300);}
}
$('lBtn').addEventListener('click',closeLetter);
$('inv').addEventListener('pointerdown',e=>{if(S&&S.f.myllykirje&&!dlg&&!uiBlocked()){e.preventDefault();e.stopPropagation();openLetter();}});

// Kolmiapilaleima: vihreä musterengas ja kolme pyöreää lehteä
function drawStamp(cv){
  const c=cv.getContext('2d'),s=cv.width/2;
  c.clearRect(0,0,cv.width,cv.height);
  c.save();c.translate(s,s);c.rotate(-0.25);
  c.strokeStyle='rgba(47,122,54,.85)';c.lineWidth=3;c.beginPath();c.arc(0,0,s-4,0,7);c.stroke();
  c.lineWidth=1.2;c.beginPath();c.arc(0,0,s-9,0,7);c.stroke();
  c.fillStyle='rgba(47,122,54,.85)';
  [[0,-11],[-10,4],[10,4]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,8.5,0,7);c.fill();});
  c.fillRect(-1.5,6,3,16);
  c.font='bold 7px Georgia,serif';c.textAlign='center';c.fillText("CLOVER PARTY",0,s-13);
  c.restore();
}

/* ---------------- Karjalan Kaiku: näytöksen 2 jälkeen ---------------- */
PAPERS.act2=()=>({
  date:"Pattoo · August · Price €3",
  kicker:"Clover Party",
  head:"Pastoral letter leaked – the flock strayed",
  lead:"Ylipaimen, MP from Ilottomantsi, sent the clover brothers and sisters in the other towns a letter telling them how to decide on the sale of the Pattoo power station. The flock voted otherwise.",
  body:[
    "“You make up your own minds, as long as you decide what it says here,” the letter reads. It is signed “Ylipaimen, Member of Parliament”.",
    "The Ilottomantsi council takes no position on the sale of the station. Its own MP, however, has taken a position on behalf of several other towns.",
    S.f.kirjeHallitus
      ?"The letter was also read aloud to the board of Pihi-Karjalan Voima, when CEO Voitto Osinkonen complained that the company was being pressured. “Who was pressuring whom?” asked the chairman. Osinkonen studied the ceiling."
      :"Voitto Osinkonen, CEO of Pihi-Karjalan Voima, complained at the board meeting that the company is being pressured. About the letter he said nothing.",
    "Ylipaimen did not answer our calls. The Ilottomantsi council takes no position on whether it will take a position on the letter.",
  ],
  side:{title:"Board approves the sale",
    text:"Pihi-Karjalan Voima is selling the Pattoo power station to the state, and the dam will come down. The engineer is only waiting for tools."},
  brief:S.f.rauno?{title:"Whisky tasting averts explosion",
    text:"A local man, Raju-Rauno, was going to speed up the removal of the dam with dynamite. The brothers of Valumo offered him a 12-year-old Koskenkuohu, and Rauno slept the night on top of the crate. The crate is now somewhere safe."}
   :{title:`Support is now ${S.support}%`,
    text:"Kanto-Kustaa, district boss of the Clover Party, says he has never read a single letter. “This is how it has always been done.”"},
  ads:["VALUMO SINGLE MALT – no blend.","TUIKKULA CANDLES – bright enough for even the small print."],
  pic:'kirje',
});
// Kuva: kirje pöydällä kolmiapilaleimalla, ja lammaslauma lähtee väärään suuntaan
const PIX_SHEEP=['.www.','wwwwk','wwwww','.k.k.'];
PAPER_PICS.kirje=(c,R)=>{
  R(0,0,80,35,'#cfd8d6');R(0,22,80,13,'#8fae6a');                       // taivas ja niitty
  for(let x=0;x<80;x+=4){const h=3+((x*7)%5);R(x+1,22-h,2,h,'#41563f');}
  R(4,6,30,26,'#f1e6c8');R(4,6,30,1,'#d9c89c');R(33,6,1,26,'#c9b88c');  // pergamentti
  for(let y=10;y<26;y+=3)R(8,y,20+((y*3)%6),1,'#8a7a5a');               // tekstirivit
  R(23,26,8,4,'#5a4a3a');                                              // allekirjoitus
  [[25,9],[23,12],[27,12]].forEach(([x,y])=>R(x,y,3,3,'#3fae4a'));R(26,14,1,3,'#2f7a36');  // kolmiapilaleima
  // lauma eksyy: lampaat kulkevat poispäin kirjeestä
  [[44,25],[52,27],[60,24],[67,28],[73,25]].forEach(([x,y])=>pix(c,PIX_SHEEP,x,y,{w:'#f3efe4',k:'#2a2418'}));
  R(41,16,1,10,'#6b4a2a');R(40,15,3,2,'#6b4a2a');                     // paimenen sauva jäi maahan
};
