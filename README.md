# Keuzerooster website

Dit is een versie om zelf te downloaden en aan te passen van het keuzerooster die te vinden is op [https://jmlu.tekar.dev/keuze](https://jmlu.tekar.dev/keuze). Je zal zelf alle gegeven in moeten voeren om een werkend keuzerooster te krijgen.

## Gebruik

### Als één bestand

Het bestand `singleFile.html` is een bestand met alles erin voor een keuzerooster. Hierdoor kan je dit `html`-bestand in een browser openen om gelijk een werkende versie van het keuzerooster te krijgen. Doordat alles in één bestand zit, is het soms lastiger om dingen aan te passen. Er zijn verschillende dingen die je aan kan passen. Deze kan je vinden rond regel nummer `1520`. Hieronder volgt een uitleg van elk deel.

#### Metadata

Hierin wordt informatie opgeslagen zoals het pensum en de versie van het keuzerooster. Ook kan er optioneel een bron toegevoegd worden. De bron kan de URL zijn van een website, of de URI van een lokaal bestand. De metadata komt na `var metadata` en ziet er als volgt uit.
```
pensum: 1,
versie: "v1-2",
bron: "https://example.com"
```

#### Het rooster

Het keuzerooster is onderverdeeld in drie delen: eerste, tweede en extra keuzes. Extra keuzes zijn keuzes waar geen lokaal bij staat, bijvoorbeeld `Bbkoor`, `jalfa` of `Delf`.

De eerste keuzes beginnen na `var eersteKeuzesCSV`. Elke regel stelt één keuze voor. Een keuze ziet er als volgt uit:
```
ma,A1,Ab,ne,1
```
`ma`: de dag van de keuze (`ma`, `wo`, `do` of `vr`);

`A1`: het lokaal van de keuze, zie [lokalen](#lokalen);

`Ab`: afkorting van de docent, zie [medewerkers](#medewerkers);

`ne`: afkorting van het vak, zie [vakken](#vakken);

`1` : eerste (`1`) of tweede (`2`) keuze. Dit moet er altijd bij staan.  

De tweede keuzes met lokalen worden na `var tweedeKeuzesCSV` genoteerd. Een tweede keuze Frans van docent "Bc" op woensdag in A2 ziet er als volgt uit.
```
wo,A2,Bc,fa,2
```

Alle keuzes zonder een lokaal worden na `var extraKeuzesCSV` genoteerd. Een eerste keuze "schaken" op donderdag van de docent "Cd" (die docent Duits is (!) ) ziet er als volgt uit.
```
do,schaken,Cd,du,1
```

#### Medewerkers

Na `var medewerkers` volgt een lijst met alle afkortingen van docenten en naam. **LET OP!** Namen van docenten online zetten is mogelijk illegaal. Het is de verantwoordelijkheid van de gebruiker om alleen namen van docenten te gebruiken wanneer deze niet online gezet worden.

Een medewerkerslijst ziet er als volgt uit. 
```
Ab: "Jan Abcoude",
Bc: "Cornelis Borculo",
Cd: "Hendrik Coevorden",
De: "Peter Deurningen"
```

#### Tabel

Na `var tabel` komt een lijst die de opbouw van de tabel voorstelt. Elk stukje tekst tussen aanhalingstekens stelt één rij in de tabel voor. Een tabel ziet er als volgt uit.
```
["Cd-du", "Bc-fa", "Ab-ne"]
```
Elke rij bestaat hier uit twee delen. Het stuk voor het `-` is de afkorting van de docent, terwijl het stuk na het `-` de afkorting van het vak is. Hierdoor kan één docent meerdere vakken geven. 
Zet voor een mooie tabel de docenten op volgorde van vak, bijvoorbeeld:
```
["Aa-du", "Ab-du", "Ac-du", "Ba-fa", "Bb-fa", "Bc-fa", "Ca-ne", "Cb-ne", "Cc-ne"]
```

#### Vakken

Na `var vakken` volgt een lijst met alle vakken. Hierbij wordt eerst de afkorting gegeven en daarna de volledige naam.
```
du: "Duits",
fa: "Frans",
ne: "Nederlands"
```

### Als losse bestanden

In het mapje `/site/` is de hele website als losse bestanden te vinden. Hierdoor is het makkelijker om dingen aan te passen en vooral om nieuwe functies toe te voegen.

Om zelf een rooster te maken, pas dan de bestanden in het mapje `/site/data/` aan. Voor een uitleg over elk bestand, kijk bij de kopjes onder [als één bestand](#als-één-bestand). Let er hierbij wel op dat je `.json` bestanden geldig blijven. Gebruik bijvoorbeeld `"du": "Duits"` in plaats van `du: "Duits"`.

## Zelf toevoegen

Voel je vrij om zelf dingen aan te passen of toe te voegen.

### Plattegrond aanpassen

In het mapje `/plattegrond/` zie je drie bestanden die elk één verdieping voorstellen. Deze heb ik gebruikt voor het maken van de plattegrond door de coördinaten van de lijnen af te lezen en ze in de `<svg>` in `<div id="movableMap">` te zetten als `path`. Deze bestanden kunnen handig zijn bij het aanpassen van de plattegrond. 

Wanneer je zelf een lokaal toevoegd met een `id`, kan je ook naar dat `id` verwijzen i.p.v. alleen de al bestaande [lokalen](#lokalen). Een lokaal ziet er als volgt uit.
```
<path class="lokaal" id="B1" d="M100,200 ... Z"></path>
```

## Lokalen

Hier volgt een lijst van de mogelijke lokalen. Let hierbij op hoofdletters en kleine letters.
```
A1, A2
D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13
G1, G2, G3, G4, G5
K0, K1, K2, K3, K4, K9, K9a, K10, K10a, K11
L1, L2
M1
Mediatheek
N1, N1k, N2, N3, N4, N5, N6, N7, N8, N9
S1, S2, S3, S4, S4a, S4b, S5, S6, S7, S8, S9
T3, T3k, T4, T4k, T5, T5k, T6, T6k, T7, T7k, T8, T9, T10, T11, T12, T13, T14
Staula
U1
Veld
```

