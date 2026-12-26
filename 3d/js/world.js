'use strict';
/* Maasto, taivas, puut ja rakennukset. Yksikkö on metri. Pato on kohdassa z=0, järvi z<0, koski z>0. */
const LAKE0=12, LAKE1=9.7, LOW=-6;              // järven pinta ennen ja jälkeen purun, alajuoksun pinta
const SUN=new THREE.Vector3(-0.50,0.36,-0.79).normalize();
const FOG=new THREE.Color(0.62,0.46,0.34);
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash2(x,y){let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
function vnoise(x,y){const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);
  return lerp(lerp(hash2(i,j),hash2(i+1,j),f),lerp(hash2(i,j+1),hash2(i+1,j+1),f),g);}
const fbm=(x,y)=>vnoise(x,y)*.5+vnoise(x*2.1+7,y*2.1+3)*.27+vnoise(x*4.3+1,y*4.3+9)*.15+vnoise(x*8.7,y*8.7)*.08;

/* ---- Maaston muoto ---- */
const VILLAGE=[-112,-38], ENGINE=[39,-14], BEACH=[-136,-91], MATTI=[-151,-82], ISLE=[-32,-160], CAMP=[38,56], CELLAR=[-64,-308], FEST=[42,36], BLAST=[29.5,-3.2];
const TUIK=[-52,48], HALL=[-86,-30], STORE=[-160,-22], PIE=[248,-62], STILL=[-54.6,-304.6], HERBS=[-40,50];
// hiekkatiet: [x1,z1,x2,z2,leveys]
/* Tiet: [x0,z0,x1,z1,puolileveys, korkeus alussa, korkeus lopussa]. Korkeudellinen tie tasaa maaston alleen. */
const ROADSEG=[[-232,-4,-186,-4,2.7,19.6,20.8],[-186,-4,-160,-6,2.7,20.8,20.2],[-160,-6,-136,-12,2.7,20.2,18.6],[-136,-12,-122,-11,2.9,18.6,17.8],[-122,-11,-92,-11,3.6,17.8,17.5],[-92,-11,-76,-11.5,2.9,17.5,17.4],[-76,-11.5,-62,-4,2.7,17.4,16.3],[-62,-4,-48,13,2.7,16.3,15.2],[-48,13,-37,37,2.5,15.2,12.6],
  [-136,-12,-151,-21.5,2,18.6,20.4],[-97,-14.6,-98,-26,1.9,17.4,14.1],[-98,-26,-99.5,-48,1.7,14.1,13.3],[-98,-26,-87,-24.8,1.6,14.1,14.2],
  [172,-46,330,-46,3.6,16.5,16.5],[248,-46,248,-78,2.3],[-37,37,-50,47,1.8],[-50,47,-38,52,1.1],[-57,-299,-40,-298,1.5],[-57,-299,-63,-304,1.3]];
function roadD(x,z){let b=99,h=0;for(const s of ROADSEG){const dx=s[2]-s[0],dz=s[3]-s[1],t=clamp(((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t)-s[4];if(d<b){b=d;h=s[5]===undefined?null:lerp(s[5],s[6],t);}}return[b,h];}
const PADS=[[-140,-88,17,13.0],[-154,-80,21,13.9],[-127,-51,14,14.3],[-112,-38,27,13.7],[39,-14,14,14.6],[41,13,14,14.6],[-34,4,9,14.8],[-45,-318,34,15.4],[-86,-30,17,14.2],[-160,-22,22,20.4],[248,-62,46,16.5],[-153,-113,14,13.2],[-52,-27,13,13.4],[78,-44,14,14.0],[111,-65,14,13.2],[-159,10,14,20.3],[-133,7,13,18.4],[-73,8,12,16.2],[-97,20,25,16.8],[58,4,15,14.6]];
/* mökkisaaret: Putti ja Saappo. Joutsenen lampi [x,z,korkeus] */
const ISLETS=[[52,-190,17],[-108,-195,13]],POND=[-91,28,16.8];
const riverX=z=>z>6?7*Math.sin((z-6)/27)*sstep(6,40,z):0;
const halfW=z=>z<0?lerp(17,28,sstep(-3,-34,z)):lerp(17,23,sstep(10,110,z));
function bedY(z){
  if(z<-34)return 7;
  if(z<0)return lerp(1.6,7,sstep(-6,-34,z));
  let b=1.6-z*.062;
  b-=.9*sstep(26,31,z)+1.1*sstep(58,62,z)+.8*sstep(92,96,z);      // koskiportaat
  return Math.max(b,-9.2);
}
const BOULDERS=(()=>{const r=rng(77),a=[];for(let i=0;i<85;i++){const z=lerp(-24,122,r()),x=riverX(z)+(r()*2-1)*halfW(z)*.8,s=.8+r()*r()*2.6;
  if(Math.abs(z)<7)continue;a.push({x,z,s,h:s*(.55+r()*.5)});}return a;})();
function groundY(x,z,bumps=true){
  let land=15+fbm(x*.013+5,z*.013+2)*17-5+fbm(x*.06,z*.06)*2.4;
  const lo=13.3+fbm(x*.05+3,z*.05)*1.6;land=lerp(Math.max(land,lo),land,sstep(25,70,z));   // järvi pysyy rannoissaan
  for(const p of PADS){const d=Math.hypot(x-p[0],z-p[1]);if(d<p[2])land=lerp(land,p[3],sstep(p[2],p[2]*.55,d));}
  if(Math.abs(z)<12)land=lerp(Math.max(land,14.5),land,sstep(6,12,Math.abs(z)));
  if(z>6&&z<190){const q=Math.abs(x-riverX(z))/halfW(z),cap=15.2-(z-6)*.105+fbm(x*.07,z*.07+4)*3;land=lerp(Math.min(land,cap),land,sstep(1.9,4,q)*sstep(6,16,Math.abs(x)));}   // loivempi jokilaakso
  {const d=Math.hypot(x-TUIK[0],z-TUIK[1]);if(d<32)land=lerp(land,12.5,sstep(32,20,d));}
  {const d=Math.hypot((x-FEST[0])*.92,z-FEST[1]);if(d<20)land=lerp(land,12.72+fbm(x*.3,z*.3)*.12,sstep(20,14,d));}
  {const d=Math.hypot(x-CAMP[0],z-CAMP[1]);if(d<15)land=lerp(land,10.4,sstep(15,7,d));}
  {const d=Math.hypot(x-POND[0],z-POND[1]);if(d<9.5)land-=2.0*sstep(9.5,5.5,d);}
  {const[d,h]=roadD(x,z);if(h!==null&&d<7)land=lerp(land,h,sstep(7,.7,d));}
  const wob=1+.045*Math.sin(x*.045+1)+.03*Math.cos(z*.06);
  const e=Math.hypot((x+10)/150,(z+165)/130)*(z>-60&&x>-60?1:wob);
  let h=e<1?Math.max(2.5,12.15-(1-e)*42):lerp(12.15,land,sstep(1,1.2,e));
  {const d=Math.hypot(x-ISLE[0],(z-ISLE[1])*1.15)*(1+.10*Math.sin(Math.atan2(z-ISLE[1],x-ISLE[0])*3+1));if(d<34){const t=13.9+fbm(x*.09+2,z*.09)*1.8,q=d<19?lerp(t,12.15,sstep(9,19,d)):12.15-(d-19)*.75;h=Math.max(h,q);}}   // erakon saari
  for(const s of ISLETS){const d=Math.hypot(x-s[0],z-s[1])*(1+.07*Math.sin(Math.atan2(z-s[1],x-s[0])*3+s[0]));if(d<s[2]+13)h=Math.max(h,d<s[2]?lerp(13.5+fbm(x*.12,z*.12)*.5,12.15,sstep(s[2]*.62,s[2],d)):12.15-(d-s[2])*.8);}
  const e2=Math.hypot(x/125,(z-232)/108);
  h=Math.min(h,e2<1?Math.max(-14,-5.8-(1-e2)*30):lerp(lerp(-5.8,Math.max(land-9,-3),sstep(1,1.25,e2)),land,sstep(1.2,1.75,e2)));
  if(z>-75&&z<175){
    const r=Math.abs(x-riverX(z))/halfW(z), b=bedY(z)+(fbm(x*.22,z*.22)-.5)*1.5;
    const k=sstep(.52,1.22,r+(fbm(x*.1+40,z*.1)-.5)*.22*sstep(4,14,Math.abs(z)));
    h=Math.min(h,lerp(b,land,k));
  }
  if(bumps&&Math.abs(x)<34&&z>-30&&z<126)for(const o of BOULDERS){const d=((x-o.x)**2+(z-o.z)**2)/(o.s*o.s);if(d<1.6)h+=o.h*Math.max(0,1-d*.62)*1.1;}
  return h;
}

/* ---- Toistuva kohinatekstuuri: rg = kaltevuus, b = korkeus, a = hieno kohina ---- */
function noiseTex(){
  const n=256,H=new Float32Array(n*n),H2=new Float32Array(n*n);
  const oct=(out,per,amp,seed)=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const X=x/n*per,Y=y/n*per,i=Math.floor(X),j=Math.floor(Y);let f=X-i,g=Y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);
    const q=(a,b)=>hash2((a%per)+seed*131,(b%per)+seed*57);
    out[y*n+x]+=amp*lerp(lerp(q(i,j),q(i+1,j),f),lerp(q(i,j+1),q(i+1,j+1),f),g);}};
  oct(H,6,.42,1);oct(H,13,.27,2);oct(H,27,.17,3);oct(H,55,.09,4);oct(H,110,.05,5);
  oct(H2,24,.4,6);oct(H2,50,.35,7);oct(H2,100,.25,8);
  const d=new Uint8Array(n*n*4),c=v=>clamp(Math.round(v),0,255);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,l=H[y*n+(x+n-1)%n],r=H[y*n+(x+1)%n],u=H[((y+n-1)%n)*n+x],w=H[((y+1)%n)*n+x];
    d[i*4]=c(128+(r-l)*900);d[i*4+1]=c(128+(w-u)*900);d[i*4+2]=c((H[i]-.18)*1.55*255);d[i*4+3]=c(H2[i]*255);}
  const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;
  t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;
}
const NOISE=noiseTex();
const ENVU={uHor:{value:new THREE.Vector3(.86,.56,.34)},uZen:{value:new THREE.Vector3(.09,.21,.46)},uOver:{value:0}};
const GLSL_SKY=`uniform vec3 uHor,uZen;uniform float uOver;
const vec3 SUN=vec3(${SUN.toArray().map(v=>v.toFixed(4)).join(',')});
vec3 skyCol(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-exp(-h*4.4));
  float s=max(dot(normalize(d),SUN),0.);c+=vec3(1.,.62,.30)*(pow(s,5.)*.35+pow(s,40.)*.6)*(1.-uOver);return c;}`;

/* ---- Taivas ---- */
function makeSky(){
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uN:{value:NOISE},uT:{value:0},...ENVU},
    vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:GLSL_SKY+`uniform sampler2D uN;uniform float uT;varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=skyCol(v);
      if(v.y>.01){vec2 p=v.xz/(v.y+.14);float n=texture2D(uN,p*.055+uT*.0006).b*.65+texture2D(uN,p*.17+uT*.001).b*.28+texture2D(uN,p*.6).a*.09;
        float n2=texture2D(uN,(p+SUN.xz*.35)*.055+uT*.0006).b*.65+.18;
        float k=smoothstep(.50,.78,n)*smoothstep(.02,.22,v.y);float lit=clamp(.55+(n-n2)*2.2,0.,1.);
        vec3 lo=uHor*.42+vec3(.0,.02,.12),hi=uHor*1.35;k=mix(k,.55+.45*smoothstep(.3,.7,n),uOver);c=mix(c,mix(lo,hi,mix(lit,lit*.35+.2,uOver)),k*.85);}
      float s=dot(v,SUN);c+=(1.-uOver)*vec3(9.,6.5,4.)*smoothstep(.9996,.99985,s);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const o=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),m);o.frustumCulled=false;o.renderOrder=-10;return o;
}

/* ---- Maaston materiaali: sammal, kallio, hiekka ja paljastunut rantaliete ---- */
const U={level:{value:LAKE0},t:{value:0},crack:{value:0}};
function terrainMat(){
  const m=new THREE.MeshStandardMaterial({roughness:.95,metalness:0});
  m.onBeforeCompile=s=>{
    s.uniforms.uN={value:NOISE};s.uniforms.uL=U.level;
    s.vertexShader='varying vec3 vW;varying vec3 vWN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vWN=normal;');
    s.fragmentShader='#define ROADS\nfloat roadK=0.;varying vec3 vW;varying vec3 vWN;uniform sampler2D uN;uniform float uL;\nfloat seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}\n'+s.fragmentShader
    .replace('#include <color_fragment>',`
      roadK=0.;vec4 a1=texture2D(uN,vW.xz*.021),a2=texture2D(uN,vW.xz*.13),a3=texture2D(uN,vW.xz*.55);
      vec4 r1=texture2D(uN,vec2(vW.x+vW.z,vW.y*1.6)*.09),r2=texture2D(uN,vec2(vW.x-vW.z,vW.y*1.3)*.37);
      float slope=1.-normalize(vWN).y;
      vec3 grass=mix(vec3(.055,.085,.022),vec3(.15,.17,.045),a2.b);grass=mix(grass,vec3(.16,.11,.05),smoothstep(.45,.75,a1.b)*.6);grass*=.65+a3.a*.75;
      vec3 rock=mix(vec3(.12,.11,.105),vec3(.36,.33,.30),r1.b*.7+r2.a*.35);rock=mix(rock,vec3(.10,.12,.05),smoothstep(.55,.75,a2.b)*.45);
      vec3 sand=mix(vec3(.30,.23,.15),vec3(.44,.36,.25),a3.a);
      vec3 mud=mix(vec3(.075,.055,.036),vec3(.17,.13,.09),a2.b);
      float isRock=smoothstep(.16,.34,slope+(a2.b-.5)*.22);float rd=9.,rc=9.,sg;${ROADSEG.map(s=>`sg=seg(vW.xz,vec2(${s[0].toFixed(1)},${s[1].toFixed(1)}),vec2(${s[2].toFixed(1)},${s[3].toFixed(1)}));rd=min(rd,sg-${s[4].toFixed(1)});${s[4]>2.4?'rc=min(rc,sg);':''}`).join('')}rd=min(rd,max(abs(vW.x-248.)-11.,abs(vW.z+65.)-6.));
      bool low=vW.z>-1.;float shore=low?-99.:12.+(a2.b-.5)*.9;
      vec3 c=mix(grass,rock,isRock);
      c=mix(c,mix(sand,rock,isRock),(1.-smoothstep(shore,shore+.65,vW.y)));
      c=mix(c,sand*(.9+.2*a2.b),(1.-smoothstep(9.,15.,length((vW.xz-vec2(${BEACH[0].toFixed(1)},${BEACH[1].toFixed(1)}))*vec2(1.,1.25))+(a1.b-.5)*9.))*(1.-isRock));
      c=mix(c,mix(vec3(.22,.18,.13),vec3(.36,.31,.24),a3.a)*(.8+a2.b*.4),roadK=1.-smoothstep(-.3,.6,rd+(a2.b-.5)*1.1));c=mix(c,c*.66,roadK*smoothstep(.42,.12,abs(rc-1.05))*(.6+a3.a*.6));
      c=mix(c,mix(mud,rock*.6,isRock*.7),1.-smoothstep(shore-.5,shore,vW.y));
      if(low){float g=smoothstep(9.,13.,vW.y+(a1.b-.5)*5.);c=mix(mix(rock,rock*.55,1.-smoothstep(-2.,5.,vW.y-1.6+vW.z*.07)),c,g);}
      diffuseColor.rgb=c;`)
    .replace('#include <normal_fragment_maps>',`
      vec2 dn=(texture2D(uN,vW.xz*.13).rg-.5)*1.1+(texture2D(uN,vW.xz*.55).rg-.5)*.7;
      normal=normalize(normal+(viewMatrix*vec4(-dn.x,0.,-dn.y,0.)).xyz);`);
  };return m;
}
/* Kävelykorkeus luetaan samoista kolmioista, jotka näkyvät ruudulla, jotta jalat eivät uppoa maahan. */
const GRIDS=[];
function meshY(x,z){
  for(const g of GRIDS){const X=(x-g.x0)/g.s,Z=(z-g.z0)/g.s;if(X<0||Z<0||X>=g.nx-1||Z>=g.nz-1)continue;
    const i=X|0,j=Z|0,f=X-i,h=Z-j,k=j*g.nx+i,y=q=>g.p[q*3+1],b=y(k+1),c=y(k+g.nx);
    if(f+h<=1){const a=y(k);return a+f*(b-a)+h*(c-a);}const d=y(k+g.nx+1);return d+(1-f)*(c-d)+(1-h)*(b-d);}
  return groundY(x,z);
}
function makeTerrain(scene){
  const mat=terrainMat(), FINE=[[-48,48,-72,152],[-184,-72,-136,8],[-64,0,-192,-128],[-96,0,-344,-272],[-96,-48,8,96],[-72,-48,-40,8],[200,296,-112,-16],[32,72,-208,-168],[-128,-88,-216,-176],[96,128,-88,-48],[48,96,-72,16],[-184,-96,8,48]];
  const grid=(x0,x1,z0,z1,s,skip,edge)=>{
    const nx=(x1-x0)/s+1,nz=(z1-z0)/s+1,p=new Float32Array(nx*nz*3),ix=[];
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*s,z=z0+j*s,k=(j*nx+i)*3;let y;
      if(edge&&(i===0||j===0||i===nx-1||j===nz-1)){ // sauman pisteet karkean verkon suoralle
        const v=(i===0||i===nx-1),t=v?z:x,a=Math.floor(t/8)*8,f=(t-a)/8;
        y=v?lerp(groundY(x,a),groundY(x,a+8),f):lerp(groundY(a,z),groundY(a+8,z),f);
      }else y=groundY(x,z);
      p[k]=x;p[k+1]=y;p[k+2]=z;}
    for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const x=x0+i*s,z=z0+j*s;if(skip&&FINE.some(q=>x>=q[0]&&x<q[1]&&z>=q[2]&&z<q[3]))continue;
      const a=j*nx+i;ix.push(a,a+nx,a+1,a+1,a+nx,a+nx+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
    const m=new THREE.Mesh(g,mat);m.receiveShadow=true;scene.add(m);GRIDS.push({x0,z0,s,nx,nz,p});return m;};
  for(const q of FINE)grid(...q,1,false,true).castShadow=true;
  grid(-344,344,-472,408,8,true,false);
}

/* ---- Puut piirretään kankaalle ja asetetaan ristikkäisille tasoille ---- */
function treeTex(kind){
  const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d'),r=rng(kind*99+5);g.scale(2,2);
  g.lineCap='round';
  const stroke=(x,y,x2,y2,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+x2)/2,(y+y2)/2-3,x2,y2);g.stroke();};
  if(kind===0){                                  // kuusi
    stroke(128,20,128,508,8,'#3a2a1e');
    for(let y=8;y<486;y+=6.5){const w=(5+(y/486)*100)*(.62+r()*.5);
      for(const s of[-1,1]){const dr=.16+r()*.26;for(let k=0;k<46;k++){const f=Math.sqrt(r()),l=w*f,bx=128+s*l,by=y+l*dr+(1-f)*3,h=(3+r()*9)*(1.15-f*.5),L=8+f*13+r()*9+(s<0?4:0);
        stroke(bx,by-1,bx+s*(2+r()*6),by+h,1+r()*.9,`hsl(${72+r()*30},${20+r()*14}%,${L}%)`);}}}
  }else if(kind===1){                            // mänty
    g.strokeStyle='#8a5534';g.lineWidth=13;g.beginPath();g.moveTo(130,510);g.quadraticCurveTo(118,300,132,70);g.stroke();
    g.strokeStyle='rgba(50,30,20,.5)';g.lineWidth=5;g.beginPath();g.moveTo(135,510);g.quadraticCurveTo(124,300,136,90);g.stroke();
    for(let b=0;b<22;b++){const a=r()*6.28,R=r(),cx=130+Math.cos(a)*78*R,cy=120+Math.sin(a)*92*R;stroke(130,cy+34,cx,cy,3,'#5b3b28');
      for(let k=0;k<420;k++){const q=r()*6.28,l=Math.sqrt(r())*31,X=cx+Math.cos(q)*l*1.3,Y=cy+Math.sin(q)*l*.62,a=r()*6.28;stroke(X,Y,X+Math.cos(a)*6,Y+Math.sin(a)*4-2,1,`hsl(${70+r()*22},${26+r()*14}%,${11+r()*17-(Math.sin(q)>0?4:-4)}%)`);}}
  }else{                                         // koivu
    g.strokeStyle='#cfc8bd';g.lineWidth=11;g.beginPath();g.moveTo(126,510);g.quadraticCurveTo(136,300,128,60);g.stroke();
    for(let i=0;i<26;i++)stroke(121+r()*4,500-i*17+r()*8,130+r()*5,500-i*17+r()*8,3,'#2b2622');
    for(let b=0;b<30;b++){const a=r()*6.28,R=Math.sqrt(r()),cx=128+Math.cos(a)*84*R,cy=200+Math.sin(a)*172*R;stroke(128,cy+26,cx,cy,2,'#4a3f36');
      for(let k=0;k<230;k++){g.fillStyle=`hsl(${60+r()*30},${28+r()*18}%,${13+r()*20}%)`;g.beginPath();g.ellipse(cx+(r()-.5)*62,cy+(r()-.5)*66,2.1,1.4,r()*3,0,7);g.fill();}}
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
function crossGeo(w,h,n,bend=.35){
  const P=[],Nn=[],Uv=[],I=[];
  for(let k=0;k<n;k++){const a=k*Math.PI/n,cx=Math.cos(a)*w/2,cz=Math.sin(a)*w/2,b=P.length/3;
    P.push(-cx,0,-cz, cx,0,cz, cx,h,cz, -cx,h,-cz);Uv.push(0,0,1,0,1,1,0,1);
    for(const s of[-1,1,1,-1])Nn.push(s*Math.cos(a)*bend,.85,s*Math.sin(a)*bend);
    I.push(b,b+1,b+2,b,b+2,b+3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));g.setIndex(I);return g;
}
function oneSidedNormals(m){ // lehvästön normaali ei käänny takapuolella
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');};return m;}
function makeForest(scene){
  const r=rng(4242),lists=[[],[],[]];
  const bad=(x,z)=>roadD(x,z)[0]<3.2||ISLETS.some(s=>Math.hypot(x-s[0],z-s[1])<s[2]*.72)||Math.hypot(x-ISLE[0],z-ISLE[1])<24||Math.hypot(x-CAMP[0],z-CAMP[1])<9||Math.hypot(x-FEST[0],z-FEST[1])<17||Math.hypot(x-TUIK[0],z-TUIK[1])<27||x>-52&&x<-10&&z>14&&z<84||x>-122&&x<-94&&z>-36&&z<-6||x>-150&&x<-118&&z>-32&&z<-13||PADS.some(p=>Math.hypot(x-p[0],z-p[1])<p[2]*.8);
  for(let n=0;n<14000&&lists[0].length+lists[1].length+lists[2].length<3300;n++){
    const near=n%3===0,x=near?(r()*2-1)*75:(r()*2-1)*235,z=near?lerp(-60,170,r()):lerp(-350,300,r());
    if(bad(x,z))continue;const y=groundY(x,z,false);if(z<4?y<13.1:y<-4.6)continue;
    if(z>-40&&z<150&&Math.abs(x-riverX(z))<halfW(z)*1.16)continue;if(z>140&&y<-4)continue;if(x>18&&x<56&&z>-42&&z<24)continue;if(z>=24&&z<110&&x>0&&x-riverX(z)<halfW(z)*1.16+9)continue;
    if(fbm(x*.03+9,z*.03)<.36)continue;
    const shore=y<15&&z<0,k=shore?(r()<.55?2:1):(r()<.62?0:r()<.7?1:2);lists[k].push([x,Math.min(y,meshY(x,z)),z]);
  }
  for(let i=0;i<26;i++){const a=i*2.4,d=9.5+(i%5)*1.6,x=ISLE[0]+Math.cos(a)*d,z=ISLE[1]+Math.sin(a)*d*.86,da=Math.atan2(z-ISLE[1],x-ISLE[0]);if(Math.abs(da-2.2)<.75)continue;lists[i%3===0?1:i%3===1?0:2].push([x,meshY(x,z),z]);}   // saaren puut, ranta kylän suuntaan jää auki
  for(let i=0;i<230;i++){const a=r()*6.283,d=37+r()*22,x=PIE[0]+Math.cos(a)*d,z=PIE[1]+Math.sin(a)*d;if(roadD(x,z)[0]<3)continue;lists[i%4===0?2:i%3?0:1].push([x,meshY(x,z),z]);}
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),col=new THREE.Color();
  lists.forEach((L,k)=>{const g=crossGeo(k===0?.44:.5,1,3);
    const mt=oneSidedNormals(new THREE.MeshLambertMaterial({map:treeTex(k),alphaTest:.32,side:THREE.DoubleSide,alphaToCoverage:true}));
    const im=new THREE.InstancedMesh(g,mt,L.length);
    L.forEach(([x,y,z],i)=>{const h=(k===0?15:k===1?16:12)*(.65+r()*.6);q.setFromAxisAngle(up,r()*6);
      im.setMatrixAt(i,m4.compose(new THREE.Vector3(x,y-.4,z),q,new THREE.Vector3(h,h,h)));const v=.75+r()*.5;im.setColorAt(i,col.setRGB(v,v*(.95+r()*.1),v*.9));});
    im.castShadow=true;im.frustumCulled=false;scene.add(im);});
  // heinätupsut
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  for(let i=0;i<46;i++){g.strokeStyle=`hsl(${54+r()*30},${24+r()*16}%,${17+r()*20}%)`;g.lineWidth=1.7;const x=46+r()*36;g.beginPath();g.moveTo(x,128);g.quadraticCurveTo(x+(r()-.5)*12,75,x+(r()-.5)*84,10+r()*r()*90);g.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const G=[];for(let i=0;i<9000&&G.length<3000;i++){const v=i%2,x=v?VILLAGE[0]-12+(r()*2-1)*46:36+(r()*2-1)*24,z=v?VILLAGE[1]-14+(r()*2-1)*42:-10+(r()*2-1)*30;
    const y=groundY(x,z);if(y<12.7||Math.hypot(x-41,z-13)<8||Math.hypot(x-BEACH[0],z-BEACH[1])<11)continue;if(roadD(x,z)[0]<.9||Math.hypot(x-58,z-4)<9||Math.hypot(x-POND[0],z-POND[1])<8.5||fbm(x*.2,z*.2)<.42)continue;G.push([x,meshY(x,z),z]);}
  const im=new THREE.InstancedMesh(crossGeo(1,1,2),oneSidedNormals(new THREE.MeshLambertMaterial({map:t,alphaTest:.35,side:THREE.DoubleSide})),G.length);
  G.forEach(([x,y,z],i)=>{const h=.35+r()*.5;q.setFromAxisAngle(up,r()*6);im.setMatrixAt(i,m4.compose(new THREE.Vector3(x,y-.05,z),q,new THREE.Vector3(h*1.3,h,h*1.3)));});
  im.receiveShadow=true;im.frustumCulled=false;scene.add(im);
}

/* ---- Kivet ---- */
function rockGeo(seed,detail=2){
  const g=new THREE.IcosahedronGeometry(1,detail),p=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=vnoise(v.x*1.7+seed*9+20,v.y*1.7+v.z*2.3+20)*.55+vnoise(v.x*4+v.z*3+50,v.y*4+seed+50)*.2;v.multiplyScalar(.68+n);v.y*=.72;p.setXYZ(i,v.x,v.y,v.z);}
  g.computeVertexNormals();
  const nn=g.attributes.normal,M={},key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(q=>q.toFixed(3)).join();   // pehmeät normaalit yhteisille kärjille
  for(let i=0;i<p.count;i++){const a=M[key(i)]||(M[key(i)]=[0,0,0]);a[0]+=nn.getX(i);a[1]+=nn.getY(i);a[2]+=nn.getZ(i);}
  for(let i=0;i<p.count;i++){const a=M[key(i)],l=Math.hypot(...a)||1;nn.setXYZ(i,a[0]/l*.75+nn.getX(i)*.25,a[1]/l*.75+nn.getY(i)*.25,a[2]/l*.75+nn.getZ(i)*.25);}
  return g;
}
function stoneMat(kind){ // 0 = kivi, 1 = betoni. Kuvio lasketaan kappaleen omista koordinaateista.
  const m=new THREE.MeshStandardMaterial({roughness:kind?.88:.8});
  m.onBeforeCompile=s=>{
    s.uniforms.uN={value:NOISE};s.uniforms.uC=U.crack;s.uniforms.uL=U.level;
    s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec4 wq=vec4(position,1.);
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;wq.xyz=position*1.3+instanceMatrix[0].xyz*.7;
      #else
      wq=modelMatrix*wq;
      #endif
      vW=wq.xyz;`);
    s.fragmentShader='varying vec3 vW;uniform sampler2D uN;uniform float uC;uniform float uL;\n'+s.fragmentShader.replace('#include <color_fragment>',kind?`
      vec2 q=vec2(vW.x+vW.z*.8,vW.y);vec4 a=texture2D(uN,q*.07),b=texture2D(uN,q*.4),st=texture2D(uN,vec2(q.x*.16,q.y*.012));
      vec3 c=mix(vec3(.30,.29,.27),vec3(.47,.45,.41),a.b*.7+b.a*.35);
      c*=mix(1.,.45,smoothstep(.45,.72,st.b)*smoothstep(15.,8.,vW.y));                         // valumajäljet
      c=mix(c,vec3(.10,.12,.05),smoothstep(.55,.8,a.b)*smoothstep(8.,2.,vW.y)*.7);               // sammal
      float ln=abs(fract(vW.y/2.7)-.5)*2.;c*=1.-.35*smoothstep(.965,.99,ln);                   // valusaumat
      float cr=abs(texture2D(uN,vec2(q.x*.055,q.y*.028)+.13+(texture2D(uN,q*.3).rg-.5)*.035).b-.5)+abs(texture2D(uN,q*.21).b-.5)*.08;
      float dist=length(vec2(vW.x,(vW.y-8.)*1.4))/17.;
      c*=1.-.92*smoothstep(.026*uC,.007*uC,cr)*step(dist,uC*1.1)*step(.01,uC);
      diffuseColor.rgb=c;`:`
      vec4 a=texture2D(uN,vec2(vW.x+vW.z,vW.y+vW.z*.5)*.17),b=texture2D(uN,vec2(vW.x-vW.y,vW.z)*.6);
      vec3 c=mix(vec3(.10,.095,.09),vec3(.33,.30,.275),a.b*.75+b.a*.3);diffuseColor.rgb=c;`)
    .replace('#include <normal_fragment_maps>',`vec2 dn=(texture2D(uN,vec2(vW.x+vW.z,vW.y)*.4).rg-.5)*${kind?'.35':'.9'};normal=normalize(normal+vec3(dn,0.));`);
  };return m;
}
function makeRocks(scene){
  const r=rng(11),geos=[0,1,2].map(s=>rockGeo(s)),mat=stoneMat(0),L=[[],[],[]];
  BOULDERS.forEach((o,i)=>L[i%3].push([o.x,groundY(o.x,o.z,false)+o.h*.12,o.z,o.s*.95]));
  for(let i=0;i<260;i++){const z=lerp(-60,135,r()),s=r()<.5?-1:1,x=riverX(z)+s*halfW(z)*(.5+r()*.5);if(Math.abs(z)<5)continue;L[i%3].push([x,groundY(x,z,false)-.1,z,.3+r()*r()*1.7]);}
  for(let i=0;i<500;i++){const a=r()*6.283,x=-10+Math.cos(a)*150*(.985+r()*.05),z=-165+Math.sin(a)*130*(.985+r()*.05),y=groundY(x,z);if(y>13||y<10.4)continue;const s=.2+r()*r()*1.2;L[i%3].push([x,meshY(x,z)-.05,z,s]);if(s>.45&&y>11.4)ROCKS.push([x,z,s*.85]);}
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
  L.forEach((l,k)=>{const im=new THREE.InstancedMesh(geos[k],mat,l.length);l.forEach(([x,y,z,s],i)=>{q.setFromEuler(e.set(r()*.5,r()*6,r()*.5));im.setMatrixAt(i,m4.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(s,s*(.7+r()*.4),s)));});
    im.castShadow=im.receiveShadow=true;im.frustumCulled=false;scene.add(im);});
}

/* ---- Rakennukset ---- */
const ROCKS=[],SOLID=[];     // törmäysympyrät [x,z,r]
const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,...o});
function boardTex(base,dark){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=rng(3);g.fillStyle=base;g.fillRect(0,0,256,256);
  for(let i=0;i<16;i++){g.fillStyle=`rgba(${r()<.5?'0,0,0':'255,230,200'},${r()*.13})`;g.fillRect(i*16,0,16,256);g.fillStyle=dark;g.fillRect(i*16,0,1.6,256);}
  for(let i=0;i<500;i++){g.fillStyle=`rgba(20,8,4,${r()*.16})`;g.fillRect(r()*256,r()*256,1,8+r()*34);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function box(p,w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;}
function gable(p,w,h,d,m,y){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);const o=new THREE.Mesh(g,m);o.position.y=y;o.castShadow=true;p.add(o);return o;}
let RED,TRIM,ROOF,GLASS;
/* Erakon maja: harmaat hirret, turvekatto, nuotio ja kahvipannu */
const FIRE={};
function hermitHut(scene){
  const o=new THREE.Group(),log=std('#fff',{map:boardTex('#7d756a','rgba(18,14,10,.6)')}),turf=std('#5b6a34'),w=4.2,d=3.8;
  box(o,w+.2,.5,d+.2,std('#6b6660'),0,-.05,0);box(o,w-.1,2.1,d-.1,std('#4a4036'),0,1.2,0);
  for(let i=0;i<9;i++){const y=.32+i*.235;for(const s of[-1,1]){const a=new THREE.Mesh(new THREE.CylinderGeometry(.125,.125,w+.6,10),log);a.rotation.z=Math.PI/2;a.position.set(0,y,s*d/2);const b=new THREE.Mesh(new THREE.CylinderGeometry(.125,.125,d+.6,10),log);b.rotation.x=Math.PI/2;b.position.set(s*w/2,y+.11,0);for(const q of[a,b]){q.castShadow=q.receiveShadow=true;o.add(q);}}}
  gable(o,w,1.25,d,log,2.35);for(const s of[-1,1]){const r=box(o,2.75,.26,d+1,turf,s*(w/4+.12),2.98,0);r.rotation.z=-s*.56;}
  box(o,.6,1.2,.6,std('#77706a'),-.9,3.5,-.6);box(o,.85,1.75,.1,std('#5a4030'),.65,1.2,d/2+.12);box(o,.75,.62,.08,std('#c9c0ae'),-.95,1.5,d/2+.12);box(o,.6,.48,.1,GLASS,-.95,1.5,d/2+.13);
  box(o,.07,.75,.07,std('#d8b050'),0,4.0,d/2+.35);box(o,.4,.07,.07,std('#d8b050'),0,4.12,d/2+.35);
  const x=ISLE[0]+2.5,z=ISLE[1]-2.5;o.position.set(x,meshY(x,z),z);o.rotation.y=-.62;scene.add(o);SOLID.push([x,z,2.9]);FIRE.chim=new THREE.Vector3(-.9,4.2,-.6).applyAxisAngle(new THREE.Vector3(0,1,0),-.62).add(o.position);
  const f=new THREE.Group(),fx=ISLE[0]-3.4,fz=ISLE[1]+3.2,st=std('#77726b'),wd=std('#4b3323');for(let i=0;i<9;i++){const a=i*.698,s=new THREE.Mesh(rockGeo(i%3,1),st);s.scale.setScalar(.17);s.position.set(Math.cos(a)*.52,.04,Math.sin(a)*.52);f.add(s);}
  for(let i=0;i<5;i++){const l=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.8,7),wd);l.position.y=.2;l.rotation.set(.95,i*1.257,0,'YXZ');f.add(l);}
  for(let i=0;i<3;i++){const a=i*2.09,l=new THREE.Mesh(new THREE.CylinderGeometry(.022,.026,1.9,6),wd);l.position.set(Math.cos(a)*.36,.86,Math.sin(a)*.36);l.rotation.set(Math.sin(a)*-.40,0,Math.cos(a)*.40);f.add(l);}
  const pot=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.13,0],[.15,.05],[.14,.16],[.08,.23],[.085,.25],[0,.27]].map(p=>new THREE.Vector2(...p)),16),std('#23211f',{metalness:.5,roughness:.5}));pot.position.y=.62;f.add(pot);
  FIRE.fl=[0,1,2,3].map(i=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.11,.5,9,3,true),new THREE.MeshBasicMaterial({color:new THREE.Color(...(i%2?[2.4,1.25,.25]:[2.2,.62,.08])),transparent:true,opacity:.72,depthWrite:false,side:THREE.DoubleSide}));m.position.set(Math.cos(i*1.6)*.09,.34,Math.sin(i*1.6)*.09);f.add(m);return m;});
  FIRE.light=new THREE.PointLight(new THREE.Color(1,.5,.18),6,11,1.7);FIRE.light.position.y=.75;f.add(FIRE.light);f.position.set(fx,meshY(fx,fz),fz);scene.add(f);FIRE.p=f.position;FIRE.g=f;SOLID.push([fx,fz,.75]);
  for(const[a,b,r]of[[1.7,.5,.4],[-.6,1.75,1.5]]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.19,.2,1.5,12),log);l.rotation.set(Math.PI/2,0,r);l.position.set(fx+a,meshY(fx+a,fz+b)+.17,fz+b);l.castShadow=true;scene.add(l);}
}
/* Valumon viskikellari: kiviholvi, tynnyrit ja kyltti */
function valumoCellar(scene){
  const o=new THREE.Group(),stn=stoneMat(0),wood=std('#fff',{map:boardTex('#6e4526','rgba(20,10,4,.7)')}),hoop=std('#4b4a48',{metalness:.6,roughness:.45});
  const s=new THREE.Shape();s.moveTo(-2.7,0);s.lineTo(2.7,0);s.lineTo(2.7,1.2);s.absarc(0,1.2,2.7,0,Math.PI,false);s.closePath();const h=new THREE.Path();h.moveTo(-.85,0);h.lineTo(-.85,1.35);h.absarc(0,1.35,.85,Math.PI,0,true);h.lineTo(.85,0);h.closePath();s.holes.push(h);
  const f=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.7,bevelEnabled:false,curveSegments:20}),stn);f.castShadow=f.receiveShadow=true;o.add(f);
  const mound=new THREE.Mesh(new THREE.SphereGeometry(1,28,16,0,6.3,0,1.6),std('#4f6130',{roughness:1}));mound.scale.set(3.7,3.6,4.4);mound.position.z=-4.25;mound.castShadow=mound.receiveShadow=true;o.add(mound);
  box(o,1.8,2.6,.5,std('#120d0a'),0,1.2,-.22);box(o,1.75,2.25,.14,wood,0,1.1,.12);for(const y of[.55,1.6])box(o,1.6,.09,.18,hoop,0,y,.14);const k=new THREE.Mesh(new THREE.TorusGeometry(.09,.018,8,18),hoop);k.position.set(.55,1.1,.24);o.add(k);
  box(o,2.9,.62,.09,signTex(['VALUMON KELLARI'],'#2b1c12','#e6c98a',640,140),0,2.85,.76);
  const brl=new THREE.LatheGeometry([[0,-.48],[.29,-.48],[.345,-.25],[.365,0],[.345,.25],[.29,.48],[0,.48]].map(p=>new THREE.Vector2(...p)),22),barrel=(x,y,z,lay)=>{const b=new THREE.Group(),m=new THREE.Mesh(brl,wood);m.castShadow=m.receiveShadow=true;b.add(m);for(const q of[-.34,-.14,.14,.34]){const t=new THREE.Mesh(new THREE.TorusGeometry(.355-Math.abs(q)*.10,.014,6,26),hoop);t.rotation.x=Math.PI/2;t.position.y=q;b.add(t);}b.position.set(x,y,z);if(lay)b.rotation.set(Math.PI/2,0,0);o.add(b);};
  for(const x of[-4.3,-3.55,-2.8])barrel(x,.37,1.3,1);barrel(-3.92,1.0,1.3,1);barrel(-3.17,1.0,1.3,1);barrel(3.15,.5,1.1);barrel(3.95,.5,.85);
  const[x,z]=CELLAR;o.position.set(x,meshY(x,z+1)-.05,z);scene.add(o);SOLID.push([x,z-2.6,3.9],[x-3.4,z+1.3,1.3],[x+3.5,z+1,1.1]);
}
/* Raju-Raunon dynamiittilaatikko: kannella istutaan, lanka kulkee kaidetta pitkin padon keskelle */
function blastBox(){
  const g=new THREE.Group(),wood=std('#fff',{map:boardTex('#9a4a2c','rgba(30,8,4,.65)')});box(g,1.15,.52,.62,wood,0,.26,0);box(g,1.2,.05,.67,std('#7c3820'),0,.54,0);
  const sg=signTex(['RÄJÄYTE'],'#f3e6c4','#8a1d12',420,130);box(g,.82,.25,.02,sg,0,.27,.32);box(g,.82,.25,.02,sg,0,.27,-.32);
  const red=std('#c5281c',{roughness:.6}),cap=std('#e8dcc0');for(let i=0;i<7;i++){const s=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.34,12),red);s.position.set(.78+(i%3)*.075,.035+(i/3|0)*.066,(i%2)*.03);s.rotation.x=Math.PI/2;s.castShadow=true;g.add(s);const c=new THREE.Mesh(new THREE.CylinderGeometry(.036,.036,.02,12),cap);c.position.copy(s.position);c.position.z+=.17;c.rotation.x=Math.PI/2;g.add(c);}
  const d=new THREE.Group();box(d,.30,.34,.24,std('#3b3a36'),0,.17,0);box(d,.32,.05,.26,std('#e9b421'),0,.36,0);const r=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.34,8),std('#b8b8b4',{metalness:.7,roughness:.35}));r.position.y=.54;d.add(r);box(d,.30,.035,.035,std('#5a3a24'),0,.71,0);d.position.set(-1.15,0,.1);g.add(d);
  return g;
}
function blastFuse(){const P=[],y=DY+ROWS*ROWH;for(let i=0;i<=60;i++){const t=i/60;P.push(new THREE.Vector3(lerp(BLAST[0]-1.1,-1,t),i<4?lerp(meshY(BLAST[0]-1.1,BLAST[1])+.1,y+1.2,i/4):y+1.24+Math.sin(t*46)*.06,lerp(BLAST[1]+.2,-1.6,Math.min(1,i/4))));}
  const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),160,.022,6),std('#e3cf9a'));return m;}
/* Sannan leiri alajuoksun rannalla */
function fieldCamp(scene){
  const o=new THREE.Group(),al=std('#b9bdbd',{metalness:.6,roughness:.4}),wt=std('#eceae2');box(o,1.5,.05,.75,wt,0,.78,0);for(const x of[-.66,.66])for(const z of[-.3,.3])box(o,.035,.78,.035,al,x,.39,z);
  for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.2,12),new THREE.MeshStandardMaterial({color:['#8a7a4a','#5f7a68','#94836a'][i%3],roughness:.1,transparent:true,opacity:.8}));c.position.set(-.55+i*.11,.91,-.12);o.add(c);}
  box(o,.42,.03,.3,std('#f2edda'),.35,.82,.05);box(o,.7,.42,.45,std('#e9b421',{roughness:.45}),1.35,.21,.2);box(o,.72,.05,.47,std('#2a2a2a'),1.35,.36,.2);
  for(let i=0;i<10;i++)box(o,.07,.25,.03,std(i%2?'#d03a2a':'#f4f1e6'),-1.35,.125+i*.25,.3);
  const x=CAMP[0]+2.1,z=CAMP[1]+1.3;o.position.set(x,meshY(x,z),z);o.rotation.y=-1.9;scene.add(o);SOLID.push([x,z,1.1]);
}
function cottage(scene,x,z,rot,w=6,d=7){
  const o=new THREE.Group(),h=2.9;box(o,w+.3,.6,d+.3,std('#6b6660'),0,.1,0);box(o,w,h,d,RED,0,h/2+.3,0);gable(o,w,2.3,d,RED,h+.3);
  const L=Math.hypot(w/2+.5,2.3+.4),a=Math.atan2(2.6,w/2+.5);
  for(const s of[-1,1]){const r=box(o,L+.15,.16,d+1.1,ROOF,s*(w/4+.1),h+1.52,0);r.rotation.z=-s*a;}
  box(o,.7,1.5,.7,std('#7a4a3a'),w*.2,h+2.6,-d*.2);
  for(const s of[-1,1]){box(o,1.2,1.25,.1,TRIM,s*w*.28,1.95,d/2+.03);box(o,.95,1,.12,GLASS,s*w*.28,1.95,d/2+.04);
    for(const q of[-.25,.25]){box(o,.1,1.25,1.2,TRIM,s*(w/2+.03),1.95,q*d);box(o,.12,1,.95,GLASS,s*(w/2+.04),1.95,q*d);}
    box(o,.16,h,.16,TRIM,s*w/2,h/2+.3,d/2);box(o,.16,h,.16,TRIM,s*w/2,h/2+.3,-d/2);}
  box(o,1,2.1,.1,std('#3c5a4a'),0,1.35,d/2+.04);
  o.position.set(x,Math.max(meshY(x,z),...[-1,1].flatMap(a=>[-1,1].map(b=>meshY(x+a*w*.4,z+b*d*.4)-.35)))-.1,z);box(o,w+.25,2.4,d+.25,std('#6b6660'),0,-1.1,0);o.rotation.y=rot;scene.add(o);SOLID.push([x,z,Math.max(w,d)*.6]);return o;
}
function signTex(lines,bg,fg,w=512,h=160){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.lineWidth=6;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';lines.forEach((t,i)=>{let s=h/(lines.length+.9);do{g.font=`700 ${s}px Georgia,serif`;s-=2;}while(g.measureText(t).width>w-50);g.fillText(t,w/2,h*(i+.75)/(lines.length+.5));});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,roughness:.7});}
function makeBuildings(scene){
  RED=std('#fff',{map:boardTex('#7d2a1e','rgba(20,5,3,.55)')});RED.map.repeat.set(.5,.5);TRIM=std('#e8e2d4');ROOF=std('#2f2c2c',{side:THREE.DoubleSide});GLASS=std('#ffcf87',{emissive:'#ff9d3c',emissiveIntensity:.55,roughness:.2});
  const [vx,vz]=VILLAGE;
  cottage(scene,vx-9,vz+4,.9);cottage(scene,vx+4,vz+14,.35,7,8);cottage(scene,vx-15,vz-13,1.5,5,6);
  cottage(scene,MATTI[0]-4,MATTI[1]+4,2.1,5,6);
  hermitHut(scene);
  // Valumon luostari pohjoisrannalla
  const m=new THREE.Group(),w=std('#ece6da'),g=std('#3f6b52',{metalness:.35,roughness:.45}),au=std('#e6b450',{metalness:.8,roughness:.3});
  box(m,15,11,20,w,0,5.5,0);gable(m,16.5,5,21,g,11);box(m,8,20,8,w,0,10,13);box(m,34,6,9,w,-22,3,-4);gable(m,9.6,3.4,35,g,6).position.set(-22,6,-4);m.children[m.children.length-1].rotation.y=Math.PI/2;
  {const f=std('#8a847b');box(m,15.3,5.4,20.3,f,0,-2.1,0);box(m,8.4,5.4,8.4,f,0,-2.1,13);box(m,34.3,5.4,9.3,f,-22,-2.1,-4);}   // kivijalka ulottuu rinteeseen
  const dome=(x,y,z,s)=>{const pts=[[0,0],[1,0],[1,1.6],[1.35,2.3],[1.4,3],[1,3.9],[.45,4.6],[.1,5.4],[0,5.6]].map(p=>new THREE.Vector2(p[0]*s,p[1]*s));const d=new THREE.Mesh(new THREE.LatheGeometry(pts,20),g);d.position.set(x,y,z);d.castShadow=true;m.add(d);
    box(m,.14*s,2*s,.14*s,au,x,y+6.4*s,z);box(m,.95*s,.14*s,.14*s,au,x,y+6.7*s,z);};
  dome(0,20,13,3);dome(-4.5,14,-4,1.5);dome(4.5,14,-4,1.5);dome(0,15.5,-2,2.2);
  for(let i=0;i<5;i++)for(const s of[-1,1])box(m,.2,3.4,1.2,GLASS,s*7.5,6,-8+i*3.6);
  for(const y of[6,14])box(m,1.6,3.2,.2,GLASS,0,y,17);
  m.position.set(-45,groundY(-45,-318)-.4,-318);scene.add(m);SOLID.push([-45,-306,6.2],[-45,-313,9],[-45,-321,9.5],[-55,-322,5.6],[-63,-322,5.6],[-71,-322,5.6],[-79,-322,5.6]);valumoCellar(scene);
  // Voimalaitos padon vierellä
  const p=new THREE.Group(),con=stoneMat(1);box(p,9,6.4,11,con,0,3.2,0);box(p,10,.5,12,std('#4a4a48'),0,6.6,0);
  for(let i=0;i<4;i++)box(p,.15,2.6,1.5,std('#2c3a40',{roughness:.2,metalness:.3}),-4.52,3.4,-3.9+i*2.6);
  box(p,.2,1.9,7.5,signTex(['PIHI-KARJALAN','VOIMA OY'],'#1d3b63','#f3ead6'),-4.62,5.5,0);
  box(p,.2,2.4,1.6,std('#5a5f58'),-4.55,1.3,4.2);
  p.position.set(41,14.2,13);scene.add(p);SOLID.push([41,10,6],[41,16,6]);
  // Pattoon kyltti
  const s=new THREE.Group();box(s,.14,2.2,.14,std('#5b4634'),-1.1,1,0);box(s,.14,2.2,.14,std('#5b4634'),1.1,1,0);box(s,2.7,.85,.08,signTex(['PATTOO'],'#f1e7cf','#3a2a1c'),0,1.9,.06);
  s.position.set(vx+17,meshY(vx+17,vz+1),vz+1);s.rotation.y=-1.1;scene.add(s);
}
