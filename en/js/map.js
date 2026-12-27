'use strict';
/* Maakuntakartta ja bussimatkat.
   Kartalla näkyvät Pihi-Karjalan kunnat ja niiden kanta voimalan myyntiin.
   Kunta, jolla on oma alue (area), on matkustettavissa. Muihin bussivuoro on "lakkautettu". */

const BUS_FARE=10;   // meno-paluulippu Koskirahastosta, euroina

// x ja y ovat prosentteja kartan leveydestä ja korkeudesta.
const TOWNS={
  pattoo:      {name:'Pattoo',      x:17,y:76,stance:'kylla',area:'jukonen', desc:"Home: Jukovesi, the monasteries of Valumo and Tuikkula, and the Pattoo dam."},
  jokipera:    {name:'Jokiperä',     x:50,y:57,stance:'kylla',desc:"The provincial capital. Supports the sale and learns about the company's decisions from press releases."},
  pieleksa:    {name:'Pieleksa',    x:72,y:22,stance:'ei',area:'pieleksa',desc:"“Our dividends! Half a million a year!” In Finnish, “pieleen” means wrong, and here everything goes wrong."},
  nurinmes:    {name:'Nurinmes',    x:44,y:10,stance:'ei',desc:"“The price is too low!” Grumbles and turns everything upside down."},
  juuttuka:    {name:'Juuttuka',    x:40,y:32,stance:'ei',desc:"“We are being pressured!” Stuck in place, as the name says."},
  kaavake:     {name:'Kaavake',     x:14,y:42,stance:'ei',desc:"Form missing."},
  ilottomantsi:{name:'Ilottomantsi',x:84,y:55,stance:'eos',desc:"Takes no position. Not even on whether to take a position."},
  raakyyla:    {name:'Rääkyylä',    x:42,y:82,stance:'ei',desc:"The council shouts down every speech."},
  tohinajarvi: {name:'Tohinajärvi', x:70,y:85,stance:'ei',desc:"Plenty of fuss, no results."},
};
const STANCES={
  kylla:{text:"supports the sale",color:'#3f9a4a'},
  ei:   {text:"opposes the sale",color:'#c0392b'},
  eos:  {text:"takes no position",    color:'#8a8a8a'},
};
const ROADS=[['pattoo','jokipera'],['jokipera','pieleksa'],['jokipera','juuttuka'],['juuttuka','nurinmes'],['nurinmes','pieleksa'],
  ['juuttuka','kaavake'],['jokipera','ilottomantsi'],['jokipera','tohinajarvi'],['jokipera','raakyyla'],['raakyyla','tohinajarvi'],['pattoo','raakyyla']];

const townStance=id=>S.turned[id]?'kylla':TOWNS[id].stance;
const currentTown=()=>Object.keys(TOWNS).find(k=>TOWNS[k].area===AREA.id);
let mapOpen=false, mapSel=null;

function busNews(){toast("🚌 The county bus now runs from the Pattoo stop");}
function busTalk(){
  if(!S.f.paper_act1)return say(hn(),["The county bus stop. According to the timetable, the bus runs once a day. Below, someone has written in pencil: “always late”.","I have no business in the province yet."]);
  openMap();
}

function openMap(){
  mapOpen=true;mapSel=currentTown();
  drawMap();buildTownButtons();showTown(mapSel);
  $('map').style.display='flex';$('map').scrollTop=0;$('controls').style.opacity='0';
}
function closeMap(){mapOpen=false;$('map').style.display='none';$('controls').style.opacity='1';}
$('mapClose').addEventListener('click',closeMap);

function buildTownButtons(){
  const box=$('mapTowns');box.textContent='';
  Object.entries(TOWNS).forEach(([id,t])=>{
    const b=document.createElement('button');
    b.className='town'+(id===mapSel?' sel':'')+(id===currentTown()?' here':'');
    b.style.left=t.x+'%';b.style.top=t.y+'%';
    const dot=document.createElement('i');dot.style.background=STANCES[townStance(id)].color;
    const name=document.createElement('span');name.textContent=t.name;
    b.append(dot,name);
    b.addEventListener('click',()=>{mapSel=id;buildTownButtons();showTown(id);});
    box.appendChild(b);
  });
}

function showTown(id){
  const t=TOWNS[id],st=STANCES[townStance(id)],go=$('tGo');
  $('tName').textContent=t.name;
  $('tStance').textContent=st.text;$('tStance').style.background=st.color;
  $('tDesc').textContent=t.desc;
  go.onclick=null;go.disabled=true;
  if(id===currentTown())go.textContent="You are here";
  else if(!t.area)go.textContent="Bus service cancelled to save money";
  else if(t.area==='jukonen'){go.textContent="Travel home (return ticket)";go.disabled=false;go.onclick=()=>travel(id);}
  else if(S.fund<BUS_FARE){go.textContent=`Try to board without a ticket (€${S.fund} in the fund)`;go.disabled=false;go.onclick=freeRide;}
  else {go.textContent=`Travel (return ticket €${BUS_FARE})`;go.disabled=false;go.onclick=()=>travel(id);}
}

function travel(id){
  const t=TOWNS[id],fare=t.area==='jukonen'?0:BUS_FARE;
  if(S.fund<fare)return;
  S.fund-=fare;closeMap();goToArea(t.area);
  toast(fare?`🚌 ${t.name} · −€${fare} from the Rapids Fund`:`🚌 Back in Pattoo`);
}
function goToArea(id){
  S.area=id;setArea(id);cancelNav();fishes.length=0;particles.length=0;canoes.length=0;
  const f=feet('bussi');P.x=f.x-22;P.y=f.y;P.dir='down';P.onWater=false;P.walk=0;
  save();updateHud();
  if(AREA.arrive&&!S.f['visit_'+id]){S.f['visit_'+id]=true;setTimeout(AREA.arrive,350);}
}

/* ---------------- Kartan piirto ---------------- */
function drawMap(){
  const cv=$('mapCv'),c=cv.getContext('2d'),k=cv.width/100;
  const P2=(x,y)=>[x*k,y*k];
  c.setTransform(1,0,0,1,0,0);
  c.fillStyle='#efe5c8';c.fillRect(0,0,cv.width,cv.height);
  // maakunnan rajat
  const land=[[8,4],[40,2],[70,4],[92,9],[97,38],[95,70],[86,95],[50,97],[18,95],[3,80],[2,42]];
  c.beginPath();land.forEach(([x,y],i)=>{const [px,py]=P2(x,y);i?c.lineTo(px,py):c.moveTo(px,py);});c.closePath();
  c.fillStyle='#d6ddb2';c.fill();c.strokeStyle='#8a7a50';c.lineWidth=2;c.setLineDash([8,4]);c.stroke();c.setLineDash([]);
  // järvet
  c.fillStyle='#9cc0d6';
  [[60,25,5,19,-0.45],[47,64,9,4,0.3],[20,70,8,4,0],[29,86,9,3,-0.3],[63,72,5,3,0.4],[80,35,4,3,0]].forEach(([x,y,rx,ry,r])=>{
    c.beginPath();c.ellipse(x*k,y*k,rx*k,ry*k,r,0,7);c.fill();});
  c.fillStyle='#4f7389';c.font=`italic ${2.6*k}px Georgia,serif`;c.textAlign='center';c.fillText('Jukovesi',20*k,69*k+1);
  // tiet
  c.strokeStyle='#9a7a4a';c.lineWidth=2;c.setLineDash([6,5]);
  ROADS.forEach(([a,b])=>{c.beginPath();c.moveTo(TOWNS[a].x*k,TOWNS[a].y*k);c.lineTo(TOWNS[b].x*k,TOWNS[b].y*k);c.stroke();});
  c.setLineDash([]);
}
