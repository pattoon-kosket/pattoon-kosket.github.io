'use strict';
/* Peli: ohjaus, kamera, tapahtumat ja piirtosilmukka */
const $=id=>document.getElementById(id);
const game={mode:'alku',stage:0,quest:0,shake:0,time:0,hero:'munkki',yaw:0,pitch:.2,dist:7.5,boatOn:false,cine:0,q:1,slow:1,seen:false};
let renderer,scene,camera,sun,sky,player,boat,pier,kaarina,osinkonen,eero,matti,sergei,marina,suni,sanna,ilarion,rauno,blast,fuse,bottle,glass,zzz=[],net,roll,rack,boom,trouts=[];
const pl={p:new THREE.Vector3(),yaw:0,v:0,ph:0},bt={p:new THREE.Vector3(),yaw:0,v:0,ph:0};
const keys={},joy={x:0,y:0,id:null};
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);

function build(){
  renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  $('view').appendChild(renderer.domElement);
  scene=new THREE.Scene();scene.fog=new THREE.FogExp2(FOG,.0026);camera=new THREE.PerspectiveCamera(58,1,.25,1100);
  scene.add(new THREE.HemisphereLight(new THREE.Color(.60,.70,.92),new THREE.Color(.30,.24,.17),2.0));
  sun=new THREE.DirectionalLight(new THREE.Color(1,.80,.58),3.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const s=sun.shadow.camera;s.left=s.bottom=-52;s.right=s.top=52;s.near=10;s.far=320;sun.shadow.bias=-.0006;sun.shadow.normalBias=.12;scene.add(sun,sun.target);
}
const steps=[
  ["Shaping the shores of Jukovesi…",()=>{sky=makeSky();scene.add(sky);makeTerrain(scene);}],
  ["Growing the forest…",()=>makeForest(scene)],
  ["Rolling rocks into the rapids…",()=>makeRocks(scene)],
  ["Building Pattoo and Valumo…",()=>makeBuildings(scene)],
  ["Building Tuikkula and Pieleksa…",()=>makeTowns(scene)],
  ["Pouring the dam…",()=>{makeDam(scene);initWater();makeWater(scene);makeMist(scene);}],
  ["Filling the lake…",()=>{for(let i=0;i<160;i++)stepWater(1/60);updateWaterMesh();actors();}],
];
function actors(){
  // rantaviiva kylästä kohti järven keskustaa
  const dx=.62,dz=-.785;let t=0;while(groundY(VILLAGE[0]+dx*t,VILLAGE[1]+dz*t,false)>LAKE0+.15&&t<70)t+=.4;
  const sx=VILLAGE[0]+dx*t,sz=VILLAGE[1]+dz*t;pier=makePier();pier.rotation.y=Math.atan2(dx,dz);pier.position.set(sx+dx*5,LAKE0,sz+dz*5);scene.add(pier);
  game.shore=[sx,sz,dx,dz];
  boat=makeBoat();scene.add(boat);
  const put=(k,x,z,y)=>{const g=person(CAST[k]);g.position.set(x,meshY(x,z),z);g.rotation.y=g.home=y;scene.add(g);return g;};
  kaarina=put('kaarina',ENGINE[0]-3,ENGINE[1],-1.2);osinkonen=put('osinkonen',ENGINE[0]-1.4,ENGINE[1]+2.2,-1.6);
  eero=put('eero',sx+dx*.5+2.6,sz+dz*.5+1.6,2.9);matti=put('matti',MATTI[0]+3,MATTI[1]-1,1.6);
  sergei=put('sergei',-51.5,-299.5,-.9);marina=put('marina',-43.5,41.5,.9);sergei.nm="Abbot Sergei";marina.nm="Abbess Marina";
  suni=put('suni',FIRE.p.x+1.25,FIRE.p.z-1.15,-.9);fieldCamp(scene);sanna=put('sanna',CAMP[0],CAMP[1],-2.2);ilarion=put('ilarion',CELLAR[0]+1.9,CELLAR[1]+2.6,.25);rauno=put('rauno',BLAST[0]+.2,BLAST[1]-1.15,-2.4);
  blast=blastBox();blast.position.set(BLAST[0],meshY(...BLAST),BLAST[1]);blast.rotation.y=.55;fuse=blastFuse();bottle=whiskyBottle();glass=dramGlass();scene.add(blast,fuse);rauno.fore[1].add(glass);glass.position.set(0,-.335,.035);glass.rotation.x=1.3;
  for(let i=0;i<3;i++){const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d');k.font='700 52px Georgia,serif';k.textAlign='center';k.fillStyle='#fff6e6';k.strokeStyle='rgba(30,20,12,.7)';k.lineWidth=5;k.strokeText('z',32,46);k.fillText('z',32,46);const z=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));zzz.push(z);scene.add(z);}
  net=netPile(BEACH[0],BEACH[1]);scene.add(net);rack=netRack();{const x=sx-dx*5+4.2,z=sz-dz*5+3.3;rack.position.set(x,meshY(x,z)-.04,z);rack.rotation.y=.67;}scene.add(rack);
  makeFest(scene);makeSeasons(scene);makeFolk(scene);
  boom=new THREE.Group();for(let i=0;i<17;i++){const b=mesh(boom,new THREE.SphereGeometry(.42,14,10),std('#e8641c',{roughness:.5}),-32+i*4,0,Math.sin(i*.4)*1.2);}boom.position.z=-41;scene.add(boom);
  for(let i=0;i<4;i++){const f=makeTrout();f.visible=false;f.scale.setScalar(1.7);scene.add(f);trouts.push({o:f,t:-i*1.7-1});}
  setHero('munkki');resetPlaces();
}
function setHero(h){game.hero=h;if(player)scene.remove(player);player=person(HEROES[h].o);scene.add(player);roll=netRoll();roll.position.set(.215,1.36,-.02);roll.visible=false;player.body.add(roll);}
function resetPlaces(){const[sx,sz,dx,dz]=game.shore,h=homeGate();pl.p.set(h[0],0,h[1]);pl.yaw=Math.atan2(abbot().position.x-h[0],abbot().position.z-h[1]);game.yaw=pl.yaw;game.pitch=.16;bt.p.set(sx+dx*10+dz*-2.3,LAKE0,sz+dz*10+dx*2.3);bt.yaw=Math.atan2(dx,dz);bt.v=0;game.boatOn=false;}

/* ---- Tehtävä ja toiminnot ---- */
const near=(o,d)=>Math.hypot(pl.p.x-o.x,pl.p.z-o.z)<d;
const onPier=(x,z)=>{const c=Math.cos(-pier.rotation.y),s=Math.sin(-pier.rotation.y),a=x-pier.position.x,b=z-pier.position.z,u=a*c+b*s,v=-a*s+b*c;return Math.abs(u)<1.15&&Math.abs(v)<6.6;};
function landing(){for(let r=2;r<8;r+=1)for(let a=0;a<6.28;a+=.4){const x=bt.p.x+Math.cos(a)*r,z=bt.p.z+Math.sin(a)*r,y=groundY(x,z);if((y>water.level+.12&&y<water.level+2.2)||onPier(x,z))return[x,z];}return null;}
function action(){
  if(game.mode!=='peli')return null;
  if(game.boatOn){const l=landing(),q=mkAction();if(q)return q;return l&&{t:"Go ashore",f:()=>{game.boatOn=false;pl.p.set(l[0],footY(l[0],l[1]),l[1]);bt.v=0;}};}
  {const q=epiAction();if(q)return q;}{const q=mkAction();if(q)return q;}
  if(rockOn()){const q=rockAction();if(q)return q;}
  if(festOn()){const E=fest.extra;if(near(E.ylipaimen.position,3))return{t:"Talk to Ylipaimen",f:talkYlipaimen};if(near(E.jussi.position,3.2))return{t:"Talk to Jussi",f:talkJussi};
    for(const n in FEST_TALK){const p=E[n]||folk(n);if(p.visible&&near(p.position,n==='joutsen'?4.6:2.7)){const q=FEST_TALK[n];return{t:({joutsen:"Talk to Joutsen",marski:"Talk to Marski",savolainen:"Talk to Savolainen",outilainen:"Talk to Outilainen",kaarina:"Talk to Kaarina",osinkonen:"Talk to Osinkonen",eero:"Talk to Eero",matti:"Talk to Matti",sanna:"Talk to Sanna",ilarion:"Talk to Ilarion"})[n],f:()=>say([q],null,p)};}}}
  const ab=abbot();const wk=game.hero==='munkki'?STILL:HERBS;if(near(ab.position,3.2)&&!festOn()&&!(needGoods()&&near({x:wk[0],z:wk[1]},4.2))&&!(game.quest>0&&game.quest!==8&&Math.hypot(pl.p.x-wk[0],pl.p.z-wk[1])<Math.hypot(pl.p.x-ab.position.x,pl.p.z-ab.position.z)))return{t:game.hero==='munkki'?"Talk to Sergei":"Talk to Marina",f:talkAbbot};
  if(near(matti.position,3)&&canSell('matti')&&game.quest!==2)return{t:"Sell to Matti",f:()=>sellTalk('matti',matti)};
  {const q=storyAction();if(q)return q;}
  if(game.quest===2&&near({x:BEACH[0],z:BEACH[1]},4))return{t:"Pick up the net",f:takeNet};
  if(rauno.visible&&near(rauno.position,3.4))return{t:game.quest===9?"Start the tasting":"Talk to Raju-Rauno",f:talkRauno};if(near(ilarion.position,3.2))return{t:"Talk to Ilarion",f:talkIlarion};
  if(near(suni.position,3.6))return{t:"Talk to Suni the hermit",f:talkSuni};if(near(sanna.position,3.8))return{t:"Talk to Sanna",f:talkSanna};
  if(near(matti.position,3))return{t:"Talk to Matti",f:talkMatti};
  if(game.stage<2&&near(kaarina.position,3.6))return{t:"Talk to Kaarina",f:talkKaarina};
  if(game.stage===3&&near(kaarina.position,3.4))return{t:"Talk to Kaarina",f:()=>say([["Kaarina the engineer","Can you hear it? That is the sound of a free river."]],null,kaarina)};
  if(near(osinkonen.position,2.6)&&game.stage<3)return{t:"Talk to Osinkonen",f:talkOsku};
  if(near(osinkonen.position,2.6))return{t:"Talk to Osinkonen",f:()=>say([["CEO Osinkonen",game.stage===3?"The dividend just flowed past. I saw it myself.":"This dam is an excellent investment. It isn't going anywhere."]],null,osinkonen)};
  if(near(eero.position,3))return{t:game.quest===3?"Give the net to Eero":"Talk to Eero",f:talkEero};
  if(game.quest>3&&!season.winter&&near(bt.p,game.stage===3?18:9))return{t:"Get in the boat",f:()=>{game.boatOn=true;if(game.stage<1)game.stage=1;game.yaw=bt.yaw;save();}};
  return null;
}
const abbot=()=>game.hero==='munkki'?sergei:marina,abbotName=()=>game.hero==='munkki'?"Abbot Sergei":"Abbess Marina",hn=()=>HEROES[game.hero].name;
/* Tavoite: teksti ja paikka, johon merkki osoittaa */
const goal=()=>winterGoal(goal0());
function goal0(){
  {const g=epiGoal();if(g)return g;}
  {const g=storyGoal();if(g)return g;}
  if(game.stage===3){if(game.quest===11)return game.boatOn?["The Rapids Festival is starting! Row to the dam shore or travel from the map.",{x:29,y:14,z:-42}]:["The Rapids Festival is starting! Talk to Ylipaimen by the river.",head(fest.extra.ylipaimen)];if(game.quest===12)return["The river deck is open. Talk to Jussi Ulappa on the deck.",head(fest.extra.jussi)];return["The rapids are free. Enjoy the festival!"];}
  if(game.quest===4&&game.boatOn)return["Row to the hermit's island and go ashore.",{x:ISLE[0]-11,y:14,z:ISLE[1]+13}];
  if(game.quest===4&&Math.hypot(pl.p.x-ISLE[0],pl.p.z-ISLE[1])<24)return["Talk to Suni the hermit by the campfire.",head(suni)];
  const atDam=pl.p.x>-5&&pl.p.z>-50;
  if(game.quest===7)return["Raju-Rauno is going to blow up the dam! Stop him.",head(rauno)];
  if(game.quest===8)return game.boatOn||pl.p.z<-280?[game.hero==='munkki'?"Fetch the Koskenkuohu whisky from the Valumo cellar. Row across the lake to the monastery shore.":"Fetch Brother Ilarion to help. Row across the lake to the Valumo shore.",head(ilarion)]:[game.hero==='munkki'?"Fetch the Koskenkuohu whisky from the Valumo cellar. Get in the boat.":"Fetch Brother Ilarion from Valumo. Get in the boat.",{x:bt.p.x,y:bt.p.y+1.5,z:bt.p.z}];
  if(game.quest===9)return atDam&&!game.boatOn?["Give Rauno a whisky tasting.",head(rauno)]:["Go back to the dam. The Map button is the fastest way.",{x:29,y:14,z:-42}];
  if(game.quest===10)return atDam&&!game.boatOn?["Tell Kaarina that the dam can be opened.",head(kaarina)]:["Go back to Kaarina at the dam. The Map button is the fastest way.",{x:29,y:14,z:-42}];
  if(game.quest===5&&!game.boatOn&&pl.p.x>-5)return["Take the log-driving map to Sanna the biologist. Walk downstream past the power station to the white table.",head(sanna)];
  if(game.quest===5&&!game.boatOn)return["Take the log-driving map to Sanna the biologist below the dam. First get in the boat.",{x:bt.p.x,y:bt.p.y+1.5,z:bt.p.z}];
  if(game.quest===5&&game.boatOn)return["Take the map to Sanna. Row to the dam and go ashore on the right bank, by the buoys.",{x:29,y:13.5,z:-40}];
  if(game.stage===1&&game.boatOn)return["Row up to the dam and go ashore on the right bank.",{x:29,y:13.5,z:-40}];
  if(game.stage===1&&pl.p.x>-20)return["Talk to Kaarina the engineer next to the power station.",head(kaarina)];
  if(game.quest===0)return[game.hero==='munkki'?"Talk to Abbot Sergei.":"Talk to Abbess Marina.",head(abbot())];
  if(game.quest===1)return["Find Eero the fisherman on the pier.",head(eero)];
  if(game.quest===2)return["Find Eero's net on the western beach.",{x:BEACH[0],y:groundY(...BEACH)+1.2,z:BEACH[1]}];
  if(game.quest===3)return["Take the net back to Eero.",head(eero)];
  return["Get in the boat at the end of the pier.",{x:bt.p.x,y:bt.p.y+1.5,z:bt.p.z}];
}
const head=g=>({x:g.position.x,y:g.position.y+2.25,z:g.position.z});
function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,3600);}
function advance(q,t){game.quest=q;sound.win();if(t)toast(t);save();}
const SAVE='pattoon-kosket-3d-v1';
function save(){try{localStorage.setItem(SAVE,JSON.stringify({hero:game.hero,quest:game.quest,stage:game.stage===2?1:game.stage,been:[...game.been],st:ST}));}catch(e){}}
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SAVE));return s&&HEROES[s.hero]&&s.quest>0?s:null;}catch(e){return null;}}
function talkAbbot(){const A=abbotName(),h=hn(),g=abbot();
  if(game.quest===0)return say([[A,`Peace be with you, ${h}. I have been expecting you.`],[A,"The Pattoo dam has cut off the path of the lake trout. The fish can no longer swim up the river to spawn in Jukovesi."],[A,"The town is willing to consider taking down the dam, if someone sees the matter through from start to finish."],[h,"I will see to it. Where do I begin?"],[A,"Begin at the Pattoo pier. Eero the fisherman knows these waters better than anyone."],[A,"One more thing: a project like this costs money. We have set up the Rapids Fund, and you'll need it for your travels and for restoring the rapids."],[A,game.hero==='munkki'?"The distillery is right there by the cellar. Make whisky and wine and sell them to the villagers.":"The herb garden is right there by the church. Make candles and herbal tea and sell them to the villagers."],[A,game.hero==='munkki'?"The prayer path takes you to the village and back. Open the map, choose a place and press Go.":"The light of a candle takes you to the village and back. Open the map, choose a place and press Go."]],()=>{game.been.add('pattoo').add(game.hero==='munkki'?'valumo':'tuikkula');advance(1,"The monastery shop is open!");},g);
  say([[A,game.stage===3?"I heard the rapids all the way here. First I took it for thunder, then for a hymn of thanks.":game.quest===1?"Eero is on the pier. Give him my regards.":game.quest<4?"So first you help Eero. That is how things move forward: one knot at a time.":game.quest===4?"Suni the hermit doesn't say much. That is why he is worth listening to.":`God keep you on your way. Remember: ${goal()[0].charAt(0).toLowerCase()+goal()[0].slice(1)}`]],null,g);}
function talkEero(){const E="Eero the fisherman",h=hn();
  if(game.quest===3)return say([[E,"There it is! And hardly even tangled."],[E,season.winter?"The boat is frozen in. Here are some ice picks, you can get across on the ice. But first visit Suni the hermit on the island. He has an old log-driving map.":"Here are the oars, the boat is at the end of the pier. But first visit Suni the hermit on the island. He has an old log-driving map."],[h,"Thank you, Eero. Come and watch when the water goes."],[E,"I'll hear it from here."]],()=>advance(4,(season.winter?"You got the ice picks. Now you can go out on the ice.":"You got the oars. Now you can row.")),eero);
  if(game.quest===2)return say([[E,"The net is on the western shore, by Matti's cottage. It won't swim back by itself."]],null,eero);
  if(game.quest<=1)return say([[E,"Afternoon! From the monastery, I see."],[h,(season.winter?"I need to get across the lake on the ice. I'm going to have the Pattoo dam taken down.":"I need a boat. I'm going to have the Pattoo dam taken down.")],[E,(season.winter?"Hah! I've waited for that all my life. But first: the storm took my net, and without my net I'm not lending any ice picks.":"Hah! I've waited for that all my life. But first: the storm took my net, and without my net I'm not lending any oars.")],[E,"It must have drifted to the western beach, by Matti's cottage. Bring it back and I'll give you "+(season.winter?"the ice picks. The boat is frozen in.":'the boat.')]],()=>advance(2),eero);
  say([[E,game.stage===3?"Thirty years I waited for that sound.":game.quest===4?"Suni the hermit lives on the island in the middle of the lake. You'll see the smoke from far away.":(season.winter?"Keep the ice picks round your neck and stay on this side of the buoys. There's open water by the dam.":"The boat is at the end of the pier. Stay on this side of the buoys.")]],null,eero);}
function talkMatti(){const M="Matti from the cottage",h=hn();
  if(game.quest===2)return say([[M,"If you're after the net, it's right there on the shore. At first I took it for a hammock."],[h,"Did you try it?"],[M,"No comment."]],null,matti);
  say([[M,game.stage===3?"The waterline moved two metres. I got a sandy beach for free.":game.quest>2?"Say hello to Eero. And tell him it was a good hammock.":"Hmm, I wonder if my waterline will move when the dam comes down?"]],null,matti);}
function talkSuni(){const E="Suni the hermit",h=hn();
  if(game.quest===4)return say([[E,(season.winter?"It's not often anyone walks here across the ice. Sit down for a moment, the tea is hot.":"It's not often anyone rows out here. Sit down for a moment, the tea is hot.")],[h,"I'm trying to have the Pattoo dam taken down. Eero said you have an old log-driving map."],[E,"I remember the river before the dam. The rapids roared, and the trout leapt like silver."],[E,"Here. It shows the old channel, the rocks and the spawning beds."],[E,"Take it to Sanna the biologist. Papers speak to the council better than an old man's memories."],[E,(season.winter?"Walk across the ice":"Row")+" to the right bank by the dam, then walk downstream past the power station. Sanna is there by the white table."]],()=>{advance(5,"You got the old log-driving map.");openMap();},suni);
  say([[E,game.stage===3?"The lake is breathing again. Can you hear it?":game.quest<4?(season.winter?"Peace be with you, traveller. One does not walk on ice without ice picks. Ask Eero for them and come back. Then I will have something for you.":"Peace be with you, traveller. Come back when Eero has given you the oars. Then I will have something for you."):game.quest===6?"The map is in good hands now. Take the report to the mayor.":"A river remembers its way, when it is given room."]],null,suni);}
function talkSanna(){const E="Sanna the biologist",h=hn();
  if(game.quest===5)return say([[E,"The log-driving map! These are the very gravel beds I've been looking for."],[E,"The old channel runs right through the middle of the dam. That's where it should be opened."],[E,"Now I can show that the river has good spawning beds, if only the fish can get up there."],[E,"Here's the finished report. Take it to Mayor Lehtonen in Pattoo village."],[E,"Take these fact cards too. The trout is critically endangered, and the Pattoo station produces well under 0.1 per cent of Finland's electricity. They could be useful in debates."]],()=>{give('taimen','teho');advance(6);news(PAPER.act1(),()=>toast("You got the research report and 2 fact cards"));},sanna);
  say([[E,game.stage===3?"I've counted three trout already. The fourth one jumped before I could write it down.":game.quest>5?"Take the report to the mayor. The town hall is in Pattoo village, by the road.":"I'm studying the river below the dam. If I could find a map of the old channel, I could finish my research."]],null,sanna);}
/* Kartta piirretään pelin omasta maastosta. Paikat ovat nappeja kartan päällä. */
let mapCv=null;const MX=-192,MZ=-366,MW=322,MH=506,MS=3;
const mapX=x=>(x-MX)*MS,mapZ=z=>(z-MZ)*MS;
function drawMap(){
  mapCv=document.createElement('canvas');mapCv.width=MW*MS;mapCv.height=MH*MS;const g=mapCv.getContext('2d'),d=g.createImageData(MW,MH),H=new Float32Array((MW+1)*(MH+1)),w=(x,z,h)=>z<0?h<12:h<Math.max(LOW,bedY(z)+1.9)&&(Math.abs(x-riverX(z))<30||z>126);
  for(let j=0;j<=MH;j++)for(let i=0;i<=MW;i++)H[j*(MW+1)+i]=groundY(MX+i,MZ+j,false);
  const wet=(i,j)=>w(MX+i,MZ+j,H[clamp(j,0,MH)*(MW+1)+clamp(i,0,MW)]);
  for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const k=(j*MW+i)*4,a=H[j*(MW+1)+i],sh=clamp((H[(j+1)*(MW+1)+i+1]-a)*.35,-1,1),n=fbm(i*.05,j*.05),W=wet(i,j);let edge=0;for(const[p,q]of[[1,0],[0,1],[-1,0],[0,-1]])if(wet(i+p,j+q)!==W)edge=1;
    let r=214+n*22-11,g1=206+n*22-11,b=160+n*20-10;if(W){r=132+n*14;g1=172+n*12;b=184+n*10;}else{r-=sh*34;g1-=sh*34;b-=sh*30;}if(edge){r=66;g1=74;b=70;}d.data.set([r,g1,b,255],k);}
  const t=document.createElement('canvas');t.width=MW;t.height=MH;t.getContext('2d').putImageData(d,0,0);g.imageSmoothingQuality='high';g.drawImage(t,0,0,MW*MS,MH*MS);
  // metsä
  const r=rng(12);for(let i=0;i<900;i++){const x=MX+r()*MW,z=MZ+r()*MH;if(groundY(x,z,false)<(z<0?13.4:3)||Math.abs(x-riverX(z))<34&&z>-40||roadD(x,z)[0]<7||SPOTS.some(s=>Math.hypot(x-s[1],z-s[2])<24))continue;const X=mapX(x),Z=mapZ(z);g.fillStyle=i%3?'#5f7f45':'#4d6d3d';g.beginPath();g.moveTo(X,Z-15);g.lineTo(X+7,Z+5);g.lineTo(X-7,Z+5);g.fill();}
  // tiet
  g.lineCap=g.lineJoin='round';for(const[c,e]of[['#6d5a3c',5],['#f4e6bf',0]])for(const s of ROADSEG){if(s[0]>150)continue;g.strokeStyle=c;g.lineWidth=(s[4]>2.4?9:6)+e;g.beginPath();g.moveTo(mapX(s[0]),mapZ(s[1]));g.lineTo(mapX(s[2]),mapZ(s[3]));g.stroke();}
  // rakennukset
  const house=(x,z,s,c)=>{const X=mapX(x),Z=mapZ(z);g.fillStyle='#2b2420';g.beginPath();g.moveTo(X-s*1.25,Z);g.lineTo(X,Z-s*1.05);g.lineTo(X+s*1.25,Z);g.fill();g.fillStyle=c;g.fillRect(X-s,Z,s*2,s*1.15);g.fillStyle='#ffe3a0';g.fillRect(X-s*.25,Z+s*.3,s*.5,s*.85);},
  church=(x,z,s,wall,dome)=>{const X=mapX(x),Z=mapZ(z),dm=(a,b,q)=>{g.fillStyle=dome;g.beginPath();g.moveTo(a,b-q*2.1);g.bezierCurveTo(a+q*.3,b-q*1.3,a+q*1.35,b-q*1.2,a+q*.8,b);g.lineTo(a-q*.8,b);g.bezierCurveTo(a-q*1.35,b-q*1.2,a-q*.3,b-q*1.3,a,b-q*2.1);g.fill();g.strokeStyle='#a5711c';g.lineWidth=3.5;g.beginPath();g.moveTo(a,b-q*2);g.lineTo(a,b-q*2-15);g.moveTo(a-6,b-q*2-9);g.lineTo(a+6,b-q*2-9);g.stroke();};
    g.strokeStyle='#3b332b';g.lineWidth=3;g.fillStyle=wall;for(const[a,b,c,e]of[[-1.7,-.9,3.4,1.5],[-.6,-2.3,1.2,2.9]]){g.fillRect(X+a*s,Z+b*s,c*s,e*s);g.strokeRect(X+a*s,Z+b*s,c*s,e*s);}dm(X,Z-2.3*s,s*.85);dm(X-1.15*s,Z-.9*s,s*.5);dm(X+1.15*s,Z-.9*s,s*.5);g.fillStyle='#5a3a24';g.fillRect(X-s*.25,Z-s*.2,s*.5,s*.8);};
  church(-45,-314,25,'#fbf6ea','#2f7a55');church(-56,46,18,'#efe2c4','#2f6aa0');
  house(-124,-36,11,'#a8322a');house(-108,-26,12,'#a8322a');house(-127,-51,10,'#a8322a');house(-86,-32,14,'#e2c878');house(-155,-80,11,'#a8322a');house(-160,-24,10,'#7f7566');house(-31,-163,12,'#7a5a38');house(41,12,14,'#a7a39a');
  {const X=mapX(-107),Z=mapZ(-13);g.fillStyle='#2f6f9a';g.fillRect(X-15,Z-7,30,13);g.fillStyle='#f2ecdc';g.fillRect(X-13,Z-5,26,5);}
  {const X=mapX(38),Z=mapZ(56);g.fillStyle='#e3efe9';g.beginPath();g.moveTo(X-20,Z+12);g.lineTo(X,Z-16);g.lineTo(X+20,Z+12);g.fill();g.strokeStyle='#3b332b';g.lineWidth=3;g.stroke();}
  g.fillStyle='#4a4742';g.fillRect(mapX(-24),mapZ(-2.5),48*MS,15);g.fillStyle='#c9c4b8';g.fillRect(mapX(-24),mapZ(-2.5)+3,48*MS,4);
  g.font='600 84px "Grenze Gotisch",Georgia,serif';g.textAlign='center';g.fillStyle='#2f5561';g.fillText('Jukovesi',mapX(-30),mapZ(-226));
  for(const s of ISLETS)house(s[0],s[1]-2,10,'#a8322a');
  // pohjoisnuoli
  g.save();g.translate(mapX(108),mapZ(-335));g.fillStyle='#2b2420';g.beginPath();g.moveTo(0,-46);g.lineTo(17,26);g.lineTo(0,12);g.lineTo(-17,26);g.fill();g.font='700 32px Georgia,serif';g.fillText('P',0,58);g.restore();}
/* avain, x, z, nimen kohta kuvan alla, kuvaus, kulkuohje */
const SPOTS=[
  ['valumo',-45,-314,18,"A monks' monastery on the north shore of the lake. The green domes can be seen from afar. Home to Abbot Sergei and Brother Ilarion.",()=>season.winter?"Walk north across the ice, past the island.":"Row north, past the island."],
  ['saari',-32,-160,18,"Suni the hermit lives in a cabin in the middle of the island. You can see his campfire smoke from the lake.",()=>season.winter?"Walk across the ice from the Pattoo pier.":"Row from the Pattoo pier."],
  ['pattoo',-108,-40,20,"The village on the south shore of the lake: the pier and Eero, the town hall, the bus stop and the villagers.",()=>"The village is by the road on the south shore of the lake."],
  ['pato',26,-14,-6,"The power station and the dam. Kaarina and Osinkonen are here.",()=>season.winter?"Walk across the ice to the right bank by the dam.":"Row to the right bank by the dam, near the buoys."],
  ['tuikkula',-56,46,14,"A convent of nuns on the west bank of the rapids. Blue domes. Abbess Marina and Sister Ksenia are here.",()=>"Walk east along the Pattoo road, it ends at the convent."],
  ['sanna',38,58,18,"The camp of Sanna the biologist on the east bank.",()=>"Walk downstream from the power station."],
  ['juhlat',42,34,0,"The festival site on the east bank.",()=>"Walk downstream from the power station."],
  ['ranta',-140,-92,-6,"Matti's cottage and the western beach.",()=>"Walk west along the shore from Pattoo."],
  ['varasto',-160,-22,20,"An old storehouse with tools in it. Ville the lumberjack is nearby.",()=>"Walk west along the Pattoo road."],
  ['pieleksa',104,-34,0,"The next town. The council meets in the town hall.",()=>"You can only get there by bus from the Pattoo stop."]];
const placeName=k=>k==='juhlat'&&ST.epi?"Rapids Village":({ranta:"Beach",varasto:"Storehouse",pieleksa:'Pieleksa →'})[k]||PLACES[k][0];
function openMap(){
  if(!mapCv)drawMap();const c=$('mapc'),g=c.getContext('2d');c.width=mapCv.width;c.height=mapCv.height;g.drawImage(mapCv,0,0);
  if(game.quest>4){g.strokeStyle='#8d2d1b';g.lineWidth=7;g.setLineDash([16,12]);g.beginPath();for(let z=-62;z<=128;z+=4)g.lineTo(mapX(riverX(z)),mapZ(z));g.stroke();g.setLineDash([]);g.fillStyle='#8d2d1b';for(const z of[22,44,78,104])for(let i=0;i<9;i++){g.beginPath();g.arc(mapX(riverX(z))+Math.cos(i*2.4)*5*Math.sqrt(i),mapZ(z)+Math.sin(i*2.4)*5*Math.sqrt(i),3.2,0,7);g.fill();}}
  const T=mapTarget(),px=clamp(pl.p.x,MX+6,MX+MW-6),pz=clamp(pl.p.z,MZ+6,MZ+MH-6),pct=(e,x,z)=>{e.style.left=(x-MX)/MW*100+'%';e.style.top=(z-MZ)/MH*100+'%';};
  // reitti kohteeseen
  const near=T&&SPOTS.filter(s=>Math.hypot(s[1]-T[0],s[2]-T[1])<26&&(s[0]!=='juhlat'||festOn())).sort((a,b)=>Math.hypot(a[1]-T[0],a[2]-T[1])-Math.hypot(b[1]-T[0],b[2]-T[1]))[0];
  if(T){for(const[w2,col]of[[13,'#fff6e6'],[7,'#d2461a']]){g.strokeStyle=col;g.lineWidth=w2;g.lineCap='round';g.setLineDash([2,20]);g.beginPath();g.moveTo(mapX(px),mapZ(pz));g.lineTo(mapX(near?near[1]:T[0]),mapZ(near?near[2]+(near[0]==='valumo'?14:0):T[1]));g.stroke();}g.setLineDash([]);
    const a=mapX(near?near[1]:T[0]),b=mapZ(near?near[2]-(near[0]==='valumo'?4:0):T[1]);for(const[w2,col]of[[20,'#fff6e6'],[10,'#c0281a']]){g.lineWidth=w2;g.strokeStyle=col;g.beginPath();g.arc(a,b,near?56:24,0,7);g.stroke();}}
  const L=$('mapl');L.innerHTML='';const show=k=>{const s=SPOTS.find(q=>q[0]===k),here=Math.hypot(pl.p.x-s[1],pl.p.z-s[2])<34,been=game.been.has(k),tg=near&&near[0]===k;[...L.querySelectorAll('button')].forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
    $('mn').textContent=placeName(k).replace(' →','');$('mw').textContent=tg&&!here?`${T[2]} is here. ${Math.round(Math.hypot(T[0]-pl.p.x,T[1]-pl.p.z))} m`:'';$('md').textContent=s[4];const go=$('mgo'),dry=been&&PLACES[k]&&!byLand(k);go.hidden=here||!been||!PLACES[k]||dry;go.textContent=`Go to: ${placeName(k)}`;go.onclick=()=>travel(k);$('mh').textContent=here?"You are here.":dry?(season.winter?"You can't get there until you have ice picks. Ask Eero for them in Pattoo.":"You can't get there until you have oars. Ask Eero for them in Pattoo."):been&&PLACES[k]?'':(PLACES[k]?"Fast travel opens once you have been here. ":'')+s[5]();};
  for(const s of SPOTS){const k=s[0];if(k==='juhlat'&&!(festOn()||ST.epi&&game.been.has(k)))continue;const b=document.createElement('button');b.dataset.k=k;b.textContent=placeName(k);b.className=(near===s?'target ':'')+(game.been.has(k)?'been ':'')+(PLACES[k]?'':'minor');pct(b,s[1]+(({pato:38,pattoo:18,tuikkula:-22,sanna:14,varasto:-4})[k]||0),s[2]+s[3]);b.onclick=e=>{e.stopPropagation();show(k);};L.append(b);}
  for(const k of MKID){const p=k==='luhuvaiset'?mk.p.luhu1:mk.p[k];if(!p.visible||partyOn()&&p.position.z>20&&p.position.x>0)continue;const b=document.createElement('button'),ok=(ST.wv||{})[k];b.dataset.k='mk-'+k;b.className='mk'+(ok?' ok':'');b.textContent=MK[k].n.replace('The ','').split(' ')[0];pct(b,clamp(p.position.x,MX+12,MX+MW-14),p.position.z-6);b.onclick=e=>{e.stopPropagation();[...L.querySelectorAll('button')].forEach(q=>q.setAttribute('aria-pressed',q===b));$('mn').textContent=MK[k].n;$('mw').textContent=`${Math.round(Math.hypot(p.position.x-pl.p.x,p.position.z-pl.p.z))} m`;$('md').textContent=MK[k].at;$('mh').textContent=(ok?"You have met. ":"Walk close by and they will wave. ")+`Cottagers met: ${waved()}/10.`;$('mgo').hidden=true;};L.append(b);}
  if(T&&!near){const e=document.createElement('b');e.className='pin';e.textContent=T[2];pct(e,T[0],T[1]+14);L.append(e);}
  const y=document.createElement('i');y.innerHTML="<span>You</span><svg viewBox=\"-14 -14 28 28\" width=\"30\" height=\"30\" aria-hidden=\"true\"><path d=\"M0-12 9 10 0 5-9 10Z\" fill=\"#e8641c\" stroke=\"#fff6e6\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/></svg>";pct(y,px,pz);y.lastChild.style.transform=`rotate(${Math.atan2(Math.sin(pl.yaw),-Math.cos(pl.yaw))}rad)`;L.append(y);
  $('todo').textContent=goal()[0];show(near?near[0]:SPOTS.filter(s=>PLACES[s[0]]&&(s[0]!=='juhlat'||festOn())).sort((a,b)=>Math.hypot(a[1]-pl.p.x,a[2]-pl.p.z)-Math.hypot(b[1]-pl.p.x,b[2]-pl.p.z))[0][0]);
  game.mapT=performance.now();$('map').hidden=false;$('map').scrollTop=0;game.mode='kartta';}
const mapTarget=()=>{const q=game.quest,p=o=>[o.position.x,o.position.z],A=[...p(abbot()),abbotName().split(' ').pop()];if(q===0)return A;if(q===1||q===3)return[...p(eero),'Eero'];if(q===2)return[...BEACH,"The net"];if(q===4)return[...p(suni),'Suni'];if(q===5)return[...p(sanna),'Sanna'];
  if(q===6&&needGoods())return game.hero==='munkki'?[...STILL,"Distillery"]:[...HERBS,"Herb garden"];
  if(q===6)return ST.f.kierros?[-112.6,-12.4,"Bus"]:[...p(town.p.lehtonen),"Mayor"];if(q===7||q===9)return[...p(rauno),'Rauno'];if(q===8)return[...p(ilarion),'Ilarion'];
  if(q===10&&game.stage<2)return!ST.f.vaittely?[...p(osinkonen),'Osinkonen']:!ST.f.tyokalut?[...STORE,"Tools"]:[...p(kaarina),'Kaarina'];if(q===11)return[...p(fest.extra.ylipaimen),'Ylipaimen'];if(q===12)return[...p(fest.extra.jussi),'Jussi'];if(ST.f.epiDone)return null;return A;};
function closeMap(e){if(e&&performance.now()-game.mapT<700)return;$('map').hidden=true;if(game.mode==='kartta')game.mode='peli';}
function talkRauno(){const R='Raju-Rauno',h=hn(),m=game.hero==='munkki';
  if(game.quest>9)return say([[R,"…rapids… roaring… single malt…"]],null,rauno);
  if(game.quest===9)return tasting();
  if(game.quest===8)return say([[R,"You again. The fuse is almost straight."],[h,m?"Wait just a moment. I'll fetch something that would be a shame to blow up.":"Wait just a moment. I'll fetch Brother Ilarion."]],null,rauno);
  say([[R,"Raju-Rauno! Meetings, letters, coffee cups and boards. I'll settle this once and for all."],[R,"A crate of dynamite against the dam, bang, and the rapids are free!"],[h,"The blast would kill the trout and bring down the whole project. The dam will be opened safely and with a permit."],[R,"Permits! Coffee! You can wait, I won't."],[h,m?"This calls for a special bottle. There's a 12-year-old Koskenkuohu in the Valumo cellar.":"This calls for the brothers of Valumo and their special bottle. I'll fetch Brother Ilarion."]],()=>advance(8),rauno);}
function talkIlarion(){const I="Brother Ilarion",h=hn(),m=game.hero==='munkki';
  if(game.quest===8)return say(m?[[I,"Brother Paavali! Have you come to inspect the barrels?"],[h,"Raju-Rauno is at the dam with a crate of dynamite."],[I,"Good heavens. This calls for Koskenkuohu."],[I,"Twelve years in the barrel. Pour slowly and speak calmly."]]:[[I,"Sister Anna! It's not often that anyone "+(season.winter?"walks all this way across the ice.":'rows all this way.')],[h,"Raju-Rauno is at the dam with a crate of dynamite."],[I,"Raju-Rauno and dynamite? Good heavens."],[I,"This calls for Koskenkuohu. I'll fetch the special bottle from the cellar and come with you."]],()=>advance(9,m?"You got the Koskenkuohu, aged 12 years.":"Brother Ilarion is coming with you, and so is the bottle."),ilarion);
  say([[I,game.quest===9?(m?"Pour slowly. He mustn't notice that you're the one in a hurry.":"The bottle is ready. Talk to Rauno and we'll begin."):game.quest>9?(m?"An empty bottle and a dam in one piece? A fair trade, my brother.":"He's sleeping like a baby. Single malt, Sister. No blend."):"Single malt, my friend. No blend."]],null,ilarion);}
/* Maistajaiset: Rauno lämpenee lasi kerrallaan ja nukahtaa laatikon päälle */
function tasting(){const R='Raju-Rauno',m=game.hero==='munkki',S=m?hn():"Brother Ilarion",st=(a)=>()=>{game.dram=a;sound.clink();};
  game.dram=1;say([[S,"Before the bang, let's have a tasting. Valumo Single Malt, Koskenkuohu, twelve years old."],[R,"Single malt? Well… just a taste. Then we blow it up.",st(2)],[R,"Smooth. Smoky. Like the rapids before the dam…",st(3)],[R,"One more drop. A tiny one. The dam isn't going anywhere…",st(3)],['',"Raju-Rauno sits down on the crate of dynamite, sighs contentedly and falls asleep.",()=>{game.dram=0;game.quest=10;seatRauno();sound.snore();},rauno],[S,m?"Single malt, my brother. No blend.":"Single malt, Sister. No blend."]],()=>{game.dram=0;advance(10,"Explosion averted!");},rauno);}
function seatRauno(){ // uni laatikon päällä, turvassa padon reunalta
  const b=game.stage>=2?[41,-9]:BLAST,y=meshY(b[0],b[1]);blast.position.set(b[0],y,b[1]);const a=blast.rotation.y+Math.PI;
  if(game.quest>9)rauno.position.set(b[0]+Math.sin(a)*.10,y+.56-.845*rauno.scale.y,b[1]+Math.cos(a)*.10),rauno.rotation.y=rauno.home=a;
  else rauno.position.set(BLAST[0]+.2,meshY(BLAST[0]+.2,BLAST[1]-1.15),BLAST[1]-1.15),rauno.home=-2.4;}
/* Pikamatka kartalta: munkilla Rukouspolku, nunnalla Tuohuksen valo */
const PLACES={pattoo:['Pattoo'],saari:["Hermit's island"],pato:["The dam"],sanna:["Sanna's camp"],valumo:['Valumo'],juhlat:["Rapids Festival"],tuikkula:['Tuikkula']};
game.been=new Set();
function placePos(k){const[sx,sz,dx,dz]=game.shore;return k==='pattoo'?[sx-dx*3,sz-dz*3,2.47,-85,-70]:k==='saari'?[ISLE[0]-7,ISLE[1]+9,2.6,-47,-131]:k==='pato'?[ENGINE[0]-9,ENGINE[1]-7,.75,22,-47]:k==='sanna'?[CAMP[0]-3,CAMP[1]-7,.35,22,-47]:k==='juhlat'?[43.6,32.0,.2,22,-47]:k==='tuikkula'?[-38,38,-.9,-85,-70]:[CELLAR[0]+5,CELLAR[1]+8,-2.75,-56,-287];}
function goPlace(k){const p=placePos(k);game.boatOn=false;pl.p.set(p[0],footY(p[0],p[1]),p[1]);pl.v=0;game.yaw=pl.yaw=p[2];game.pitch=.16;
  let x=p[3],z=p[4];const l=Math.hypot(-10-x,-165-z)||1,ux=k==='saari'?-.45:(-10-x)/l,uz=k==='saari'?.89:(-165-z)/l;for(let i=0;i<14&&!(waterAt(x,z).d>1.3&&z<-45);i++){x+=ux*1.5;z+=uz*1.5;}bt.p.set(x,water.level,z);bt.yaw=Math.atan2(-10-x,-165-z);bt.v=0;camera.position.y+=1e4;}
function travel(k){if(!game.been.has(k)||!byLand(k))return;closeMap();const v=$('glow');v.className='on';game.mode='matka';sound.bell();setTimeout(()=>{goPlace(k);game.mode='peli';toast(`${game.hero==='munkki'?'Prayer path':'Candlelight'}: ${placeName(k)}`);v.className='';},900);}
function notePlaces(){for(const k in PLACES)if(!game.been.has(k)&&(k!=='juhlat'||festOn())){const p=placePos(k);if(!game.boatOn&&Math.hypot(pl.p.x-p[0],pl.p.z-p[1])<20){game.been.add(k);if(game.quest>0)save();}}}
function takeNet(){net.visible=false;roll.visible=true;advance(3,"You found Eero's net.");}
const headTop=()=>V3(player.position.x,player.position.y+1.86,player.position.z);dam.hat=headTop;
function syncQuest(){const hh=!!game.helm&&game.stage<3;if(hh&&player.hh!==game.hero){player.hat&&player.hat.removeFromParent();player.hat=hardHat(HEROES[game.hero].o.hat);player.head.add(player.hat);player.hh=game.hero;}if(player.hat)player.hat.visible=hh;net.visible=game.quest<3;roll.visible=game.quest===3;rack.visible=game.quest>3;boat.oars.forEach(o=>o.visible=game.quest>3);{const m=game.hero==='munkki',q=game.quest;rauno.visible=blast.visible=q>5;fuse.visible=q>5&&q<10&&game.stage<2;glass.visible=game.dram>1;
    const at=!m&&q>8;if(festOn())ilarion.at=null;else if(ilarion.at!==at){ilarion.at=at;const x=at?BLAST[0]+1.9:CELLAR[0]+1.9,z=at?BLAST[1]-2.0:CELLAR[1]+2.6;ilarion.position.set(x,meshY(x,z),z);ilarion.rotation.y=ilarion.home=at?-1.2:.25;}
    const who=m?player:ilarion;bottle.visible=q===9||game.dram>0;if(bottle.visible&&bottle.parent!==who.fore[1]){who.fore[1].add(bottle);bottle.position.set(0,-.36,.05);bottle.rotation.set(1.25,0,0);}}}
let talkQ=[],talkEnd=null,talkWith=null,talkWho=null;
function say(l,end,w){$('toast').hidden=true;talkQ=l.slice();talkEnd=end;talkWith=w;game.mode='puhe';pl.v=0;nextLine();}
function nextLine(){const l=talkQ.shift();if(!l){$('talk').hidden=true;game.mode='peli';talkWho=null;camera.position.y+=1e4;const e=talkEnd;talkEnd=null;if(e)e();return;}$('talk').hidden=false;if(l[2])l[2]();const X=fest.extra,N={'Kansanedustaja Ylipaimen':X.ylipaimen,'Jussi Ulappa':X.jussi,'Insinööri Kaarina':kaarina,'Raju-Rauno':rauno,'Veli Ilarion':ilarion};talkWho=l[3]||(l[0]===hn()?player:talkWith&&talkWith.nm===l[0]?talkWith:l[0].includes('Osinkonen')?osinkonen:N[l[0]]||PEOPLE().find(p=>p.nm===l[0]&&p.visible)||talkWith);$('who').textContent=l[0];$('line').textContent=l[1];}
function talkKaarina(){const h=hn(),K="Kaarina the engineer";
  if(game.quest<7)return say([[K,"This dam has stood here for decades. I can't do anything without a decision by the company's board."]],null,kaarina);
  if(game.quest<10)return say([[K,game.quest===7?"Talk to Rauno. He won't listen to me, I have forms.":"I'm keeping an eye on Rauno. Do hurry."]],null,kaarina);
  if(!ST.f.vaittely)return say([[K,"I heard what happened. Rauno is asleep, and the dynamite is being taken somewhere safe. Well done."],[K,"But I need a demolition permit. Osinkonen is right over there, and the board is sitting in the turbine hall."]],null,kaarina);
  if(!ST.f.tyokalut)return say([[K,"The permit is in order, but we need tools. Fetch them from the old storehouse in Pattoo village."]],null,kaarina);
  say([[K,"Rauno has been moved to safety. He didn't even wake up. His dynamite is now in the seam of the dam, with a permit."],["Kaarina the engineer","Demolition permit and tools. All in order!"],["Kaarina the engineer","The machines are stopped, the fish have been moved to safety and the banks downstream are clear of people. The fuse burns for four seconds, then comes the bang."],["Kaarina the engineer","Take this helmet and do up the chin strap. When the pressure lets go, rocks will fly all the way to the bank.",()=>{game.helm=true;sound.pluck(660,0,.25);}],["CEO Osinkonen","What about the dividends?!"],[h,"They're about to go with the flow."]],breach,kaarina);}
function breach(){sound.init();game.mode='murto';game.helm=true;if(!game.vr){game.boatOn=false;pl.p.set(22.7,footY(22.7,24.6),24.6);pl.yaw=player.rotation.y=Math.atan2(-22.7,-24.6);}game.stage=2;game.quest=Math.max(10,game.quest);seatRauno();sanna.position.set(CAMP[0]+4.5,meshY(CAMP[0]+4.5,CAMP[1]-1),CAMP[1]-1);game.cine=0;startBreach();$('bars').className='on';$('skip').hidden=false;}
function endCine(){if(!game.vr)dam.tidy(!!ST.epi);game.mode='peli';game.stage=3;game.quest=Math.max(11,game.quest);fest.cut=0;save();game.slow=1;$('bars').className='';$('skip').hidden=true;pl.p.set(27.5,14,-7);game.boatOn=false;game.yaw=pl.yaw=-.75;game.pitch=.22;if(!game.seen){game.seen=true;setTimeout(()=>{if(game.mode!=='peli')return;$('paper').hidden=false;sound.whoosh();sound.bell();},3500);}}
function replay(){$('paper').hidden=true;resetDam();for(let i=0;i<mist.max;i++){mist.l[i*2]=0;mist.a[i*4+1]=0;}bt.p.y=LAKE0;breach();}

/* ---- Purun kamera-ajot: [alku, loppu, paikka A, paikka B, katse A, katse B, kuvakulma] ---- */
const SHOTS=[[0,5.8,[15,5.2,46],[11,5.0,39],[0,7.0,0],[0,7.4,0],46],[5.8,8.6,[12,8,42],[13.5,10.5,45.5],[0,6,0],[.6,5,4],50],[8.6,12.2,[27.6,18.6,31.4],[26.6,18.0,29.9],[10,12.6,8],[9,12.2,8],54],[12.2,15.1,[15,13,50],[17,17,54],[1.4,3,9],[2,2,14],50],[15.1,21.6,[-5,25,60],[1,19,84],[1,2,10],[4,-3,40],52],[21.6,29.1,[5,18,-23],[3,15.5,-15],[1,3,16],[3,-1,34],56],[29.1,37.6,[22,3,92],[19,4.5,74],[2,-1,56],[1,3,20],50]];
const CINE=37.6;
function cineCam(t){const s=SHOTS.find(s=>t<s[1])||SHOTS[SHOTS.length-1],k=clamp((t-s[0])/(s[1]-s[0]),0,1),e=k*k*(3-2*k)*.6+k*.4;
  const L=(a,b)=>V3(lerp(a[0],b[0],e),lerp(a[1],b[1],e),lerp(a[2],b[2],e)),p=L(s[2],s[3]),l=L(s[4],s[5]);p.y=Math.max(p.y,groundY(p.x,p.z)+1.4,waterAt(p.x,p.z).d>.1?waterAt(p.x,p.z).y+1.6:-99);camera.position.copy(p);
  const f=camera.aspect<1?s[6]*1.36:s[6];if(Math.abs(camera.fov-f)>.01){camera.fov=f;camera.updateProjectionMatrix();}camera.lookAt(l);}

function input(){let x=joy.x,y=joy.y;if(keys.KeyA||keys.ArrowLeft)x-=1;if(keys.KeyD||keys.ArrowRight)x+=1;if(keys.KeyW||keys.ArrowUp)y+=1;if(keys.KeyS||keys.ArrowDown)y-=1;const l=Math.hypot(x,y);return l>1?[x/l,y/l]:[x,y];}
const turn=(a,b,k)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*k;};
function footY(x,z){let y=meshY(x,z);for(let i=0;i<6;i++){const a=i*1.047;y=Math.max(y,lerp(y,meshY(x+Math.sin(a)*.24,z+Math.cos(a)*.24),.55));}return onBridge(x,z)?brY(x):iceAt(x,z)?Math.max(y,water.level+.03):onDeck(x,z)?DECK.y:onPier(x,z)?Math.max(water.level+.5,y):y;}   // rinteessä helma pysyy maan päällä
/* Kaukana olevilta hahmoilta jätetään pois silmien yksityiskohdat ja varjot, jotta juhlaväki ei hidasta peliä */
function lodPerson(g){const d=Math.hypot(camera.position.x-g.position.x,camera.position.z-g.position.z),l=d<11?2:d<19?1:0;if(g.lod===l)return;g.lod=l;const h=g.head;h.brows.visible=l>0;h.eyes.forEach(e=>e.visible=l>0);h.lids.forEach(e=>e.visible=l>0);g.traverse(o=>{if(o.isMesh&&o.material!==EYEM)o.castShadow=l>1;});g.body.children.forEach(o=>{if(o.isMesh)o.castShadow=l>0;});}
/* Koskijuhlilla kaikki ovat iloisia ja tanssivat bluesin tahdissa. Tyyli vaihtuu kahden tahdin välein. Puhekumppani pysähtyy juttelemaan */
const DANCE=new Map();
function dancePose(g,d){if(rockOn())return kfPose(g,d);if(!festOn()||g===rauno||!(fest.dancers.has(g)||MKF[g.mk]&&d<60&&Math.hypot(g.position.x-42,g.position.z-38)<16))return{};const bar=blues.on?blues.bar:Math.floor(game.time/2.16),X=fest.extra,talk=talkWith===g||talkWho===g,own=g===X.joutsen||g===X.jussi||g===X.marski||g===X.ylipaimen&&!fest.cut,calm=g===sergei||g===marina||g===ilarion;let i=DANCE.get(g);if(i===undefined)DANCE.set(g,i=DANCE.size);
  return{happy:1,cheer:0,groove:talk||g===X.joutsen||game.mode==='kirje'&&g===X.ylipaimen?0:g===X.jussi?.45:own||calm?.7:1,dance:talk||own?undefined:calm?3:g===osinkonen?1:[0,1,2,1][(i+(bar>>1))%4]};}
const PEOPLE=()=>[kaarina,osinkonen,eero,matti,sergei,marina,suni,sanna,ilarion,rauno,...townPeople(),...festPeople(),...epiPeople(),...kf.crowd,...kf.band,...mkAll()];
const steep=(x,z)=>Math.hypot(groundY(x+.5,z)-groundY(x-.5,z),groundY(x,z+.5)-groundY(x,z-.5));
function canStand(x,z,y){if(onPier(x,z))return true;if(onBridge(x,z))return pl.p.y>brY(x)-.7;
  if(festOn()){if(onDeck(x,z)&&(pl.p.y>DECK.y-.3||x>DECK.x1-.4))return game.quest>11?!(Math.hypot(x-fest.extra.jussi.position.x,z-fest.extra.jussi.position.z)<.7&&Math.hypot(x-fest.extra.jussi.position.x,z-fest.extra.jussi.position.z)<Math.hypot(pl.p.x-fest.extra.jussi.position.x,pl.p.z-fest.extra.jussi.position.z)):x>DECK.x1+.25&&true;if(x>DECK.x0-.2&&x<DECK.x1+.2&&z>DECK.z0-.35&&z<DECK.z1+.35)return false;}const g=meshY(x,z),w=waterAt(x,z);
  const closer=(ox,oz,q)=>{const d=Math.hypot(x-ox,z-oz);return d<q&&d<Math.hypot(pl.p.x-ox,pl.p.z-oz);};
  if(mkBlock(closer))return false;if(PEOPLE().some(n=>n.visible&&closer(n.position.x,n.position.z,.75))||ROCKS.some(o=>Math.abs(o[0]-x)<2&&closer(o[0],o[1],o[2]+.2)))return false;if(iceAt(x,z)&&!hasNask()&&(onPier(pl.p.x,pl.p.z)||!iceAt(pl.p.x,pl.p.z))){iceNo.hit=true;return false;}if(iceAt(x,z))return Math.abs(x)<186&&z>-345&&!SOLID.some(s=>Math.hypot(x-s[0],z-s[1])<s[2]);if(w.d>.45)return false;if(g-y>.62)return false;const st=steep(x,z);if(st>.95&&st>steep(pl.p.x,pl.p.z))return false;if(x>190?Math.hypot(x-PIE[0],z-PIE[1])>38:Math.abs(x)>186||z>165||z<-345)return false;{const d=Math.hypot(x-STORE[0],z-STORE[1]);if(Math.abs(d-5.6)<.6&&!(ST.f.rock&&(town.roll??1)>=1&&Math.abs(z-STORE[1])<1.35&&x>STORE[0])&&!(Math.abs(Math.hypot(pl.p.x-STORE[0],pl.p.z-STORE[1])-5.6)<.6))return false;if(closer(rockAt()[0],rockAt()[1],1.75))return false;}return !SOLID.some(s=>Math.hypot(x-s[0],z-s[1])<s[2]);}
function movePlayer(dt){
  const[ix,iy]=game.mode==='peli'?input():[0,0],m=Math.hypot(ix,iy);
  if(game.boatOn){
    bt.v+=((iy>0?iy*8.4*rowK():iy*2.6)-bt.v)*Math.min(1,dt*.9);bt.yaw+=fogDrift()*dt*clamp(bt.v/4,0,1);bt.yaw-=ix*dt*(1.05)*(iy<-.2?-1:1);
    const nx=bt.p.x+Math.sin(bt.yaw)*bt.v*dt,nz=bt.p.z+Math.cos(bt.yaw)*bt.v*dt;
    if(nz<-43&&waterAt(nx,nz).d>.5&&waterAt(nx+Math.sin(bt.yaw)*2*Math.sign(bt.v),nz+Math.cos(bt.yaw)*2*Math.sign(bt.v)).d>.3){bt.p.x=nx;bt.p.z=nz;}else{bt.v*=.86;const ok=a=>{const q=bt.yaw+a,x=bt.p.x+Math.sin(q)*3.2,z=bt.p.z+Math.cos(q)*3.2;return z<-43&&waterAt(x,z).d>.5;};for(const a of[.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.4,-2.4])if(ok(a)){bt.yaw+=Math.sign(a)*dt*1.5;break;}}   // rannan osuessa vene kääntyy vapaaseen suuntaan
    bt.ph-=dt*(bt.v*.42+Math.abs(ix)*1.2*(bt.v<-.1?-1:1));game.yaw=turn(game.yaw,bt.yaw,Math.min(1,dt*(drag.id===null?1.3:0)));
    if(Math.abs(bt.v)>1&&Math.random()<dt*7){const s=Math.random()<.5?-1:1,c=Math.cos(bt.yaw),n=Math.sin(bt.yaw);puff(bt.p.x+c*s*2.6,water.level+.1,bt.p.z-n*s*2.6,0,1.2,0,.09,.5,.8,1);}
    pl.p.set(bt.p.x,bt.p.y,bt.p.z);pl.yaw=bt.yaw;
  }else{
    pl.v+=(m*(iceAt(pl.p.x,pl.p.z)?7.6:4.6)-pl.v)*Math.min(1,dt*9);
    if(m>.05){const a=game.yaw+Math.atan2(-ix,iy);pl.yaw=turn(pl.yaw,a,Math.min(1,dt*10));const y=pl.p.y,sx=Math.sin(a)*pl.v*dt,sz=Math.cos(a)*pl.v*dt;
      for(const t of[0,.5,-.5,1,-1,1.45,-1.45]){const c=Math.cos(t),q=Math.sin(t),mx=(sx*c+sz*q)*(1-Math.abs(t)*.3),mz=(sz*c-sx*q)*(1-Math.abs(t)*.3);if(canStand(pl.p.x+mx,pl.p.z+mz,y)){pl.p.x+=mx;pl.p.z+=mz;break;}}   // esteen voi kiertää liukumalla
      if(drag.id===null&&iy>-.3)game.yaw=turn(game.yaw,pl.yaw,Math.min(1,dt*.9));}
    const o0=Math.floor(pl.ph/Math.PI);pl.ph+=dt*pl.v*1.72;if(pl.v>.6&&Math.floor(pl.ph/Math.PI)!==o0)sound.step(onPier(pl.p.x,pl.p.z));const fy=footY(pl.p.x,pl.p.z);pl.p.y=Math.max(pl.p.y+(fy-pl.p.y)*Math.min(1,dt*14),Math.min(fy,pl.p.y+dt*9));
  }
}
function place(dt){
  const t=game.time;bt.p.y+=(water.level-bt.p.y)*Math.min(1,dt*3);boat.position.set(bt.p.x,bt.p.y-.13+Math.sin(t*1.3)*.03,bt.p.z);boat.rotation.set(Math.sin(t*.9)*.015-bt.v*.006,bt.yaw,Math.sin(t*1.1)*.025);
  boat.oars.forEach((o,i)=>{const s=i?1:-1,on=game.boatOn?1:0;o.rotation.y=s*Math.sin(bt.ph*2)*.55*on+(on?0:s*-1.25);o.rotation.z=s*(-.24+Math.cos(bt.ph*2)*.16*on+(on?0:.22));});
  pier.position.y=water.level;boom.position.y=water.level+.12;boom.children.forEach((b,i)=>b.position.y=Math.sin(t*1.4+i)*.05);
  if(talkCam.hid){talkCam.hid.forEach(o=>o.visible=true);talkCam.hid=null;}player.visible=true;updateFest(dt,t);updateStory(dt);syncQuest();const talking=game.mode==='puhe';
  if(game.boatOn){ // soutaja istuu selkä menosuuntaan
    const s=Math.sin(bt.ph*2);player.position.set(bt.p.x,bt.p.y-.47+Math.sin(t*1.3)*.03,bt.p.z);player.rotation.y=bt.yaw+Math.PI;pose(player,0,0,dt,{sit:1,stroke:s,lean:.10-s*.24,lookX:Math.sin(t*.5)*.4});}
  else{player.visible=true;player.position.copy(pl.p);if(talking&&talkWith)pl.yaw=turn(pl.yaw,Math.atan2(talkWith.position.x-pl.p.x,talkWith.position.z-pl.p.z),Math.min(1,dt*7));player.rotation.y=pl.yaw;pose(player,pl.ph,talking?0:clamp(pl.v/4,0,1),dt,{talk:talkWho===player,happy:partyOn(),hold:roll.visible,serve:bottle.visible&&game.hero==='munkki'&&pl.v<.5});}
  const rkO=rockOn();for(const g of PEOPLE()){if(!g.visible)continue;const dx=pl.p.x-g.position.x,dz=pl.p.z-g.position.z,d=Math.hypot(dx,dz);
    const far=Math.hypot(camera.position.x-g.position.x,camera.position.z-g.position.z)>(g.far||95);g.body.visible=!far;if(far)continue;lodPerson(g);const close=(d<(rkO&&kf.set.has(g)?kf.band.includes(g)||g===mk.p.joutsen?0:2.4:8)||talkWho===g||talkWith===g&&talking)&&game.mode!=='murto',a=close&&(!g.onLake||talkWho===g)&&!g.wk?Math.atan2(dx,dz):g.home,df=Math.atan2(Math.sin(a-g.rotation.y),Math.cos(a-g.rotation.y));
    if(g===rauno&&game.quest>9||g===fest.extra.jussi&&talkWith!==g||g===fest.extra.joutsen&&talkWho!==g)g.rotation.y=g.home;else if(!close||Math.abs(df)>.55||talkWith===g&&talking)g.rotation.y=turn(g.rotation.y,a,d>8?1:Math.min(1,dt*(talking?5:2.2)));
    pose(g,g.wp||0,g.wk||0,dt,{talk:talkWho===g,lookX:close?clamp(df,-.9,.9):0,panic:g===osinkonen&&game.stage===2,beat:fest.beat,play:g===fest.extra.joutsen&&talkWho!==g,flag:g===fest.extra.marski,rod:g===fest.extra.jussi||anglers.includes(g),pull:fest.fish>0?1:0,snip:g===fest.extra.ylipaimen,seed:g.position.x,sway:festOn()&&g!==rauno&&d<60,cheer:festOn()&&(g===eero||g===matti||g===kaarina||g===fest.extra.savolainen)&&g!==talkWith,sleep:g===rauno&&game.quest>9,drink:g===rauno&&game.dram>1&&talkWho===rauno,tipsy:g===rauno&&game.dram>2,cup:g===rauno?glass:null,serve:g===ilarion&&bottle.visible,point:g===kaarina&&game.stage===2,...kuljettajaPose(g),...icePose(g),...mkPose(g),...dancePose(g,d)});}
  {const on=rauno.visible&&game.quest>9&&Math.hypot(camera.position.x-rauno.position.x,camera.position.z-rauno.position.z)<30;zzz.forEach((z,i)=>{z.visible=on;const k=(t*.32+i/3)%1;z.position.set(rauno.position.x+.25+k*.35+Math.sin(k*7)*.06,rauno.position.y+1.55+k*.9,rauno.position.z);z.scale.setScalar(.12+k*.16);z.material.opacity=Math.sin(k*Math.PI);});if(on&&game.mode==='peli'&&t-(game.snT||0)>3.6&&near(rauno.position,12)){game.snT=t;sound.snore();}}
  if(FIRE.fl){const nr=Math.hypot(pl.p.x-ISLE[0],pl.p.z-ISLE[1]);FIRE.fl.forEach((m,i)=>{m.scale.set(1+Math.sin(t*9+i*2)*.18,.8+Math.sin(t*13+i*1.7)*.28,1+Math.cos(t*8+i)*.18);m.rotation.y=t*2+i;});FIRE.light.intensity=nr<60?6+Math.sin(t*17)*1.1+Math.sin(t*29)*.7:0;
    if(dam.state==='ehjä'||dam.t>60){if(Math.random()<dt*2.2)puff(FIRE.chim.x,FIRE.chim.y+.3,FIRE.chim.z,.35,1.1,.12,.7,7,.16,.45);if(nr<60&&Math.random()<dt*1.6)puff(FIRE.p.x,FIRE.p.y+1,FIRE.p.z,.12,.8,.05,.35,3,.10,.45);}}
  for(const f of trouts){if(game.stage<3){f.o.visible=false;continue;}f.t+=dt;if(f.t<0){f.o.visible=false;continue;}
    if(!f.a){const z=lerp(-2,46,Math.random());let best=null;for(let i=0;i<14;i++){const x=riverX(z)+(Math.random()*2-1)*11,w=waterAt(x,z);if(w.d>.5&&(!best||w.d>best[1].d))best=[x,w];}if(!best){f.t=-1;continue;}f.a=[best[0],best[1].y,z];for(let q=0;q<10;q++)puff(best[0],best[1].y+.1,z,(Math.random()-.5)*3,2+Math.random()*2.5,(Math.random()-.5)*3,.13,.7,.9,1);}
    const k=f.t/1.15;if(k>1){f.a=null;f.t=-1-Math.random()*3;continue;}f.o.visible=true;f.o.position.set(f.a[0]+Math.sin(k*9)*.04,f.a[1]-.4+Math.sin(k*Math.PI)*2.2,f.a[2]-k*2.6);f.o.rotation.set((k-.5)*2.2,Math.PI+Math.sin(k*16)*.28,0);}
}
const FILL=new THREE.PointLight(new THREE.Color(1,.84,.68),0,9,1.6);
function talkCam(dt){ // kuva puhujan kasvoista, toinen osapuoli reunassa
  const A=talkWho||talkWith||player,B=A===player?(talkWith||{position:V3(pl.p.x+Math.sin(pl.yaw)*2,pl.p.y,pl.p.z+Math.cos(pl.yaw)*2)}):player;if(camera.fov!==34){camera.fov=34;camera.updateProjectionMatrix();}
  if(A===B||!A.visible)return followCam(dt);
  const ax=A.position.x,az=A.position.z,bx=B.position.x-ax,bz=B.position.z-az,l=Math.hypot(bx,bz)||1,nap=A===rauno&&game.quest>9,ux=nap?Math.sin(A.rotation.y):bx/l,uz=nap?Math.cos(A.rotation.y):bz/l,hh=A.position.y+1.60*A.scale.y,D=camera.aspect<1?2.15:1.95,sd=A===player?-.5:.5;
  const x=ax+ux*D-uz*sd,z=az+uz*D+ux*sd;camera.position.set(x,Math.max(hh+.07,meshY(x,z)+.35),z);camera.lookAt(ax,hh-(camera.aspect<1?.16:.19),az);FILL.position.set(x+uz*.9,hh+.7,z-ux*.9);FILL.intensity=5.5;
  // kaikki, mikä jäisi kameran ja puhujan väliin, piilotetaan tämän kuvan ajaksi
  talkCam.hid=[player,...PEOPLE(),rack,FIRE.g,bottle,fest.dog].filter(o=>o!==A&&o.visible&&Math.hypot(o.position.x-x,o.position.z-z)<D+(o===rack||o===FIRE.g?.9:.35));talkCam.hid.forEach(o=>o.visible=false);
}
function slapCam(){const D=town.p.kuljettaja.position,x=(D.x+pl.p.x)/2,z=(D.z+pl.p.z)/2,a=Math.atan2(pl.p.x-D.x,pl.p.z-D.z)-1.35;if(camera.fov!==40){camera.fov=40;camera.updateProjectionMatrix();}const q=camera.aspect<1?5.2:3.9;camera.position.set(x+Math.sin(a)*q,D.y+1.75,z+Math.cos(a)*q);camera.lookAt(x,D.y+1.35,z);FILL.position.set(camera.position.x,D.y+2.4,camera.position.z);FILL.intensity=5;}
function followCam(dt){
  if(camera.fov!==58){camera.fov=58;camera.updateProjectionMatrix();}
  const h=game.boatOn?1.5:1.55,cp=Math.cos(game.pitch);let D=(game.boatOn?9:game.dist)*(camera.aspect<1?.86:1);if(!game.boatOn){const X=Math.sin(game.yaw)*cp,Z=Math.cos(game.yaw)*cp,L=SOLID.filter(o=>o[2]>1.7&&Math.hypot(o[0]-pl.p.x,o[1]-pl.p.z)<D+o[2]);for(let d=.9;d<D;d+=.3)if(L.some(o=>Math.hypot(pl.p.x-X*d-o[0],pl.p.z-Z*d-o[1])<o[2]*.96)){D=Math.max(1.5,d-.2);break;}}const t=V3(pl.p.x,pl.p.y+h,pl.p.z);
  const x=t.x-Math.sin(game.yaw)*cp*D,z=t.z-Math.cos(game.yaw)*cp*D;let y=t.y+Math.sin(game.pitch)*D+.5;y=Math.max(y,meshY(x,z)+.7,water.level*(z<0&&groundY(x,z)<water.level?1:-9)+.7);
  // jos mäki peittää hahmon jalat, kamera nousee
  const low=pl.p.y+.12;for(let i=1;i<8;i++){const f=i/8,g=meshY(lerp(pl.p.x,x,f),lerp(pl.p.z,z,f))+.12;y=Math.max(y,low+(g-low)/f);}y=Math.min(y,t.y+7.5);y=Math.max(y,meshY(x,z)+.7);
  const p=V3(x,y,z);if(dt>0&&camera.position.distanceTo(p)<30)camera.position.lerp(p,Math.min(1,dt*9));else camera.position.copy(p);t.y+=.35;camera.lookAt(t);
}
/* ---- Yksi askel ---- */
let acc=0;
function tick(real){
  real=Math.min(real,.1);let dt=real;
  if(game.mode==='murto'){game.cine+=real;game.slow=game.cine>5.3&&game.cine<10.8?.62:1;dt=real*game.slow;}
  game.time+=dt;U.t.value=game.time;sky.material.uniforms.uT.value=game.time;
  if(dam.state!=='ehjä'){
    water.turb=dam.state==='murtuu'?Math.min(1,water.turb+dt*(dam.t>5.4?.5:0)):Math.max(0,water.turb-dt*.028);
    if(dam.t>5.9)water.level=Math.max(LAKE1,water.level-dt*.062);
  }
  WU.uTurb.value=water.turb;updateDam(dt);
  acc+=dt;let n=0;while(acc>=1/60&&n<5){stepWater(1/60);acc-=1/60;n++;}if(n===5)acc=0;if(n)updateWaterMesh();
  if(dam.state!=='ehjä')spray(dt);updateMist(dt);movePlayer(dt);place(dt);
  if(!FILL.parent)scene.add(FILL);FILL.intensity=0;
  if(game.mode==='alku'){const a=game.time*.018-.62;camera.position.set(-52+Math.sin(a)*4,15.5,-112);camera.lookAt(6,12.5,-8);const f=camera.aspect<1?64:50;if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix();}}
  else if(game.mode==='murto'){cineCam(game.cine);if(game.cine>CINE)endCine();}
  else if(game.mode==='kirje'||game.mode==='taimen')festCam(real);else if(game.mode==='intro')introCam(real);else if(game.mode==='kokous')meetCam(real,game.time);else if(game.mode==='lohi')slapCam();else if(game.mode==='puhe')talkCam(real);else followCam(real);
  game.shake=Math.max(0,game.shake-real*.55);if(game.shake>0&&!calm){const s=game.shake*.22,t=game.time*31;camera.position.x+=Math.sin(t*1.1)*s;camera.position.y+=Math.sin(t*1.7+1)*s;camera.rotation.z+=Math.sin(t*.9)*s*.05;}
  sky.position.copy(camera.position);{const R=game.mode==='kokous';sun.intensity=R?0:WX.sun||3.5;if(town.room)town.room.visible=R;if(R){FILL.position.set(mt.who.position.x*.6,ROOMY+2.6,-58.8);FILL.intensity=9;}}if(game.mode==='lampi')pondTick(real,game.time);
  const f=game.mode==='murto'?V3(0,4,game.cine>28.6?38:12):game.mode==='alku'?V3(0,10,-20):pl.p;sun.target.position.set(Math.round(f.x/2)*2,f.y,Math.round(f.z/2)*2);sun.position.copy(sun.target.position).addScaledVector(SUN,150);
  const dd=Math.max(0,Math.hypot(camera.position.x,camera.position.z-clamp(camera.position.z,0,90))-12),v=1/(1+dd*.022),w=clamp(water.speed/13,0,1)*(dam.state==='ehjä'?.12:1);
  sound.set(v*w*1.1+game.shake*.7,v*w*.85+.03,v*w*.16);
}
function draw(){if(game.mode==='lampi'&&pond.s){renderer.render(pond.s,pond.cam);return;}const s=game.q>1?1024:game.q>0?512:0;WU.uHasR.value=s?1:0;WU.uHasR.value=s&&camera.position.z<24?1:0;if(s&&camera.position.y>water.level&&camera.position.y<200&&camera.position.z<24&&camera.position.x<190)renderMirror(renderer,scene,camera,s);renderer.render(scene,camera);}
let nt=0;
function hud(){if(game.mode==='peli'&&(nt=(nt+1)%30)===0)notePlaces();const a=action(),b=$('act');b.hidden=!a;marker();if(a&&b.textContent!==a.t)b.textContent=a.t;const p=game.mode==='peli';$('goal').hidden=!p;if(p){const g=goal(),d=g[1]?Math.round(Math.hypot(g[1].x-pl.p.x,g[1].z-pl.p.z)):0,x=g[0]+(d>7?` ${d} m`:'');if($('goal').textContent!==x)$('goal').textContent=x;}$('again').hidden=!(p&&game.stage===3&&!ST.epi&&!inPie());$('stick').hidden=!((p||game.mode==='lampi')&&touch);$('season').hidden=!p&&game.mode!=='alku'||game.boatOn&&game.mode!=='peli';$('chart').hidden=!(p&&!inPie());{const t="Map";if($('chart').textContent!==t)$('chart').textContent=t;}{const e=$('purse');e.hidden=!(p&&game.quest>0);if(!e.hidden){const t=`Rapids Fund €${ST.fund}`+Object.keys(GOODS).filter(k=>stock(k)).map(k=>`, ${GOODS[k][3]} ${stock(k)}`).join('')+`. Support ${ST.support}%`;if(e.textContent!==t)e.textContent=t;}}$('mute').hidden=['murto','alku','intro','kokous','lampi'].includes(game.mode);}
const _v=new THREE.Vector3();
function marker(){const e=$('mark'),g=game.mode==='peli'&&goal()[1];e.toggleAttribute('hidden',!g);if(!g)return;
  _v.set(g.x,g.y,g.z).project(camera);const w=innerWidth,h=innerHeight,back=_v.z>1;let x=_v.x*(back?-1:1),y=_v.y*(back?-1:1);const off=back||Math.abs(x)>.9||Math.abs(y)>.72;
  if(off){const m=Math.max(Math.abs(x)/.88,Math.abs(y)/.62,back?1e-3:0)||1;x/=m;y/=m;if(back&&Math.abs(x)<.88&&Math.abs(y)<.62)x=x<0?-.88:.88;}
  const ang=off?Math.atan2(x*w,y*h):Math.PI;e.style.transform=`translate(${(x*.5+.5)*w}px,${(-y*.5+.5)*h+(off||calm?0:Math.sin(game.time*3)*4)}px) rotate(${ang}rad)`;}
/* ---- Laatu mukautuu laitteen nopeuteen ---- */
let ema=16,since=0;
function resize(){const w=innerWidth,h=innerHeight,c=[.75,1,Math.min(devicePixelRatio,1.5),Math.min(devicePixelRatio,2)][game.q+1>3?3:game.q+1];renderer.setPixelRatio(c);renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();mist.mesh.material.uniforms.uH.value=h*c*.95;}
function quality(ms){ema+=(ms-ema)*.04;since+=ms;if(since<2500)return;if(ema>30&&game.q>-1){game.q--;since=0;resize();ema=20;}else if(ema<17.5&&game.q<2&&!game.dropped&&since>7000){game.q++;since=0;resize();}if(ema>30)game.dropped=true;}
let last=0;
function loop(t){requestAnimationFrame(loop);const ms=last?t-last:16;last=t;if(document.hidden||ms>3000)return;tick(ms/1000);draw();hud();quality(ms);}

/* ---- Ohjaimet ---- */
const drag={id:null,x:0,y:0},calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let touch=matchMedia('(pointer:coarse)').matches;
function controls(){
  addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('button')&&(e.code==='Space'||e.code==='Enter'))return;keys[e.code]=true;if(/Arrow|Space/.test(e.code))e.preventDefault();
    if(!e.repeat&&(e.code==='Space'||e.code==='KeyE'||e.code==='Enter')){if(game.mode==='puhe')nextLine();else if(game.mode==='kartta')closeMap();else{const a=action();if(a)a.f();}}});
  addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
  const v=$('view');v.addEventListener('pointerdown',e=>{sound.init();if(e.pointerType==='touch')touch=true;
    if(e.pointerType==='touch'&&e.clientX<innerWidth*.5&&joy.id===null&&(game.mode==='peli'||game.mode==='lampi')){joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;const s=$('stick');s.style.left=e.clientX-60+'px';s.style.top=e.clientY-60+'px';s.style.bottom='auto';}
    else if(drag.id===null){drag.id=e.pointerId;drag.x=e.clientX;drag.y=e.clientY;}try{v.setPointerCapture(e.pointerId);}catch(_){}});
  v.addEventListener('pointermove',e=>{if(e.pointerId===joy.id){let x=(e.clientX-joy.ox)/50,y=(joy.oy-e.clientY)/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}joy.x=x;joy.y=y;$('knob').style.transform=`translate(${x*36}px,${-y*36}px)`;}
    else if(e.pointerId===drag.id){game.yaw-=(e.clientX-drag.x)*.006;game.pitch=clamp(game.pitch+(e.clientY-drag.y)*.004,-.12,1.1);drag.x=e.clientX;drag.y=e.clientY;}});
  const up=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;$('knob').style.transform='';$('stick').removeAttribute('style');}if(e.pointerId===drag.id)drag.id=null;};
  v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);v.addEventListener('wheel',e=>{game.dist=clamp(game.dist+e.deltaY*.006,4,16);e.preventDefault();},{passive:false});
  $('act').onclick=()=>{sound.init();const a=action();if(a)a.f();};$('talk').onclick=nextLine;$('skip').onclick=skip;$('again').onclick=replay;$('replay').onclick=replay;$('walk').onclick=()=>{$('paper').hidden=true;toast("The Rapids Festival is starting!");};$('stay').onclick=()=>$('finale').hidden=true;$('restart').onclick=()=>{$('finale').hidden=true;try{localStorage.removeItem(SAVE);}catch(e){}resetDam();U.crack.value=0;game.stage=0;game.quest=0;game.seen=false;game.mode='alku';$('goal').hidden=$('again').hidden=$('act').hidden=true;$('cont').hidden=true;$('start').hidden=false;};
  $('mute').onclick=()=>{sound.init();sound.toggle();$('mute').textContent=sound.on?"Sound on":"Sound off";};
  for(const h of['munkki','nunna'])$(h).onclick=()=>{sound.init();begin(h);startIntro();};$('in').onclick=()=>{if(intro.i<INTRO.length-1){intro.i++;introPage();}else endIntro();};$('ib').onclick=()=>{intro.i--;introPage();};$('is').onclick=endIntro;$('mtn').onclick=roundNext;$('mtx').onclick=()=>endMeeting('skip');$('pskip').onclick=()=>pondEnd('skip');$('px').onclick=closeProv;$('season').onclick=()=>{sound.init();seasonToggle();};$('eb').onclick=epiDone;$('lx2').onclick=()=>{$('legacy').hidden=true;game.mode='peli';};$('lr2').onclick=()=>$('restart').onclick();$('cont').onclick=()=>{sound.init();resume(loadSave());};$('chart').onclick=openMap;$('mapx').onclick=closeMap;$('map').onclick=e=>{if(e.target===$('map'))closeMap(e);};$('direct').onclick=()=>{$('pick').hidden=true;$('chap').hidden=false;};$('back').onclick=()=>{$('chap').hidden=true;$('pick').hidden=false;};
  const v0=loadSave();let who=v0?v0.hero:'munkki';const mark=()=>{for(const h of['munkki','nunna'])$('h_'+h).setAttribute('aria-pressed',h===who);};for(const h of['munkki','nunna'])$('h_'+h).onclick=()=>{who=h;mark();};mark();
  $('list').innerHTML='';CHAPTERS.forEach(([t,q,st,fl])=>{const x=document.createElement('button');x.textContent=t;x.onclick=()=>{sound.init();$('chap').hidden=true;$('pick').hidden=false;if(q===0){begin(who);startIntro();}else resume({hero:who,quest:q,stage:st,fl});};$('list').append(x);});
  addEventListener('resize',resize);
}
function skip(){while(game.mode==='murto'){tick(1/15);}draw();}
/* Tarinan kohdat, joista voi aloittaa */
const CHAPTERS=[["The beginning and the monastery",0,0],["Eero's net",1,0],["The hermit's island and the log-driving map",4,1],["The map for Sanna the biologist",5,1],["The mayor and Pieleksa",6,1],["Raju-Rauno at the dam",7,1],["Mutalampi and the debate",10,1],["Tools from the old storehouse",10,1,['vaittely']],["Taking down the dam",10,1,['vaittely','rock','tyokalut']],["Rapids Festival",11,3],["The years go by",13,3]];
function resume(v){begin(v.hero);
  {const Q=v.stage===3?11:v.quest;ST=v.st?{...newST(),...v.st}:newST();if(!v.st){if(Q>1)ST.fund=30;if(Q>5)give('taimen','teho');if(Q>6){Object.assign(ST.f,{kierros:1,puhis:1,kirje:1,arr:1});ST.turned.pieleksa=1;give('siirto','v16','myllykirje');ST.support=85;}if(Q>10)Object.assign(ST.f,{vaittely:1,rock:1,tyokalut:1});for(const f of v.fl||[])ST.f[f]=1;if(ST.f.vaittely)give('tiedote');}town.roll=null;syncEpi();placeGuests(festOn());}game.quest=v.stage===3?Math.max(10,v.quest):v.quest;const Q=game.quest;game.been=new Set(v.been||[...(Q>0?['pattoo']:[]),...(Q>4?['saari']:[]),...(Q>5?['pato','sanna']:[]),...(Q>8?['valumo']:[]),...(Q>0?[game.hero==='munkki'?'valumo':'tuikkula']:[])]);seatRauno();if(v.stage===3){game.seen=true;breach();skip();}else if(v.quest>0){if(ST.area==='pieleksa'&&v.st)goArea('pieleksa');else goPlace(Q<5?'pattoo':Q===5?'saari':Q===6?(v.st?'sanna':'pattoo'):Q===9?'valumo':ST.f.vaittely&&!ST.f.tyokalut?'pattoo':'pato');if(Q>4)game.stage=1;}}
function begin(h){game.helm=false;ST=newST();town.roll=null;syncEpi();setHero(h);game.quest=0;game.stage=0;game.dram=0;game.been=new Set();seatRauno();resetPlaces();pl.p.y=footY(pl.p.x,pl.p.z);game.mode='peli';$('start').hidden=true;camera.position.set(1e4,0,0);window.claude?.hot?.snapshot?.(()=>({hero:game.hero,quest:game.quest,stage:game.stage===2?1:game.stage,been:[...game.been],st:ST}));}
function boot(){
  try{build();}catch(e){$('load').textContent="3D graphics won't start in this browser. Try another browser or device.";return;}
  let i=0;const next=()=>{if(i<steps.length){$('load').textContent=steps[i][0];$('bar').style.width=(i+1)/steps.length*100+'%';setTimeout(()=>{steps[i++][1]();next();},30);return;}
    controls();resize();$('loading').hidden=true;$('pick').hidden=false;$('cont').hidden=!loadSave();game.ready=true;const H=window.claude?.hot,back=d=>{if(d&&HEROES[d.hero]&&d.quest>0&&game.mode==='alku')resume(d);};if(H?.ready)H.ready(back);else back(H?.data);if(!window.NOLOOP)requestAnimationFrame(loop);};next();
}
boot();
