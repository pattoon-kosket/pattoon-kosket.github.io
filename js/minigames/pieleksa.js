'use strict';
/* Pieleksan valtuuston kokous: laskupeli osingoista.
   Väite: "Osinkomme tulevat voimalasta!" Pelaaja näyttää faktakorteilla ja laskuilla,
   että osingot tulevat sähkönsiirrosta ja ettei pieni voimala ole huoltovarmuuden kannalta tärkeä. */

MINIGAMES.pieleksa={
  title:'Pieleksan valtuuston kokous',
  wrongCard:'– Mitä tällä on tekemistä osinkojen kanssa? puheenjohtaja kysyy. Kahvia kuluu.',
  rounds:[
    {speaker:'Valtuuston puheenjohtaja',
     text:'Pieleksa saa osinkoa puoli miljoonaa euroa vuodessa. Ne rahat tulevat Pattoon voimalasta! Todista muuta, jos osaat.',
     answerCard:'siirto',
     win:'Valtuutettu Ahosen kahvikuppi pysähtyy puolimatkaan. – Sähkönsiirrosta? Siis siitä verkosta, jota pitkin sähkö tulee meidän koteihin?',
     wrong:{
       taimen:'– Taimen ei maksa osinkoa, puheenjohtaja tuhahtaa. Kahvia kuluu.',
       teho:'– Pieni voimala ja iso osinko. Sehän todistaa, että voimala on tehokas! Valtuusto nyökyttelee tyytyväisenä.',
       v16:'– Osingot eivät ole nousseet? Se ei kerro, mistä ne tulevat.',
     }},
    {speaker:'Valtuutettu Ahonen',
     text:'No hyvä on. Jos osingot maksetaan sähkönsiirrosta ja yhtiö myy vain Pattoon voimalan, paljonko Pieleksan 500 000 euron osingosta katoaa?',
     options:[
       {label:'500 000 € – kaikki',ok:false,reply:'– Kaikki? Mutta siirtoverkkohan jää yhtiölle, joku huomauttaa takariviltä.'},
       {label:'250 000 € – puolet',ok:false,reply:'– Puolet? Mistä se puolikas tuli? Puheenjohtaja pyytää lisää kahvia.'},
       {label:'Ei juuri mitään – siirtoverkko jää yhtiölle',ok:true,reply:'– Siirtoverkko jää yhtiölle ja tuottaa kuten ennenkin, Ahonen laskee ääneen. – Ja voimalasta saataisiin vielä kauppahinta.'},
     ]},
    {speaker:'Valtuutettu Kärkkäinen',
     text:'Mutta osingot ovat kasvaneet joka vuosi! Ilman voimalaa kasvu loppuu!',
     answerCard:'v16',
     win:'– Yli kymmenen vuotta samaa osinkoa… Kärkkäinen selaa vanhoja pöytäkirjoja. – Tämähän pitää paikkansa. Miksei kukaan kertonut?',
     wrong:{
       siirto:'– Tiedetään jo, siirrosta ne tulevat. Mutta entä kasvu? Kärkkäinen kysyy.',
       teho:'– Pienikin voimala voi kasvaa! Kärkkäinen väittää.',
     }},
    {speaker:'Valtuuston puheenjohtaja',
     text:'Entä huoltovarmuus? Toimitusjohtaja Osinkonen sanoo, että ilman Pattoon voimalaa valot sammuvat! Voimala tuottaa reilusti alle 0,1 % Suomen sähköstä. Montako samanlaista voimalaa tarvittaisiin, jotta niistä saisi edes yhden prosentin?',
     options:[
       {label:'Pari kolme',ok:false,reply:'– Pari kolme? Laske uudestaan, sanoo valtuuston nuorin jäsen ja kaivaa esiin laskimen.'},
       {label:'Kymmeniä',ok:true,reply:'– Kymmeniä Pattoita yhteen prosenttiin, puheenjohtaja toistaa hiljaa. – Ehkä valot eivät sittenkään sammu.'},
       {label:'Yksi riittää',ok:false,reply:'– Yksi? Sittenhän Pattoo tuottaisi prosentin, ja sitä se ei todellakaan tee. Kahvia kuluu.'},
     ]},
  ],
  drawScene:drawCouncilScene,
  onEnd(result){
    if(result==='fail')return say(NAMES.puheenjohtaja,['Kahvit loppuivat, ja valtuusto lähti kotiin. Tule uudestaan, kun olet miettinyt asiat loppuun.']);
    S.turned.pieleksa=true;
    const gain=result==='win'?5:2;
    const msg=`🏛️ Pieleksa kääntyi! · ${addSupport(gain)}`;
    say(NAMES.puheenjohtaja,[
      result==='win'?'Valtuusto on äänestänyt. Pieleksa kannattaa voimalan myyntiä!':'No niin, äänestetään. Pieleksa kannattaa voimalan myyntiä! Kai.',
      'Ja jos joku kysyy, minä olen kannattanut sitä alusta asti.',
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
  R(54,3,22,6,'#efe5c8');c.fillStyle='#2a2418';c.font='bold 3px sans-serif';c.textAlign='center';c.fillText('ESITYSLISTA',65,7);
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
  date:'Pieleksa · Heinäkuu · Irtonumero 3 €',
  kicker:'Kuntakierros',
  head:'Pieleksa kääntyi: ”Osingot tulevatkin siirrosta”',
  lead:'Pieleksan valtuusto kannattaa nyt Pattoon voimalan myyntiä. Ratkaisevaa olivat luostarin väen tuomat faktat ja neljä kannullista kahvia. Valtuuston puheenjohtaja kertoo tienneensä asian koko ajan.',
  body:[
    '– Osingot maksetaan sähkönsiirrosta, ja siirtoverkko jää yhtiölle. Tämähän on selvää, puheenjohtaja sanoo.',
    'Pihi-Karjalan Voiman toimitusjohtaja Voitto Osinkonen ei kommentoinut asiaa. Hänen mukaansa laskelma on yhä olemassa, mutta sen näyttäminen vaarantaisi huoltovarmuuden.',
    'Kuntakierros jatkuu. Seuraavaksi vuorossa ovat kunnat, joihin bussivuoro on lakkautettu säästösyistä.',
  ],
  side:{title:`Kannatus nyt ${S.support} %`,
    text:'Pieleksan kääntyminen nosti kansan kannatusta. Apilapuolueen piiripomo Kanto-Kustaa jakoi torilla kolmiapilapinssejä, mutta kukaan ei ottanut niitä.'},
  brief:{title:'Kahvinkeitin korjattu',
    text:'Kunnantalon kahvinkeitin saatiin vihdoin korjattua. Korjaus maksoi enemmän kuin uusi keitin.'},
  ads:['VALUMON SINGLE MALT – KOSKENKUOHU 12 V. Juhlapullo tärkeisiin maistajaisiin.','TUIKKULAN YRTTITEE – rauhoittaa kiivaankin kokouksen.'],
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
