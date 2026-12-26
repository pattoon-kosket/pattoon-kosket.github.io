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
function collect(){if(!merged){merged=true;dam.rails.forEach(merge);const G=new THREE.Group();dam.g.add(G);dam.blocks.forEach(b=>{if(b.c<FIRST||b.c>LAST)G.add(b.m);});merge(G);}const folk=new Set(PEOPLE());cull=[];people=[...folk].map(g=>{const m=[];g.traverse(o=>{if(o.isMesh)m.push(o);});return{g,m,h:null};});scene.updateMatrixWorld(true);scene.traverse(o=>{if(!o.isMesh&&!o.isSprite&&!o.isLine||o.isInstancedMesh||!o.geometry)return;let p=o,mine=false,f=false;while(p){if(p===rig)mine=true;if(folk.has(p))f=true;p=p.parent;}if(mine||f||!o.frustumCulled)return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();cull.push({o,r:o.geometry.boundingSphere.radius,c:o.geometry.boundingSphere.center,h:false});});
  rest=[];for(const g of scene.children){if(g===rig||g===board||g===dam.g||folk.has(g)||g.isMesh)continue;let n=0;g.traverse(()=>n++);if(n<6)continue;const b=new THREE.Box3().setFromObject(g);if(b.isEmpty())continue;const c=b.getBoundingSphere(new THREE.Sphere()),R={g,c:c.center,r:c.radius,far:false,f:null};rest.push(R);if(g!==pier&&g!==boat&&g!==boom&&c.radius<40)distant(R);}
  const own=new Map();rest.forEach(R=>R.f&&R.f.src.forEach(o=>own.set(o,R)));cull.forEach(c=>c.R=own.get(c.o)||null);}
/* Kaukainen rakennus piirretään yhtenä kappaleena: värit pisteisiin, kuvioidut osat omina kappaleinaan */
let flat=null;
function distant(R){flat=flat||new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});const by=new Map(),src=[];R.g.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.material.transparent)return;src.push(o);const m=o.material,k=m.isMeshStandardMaterial&&!m.map&&!(m.emissive&&m.emissive.getHex())?flat:m;if(!by.has(k))by.set(k,[]);by.get(k).push(o);});if(src.length<5)return;
  const G=new THREE.Group();G.src=src;by.forEach((L,mt)=>{const P={position:[],normal:[],uv:[],color:[]};for(const o of L){const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld),n=q.attributes.position.count,c=o.material.color;for(const k of['position','normal','uv']){const a=q.attributes[k],w=k==='uv'?2:3;for(let i=0;i<n*w;i++)P[k].push(a?a.array[i]:0);}if(mt===flat)for(let i=0;i<n;i++)P.color.push(c.r,c.g,c.b);}
    const g=new THREE.BufferGeometry();for(const k in P)if(P[k].length)g.setAttribute(k,new THREE.Float32BufferAttribute(P[k],k==='uv'?2:3));const m=new THREE.Mesh(g,mt);m.receiveShadow=true;G.add(m);});G.visible=false;scene.add(G);G.updateMatrixWorld(true);G.matrixWorldAutoUpdate=false;R.f=G;}
function culling(all){const n=cull.length,k=all?1:12;for(let i=all?0:frameNo%k;i<n;i+=k){const c=cull[i];v.copy(c.c).applyMatrix4(c.o.matrixWorld);const d=v.distanceTo(head),r=c.r*c.o.matrixWorld.getMaxScaleOnAxis(),h=!!(c.R&&c.R.far)||r/d<(c.h?.0135:.012);if(h!==c.h){c.h=h;c.o.layers.set(h?HIDE:0);}}}

/* Kaukana tai selän takana oleva hahmo jätetään kokonaan laskematta. Kaukaiset rakennukset päivittyvät vain silloin tällöin */
function resting(all){for(const c of people){const p=c.g.position,x=p.x-head.x,z=p.z-head.z,d=Math.hypot(x,z),h=d>(c.h?33:35)||d>4&&x*hf.x+z*hf.z<-.3*d;if(h!==c.h){c.h=h;c.g.matrixWorldAutoUpdate=!h;c.m.forEach(o=>o.layers.set(h?HIDE:0));}}
  rest.forEach((c,i)=>{const d=c.c.distanceTo(head)-c.r;if(c.f){const f=d>(c.far?55:62)&&c.g.visible;if(f!==c.far){c.far=f;c.f.visible=f;for(const q of cull)if(q.R===c){q.h=f;q.o.layers.set(f?HIDE:0);}}}c.g.matrixWorldAutoUpdate=!c.far&&(!!all||(frameNo+i*7)%90===0||d<45);});}

/* ---- Tummennus reunoille liikkuessa ja koko näkymään hypätessä ---- */
function makeVeil(){veil=new THREE.Mesh(new THREE.SphereGeometry(.5,24,16),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,side:THREE.BackSide,uniforms:{v:{value:0},f:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float v,f;varying vec3 p;void main(){float a=acos(clamp(-normalize(p).z,-1.,1.));gl_FragColor=vec4(.02,.015,.01,max(f,smoothstep(.42,.80,a)*v));}'}));veil.renderOrder=999;veil.frustumCulled=false;xrCam.add(veil);}

/* ---- Ohjetaulu tolppien päässä ---- */
function boardTex(lines,btn){const c=board.cv,g=c.getContext('2d');g.fillStyle='#f0e6d0';g.fillRect(0,0,1024,768);g.strokeStyle='#5b4632';g.lineWidth=16;g.strokeRect(8,8,1008,752);g.fillStyle='#8a3210';g.font='700 74px Georgia,serif';g.fillText('Pattoon kosket VR',56,104);g.fillStyle='#1f1712';g.font='500 43px system-ui,sans-serif';lines.forEach((l,i)=>g.fillText(l,56,186+i*62));g.fillStyle='#e8641c';g.fillRect(56,610,912,108);g.fillStyle='#1a0d05';g.font='700 52px system-ui,sans-serif';g.textAlign='center';g.fillText(btn,512,682);g.textAlign='left';board.tex.needsUpdate=true;}
const HELP=['Vasen tikku: kävele','Oikea tikku sivulle: käänny','Oikea tikku eteen tai liipaisin:','tähtää maahan ja hyppää sinne','Katso alas rotkoon ja padolle.','Vettä tulee paljon!'];
function makeBoard(){board=new THREE.Group();const c=board.cv=document.createElement('canvas');c.width=1024;c.height=768;board.tex=new THREE.CanvasTexture(c);board.tex.colorSpace=THREE.SRGBColorSpace;board.tex.anisotropy=4;
  const w=std('#6d5138');box(board,.08,3.8,.08,w,-.62,-.06,-.05);box(board,.08,3.8,.08,w,.62,-.06,-.05);box(board,1.46,1.10,.04,w,0,1.35,-.03);board.face=new THREE.Mesh(new THREE.PlaneGeometry(1.36,1.02),new THREE.MeshBasicMaterial({map:board.tex,toneMapped:false}));board.face.position.set(0,1.35,.0);board.add(board.face);scene.add(board);placeBoard();boardTex(HELP,'A-nappi: murra pato');}
function placeBoard(){const a=Math.atan2(-SPOT[0],-SPOT[1]),b=a-.86,x=SPOT[0]+Math.sin(b)*BOARD[1]*.8,z=SPOT[1]+Math.cos(b)*BOARD[1]*.8;board.position.set(x,meshY(x,z),z);board.rotation.y=b+Math.PI;}

/* ---- Paikka ja kääntyminen pään ympäri ---- */
function setRig(){rig.rotation.y=rigYaw;v.copy(off).applyAxisAngle(UP,rigYaw);rig.position.set(pl.p.x-v.x,pl.p.y,pl.p.z-v.z);rig.updateMatrixWorld(true);}
function readHead(frame){const p=ref&&frame.getViewerPose(ref);if(!p)return null;hm.fromArray(p.transform.matrix);const l=new THREE.Vector3().setFromMatrixPosition(hm);hm.premultiply(rig.matrixWorld);hm.decompose(head,hq,v);hf.set(0,0,-1).applyQuaternion(hq);return l;}
function turnBy(a,l){rigYaw+=a;const w=new THREE.Vector3(head.x-pl.p.x,0,head.z-pl.p.z).applyAxisAngle(UP,-rigYaw);off.set(l.x-w.x,0,l.z-w.z);setRig();}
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
  arc.geometry.setDrawRange(0,n);a.needsUpdate=true;arc.visible=true;const ok=hit&&canStand(hit[0],hit[2],hit[1]+.3)&&Math.hypot(hit[0]-board.position.x,hit[2]-board.position.z)>.5;ring.visible=!!hit;if(hit)ring.position.set(hit[0],hit[1]+.05,hit[2]);const col=ok?'#ffb27a':'#8a8f94';arc.material.color.set(col);ring.material.color.set(col);tele=ok?hit:null;}
function endArc(){arc.visible=ring.visible=false;aiming=null;if(tele){const t=tele;tele=null;jump(()=>{pl.p.set(t[0],t[1],t[2]);if(lastL)off.set(lastL.x,0,lastL.z);setRig();});}}

function controls_(dt,l){const L=pads.left,R=pads.right,dz=x=>Math.abs(x)<.18?0:x;
  let x=0,y=0;if(L){x=dz(L.axes[2]??L.axes[0]??0);y=-dz(L.axes[3]??L.axes[1]??0);}const run=L?.buttons[1]?.pressed?1:.5;joy.x=after?0:x*run;joy.y=after?0:y*run;moving+=((Math.hypot(x,y)>.05?1:0)-moving)*Math.min(1,dt*6);game.yaw=Math.atan2(hf.x,hf.z);
  if(R){const rx=dz(R.axes[2]??R.axes[0]??0),ry=dz(R.axes[3]??R.axes[1]??0);if(Math.abs(rx)>.6&&!snap&&!aim){snap=true;turnBy(-Math.sign(rx)*Math.PI/6,l);}if(Math.abs(rx)<.3)snap=false;
    if(ry<-.6&&!aim&&!aiming&&!snap){aim=true;aiming=hands.find(h=>h.side==='right')?.c;}if(aim&&ry>-.3){aim=false;endArc();}
    const A=!!(R.buttons[4]?.pressed);if(A&&!wasA)breakDam();wasA=A;}
  if(aiming)traceArc(aiming);}
/* kun pelaaja kävelee oikeasti huoneessaan, hahmo seuraa ja korkeus elää maaston mukaan */
function roomWalk(l){const dx=head.x-pl.p.x,dz=head.z-pl.p.z;if(dx*dx+dz*dz<.0004)return;if(canStand(head.x,head.z,pl.p.y)){pl.p.x=head.x;pl.p.z=head.z;off.set(l.x,0,l.z);}}

function frame(t,fr){
  const ms=frame.last?Math.min(100,t-frame.last):14;frame.last=t;const dt=ms/1000;if(!game.ready)return;
  if(!on||!fr){if(document.hidden)return;tick(dt);draw();return;}
  const js0=performance.now();frameNo++;ref=renderer.xr.getReferenceSpace();setRig();const l=readHead(fr);
  if(l){lastL=l;if(goSpot.first){goSpot.first=false;goSpot(l,true);readHead(fr);culling(true);}controls_(dt,l);roomWalk(l);}
  tick(dt);setRig();if(l)readHead(fr);
  if(after){fade=Math.min(1,fade+dt/.13);if(fade>=1){const f=after;f();after=null;fadeTo=0;if(l)readHead(fr);culling(true);}}else fade=Math.max(0,fade-dt/.2);
  veil.material.uniforms.f.value=fade;veil.material.uniforms.v.value=moving*.92;veil.visible=fade>0||moving>.02;
  damState();if(dam.state==='murtuu'&&frameNo%8===0)buzz(Math.min(.7,game.shake),60);
  culling();resting(false);const busy=dam.state==='murtuu';renderer.shadowMap.needsUpdate=frameNo%(busy?20:60)===0||fade===1;
  WU.uHasR.value=0;const bl=renderer.xr.getSession()?.renderState,cam=renderer.xr.getCamera().cameras[0];if(cam&&cam.viewport)mist.mesh.material.uniforms.uH.value=cam.viewport.w*cam.projectionMatrix.elements[5]*.5;
  if(dam.state!=='ehjä'){fps.t+=ms;fps.n++;if(fps.t>1000){const f=fps.n*1000/fps.t;fps.avg=fps.avg?fps.avg*.9+f*.1:f;fps.worst=fps.worst?Math.min(fps.worst,f):f;fps.t=fps.n=0;}}
  renderer.render(scene,xrCam);if(dam.state!=='ehjä')fps.js=(fps.js||0)*.97+(performance.now()-js0)*.03;}

function setup(){
  // kivi ja betoni käyttävät samaa koodipohjaa: erilliset avaimet, ettei kiviin tule betonin halkeamia
  {const rock=stoneMat(0);rock.customProgramCacheKey=()=>'kivi';DMAT.customProgramCacheKey=()=>'betoni';dam.inst.forEach(m=>m.material=rock);}
  rig=new THREE.Group();xrCam=new THREE.PerspectiveCamera(80,1,.12,1100);rig.add(xrCam);scene.add(rig);renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');renderer.xr.setFramebufferScaleFactor(SCALE);
  makeVeil();makeBoard();makeArc();const skin=std('#d9a07c'),cloth=std('#2b2a2e');
  for(let i=0;i<2;i++){const c=renderer.xr.getController(i),g=renderer.xr.getControllerGrip(i),h={c,side:''};hands.push(h);const m=new THREE.Group();const a=new THREE.Mesh(new THREE.SphereGeometry(.043,14,10),skin);a.scale.set(.8,.75,1.25);const s=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,.16,14),cloth);s.rotation.x=Math.PI/2;s.position.z=.12;m.add(a,s);g.add(m);rig.add(c,g);
    c.addEventListener('connected',e=>{h.side=e.data.handedness;if(h.side in pads)pads[h.side]=e.data.gamepad||null;});c.addEventListener('disconnected',()=>{if(h.side in pads)pads[h.side]=null;h.side='';});
    c.addEventListener('selectstart',()=>{if(onBoard(c))breakDam();else if(!aiming&&!after)aiming=c;});c.addEventListener('selectend',()=>{if(aiming===c&&!aim)endArc();});}
  resize();renderer.setAnimationLoop(frame);}
async function enter(){sound.init();const b=el('vrgo');b.disabled=true;let s;try{s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor','hand-tracking','layers']});}catch(e){b.disabled=false;el('vrmsg').textContent='VR ei käynnistynyt. Salli VR, kun selain kysyy, ja yritä uudestaan. ('+(e.name||e)+')';return;}
  resume({hero:'munkki',quest:10,stage:1,fl:['vaittely','rock','tyokalut']});placeBoard();boardTex(HELP,'A-nappi: murra pato');goSpot.first=true;rigYaw=0;off.set(0,0,0);pl.p.set(SPOT[0],footY(SPOT[0],SPOT[1]),SPOT[1]);collect();startWorker();bg.ep++;bg.full=true;bg.n=0;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=THREE.PCFShadowMap;sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null;on=true;scene.matrixAutoUpdate=false;/* muuten koko maailma laskettaisiin uudelleen joka ruudussa */frame.last=0;fade=1;fadeTo=0;after=null;
  s.addEventListener('end',()=>{on=false;scene.matrixAutoUpdate=true;b.disabled=false;joy.x=joy.y=0;aiming=null;arc.visible=ring.visible=false;cull.forEach(c=>c.o.layers.set(0));people.forEach(c=>{c.g.matrixWorldAutoUpdate=true;c.m.forEach(o=>o.layers.set(0));});rest.forEach(c=>{c.g.matrixWorldAutoUpdate=true;if(c.f){scene.remove(c.f);c.f.children.forEach(m=>m.geometry.dispose());}});renderer.shadowMap.autoUpdate=true;resetDam();game.stage=1;game.mode='alku';player.visible=true;setTimeout(resize,50);el('vrmsg').textContent='Miltä tuntui? Kerro Claudelle, pyörikö kuva sujuvasti ja tuliko huono olo.';});
  await renderer.xr.setSession(s);renderer.xr.setFoveation(1);}
window.VR={get on(){return on;},breakDam,hands,pads,SPOT,get cull(){return cull;},get rest(){return rest;},bg};
const wait=setInterval(async()=>{if(!game.ready)return;clearInterval(wait);setup();const ok=navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr').catch(()=>false);el('vrgo').hidden=!ok;el('vrgo').onclick=enter;el('vrmsg').textContent=ok?'Vesi virtaa kohti sinua, mutta rannalla olet turvassa. Lopeta heti, jos tulee huono olo.':'Tämä laite tai selain ei tue VR:ää. Avaa sama osoite Quest-lasien selaimella.';},100);
}
