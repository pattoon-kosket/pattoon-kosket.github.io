'use strict';
/* Väittely turbiinihuoneessa: PKV:n hallitus ja toimitusjohtaja Osinkonen.
   Osinkonen hyökkää iskulauseilla, ja pelaaja vastaa faktakorteilla ja laskuilla.
   Voitto: hallitus hyväksyy kaupan, ja insinööri saa luvan purkaa padon. */

MINIGAMES.vaittely={
  title:'Turbiinihuone: PKV:n hallitus',
  wrongCard:'– Mitä tällä on tekemistä asian kanssa? hallituksen puheenjohtaja kysyy. Osinkonen huokaisee helpottuneena.',
  rounds:[
    {speaker:NAMES.osinkonen,
     text:'Osingot! Jos voimala myydään, omistajakunnat menettävät osinkonsa. Ajatelkaa kuntia!',
     answerCard:['siirto','v16'],
     win:'– Osingot maksetaan sähkönsiirrosta, eikä niitä ole korotettu yli kymmeneen vuoteen. Hallituksen jäsen selaa tilinpäätöstä. – Tämä pitää paikkansa, Voitto.',
     wrong:{
       taimen:'– Taimen ei omista osakkeita, Osinkonen naurahtaa.',
       teho:'– Pieni voimala, iso merkitys! Osinkonen huudahtaa. Hallitus nyökkää varmuuden vuoksi.',
       tiedote:'– Kalatie ei liity osinkoihin, Osinkonen sanoo. Ja tällä kertaa hän on oikeassa.',
       myllykirje:'– Puoluepolitiikka ei kuulu hallitukseen, Osinkonen sanoo. – Osingoista puhutaan nyt. Säästä kirje myöhemmäksi.',
     }},
    {speaker:NAMES.osinkonen,
     text:'Huoltovarmuus! Suomen kilpailukyky! Jokainen kilowatti on kansakunnan selkäranka!',
     answerCard:['teho','huolto'],
     winBy:{huolto:'– Voimala oli pimeänä koko ukkosillan, eikä kukaan huomannut mitään, hallituksen nuorin jäsen sanoo. – Ei se huoltovarmuus tähän kaadu.'},
     win:'– Reilusti alle promille Suomen sähköstä, hallituksen nuorin jäsen laskee. – Ei se huoltovarmuus tähän kaadu.',
     wrong:{
       siirto:'– Osingoista puhuttiin jo. Nyt puhutaan huoltovarmuudesta! Osinkonen pyyhkii otsaansa.',
       v16:'– Osingoista puhuttiin jo. Nyt puhutaan huoltovarmuudesta!',
       myllykirje:'– Kirjeet eivät tuota sähköä, Osinkonen sanoo. Hallitus on samaa mieltä.',
     }},
    {speaker:NAMES.osinkonen,
     text:'Ja kaloista on huolehdittu! Meillähän on Mutalampi-kalatie. Tiedotteemme mukaan se toimii erinomaisesti.',
     answerCard:'tiedote',
     win:'– Kalat eivät lue tiedotteita. Hallitus katsoo kuvia lammesta: lämmin, ruskea ja hapeton. Joku hallituksen jäsenistä yskäisee.',
     wrong:{
       taimen:'– Juuri siksi teimme kalatien! Osinkonen hymyilee. – Uhanalaiselle kalalle luksuslampi.',
       myllykirje:'– Kalat eivät lue kirjeitäkään, Osinkonen sanoo. Tällä kertaa hän on oikeassa.',
     }},
    {speaker:'Hallituksen puheenjohtaja',
     text:'Toimitusjohtaja sanoo, että yhtiötä painostetaan ja ettei kukaan oikeasti halua padon purkua. Onko teillä näyttöä toisin?',
     options:()=>[
       {label:'Taimen haluaa',ok:false,reply:'– Taimenta ei ole kutsuttu tähän kokoukseen, puheenjohtaja sanoo kuivasti.'},
       {label:`Kansan kannatus on ${S.support} %, ja Pieleksa kääntyi`,ok:true,reply:'– Pieleksakin? Hallituksen puheenjohtaja kääntyy Osinkosen puoleen. – Sinähän sanoit, että omistajakunnat ovat meidän puolellamme.'},
       {label:'Luostarit rukoilevat asian puolesta',ok:false,reply:'– Rukoukset eivät näy tilinpäätöksessä, puheenjohtaja huomauttaa.'},
     ].concat(hasCard('myllykirje')?[{label:'✉️ Näytä myllykirje: ”Kuka tässä painosti ketä?”',ok:true,strong:true,
       reply:'Hallituksen puheenjohtaja lukee kirjeen ääneen: ”Te päätätte omasta päästänne, kunhan päätätte niin kuin tässä lukee. – Ylipaimen, kansanedustaja.” Hän laskee kirjeen pöydälle. – Kuka tässä painosti ketä? Osinkonen tutkii kattoa.'}]:[])},
    {speaker:NAMES.osinkonen,
     text:'Mutta voimalan arvo on yli 80 miljoonaa! Valtion 40 miljoonaa on pilkkahinta!',
     options:[
       {label:'Totta, 80 miljoonaa on enemmän',ok:false,reply:'– Kiitos, Osinkonen sanoo ja oikaisee solmionsa.'},
       {label:'Näyttäkää laskelma.',ok:true,reply:'Hiljaisuus. Osinkonen avaa salkkunsa, sulkee sen ja avaa uudestaan. Hikipisara putoaa pöydälle. – Laskelma on… tallessa. Huoltovarmuussyistä.'},
       {label:'Sitten pyydetään 80 miljoonaa',ok:false,reply:'– Juuri niin! Osinkonen innostuu. Hallitus näyttää hämmentyneeltä.'},
     ]},
  ],
  drawScene:drawTurbineScene,
  onEnd(result){
    if(result==='fail')return say(NAMES.osinkonen,['Kahvit loppuivat, ja kokous on päättynyt. Huoltovarmuus voitti tänään!','Tervetuloa uudestaan, kun faktanne ovat paremmassa järjestyksessä.']);
    S.f.lupa=true;S.f.vaittely=true;
    const gain=addSupport((result==='win'?5:2)+(S.f.kirjeHallitus?3:0));
    say('Hallituksen puheenjohtaja',[
      'Hallitus on äänestänyt. Pihi-Karjalan Voima myy Pattoon voimalan valtiolle, ja pato puretaan.',
      [NAMES.osinkonen,'Huoltovar… niin. Yhtiö on aina tukenut kalojen hyvinvointia. Laitan siitä tiedotteen.'],
      'Insinööri saa purkuluvan. Tarvitsette vielä työkalut.',
    ],()=>{toast(`📋 Hallitus hyväksyi kaupan! Purkulupa myönnetty · ${gain}`);setTimeout(()=>showPaper('act2'),1200);});
  },
};

// Turbiinihuone: iso turbiini, hallituksen pöytä ja hikoileva toimitusjohtaja
function drawTurbineScene(cv){
  const c=cv.getContext('2d');c.setTransform(4,0,0,4,0,0);c.imageSmoothingEnabled=false;
  const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  R(0,0,80,30,'#9aa3a8');R(0,22,80,8,'#5b6166');[8,24,40,56,72].forEach(x=>R(x,0,1,22,'#8a9297'));  // seinä ja lattia
  R(2,6,20,16,'#3f6a8a');R(4,8,16,12,'#5a8aaa');R(10,4,4,3,'#c0c6ca');R(8,12,8,4,'#d6503a');      // turbiini
  c.fillStyle='#2a2418';c.font='bold 3px sans-serif';c.textAlign='center';c.fillText('HUOLTOVARMUUS!',51,6);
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
