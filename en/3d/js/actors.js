'use strict';
/* Hahmot, vene, laituri ja taimen */
const mesh=(p,g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;};
const lathe=(pts,n=20)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),n);
/* ---- Hahmot ----
   Jokainen hahmo kootaan luista (THREE.Group), ja saman luun osat yhdistetään yhdeksi verkoksi, jossa värit ovat kärjissä.
   Kankaat (kaapu, huntu, hiukset) taipuvat varjostimessa: aW.x = kuinka paljon jalat työntävät, aW.y = kuinka paljon helma heiluu. */
const G3=(x,y,z,s)=>Math.exp(-(x*x+y*y+z*z)/(s*s)),rgb=h=>new THREE.Color(h);
function clothMat(u){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{uN:{value:NOISE}});
    s.vertexShader='attribute vec2 aW;uniform float uPh,uK,uSit,uTm;varying vec3 vQ;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;vQ=position;
      float side=clamp(position.x*9.,-1.,1.),lg=aW.x,sw=aW.y;
      transformed.z+=lg*uK*(sin(uPh)*side*.27+.045)*smoothstep(-.25,.12,position.z*side*sin(uPh)+.05);
      transformed.z-=sw*uK*.07;transformed.x+=sw*(sin(uPh+.6)*.030*uK+sin(uTm*1.3+position.y*3.)*.006);
      transformed.z+=sw*sin(uPh*2.+position.y*5.)*.018*uK+sw*sin(uTm*1.7+position.x*6.)*.006;
      if(uSit>.01&&lg>0.){float d=.90-position.y,f=min(d,.44),dn=max(d-.44,0.);float th=1.-smoothstep(.30,.50,d);
        vec3 q=vec3(position.x*(1.-.22*lg),.90+f*.13-dn*.70+position.z*.70*th-.02,f+dn*.66+position.z*(1.-th)*.62);transformed=mix(transformed,q,uSit*smoothstep(0.,.07,d));}`);
    s.fragmentShader='uniform sampler2D uN;varying vec3 vQ;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`vec2 dq=(texture2D(uN,vec2(vQ.x+vQ.z,vQ.y)*3.1).rg-.5)*.22;normal=normalize(normal+vec3(dq,0.));`);};
  return m;
}
class Bone{constructor(){this.l=[];}
  add(g,col,o={}){g=g.index?g:g;if(o.s)g.scale(...o.s);if(o.r){const e=new THREE.Euler(...o.r);g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(e));}if(o.p)g.translate(...o.p);this.l.push([g,col,o.w]);return this;}
  build(mat){let n=0,m=0;for(const[g]of this.l){n+=g.attributes.position.count;m+=g.index?g.index.count:g.attributes.position.count;}
    const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),W=new Float32Array(n*2),I=new Uint32Array(m),c=new THREE.Color();let a=0,b=0;
    for(const[g,col,w]of this.l){const p=g.attributes.position,k=p.count,fx=typeof col==='function';P.set(p.array,a*3);N.set(g.attributes.normal.array,a*3);const base=fx?null:rgb(col);
      for(let i=0;i<k;i++){if(fx)c.copy(col(p.getX(i),p.getY(i),p.getZ(i),i));else c.copy(base);C.set([c.r,c.g,c.b],(a+i)*3);if(w){const q=w(p.getX(i),p.getY(i),p.getZ(i));W[(a+i)*2]=q[0];W[(a+i)*2+1]=q[1];}}
      if(g.index){for(let i=0;i<g.index.count;i++)I[b++]=g.index.getX(i)+a;}else for(let i=0;i<k;i++)I[b++]=a+i;a+=k;}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(P,3));q.setAttribute('normal',new THREE.BufferAttribute(N,3));q.setAttribute('color',new THREE.BufferAttribute(C,3));q.setAttribute('aW',new THREE.BufferAttribute(W,2));q.setIndex(new THREE.BufferAttribute(I,1));
    const o=new THREE.Mesh(q,mat);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;return o;}}
// pinta kahdesta parametrista: f(u,v) -> [x,y,z], u kiertää
function surf(nu,nv,f,closed){const P=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(...f(i/nu,j/nv));
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;I.push(a,a+nu+1,a+1,a+1,a+nu+1,a+nu+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  if(closed){const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,v=new THREE.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z);}}
  return g;}
/* Pään muoto: suunta -> piste. Pään keskipiste on origossa, kasvot +z. */
function headPt(x,y,z,o){
  const l=Math.hypot(x,y,z);x/=l;y/=l;z/=l;const ax=Math.abs(x),jaw=o.jaw||1;
  let X=x*.083,Y=y*.122,Z=z*.101;
  if(y<0){const t=-y;X*=1-.30*t*t/jaw;Z*=1-.10*t;if(z>0)Z+=.012*t*z;}          // leuka kapenee
  if(z<-.1)Z*=1.07;                                                        // takaraivo
  const f=z>0?1:0,n=o.nose||1;
  Z+=f*(.0235*n*G3(x*1.25,(y+.13)*1.0,0,.135)+.0115*n*G3(x*1.7,y-.05,0,.17));    // nenä ja nenänvarsi
  Z+=f*(.0065*n*(G3(ax-.115,y+.19,0,.07)));                                   // sieraimet
  Z-=f*.0125*G3(ax-.36,y-.10,0,.17);                                          // silmäkuopat
  Z+=f*.0055*G3((ax-.32)*.6,y-.30,0,.12);                                     // kulmakaaret
  Z+=f*.006*G3(ax-.48,y+.20,0,.22);X+=Math.sign(x)*f*.004*G3(ax-.62,y+.16,0,.25); // poskipäät
  Z+=f*(.0060*G3(x*.55,y+.395,0,.055)+.0068*G3(x*.62,y+.505,0,.06)-.0045*G3(x*.5,y+.452,0,.030)); // huulet
  Z+=f*.0085*G3(x,y+.80,0,.20);                                                // leuankärki
  if(o.old)Z-=f*.0035*G3(ax-.42,y+.36,0,.10);
  return[X,Y,Z];
}
const FACE_Y=1.625;
function buildHead(o,mat){
  const h=new THREE.Group();h.position.y=FACE_Y;const H=new Bone(),sk=rgb(o.skin||'#d8a583'),lip=rgb(o.lip||'#a9594c'),red=rgb('#c26a52'),dk=rgb('#6d4030'),hair=rgb(o.hair||'#4a3426'),c=new THREE.Color();
  const D=[];const face=surf(56,42,(u,v)=>{const a=u*Math.PI*2+Math.PI,t=v*Math.PI,x=Math.sin(t)*Math.sin(a),y=Math.cos(t),z=Math.sin(t)*Math.cos(a);D.push([x,y,z]);return headPt(x,y,z,o);},true);
  H.add(face,(X,Y,Z,i)=>{const[x,y,z]=D[i],ax=Math.abs(x);c.copy(sk);if(z>0){c.lerp(red,.30*G3(ax-.50,y+.20,0,.24)+.30*G3(x,y+.17,0,.12)*(o.ruddy||.6));
      const lp=clamp(G3(x*.55,y+.395,0,.042)+G3(x*.60,y+.505,0,.05),0,1);c.lerp(lip,sstep(.32,.75,lp)*.85);c.lerp(dk,.75*G3(x*.50,(y+.452)*1.6,0,.028));
      c.lerp(dk,.30*G3(ax-.36,y-.06,0,.13)+.5*G3(ax-.075,y+.235,0,.032));if(o.stubble)c.lerp(rgb('#5d4a40'),o.stubble*sstep(-.22,-.45,y)*(1-lp));
      if(o.old)c.lerp(dk,.20*Math.pow(Math.max(0,Math.sin((y-.42)*34)),6)*sstep(.38,.46,y)*sstep(.75,.6,y)+.22*G3((ax-.32-(-y-.2)*.35),y+.35,0,.05));}
    return c;});
  for(const s of[-1,1])H.add(new THREE.SphereGeometry(.026,14,10),'#c98f70',{s:[.42,1.25,.8],r:[.1,s*.35,s*.1],p:[s*.083,-.004,-.006]});
  H.add(new THREE.CylinderGeometry(.050,.062,.13,18),o.skin||'#d8a583',{p:[0,-.135,-.018]});
  // hiukset: pään muoto hieman suurempana, reunaviiva otsalla
  if(o.hairdo){H.add(surf(48,22,(u,v)=>{const a=u*Math.PI*2+Math.PI,fr=Math.cos(a),lim=lerp(1.05,2.0,sstep(.75,-.1,fr)),t=v*lim,x=Math.sin(t)*Math.sin(a),y=Math.cos(t),z=Math.sin(t)*Math.cos(a),p=headPt(x,y,Math.min(z,.72),{}),k=1.075+.022*Math.sin(a*23)*Math.sin(t);return[p[0]*k,p[1]*k+.004,p[2]*k-.003];},true),(x,y,z)=>c.copy(hair).multiplyScalar(.75+.5*hash2(Math.atan2(x,z)*60|0,3)));}
  if(o.pony)H.add(surf(14,14,(u,v)=>{const a=u*6.283,r=.03*Math.sin(Math.PI*Math.min(1,.15+v*.85))+.004;return[Math.cos(a)*r,-.02-v*.26,-.125-.05*Math.sin(v*2.4)+Math.sin(a)*r];},true),(x,y,z)=>c.copy(hair).multiplyScalar(.7+.5*hash2(x*900|0,2)),{w:(x,y)=>[0,sstep(-.02,-.28,y)]});
  // parta: riippuva pinta korvalta korvalle, säikeet värissä ja muodossa
  if(o.beard){const L=o.beardLen||.09,bc=rgb(o.beard);
    H.add(surf(76,16,(u,v)=>{const q=u*2-1,a=q*1.66,aq=Math.abs(q),top=lerp(-.079,.012,sstep(.18,.95,aq)),len=L*(1-.50*Math.pow(aq,1.6))+.015,strand=.0042*Math.sin(q*58+Math.sin(v*7+q*9)*1.2)*(.3+v);
        const y=top-v*len,yy=clamp(y/.122,-.95,.9),rr=Math.sqrt(1-yy*yy),b=headPt(Math.sin(a)*rr,yy,Math.cos(a)*rr,o),w=1.03-v*v*.30*(L>.12?1:.5),bulge=.014+.030*Math.sin(Math.min(1,v*1.25)*Math.PI)*(1-aq*.6);
        const by=Math.max(0,-.105-y);let X=b[0]*w*(1+by*1.0),Z=b[2]+bulge*Math.cos(a)+strand+by*.12*Math.cos(a);if(y<-.1)Z=Math.max(Z,.066*Math.cos(a)*(1-by*.8)+strand+.012);
        return[X+Math.sign(X)*bulge*.55*aq,y-.012*hash2(u*72|0,8)*v,Z];}),
      (x,y,z)=>c.copy(bc).multiplyScalar((.62+.62*hash2(Math.round(x*420),Math.round(y*22)))*(1+.25*sstep(-.1,-.3,y))),{w:(x,y)=>[0,sstep(-.12,-.34,y)*.55]});
    for(const s of[-1,1])H.add(surf(20,8,(u,v)=>{const a=v*6.283,r=.0088*Math.sin(Math.PI*(.12+u*.80));return[s*(.003+u*.043),-.036-u*u*.026+Math.sin(a)*r,.111-u*u*.034+Math.cos(a)*r*.8+.002*Math.sin(u*40)];},true),()=>c.copy(bc).multiplyScalar(.75+Math.random()*.4));}
  // kulmakarvat
  h.brows=new THREE.Group();h.add(h.brows);const Br=new Bone(),bw=o.brow||1;
  for(const s of[-1,1])Br.add(surf(14,6,(u,v)=>{const a=v*6.283,r=.0042*bw*Math.sin(Math.PI*(.15+u*.75));return[s*(.013+u*.038),.0335+.008*Math.sin(u*2.6)+Math.sin(a)*r,.0975-u*u*.020+Math.cos(a)*r*.7];},true),()=>c.copy(o.browC?rgb(o.browC):hair).multiplyScalar(.7+Math.random()*.4));
  h.brows.add(Br.build(mat));
  // silmät ja luomet
  h.eyes=[];h.lids=[];const iris=rgb(o.eye||'#5b7f95');
  for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.0315,.0115,.0745);h.add(e);const E=new Bone(),g=new THREE.SphereGeometry(.0148,28,22);g.rotateX(Math.PI/2);
    E.add(g,(x,y,z)=>{const r=Math.hypot(x,y)/.0148;if(z<0)return c.set('#e6ddd4');return r<.21?c.set('#070707'):r<.47?c.copy(iris).multiplyScalar(r>.41?.35:.75+.5*r):c.set('#eee7df').lerp(red,r*.16);});
    const em=E.build(EYEM);em.castShadow=false;e.add(em);h.eyes.push(e);
    const l=new THREE.Group();l.position.copy(e.position);h.add(l);const Lg=new THREE.SphereGeometry(.0163,20,10,0,6.283,0,1.18),Lb=new Bone().add(Lg,o.skin||'#d8a583').add(new THREE.TorusGeometry(.0153,.0009,5,22,Math.PI),'#2b1a14',{r:[Math.PI/2+.02,0,0],p:[0,.0062,0]});
    l.add(Lb.build(mat));h.lids.push(l);
    H.add(new THREE.SphereGeometry(.0160,18,8,0,6.283,2.12,1.0),o.skin||'#d8a583',{p:[s*.0315,.0115,.0745]});}
  h.mouth=new THREE.Mesh(new THREE.SphereGeometry(.011,16,10),new THREE.MeshBasicMaterial({color:'#2a0f0d'}));h.mouth.position.set(0,-.0555,.0985);h.mouth.scale.set(1,.01,.35);h.mouth.visible=false;h.add(h.mouth);
  /* hymy: suupielet ylhäällä, ylähampaat näkyvissä */
  {const G=new THREE.Group(),Fz=x=>.1012-x*x*9,top=x=>-.0590+x*x*17,arc=(w,h0,h1,dz)=>surf(20,5,(u,v)=>{const x=(u*2-1)*w,k=1-(x/w)**2;return[x,top(x)-lerp(h0,h1,v)*k,Fz(x)+dz];});
   const M=(g,c,s)=>{const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,roughness:.6,side:THREE.DoubleSide}));m.castShadow=false;G.add(m);};M(arc(.0255,0,.0135,0),'#5a1a18');M(arc(.0225,.0006,.0062,.0008),'#f4efe4');G.visible=false;h.smile=G;h.add(G);}
  // päähineet
  if(o.hat==='klobuk'){const k='#30303a';H.add(surf(36,8,(u,v)=>{const a=u*6.283,r=lerp(.099,.112,v);return[Math.sin(a)*r,.056+v*.155,Math.cos(a)*r*1.10-.012];},true),k).add(new THREE.CircleGeometry(.112,36),k,{s:[1,1.10,1],r:[-Math.PI/2,0,0],p:[0,.211,-.012]});
    H.add(surf(44,26,(u,v)=>{const q=u*2-1,a=Math.PI+q*2.05,d=v*.60,r=.118+.030*v+.055*Math.max(0,v-.32)+.008*Math.sin(q*17)*v;return[Math.sin(a)*r*(1+v*.25),.175-d,Math.cos(a)*r*(v>.35?1.05:1.1)-.014-.045*sstep(.35,.75,v)];}),k,{w:(x,y)=>[0,sstep(-.05,-.42,y)]});
    if(o.white)H.add(new THREE.BoxGeometry(.012,.055,.004),'#e2bd62',{p:[0,.135,.106]}).add(new THREE.BoxGeometry(.034,.011,.004),'#e2bd62',{p:[0,.142,.106]});}
  if(o.hat==='veil'){const k='#30303a',R=(a,t,m)=>{const x=Math.sin(t)*Math.sin(a),y=Math.sin(t)*Math.cos(a),z=Math.cos(t);const p=headPt(x,y,Math.min(z,.75),{});return p.map(q=>q*m);};
    const edge=a=>.80+.16*Math.max(0,-Math.cos(a))-.05*Math.max(0,Math.cos(a));
    H.add(surf(56,24,(u,v)=>{const a=u*6.283,t=lerp(edge(a),2.75,v),p=R(a,t,1.085+.05*Math.sin(v*2.6)+.012*Math.sin(a*9)*v);return[p[0],p[1]+.006*sstep(.0,.6,Math.cos(a)),p[2]];},true),k);
    H.add(surf(56,6,(u,v)=>{const a=u*6.283,b=v*6.283,p=R(a,edge(a),1.075),r=.0042;return[p[0]*(1+Math.cos(b)*r*9),p[1]*(1+Math.cos(b)*r*9),p[2]+Math.sin(b)*r];},true),'#4a4a56');
    H.add(surf(40,16,(u,v)=>{const q=u*2-1,a=Math.PI+q*1.9,r=.105+.05*v+.008*Math.sin(q*15)*v;return[Math.sin(a)*r*(1+v*.35),.075-v*.50,Math.cos(a)*r-.012-.05*sstep(.3,.8,v)];}),k,{w:(x,y)=>[0,sstep(-.05,-.4,y)]});}
  if(o.hat==='helmet'){const y=o.hatC||'#f0bd28';H.add(surf(40,14,(u,v)=>{const a=u*6.283,t=v*1.62;return[Math.sin(t)*Math.sin(a)*.122,.045+Math.cos(t)*.108+(Math.abs(Math.sin(a))<.16?.006:0),Math.sin(t)*Math.cos(a)*.138-.008];},true),y).add(surf(40,3,(u,v)=>{const a=u*6.283,r=1+v*(.10+.22*Math.max(0,Math.cos(a)));return[Math.sin(a)*.122*r,.042-v*.010,Math.cos(a)*.138*r-.008];},true),y);}
  if(o.glasses){const k=o.glasses;for(const s of[-1,1])H.add(new THREE.TorusGeometry(.0225,.0021,8,30),k,{s:[1.08,.92,1],p:[s*.0325,.0095,.1045]}).add(new THREE.BoxGeometry(.0032,.0045,.112),k,{r:[0,s*.20,0],p:[s*.068,.013,.050]});
    H.add(new THREE.BoxGeometry(.018,.0032,.0035),k,{p:[0,.0135,.1075]});}
  if(o.shades){const k='#0b0b0d';for(const s of[-1,1])H.add(new THREE.SphereGeometry(1,16,10),k,{s:[.0265,.0195,.007],p:[s*.032,.012,.0985]}).add(new THREE.BoxGeometry(.004,.006,.10),k,{p:[s*.076,.016,.045],r:[0,s*-.10,0]});H.add(new THREE.BoxGeometry(.022,.005,.005),k,{p:[0,.016,.107]});}
  if(o.hat==='veil2')H.add(surf(48,20,(u,v)=>{const a=u*6.283,e=.86+.12*Math.max(0,-Math.cos(a)),t=lerp(e,2.7,v),x=Math.sin(t)*Math.sin(a),y=Math.sin(t)*Math.cos(a),z=Math.cos(t),p=headPt(x,y,Math.min(z,.75),{}),m=1.09+.04*Math.sin(v*2.6);return[p[0]*m,p[1]*m+.004,p[2]*m];},true),(x,y,z)=>c.set(o.hatC).multiplyScalar(Math.sin(x*190)*Math.sin(y*190)*Math.sin(z*190)>.35?1.9:.95)).add(new THREE.SphereGeometry(.022,10,8),o.hatC,{s:[1.6,1,.8],p:[0,-.128,.075]});
  if(o.hat==='skufia')H.add(surf(36,12,(u,v)=>{const a=u*6.283,t=v*1.62,p=1-v;return[Math.sin(t)*Math.sin(a)*.104,.036+Math.cos(t)*.125,Math.sin(t)*Math.cos(a)*.122-.008];},true),o.hatC);
  if(o.hat==='cap'){const y=o.hatC||'#1f3550';H.add(surf(36,12,(u,v)=>{const a=u*6.283,t=v*1.60;return[Math.sin(t)*Math.sin(a)*.106,.040+Math.cos(t)*.100,Math.sin(t)*Math.cos(a)*.124-.006];},true),y).add(surf(20,5,(u,v)=>{const a=(u*2-1)*1.05;return[Math.sin(a)*(.104+v*.012),.040-v*.016-Math.abs(u-.5)*.018,Math.cos(a)*(.118+v*.075)-.006];}),y);}
  h.add(H.build(mat));return h;
}
const EYEM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.12});
EYEM.onBeforeCompile=s=>{s.vertexShader=s.vertexShader;};
/* Pelaajan käsi: yhtenäinen kämmen ja viisi taipuvaa sormea kynsineen. Oikea käsi, sormet -Y, peukalo -Z, kämmenpuoli -X, ja nyrkin keskikohta on nollassa.
   set([peukalo, etusormi, keskisormi, nimetön, pikkurilli]) taivuttaa sormia: 0 = suora, 1 = nyrkissä */
const FINGERS=[{b:[.0245,.031,-.0300],L:[.040,.031,.026],r:[.0138,.0094],m:[[.05,.55],[.08,.75],[.05,.8]],t:1},{b:[.0338,-.0215,-.0300],L:[.049,.026,.021],r:[.0102,.0075],m:[[-.03,1.28],[.10,1.62],[.06,.95]],k:-.10},{b:[.0338,-.0245,-.0105],L:[.054,.030,.022],r:[.0105,.0077],m:[[-.03,1.30],[.10,1.62],[.06,.95]],k:-.02},{b:[.0338,-.0220,.0093],L:[.051,.028,.022],r:[.0100,.0074],m:[[-.02,1.32],[.12,1.62],[.06,.95]],k:.05},{b:[.0332,-.0160,.0275],L:[.041,.021,.019],r:[.0089,.0066],m:[[0,1.32],[.14,1.60],[.08,.95]],k:.13}];
function handGeo(skin,bend=0){
  const P=[],N=[],C=[],I=[],base=rgb(skin),c=new THREE.Color(),col=(red,k)=>{c.copy(base);C.push(c.r*k*(1+red*.06),c.g*k*(1-red*.16),c.b*k*(1-red*.14));};
  // kämmen
  const ga=(x,s)=>Math.exp(-x*x/(s*s)),se=(q,n)=>Math.sign(q)*Math.pow(Math.abs(q),2/n),KZ=[-.0305,-.0105,.0095,.028];
  const pal=surf(40,34,(U,vv)=>{const a=U*6.283,v=(vv-.24)/.76,n2=v<0?2.1:2.5,cx=se(Math.cos(a),n2),sz=se(Math.sin(a),n2);
    if(v<0){/* ranne ja kyynärvarren alku kaartuvat hihaan */const D=-v/.3158*.082;let y=.066,zc=0,f=0;for(let d=0;d<D;d+=.002){f=bend*Math.min(1,d/.034);y+=Math.cos(f)*.002;zc+=Math.sin(f)*.002;}const hx=lerp(.0178,.0225,sstep(0,.06,D)),hz=lerp(.0262,.0275,sstep(0,.06,D))*(1-.03*ga(D-.012,.012));return[.034+cx*hx+(cx>0&&sz>0?.0022*ga(D-.012,.008)*sz*cx:0),y-Math.sin(f)*sz*hz,zc+Math.cos(f)*sz*hz];}
    const y=lerp(.066,-.0395,v),q=v>.80?Math.sqrt(Math.max(0,1-((v-.80)/.20)**2)):1,hz=lerp(.0262,.0408,sstep(.02,.70,v))*(.74+.26*q),hx=lerp(.0178,.0128,sstep(.0,.8,v))*(.18+.82*q)*(v>.995?.02:1);let x=.034+cx*hx,z=sz*hz*(v>.995?.6:1);
    if(cx<0){const w=-cx;x-=w*(.0135*ga(z+.024,.018)*ga(y-.022,.026)+.0075*ga(z-.025,.015)*ga(y-.018,.030));x+=w*.0035*ga(z,.014)*ga(y+.004,.022);}else for(const k of KZ)x+=cx*.0032*ga(z-k,.0068)*ga(y+.026,.011);{const w=ga(y-.020,.020)*sstep(.35,1,-sz);z-=.0075*w;x-=.004*w;}return[x,y,z];},true);
  {const p=pal.attributes.position,n=pal.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);P.push(x,y,z);N.push(n.getX(i),n.getY(i),n.getZ(i));let red=0,k=1;if(x>.034)for(const q of KZ)red+=.35*ga(z-q,.007)*ga(y+.024,.010);else{red=.45;k=1.03-.13*ga(y-.004-.10*Math.abs(z),.0022)-.10*ga(y+.014+.12*z,.0020)-.12*ga(Math.hypot(z+.040,y-.030)-.034,.0022);}col(red,k);}for(const i of pal.index.array)I.push(i);}
  // sormet: renkaat taipuvat nivelten kohdalta pehmeästi
  const NS=12,F=FINGERS.map(f=>{const T=f.L[0]+f.L[1]+f.L[2],J=[0,f.L[0],f.L[0]+f.L[1]],S=f.t?[-.0135,-.0125,-.0105,-.007]:[-.016,-.0152,-.0125,-.008];for(let i=0;i<=30;i++)S.push(T*(i/30)*.90);for(const q of[.93,.955,.975,.99,.998,1])S.push(T*q);const o={f,T,J,S,at:P.length/3,nail:0};
    const rad=s=>{const r=lerp(f.r[0],f.r[1],clamp(s/T,0,1))*(1+.075*ga(s-J[1],.0055)+.07*ga(s-J[2],.0045)+(f.t?.10*ga(s-J[2]-.012,.009):.16*ga(s-.004,.0085))),e=(s-(T-f.r[1]))/f.r[1];const g=(-s-(f.t?.001:.001))/(f.t?.0125:.0150);return e>0?r*Math.sqrt(Math.max(.0004,1-e*e)):g>0?r*Math.sqrt(Math.max(.0004,1-g*g)):r;};o.rad=rad;
    S.forEach((s,j)=>{for(let i=0;i<NS;i++){const a=i/NS*6.283,bk=Math.cos(a);P.push(0,0,0);N.push(0,0,1);let red=.35*sstep(T*.72,T,s),k=1;for(const q of[J[1],J[2]]){red+=.55*Math.max(0,bk)*ga(s-q,.006);k-=.13*Math.max(0,bk)*(ga(s-q-.0016,.0011)+ga(s-q+.0016,.0011))+.16*Math.max(0,-bk)*ga(s-q,.0014);}if(bk<0)red+=.25;col(red,k);if(j<S.length-1){const A=o.at+j*NS+i,B=o.at+j*NS+(i+1)%NS;I.push(A,A+NS,B,B,A+NS,B+NS);}}});
    // kynsi
    o.nail=P.length/3;for(let j=0;j<=6;j++)for(let i=0;i<=6;i++){P.push(0,0,0);N.push(1,0,0);const e=j===6?1.10:j===0?1.04:1;C.push(Math.min(1,base.r*1.22*e),Math.min(1,base.g*1.16*e*(j===6?1.2:1)),Math.min(1,base.b*1.22*e*(j===6?1.3:1)));if(j<6&&i<6){const A=o.nail+j*7+i;I.push(A,A+7,A+1,A+1,A+7,A+8);}}
    if(f.t){const d=new THREE.Vector3(-.16,-.66,-.73).normalize(),pad=new THREE.Vector3(-.82,-.18,.30);pad.addScaledVector(d,-pad.dot(d)).normalize();o.X=pad.clone().negate();o.Y=d.clone().negate();o.Z=o.X.clone().cross(o.Y);}else{const k=f.k;o.X=new THREE.Vector3(1,0,0);o.Y=new THREE.Vector3(0,Math.cos(k),-Math.sin(k));o.Z=o.X.clone().cross(o.Y);}return o;});
  const G=new THREE.BufferGeometry(),pa=new THREE.Float32BufferAttribute(P,3),na=new THREE.Float32BufferAttribute(N,3);G.setAttribute('position',pa);G.setAttribute('normal',na);G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setIndex(I);
  const put=(o,i,x,y,z,nx,ny,nz)=>{const X=o.X,Y=o.Y,Z=o.Z,b=o.f.b;pa.setXYZ(i,b[0]+X.x*x+Y.x*y+Z.x*z,b[1]+X.y*x+Y.y*y+Z.y*z,b[2]+X.z*x+Y.z*y+Z.z*z);na.setXYZ(i,X.x*nx+Y.x*ny+Z.x*nz,X.y*nx+Y.y*ny+Z.y*nz,X.z*nx+Y.z*ny+Z.z*nz);};
  G.set=cu=>{F.forEach((o,n)=>{const k=cu[n],m=o.f.m.map(([a,b])=>a+b*k),W=.0085,th=s=>m[0]*sstep(-W,W,s)+m[1]*sstep(-W,W,s-o.J[1])+m[2]*sstep(-W,W,s-o.J[2]);let x=.0,y=.012,s0=o.S[0];y=-o.S[0];const CX=[],CY=[],step=(s)=>{while(s0<s-1e-6){const h=Math.min(.0016,s-s0),t=th(s0+h/2);x-=Math.sin(t)*h;y-=Math.cos(t)*h;s0+=h;}};
      o.S.forEach((s,j)=>{step(s);CX.push(x);CY.push(y);const t=th(s),cs=Math.cos(t),sn=Math.sin(t),r=o.rad(s),e=clamp((s-(o.T-o.f.r[1]))/o.f.r[1],0,1),q=Math.sqrt(1-e*e);for(let i=0;i<NS;i++){const a=i/NS*6.283,ca=Math.cos(a),sa=Math.sin(a),R=r*(ca<0?.93:.97);put(o,o.at+j*NS+i,x+cs*ca*R,y-sn*ca*R,sa*r,cs*ca*q-sn*e,-sn*ca*q-cs*e,sa*q);}});
      const s1=o.T-(o.f.t?.0165:.0135),s2=o.T-.0006,mid=s=>{let j=1;while(j<o.S.length-1&&o.S[j]<s)j++;const u=clamp((s-o.S[j-1])/(o.S[j]-o.S[j-1]),0,1);return[lerp(CX[j-1],CX[j],u),lerp(CY[j-1],CY[j],u)];};
      for(let j=0;j<=6;j++){const s=lerp(s1,s2,j/6),t=th(s),cs=Math.cos(t),sn=Math.sin(t),[mx,my]=mid(s),r=lerp(o.f.r[1]*1.02,o.f.r[1]*.78,(j/6)**2)+.0004;for(let i=0;i<=6;i++){const a=(i/3-1)*(.95-.25*(j===0?1:0)),ca=Math.cos(a),sa=Math.sin(a);put(o,o.nail+j*7+i,mx+cs*ca*r,my-sn*ca*r,sa*r*.98,cs*ca,-sn*ca,sa);}}});pa.needsUpdate=na.needsUpdate=true;return G;};
  return G.set([.3,.3,.3,.3,.3]);}
/* peilaa käden toiseksi kädeksi */
function flipHand(G,ax){for(const k of['position','normal']){const a=G.attributes[k];for(let i=0;i<a.count;i++)a.setComponent(i,ax,-a.getComponent(i,ax));}const x=G.index;for(let i=0;i<x.count;i+=3){const t=x.getX(i+1);x.setX(i+1,x.getX(i+2));x.setX(i+2,t);}return G;}
function buildHand(B,s,y,skin,fine){
  if(fine){const G=handGeo(skin).set([.22,.22,.28,.34,.40]),q=G.attributes.color.array.slice();if(s>0)flipHand(G,2);const c=new THREE.Color();B.add(G,(a,b,d,i)=>c.setRGB(q[i*3],q[i*3+1],q[i*3+2]),{s:[.92,.92,.92],r:[0,s>0?0:Math.PI,0],p:[s*-.031,y-.052,0]});return;}
  B.add(new THREE.SphereGeometry(.034,12,10),skin,{s:[.52,1.15,.95],p:[0,y-.035,0]});
  for(let i=0;i<4;i++)B.add(new THREE.CapsuleGeometry(.0085,.036,3,8),skin,{r:[-.10,0,0],p:[-s*.002,y-.088+Math.abs(i-1.4)*.006,.024-i*.0165]});
  B.add(new THREE.CapsuleGeometry(.0095,.030,3,8),skin,{r:[-.75,0,0],p:[-s*.006,y-.045,.040]});}
function person(o){
  const g=new THREE.Group(),u={uPh:{value:0},uK:{value:0},uSit:{value:0},uTm:{value:Math.random()*9}},mat=clothMat(u);g.u=u;
  const body=g.body=new THREE.Group();g.add(body);const skin=o.skin||'#d8a583',main=o.robe,T=new Bone(),el=(a,rx,rz,y,z=0)=>[Math.sin(a)*rx,y,Math.cos(a)*rz+z];
  const legW=(x,y)=>[sstep(.90,.10,y),sstep(.85,.08,y)];
  if(o.long){
    // kaapu: hartiat, vyötärö ja laskostuva helma
    const prof=[[1.485,.060,.058],[1.455,.120,.086],[1.41,.186,.112],[1.32,.208,.128],[1.18,.196,.132],[1.00,.176,.124],[.90,.190,.138],[.70,.232,.176],[.45,.272,.214],[.20,.306,.246],[.055,.322,.262]];
    const at=v=>{const q=v*(prof.length-1),i=Math.min(prof.length-2,q|0),f=q-i;return prof[i].map((a,k)=>lerp(a,prof[i+1][k],f));};
    T.add(surf(72,38,(U,v)=>{const a=U*Math.PI*2+Math.PI,[y,rx,rz]=at(v),fd=sstep(.98,.10,y),k=1+fd*(.055*Math.sin(a*11+Math.sin(a*3)*1.6)+.03*Math.sin(a*19+1));return el(a,rx*k,rz*k,y+.012*fd*Math.sin(a*11+1));},true),(x,y,z)=>rgb(main).multiplyScalar(.85+.25*Math.random()),{w:legW});
    T.add(surf(48,5,(U,v)=>{const a=U*6.283;return el(a,.182+.006*Math.sin(v*3.14),.130+.006*Math.sin(v*3.14),1.035-v*.05);},true),'#3b271a').add(new THREE.BoxGeometry(.05,.055,.012),'#b79347',{p:[0,1.01,.137]});
    if(o.hat==='veil')T.add(surf(64,14,(U,v)=>{const a=U*6.283+Math.PI,s=Math.sin(v*1.57),k=1+.04*v*Math.sin(a*9);return el(a,lerp(.062,.226,s)*k,lerp(.066,.158,s)*k,1.505-v*v*.27-v*.04+.05*v*Math.abs(Math.sin(a))*-1);},true),'#373742',{w:(x,y)=>[0,sstep(1.35,1.15,y)*.35]});
    if(o.cross){T.add(surf(60,5,(U,v)=>{const a=U*6.283,b=v*6.283;return[Math.sin(a)*(.085+Math.cos(b)*.003),1.335-Math.cos(a)*.13+Math.sin(b)*.003,(o.hat==='veil'?.122:.095)+.045*sstep(-.1,-1,-Math.cos(a))+.02*(1-Math.abs(Math.sin(a)))+(Math.cos(a)<-.5?-.055:0)];},true),'#cfa24a').add(new THREE.BoxGeometry(.016,.085,.008),'#e0b655',{p:[0,1.175,o.hat==='veil'?.176:.152]}).add(new THREE.BoxGeometry(.052,.015,.008),'#e0b655',{p:[0,1.187,o.hat==='veil'?.176:.152]});}
  }else{
    const col=o.robe,prof=[[1.485,.060,.058],[1.45,.125,.086],[1.41,.190,.112],[1.30,.206,.128],[1.12,.186,.130*(o.belly||1)],[.98,.180,.132*(o.belly||1)],[.86,.186,.134]];
    const at=v=>{const q=v*(prof.length-1),i=Math.min(prof.length-2,q|0),f=q-i;return prof[i].map((a,k)=>lerp(a,prof[i+1][k],f));};
    T.add(surf(48,30,(U,v)=>{const a=U*6.283+Math.PI,[y,rx,rz]=at(v),k=1+.012*Math.sin(a*7+y*24)*sstep(1.4,1,y);return el(a,rx*k,rz*k,y);},true),(x,y,z)=>{const q=rgb(col);if(o.plaid){const m=(Math.sin(x*105)>.55?.55:1)*(Math.sin(y*95)>.55?.55:1);return q.multiplyScalar(m);}return q;},{});
    if(o.suit){const fr=(x,y,d)=>{let v=0;while(at(v)[0]>y&&v<.99)v+=.004;const[,rx,rz]=at(v);return[x,y,Math.sqrt(Math.max(0,1-(x/rx)**2))*rz+d];};
      T.add(surf(12,24,(U,v)=>{const y=1.462-v*.36;return fr((U*2-1)*(.068*(1-v)+.002),y,.004);}),'#eceae4').add(surf(6,24,(U,v)=>{const y=1.455-v*.40;return fr((U*2-1)*(v<.08?.018:.010+.016*v),y,.010);}),'#9c2529');
      for(const s of[-1,1])T.add(surf(6,24,(U,v)=>{const y=1.475-v*.38;return fr(s*(.066*(1-v)+.004+U*(.040*Math.sin(Math.PI*Math.min(1,.2+v*.8)))),y,.008+.006*Math.sin(U*3.1));}),'#3a3f48');}
    T.add(surf(40,5,(U,v)=>{const a=U*6.283;return el(a,.064+.012*v,.062+.014*v,1.50-v*.035,.002);},true),col);
    T.add(surf(32,8,(U,v)=>{const a=U*6.283;return el(a,lerp(.178,.150,v),lerp(.126,.118,v),.90-v*.14);},true),o.pants||'#2c3138');
    if(o.vest){T.add(surf(80,28,(U,v)=>{const a=U*6.283+Math.PI,y=1.43-v*.47;return el(a,.200+.018*Math.sin(v*3.1),.128+.016*Math.sin(v*3.1),y);},true),(x,y,z)=>rgb((Math.abs(y-1.14)<.022||(Math.abs(Math.abs(x)-.095)<.018&&y>1.14))?'#f3f1df':'#ff7d12'));}
    if(o.bib)T.add(surf(16,10,(U,v)=>{const a=(U-.5)*1.7;return el(a,.196,.137*(o.belly||1)+.004,1.33-v*.46);}),o.pants);
  }
  body.add(T.build(mat));
  // kädet: olkavarsi ja kyynärvarsi
  g.arms=[];g.fore=[];
  for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*.183,1.385,0);const A=new Bone(),cf=(x,y,z)=>{const q=rgb(main);if(o.plaid)q.multiplyScalar((Math.sin(x*105)>.55?.55:1)*(Math.sin(y*95)>.55?.55:1));return q;};
    A.add(surf(22,14,(U,v)=>{const b=U*6.283,r=(o.long?lerp(.058,.066,v):lerp(.054,.046,v))*Math.min(1,.45+v*5),k=1+.05*Math.sin(b*3+v*16)*v;return[Math.sin(b)*r*k,.035-v*.32,Math.cos(b)*r*k*1.1];},true),cf);a.add(A.build(mat));
    const f=new THREE.Group();f.position.y=-.275;const F=new Bone();
    F.add(surf(26,12,(U,v)=>{const b=U*6.283,r=o.long?lerp(.064,.098,v*v):lerp(.047,.036,v),k=1+(o.long?.08*v:.04)*Math.sin(b*4+v*9);return[Math.sin(b)*r*k*.85,.02-v*.235,Math.cos(b)*r*k];},true),cf,{w:(x,y)=>[0,o.long?sstep(-.05,-.22,y)*.5:0]});
    F.add(new THREE.CylinderGeometry(.027,.023,.09,12),o.suit?'#eceae4':skin,{p:[0,-.215,0]});buildHand(F,s,-.245,skin,o.hands);f.add(F.build(mat));a.add(f);body.add(a);g.arms.push(a);g.fore.push(f);}
  // jalat
  g.legs=[];g.shin=[];
  for(const s of[-1,1]){const l=new THREE.Group();l.position.set(s*.088,.885,0);const pc=o.long?'#1a1a1f':(o.pants||'#2c3138'),bt=o.boots||'#1b1512',A=new Bone().add(surf(20,10,(U,v)=>{const b=U*6.283,r=lerp(.088,.062,v);return[Math.sin(b)*r,.02-v*.44,Math.cos(b)*r*1.08];},true),pc);l.add(A.build(mat));
    const k=new THREE.Group();k.position.y=-.415;const S=new Bone().add(surf(20,10,(U,v)=>{const b=U*6.283,r=lerp(.063,.050,v)+(o.boots&&v>.35?.012:0);return[Math.sin(b)*r,.02-v*.40,Math.cos(b)*r-.008*Math.sin(v*3)];},true),(x,y)=>rgb(o.boots&&y<-.13?bt:pc));
    S.add(surf(24,16,(U,v)=>{const a=U*6.283,t=v*Math.PI,x=Math.sin(t)*Math.sin(a),y=Math.cos(t),z=Math.sin(t)*Math.cos(a);return[x*.047*(1+.12*z),-.415+Math.max(y,-.72)*.055*(1-.30*Math.max(0,z)),z*.135+.050];},true),bt);k.add(S.build(mat));l.add(k);body.add(l);g.legs.push(l);g.shin.push(k);}
  const h=g.head=buildHead(o,mat);body.add(h);
  if(o.staff){const S=new Bone().add(new THREE.CylinderGeometry(.013,.015,1.5,10),'#4a2f1c',{p:[0,.75,0]}).add(new THREE.SphereGeometry(.028,12,10),'#d8b050',{p:[0,1.52,0]}),m=S.build(mat);m.position.set(-.36,0,.17);body.add(m);g.staff=1;}
  g.long=!!o.long;g.scale.setScalar(o.size||1);g.blink=Math.random()*3;return g;
}
/* Asento: askel, soutu, puhe ja lepo samasta paikasta */
function pose(g,ph,k,dt,o={}){
  const u=g.u;u.uTm.value+=dt;u.uPh.value=ph;u.uK.value=k;const sit=o.sit?1:0,nap=o.sleep?1:0;u.uSit.value=sit;const t=u.uTm.value,s=Math.sin(ph),br=Math.sin(t*1.5);
  g.legs.forEach((l,i)=>{const q=i?Math.PI:0,a=Math.sin(ph+q),c=Math.cos(ph+q);if(o.chair){l.rotation.set(-1.52,0,(i?1:-1)*.05);g.shin[i].rotation.x=1.50;}else if(nap){l.rotation.set(-1.38,0,(i?1:-1)*.16);g.shin[i].rotation.x=1.18;}else if(sit){l.rotation.set(-1.70,0,(i?-1:1)*-.06);g.shin[i].rotation.x=.88;}
    else{const m=g.long?.46:1;l.rotation.set((-a*.50*m-.05)*k,0,0);g.shin[i].rotation.x=k*(.08+(g.long?.42:.95)*Math.max(0,c)*(.55+.45*Math.max(0,-a+.6)));}});
  g.body.position.z=0;  g.body.position.y=sit?0:k*(Math.abs(Math.cos(ph))*.040-.035);g.body.position.x=sit?0:-s*.014*k;
  g.body.rotation.set((sit?o.lean||0:.045*k),s*-.07*k,s*.018*k);
  const talk=o.talk?1:0,ge=talk*(.5+.5*Math.sin(t*2.3))*sstep(-.2,.5,Math.sin(t*.9));
  g.arms.forEach((a,i)=>{const d=i?1:-1,q=i?0:Math.PI;let x=Math.sin(ph+q)*-.42*k+br*.012,z=d*(.13+.02*br),e=-.16-.30*k-.12*Math.max(0,-Math.sin(ph+q))*k;
    if(o.wave&&i===1){x=-2.75;z=.30+Math.sin(t*9)*.22;e=-.35;}
    else if(o.fix){x=-.95+Math.sin(t*7+i*2)*.12;z=d*-.10;e=-.75+Math.sin(t*7+i)*.25;}
    else if(o.chair){x=-.50;z=d*-.10;e=-1.02;if(talk&&i===1){x-=.25*ge;e-=.55*ge;}}
    else if(o.slap!=null&&i===1){const u=o.slap;x=u<.4?lerp(-.4,-3.0,sstep(0,.4,u)):lerp(-3.0,-1.95,sstep(.45,.64,u));z=-.10;e=-.15;}
    else if(nap){x=-.55;z=d*-.16;e=-1.05;}
    else if(sit){x=-1.12+(o.stroke||0)*.34;z=d*.10;e=-.28-Math.max(0,o.stroke||0)*.95;}
    else if(o.hold&&i===0){x=-.50;z=-.30;e=-1.15;}else if(g.staff&&i===0){x=-.42;z=-.42;e=-.75;}
    else if(o.panic){x=-2.5+Math.sin(t*9+i)*.12;z=d*.32;e=-.9+Math.sin(t*7+i*2)*.25;}
    else if(o.point&&i===1){x=-1.35;z=.25;e=-.12;}
    else if(o.drink&&i===1){const q=o.sip=sstep(-.2,.45,Math.sin(t*1.5));x=lerp(-.75,-1.176,q);z=lerp(-.05,-.195,q);e=lerp(-1.1,-1.948,q);a.rotation.y=-.577*q;if(o.cup)o.cup.rotation.set(lerp(1.85,1.68,q),.015*q,.358*q);}
    else if(o.serve&&i===1){x=-.95+Math.sin(t*2)*.05;z=.02;e=-.55;}
    else if(o.drum!=null&&!talk){const M=(a,n)=>((a%n)+n)%n,q=M(o.drum,1),L=i?(q<.667?Math.sin(q/.667*Math.PI)*.8:Math.sin((q-.667)/.333*Math.PI)*.5):Math.sin(M(o.drum-1,2)/2*Math.PI);x=i?-.62-L*.10:-.50-L*.22;z=i?.20:-.16;e=(i?-1.02:-.92)-L*.50;}
    else if(o.play){const bt=o.beat*Math.PI;if(i===0){x=-.10;z=.30;e=-1.27+Math.sin(bt*2)*.13;}else{x=-.42+Math.sin(bt*.25)*.05;z=.06+Math.sin(bt*.25)*.12;e=-1.22+Math.sin(bt*.5)*.05;}}
    else if(o.flag){x=-1.02+(i?-.22:.10);z=d*-.36+Math.sin(t*1.9)*.16;e=-.62;}
    else if(o.paddle!=null){const q=Math.sin(o.paddle)*d;x=-1.08+q*(q<0?.20:.40);z=d*(.20-q*.04);e=-.62-Math.max(0,-q)*.22+Math.max(0,q)*.30;}
    else if(o.rod){x=i?-.72:-.62;z=d*-.16;e=i?-.95-(o.pull||0)*.35:-1.15;}
    else if(o.snip&&i===1){x=-.85;z=-.05;e=-.75;}
    else if(o.dance!=null&&!talk){const b=o.beat*Math.PI,S=o.dance;
      if(S===0){const k=Math.abs(Math.sin(b));x=-2.62;z=d*(-.10+k*.34);e=-.62;}                       // taputus pään yllä
      else if(S===1){const k=Math.sin(b+q);x=-.55+k*.42;z=d*.24;e=-1.55-k*.25;}                        // twisti kyynärpäät koukussa
      else if(S===2){x=-2.75;z=d*.20+Math.sin(b*.5)*.36;e=-.22-.12*Math.sin(b);}                       // kädet ilmassa puolelta toiselle
      else{const k=Math.max(0,Math.cos(b*2));x=-.98;z=d*(.02-k*.24);e=-1.12;}}                         // taputus rinnan edessä
    else if(o.cheer&&!talk){const k=Math.max(0,Math.sin(o.beat*Math.PI));x=-1.05-k*.10;z=d*(-.20+k*.20);e=-1.35;}
    else if(talk&&i===1){x-=.45*ge;e-=1.0*ge;z+=.10*ge;}
    const K=o.dance!=null&&!talk?1-Math.exp(-dt*15):1,R=a.rotation;a.rotation.set(lerp(R.x,x,K),o.drink&&i===1?a.rotation.y:0,lerp(R.z,z,K));g.fore[i].rotation.set(lerp(g.fore[i].rotation.x,e,K),0,0);});
  /* tanssiaskel: polvet joustavat iskulla, paino siirtyy jalalta toiselle ja vuorotellen jalka nousee. Jalkaterät pysyvät maassa */
  if(o.groove&&!sit&&!nap){const b=o.beat*Math.PI,G=o.groove,dn=g.long?0:G*(.005+.024*(.5+.5*Math.cos(b*2))),t0=Math.acos(1-dn/.415),sx=G*.055*Math.sin(b);g.body.position.y=-dn;g.body.position.z=-.415*Math.sin(t0);g.body.position.x=sx;g.body.rotation.y=G*.20*Math.sin(b);g.body.rotation.x=.03*G;
    g.legs.forEach((l,i)=>{const up=(g.long?0:G)*.42*Math.max(0,(i?-1:1)*Math.sin(b));l.rotation.set(-t0-up,-g.body.rotation.y,-Math.asin(sx/.885));g.shin[i].rotation.x=t0+up*1.7;});}
  // pää: katse, räpäytys ja puhe
  const h=g.head,lx=clamp(o.lookX||0,-1,1),ly=clamp(o.lookY||0,-.4,.4);h.rotation.y+=((lx+Math.sin(t*.37)*.10*(1-talk)-g.body.rotation.y)-h.rotation.y)*Math.min(1,dt*5);h.rotation.x+=((ly+(talk?Math.sin(t*4.1)*.035:0)+Math.sin(t*.6)*.015-(sit?o.lean||0:0))-h.rotation.x)*Math.min(1,dt*6);h.rotation.z=talk*Math.sin(t*2.1)*.03;
  g.blink-=dt;if(g.blink<-.16)g.blink=1.4+Math.random()*3.8;const b=g.blink<0?Math.sin(clamp(-g.blink/.16,0,1)*Math.PI):0;h.lids.forEach(l=>l.rotation.x=lerp(-.02,1.02,Math.max(b,nap,o.tipsy?.45:0)));
  if(o.drum!=null&&!talk){h.rotation.x=.06+.13*Math.cos(o.drum*Math.PI*2);h.rotation.z=.05*Math.sin(o.drum*Math.PI*.5);g.shin[1].rotation.x=1.46-.10*Math.max(0,Math.cos(o.drum*Math.PI));}
  if(o.play){const bt=o.beat*Math.PI;h.rotation.x=.10+Math.abs(Math.sin(bt))*.22;g.body.rotation.z=Math.sin(bt*.5)*.06;g.body.rotation.x=-.05;g.legs[1].rotation.x=-.12;g.shin[1].rotation.x=.12+Math.max(0,Math.sin(bt))*.12;}
  else if(o.sway&&!o.groove){g.body.rotation.z+=Math.sin(o.beat*Math.PI*.5+(o.seed||0))*.035;g.body.position.x+=Math.sin(o.beat*Math.PI*.5+(o.seed||0))*.02;}
  if(nap){h.rotation.set(.27+Math.sin(t*1.1)*.04,.12,.10);g.body.rotation.set(-.10+Math.sin(t*1.1)*.018,0,.05);}else if(o.tipsy){const k=1-(o.sip||0);g.body.rotation.z+=Math.sin(t*1.4)*.05;h.rotation.z+=Math.sin(t*1.4+.6)*.09*k;}if(o.sip){const k=1-o.sip;h.rotation.x*=k;h.rotation.y*=k;h.rotation.z*=k;}
  h.eyes.forEach(e=>{e.rotation.y=Math.sin(Math.floor(t*.7)*12.9)*.13;e.rotation.x=0;});h.brows.position.y=talk*.004*Math.max(0,Math.sin(t*3.1))+(o.panic?.007:0);
  const m=talk&&!(o.sip>.3)?Math.max(0,Math.sin(t*13)*.6+Math.sin(t*19.7)*.5):o.panic?.9:0;h.smile.visible=!!o.happy&&!(m>.05);if(o.happy)h.brows.position.y+=.0022;if(o.groove&&!talk&&!o.play){h.rotation.x+=.09*Math.cos(o.beat*Math.PI*2)*o.groove*Math.min(1,dt*6);h.rotation.z+=.10*Math.sin(o.beat*Math.PI)*o.groove;}h.mouth.visible=m>.05;h.mouth.scale.set(1.75-m*.5,.10+m*.50,.35);
}
/* suojakypärä pelaajan päähineen päälle */
function hardHat(hat){const g=new THREE.Group(),m=std('#f0bd28',{roughness:.35,side:THREE.DoubleSide});mesh(g,surf(40,14,(u,v)=>{const a=u*6.283,t=v*1.62;return[Math.sin(t)*Math.sin(a)*.122,.045+Math.cos(t)*.108+(Math.abs(Math.sin(a))<.16?.006:0),Math.sin(t)*Math.cos(a)*.138-.008];},true),m);mesh(g,surf(40,3,(u,v)=>{const a=u*6.283,r=1+v*(.10+.22*Math.max(0,Math.cos(a)));return[Math.sin(a)*.122*r,.042-v*.010,Math.cos(a)*.138*r-.008];},true),m);if(hat==='klobuk'){g.scale.setScalar(1.1);g.position.y=.066;}else{g.scale.setScalar(1.14);g.position.y=.004;}return g;}
const HEROES={munkki:{name:"Brother Paavali",o:{hands:1,robe:'#41414e',long:1,hat:'klobuk',beard:'#5d4029',beardLen:.17,hair:'#4a3222',brow:1.25,nose:1.12,eye:'#6d5a3c'}},
  nunna:{name:"Sister Anna",o:{hands:1,robe:'#41414e',long:1,hat:'veil',skin:'#e6b99b',lip:'#b9645a',hair:'#5a3c28',brow:.7,nose:.78,jaw:.85,eye:'#4f7f8e',size:.95}}};
const CAST={
  sergei:{robe:'#3a3a46',long:1,hat:'klobuk',white:1,beard:'#b9b2a6',beardLen:.24,hair:'#a8a196',brow:1.6,nose:1.15,old:1,cross:1,staff:1,eye:'#6b8593',skin:'#d3a285',size:1.02},
  marina:{robe:'#3a3a46',long:1,hat:'veil',hair:'#8a827a',brow:.8,nose:.92,old:1,cross:1,staff:1,eye:'#5c6f58',skin:'#deb092',size:.95},
  eero:{robe:'#2f5f8a',pants:'#5a5a42',bib:1,boots:'#30402f',hat:'cap',hatC:'#23344c',beard:'#8d8272',beardLen:.055,hair:'#7d7365',hairdo:1,brow:1.4,nose:1.25,old:1,ruddy:1.6,belly:1.18,eye:'#5b8bab',skin:'#c98f6c'},
  matti:{robe:'#a83a2c',plaid:1,pants:'#3c4654',boots:'#2a2a26',hairdo:1,hair:'#9a8f80',brow:1.2,nose:1.1,stubble:.45,old:1,belly:1.12,skin:'#d09a78',size:.98},
  suni:{robe:'#75634c',long:1,hat:'skufia',hatC:'#4f4338',beard:'#d9d3c6',beardLen:.30,hair:'#cfc8bb',brow:1.7,nose:1.2,old:1,eye:'#7fa0b0',skin:'#c99673',size:.97},
  ilarion:{robe:'#3a3a46',long:1,hat:'klobuk',beard:'#a29a8e',beardLen:.21,hair:'#8f877b',brow:1.35,nose:1.2,old:1,ruddy:1.9,eye:'#6d7f52',skin:'#d79f80'},
  rauno:{robe:'#7a5230',plaid:1,pants:'#46402f',boots:'#231d18',hat:'helmet',hatC:'#e0702a',beard:'#7d4a22',beardLen:.10,hair:'#6b3f1e',hairdo:1,brow:1.9,nose:1.25,jaw:1.35,ruddy:2,belly:1.3,eye:'#4d6f8a',skin:'#d1936f',size:1.03},
  sanna:{robe:'#4f7f6a',pants:'#5b6240',bib:1,boots:'#3d4430',hat:'cap',hatC:'#c8552d',hairdo:1,pony:1,hair:'#d2a35c',brow:.7,nose:.8,jaw:.86,lip:'#b9645a',ruddy:1.2,eye:'#4a7f9a',skin:'#e3b192',size:.96},
  kaarina:{robe:'#3a5a8a',pants:'#2e3b52',boots:'#4a3522',hat:'helmet',vest:1,hairdo:1,pony:1,hair:'#a8763f',brow:.75,nose:.82,jaw:.88,lip:'#b9645a',eye:'#4e7a5a',skin:'#e2b294',size:.96},
  osinkonen:{robe:'#454a54',suit:1,pants:'#3a3e47',hairdo:1,hair:'#2b2522',brow:1.1,nose:1.0,stubble:.2,ruddy:1.5,belly:1.22,jaw:1.3,eye:'#59493a',skin:'#dfaa8a'}};
/* Juhlapullo ja maistelulasi */
function whiskyBottle(){const g=new THREE.Group(),c=document.createElement('canvas');c.width=256;c.height=160;const k=c.getContext('2d');k.fillStyle='#efe3c4';k.fillRect(0,0,256,160);k.strokeStyle='#6b3c17';k.lineWidth=6;k.strokeRect(6,6,244,148);k.fillStyle='#3a1f0c';k.textAlign='center';k.font='700 30px Georgia,serif';k.fillText('VALUMO',128,46);k.font='700 25px Georgia,serif';k.fillText('Koskenkuohu',128,86);k.font='italic 22px Georgia,serif';k.fillText("Aged 12 · Single Malt",128,122);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  mesh(g,lathe([[0,0],[.042,0],[.046,.012],[.046,.17],[.040,.20],[.017,.235],[.015,.29],[0,.29]],22),std('#7a3f0c',{roughness:.08,metalness:.1,emissive:'#5a2600',emissiveIntensity:.5}));const l=new THREE.Mesh(new THREE.CylinderGeometry(.0468,.0468,.10,20,1,true,-1.15,2.3),new THREE.MeshStandardMaterial({map:t,roughness:.7}));l.position.y=.095;g.add(l);mesh(g,new THREE.CylinderGeometry(.018,.018,.04,14),std('#2a1710'),0,.30,0);return g;}
function dramGlass(){const g=new THREE.Group();const m=new THREE.Mesh(lathe([[.020,0],[.022,.004],[.034,.03],[.036,.05],[.026,.085]],18),new THREE.MeshStandardMaterial({color:'#dfe8ea',roughness:.05,transparent:true,opacity:.42,side:THREE.DoubleSide}));g.add(m);mesh(g,lathe([[0,.004],[.020,.004],[.031,.028],[.033,.040],[0,.040]],16),std('#c06a14',{emissive:'#7a3400',emissiveIntensity:.6,roughness:.1}));return g;}
/* Verkko: rannalla kasana, olalla rullana ja lopuksi kuivumassa telineellä */
function netTex(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#2b6a63';g.strokeStyle='#2b6a63';g.lineWidth=5;for(let i=-8;i<17;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32+256,256);g.moveTo(i*32,0);g.lineTo(i*32-256,256);g.stroke();}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
let NETM;
function netSurface(nu,nv,f,rx,ry){NETM=NETM||new THREE.MeshStandardMaterial({map:netTex(),alphaTest:.3,alphaToCoverage:true,side:THREE.DoubleSide,roughness:.9});const g=surf(nu,nv,f),uv=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)uv.push(i/nu*rx,j/nv*ry);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));const m=new THREE.Mesh(g,NETM);m.castShadow=true;return m;}
const FLOAT_M=()=>std('#e2622a',{roughness:.6});
function netPile(x0,z0){const g=new THREE.Group(),r=rng(31);
  for(let k=0;k<3;k++)g.add(netSurface(30,18,(u,v)=>{const x=(u-.5)*(4.2-k*.9),z=(v-.5)*(2.6-k*.5);return[x+Math.sin(v*7+k)*.15,meshY(x0+x,z0+z)+.05+k*.10+.42*fbm(x*1.9+k*7,z*1.9)*(1-2*Math.max(Math.abs(u-.5),Math.abs(v-.5))+.25),z];},16-k*3,10-k*2));
  const f=FLOAT_M();for(let i=0;i<11;i++){const x=(i/10-.5)*4.3,z=1.25+Math.sin(i*1.7)*.22,o=mesh(g,new THREE.SphereGeometry(.085,14,10),f,x,meshY(x0+x,z0+z)+.08,z);o.scale.set(1.3,.85,.85);o.rotation.y=r()*3;}
  g.position.set(x0,0,z0);return g;}
function netRoll(){const g=new THREE.Group();for(let k=0;k<4;k++){const o=netSurface(30,8,(u,v)=>{const a=u*6.283,b=v*6.283,r=.055+k*.008;return[Math.cos(b)*r+(k-1.5)*.03,Math.sin(a)*(.19+Math.sin(b)*r*.7),Math.cos(a)*(.15+Math.sin(b)*r*.7)];},8,3);g.add(o);}const f=FLOAT_M();for(let i=0;i<4;i++)mesh(g,new THREE.SphereGeometry(.036,10,8),f,.07,Math.sin(i*1.5)*.2,Math.cos(i*1.5)*.17);return g;}
function netRack(){const g=new THREE.Group(),w=std('#6d5a45');for(const x of[-1.7,1.7]){box(g,.08,1.7,.08,w,x,.85,0);box(g,.07,.07,.8,w,x,.2,0);}box(g,3.7,.07,.07,w,0,1.66,0);g.add(netSurface(40,14,(u,v)=>[(u-.5)*3.3,1.66-v*(1.05+.12*Math.sin(u*17)),.05+.05*Math.sin(u*31)*v],14,5));const f=FLOAT_M();for(let i=0;i<8;i++)mesh(g,new THREE.SphereGeometry(.07,12,8),f,(i/7-.5)*3.2,1.66,.06);return g;}
const OARB=std('#d9b27c',{side:THREE.DoubleSide,roughness:.55}),OART=std('#b8402f');
function makeBoat(){
  const g=new THREE.Group(),n=16,m=9,P=[],I=[],UV=[];
  for(let i=0;i<=n;i++){const t=i/n*2-1,w=.74*Math.pow(1-Math.pow(Math.abs(t),2.6),.62)+.012,sh=.30*t*t*t*t+.10*t*t;for(let j=0;j<=m;j++){const a=(j/m*2-1)*1.45,x=Math.sin(a)*w,y=.52+sh*1.3-Math.cos(a)*(.60+sh*.35)*(1-Math.pow(Math.abs(t),6)*.55);P.push(x,y,t*2.35);UV.push(i/n*4,j/m*3);}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j;I.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1);}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));q.setIndex(I);q.computeVertexNormals();
  const wood=std('#fff',{map:boardTex('#8a5a34','rgba(30,14,6,.6)'),side:THREE.DoubleSide,roughness:.6});mesh(g,q,wood);const lt=std('#a87444');
  // pohjalaudat vesirajan yläpuolella: järven pinta ei näy veneen läpi
  const hullW=(t,y)=>{const w=.74*Math.pow(1-Math.pow(Math.abs(t),2.6),.62)+.012,sh=.30*t*t*t*t+.10*t*t,c=(.52+sh*1.3-y)/((.60+sh*.35)*(1-Math.pow(Math.abs(t),6)*.55));return c>=1?.01:Math.sin(Math.acos(Math.max(0,c)))*w;};
  const fl=surf(12,40,(u,v)=>{const t=(v*2-1)*.80,y=.215+.13*t*t;return[(u*2-1)*(hullW(t,y)+.002),y,t*2.35];}),fu=[];for(let j=0;j<=40;j++)for(let i=0;i<=12;i++)fu.push(i/12*.5,j/40*.9);fl.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2));
  mesh(g,fl,std('#fff',{map:boardTex('#a5754a','rgba(28,14,6,.75)'),side:THREE.DoubleSide,roughness:.8})).receiveShadow=true;
  for(const z of[-1.6,-.8,.75,1.6]){const t=z/2.35,rb=surf(20,5,(u,v)=>{const a=(u*2-1)*1.32,b=v*6.283,w=.74*Math.pow(1-Math.pow(Math.abs(t),2.6),.62)+.012,sh=.30*t*t*t*t+.10*t*t,k=.965+Math.cos(b)*.022;return[Math.sin(a)*w*k,.52+sh*1.3-Math.cos(a)*(.60+sh*.35)*(1-Math.pow(Math.abs(t),6)*.55)*k,z+Math.sin(b)*.022];},true);mesh(g,rb,std('#7a4e2c'));}
  for(const z of[-1.2,.05,1.25])box(g,1.24-Math.abs(z)*.12,.05,.3,lt,0,.4,z);
  g.oars=[-1,1].map(s=>{const o=new THREE.Group();o.position.set(s*.74,.6,-.15);const sh=mesh(o,new THREE.CylinderGeometry(.026,.03,2.6,8),lt,s*.75,0,0);sh.rotation.z=Math.PI/2;const bl=surf(14,10,(u,v)=>{const w=.115*Math.min(1,.28+v*2.6)*(v>.9?1-(v-.9)*2.2:1),a=u*6.283;return[s*(1.92+v*.86),Math.sin(a)*w,Math.cos(a)*.016+Math.sin(v*2.6)*.03];},true);const bm=mesh(o,bl,OARB);bm.rotation.x=.0;for(const q of[.80,.90])box(o,.045,.215,.04,OART,s*(1.92+q*.86),0,.012);mesh(o,new THREE.CylinderGeometry(.021,.021,.16,10),OART,s*-.5,0,0).rotation.z=Math.PI/2;g.add(o);return o;});
  return g;
}
function makePier(){const g=new THREE.Group(),w=std('#fff',{map:boardTex('#8d7a63','rgba(20,14,8,.65)')});w.map.repeat.set(1,4);const t=box(g,2.2,.16,13,w,0,.42,0);t.receiveShadow=true;for(const z of[-5,0,5])for(const s of[-1,1])box(g,.7,.4,1.6,std('#4d5a55'),s*.65,.15,z);for(const z of[-6.2,6.2])for(const s of[-1,1])mesh(g,new THREE.CylinderGeometry(.08,.08,.8,8),std('#6b5a48'),s*1,.75,z);return g;}
function makeTrout(){const g=lathe([[0,-.42],[.03,-.38],[.045,-.28],[.09,-.1],[.115,.08],[.1,.25],[.05,.38],[0,.42]],14);g.scale(.62,1,1.1);g.rotateX(Math.PI/2);const o=new THREE.Group(),c=document.createElement('canvas');c.width=128;c.height=128;const k=c.getContext('2d'),r=rng(8);const gr=k.createLinearGradient(0,0,128,0);['#d9d2c0','#8f8468','#4a4638','#8f8468','#d9d2c0'].forEach((q,i)=>gr.addColorStop(i/4,q));k.fillStyle=gr;k.fillRect(0,0,128,128);for(let i=0;i<70;i++){k.fillStyle=r()<.3?'#b3372a':'#241a10';k.beginPath();k.arc(20+r()*88,r()*128,1.6+r()*1.4,0,7);k.fill();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=std('#fff',{map:t,roughness:.35,metalness:0});mesh(o,g,m);const f=new THREE.Shape();f.moveTo(0,0);f.lineTo(-.2,.16);f.lineTo(-.15,0);f.lineTo(-.2,-.16);f.closePath();const s=mesh(o,new THREE.ShapeGeometry(f),std('#6b5530',{side:THREE.DoubleSide}),0,0,-.38);s.rotation.y=-Math.PI/2;return o;}
