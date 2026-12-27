# Pattoon kosket

Satiirinen seikkailupeli selaimessa, 2D- ja 3D-versiona. Valumon munkit ja Tuikkulan nunnat yrittävät vapauttaa
Jukoveden Pattoon kosket. Vastassa ovat ahne sähköyhtiö, Apilapuolue ja nurkkakuntaiset
kunnanvaltuustot.

**Pelaa:** https://pattoon-kosket.github.io/

Etusivulla (`index.html`) valitaan peli. Pelit ovat erillisiä, ja kummallakin on oma tallennus.

- **2D-peli:** `2d.html`, `css/` ja `js/`
- **3D-peli:** `3d/` (Three.js r160, MIT-lisenssi, mukana tiedostossa `3d/js/three.min.js`)
- **VR-peli:** `vr/` Quest-lasien selaimelle, osoite https://pattoon-kosket.github.io/vr/. Osat 1–3: tarinan alusta Pieleksan valtuuston kokoukseen sekä padon murtaminen. Käyttää 3D-pelin tiedostoja (`3d/js/`) ja omaa tallennusta.

Kaikki pelin henkilöt, yhtiöt, puolueet ja paikat ovat kuvitteellisia. Yhtäläisyydet todellisuuden
kanssa ovat sattumaa.

## 2D-pelin ohjaus

- **Napauta ja liiku:** napauta paikkaa, niin hahmo kävelee sinne. Napauta henkilöä tai esinettä, niin hahmo
  menee viereen ja toimii. Tehtäväruudun napautus vie kohti tavoitetta.
- **Pikasiirtyminen:** 🗺️-nappi avaa kartan, jossa käydyt paikat ovat napautettavina. Munkki kulkee
  Rukouspolkua, nunna Tuohuksen valolla.
- **Tietokone:** myös nuolinäppäimet tai WASD liikkuu, välilyönti tai E toimii.
- **Puhelin:** myös ruudun ohjainnapit.

Peli on tavallisia HTML-, CSS- ja JavaScript-tiedostoja. Grafiikka piirretään koodilla.

## 3D-pelin ohjaus

- **Puhelin ja tabletti:** vasen puoli ruudusta liikuttaa, oikea puoli kääntää kameraa. Oranssi nappi puhuu ja toimii.
- **Tietokone:** WASD tai nuolet liikuttavat, hiirellä vetämällä kamera kääntyy.
- **Kartta** näyttää seuraavan kohteen ja vie paikkoihin, joissa olet jo käynyt.
