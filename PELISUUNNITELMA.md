# Pattoon kosket – pelisuunnitelma

Tämä tiedosto kokoaa suunnitellut lisäykset, joita ei ole vielä koodattu. Nimet ovat samat kuin pelin
koodissa: Valumon munkit, Tuikkulan nunnat, Jukovesi, Pattoo, Pihi-Karjalan Voima Oy, Apilapuolue,
Karjalan Kaiku, Ilottomantsi, Nurinmes ja muut maakunnan kunnat.

Kaikki henkilöt, yhtiöt, puolueet ja paikat ovat kuvitteellisia.

---

## 1. Kosketusohjaus ja pikasiirtyminen

> **Tila: toteutettu** (`js/travel.js`). Linja-autona toimii nykyinen maakuntabussi; linjan oma nimi päätetään myöhemmin.

### Napauta ja liiku
- Napautus kartalla: hahmo kävelee paikkaan ja väistää esteet reitinhaulla (A*).
- Napautus henkilöön tai esineeseen: hahmo kävelee viereen ja toimii automaattisesti (puhuu, poimii, käyttää).
- Napautus tehtäväruutuun: hahmo lähtee kävelemään kohti nykyistä tavoitetta.
- Nuolinäppäimet, WASD ja ruudun ohjainnapit jäävät vaihtoehdoksi.

### Pikasiirtyminen
- Karttanappi näytön kulmassa. Kartalla näkyvät paikat, joissa pelaaja on jo käynyt, ja niitä voi napauttaa.
  Paikka aukeaa vasta, kun siellä on käyty.
- **Munkki (Valumo): "Rukouspolku".** Luostarin kellot soivat, ja munkki ilmestyy kohteeseen.
- **Nunna (Tuikkula): "Tuohuksen valo".** Savuefekti, ja nunna ilmestyy paikkaan, jossa hän on sytyttänyt tuohuksen.
- **Kaikille: paikallinen linja-auto kuntiin.** Linjan nimi mukailee Pihi-Karjalan Voima Oy:n nimeä (lopullinen nimi
  päätetään erikseen). Auto kulkee kerran päivässä ja on aina myöhässä. Rakennetaan nykyisten bussimatkojen
  (`js/map.js`) päälle.

## 2. Ylipaimen ja myllykirje

> **Tila: toteutettu** (`js/ylipaimen.js`). Ylipaimen seisoo Pieleksan torilla. Myllykirjeen antaa Pieleksan valtuuston puheenjohtaja, kun kunta on kääntynyt. Kirjeen voi lukea uudelleen ✉️-kuvakkeesta.

- **Ylipaimen** on Apilapuolueen kansanedustaja, kotoisin Ilottomantsista. Hän esittelee itsensä aina:
  "kansanedustaja Ylipaimen, Ilottomantsista".
- Vitsi: Ilottomantsin valtuusto "ei ota kantaa", mutta sen oma kansanedustaja lähettää myllykirjeitä muiden
  kuntien puoluetovereille.
- **Myllykirje** on luettava esine: pergamenttiruutu, kolmiapilaleima ja parodiateksti:
  > "Rakkaat apilaveljet ja -sisaret. Te päätätte omasta päästänne, kunhan päätätte niin kuin tässä lukee."
  >
  > – Ylipaimen, kansanedustaja

  Oikeaa kirjettä ei lainata.
- Myllykirje on loppuväittelyn (`js/minigames/vaittely.js`) vahvin vastakortti argumenttiin
  "Meitä painostetaan!": **"Kuka tässä painosti ketä?"**
- Karjalan Kaiun etusivu näytöksen 2 jälkeen: **"Paimenkirje paljastui – lauma eksyi"**.
- **Linja:** Ylipaimenen teot perustuvat julkisesti uutisoituun (kirje, kantelu), ja niitä liioitellaan selvästi
  vitsiksi. Uusia tekoja, jotka voisi luulla todeksi, ei keksitä.

## 3. Mökkiläiset

> **Tila: toteutettu** (`js/mokkilaiset.js`). Putilla ja Saapolla on omat saaret, ja Joutsenella on lampi kaakossa. Saappo ja Jussi Ulappa liikkuvat välillä veneellä järvellä. Jussin ensimmäinen taimen jää koskijuhliin (epilogi).

Sivurooleja, kaikki padon purun puolella. Mökit ovat Jukoveden rannoilla.

- Mökkiläinen vilkuttaa ohi kulkevalle tai soutavalle munkille tai nunnalle, ja puhekupla tervehtii.
  Tervehdys on eri munkille ja nunnalle, savolais-karjalaista murretta.
- Napautus: lyhyt repliikki, joka muuttuu juonen edetessä.
- Valinnainen saavutus **"Kylän tuttu"**: kaikilta kymmeneltä on saatu vilkutus (10/10).

| Mökkiläinen | Kuvaus |
|---|---|
| Putti | Saarimökki avomiehen kanssa. |
| Saappo Hullonen | Pikkusaaren pikkumökki. Kalastaa ja ajelee paljon veneellä, joten hänet tavataan myös järvellä. |
| Huiska | Verkkokalastaja, vihreä vene. |
| Joutsen | Lammen rantamökki. Soittaa sähkökitaraa, ja riffi kuuluu. |
| Savolainen | Metsästää lintuja pystykorvan kanssa ja kalastaa. |
| Marski | Mökkeilee joka viikonloppu. Kiivas padon purun puolustaja, lipputangossa "VAPAAT KOSKET" -banderolli. |
| Luhuvaiset | Pariskunta, sukeltavat ja kalastavat. |
| Jussi Ulappa | Eläkeläinen. Tekee metsähommia (moottorisaha ja halkopino pihalla) ja uistelee hitaasti järvellä. Tervehdys: "Päevee! Taimenta en oo uistimeen saanu vuosikymmeniin, mutta kun pato lähtee…" Koskijuhlissa hän uistelee koskien alapuolella ja saa ensimmäisen taimenen. |
| Tikari | Tavallinen ystävällinen mökkiläinen. |
| Outilainen | Tavallinen ystävällinen mökkiläinen. |

## 4. Sää

> **Tila: toteutettu** (`js/weather.js`). Sääkuvake on oikeassa yläkulmassa. Ukkosen faktakortti "Huoltovarmuus?" kelpaa myös väittelyn huoltovarmuuskierrokselle. Mökkiläisillä on omia sääkommentteja. Koskijuhlien aurinko kytketään epilogissa (`weatherForce`).

Sää vaihtuu muutaman minuutin välein.

| Sää | Vaikutus |
|---|---|
| Aurinko | Mökkiläiset ovat laitureilla, Joutsen soittaa. |
| Sade | Kalat syövät, Huiska ja Saappo ovat innoissaan. |
| Sumu | Soutaessa eksyy helposti. Nunnan tuohus näyttää tien. |
| Tuuli | Soutu hidastuu, ja myllykirjeet voivat lentää tuulessa. |
| Ukkonen | Salama katkaisee Pattoon voimalan sähköt, eikä mitään tapahdu. Faktakortti "Huoltovarmuus?". |
| Ilta-aurinko | Saunat lämpiävät, piipuista nousee savua. |

Koskijuhlissa on aina aurinko.

## 5. Valumon viski on aina single malt

> **Tila: toteutettu** (`js/shop.js`). Pattoon Kohina korvaa entisen Valumon viskin. Koskenkuohu 12 v haetaan kellarista pullo kerrallaan. Patokellari on myynnissä padon purun jälkeen, 12 numeroitua pulloa. Raju-Raunon nukuttaminen on toteutettu (`js/rauno.js`).

Kaikkien pullojen etuliite on Valumo.

- **Valumon Single Malt – Pattoon Kohina**: perusviski (nykyinen kaupan "Valumon viski", `js/shop.js`).
- **Valumon Single Malt – Koskenkuohu 12 v**: juhlapullo tärkeisiin maistajaisiin, muun muassa Raju-Raunon
  nukuttamiseen.
- **Valumon Single Malt – Patokellari**: rajoitettu erä padon purun kunniaksi.

Veli Paavalin repliikki: **"Single malt, veljeni. Ei mikään sekoitus."**

## 5b. Raju-Rauno

> **Tila: toteutettu** (`js/rauno.js`).

- Kun Pieleksa on kääntynyt, Raju-Rauno ilmestyy padolle dynamiittilaatikon kanssa. Hän aikoo räjäyttää padon, koska kokoukset ja kirjeet kestävät hänen mielestään liian kauan.
- Räjähdys tappaisi taimenet ja kaataisi koko hankkeen, joten munkit estävät sen viskillä.
- Munkki hakee Valumon kellarista Koskenkuohu 12 v:n ja järjestää maistajaiset. Nunna hakee avuksi Valumon veli Ilarionin, joka tuo juhlapullon.
- Rauno nukahtaa dynamiittilaatikon päälle, ja insinööri vie dynamiitit turvaan. Kannatus nousee 3 prosenttiyksikköä.
- Karjalan Kaiun näytöksen 2 etusivulla on juttu "Räjähdys vältettiin maistajaisilla".

## 5c. Perhokalastaja Kakkarainen

> **Tila: toteutettu** (`js/kakkarainen.js`).

- Kakkarainen myy itse sitomiaan huippuperhoja kojusta Koskikylässä. Koju on myös pikamatkan kohde.
- Kojulle jonottaa ostajia ulkomailta asti: Norjasta, Japanista, Montanasta, Saksasta, Skotlannista, Islannista, Ranskasta ja Uudesta-Seelannista. Jono pitenee, kun pato on purettu ja kun epilogissa on kulunut 3 vuotta.
- Jonon kärki saa perhonsa, kiittää omalla kielellään ja menee jonon perälle ostamaan toisen.
- Jonottajien kanssa voi jutella. He puhuvat omaa kieltään, ja repliikin perässä on suomennos.
- Koskien puolustajan ei tarvitse jonottaa: Kakkarainen antaa sankarille Koskikeiju-perhon (🪰, kannatus +1 %).

## 5d. Mehiläisvaha ja Hemmo Piirakan linko

> **Tila: toteutettu** (`js/vaha.js`).

- Tuikkulan tuohuksiin tarvitaan mehiläisvahaa. Kun tuohuksia valmistetaan (nunna) tai ostetaan (munkki), käy satunnaisesti jompikumpi:
  - **Normaalisti** (noin 60 %): tuohuksia saa heti.
  - **Vaha loppu** (noin 25 %): sisaret linkoavat vahaa poltettujen tuohusten jämistä. Tuohuksia saa noin 40 sekunnin päästä.
  - **Vaha loppu ja linko rikki** (noin 15 %): sisaret soittavat koneen keksijä Hemmo Piirakalle. Korjaus kestää noin 60 sekuntia ja sen jälkeen linkous noin 40 sekuntia.
- Kun vaha on loppu, tuohuksia ei voi valmistaa eikä ostaa, joten oma varasto ehtyy myynnin myötä.
- Uuden vahan jälkeen ensimmäinen erä onnistuu aina, ja aivan ensimmäinen tuohuserä onnistuu aina.
- Linko seisoo yrttitarhan vieressä. Linkouksen aikana kampi pyörii ja vahaa valuu ämpäriin. Rikkinäisestä lingosta nousee savua.
- Hemmo Piirakka on paikalla korjauksen ajan, ja hänen kanssaan voi jutella. Kupla lingon yllä kertoo, kauanko odotus kestää.
- Viive kulkee peliajassa, joten se kuluu myös, kun pelaaja on muualla.

## 5e. Talvi ja joulu

> **Tila: toteutettu** (`js/talvi.js`).

- Vuodenaika tulee laitteen päivämäärästä: joulu-, tammi- ja helmikuussa on talvi. Valikosta (☰) voi valita
  käsin automaattisen vuodenajan, talven, joulun tai kesän.
- Talvella maassa, katoilla ja puissa on lunta, ja räystäillä roikkuu jääpuikkoja. Jukovesi on jäässä,
  mutta padon kohta ja kosket sen alapuolella pysyvät sulana. Sateella sataa lunta, ja muutenkin leijailee
  kevyttä lumisadetta. Pakkaspäivänä lumi kimaltelee.
- Kaikki talven sisältö liittyy talvikalastukseen:
  - Jäällä istuu kuusi pilkkijää kairanreikiensä äärellä, ja välillä joku saa ahvenen, kiisken tai särjen.
    Padon purkamisen jälkeen pilkkiin voi tulla myös taimen. Rannan lähellä istuville voi jutella.
  - Mökkiläisillä on talvirepliikit pilkkimisestä. Saappo on vaihtanut veneen moottorikelkkaan, ja veneet ovat talviteloilla.
  - Kakkarainen sitoo talvella perhoja ensi kesäksi sekä pilkkejä ja morreja. Kyltissä lukee PERHOT · PILKIT, ja kojun vieressä on jääkaira ja pilkkivapa. Jonottajat puhuvat pakkasesta, eikä skotlantilainen valita talvella mäkäristä.
  - Sääilmoitukset kertovat pilkkijöistä: lumisateella ahvenet syövät.
- Joulukuussa joulupukki lentää poronsa kanssa taivaan poikki noin puolen minuutin välein, ja kulkuset kilisevät.
  Pilkkijöillä ja mökkiläisillä on jouluisia repliikkejä.
- Luhuvaiset jääsukeltavat. Toinen sukeltaa avannosta jään alle, ja toinen pitää rannalla turvaköydestä kiinni. Avannosta nousee kuplia, ja sukeltaja nousee pintaan ja kiipeää ylös.
- Tubettaja Etsijä Man ui Luhuvaisten lahden uintiavannossa ja kuvaa videota jalustalla olevalla puhelimella. Hän pulahtaa välillä pinnan alle ja puhuu kameralle ("Moikka kaikki!", "Brrr!").
  Kun hänen kanssaan puhuu, voi tervehtiä kameralle. Ensimmäisellä kerralla pelaaja pääsee videolle sanomaan "Vapaat kosket!" (+1 kannatus). (js/etsija.js)
- Kesä/talvi-nappi yläkulmassa (🌻 kesä, ❄️ talvi, 🎄 joulu) vaihtaa kesän ja talven välillä. Oletuksena vuodenaika määräytyy päivämäärän mukaan, ja kun valinta osuu taas päivämäärän mukaiseen vuodenaikaan, peli palaa automaattiseen tilaan.
  Alkuruudulla ja valikossa vuodenaikanappi kiertää: automaattinen, talvi, joulu ja kesä.
- Joulun aikaan Joutsen soittaa Kulkusia (Jingle Bells, 1857, tekijänoikeudeton) kovana joulurockina (js/joulurock.js):
  - Kappaleessa on rajumpi särö, palm mute -voimasoinnut, rummut (bassorumpu, virveli, hi-hat, symbaali ja fillit) ja kulkuset. Tempo on noin 154 iskua minuutissa.
  - Joutsen laulaa englanniksi mikrofonitelineeseen. Laulu tehdään formanttisyntetisaattorilla, ja alkuperäiset sanat näkyvät puhekuplassa tahdissa.
  - 24 tahdin kierto: kertosäe lauletaan kahdesti, sitten tulee 8 tahdin soolo, jonka Joutsen soittaa kitara niskan takana (YEAH!). Kitarasta lentää kipinöitä, ja Joutsen pomppii tahdissa.
- Talvella kukaan ei puhu soutamisesta tai veneistä. Eero antaa airojen sijaan jäänaskalit (🧊), ja tehtävä on kävellä jään yli erakon saarelle.
  Erakko Suni, mökkiläisten tervehdykset ja juonirepliikit sekä sääkommentit on vaihdettu talveen sopiviksi: jäätä, kelkkaa, pilkkiä ja avantoa.

## 6. Epilogi: "Vuodet kuluvat"

> **Tila: toteutettu** (`js/epilogi.js`). Koskijuhlat alkavat heti padon purun jälkeen. Aikahypyt käynnistyvät oman luostarin johtajalta. Vuonna 1 koskien yli tulee silta, ja vuosina 3 ja 5 pohjoisrannalle nousee koskikylä. Padon purkupäivän lehden otsikko on nyt "Pato on purettu – taimen nousee taas Jukoveteen", ja otsikko "Kosket vapaina – kukaan ei muista vastustaneensa" siirtyi viiden vuoden lehteen. Maakunnan kassan luvut ovat pelin omia, kuvitteellisia lukuja.

### Aikahypyt
Padon purun jälkeen aika hyppää eteenpäin, ja kartta muuttuu.

- **1 vuosi:** kosket kuohuvat, ensimmäiset taimenet, melojat.
- **3 vuotta:** kalastusmatkailijat, kanoottivuokraamo, kahvila.
- **5 vuotta:** majatalo, koskikeskus, festivaalit, Valumon viskibaari, Tuikkulan yrttipuoti ja kynttiläpaja.

### Maakunnan kassa
- Mittarissa eurot juoksevat: kalastusluvat, majoitus, ruoka, tuohukset.
- Rinnalla on viiva "Pihi-Karjalan Voima Oy:n osinko kunnille", joka ei liiku.
- Huipennuksessa matkailutulot ohittavat menetetyt osingot.
- Rahaa kilahtaa myös vastustaneille kunnille.

### "Kaikki olivat aina puolesta" -jälkinäytös
- Ylipaimen leikkaa koskijuhlien nauhan: "Olen aina ollut koskien puolella." Tuuli lennättää hänen vanhan
  myllykirjeensä ilmaan.
- Nurinmesin valtuusto vaatii osuutta turistituloista.
- Ilottomantsi: "Kannatamme jo päätettyjä asioita."
- Pihi-Karjalan Voima Oy mainostaa olevansa "koskien ystävä".
- Karjalan Kaiku: **"Kosket vapaina – kukaan ei muista vastustaneensa."**

### Koskijuhlat
- Joutsen soittaa sähkökitaraa.
- Marski heiluttaa banderollia.
- Luhuvaiset sukeltavat koskeen.
- Saappo ajaa veneellä kunniakierroksen.
- Jussi Ulappa saa ensimmäisen taimenen uistimeen.
- Savolaisen pystykorva haukkuu hyppiville taimenille kuin metsolle.

### Valinnainen sivutehtävä
Pelaaja voi perustaa koskikylään yrityksen: kalastusopas, koskivene tai luostarin majatalo.

### Loppuruutu
Pelaajan "perintö": kaloja, turisteja, työpaikkoja ja euroja maakunnalle.
