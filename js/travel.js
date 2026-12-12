'use strict';
/* Napauta ja liiku -ohjaus sekä pikasiirtyminen.

   Napauta ja liiku:
   - Napautus kartalla: hahmo kävelee paikkaan. Reitti haetaan A*-algoritmilla laattaruudukossa,
     joten hahmo kiertää rakennukset, puut ja muut henkilöt.
   - Napautus henkilöön, esineeseen, työpisteeseen, pysäkkiin tai kiveen: hahmo kävelee viereen
     ja toimii automaattisesti (puhuu, poimii, valmistaa, ostaa).
   - Napautus tehtäväruutuun: hahmo lähtee kävelemään kohti nykyistä tavoitetta.
   Nuolet, WASD ja ruudun ohjainnapit toimivat edelleen. Niiden käyttö keskeyttää reitin.

   Pikasiirtyminen (🗺️-nappi):
   - Kartalla näkyvät nykyisen alueen paikat. Paikka aukeaa vasta, kun siellä on käyty.
   - Munkki kulkee Rukouspolkua: luostarin kellot soivat, ja munkki ilmestyy kohteeseen.
   - Nunna sytyttää jokaiseen käymäänsä paikkaan tuohuksen ja kulkee Tuohuksen valolla
     savuna paikasta toiseen.
   - Kuntiin pääsee maakuntabussilla, joka kulkee kerran päivässä ja on aina myöhässä. */

/* ---------------- Paikat ----------------
   Jokaisen alueen paikat laattakoordinaatteina. Saapumiskohdaksi haetaan lähin vapaa laatta. */
const PLACES={
  jukonen:[
    {id:'valumo',    name:'Valumon luostari',  x:12,y:34},
    {id:'tuikkula',  name:'Tuikkulan luostari',x:48,y:34},
    {id:'kunnantalo',name:'Kunnantalo',        x:30,y:40},
    {id:'mokki',     name:'Matin mökki',       x:22,y:33},
    {id:'laituri',   name:'Pattoon laituri',   x:39,y:28},
    {id:'bussi',     name:'Bussipysäkki',      x:44,y:34},
    {id:'voimala',   name:'Voimalaitos',       x:56,y:29},
    {id:'pato',      name:'Padon alapuoli',    x:61,y:27},
    {id:'ranta',     name:'Läntinen hiekkaranta',x:22,y:28},
    {id:'varasto',   name:'Vanha varasto',     x:5, y:43},
    {id:'erakko',    name:'Erakon maja',       x:30,y:13},
    {id:'koskikyla', name:'Koskikylä',         x:58,y:19},
  ],
  pieleksa:[
    {id:'bussi',     name:'Bussipysäkki',      x:17,y:21},
    {id:'tori',      name:'Tori',              x:20,y:14},
    {id:'kunnantalo',name:'Pieleksan kunnantalo',x:17,y:10},
  ],
};
const areaPlaces=()=>PLACES[AREA.id]||[];
const placeKey=p=>AREA.id+':'+p.id;
const placeVisited=p=>!!(S.visited&&S.visited[placeKey(p)]);

/* ---------------- Reitinhaku (A*) ---------------- */
function npcTiles(){
  const s=new Set();
  activeNpcs().forEach(n=>{const [x,y]=SPOTS[n.id];s.add(Math.floor(y)*W+Math.floor(x));});
  return s;
}
// Palauttaa laattalistan [[x,y],...] lähtölaatasta maaliin (ilman lähtölaattaa).
// Jos maaliin ei pääse, reitti päättyy laattaan, joka on lähimpänä maalia.
function findPath(sx,sy,gx,gy){
  const blocked=npcTiles(), goal=gy*W+gx;
  const pass=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&(y*W+x===goal||(walkable(x,y)&&!blocked.has(y*W+x)));
  const hd=(x,y)=>{const dx=Math.abs(x-gx),dy=Math.abs(y-gy);return Math.max(dx,dy)+0.414*Math.min(dx,dy);};
  const N=W*H,g=new Float32Array(N).fill(Infinity),from=new Int32Array(N).fill(-1),closed=new Uint8Array(N);
  const start=sy*W+sx;g[start]=0;
  const open=[[hd(sx,sy),start]];
  let best=start,bestH=hd(sx,sy);
  while(open.length){
    // pieni ruudukko: lineaarinen haku avoimesta listasta riittää
    let bi=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[bi][0])bi=i;
    const [,cur]=open[bi];open[bi]=open[open.length-1];open.pop();
    if(closed[cur])continue;closed[cur]=1;
    const cx=cur%W,cy=(cur-cx)/W;
    if(cur===goal){best=cur;break;}
    const h=hd(cx,cy);if(h<bestH){bestH=h;best=cur;}
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      if(!dx&&!dy)continue;
      const nx=cx+dx,ny=cy+dy;
      if(!pass(nx,ny))continue;
      if(dx&&dy&&(!pass(cx+dx,cy)||!pass(cx,cy+dy)))continue;   // ei oikaista kulman yli
      const ni=ny*W+nx,ng=g[cur]+(dx&&dy?1.414:1);
      if(ng<g[ni]){g[ni]=ng;from[ni]=cur;open.push([ng+hd(nx,ny),ni]);}
    }
  }
  const path=[];
  for(let i=best;i!==start&&i>=0;i=from[i])path.push([i%W,(i-i%W)/W]);
  return path.reverse();
}
// Lähin laatta, jolle hahmo mahtuu (paikat ja napautukset rakennuksen tai puun päälle)
function nearestFree(tx,ty,allowWater){
  const blocked=npcTiles();
  const ok=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1&&!blocked.has(y*W+x)&&walkable(x,y)&&(allowWater||tileAt(x,y)!==WA);
  for(let r=0;r<8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
    if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
    if(ok(tx+dx,ty+dy))return[tx+dx,ty+dy];
  }
  return null;
}
const tileFeet=(x,y)=>({x:(x+.5)*T,y:y*T+22});   // hahmon jalat laatan sisällä

/* ---------------- Napauta ja liiku ---------------- */
const NAV={path:null,target:null,stopNear:null,mark:null,stuck:0,lastD:0};
const TALK_R=40;                                   // kuinka läheltä kohteeseen voi toimia

function cancelNav(){NAV.path=null;NAV.target=null;NAV.stopNear=null;NAV.mark=null;}
function navTo(tx,ty,target){
  const sx=Math.floor(P.x/T),sy=Math.floor((P.y-4)/T);
  if(target&&Math.hypot(target.x-P.x,target.y-P.y)<TALK_R){cancelNav();return interact(target);}
  NAV.path=findPath(sx,sy,tx,ty);NAV.target=target||null;NAV.stopNear=null;NAV.stuck=0;NAV.lastD=Infinity;
  NAV.mark={x:(tx+.5)*T,y:(ty+.5)*T,t:0};
  if(!NAV.path.length&&!target)cancelNav();
}
// Napautettu kohde: henkilö, esine tai muu toimintakohde napautuskohdan lähellä
function tapTarget(wx,wy){
  let best=null,bd=26;
  for(const o of interactables()){
    const tall=o.kind==='npc'||o.kind==='station'||o.kind==='bus';
    const cy=o.y-(tall?16:8);                       // osumakohta hahmon vartalon kohdalla
    const d=Math.hypot(o.x-wx,(cy-wy)*(tall?0.6:1));
    if(d<bd){bd=d;best=o;}
  }
  return best;
}
function onTap(sx,sy){
  if(!S||endShown||damAnim||uiBlocked())return;
  if(dlg){if(!onChoicePage())advance();return;}
  const wx=CAM.x+sx/zoom,wy=CAM.y+sy/zoom;
  const o=tapTarget(wx,wy);
  if(o)return navTo(Math.floor(o.x/T),Math.floor((o.y-4)/T),o);
  let tx=Math.floor(wx/T),ty=Math.floor(wy/T);
  if(!walkable(tx,ty)){const f=nearestFree(tx,ty,true);if(!f)return;[tx,ty]=f;}
  navTo(tx,ty,null);
}
// Tehtäväruudun napautus: kävele kohti tavoitetta (toisella alueella olevaan kohteeseen bussipysäkin kautta)
function navToGoal(){
  if(!S||dlg||damAnim||endShown||uiBlocked())return;
  const g0=objective().g,g=g0&&(SPOTS[g0]?g0:SPOTS.bussi?'bussi':null);
  if(!g)return toast('Ei tavoitetta tällä alueella');
  const [x,y]=SPOTS[g];
  const sx=Math.floor(P.x/T),sy=Math.floor((P.y-4)/T);
  NAV.path=findPath(sx,sy,x,y);NAV.target=null;NAV.stuck=0;NAV.lastD=Infinity;
  NAV.mark={x:(x+.5)*T,y:(y+.5)*T,t:0};
  // pysähdytään viereen, jotta kohteelle voi heti puhua
  const f=feet(g);NAV.stopNear={x:f.x,y:f.y};
}

// Palauttaa liikesuunnan [mx,my] tai null, jos reittiä ei ole. Kutsutaan main.js:n update-funktiosta.
function navStep(dt){
  if(NAV.mark)NAV.mark.t+=dt;
  if(!NAV.path)return null;
  const tg=NAV.target||NAV.stopNear;
  if(tg&&Math.hypot(tg.x-P.x,tg.y-P.y)<TALK_R){
    const o=NAV.target;cancelNav();
    if(o)interact(o);
    return null;
  }
  // ohitetaan saavutetut välipisteet
  while(NAV.path.length){
    const [x,y]=NAV.path[0],w=tileFeet(x,y);
    if(Math.hypot(w.x-P.x,w.y-P.y)<5)NAV.path.shift();else break;
  }
  if(!NAV.path.length){cancelNav();return null;}
  const [x,y]=NAV.path[0],w=tileFeet(x,y),dx=w.x-P.x,dy=w.y-P.y,d=Math.hypot(dx,dy);
  // jumissa (esim. henkilö kävelee eteen): luovutetaan hetken päästä
  if(d>=NAV.lastD-0.2){NAV.stuck+=dt;if(NAV.stuck>0.8){cancelNav();return null;}}else NAV.stuck=0;
  NAV.lastD=d;
  return[dx/d,dy/d,d];
}

// Uusi napautus- ja kosketussyöte pelin kankaalle
$('game').addEventListener('pointerdown',e=>{
  if(e.button>0)return;
  e.preventDefault();sndInit();
  const r=$('game').getBoundingClientRect();
  onTap(e.clientX-r.left,e.clientY-r.top);
});
$('goal').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();navToGoal();});

/* ---------------- Vieraillut paikat ja tuohukset ---------------- */
let visitTimer=0;
function travelUpdate(dt){
  visitTimer-=dt;if(visitTimer>0)return;visitTimer=0.3;
  S.visited??={};
  for(const p of areaPlaces()){
    if(placeVisited(p))continue;
    if(Math.hypot((p.x+.5)*T-P.x,(p.y+.5)*T-P.y)>2.6*T)continue;
    S.visited[placeKey(p)]=true;
    if(S.hero==='nunna'){toast(`🕯️ Sytytit tuohuksen: ${p.name}`);const c=candlePos(p);burst(c.x,c.y-10,'#ffcc4a',6);}
    else toast(`📍 Uusi paikka kartalla: ${p.name}`);
    if(!S.f.ftHint){S.f.ftHint=true;setTimeout(()=>toast('🗺️ Pikasiirtyminen: napauta karttanappia'),2800);}
    save();
  }
}
function candlePos(p){return{x:(p.x+.5)*T+12,y:(p.y+.5)*T+6};}
// Nunnan sytyttämät tuohukset piirretään paikkoihin
function drawCandles(c,time){
  if(S.hero!=='nunna')return;
  areaPlaces().forEach((p,i)=>{
    if(!placeVisited(p))return;
    const {x,y}=candlePos(p),fl=Math.sin(time*9+i)*0.7;
    c.fillStyle='rgba(255,200,80,.18)';c.beginPath();c.arc(x,y-12,8+fl,0,7);c.fill();
    c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x,y,4,1.6,0,0,7);c.fill();
    c.fillStyle='#f1ead2';c.fillRect(x-1.5,y-10,3,10);
    c.fillStyle='#ffcc4a';c.beginPath();c.ellipse(x,y-12.5,1.6,2.8+fl,0,0,7);c.fill();
  });
}
// Napautuskohdan merkki maassa
function drawNavMark(c){
  const m=NAV.mark;if(!m||!NAV.path)return;
  const k=(m.t*2)%1;
  c.strokeStyle=`rgba(255,210,63,${0.9-k*0.6})`;c.lineWidth=2;
  c.beginPath();c.ellipse(m.x,m.y+6,6+k*8,3+k*4,0,0,7);c.stroke();
}

/* ---------------- Pikasiirtymisen kartta ---------------- */
let ftOpen=false;
const TILE_COL={[G]:'#7fae5a',[WA]:'#5d9cc4',[SA]:'#e3cf94',[RO]:'#c4a574',[TR]:'#3f6e35',[BU]:'#8a5a44',[RK]:'#8a8a8a',[DA]:'#6b737a',[DO]:'#a8743c',[FL]:'#86b65f'};

function openFastTravel(){
  if(!S||dlg||damAnim||endShown||uiBlocked())return;
  cancelNav();ftOpen=true;
  const monk=S.hero==='munkki';
  $('ftTitle').textContent=monk?'🔔 Rukouspolku':'🕯️ Tuohuksen valo';
  $('ftSub').textContent=monk
    ?'Valitse paikka, jossa olet käynyt. Luostarin kellot soivat, ja olet perillä.'
    :'Valitse paikka, johon olet sytyttänyt tuohuksen. Kuljet savuna sen valoon.';
  drawFtMap();buildFtPlaces();
  const n=areaPlaces().filter(placeVisited).length;
  $('ftBus').textContent=SPOTS.bussi
    ?`Kuntiin pääsee maakuntabussilla pysäkiltä. Bussi kulkee kerran päivässä ja on aina myöhässä.`:'';
  $('ftCount').textContent=`${AREA.name}: ${n}/${areaPlaces().length} paikkaa avattu`;
  $('ft').style.display='flex';$('controls').style.opacity='0';
}
function closeFastTravel(){ftOpen=false;$('ft').style.display='none';$('controls').style.opacity='1';}

function drawFtMap(){
  const cv=$('ftCv'),c=cv.getContext('2d');
  const k=Math.min(480/W,480/H);cv.width=Math.round(W*k);cv.height=Math.round(H*k);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){c.fillStyle=TILE_COL[world[y][x]]||'#7fae5a';c.fillRect(Math.floor(x*k),Math.floor(y*k),Math.ceil(k),Math.ceil(k));}
  // pelaaja
  c.fillStyle='#ffd36b';c.strokeStyle='#1d1b17';c.lineWidth=2;
  c.beginPath();c.arc(P.x/T*k,P.y/T*k,Math.max(4,k*0.6),0,7);c.fill();c.stroke();
}
function buildFtPlaces(){
  const box=$('ftPlaces');box.textContent='';
  areaPlaces().forEach(p=>{
    const v=placeVisited(p),b=document.createElement('button');
    b.className='town'+(v?'':' locked');b.disabled=!v;
    b.style.left=((p.x+.5)/W*100)+'%';b.style.top=((p.y+.5)/H*100)+'%';
    const dot=document.createElement('i');dot.style.background=v?(S.hero==='nunna'?'#ffcc4a':'#d9a92b'):'#8a8a8a';
    const name=document.createElement('span');name.textContent=v?p.name:'?';
    b.append(dot,name);
    if(v)b.addEventListener('click',()=>fastTravel(p));
    box.appendChild(b);
  });
}
function fastTravel(p){
  closeFastTravel();
  const f=nearestFree(p.x,p.y,false)||nearestFree(p.x,p.y,true);if(!f)return;
  const to=tileFeet(f[0],f[1]),monk=S.hero==='munkki';
  if(monk){sfx.bells();burst(P.x,P.y-14,'#ffd36b',14);}
  else{sfx.paper();smoke(P.x,P.y-10,18);}
  P.x=to.x;P.y=to.y;P.dir='down';P.walk=0;P.onWater=false;
  if(monk)burst(P.x,P.y-14,'#ffd36b',14);else smoke(P.x,P.y-10,18);
  toast(monk?`🔔 Rukouspolku: ${p.name}`:`🕯️ Tuohuksen valo: ${p.name}`);
  save();
}
// Savu: harmaita hiukkasia, jotka nousevat ylös (painovoima käänteinen)
function smoke(x,y,n){
  for(let i=0;i<n;i++)particles.push({x:x+(Math.random()-.5)*16,y:y+(Math.random()-.5)*10,vx:(Math.random()-.5)*40,vy:-20-Math.random()*40,
    g:-30,life:0.8+Math.random()*0.7,col:Math.random()<0.5?'#cfcfcf':'#9a9a9a',s:3+Math.random()*4});
}
$('ftBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();sndInit();ftOpen?closeFastTravel():openFastTravel();});
$('ftClose').addEventListener('click',closeFastTravel);
