'use strict';
/* VR-kokeilu: sama maailma kuin 3D-pelissä (../3d/js), oma kamera, ohjaimet ja kevennykset.
   Pelin looginen kamera (camera) seuraa päätä, ja kuva piirretään xrCam-kameralla, joka on kiinni telineessä (rig). */
{
const el=i=>document.getElementById(i),SPOT=[23.5,24],BOARD=[1.15,3.1],HIDE=5,SCALE=.72;
let xrCam,rig,veil,arc,ring,board,ref=null,frameNo=0,rigYaw=0,snap=false,aim=false,aiming=null,wasA=false,tele=null,fade=0,fadeTo=0,after=null,cull=[],people=[],rest=[],moving=0,meshT=0,fps={n:0,t:0,worst:0,avg:0},on=false;
const off=new THREE.Vector3(),head=new THREE.Vector3(),hq=new THREE.Quaternion(),hf=new THREE.Vector3(),hm=new THREE.Matrix4(),v=new THREE.Vector3(),q=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0),pads={left:null,right:null},hands=[];

/* ---- Kevennykset: vesi lasketaan täysillä vain, kun se virtaa ---- */
const step0=stepWater,mesh0=updateWaterMesh,follow0=followCam,folk0=updateFolk;let sk=0,fk=0,fd=0;
const reset0=resetWater,bottom0=damToBottom;
/* Vesi lasketaan taustasäikeessä samalla koodilla kuin 3D-pelissä. Pääsäie lähettää askelten määrän ja saa takaisin valmiin pinnan */
const bg={w:null,busy:false,n:0,ep:0,full:true,bottom:true};
function startWorker(){if(bg.w||bg.bad)return;try{const code="'use strict';const NX="+NX+",NZ="+NZ+",DX="+DX+",SX="+SX+",SZ="+SZ+",NC="+NC+",LOW="+LOW+",clamp=(x,a,b)=>x<a?a:x>b?b:x;let B0,simP;const F=()=>new Float32Array(NC),B=F(),Hh=F(),Uu=F(),Ww=F(),Fo=F(),T1=F(),T2=F(),T3=F(),Et=F(),simA=new Float32Array(NC*4),simV=new Float32Array(NC*2),water={level:0,turb:0,speed:0},cx=i=>SX+(i+.5)*DX,cz=j=>SZ+(j+.5)*DX,simMesh={geometry:{attributes:{position:{},aA:{},aV:{}}}};const samp="+samp.toString()+";\n"+step0.toString()+"\n"+mesh0.toString()+"\nonmessage=e=>{const m=e.data;if(m.B0){B0=m.B0;simP=m.simP;}if(m.B)B.set(m.B);if(m.Hh){Hh.set(m.Hh);Uu.set(m.Uu);Ww.set(m.Ww);Fo.set(m.Fo);}water.level=m.level;water.turb=m.turb;for(let i=0;i<m.n;i++)stepWater(1/60);updateWaterMesh();const o={ep:m.ep,speed:water.speed,Hh:Hh.slice(),Uu:Uu.slice(),Ww:Ww.slice(),Fo:Fo.slice(),P:simP.slice(),A:simA.slice(),V:simV.slice()};postMessage(o,[o.Hh.buffer,o.Uu.buffer,o.Ww.buffer,o.Fo.buffer,o.P.buffer,o.A.buffer,o.V.buffer]);};";
  bg.w=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})));bg.first=true;bg.w.onerror=()=>{bg.w=null;bg.bad=true;};bg.w.onmessage=e=>{const m=e.data;bg.busy=false;if(!on||m.ep!==bg.ep)return;Hh.set(m.Hh);Uu.set(m.Uu);Ww.set(m.Ww);Fo.set(m.Fo);water.speed=m.speed;simP.set(m.P);simA.set(m.A);simV.set(m.V);const a=simMesh.geometry.attributes;a.position.needsUpdate=a.aA.needsUpdate=a.aV.needsUpdate=true;bg.got=(bg.got||0)+1;};}catch(e){bg.w=null;bg.bad=true;}}
function sendWater(){if(!bg.w||bg.busy||bg.n<(dam.state==='ehjä'?6:2)&&!bg.full)return;const m={ep:bg.ep,n:Math.min(bg.n,5),level:water.level,turb:water.turb};if(dam.state==='ehjä')m.n=Math.min(m.n,1);if(bg.first){bg.first=false;m.B0=B0;m.simP=simP;}if(bg.full){bg.full=false;bg.bottom=true;m.Hh=Hh;m.Uu=Uu;m.Ww=Ww;m.Fo=Fo;}if(bg.bottom){bg.bottom=false;m.B=B;}bg.n=0;bg.busy=true;bg.w.postMessage(m);}
stepWater=dt=>{if(on&&bg.w){bg.n++;return;}if(on&&dam.state==='ehjä'&&(sk=(sk+1)%6))return;step0(dt);};
updateWaterMesh=()=>{if(on&&bg.w)return sendWater();if(on&&(meshT++%(dam.state==='ehjä'?6:3)))return;mesh0();};
resetWater=()=>{reset0();bg.ep++;bg.full=true;bg.n=0;};
damToBottom=()=>{bottom0();bg.bottom=true;};
updateFolk=(dt,t)=>{if(!on)return folk0(dt,t);fd+=dt;if(fk++%3)return;const d=fd;fd=0;folk0(d,t);};
followCam=dt=>{if(!on)return follow0(dt);camera.position.copy(head);camera.quaternion.copy(hq);camera.updateMatrixWorld();player.visible=false;};
/* Pienet kaukana olevat osat jätetään piirtämättä. Kerros 1 ja 2 ovat VR-silmien omia, siksi 5 */
/* Kaiteiden ja muiden kiinteiden osien palat yhdeksi kappaleeksi materiaalia kohti: vähemmän piirtokutsuja */
function merge(g){g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),by=new Map();g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)){if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(o);}});
  by.forEach((L,mt)=>{if(L.length<2)return;const P={position:[],normal:[],uv:[]};for(const o of L){const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));for(const k in P){const a=q.attributes[k],n=q.attributes.position.count*(k==='uv'?2:3);if(a)for(let i=0;i<n;i++)P[k].push(a.array[i]);else for(let i=0;i<n;i++)P[k].push(0);}o.removeFromParent();}
    const G=new THREE.BufferGeometry();for(const k in P)G.setAttribute(k,new THREE.Float32BufferAttribute(P[k],k==='uv'?2:3));const m=new THREE.Mesh(G,mt);m.castShadow=m.receiveShadow=true;g.add(m);});}
let merged=false;
function collect(){if(!merged){merged=true;dam.rails.forEach(merge);const G=new THREE.Group();dam.g.add(G);dam.blocks.forEach(b=>{if(b.c<FIRST||b.c>LAST)G.add(b.m);});merge(G);}const folk=new Set(PEOPLE());cull=[];people=[...folk].map(g=>{const m=[];g.traverse(o=>{if(o.isMesh)m.push(o);});const boatman=Object.keys(mk.boats).some(k=>mk.p[k]===g);if(boatman)g.far=400;return{g,m,h:null,boatman};});scene.updateMatrixWorld(true);scene.traverse(o=>{if(!o.isMesh&&!o.isSprite&&!o.isLine||o.isInstancedMesh||!o.geometry)return;let p=o,mine=false,f=false;while(p){if(p===rig)mine=true;if(folk.has(p))f=true;p=p.parent;}if(mine||f||!o.frustumCulled||[uiBig.m,uiSay.m,wrist.m,label.m,note.m,cloud.m,beam,laser,dot,ring,arc,...steps3].includes(o))return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();cull.push({o,r:o.geometry.boundingSphere.radius,c:o.geometry.boundingSphere.center,h:false});});
  rest=[];for(const g of scene.children){if(g===rig||g===board||g===beam||g===dam.g||folk.has(g)||g.isMesh)continue;let n=0;g.traverse(()=>n++);if(n<6)continue;const b=new THREE.Box3().setFromObject(g);if(b.isEmpty())continue;const c=b.getBoundingSphere(new THREE.Sphere()),R={g,p:g.position.clone(),c:c.center,r:c.radius,far:false,f:null};rest.push(R);if(g!==pier&&g!==boat&&g!==boom&&c.radius<40)distant(R);}
  const own=new Map();rest.forEach(R=>R.f&&R.f.src.forEach(o=>own.set(o,R)));cull.forEach(c=>c.R=own.get(c.o)||null);}
/* Kaukainen rakennus piirretään yhtenä kappaleena: värit pisteisiin, kuvioidut osat omina kappaleinaan */
let flat=null;
function distant(R){flat=flat||new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});const by=new Map(),src=[];R.g.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.material.transparent)return;src.push(o);const m=o.material,k=m.isMeshStandardMaterial&&!m.map&&!(m.emissive&&m.emissive.getHex())?flat:m;if(!by.has(k))by.set(k,[]);by.get(k).push(o);});if(src.length<5)return;
  const G=new THREE.Group();G.src=src;by.forEach((L,mt)=>{const P={position:[],normal:[],uv:[],color:[]};for(const o of L){const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld),n=q.attributes.position.count,c=o.material.color;for(const k of['position','normal','uv']){const a=q.attributes[k],w=k==='uv'?2:3;for(let i=0;i<n*w;i++)P[k].push(a?a.array[i]:0);}if(mt===flat)for(let i=0;i<n;i++)P.color.push(c.r,c.g,c.b);}
    const g=new THREE.BufferGeometry();for(const k in P)if(P[k].length)g.setAttribute(k,new THREE.Float32BufferAttribute(P[k],k==='uv'?2:3));const m=new THREE.Mesh(g,mt);m.receiveShadow=true;G.add(m);});G.visible=false;scene.add(G);G.updateMatrixWorld(true);G.matrixWorldAutoUpdate=false;R.f=G;}
function culling(all){const n=cull.length,k=all?1:12;for(let i=all?0:frameNo%k;i<n;i+=k){const c=cull[i];v.copy(c.c).applyMatrix4(c.o.matrixWorld);const d=v.distanceTo(head),r=c.r*c.o.matrixWorld.getMaxScaleOnAxis(),h=!!(c.R&&c.R.far)||r/d<(c.h?.0135:.012);if(h!==c.h){c.h=h;c.o.layers.set(h?HIDE:0);}}}

/* Kaukana tai selän takana oleva hahmo jätetään kokonaan laskematta. Kaukaiset rakennukset päivittyvät vain silloin tällöin */
function resting(all){for(const c of people){const p=c.g.position,x=p.x-head.x,z=p.z-head.z,d=Math.hypot(x,z),h=(c.boatman?d>300:d>(c.h?33:35))||d>4&&x*hf.x+z*hf.z<-.3*d;if(h!==c.h){c.h=h;c.g.matrixWorldAutoUpdate=!h;c.m.forEach(o=>o.layers.set(h?HIDE:0));}}
  rest.forEach((c,i)=>{if(c.dead)return;if(c.p.distanceToSquared(c.g.position)>.0025&&c.g!==pier){c.dead=true;c.far=false;if(c.f)c.f.visible=false;for(const q of cull)if(q.R===c){q.R=null;}c.g.matrixWorldAutoUpdate=true;return;}const d=c.c.distanceTo(head)-c.r;if(c.f){const f=d>(c.far?55:62)&&c.g.visible;if(f!==c.far){c.far=f;c.f.visible=f;for(const q of cull)if(q.R===c){q.h=f;q.o.layers.set(f?HIDE:0);}}}c.g.matrixWorldAutoUpdate=!c.far&&(!!all||(frameNo+i*7)%90===0||d<45);});}

/* ---- Tummennus reunoille liikkuessa ja koko näkymään hypätessä ---- */
function makeVeil(){veil=new THREE.Mesh(new THREE.SphereGeometry(.5,24,16),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,side:THREE.BackSide,uniforms:{v:{value:0},f:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float v,f;varying vec3 p;void main(){float a=acos(clamp(-normalize(p).z,-1.,1.));gl_FragColor=vec4(.02,.015,.01,max(f,smoothstep(.42,.80,a)*v));}'}));veil.renderOrder=999;veil.frustumCulled=false;xrCam.add(veil);}

/* ---- Ohjetaulu tolppien päässä ---- */
function boardTex(lines,btn){const c=board.cv,g=c.getContext('2d');g.fillStyle='#f0e6d0';g.fillRect(0,0,1024,768);g.strokeStyle='#5b4632';g.lineWidth=16;g.strokeRect(8,8,1008,752);g.fillStyle='#8a3210';g.font='700 74px Georgia,serif';g.fillText('Pattoon kosket VR',56,104);g.fillStyle='#1f1712';g.font='500 43px system-ui,sans-serif';lines.forEach((l,i)=>g.fillText(l,56,186+i*62));g.fillStyle='#e8641c';g.fillRect(56,610,912,108);g.fillStyle='#1a0d05';g.font='700 52px system-ui,sans-serif';g.textAlign='center';g.fillText(btn,512,682);g.textAlign='left';board.tex.needsUpdate=true;}
const HELP=['Vasen tikku: kävele','Oikea tikku sivulle: käänny','Oikea tikku eteen tai liipaisin:','tähtää maahan ja hyppää sinne','B, X tai Y: kartta','Katso padolle, vettä tulee paljon!'];
function makeBoard(){board=new THREE.Group();const c=board.cv=document.createElement('canvas');c.width=1024;c.height=768;board.tex=new THREE.CanvasTexture(c);board.tex.colorSpace=THREE.SRGBColorSpace;board.tex.anisotropy=4;
  const w=std('#6d5138');box(board,.08,3.8,.08,w,-.62,-.06,-.05);box(board,.08,3.8,.08,w,.62,-.06,-.05);box(board,1.46,1.10,.04,w,0,1.35,-.03);board.face=new THREE.Mesh(new THREE.PlaneGeometry(1.36,1.02),new THREE.MeshBasicMaterial({map:board.tex,toneMapped:false}));board.face.position.set(0,1.35,.0);board.add(board.face);scene.add(board);placeBoard();boardTex(HELP,'A-nappi: murra pato');}
function placeBoard(){const a=Math.atan2(-SPOT[0],-SPOT[1]),b=a-.86,x=SPOT[0]+Math.sin(b)*BOARD[1]*.8,z=SPOT[1]+Math.cos(b)*BOARD[1]*.8;board.position.set(x,meshY(x,z),z);board.rotation.y=b+Math.PI;}

/* ---- Paikka ja kääntyminen pään ympäri ---- */
const row={ph:[0,0],x:0,y:0,fast:false,w:0,drop:0},SEAT=-1.0;
const base=()=>game.boatOn?{x:bt.p.x+Math.sin(bt.yaw)*SEAT,y:bt.p.y+.085-row.drop,z:bt.p.z+Math.cos(bt.yaw)*SEAT}:pl.p;
function setRig(){const b=base();rig.rotation.y=rigYaw;v.copy(off).applyAxisAngle(UP,rigYaw);rig.position.set(b.x-v.x,b.y,b.z-v.z);rig.updateMatrixWorld(true);}
function readHead(frame){const p=ref&&frame.getViewerPose(ref);if(!p)return null;hm.fromArray(p.transform.matrix);const l=new THREE.Vector3().setFromMatrixPosition(hm);hm.premultiply(rig.matrixWorld);hm.decompose(head,hq,v);hf.set(0,0,-1).applyQuaternion(hq);return l;}
function turnBy(a,l){rigYaw+=a;const b=base(),w=new THREE.Vector3(head.x-b.x,0,head.z-b.z).applyAxisAngle(UP,-rigYaw);off.set(l.x-w.x,0,l.z-w.z);setRig();}
/* start-näkymässä katse käännetään kohti patoa, seisoi pelaaja huoneessaan miten päin tahansa */
function goSpot(l,face){pl.p.set(SPOT[0],footY(SPOT[0],SPOT[1]),SPOT[1]);if(l){off.set(l.x,0,l.z);if(face){const f=new THREE.Vector3(0,0,-1).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().copy(rig.matrixWorld).invert().multiply(hm)));rigYaw=Math.atan2(-SPOT[0],-SPOT[1])-Math.atan2(f.x,f.z);}}setRig();}
const jump=f=>{if(after)return;after=f;fadeTo=1;};
const buzz=(s,ms)=>{for(const k in pads)try{pads[k]?.hapticActuators?.[0]?.pulse?.(s,ms);}catch(e){}};

/* ---- Pato ---- */
function breakDam(){if(after)return;if(dam.state==='ehjä'){const go=()=>{game.stage=2;startBreach();sound.crack(.6);fps={n:0,t:0,worst:0,avg:0,js:0};boardTex(['Pato murtuu!','Katso padolle. Voit kävellä','ja hypätä samaan aikaan,','mutta pysy ylhäällä rannalla.'],'Pato murtuu…');};if(pl.p.y<11.2&&pl.p.z>-2&&pl.p.z<110&&Math.abs(pl.p.x)<45)jump(()=>{goSpot(lastL);go();});else go();}
  else if(dam.state==='auki')jump(()=>{resetDam();for(let i=0;i<mist.max;i++){mist.l[i*2]=0;mist.a[i*4+1]=0;}game.stage=1;goSpot(lastL);mesh0();boardTex(HELP,'A-nappi: murra pato');});}
let lastL=null,opened=false;
function damState(){if(dam.state==='auki'&&!opened){opened=true;game.stage=3;boardTex(['Kosket ovat vapaat!','','Sujuvuus: '+Math.round(fps.avg)+' kuvaa sekunnissa','Hitain hetki: '+Math.round(fps.worst),'Laskenta: '+fps.js.toFixed(1).replace('.',',')+' ms ruutua kohti','Kerro nämä luvut Claudelle.'],'A-nappi: uudestaan');}if(dam.state!=='auki')opened=false;}

/* ---- Hyppykaari ---- */
function makeArc(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(32*3),3));arc=new THREE.Line(g,new THREE.LineBasicMaterial({color:'#ffb27a',toneMapped:false}));arc.frustumCulled=false;ring=new THREE.Mesh(new THREE.RingGeometry(.26,.36,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffb27a',toneMapped:false,depthTest:false,transparent:true}));ring.renderOrder=5;arc.visible=ring.visible=false;scene.add(arc,ring);}
function ray(c){v.setFromMatrixPosition(c.matrixWorld);const d=new THREE.Vector3(0,0,-1).applyQuaternion(c.getWorldQuaternion(q));return[v.clone(),d];}
const caster=new THREE.Raycaster();
function onBoard(c){const[o,d]=ray(c);caster.set(o,d);caster.far=12;caster.layers.set(0);board.updateMatrixWorld(true);return caster.intersectObject(board.face,false).length>0;}
function traceArc(c){const[p,d]=ray(c),a=arc.geometry.attributes.position;d.multiplyScalar(8.2);let hit=null,n=0;for(let i=0;i<32;i++){a.setXYZ(i,p.x,p.y,p.z);n=i+1;const y=footY(p.x,p.z);if(p.y<=y){hit=[p.x,y,p.z];a.setXYZ(i,p.x,y+.03,p.z);break;}p.addScaledVector(d,.055);d.y-=9.81*.055;}
  arc.geometry.setDrawRange(0,n);a.needsUpdate=true;arc.visible=true;const ok=hit&&canStand(hit[0],hit[2],hit[1]+.3)&&(story||Math.hypot(hit[0]-board.position.x,hit[2]-board.position.z)>.5);ring.visible=!!hit;if(hit)ring.position.set(hit[0],hit[1]+.05,hit[2]);const col=ok?'#ffb27a':'#8a8f94';arc.material.color.set(col);ring.material.color.set(col);tele=ok?hit:null;}
function endArc(){arc.visible=ring.visible=false;aiming=null;if(tele){const t=tele;tele=null;jump(()=>{pl.p.set(t[0],t[1],t[2]);if(lastL)off.set(lastL.x,0,lastL.z);setRig();});}}

/* ==== Tarina VR:ssä: samat repliikit, tehtävät ja valinnat kuin 3D-pelissä, mutta tauluina maailmassa ==== */
let story=false,ui=null,uiKey='',uiPlace='',hover=-1,wrist,label,note,noteT='',cloud,beam,steps3=[],laser,dot,wasB=false,wasL=false,lastClick=-1e9,facing=null,endShown=false,noteN=0;
const VSAVE='vr-pattoon-tarina',DOM=i=>document.getElementById(i),shown=i=>!DOM(i).hidden;
const vload=()=>{try{const s=JSON.parse(localStorage.getItem(VSAVE));return s&&HEROES[s.hero]&&s.quest>0?s:null;}catch(e){return null;}};
save=()=>{if(!story)return;try{localStorage.setItem(VSAVE,JSON.stringify({hero:game.hero,quest:game.quest,stage:game.stage===2?1:game.stage,been:[...game.been],st:ST}));}catch(e){}};
/* kamera-ajot jäävät pois: laseissa pää on aina kamera. Puhujan kasvoille pehmeä valo */
const headCam=()=>{camera.position.copy(head);camera.quaternion.copy(hq);camera.updateMatrixWorld();};
const talk0=talkCam,intro0=introCam;
talkCam=dt=>{if(!on)return talk0(dt);headCam();const A=talkWho&&talkWho!==player?talkWho:talkWith;if(A){FILL.position.set(lerpN(A.position.x,head.x,.62),A.position.y+2.2,lerpN(A.position.z,head.z,.62));FILL.intensity=4;}};
introCam=dt=>{if(!on)return intro0(dt);headCam();if(intro.i===2){const A=osinkonen;FILL.position.set(lerpN(A.position.x,head.x,.62),A.position.y+2.2,lerpN(A.position.z,head.z,.62));FILL.intensity=4;}};
const lerpN=(a,b,t)=>a+(b-a)*t;
const goalA=goal0,actA=action,travelA=travel,endI=endIntro,pageI=introPage;
goal0=()=>story&&game.quest>5?['Osa 2 on valmis. Kunnanjohtaja ja Pieleksa tulevat seuraavassa osassa. Saat vielä kulkea ja soudella.']:goalA();
action=()=>{const a=actA();if(!story||!a)return a;if(a.t==='Nouse veneeseen')return{t:a.t,f:()=>boardBoat(a.f)};if(a.t==='Nouse maihin')return{t:a.t,f:()=>leaveBoat(a.f)};if(game.quest>5&&a.t==='Puhu kunnanjohtajalle')return{t:a.t,f:()=>{endShown=false;endPanel();}};return a;};
travel=k=>{if(!on)return travelA(k);if(!game.been.has(k)||!byLand(k))return;closeMap();sound.bell();jump(()=>{goPlace(k);orient(game.yaw);toast((game.hero==='munkki'?'Rukouspolku':'Tuohuksen valo')+': '+placeName(k));});};
INTRO[4][1]=()=>'Vasemman käden taulu kertoo aina seuraavan tehtävän, ja maassa näkyvät nuolet osoittavat suunnan. A-nappi puhuu ja toimii. B, X ja Y avaavat kartan. Vasen tikku kävelee, oikea kääntää, ja oikea tikku eteen tai liipaisin hyppää. Kaikki pelin henkilöt, yhtiöt ja paikat ovat kuvitteellisia.';
/* rantavedessä seisovat siirretään lähimpään kuivaan kohtaan: laseissa jalat näkyvät läheltä */
function dryFeet(){for(const g of[eero,matti,town.p.turisti,town.p.aino]){const X=g.position.x,Z=g.position.z,ok=(x,z)=>{for(let a=0;a<6.28;a+=.785)if(meshY(x+Math.cos(a)*.45,z+Math.sin(a)*.45)<water.level+.06)return false;return!onPier(x,z)&&steep(x,z)<.5&&!SOLID.some(s=>Math.hypot(x-s[0],z-s[1])<s[2]+.3)&&Math.hypot(x-rack.position.x,z-rack.position.z)>1.6;};if(ok(X,Z))continue;let b=null;for(let q=.3;q<6&&!b;q+=.3)for(let a=0;a<6.28;a+=.3){const x=X+Math.cos(a)*q,z=Z+Math.sin(a)*q;if(ok(x,z)){b=[x,z];break;}}if(b)g.position.set(b[0],meshY(b[0],b[1]),b[1]);}}
/* Soutu: vene kiihtyy ja kääntyy hitaasti, ja pelaaja kääntyy veneen mukana. Vene ei käänny itsestään rannassa, vaan pysähtyy pehmeästi */
const move0=movePlayer;
movePlayer=dt=>{if(!on||!game.boatOn)return move0(dt);const go=canMove(),x=go?row.x:0,y=go?row.y:0,k=rowK();
  bt.v+=((y>0?y*(row.fast?7:4.8)*k:y*1.8)-bt.v)*Math.min(1,dt*.7);row.w+=(-x*.36*(y<-.2?-1:1)-row.w)*Math.min(1,dt*2);const a=row.w*dt;bt.yaw+=a;rigYaw+=a;
  const S=Math.sin(bt.yaw),C=Math.cos(bt.yaw),d=Math.sign(bt.v)||1,nx=bt.p.x+S*bt.v*dt,nz=bt.p.z+C*bt.v*dt;if(nz<-43&&waterAt(nx,nz).d>.5&&waterAt(nx+S*2.4*d,nz+C*2.4*d).d>.3){bt.p.x=nx;bt.p.z=nz;}else bt.v*=Math.max(0,1-dt*5);
  /* huopaaminen: lapa kulkee vedessä perää kohti ja kädensija työntyy keulaan. Käännöksessä ulkokaarteen airo tekee työn */
  const K=[-1,1].map(q=>bt.v*.84-q*row.w*4.5);for(let i=0;i<2;i++){const a=row.ph[i],b=row.ph[i]=a-K[i]*dt;if(Math.cos(a)>-.35&&Math.cos(b)<=-.35&&Math.abs(K[i])>.5)for(let n=0;n<4;n++){const q=i?1:-1,z=-.15-2.3*Math.sin(.55*Math.sin(b));puff(bt.p.x+C*q*2.9+S*z,water.level+.06,bt.p.z-S*q*2.9+C*z,(Math.random()-.5)*.6,.9+Math.random()*.5,(Math.random()-.5)*.6,.08,.45,.7,1);}}
  if(Math.abs(row.w)<.06){const e=Math.atan2(Math.sin(row.ph[0]-row.ph[1]),Math.cos(row.ph[0]-row.ph[1]));row.ph[1]+=e*Math.min(1,dt*1.2);}
  pl.p.set(bt.p.x,bt.p.y,bt.p.z);pl.yaw=bt.yaw;pl.v=0;};
/* keula valmiiksi avoveteen, mieluiten kohti seuraavaa kohdetta */
function boardBoat(f){jump(()=>{f();const T=goal()[1],w=T?Math.atan2(T.x-bt.p.x,T.z-bt.p.z):bt.yaw;let best=bt.yaw;for(const a of[0,.3,-.3,.6,-.6,.9,-.9,1.3,-1.3,1.7,-1.7,2.2,-2.2,2.7,-2.7,3.1]){let ok=true;for(let q=2;q<16;q+=1.5){const x=bt.p.x+Math.sin(w+a)*q,z=bt.p.z+Math.cos(w+a)*q;if(z>-43||waterAt(x,z).d<.6){ok=false;break;}}if(ok){best=w+a;break;}}
  bt.yaw=best;bt.v=0;row.w=0;row.drop=lastL?Math.max(0,lastL.y-1.05):0;pl.p.copy(bt.p);orient(bt.yaw);toast('Vasen tikku eteen: souda. Sivulle: käännä venettä.');});}
function leaveBoat(f){jump(()=>{f();row.drop=0;row.w=0;const T=goal()[1];orient(T?Math.atan2(T.x-pl.p.x,T.z-pl.p.z):bt.yaw);});}
/* Pattoossa vene odottaa aina laiturin pään vieressä */
const place0=goPlace;goPlace=k=>{place0(k);if(on||story)if(k==='pattoo'){const[sx,sz,dx,dz]=game.shore;bt.p.set(sx+dx*10+dz*-2.3,water.level,sz+dz*10+dx*2.3);bt.yaw=Math.atan2(dx,dz);bt.v=0;}};
/* introssa seisotaan paikoissa, joista kerrotaan */
const home=()=>{const h=homeGate(),a=abbot().position;return[h[0],h[1],Math.atan2(a.x-h[0],a.z-h[1])];};
function introSpot(i){if(i===0){const p=placePos('pattoo');return[p[0],p[1],p[2]];}if(i===1)return[SPOT[0],SPOT[1],Math.atan2(-SPOT[0],-SPOT[1])];if(i===2){const o=osinkonen,a=o.home,x=o.position.x+Math.sin(a)*2.1,z=o.position.z+Math.cos(a)*2.1;return[x,z,a+Math.PI];}return home();}
const standAt=([x,z,y])=>{pl.p.set(x,footY(x,z),z);pl.v=0;orient(y);};
introPage=()=>{pageI();if(!on)return;const i=intro.i,k=i>3?3:i;if(introPage.k!==k){introPage.k=k;jump(()=>standAt(introSpot(k)));}};
endIntro=()=>{endI();if(!on)return;jump(()=>{standAt(home());toast('Nosta vasen käsi: siinä lukee seuraava tehtävä');});};

/* ---- Taulut ---- */
function panel(w,h,px){const c=document.createElement('canvas');c.width=Math.round(w*px);c.height=Math.round(h*px);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false,fog:false}));m.visible=false;m.renderOrder=20;scene.add(m);return{m,c,g:c.getContext('2d'),t,w,h,px,text:null};}
const F=(s,b)=>(b?'700 ':'500 ')+s+'px system-ui,sans-serif';
function wrap(g,t,w){const L=[];for(const p of String(t).split('\n')){let l='';for(const x of p.split(' ')){if(l&&g.measureText(l+' '+x).width>w){L.push(l);l=x;}else l=l?l+' '+x:x;}L.push(l);}return L;}
const face=m=>{m.lookAt(head.x,head.y,head.z);};
function small(p,key,draw){if(p.text===key)return;p.text=key;const g=p.g;g.fillStyle='#2a1c14';g.fillRect(0,0,p.c.width,p.c.height);g.strokeStyle='#e8641c';g.lineWidth=6;g.strokeRect(3,3,p.c.width-6,p.c.height-6);draw(g,p.c.width,p.c.height);p.t.needsUpdate=true;}
let uiBig,uiSay;
function makeUI(){uiBig=ui=panel(1.12,.84,1000);uiSay=panel(1.06,.46,1000);wrist=panel(.27,.17,2400);label=panel(.26,.06,2400);note=panel(.95,.17,900);cloud=panel(.62,.24,900);
  beam=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,7,10,1,true),new THREE.MeshBasicMaterial({color:'#ff8a3c',transparent:true,opacity:.38,depthWrite:false,fog:false,toneMapped:false}));beam.visible=false;scene.add(beam);
  const s=new THREE.Shape();s.moveTo(0,.2);s.lineTo(.17,-.12);s.lineTo(0,-.03);s.lineTo(-.17,-.12);s.closePath();const g=new THREE.ShapeGeometry(s).rotateX(Math.PI/2);for(let i=0;i<3;i++){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#ff8a3c',side:THREE.DoubleSide,toneMapped:false,transparent:true,opacity:.95-.2*i}));m.visible=false;scene.add(m);steps3.push(m);}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));laser=new THREE.Line(lg,new THREE.LineBasicMaterial({color:'#ffd9b8',toneMapped:false}));laser.frustumCulled=false;laser.visible=false;dot=new THREE.Mesh(new THREE.SphereGeometry(.009,10,8),new THREE.MeshBasicMaterial({color:'#e8641c',toneMapped:false}));dot.visible=false;dot.renderOrder=21;scene.add(laser,dot);}
let spot=null,own=null;   // oma ilmoitus, esimerkiksi osan loppu
function endPanel(){if(endShown||!on)return;endShown=true;own={who:'Osa 2 on valmis',text:'Sait Sannalta tutkimusraportin. Kunnanjohtaja ja Pieleksa tehdään seuraavassa osassa. Tallennus säilyy.'+(fps.avg?`\n\nSujuvuus ${Math.round(fps.avg)}, hitain ${Math.round(fps.worst)}${fps.boat?', veneessä '+Math.round(fps.boat):''}, laskenta ${(fps.js||0).toFixed(1).replace('.',',')} ms.`:''),btns:[{t:'Jää rannoille',f:()=>own=null},{t:'Lopeta VR',f:()=>{own=null;renderer.xr.getSession()?.end();}}]};}
/* Mitä isossa taulussa pitää näkyä juuri nyt */
function want(){
  if(own)return{...own,kind:'oma'};
  if(game.mode==='puhe'&&shown('talk'))return{kind:'puhe',who:DOM('who').textContent,text:DOM('line').textContent,btns:[]};
  if(game.mode==='puhe'&&shown('ask'))return{kind:'puhe',who:DOM('askwho').textContent,text:DOM('askline').textContent,btns:[...DOM('askopts').children].map(b=>({t:b.firstChild?b.firstChild.textContent:'',n:b.querySelector('small')?.textContent||'',off:b.disabled,f:()=>b.click()}))};
  if(game.mode==='lehti'&&shown('news'))return{kind:'lehti',who:'Karjalan Kaiku',head:DOM('nh').textContent,text:[DOM('nl').textContent,...[...DOM('nb').children].map(e=>e.textContent)].join('\n\n'),btns:[{t:'Sulje lehti',f:()=>DOM('nx').click()}]};
  if(game.mode==='intro')return{kind:'intro',who:DOM('it').textContent,text:DOM('ix').textContent,btns:[{t:DOM('in').textContent,f:()=>DOM('in').click()},...(intro.i?[{t:'Takaisin',f:()=>DOM('ib').click()}]:[]),{t:'Ohita intro',f:()=>DOM('is').click()}]};
  if(game.mode==='kartta')return{kind:'kartta',who:'Kartta',text:story?goal()[0]:'Valitse paikka, johon haluat kulkea.',btns:[...Object.keys(PLACES).filter(k=>game.been.has(k)&&byLand(k)&&Math.hypot(placePos(k)[0]-pl.p.x,placePos(k)[1]-pl.p.z)>30).map(k=>({t:'Kulje: '+placeName(k),f:()=>travel(k)})),{t:'Sulje kartta',f:()=>closeMap()}]};
  return null;}
function drawUI(w){const p=ui,g=p.g,W=p.c.width,H=p.c.height,map=w.kind==='kartta',L=map?556:44,R=W-44;g.fillStyle='#f0e6d0';g.fillRect(0,0,W,H);g.strokeStyle='#5b4632';g.lineWidth=12;g.strokeRect(6,6,W-12,H-12);ui.m.scale.setScalar(w.head?1.45:1);
  if(map){const c=DOM('mapc'),h=H-60,s=h/c.height,mw=c.width*s;g.drawImage(c,30,30,mw,h);g.textAlign='center';w.spots=[];const X=x=>30+(x-MX)/MW*mw,Y=z=>30+(z-MZ)/MH*h;for(const k of['valumo','saari','pattoo','pato','tuikkula','sanna','ranta']){const q=SPOTS.find(s=>s[0]===k);g.font=F(23,1);const t=placeName(k),tw=g.measureText(t).width+12,x=clamp(X(q[1]+(({pato:30,pattoo:14,tuikkula:-18,sanna:10})[k]||0)),34+tw/2,26+mw-tw/2),y=Y(q[2]+q[3])+10;w.spots.push({k,r:[x-tw/2-8,y-44,tw+16,62]});g.fillStyle=spot===k?'#e8641c':'#fbf4e0';g.fillRect(x-tw/2,y-20,tw,29);g.fillStyle='#2a1c10';g.fillText(t,x,y+2);}
    const x=X(clamp(pl.p.x,MX+6,MX+MW-6)),y=Y(clamp(pl.p.z,MZ+6,MZ+MH-6));g.fillStyle='#e8641c';g.strokeStyle='#fff6e6';g.lineWidth=4;g.beginPath();g.arc(x,y,10,0,7);g.fill();g.stroke();g.font=F(20,1);g.lineWidth=5;g.strokeText('Sinä',x,y-15);g.fillText('Sinä',x,y-15);g.textAlign='left';}
  let who=w.who,body=w.text;if(map&&spot){const q=SPOTS.find(s=>s[0]===spot),here=Math.hypot(pl.p.x-q[1],pl.p.z-q[2]);who=placeName(spot);body=q[4]+' '+(here<34?'Olet täällä.':Math.round(here)+' m. '+(game.been.has(spot)&&PLACES[spot]&&byLand(spot)?'Paina liipaisinta, niin kuljet sinne.':q[5]()));}
  let y=70;g.fillStyle='#8a3210';g.font=F(42,1);for(const l of wrap(g,who,R-L)){g.fillText(l,L,y);y+=46;}if(w.head){g.fillStyle='#1f1712';g.font='700 38px Georgia,serif';for(const l of wrap(g,w.head,R-L)){g.fillText(l,L,y+4);y+=44;}}y+=10;g.fillStyle='#1f1712';
  const n=w.btns.length,bh=n>4||w.head?60:76,bt=H-34-n*(bh+10);let fs=map?34:52,T;do{g.font=F(fs);T=wrap(g,body,R-L);if(y+T.length*fs*1.28<(map?bt-46:n?bt-8:H-66)||fs<24)break;fs-=2;}while(true);for(const l of T){g.fillText(l,L,y+fs*.75);y+=fs*1.28;}
  if(map){g.fillStyle='#6d5a3c';g.font=F(24);g.fillText('Sujuvuus '+Math.round(fps.avg)+', hitain '+Math.round(fps.worst)+', laskenta '+(fps.js||0).toFixed(1).replace('.',',')+' ms',L,bt-22);}
  if(!n){g.fillStyle='#8a3210';g.font=F(27,1);g.fillText('Jatka: liipaisin tai A',L,H-30);}
  w.btns.forEach((b,i)=>{const Y0=bt+i*(bh+10);b.r=[L,Y0,R-L,bh];g.fillStyle=b.off?'#b9ad97':i===hover?'#e8641c':'#2b231d';g.fillRect(...b.r);g.fillStyle=b.off?'#5b4f42':i===hover?'#1a0d05':'#fff6e6';g.font=F(30,1);g.fillText(b.t,L+22,Y0+bh/2+(b.n?-1:11));if(b.n){g.font=F(21);g.fillText(b.n,L+22,Y0+bh/2+25);}});
  p.t.needsUpdate=true;}
/* Puhetaulu tulee puhujan viereen niin, että kasvot jäävät näkyviin. Muut taulut tulevat eteen oikealle */
function placeUI(kind){let ux=hf.x,uz=hf.z,D=1.75,side=.82;const A=kind==='puhe'?(talkWho&&talkWho!==player?talkWho:talkWith):null;if(A){ux=A.position.x-head.x;uz=A.position.z-head.z;const d=Math.hypot(ux,uz)||1;D=clamp(d*.92,1.35,2.0);side=.86;}else if(kind!=='intro')side=0;
  const l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;ui.m.position.set(head.x+ux*D-uz*side,head.y-.06,head.z+uz*D+ux*side);const g=meshY(ui.m.position.x,ui.m.position.z)+.55;if(ui.m.position.y<g)ui.m.position.y=g;face(ui.m);}
let cur=null,hoverSpot=false;
function runUI(l){
  const w=fade>.5||after?null:want(),key=w?w.kind+'|'+w.who+'|'+w.text+'|'+w.btns.map(b=>b.t+b.n+b.off).join():'';
  if(w){const q=w.kind==='puhe'&&!w.btns.length?uiSay:uiBig;if(q!==ui){ui.m.visible=false;ui=q;uiPlace='';}const pk=w.kind+'|'+(w.kind==='puhe'?(talkWith&&talkWith.uuid):w.kind==='intro'?introPage.k:'');if(pk!==uiPlace){uiPlace=pk;placeUI(w.kind);uiKey='';}if(key!==uiKey){uiKey=key;hover=-1;cur=w;drawUI(w);}}else{cur=null;uiKey=uiPlace='';}
  ui.m.visible=!!w;let hit=null,H=null;
  if(w){ui.m.updateMatrixWorld(true);for(const h of hands.slice().sort((a,b)=>(b.side==='right')-(a.side==='right'))){if(!h.side)continue;const[o,d]=ray(h.c);caster.set(o,d);caster.far=6;caster.layers.set(0);const q=caster.intersectObject(ui.m,false)[0];if(q){hit=q;H=o;break;}}}
  laser.visible=dot.visible=!!hit;if(hit){const a=laser.geometry.attributes.position;a.setXYZ(0,H.x,H.y,H.z);a.setXYZ(1,hit.point.x,hit.point.y,hit.point.z);a.needsUpdate=true;dot.position.copy(hit.point);}
  if(cur){let i=-1,sp=null;if(hit){const x=hit.uv.x*ui.c.width,y=(1-hit.uv.y)*ui.c.height;i=cur.btns.findIndex(b=>!b.off&&b.r&&x>b.r[0]&&x<b.r[0]+b.r[2]&&y>b.r[1]&&y<b.r[1]+b.r[3]);if(cur.kind==='kartta'&&cur.spots)sp=cur.spots.find(b=>x>b.r[0]&&x<b.r[0]+b.r[2]&&y>b.r[1]&&y<b.r[1]+b.r[3])?.k||null;}if(cur.kind==='kartta'&&sp&&sp!==spot){spot=sp;hoverSpot=true;drawUI(cur);buzz(.15,15);}hoverSpot=!!sp;if(i!==hover){hover=i;drawUI(cur);if(i>=0)buzz(.15,15);}}
  /* ranteen taulu, toiminnon nimi ohjaimen päällä, ilmoitukset ja tervehdykset */
  const play=game.mode==='peli'&&!w,LH=hands.find(h=>h.side==='left'),RH=hands.find(h=>h.side==='right'),act=play&&story?action():null;
  wrist.m.visible=!!(play&&LH);label.m.visible=!!(act&&RH);
  const G=play?goal():null,T=G&&G[1],d=T?Math.hypot(T.x-pl.p.x,T.z-pl.p.z):0;let far=null;if(T&&d>85&&!game.boatOn)for(const k in PLACES)if(game.been.has(k)&&byLand(k)){const p=placePos(k);if(Math.hypot(p[0]-T.x,p[1]-T.z)<60&&Math.hypot(p[0]-pl.p.x,p[1]-pl.p.z)>40)far=k;}
  if(wrist.m.visible){const t=story?G[0]+(far?`\nPaina B ja valitse kartalta ${placeName(far)}.`:''):dam.state==='ehjä'?'Murra pato A-napista.':'Kosket ovat vapaat!';small(wrist,t+(T?Math.round(d):'')+story,(g,W,H0)=>{g.fillStyle='#ffb27a';g.font=F(32,1);g.fillText(!story?'Pattoon kosket':T?'Tehtävä, '+Math.round(d)+' m':'Tehtävä',26,48);g.fillStyle='#fff6e6';let fs=40,L;do{g.font=F(fs);L=wrap(g,t,W-52);if(L.length*fs*1.2<H0-168||fs<24)break;fs-=2;}while(true);L.forEach((x,i)=>g.fillText(x,26,92+fs*.4+i*fs*1.2));g.fillStyle='#e8641c';g.fillRect(20,H0-74,W-40,56);g.fillStyle='#1a0d05';g.font=F(32,1);g.fillText('Kartta: B, X tai Y',38,H0-35);});v.setFromMatrixPosition(LH.g.matrixWorld);wrist.m.position.set(v.x,v.y+.18,v.z);face(wrist.m);}
  if(label.m.visible){small(label,act.t,(g,W,H0)=>{g.fillStyle='#e8641c';g.beginPath();g.arc(66,H0/2,40,0,7);g.fill();g.fillStyle='#1a0d05';g.textAlign='center';g.font=F(50,1);g.fillText('A',66,H0/2+18);g.textAlign='left';g.fillStyle='#fff6e6';let fs=50;do{g.font=F(fs,1);fs-=2;}while(g.measureText(act.t).width>W-150&&fs>22);g.fillText(act.t,126,H0/2+16);});v.setFromMatrixPosition(RH.g.matrixWorld);label.m.position.set(v.x,v.y+.11,v.z);face(label.m);}
  const nt=shown('toast')&&fade<.5&&story?DOM('toast').textContent:'';if(nt!==noteT){noteT=nt;if(nt){small(note,nt,(g,W,H0)=>{g.fillStyle='#fff6e6';let fs=42,L;do{g.font=F(fs,1);L=wrap(g,nt,W-60);if(L.length*fs*1.2<H0-26||fs<22)break;fs-=2;}while(true);L.forEach((x,i)=>g.fillText(x,30,H0/2-(L.length*fs*1.2)/2+fs*.95+i*fs*1.2));});const q=Math.hypot(hf.x,hf.z)||1;note.m.position.set(head.x+hf.x/q*1.6,head.y-.42,head.z+hf.z/q*1.6);const gy=meshY(note.m.position.x,note.m.position.z)+.25;if(note.m.position.y<gy)note.m.position.y=gy;face(note.m);}}note.m.visible=!!nt&&!w;
  const B=mk.bub,bo=story&&play&&B&&B.t>0&&B.p&&B.p.visible&&B.p.position.distanceTo(head)<28;cloud.m.visible=!!bo;if(bo){small(cloud,B.x,(g,W,H0)=>{g.fillStyle='#fff6e6';let fs=40,L;do{g.font=F(fs);L=wrap(g,B.x,W-44);if(L.length*fs*1.2<H0-24||fs<22)break;fs-=2;}while(true);L.forEach((x,i)=>g.fillText(x,22,H0/2-(L.length*fs*1.2)/2+fs*.9+i*fs*1.2));});const s=clamp(B.p.position.distanceTo(head)/3.2,.8,5);cloud.m.scale.setScalar(s);cloud.m.position.set(B.p.position.x,B.p.position.y+2.0*B.p.scale.y+.16*s,B.p.position.z);face(cloud.m);}
  const showDir=story&&play&&T&&!far&&d>3.2;steps3.forEach((m,i)=>{m.visible=!!showDir;if(!showDir)return;const a=Math.atan2(T.x-pl.p.x,T.z-pl.p.z),B=game.boatOn,r=B?14+i*3.2:1.5+i*.5,x=pl.p.x+Math.sin(a)*r,z=pl.p.z+Math.cos(a)*r;m.position.set(x,B?water.level+.16:Math.max(footY(x,z),pl.p.y-.25)+.07,z);m.scale.setScalar(B?6:1);m.rotation.y=a;});
  beam.visible=!!(showDir&&d>7);if(beam.visible){const q=Math.max(1,d*.045);beam.scale.set(q,Math.max(1,q*.7),q);beam.position.set(T.x,T.y+.1+3.5*beam.scale.y,T.z);}
  if(play&&story&&(noteN=(noteN+1)%30)===0)notePlaces();
  if(story&&play&&game.quest>5&&!endShown&&!nt&&!after)endPanel();}
const canMove=()=>game.mode==='peli'&&!own&&!after;
/* true = painallus kuului taululle */
function uiPress(){if(!cur)return false;const t=frame.last;if(t-lastClick<260)return true;lastClick=t;if(hover>=0){const b=cur.btns[hover];buzz(.4,25);sound.pluck?.(520,0,.12);b.f();}else if(cur.kind==='kartta'&&hoverSpot&&spot){const k=spot;if(PLACES[k]&&game.been.has(k)&&byLand(k)&&Math.hypot(placePos(k)[0]-pl.p.x,placePos(k)[1]-pl.p.z)>30)travel(k);}else if(cur.kind==='puhe'&&!cur.btns.length){nextLine();}return true;}
function pressA(){if(!story&&!cur)return breakDam();if(cur){if(hover>=0||cur.kind==='kartta'&&hoverSpot||cur.kind==='puhe'&&!cur.btns.length)return uiPress();if(cur.kind==='intro'){lastClick=frame.last;return cur.btns[0].f();}return;}if(!canMove())return;const a=action();if(a){lastClick=frame.last;buzz(.4,25);a.f();}}
function pressB(){if(after)return;own=null;if(game.mode==='kartta')closeMap();else if(game.mode==='peli'&&!inPie()&&dam.state!=='murtuu'){spot=null;openMap();game.mapT=0;}}
/* ranteen taulun voi myös osoittaa toisella kädellä */
function onWrist(c){if(!wrist.m.visible)return false;const[o,d]=ray(c);caster.set(o,d);caster.far=2;caster.layers.set(0);wrist.m.updateMatrixWorld(true);return caster.intersectObject(wrist.m,false).length>0;}
/* katse haluttuun suuntaan, seisoi pelaaja huoneessaan miten päin tahansa */
function orient(yaw){const l=lastL;if(!l)return void(facing=yaw);off.set(l.x,0,l.z);const f=new THREE.Vector3(0,0,-1).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().copy(rig.matrixWorld).invert().multiply(hm)));rigYaw=yaw-Math.atan2(f.x,f.z);setRig();}

function controls_(dt,l){const L=pads.left,R=pads.right,dz=x=>Math.abs(x)<.18?0:x;
  let x=0,y=0;if(L){x=dz(L.axes[2]??L.axes[0]??0);y=-dz(L.axes[3]??L.axes[1]??0);}const run=L?.buttons[1]?.pressed?1:.5;const Lb=!!(L&&(L.buttons[4]?.pressed||L.buttons[5]?.pressed));if(Lb&&!wasL)pressB();wasL=Lb;const go=canMove();row.x=x;row.y=y;row.fast=run===1;joy.x=go?x*run:0;joy.y=go?y*run:0;moving+=((game.boatOn?clamp(Math.abs(bt.v)*.06+Math.abs(row.w)*1.6,0,.8):go&&Math.hypot(x,y)>.05?1:0)-moving)*Math.min(1,dt*6);game.yaw=Math.atan2(hf.x,hf.z);
  if(R){const rx=dz(R.axes[2]??R.axes[0]??0),ry=dz(R.axes[3]??R.axes[1]??0);if(Math.abs(rx)>.6&&!snap&&!aim){snap=true;turnBy(-Math.sign(rx)*Math.PI/6,l);}if(Math.abs(rx)<.3)snap=false;
    if(ry<-.6&&!aim&&!aiming&&!snap&&canMove()&&!game.boatOn){aim=true;aiming=hands.find(h=>h.side==='right')?.c;}if(aim&&ry>-.3){aim=false;endArc();}
    const A=!!(R.buttons[4]?.pressed);if(A&&!wasA)pressA();wasA=A;const Bb=!!(R.buttons[5]?.pressed);if(Bb&&!wasB)pressB();wasB=Bb;}
  if(aiming)traceArc(aiming);}
/* kun pelaaja kävelee oikeasti huoneessaan, hahmo seuraa ja korkeus elää maaston mukaan */
function roomWalk(l){if(game.boatOn)return;const dx=head.x-pl.p.x,dz=head.z-pl.p.z;if(dx*dx+dz*dz<.0004)return;if(canStand(head.x,head.z,pl.p.y)){pl.p.x=head.x;pl.p.z=head.z;off.set(l.x,0,l.z);}}

function frame(t,fr){
  const ms=frame.last?Math.min(100,t-frame.last):14;frame.last=t;const dt=ms/1000;if(!game.ready)return;
  if(!on||!fr){if(document.hidden)return;tick(dt);draw();return;}
  const js0=performance.now();frameNo++;ref=renderer.xr.getReferenceSpace();setRig();const l=readHead(fr);
  if(l){lastL=l;if(goSpot.first){goSpot.first=false;if(story){orient(facing??game.yaw);facing=null;}else goSpot(l,true);readHead(fr);culling(true);}controls_(dt,l);roomWalk(l);}
  tick(dt);player.visible=false;if(game.boatOn){boat.rotation.x*=.3;boat.rotation.z*=.3;boat.position.y=bt.p.y-.13;boat.oars.forEach((o,i)=>{const q=i?1:-1,f=row.ph[i];o.rotation.y=q*Math.sin(f)*.55;o.rotation.z=q*(-.24+Math.cos(f)*.16);});}setRig();if(l)readHead(fr);
  if(after){fade=Math.min(1,fade+dt/.13);if(fade>=1){const f=after;f();after=null;fadeTo=0;if(l)readHead(fr);culling(true);}}else fade=Math.max(0,fade-dt/.2);
  veil.material.uniforms.f.value=fade;veil.material.uniforms.v.value=moving*.92;veil.visible=fade>0||moving>.02;
  if(l)runUI(l);if(!story)damState();if(dam.state==='murtuu'&&frameNo%8===0)buzz(Math.min(.7,game.shake),60);
  culling();resting(false);const busy=dam.state==='murtuu';renderer.shadowMap.needsUpdate=frameNo%(busy?20:60)===0||fade===1;
  WU.uHasR.value=0;const bl=renderer.xr.getSession()?.renderState,cam=renderer.xr.getCamera().cameras[0];if(cam&&cam.viewport)mist.mesh.material.uniforms.uH.value=cam.viewport.w*cam.projectionMatrix.elements[5]*.5;
  if(story||dam.state!=='ehjä'){fps.t+=ms;fps.n++;if(fps.t>1000){const f=fps.n*1000/fps.t;if(game.boatOn)fps.boat=fps.boat?fps.boat*.9+f*.1:f;fps.avg=fps.avg?fps.avg*.9+f*.1:f;fps.worst=fps.worst?Math.min(fps.worst,f):f;fps.t=fps.n=0;}}
  renderer.render(scene,xrCam);if(story||dam.state!=='ehjä')fps.js=(fps.js||0)*.97+(performance.now()-js0)*.03;}

function setup(){
  // kivi ja betoni käyttävät samaa koodipohjaa: erilliset avaimet, ettei kiviin tule betonin halkeamia
  {const rock=stoneMat(0);rock.customProgramCacheKey=()=>'kivi';DMAT.customProgramCacheKey=()=>'betoni';dam.inst.forEach(m=>m.material=rock);}
  rig=new THREE.Group();xrCam=new THREE.PerspectiveCamera(80,1,.12,1100);rig.add(xrCam);scene.add(rig);renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');renderer.xr.setFramebufferScaleFactor(SCALE);
  makeVeil();makeBoard();makeArc();makeUI();if(!mapCv)drawMap();const skin=std('#d9a07c'),cloth=std('#2b2a2e');
  for(let i=0;i<2;i++){const c=renderer.xr.getController(i),g=renderer.xr.getControllerGrip(i),h={c,g,side:''};hands.push(h);const m=new THREE.Group();const a=new THREE.Mesh(new THREE.SphereGeometry(.043,14,10),skin);a.scale.set(.8,.75,1.25);const s=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,.16,14),cloth);s.rotation.x=Math.PI/2;s.position.z=.12;m.add(a,s);g.add(m);rig.add(c,g);
    c.addEventListener('connected',e=>{h.side=e.data.handedness;if(h.side in pads)pads[h.side]=e.data.gamepad||null;});c.addEventListener('disconnected',()=>{if(h.side in pads)pads[h.side]=null;h.side='';});
    c.addEventListener('selectstart',()=>{if(uiPress())return;if(onWrist(c))return pressB();if(!story&&onBoard(c))breakDam();else if(!aiming&&canMove()&&!game.boatOn)aiming=c;});c.addEventListener('selectend',()=>{if(aiming===c&&!aim)endArc();});}
  resize();renderer.setAnimationLoop(frame);}
async function enter(kind,hero){sound.init();const B=[...document.querySelectorAll('#vrbtn button')];B.forEach(b=>b.disabled=true);let s;try{s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor','hand-tracking','layers']});}catch(e){B.forEach(b=>b.disabled=false);el('vrmsg').textContent='VR ei käynnistynyt. Salli VR, kun selain kysyy, ja yritä uudestaan. ('+(e.name||e)+')';return;}
  story=kind!=='pato';own=null;endShown=false;fps={n:0,t:0,worst:0,avg:0,js:0};introPage.k=undefined;goSpot.first=true;rigYaw=0;off.set(0,0,0);lastL=null;facing=null;resetDam();
  if(kind==='pato'){resume({hero:'munkki',quest:10,stage:1,fl:['vaittely','rock','tyokalut']});placeBoard();boardTex(HELP,'A-nappi: murra pato');pl.p.set(SPOT[0],footY(SPOT[0],SPOT[1]),SPOT[1]);}
  else if(kind==='jatka'){resume(vload());facing=game.yaw;}
  else{begin(hero);const h=introSpot(0);pl.p.set(h[0],footY(h[0],h[1]),h[1]);facing=h[2];introPage.k=0;}
  dryFeet();board.visible=!story;collect();startWorker();bg.ep++;bg.full=true;bg.n=0;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=THREE.PCFShadowMap;sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null;on=true;scene.matrixAutoUpdate=false;/* muuten koko maailma laskettaisiin uudelleen joka ruudussa */frame.last=0;fade=1;fadeTo=0;after=null;if(kind==='uusi')startIntro();
  s.addEventListener('end',()=>{if(game.mode==='kartta')closeMap();save();on=false;story=false;own=null;cur=null;[uiBig,uiSay,wrist,label,note,cloud].forEach(p=>p.m.visible=false);laser.visible=dot.visible=beam.visible=false;steps3.forEach(m=>m.visible=false);for(const i of['talk','ask','intro','toast'])DOM(i).hidden=true;menu();scene.matrixAutoUpdate=true;B.forEach(b=>b.disabled=false);joy.x=joy.y=0;aiming=null;arc.visible=ring.visible=false;cull.forEach(c=>c.o.layers.set(0));people.forEach(c=>{c.g.matrixWorldAutoUpdate=true;c.m.forEach(o=>o.layers.set(0));});rest.forEach(c=>{c.g.matrixWorldAutoUpdate=true;if(c.f){scene.remove(c.f);c.f.children.forEach(m=>m.geometry.dispose());}});renderer.shadowMap.autoUpdate=true;resetDam();game.stage=1;game.mode='alku';player.visible=true;setTimeout(resize,50);el('vrmsg').textContent=vload()?'Tarina jatkuu samasta kohdasta, kun painat Jatka.':'';});
  await renderer.xr.setSession(s);renderer.xr.setFoveation(1);}
window.VR={row,get ui(){return cur;},get panel(){return ui;},pressA,pressB,get story(){return story;},get wrist(){return wrist;},get label(){return label;},get on(){return on;},breakDam,hands,pads,SPOT,get cull(){return cull;},get rest(){return rest;},bg};
function menu(){const v=vload();el('vcont').hidden=!v;if(v)el('vcont').textContent='Jatka: '+HEROES[v.hero].name;el('vwarn').hidden=!v;}
const wait=setInterval(async()=>{if(!game.ready)return;clearInterval(wait);setup();const ok=navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr').catch(()=>false);el('vrbtn').hidden=!ok;menu();el('vcont').onclick=()=>enter('jatka');el('vm').onclick=()=>enter('uusi','munkki');el('vn').onclick=()=>enter('uusi','nunna');el('vp').onclick=()=>enter('pato');el('vrmsg').textContent=ok?'Pidä vapaata tilaa ympärilläsi ja lopeta heti, jos tulee huono olo.':'Tämä laite tai selain ei tue VR:ää. Avaa sama osoite Quest-lasien selaimella.';},100);
}
