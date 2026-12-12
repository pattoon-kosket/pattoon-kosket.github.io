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

const YP_INTRO='Kansanedustaja Ylipaimen, Ilottomantsista.';

LOOKS.ylipaimen={robe:'#2a3a2e',hat:'hair',hatC:'#b8b8b8',pin:true};
NAMES.ylipaimen='Kansanedustaja Ylipaimen';
P_SPOTS.ylipaimen=[13,15];

P_NPCS.push({id:'ylipaimen',look:LOOKS.ylipaimen,dir:'down',important:()=>false,talk:()=>{
  const f=S.f;
  if(f.damDown)return say(NAMES.ylipaimen,[YP_INTRO,'Olen aina ollut koskien puolella.']);
  if(f.paper_act2)return say(NAMES.ylipaimen,[YP_INTRO,
    'Lehdessä oli juttu minun kirjeestäni. Se oli yleinen muistutus. Yksityisille ihmisille.',
    [hn(),'Mitä mieltä Ilottomantsin valtuusto on kirjeestä?'],
    'Ilottomantsin valtuusto ei ota kantaa minun kirjeisiini. Eikä siihen, ottaako se kantaa.']);
  if(f.myllykirje)return say(NAMES.ylipaimen,[YP_INTRO,
    'Kuulin, että Pieleksa kääntyi. Lauma ei lukenut kirjettä loppuun asti.',
    'Se kirje oli… luottamuksellinen. Kenellä se on nyt?',
    [hn(),'Tallessa.'],
    'Hyvä. Tallessa on hyvä paikka. Tallessa on parempi kuin pöydällä.']);
  say(NAMES.ylipaimen,[YP_INTRO+' Päivää.',
    [hn(),'Mitä mieltä Ilottomantsi on voimalan myynnistä?'],
    'Ilottomantsin valtuusto ei ota kantaa. Se on meidän linjamme, ja siitä emme jousta.',
    'Mutta täällä Pieleksassa apilaveljet ja -sisaret tarvitsevat vähän ohjausta. Lähetin heille pienen kirjeen. Ihan vain muistin tueksi.',
    [hn(),'Mitä kirjeessä lukee?'],
    'Sitä en voi kertoa. Se on luottamuksellinen. Mutta kirjeessä se kyllä lukee.']);
}});

/* ---------------- Myllykirje ---------------- */
CARDS.myllykirje={title:'Myllykirje: ”kunhan päätätte niin kuin tässä lukee”',from:'Kansanedustaja Ylipaimen'};

function giveLetter(){
  if(S.f.myllykirje)return;
  say(NAMES.puheenjohtaja,[
    'Vielä yksi asia. Tämä kirje tuli ennen kokousta kansanedustaja Ylipaimenelta, Ilottomantsista. Kaikille apilaveljille ja -sisarille.',
    'Valtuusto päätti juuri päinvastoin kuin kirjeessä lukee, joten en tiedä, mitä sillä enää tekee. Ota sinä.',
  ],()=>{S.f.myllykirje=true;giveCard('myllykirje',true);toast('✉️ Sait myllykirjeen ja faktakortin');setTimeout(openLetter,700);});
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
  if(!S.f.letterRead){S.f.letterRead=true;setTimeout(()=>say(hn(),['”Te päätätte omasta päästänne, kunhan päätätte niin kuin tässä lukee.”','Tästä voi olla hyötyä, jos joku vielä väittää, että häntä painostetaan.']),300);}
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
  c.font='bold 7px Georgia,serif';c.textAlign='center';c.fillText('APILAPUOLUE',0,s-13);
  c.restore();
}

/* ---------------- Karjalan Kaiku: näytöksen 2 jälkeen ---------------- */
PAPERS.act2=()=>({
  date:'Pattoo · Elokuu · Irtonumero 3 €',
  kicker:'Apilapuolue',
  head:'Paimenkirje paljastui – lauma eksyi',
  lead:'Ilottomantsilainen kansanedustaja Ylipaimen lähetti muiden kuntien apilaveljille ja -sisarille kirjeen, jossa neuvottiin, miten Pattoon voimalan myynnistä päätetään. Lauma äänesti toisin.',
  body:[
    '– Te päätätte omasta päästänne, kunhan päätätte niin kuin tässä lukee, kirjeessä sanotaan. Allekirjoituksena on ”Ylipaimen, kansanedustaja”.',
    'Ilottomantsin valtuusto ei ota kantaa voimalan myyntiin. Sen oma kansanedustaja on kuitenkin ottanut kantaa usean muun kunnan puolesta.',
    S.f.kirjeHallitus
      ?'Kirje luettiin ääneen myös Pihi-Karjalan Voiman hallituksessa, kun toimitusjohtaja Voitto Osinkonen valitti, että yhtiötä painostetaan. – Kuka tässä painosti ketä? hallituksen puheenjohtaja kysyi. Osinkonen tutki kattoa.'
      :'Pihi-Karjalan Voiman toimitusjohtaja Voitto Osinkonen valitti hallituksen kokouksessa, että yhtiötä painostetaan. Kirjeestä hän ei sanonut mitään.',
    'Ylipaimen ei vastannut toimituksen soittoihin. Ilottomantsin valtuusto ei ota kantaa siihen, ottaako se kantaa kirjeeseen.',
  ],
  side:{title:'Hallitus hyväksyi kaupan',
    text:'Pihi-Karjalan Voima myy Pattoon voimalan valtiolle, ja pato puretaan. Insinööri odottaa enää työkaluja.'},
  brief:S.f.rauno?{title:'Räjähdys vältettiin maistajaisilla',
    text:'Paikallinen Raju-Rauno aikoi nopeuttaa padon purkua dynamiitilla. Valumon veljet tarjosivat hänelle Koskenkuohu 12 v:tä, ja Rauno nukkui yön dynamiittilaatikon päällä. Laatikko on nyt turvassa.'}
   :{title:`Kannatus nyt ${S.support} %`,
    text:'Apilapuolueen piiripomo Kanto-Kustaa kertoo, ettei ole koskaan lukenut yhtään kirjettä. – Näin on aina tehty.'},
  ads:['VALUMON SINGLE MALT – ei mikään sekoitus.','TUIKKULAN TUOHUKSET – riittävät pienenkin präntin lukemiseen.'],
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
