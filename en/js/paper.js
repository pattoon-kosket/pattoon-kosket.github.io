'use strict';
/* Karjalan Kaiku: sanomalehden etusivu näytösten välissä.
   Jokainen etusivu on funktio, joka palauttaa sisällön. Näin tekstiin voi lisätä pelin lukuja,
   kuten kannatuksen ja Koskirahaston summan. */

const PAPERS={
  act1:()=>({
    date:"Pattoo · June · Price €3",
    kicker:"Pattoo power station",
    head:"State offers 40 million – PKV: “Not enough, perhaps”",
    lead:"According to Pihi-Karjalan Voima Oy, the Pattoo power station is worth “well over twice as much”. The company refuses to show its calculations. “They are such good calculations that it would be a shame to spoil them by looking,” says CEO Voitto Osinkonen.",
    body:[
      "The state has offered to buy the power station and take down the dam to bring back the nine rapids of Pattoo. It is offering 40 million euros after a review period, or 30 million straight away.",
      "The old station produces well under 0.1 per cent of Finland's electricity. Osinkonen says it is vital all the same. “Supply security!” he explains, without elaborating.",
      "Most of the company is owned by the towns of the province. Some are for the sale, some against it, and Ilottomantsi has not yet taken a position on whether it will take a position.",
    ],
    side:{title:"Poll: 80% would free the rapids",
      text:"In a Karjalan Kaiku poll, a clear majority want the Pattoo rapids back. Kanto-Kustaa, district boss of the Clover Party, doubts the result. “This is how it has always been done, and no poll will change that.”"},
    brief:{title:"Old map reveals spawning beds",
      text:"According to the biologist, the Pattoo river still has gravel beds where trout could spawn. The fish just can't get to them."},
    ads:["VALUMO SINGLE MALT – PATTOON KOHINA. Flows straight to the heart. Sold at the monastery distillery.",
         "TUIKKULA CANDLES – light for even the darkest archive."],
    pic:'act1',
  }),
  loppu:()=>({
    date:"Pattoo · September · Special issue",
    kicker:'Pattoon kosket',
    head:"The dam is down – trout return to Jukovesi",
    lead:`The dam is down, and lake trout are swimming up to Jukovesi again. At the Rapids Festival, nobody could be found who had ever been against the project. ${hn()} thanks Eero the fisherman, the biologist and everyone who dared to ask where the dividends really come from.`,
    body:[
      "“I have always said that the rapids are the treasure of the province,” said many at the festival who had not.",
      "Before the dam, the rapids were an important spawning area for trout. Now the water runs again through nine rapids over a distance of six and a half kilometres.",
      "Locals compare the project to Koli and Ruunaa, which were once opposed but became the top sights in the province.",
    ],
    side:{title:`Support rose to ${S.support} per cent`,
      text:S.fund>0
        ?`The monasteries' Rapids Fund raised ${S.fund} euros. The money will be used to restore spawning beds and build a campfire site on the shore.`
        :"The monasteries' Rapids Fund ran dry, but there were plenty of volunteers. The spawning beds will be restored with shovels and herbal tea."},
    brief:{title:"Badge sales pick up",
      text:"Clover badges are selling well as souvenirs for tourists."},
    ads:["VALUMO SINGLE MALT – PATOKELLARI. A limited edition in honour of the dam's removal. 12 numbered bottles.",
         "TUIKKULA HERB STALL – tea for river anglers."],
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
