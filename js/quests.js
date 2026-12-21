'use strict';
/* Tehtävät, NPC:t, esineet ja dialogien sisältö */

/* ---------------- Tehtävät ---------------- */
function objective(){
  const f=S.f;
  // kunnalla voi olla oma tehtävänsä, kun pelaaja on siellä
  if(AREA&&AREA.objective){const o=AREA.objective();if(o)return o;}
  if(f.damDown)return{t:'Pato on purettu! Tutki vapaata Jukovettä.',g:null};
  if(!f.intro&&!f.verkkoQuest&&!f.verkko)return{t:S.hero==='munkki'?'Puhu Valumon igumenille':'Puhu Tuikkulan igumenialle',g:S.hero==='munkki'?'igumeni':'igumenia'};
  if(!f.airot){
    if(f.verkko)return{t:'Vie verkko kalastaja Eerolle Pattoon laiturille',g:'eero'};
    if(f.verkkoQuest)return{t:'Etsi Eeron verkko läntiseltä hiekkarannalta',g:'verkko'};
    return{t:'Etsi kalastaja Eero Pattoon laiturilta',g:'eero'};
  }
  if(!f.kartta&&!f.tutkimus)return{t:talvella()?'Kävele jään yli erakon saarelle. Astu jäälle laiturilta.':'Soua erakon saarelle. Astu veteen laiturilta.',g:'erakko'};
  if(!f.tutkimus)return{t:'Vie uittokartta biologi Sannalle padon alapuolelle',g:'sanna'};
  if(!f.kierros&&!f.adressi&&!f.lupa)return{t:'Vie tutkimus kunnanjohtajalle kunnantalolle',g:'johtaja'};
  if(!f.lupa){
    // kuntakierros: käännä Pieleksa, todista kalatie turhaksi ja voita väittely
    if(!S.turned.pieleksa)return{t:'Matkusta maakuntabussilla Pieleksaan',g:'bussi'};
    const r=raunoObjective();if(r)return r;   // Raju-Rauno ja dynamiitti (js/rauno.js)
    if(!hasCard('tiedote'))return{t:'Toimitusjohtaja Osinkonen odottaa voimalaitoksella',g:'osinkonen'};
    return{t:'Haasta PKV:n hallitus väittelyyn. Puhu Osinkoselle.',g:'osinkonen'};
  }
  if(!f.tyokalut)return f.rockMoved?{t:'Hae työkalut vanhasta varastosta',g:'arkku'}:{t:'Hae työkalut varastosta Valumon eteläpuolelta. Tie on tukossa!',g:'rock'};
  return{t:'Vie lupa ja työkalut voimalaitoksen insinöörille',g:'insinoori'};
}

function inventory(){
  const f=S.f,i=[];
  if(f.verkko&&!f.airot)i.push('🥅');
  if(f.airot)i.push(talvella()?'🧊':'🛶');
  if(f.kartta&&!f.tutkimus)i.push('🗺️');
  if(f.tutkimus&&!f.adressi&&!f.kierros)i.push('📄');
  if(f.adressi&&!f.lupa)i.push('📜');
  if(f.lupa&&!f.damDown)i.push('📋');
  if(f.tyokalut&&!f.damDown)i.push('🔨');
  if(f.myllykirje)i.push('✉️');
  if(f.perho)i.push('🪰');
  if(S.cards.length)i.push(`🃏${S.cards.length}`);
  return i.join('');
}

/* ---------------- NPC:t ja dialogit ---------------- */
function hn(){return HERO().name;}
function sign(id,lines){
  const f=S.f;
  if(!f.adressi||f.lupa)return false;
  if(S.names.includes(id)){say(NAMES[id],['Nimeni on jo listalla. Onnea matkaan!']);return true;}
  say(NAMES[id],lines,()=>{S.names.push(id);toast(`📜 Nimi adressiin (${S.names.length}/3) · ${addSupport(2)}`);});
  return true;
}
const NAMES={igumeni:'Igumeni Sergei',igumenia:'Igumenia Marina',eero:'Kalastaja Eero',erakko:'Erakko Suni',sanna:'Biologi Sanna',johtaja:'Kunnanjohtaja Lehtonen',hilja:'Hilja-mummo',matti:'Mökkiläinen Matti',aino:'Retkeilijä Aino',metsuri:'Metsuri Ville',insinoori:'Insinööri Kaarina',turisti:'Kalastusmatkailija'};

function abbotTalk(id){
  const f=S.f, own=(id==='igumeni')===(S.hero==='munkki');
  if(!f.intro&&!f.verkkoQuest){
    say(NAMES[id],[
      own?`Rauha kanssasi, ${hn()}. Sinua minä odotinkin.`:`Rauha kanssasi, ${hn()}. Tervetuloa vieraaksi.`,
      'Pattoon pato on katkaissut järvitaimenen vaellustien. Kalat eivät pääse nousemaan virrasta Jukoveteen kutemaan.',
      'Kunta on valmis harkitsemaan padon purkua, jos joku hoitaa asian alusta loppuun.',
      [hn(),'Minä hoidan sen. Mistä aloitan?'],
      'Aloita Pattoon laiturilta. Kalastaja Eero tuntee nämä vedet paremmin kuin kukaan.',
      'Vielä yksi asia: tällainen hanke maksaa. Perustimme Koskirahaston, ja sitä tarvitaan vielä matkoihin ja koskien kunnostukseen.',
      S.hero==='munkki'
        ?'Valumon tislaamo on luostarin itäpuolella. Valmista viskiä ja viiniä ja myy niitä kyläläisille. Tuikkulan sisarilta voit ostaa tuohuksia ja yrttiteetä.'
        :'Tuikkulan yrttitarha on luostarin itäpuolella. Tee tuohuksia ja yrttiteetä ja myy niitä kyläläisille. Valumon veljiltä voit ostaa viskiä ja viiniä.',
    ],()=>{f.intro=true;toast('🛒 Luostarikauppa on auki!');});
  } else {
    say(NAMES[id],[`Jumala varjelkoon matkaasi. Muista: ${objective().t.toLowerCase()}.`]);
  }
}

// Talvella järvi on jäässä: soutamisen sijaan kuljetaan jäällä (talvi.js asettaa WINTER_ON)
function talvella(){return typeof WINTER_ON!=='undefined'&&WINTER_ON;}
const J_NPCS=[
  {id:'igumeni',talk:()=>abbotTalk('igumeni'),important:()=>!S.f.intro&&!S.f.verkkoQuest&&S.hero==='munkki'},
  {id:'igumenia',talk:()=>abbotTalk('igumenia'),important:()=>!S.f.intro&&!S.f.verkkoQuest&&S.hero==='nunna'},
  {id:'eero',important:()=>!S.f.airot&&(!S.f.verkkoQuest||S.f.verkko),talk:()=>{
    const f=S.f;
    if(f.airot)return say(NAMES.eero,[talvella()?'Hyvää matkaa jäällä! Erakon saari on keskellä selkää, pohjoisessa. Padon luo älä mene, siellä on sulaa.':'Hyvää soutua! Erakon saari on keskellä selkää, pohjoisessa.']);
    if(f.verkko)return say(NAMES.eero,[
      f.verkkoQuest?'Siinähän se on! Kiitos.':'Hei, tuohan on minun verkkoni! Mistä sen löysit?',
      'Patoa purkamaan, sanot? Sitä olen odottanut koko ikäni.',
      talvella()?'Tässä jäänaskalit. Jää kantaa, kolmekymmentä senttiä. Astu laiturin päästä jäälle, niin pääset kävelemään selälle.':'Tässä airot. Vene on laiturissa. Astu laiturin päästä veteen, niin pääset soutamaan.',
      'Jukoveden saarella asuu vanha erakko. Hänellä kuulemma on vanhat uittokartat, joissa näkyy virran alkuperäiset kutupaikat.',
    ],()=>{f.airot=true;f.intro=true;toast(talvella()?'🧊 Sait jäänaskalit! Voit nyt kulkea jäällä.':'🛶 Sait airot! Voit nyt soutaa.');});
    if(!f.verkkoQuest)return say(NAMES.eero,[
      'Päivää! Luostarista tulet, näkyy.',
      [hn(),talvella()?'Tarvitsen jäänaskalit. Aion saada Pattoon padon purettua.':'Tarvitsen venettä. Aion saada Pattoon padon purettua.'],
      talvella()?'Hah! No sitä olen odottanut koko ikäni. Mutta ensin: syysmyrsky vei verkkoni ennen jäitä.':'Hah! No sitä olen odottanut koko ikäni. Mutta ensin: myrsky vei verkkoni.',
      talvella()?'Se ajautui varmaan läntiselle hiekkarannalle, Matin mökin pohjoispuolelle. Tuo se takaisin, niin lainaan naskalini.':'Se ajautui varmaan läntiselle hiekkarannalle, Matin mökin pohjoispuolelle. Tuo se takaisin, niin lainaan veneeni.',
    ],()=>{f.verkkoQuest=true;f.intro=true;});
    say(NAMES.eero,[talvella()?'Verkko on läntisellä rannalla, lumen alla. Ei se itsestään takaisin tule.':'Verkko on läntisellä rannalla. Ei se itsestään takaisin ui.']);
  }},
  {id:'erakko',important:()=>S.f.airot&&!S.f.kartta&&!S.f.tutkimus,talk:()=>{
    const f=S.f;
    if(f.kartta||f.tutkimus)return say(NAMES.erakko,['Virta muistaa kyllä tiensä, kun sille annetaan tilaa.']);
    say(NAMES.erakko,[
      talvella()?'Harvoin tänne kukaan tulee, talvella vielä harvemmin. Istu hetkeksi, tee on kuumaa.':'Harvoin tänne kukaan soutaa. Istu hetkeksi.',
      'Padon purku, sanot? Minä muistan virran ennen patoa. Koski kuohui, ja taimenet hyppivät kuin hopea.',
      'Ota tämä vanha uittokartta. Siihen on merkitty virran kivikot ja kutusoraikot.',
      'Vie se biologille. Paperit puhuvat kunnalle paremmin kuin vanhan miehen muistot.',
    ],()=>{f.kartta=true;toast('🗺️ Sait vanhan uittokartan');});
  }},
  {id:'sanna',important:()=>S.f.kartta&&!S.f.tutkimus,talk:()=>{
    const f=S.f;
    if(f.tutkimus)return say(NAMES.sanna,['Vie tutkimus kunnanjohtajalle. Kunnantalo on Heinälahden keskustassa, tien varressa.']);
    if(f.kartta)return say(NAMES.sanna,[
      'Uittokartta! Tässä näkyvät juuri ne soraikot, joita olen etsinyt.',
      'Nyt voin osoittaa, että virrassa on hyvät kutualueet, kunhan kala pääsee nousemaan.',
      'Tässä on valmis tutkimusraportti. Vie se kunnanjohtajalle.',
      'Ota myös nämä faktakortit. Taimen on erittäin uhanalainen, ja Pattoon voimala tuottaa reilusti alle 0,1 prosenttia Suomen sähköstä. Niistä voi olla hyötyä väittelyissä.',
    ],()=>{f.tutkimus=true;giveCard('taimen',true);giveCard('teho',true);toast('📄 Sait tutkimusraportin ja 2 faktakorttia');setTimeout(()=>showPaper('act1',busNews),900);});
    say(NAMES.sanna,[
      'Tutkin padon alapuolista virtaa. Taimenia olisi, mutta ne eivät pääse ylävirtaan.',
      'Jos löytäisin vanhoja karttoja virran alkuperäisestä uomasta, saisin tutkimukseni valmiiksi.',
    ]);
  }},
  {id:'johtaja',important:()=>S.f.tutkimus&&!S.f.kierros&&!S.f.adressi&&!S.f.lupa,talk:()=>{
    const f=S.f;
    if(f.lupa)return say(NAMES.johtaja,['Lupa on myönnetty. Voimalaitoksen insinööri odottaa sinua.']);
    if(f.kierros)return say(NAMES.johtaja,[S.turned.pieleksa?'Pieleksa kääntyi! Nyt PKV:n hallituksen on pakko kuunnella. Osinkonen pyörii voimalalla.':'Maakuntabussi lähtee Pattoon pysäkiltä. Aloita Pieleksasta.']);
    if(f.adressi&&S.names.length>=3)return say(NAMES.johtaja,[
      'Kolme nimeä, kaikki paikallisia. Hienoa!',
      'Valtuusto hyväksyi purun yksimielisesti. Tässä on purkulupa.',
      'Tarvitset vielä työkalut. Valumon eteläpuolella on vanha varasto, jossa pitäisi olla sorkkarautoja ja moukari.',
    ],()=>{f.lupa=true;toast(`📋 Sait purkuluvan! · ${addSupport(3)}`);});
    if(f.adressi)return say(NAMES.johtaja,[`Adressissa on ${S.names.length}/3 nimeä. Kysy Hilja-mummolta, Matilta mökiltään ja retkeilijä Ainolta pikkusaarelta.`]);
    if(f.tutkimus)return say(NAMES.johtaja,[
      'Tutkimusraportti… Hmm. Vaikuttavaa.',
      'Mutta pato ei ole kunnan. Sen omistaa Pihi-Karjalan Voima, ja yhtiön omistavat maakunnan kunnat.',
      'Kunnat pelkäävät menettävänsä osinkonsa, joten yhtiön hallitus ei suostu kauppaan.',
      'Kierrä kunnat maakuntabussilla ja käännä ne puolellesi. Aloita Pieleksasta, siellä osingoista puhutaan eniten.',
    ],()=>{f.kierros=true;toast('🚌 Kuntakierros alkaa!');});
    say(NAMES.johtaja,['Padon purku? Ei se noin vain käy. Tarvitsen tutkimustietoa, ennen kuin vien asian valtuustolle.']);
  }},
  {id:'hilja',important:()=>S.f.adressi&&!S.f.lupa&&!S.names.includes('hilja'),talk:()=>{
    if(sign('hilja',['Taimen takaisin Jukoveteen? Totta kai minä allekirjoitan!','Isäni kalasti Pattoon koskilla ennen patoa. Hän olisi ylpeä.']))return;
    sellTalk('hilja');
  }},
  {id:'matti',important:()=>S.f.adressi&&!S.f.lupa&&!S.names.includes('matti'),talk:()=>{
    const lines=S.hero==='nunna'
      ?['Hmm, muuttuuko rantaviivani?',[hn(),'Vain vähän. Ja kesäiltaisin näet taimenten hyppivän.'],'No… kun sisar noin kauniisti sanoo. Laita nimeni listaan.']
      :['Hmm, muuttuuko rantaviivani?',[hn(),'Vain vähän. Tuon sinulle luostarin leipää, kun asia on hoidettu.'],'Luostarin leipää? No sillä hinnalla. Laita nimeni listaan.'];
    if(sign('matti',lines))return;
    sellTalk('matti');
  }},
  {id:'aino',important:()=>S.f.adressi&&!S.f.lupa&&!S.names.includes('aino'),talk:()=>{
    if(sign('aino',['Melon Heinälahden reitin joka kesä. Vapaasti virtaava koski olisi upea!','Annan nimeni mielelläni.']))return;
    sellTalk('aino');
  }},
  {id:'turisti',important:()=>false,talk:()=>sellTalk('turisti')},
  {id:'metsuri',important:()=>!S.f.rockMoved&&S.f.lupa,talk:()=>{
    const f=S.f;
    if(f.rockMoved)return say(NAMES.metsuri,['Tie on auki. Varasto on vanha, mutta työkalut ovat kunnossa.']);
    if(S.hero==='nunna')return say(NAMES.metsuri,[
      'Kivi tiellä? Se vieri rinteeltä viime syksynä.',
      [hn(),'Voisitko auttaa? Tarvitsen varaston työkaluja padon purkuun.'],
      'Padon purkuun? No kun sisar noin kauniisti pyytää, kyllä minä sen siirrän.',
      '*Ville vipuaa kiven rautakangella metsän puolelle.*',
    ],()=>{openRock();});
    say(NAMES.metsuri,[
      'Kivi tiellä? Se vieri rinteeltä viime syksynä.',
      'Minun selkäni ei enää kestä. Mutta sinähän olet roteva mies, veli. Vieritä se itse.',
    ]);
  }},
  {id:'insinoori',important:()=>S.f.lupa&&S.f.tyokalut&&!S.f.damDown,talk:()=>{
    const f=S.f;
    if(f.damDown)return say(NAMES.insinoori,['Kuuletko? Tuo on vapaan virran ääni.']);
    if(f.lupa&&f.tyokalut)return say(NAMES.insinoori,[
      'Purkulupa ja työkalut. Kaikki kunnossa!',
      'Koneet on jo pysäytetty. Aloitetaan!',
    ],startDamRemoval);
    if(f.lupa)return say(NAMES.insinoori,['Lupa on kunnossa, mutta tarvitsemme työkalut. Hae ne vanhasta varastosta.']);
    say(NAMES.insinoori,['Tämä pato on seissyt täällä vuosikymmeniä. Ilman yhtiön hallituksen päätöstä en voi tehdä mitään.']);
  }},
];
J_NPCS.forEach(n=>{n.look=LOOKS[n.id];n.dir='down';});

const J_ITEMS=[
  {id:'verkko',active:()=>!S.f.verkko,pick:()=>{S.f.verkko=true;toast('🥅 Löysit kalastusverkon!');}},
  {id:'arkku',active:()=>!S.f.tyokalut,pick:()=>{S.f.tyokalut=true;toast('🔨 Löysit sorkkaraudan ja moukarin!');}},
];

function openRock(){S.f.rockMoved=true;world[SPOTS.rock[1]][SPOTS.rock[0]]=RO;burst((SPOTS.rock[0]+.5)*T,(SPOTS.rock[1]+.5)*T,'#8a8a90',14);save();updateHud();}
function rockTalk(){
  if(S.hero==='munkki')say(hn(),['*Hyh!* Paavali nojaa kiveen koko painollaan…','Kivi vierähtää metsään. Tie on auki!'],openRock);
  else say(hn(),['Kivi on aivan liian painava minulle. Ehkä lähistön metsuri osaisi auttaa?']);
}

function startDamRemoval(){sfx.crash();S.f.damDown=true;damAnim={t:0,done:0};save();updateHud();}
function applyWorldState(){
  if(S.f.rockMoved)world[SPOTS.rock[1]][SPOTS.rock[0]]=RO;
  if(S.f.damDown)world.damOrig.forEach(([x,y,o])=>world[y][x]=o);
}

AREAS.jukonen={id:'jukonen',name:'Pattoo',w:64,h:48,build:buildJukonen,
  buildings:J_BUILDINGS,spots:J_SPOTS,npcs:J_NPCS,items:J_ITEMS,stations:J_STATIONS,apply:applyWorldState};
