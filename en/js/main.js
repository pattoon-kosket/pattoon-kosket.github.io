'use strict';
/* Syöte, päivitys, aloitus ja pelisilmukka */

function interactables(){
  const list=activeNpcs().map(n=>({kind:'npc',ref:n,label:"Talk",...feet(n.id)}));
  ITEMS.forEach(it=>{if(it.active())list.push({kind:'item',ref:it,label:"Take",...feet(it.id)});});
  STATIONS.forEach(st=>list.push({kind:'station',ref:st,label:st.owner===S.hero?"Make":"Buy",...feet(st.id)}));
  if(SPOTS.bussi)list.push({kind:'bus',label:"Stop: county bus",...feet('bussi')});
  if(!S.f.rockMoved&&SPOTS.rock)list.push({kind:'rock',label:S.hero==='munkki'?"Push":"Look",...feet('rock')});
  return list;
}
function nearest(){
  let best=null,bd=46;
  for(const o of interactables()){const d=Math.hypot(o.x-P.x,o.y-P.y);if(d<bd){bd=d;best=o;}}
  return best;
}
function action(){
  if(!S||endShown)return;
  if(paperOpen)return closePaper();
  if(uiBlocked())return;
  if(dlg)return advance();
  if(damAnim||slap)return;
  const o=nearest();if(o)interact(o);
}
// Toiminto kohteelle: puhu, ota, valmista tai osta. Käytetään myös napauta ja liiku -ohjauksessa.
function interact(o){
  if(!S||dlg||damAnim||endShown||uiBlocked())return;
  if(o.kind==='npc'){const n=o.ref;n.dir=Math.abs(P.x-o.x)>Math.abs(P.y-o.y)?(P.x<o.x?'left':'right'):(P.y<o.y?'up':'down');n.talk();}
  else if(o.kind==='item'){o.ref.pick();save();updateHud();}
  else if(o.kind==='rock')rockTalk();
  else if(o.kind==='station')stationTalk(o.ref);
  else if(o.kind==='bus')busTalk();
}

// Onko jokin koko ruudun näkymä auki (lehti, kartta tai minipeli)? Silloin hahmo ei liiku.
function uiBlocked(){return menuOpen||introOpen||paperOpen||mapOpen||ftOpen||letterOpen||epiOpen||MG.open||ML.open;}

/* ---------------- Syöte ---------------- */
const keys={}, touchDir={};
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();keys[k]=true;
  if(k==='m'&&!e.repeat)return setSound(!SND.on);   // M mykistää äänet
  if(mapOpen){if(k==='escape')closeMap();return;}
  if(ftOpen){if(k==='escape')closeFastTravel();return;}
  if(letterOpen){if(['escape',' ','enter','e'].includes(k)){e.preventDefault();closeLetter();}return;}
  if(MG.open){if(/^[1-9]$/.test(k))mgPick(+k-1);else if(k===' '||k==='enter'){e.preventDefault();mgContinue();}return;}
  if(ML.open){if(k.startsWith('arrow')||k===' ')e.preventDefault();return;}
  // valintadialogissa nuolet ja numerot valitsevat vaihtoehdon
  if(onChoicePage()){
    if(k==='arrowup'||k==='w'){e.preventDefault();return moveChoice(-1);}
    if(k==='arrowdown'||k==='s'){e.preventDefault();return moveChoice(1);}
    if(/^[1-9]$/.test(k))return pickChoice(+k-1);
  }
  if([' ','e','enter'].includes(k)){e.preventDefault();if(!e.repeat)action();}
  if(k.startsWith('arrow')&&!paperOpen)e.preventDefault();
});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
document.querySelectorAll('.pad button').forEach(b=>{
  const d=b.dataset.dir;
  b.addEventListener('pointerdown',e=>{e.preventDefault();if(onChoicePage()&&(d==='up'||d==='down'))return moveChoice(d==='up'?-1:1);touchDir[d]=true;});
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>{touchDir[d]=false;}));
});
$('abtn').addEventListener('pointerdown',e=>{e.preventDefault();action();});
$('dialog').addEventListener('pointerdown',e=>{e.preventDefault();if(!onChoicePage())advance();});

/* ---------------- Päivitys ---------------- */
function update(dt){
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.display='none';}
  if(!S||introOpen)return;
  S.time+=dt;
  soundUpdate(dt);
  // liike
  let mx=0,my=0;
  if(!dlg&&!damAnim&&!slap&&!endShown&&!uiBlocked()){
    if(keys.arrowleft||keys.a||touchDir.left)mx-=1;
    if(keys.arrowright||keys.d||touchDir.right)mx+=1;
    if(keys.arrowup||keys.w||touchDir.up)my-=1;
    if(keys.arrowdown||keys.s||touchDir.down)my+=1;
  }
  // näppäimet ja ohjainnapit keskeyttävät napauta ja liiku -reitin
  let maxStep=Infinity;
  if(mx||my)cancelNav();
  else if(!dlg&&!damAnim&&!slap&&!endShown&&!uiBlocked()){const n=navStep(dt);if(n){[mx,my,maxStep]=n;}}
  else cancelNav();
  const onWater=tileAt(Math.floor(P.x/T),Math.floor((P.y-2)/T))===WA;
  if(mx||my){
    // sumussa vene ajelehtii (paitsi nunnalla), ja tuulessa soutu hidastuu
    if(onWater){const a=fogDrift(S.time);if(a){const c=Math.cos(a),s=Math.sin(a);[mx,my]=[mx*c-my*s,mx*s+my*c];}}
    const len=Math.hypot(mx,my),sp=Math.min(maxStep,(onWater?95*rowFactor():HERO().speed)*dt);
    const nx=P.x+mx/len*sp, ny=P.y+my/len*sp;
    if(free(nx,P.y))P.x=nx;
    if(free(P.x,ny))P.y=ny;
    P.dir=Math.abs(mx)>Math.abs(my)?(mx<0?'left':'right'):(my<0?'up':'down');
    P.walk+=dt*12;
  } else P.walk=0;
  P.onWater=onWater;
  updateSlap(dt);
  // padon purku
  if(damAnim){
    damAnim.t+=dt;shake=4;
    const want=Math.min(world.damOrig.length,Math.floor(damAnim.t/0.28));
    while(damAnim.done<want){const [x,y,o]=world.damOrig[damAnim.done++];world[y][x]=o;burst((x+.5)*T,(y+.5)*T,'#9aa0a6',10);burst((x+.5)*T,(y+.5)*T,'#cfe8ff',8);}
    if(damAnim.t>3.4&&!damAnim.fish){damAnim.fish=true;for(let i=0;i<8;i++)setTimeout(spawnFish,i*180);}
    if(damAnim.t>5.2){damAnim=null;shake=0;showPaper('loppu',startFestival);}
  }
  // kalat
  updateCanoes(dt);
  if(AREA.id==='jukonen'){fishTimer-=dt;if(fishTimer<=0){fishTimer=S.f.damDown?0.7:2.2;spawnFish();}}
  for(let i=fishes.length-1;i>=0;i--){const f=fishes[i];f.t+=dt;if(f.t>f.dur){fishes.splice(i,1);if(!S.f.damDown)burst(f.x+f.dx,f.y,'#cfe8ff',3);}}
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g??380)*dt;if(p.life<=0)particles.splice(i,1);}
  if(!damAnim&&!endShown)travelUpdate(dt);
  weatherUpdate(dt);
  if(AREA.update)AREA.update(dt);
  saveTimer+=dt;if(saveTimer>5){saveTimer=0;save();}
}
function free(x,y){
  const l=x-7,r=x+7,t=y-6,b=y+3;
  for(const [cx,cy] of [[l,t],[r,t],[l,b],[r,b]])if(!walkable(Math.floor(cx/T),Math.floor(cy/T)))return false;
  for(const n of activeNpcs()){const f=feet(n.id);if(Math.abs(f.x-x)<14&&Math.abs(f.y-y)<10)return false;}
  return true;
}

/* ---------------- Aloitus ja loppu ---------------- */

function startGame(state){
  S=state;
  S.fund??=0;S.stock??={};S.brew??={};S.cust??={};S.support??=80;S.area??='jukonen';S.turned??={};S.cards??=[];S.visited??={};
  if(S.f.tutkimus){giveCard('taimen',true);giveCard('teho',true);}   // vanhat tallennukset
  syncEpiBuildings();applyEpiSpots();weatherForce(festOn()?'aurinko':null);
  setArea(S.area);
  if(S.f.tutkimus&&!S.f.paper_act1)setTimeout(()=>showPaper('act1',busNews),600);
  if(S.f.damDown&&!S.f.juhlat)setTimeout(startFestival,800);   // vanhat tallennukset: juhlat alkavat
  P={x:S.px,y:S.py,dir:'down',walk:0,onWater:false};
  $('title').style.display='none';$('hud').style.display='flex';
  if(isTouch)$('controls').style.display='block';
  endShown=false;cancelNav();slap=null;particles.length=0;fishes.length=0;canoes.length=0;damAnim=null;
  updateHud();save();
  // uusi peli: ensin intro, sitten kellot soivat ja sankari herää luostarissa
  if(S.time<1)showIntro(()=>{
    sfx.bells();
    setTimeout(()=>say(hn(),[S.hero==='munkki'
      ?"The bells of Valumo are ringing. The abbot has called for me. Something important is afoot."
      :"The bells of Tuikkula are ringing. The abbess has called for me. Something important is afoot."]),400);
  });
}
function showEnd(){
  sfx.bells();sfx.win();
  endShown=true;const m=Math.floor(S.time/60),s=Math.floor(S.time%60);
  $('endText').textContent=`${hn()} had the Pattoo dam taken down! Lake trout can swim up the river to Jukovesi again, and canoes are shooting the rapids once more. Time taken: ${m} min ${s} s.`;
  $('endScreen').style.display='flex';
}
$('btnExplore').onclick=()=>{$('endScreen').style.display='none';endShown=false;};
$('btnRestart').onclick=()=>{clearSave();location.reload();};
// Sankarin valinta aloittaa uuden pelin. Jos tallennettu peli on olemassa, kysytään ensin.
let pendingHero=null;
const heroName=h=>h==='munkki'?"Brother Paavali":"Sister Anna";
function newGame(hero){clearSave();$('newConfirm').style.display='none';startGame(newState(hero));}
document.querySelectorAll('.card').forEach(c=>c.onclick=()=>{
  const sv=loadSave();
  if(!(sv&&sv.hero))return newGame(c.dataset.hero);
  pendingHero=c.dataset.hero;
  $('ncText').textContent=`Start a new game with ${heroName(pendingHero)}? The saved game (${heroName(sv.hero)}) will be deleted.`;
  $('newConfirm').style.display='block';$('newConfirm').scrollIntoView({block:'center',behavior:'smooth'});
});
$('ncYes').onclick=()=>{if(pendingHero)newGame(pendingHero);};
$('ncNo').onclick=()=>{pendingHero=null;$('newConfirm').style.display='none';};
['munkki','nunna'].forEach(h=>{const c=$('pv-'+h).getContext('2d');c.scale(3,3);drawPerson(c,16,30,LOOKS[h],'down',0);});
const saved=loadSave();
if(saved&&saved.hero){
  const b=document.createElement('button');b.className='btn';
  const min=Math.floor((saved.time||0)/60);
  b.textContent=`▶ Continue game (${heroName(saved.hero)}${min?` · ${min} min`:''})`;
  $('titleSub').textContent="Continue your saved game, or start a new one by choosing a hero.";
  b.onclick=()=>startGame(saved);$('contWrap').appendChild(b);
}

let last=performance.now();
function loop(now){const dt=Math.min(0.05,(now-last)/1000);last=now;update(dt);render(now/1000);requestAnimationFrame(loop);}
requestAnimationFrame(loop);
