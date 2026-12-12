'use strict';
/* Karjalan Kaiku: sanomalehden etusivu näytösten välissä.
   Jokainen etusivu on funktio, joka palauttaa sisällön. Näin tekstiin voi lisätä pelin lukuja,
   kuten kannatuksen ja Koskirahaston summan. */

const PAPERS={
  act1:()=>({
    date:'Pattoo · Kesäkuu · Irtonumero 3 €',
    kicker:'Pattoon voimala',
    head:'Valtio tarjoaa 40 miljoonaa – PKV: ”Liian vähän, ehkä”',
    lead:'Pihi-Karjalan Voima Oy:n mukaan Pattoon voimala on arvoltaan ”reilusti yli kaksinkertainen”. Laskelmaa yhtiö ei suostu näyttämään. – Se on niin hyvä laskelma, ettei sitä kannata pilata katsomalla, sanoo toimitusjohtaja Voitto Osinkonen.',
    body:[
      'Valtio tarjoutui ostamaan voimalan ja purkamaan padon, jotta Pattoon yhdeksän koskea saataisiin takaisin. Tarjolla on 40 miljoonaa euroa selvitysjakson jälkeen tai 30 miljoonaa heti.',
      'Vanha voimala tuottaa reilusti alle 0,1 prosenttia Suomen sähköstä. Osinkosen mukaan se on silti välttämätön. – Huoltovarmuus! hän perustelee, eikä tarkenna.',
      'Yhtiön enemmistön omistavat maakunnan kunnat. Osa kannattaa myyntiä, osa vastustaa, ja Ilottomantsi ei ole vielä ottanut kantaa siihen, ottaako se kantaa.',
    ],
    side:{title:'Kysely: 80 % vapauttaisi kosket',
      text:'Karjalan Kaiun kyselyssä selvä enemmistö haluaa Pattoon kosket takaisin. Apilapuolueen piiripomo Kanto-Kustaa epäilee tulosta. – Näin on aina tehty, eikä kysely sitä muuta.'},
    brief:{title:'Uittokartasta löytyi kutupaikat',
      text:'Biologin mukaan Pattoon virrassa on yhä taimenelle sopivia kutusoraikkoja. Kalat eivät vain pääse niille.'},
    ads:['VALUMON SINGLE MALT – PATTOON KOHINA. Valuu suoraan sydämeen. Myynti luostarin tislaamolta.',
         'TUIKKULAN TUOHUKSET – valoa pimeimpäänkin arkistoon.'],
    pic:'act1',
  }),
  loppu:()=>({
    date:'Pattoo · Syyskuu · Juhlanumero',
    kicker:'Pattoon kosket',
    head:'Kosket vapaina – kukaan ei muista vastustaneensa',
    lead:`Pato on purettu, ja järvitaimen nousee taas Jukoveteen. Koskijuhlissa ei löytynyt ketään, joka olisi koskaan vastustanut hanketta. ${hn()} kiittää kalastaja Eeroa, biologia ja kaikkia, jotka uskalsivat kysyä, mistä osingot oikeasti tulevat.`,
    body:[
      '– Minä olen aina sanonut, että kosket ovat maakunnan aarre, totesi juhlissa moni, joka ei ollut sanonut.',
      'Ennen patoa koskijakso oli taimenen tärkeä lisääntymisalue. Nyt vesi virtaa taas yhdeksän kosken läpi kuuden ja puolen kilometrin matkalla.',
      'Paikalliset vertaavat hanketta Koliin ja Ruunaaseen, joita aikanaan vastustettiin mutta joista tuli maakunnan ykköskohteita.',
    ],
    side:{title:`Kannatus nousi ${S.support} prosenttiin`,
      text:S.fund>0
        ?`Luostarien Koskirahastoon kertyi ${S.fund} euroa. Rahoilla kunnostetaan kutusoraikkoja ja rakennetaan rantaan nuotiopaikka.`
        :'Luostarien Koskirahasto jäi tyhjäksi, mutta talkooväkeä riitti. Kutusoraikot kunnostetaan lapioilla ja yrttiteellä.'},
    brief:{title:'Pinssimyynti piristyi',
      text:'Kolmiapilapinssit tekevät kauppansa turistien muistoesineinä.'},
    ads:['VALUMON SINGLE MALT – PATOKELLARI. Rajoitettu erä padon purun kunniaksi. 12 numeroitua pulloa.',
         'TUIKKULAN YRTTIKOJU – teetä koskikalastajille.'],
    pic:'loppu',
  }),
};

const PAPER_PICS={};   // kuntien ja minipelien omat etusivukuvat: PAPER_PICS[nimi]=(c,R)=>{...}
let paperOpen=false, paperDone=null;
function showPaper(id,onClose){
  if(!S||paperOpen)return;
  sfx.paper();
  const p=PAPERS[id]();
  S.f['paper_'+id]=true;paperOpen=true;paperDone=onClose||null;
  $('pDate').textContent=p.date;$('pKicker').textContent=p.kicker;$('pHead').textContent=p.head;$('pLead').textContent=p.lead;
  const body=$('pBody');body.textContent='';
  p.body.forEach(t=>{const e=document.createElement('p');e.textContent=t;body.appendChild(e);});
  const side=$('pSide');side.textContent='';
  [p.side,p.brief].forEach(s=>{const h=document.createElement('h3');h.textContent=s.title;const e=document.createElement('p');e.textContent=s.text;side.append(h,e);});
  const ads=$('pAds');ads.textContent='';
  p.ads.forEach(t=>{const e=document.createElement('div');e.textContent=t;ads.appendChild(e);});
  drawPaperPic($('pPic'),p.pic);
  $('paper').style.display='flex';$('paper').scrollTop=0;$('controls').style.opacity='0';
  save();
}
function closePaper(){
  if(!paperOpen)return;
  paperOpen=false;$('paper').style.display='none';$('controls').style.opacity='1';
  const cb=paperDone;paperDone=null;
  save();updateHud();if(cb)cb();
}
$('pBtn').addEventListener('click',closePaper);

/* ---------------- Pikselikuvat ---------------- */
// Kuva piirretään 80 × 35 pikselin ruudukkoon ja suurennetaan nelinkertaiseksi.
function pix(c,rows,x,y,pal){rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.'){c.fillStyle=pal[ch];c.fillRect(x+i,y+j,1,1);}}));}
const PIX_FISH=['..sss..s','.sssssss','..sss..s'];
const PIX_SACK=['....kk....','.....k....','...bbbb...','..bbbbbb..','.bbbyyybb.','.bbybbbbb.','bbyyyybbbb','bbybbbbbbb','bbyyyybbbb','.bbybbbbb.','.bbbyyybb.','..bbbbbb..'];
const PIX_MONK=['.kk.','kkkk','.ff.','kkkk','kkkk','kkkk','k..k'];
const PIX_NUN =['.kk.','kffk','kffk','kkkk','kkkk','kkkk','k..k'];

function drawPaperPic(cv,kind){
  const c=cv.getContext('2d');c.setTransform(4,0,0,4,0,0);c.imageSmoothingEnabled=false;
  const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  if(PAPER_PICS[kind])return PAPER_PICS[kind](c,R);
  R(0,0,80,35,'#cfd8d6');
  // pilvet ja metsänreuna
  R(8,4,10,2,'#eef2ef');R(10,3,6,1,'#eef2ef');R(52,6,12,2,'#eef2ef');
  for(let x=0;x<80;x+=4){const h=3+((x*7)%5);R(x+1,15-h,2,h,'#41563f');R(x,16-Math.ceil(h/2),4,Math.ceil(h/2),'#41563f');}
  R(0,15,80,2,'#5d7356');
  if(kind==='act1'){
    R(0,17,40,18,'#5c86a3');                                   // tekojärvi padon yläpuolella
    for(let x=2;x<38;x+=7)R(x,20+(x%3)*4,3,1,'#86a8bf');
    R(40,12,12,23,'#8d949b');R(40,12,12,1,'#b4b9be');            // pato
    for(let y=15;y<35;y+=4)R(40,y,12,1,'#737a81');
    R(52,8,14,27,'#a3abb3');R(51,6,16,3,'#6b737a');              // voimalarakennus
    R(55,11,8,3,'#e8dfb0');R(56,12,1,1,'#333');R(58,12,1,1,'#333');R(60,12,1,1,'#333'); // PKV-kyltti
    R(56,18,3,3,'#cfe3f0');R(61,18,3,3,'#cfe3f0');
    R(66,17,14,18,'#5c86a3');for(let x=67;x<80;x+=4)R(x,27,2,1,'#e8f1f6');   // alajuoksu
    for(let y=17;y<35;y+=3)R(66,y,1,2,'#e8f1f6');                                // vesi kohisee padon juurella
    pix(c,PIX_FISH,69,13,{s:'#d9e2e8'});R(70,17,1,1,'#e8f1f6');R(73,18,1,1,'#e8f1f6'); // kala hyppää, mutta ei pääse ylös
    pix(c,PIX_SACK,14,21,{k:'#5a3d22',b:'#a5814f',y:'#f2d36b'}); // 40 miljoonan säkki
  } else {
    R(0,17,80,18,'#5c86a3');                                   // vapaa koski
    for(let i=0;i<26;i++){const x=(i*29)%78,y=18+(i*11)%16;R(x,y,2+(i%3),1,'#eef5f8');}
    [[12,24],[30,29],[47,22],[63,30]].forEach(([x,y])=>{R(x,y,4,2,'#6d6f70');R(x-1,y-1,6,1,'#eef5f8');});
    pix(c,PIX_FISH,22,18,{s:'#c9d3dc'});pix(c,PIX_FISH,54,15,{s:'#c9d3dc'});
    R(68,2,6,6,'#f2d36b');R(67,3,8,4,'#f2d36b');                  // aurinko
    pix(c,PIX_MONK,4,9,{k:'#1d1d22',f:'#f0c8a0'});pix(c,PIX_NUN,9,9,{k:'#1d1d22',f:'#f0c8a0'});
  }
}
