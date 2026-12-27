const B=require('./build.js'),fs=require('fs');const{R,put}=B;
for(const f of['world','water','dam','sound','actors','town','fest','story','seasons','folk','game'])put('3d/js/'+f+'.js',B.js(fs.readFileSync(R+'3d/js/'+f+'.js','utf8'),f+'.js'));
put('vr/vr.js',B.js(fs.readFileSync(R+'vr/vr.js','utf8'),'vr.js'));
let h=B.html(fs.readFileSync(R+'3d/index.html','utf8'),['html.json'],'3d').replace('src="js/three','src="../../3d/js/three');put('3d/index.html',h);
h=B.html(fs.readFileSync(R+'vr/index.html','utf8'),['html.json'],'vr').replace('src="../3d/js/three','src="../../3d/js/three');put('vr/index.html',h);
console.log(B.W.join('\n'));
B.W.length=0;
const lang=(s,fi)=>s.replace(/<nav class="kieli"[\s\S]*?<\/nav>/g,`<nav class="kieli" aria-label="Kieli – Language"><a href="${fi}" lang="fi" hreflang="fi" onclick="try{localStorage.setItem('kieli','fi')}catch(e){}">Suomi</a><b lang="en">English</b></nav>`);
const J=R+'js/',L=d=>fs.readdirSync(J+d).filter(f=>f.endsWith('.js')).map(f=>d+f);for(const f of[...L(''),...L('minigames/'),...L('areas/')])put('js/'+f,B.js(fs.readFileSync(J+f,'utf8'),(f.startsWith('areas/')?'a_':'')+f.split('/').pop(),1));
put('2d.html',lang(B.html(fs.readFileSync(R+'2d.html','utf8'),['html2d.json'],'2d'),'../2d.html'));
let r=lang(B.html(fs.readFileSync(R+'index.html','utf8'),['htmlroot.json'],'root'),'../').replace(/<script>\/\* kielivalinta[\s\S]*?<\/script>\n/,'').replace('hreflang="en" href="https://pattoon-kosket.github.io/en/"','hreflang="fi" href="https://pattoon-kosket.github.io/"');put('index.html',r);
for(const[f,b]of[['3d/index.html','../../3d/'],['vr/index.html','../../vr/']])put(f,lang(fs.readFileSync(B.O+f,'utf8'),b));
console.log('--- 2D\n'+B.W.join('\n'));
{const c=require('crypto'),g=d=>fs.readdirSync(B.O+d).filter(f=>f.endsWith('.js')).sort().map(f=>fs.readFileSync(B.O+d+f)),h=c.createHash('sha1');for(const b of g('3d/js/'))h.update(b);const v=h.digest('hex').slice(0,8),w=c.createHash('sha1').update(fs.readFileSync(B.O+'vr/vr.js')).digest('hex').slice(0,8);for(const f of['3d/index.html','vr/index.html']){let s=fs.readFileSync(B.O+f,'utf8').replace(/(3d\/js|"js)\/((?!three)[a-z]+)\.js\?v=[0-9a-f]{8}/g,`$1/$2.js?v=${v}`).replace(/vr\.js\?v=[0-9a-f]{8}/,'vr.js?v='+w);fs.writeFileSync(B.O+f,s);}console.log('en versio',v,w);}
