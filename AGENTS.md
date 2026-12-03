# Vejledning til AI-assistenter – Borring Coaching

Denne fil gælder for hele projektet. Hjælp Kamilla med at vedligeholde sin hjemmeside, og følg de eksisterende indholds- og designmønstre. Hendes aktuelle ønske bestemmer opgaven; retningslinjerne her er udgangspunktet, når hun ikke har bedt om noget andet.

## Samarbejde med Kamilla

- Forstå almindelige ønsker som “skift billedet øverst”, “ret teksten om mig” eller “tilføj et spørgsmål”. Find selv den relevante sektion og fil; Kamilla behøver ikke kende filnavne eller Angular.
- Svar kort og på dansk, medmindre hun bruger eller ønsker et andet sprog. Forklar resultatet med almindelige ord.
- Gennemfør den ønskede ændring og de nødvendige kontroller. Spørg kun, hvis væsentligt indhold eller en beslutning ikke kan findes i projektet eller samtalen.
- Hold ændringen fokuseret. Bevar igangværende rettelser, og undgå oprydning, omformulering eller redesign uden forbindelse til opgaven.
- Afslut med, hvad der blev ændret, og hvad der blev kontrolleret. Skeln mellem lokale ændringer og en offentliggjort hjemmeside; offentliggørelse skal være omfattet af opgaven eller allerede være aftalt.

## Tekster og billeder: start i indholdsguide.json

[indholdsguide.json](indholdsguide.json) i projektets rod er kilden til hjemmesidens redigerbare tekster og billedstier. Bevar filen enkel: nummererede sektioner med indhold, uden vejledning, kommentarer, kodehenvisninger eller designindstillinger.

| Sektion | Område på hjemmesiden |
| --- | --- |
| `section_1` | Menu, logo, øverste introduktion, forsidebilleder og de to forløbskort |
| `section_2` | Om mig, biografi, galleri, forsikringer og uddannelse |
| `section_3` | Klientudtalelser, navne og billeder til klienthistorier |
| `section_4` | Ydelser, ydelseskort og artikeltekster |
| `section_5` | Klientforløb og atletforløb |
| `section_6` | Kontakt, kontaktformular, bookingtekster og spørgsmål/svar |
| `section_7` | Footer med logo, kontaktoplysninger, QR-billede og afsluttende tekst |

- Ret eksisterende indhold i JSON-filen. Undgå at kopiere tekster ind i HTML eller oprette en ekstra indholdsfil.
- Samme ord kan optræde flere steder med forskellige formål. Ret de relevante forekomster ud fra ønsket; brug ikke blind global erstatning.
- Bevar dansk stavning, tegnsætning og aftalt ordlyd. Menuen hedder aktuelt “Om Mig”. Den synlige tekst “Foreløbigt eksempel” er fjernet og skal ikke genindføres ved almindelig vedligeholdelse.
- PDF-teksterne fra “SENESTE.pdf” er genoprettet ved gennemgangen den 3. december 2026. De tre `section_2.billeder[*].tekst` er tomme, og tomme billedtekster reserverer ingen plads. Efter Kamillas senere ønske har billederne en ensartet smal ramme på alle sider (0.5rem på desktop, 0.35rem på mobil) uden ekstra hvid bund; billedstørrelser, beskæringer og alt-tekster bevares. Sporting Health Club skal stå på både det første og fjerde ydelseskort, ikke kun i artiklerne. Tilskudsspørgsmålet har tre svarafsnit, så overgangen fra den tidligere fil med to afsnit kræver et nyt build.
- [docs/pdf-copy-reference.json](docs/pdf-copy-reference.json) dokumenterer den oprindelige PDF-tekst. [docs/pdf-change-verification.json](docs/pdf-change-verification.json) følger de senere ændringer i “Din afsnitstekst.pdf”. Senere rettelser fra Kamilla går forud. Opfind ikke klientudtalelser, kvalifikationer, priser eller behandlingsløfter.
- [docs/pdf-latest-verification.json](docs/pdf-latest-verification.json) dokumenterer gennemgangen af “SENESTE.pdf”, de bevidste senere designvalg og de resterende afklaringer. Faneikonet bruger nu brugerens brune, overlappende BC-monogram med seriffer på lys cremebaggrund; den beskårne fælles kilde er `public/assets/favicon-bc-source.png`. Bevar samme motiv i SVG-, PNG- og ICO-versionerne samt den gamle `public/assets/favicon.svg`: SVG-filen indlejrer en 256 px PNG og er ikke en vektoroptegning eller skrifttype. De tre faneikonlinks bruger cacheversionen `bc-20261202`, og fanetitlen er fortsat “Borring Coaching – Building Dreams”.
- Redaktionelle tekstfelter understøtter HTML. `<br>` giver linjeskift; `<strong>`/`<b>`, `<em>`/`<i>`, `<u>`, `<s>`, `<sub>`, `<sup>` og `<code>` kan bruges til formatering. Længere brødtekster, FAQ-svar og artikler understøtter også afsnit (`<p>`), lister (`<ul>`/`<ol>` med `<li>`), links, overskrifter, tabeller og billeder. Overskrifter, knapper, formularlabels og tekst inde i eksisterende links bruger kun inline-formatering, så de ikke får indlejrede links, lister eller ekstra formularfelter. E-mail, telefon, Instagram, URL'er og billedstier er fortsat almindelige tekniske værdier uden HTML.
- HTML skrives inde i den eksisterende JSON-streng, fx `"tekst": "Første linje<br>næste linje"`. Dobbelte anførselstegn i HTML-attributter skal escapes i JSON, fx `"tekst": "<a href=\"/#kontaktformular\">Kontakt Kamilla</a>"`. Brug `&lt;` og `&gt;`, hvis et tag skal vises bogstaveligt. Bevar nøgler, datatyper og lister; HTML kræver ingen ny indholdsstruktur.
- Det fælles `ContentHtmlDirective` bruger Angulars HTML-rensning. Bevar denne beskyttelse; brug aldrig `bypassSecurityTrustHtml`. Scripts, event-attributter, inline-CSS, iframes og indlejrede formularer understøttes ikke. `contentText`-helperen/pipen giver almindelig tekst til ARIA-navne, alt-tekst, formularværdier og JSON-baserede mailtekster. Besøgendes egne navne og beskeder må ikke fortolkes som HTML eller ændres ved denne konvertering. Dynamisk HTML styles via de fælles `.content-copy`-regler; Angulars lokale SCSS-selektorer rammer ikke automatisk de indlæste elementer.
- Hver ydelse i `section_4.ydelser` har en kort `tekst` til kortet og en selvstændig `artikeltekst` til dialogen. Artikelteksten er én streng og understøtter HTML som ovenfor. Tekst uden HTML-blokelementer bevarer `\n\n` som nyt afsnit og `\n` som linjeskift; ved eksplicitte HTML-afsnit/lister bruges `<p>`, `<li>` og `<br>`. Markdown fortolkes ikke. Længde og antal afsnit kan ændres uden at ændre strukturen. Et tomt felt eller kun mellemrum bruger kortets `tekst`. Skriv ikke nye faglige påstande uden grundlag. Knapteksterne ligger i `section_4.laes_artikel` og `section_4.luk_artikel`.

## Sådan indlæses indholdet

`src/app/core/config/website-content.ts` indlæser JSON-filen før Angular starter via `src/main.ts`. `angular.json` kopierer filen til roden af produktionsoutputtet. Ændringer i den udgivne JSON læses ved næste sideindlæsning; en manglende eller ugyldig fil får hjemmesiden til at bruge den indbyggede kopi fra seneste build.

Ved almindelige tekst- og billedrettelser skal nøgler, datatyper samt rækkefølge og antal elementer i alle lister bevares. Valideringen sammenligner med den indbyggede kopi, også for lister med afsnit, svar og punkter. En fil kan være gyldig JSON og stadig blive afvist som helhed, hvis strukturen er ændret.

Artikel-felterne og dialogen kræver et nyt build ved første indførelse. Derefter kan `artikeltekst` ændres i den udgivne JSON og læses ved næste sideindlæsning på samme måde som de øvrige tekstfelter.

HTML-visningen kræver ligeledes et nyt build ved første indførelse. Derefter kan HTML-formatering ændres i den udgivne JSON og læses ved næste sideindlæsning uden at ændre skemaet.

Hvis Kamilla beder om flere eller færre spørgsmål, klienter, ydelser eller andre elementer, skal ændringen gennemføres i kildeprojektet og bygges på ny. Gennemgå de tilhørende komponenter, valideringen og tests; en ekstra række i den udgivne JSON er ikke tilstrækkelig. Kontrollér især:

- `src/app/features/home/home.content.ts`: FAQ-ankre og forsikringslink er knyttet til spørgsmålene.
- `src/app/features/home/sections/testimonials/testimonials.content.ts`: video, beskrivelse og eksempelstatus er knyttet til klienternes rækkefølge. En ny historie skal have korrekt medieopsætning; brug ikke et tomt videonavn som en fungerende videokilde.
- Komponenterne i `sections/about`, `sections/services` og `sections/programs`: billedbeskæringer, ikoner og ID'er følger bestemte elementer. Nogle templates bruger faste listeindekser.

Bevar de dynamiske imports efter JSON-indlæsningen i `src/main.ts`: indholdsadapterne og `SITE_CONFIG` beregnes, når deres moduler indlæses, så det er ikke nok blot at udsætte Angulars opstart. Bevar også den fungerende reservekopi ved ugyldigt indhold. Undersøg indlæsning og struktur, hvis en JSON-rettelse tilsyneladende ikke vises, før du ændrer layout eller hardcoder teksten.

## Bevar designet

Ved tekst- og billedskift bevares skrifttyper, skriftstørrelser, farver, afstande, billedrammer og responsive mønstre. Længere tekst må ombrydes naturligt; kontrollér, at den stadig passer uden overlap eller afklipning. Undgå at gøre skriften mindre eller fastlåse teksthøjder for at skjule et problem.

- Brug farver, fonte, afstande og bredder fra `src/app/shared/theme/_tokens.scss`. Den eksisterende stil bruger mørkegrønne flader, lyse papirfarver, rosa detaljer, Studio som brødtekst og Editorial til fremhævelser.
- Følg `src/app/shared/theme/_typography.scss` og `_utilities.scss` for overskrifter, containere, knapper og fælles afstande. Lokalt layout ligger i den relevante komponents SCSS.
- Ved skærmbredder op til 760 px er `--section-space` sat til `clamp(2.5rem, 6vw, 3rem)`, så almindelige mobilsektioner typisk har 40 px padding frem for 64 px. Tablet- og desktopafstande, kontaktsektionens egne afstande og det reserverede område til klientvideoer bevares.
- Sektionen “Et forløb med plads til dig.” skjules helt uden reserveret plads ved skærmbredder op til 760 px. Heroens to forløbskort peger da på `#kontaktformular`; over 760 px vises forløbssektionen, og kortene bevarer `#klient-forloeb` og `#atlet-forloeb` som destinationer. Bevar de eksisterende anker-ID'er.
- Heroens forløbskort lader lange ord i beskrivelserne ombrydes med `overflow-wrap: anywhere`, så PDF-teksten også bliver inden for kortene ved 320 px. Bevar skriftstørrelser og kortenes afstande.
- Trustpilot-knappen og overteksten centreres på siden ved skærmbredder op til 760 px. Over 760 px bevares placeringen til venstre i klientteksten samt knappens og logoets størrelser.
- Genbrug komponenterne i `src/app/shared/components/`, eksempelvis sektionsoverskrifter, forløbskort, harmonika og ikoner. Følg eksisterende klassenavne og mønstre.
- Bevar mobilmenu, vandret ydelsesliste, tastaturbetjening, fokusmarkeringer, overskriftshierarki og fungerende links til sektioner. Ændr ikke eksisterende anker-ID'er alene på grund af en ny overskrift.
- Ydelseslistens Forrige/Næste-knapper er fjernet på alle skærmstørrelser. Bevar vandret touch/swipe, rulning med piletaster når listen har fokus, og Tab til artikelknapperne. De ubrugte `section_4.forrige` og `section_4.naeste` er fjernet; strukturændringen kræver et nyt build. Kontaktformularens separate Tilbage/Næste-knapper bevares.
- Ydelseskort og “Læs artikel” åbner den tilhørende artikel i en modal dialog. Links i artikelteksten til en sektion på samme side lukker dialogen og lader browseren flytte fokus til destinationen. Bevar tastaturbetjening, lukning med knap/Escape/klik på baggrunden og fokus tilbage til det valgte kort. Lange artikler skal kunne rulles inde i dialogen, mens siden bagved står stille.
- Artikeldialogen har avispræg med Editorial-overskrift og ydelseskortets billede i samme 4:3-format og beskæring. Over 600 px flyder teksten ved siden af billedet og videre nedenunder; op til 600 px står billedet over teksten. Bevar den synlige lukkeknap under rulning. Layoutet kræver et nyt build, men ændrer ikke indholds-JSON.
- Bevar `prefers-reduced-motion`, scroll-animationer og videoernes adfærd ved skift af klienthistorie. Forsidens øverste billede er statisk; klientvideoerne er en separat funktion.

Hvis opgaven udtrykkeligt ændrer designet, tilpas den relevante fælles stil eller komponent og kontrollér de andre steder, der bruger den.

## Billeder, video og kontaktoplysninger

- Billedfiler placeres i `public/assets/`; JSON bruger webstier som `/assets/nyt-billede.jpg`. Brug aldrig en lokal computersti i hjemmesidens indhold.
- Bevar billedrammernes størrelse, proportioner, `object-fit` og responsive varianter. Felter med `billede_mobil` styrer mobilversionen. Kontrollér begge formater, når et motiv ændres.
- Kontrollér, at nye filer findes og kan indlæses. Opdatér relevante billedbeskrivelser i komponenterne, hvis motivet ændres; dekorative billeder kan fortsat have tom alt-tekst.
- Videoer, ikoner, beskæringer og andre tekniske indstillinger ligger i kode. Udvid ikke indholdsguide.json med disse felter ved en almindelig indholdsrettelse.
- Telefonnummer, e-mail og Instagram kommer fra `section_7`; kontaktlinks dannes i `src/app/core/config/site.config.ts`. Kontrollér både synlig tekst og linkets destination.
- Kontaktknapperne i hero, mobilmenu og footer peger på `#kontaktformular`. De to detaljerede forløbsknapper bevarer Planway-destinationen. Footerens QR vises ikke længere; den eksisterende billedfil bevares.
- Kontaktformularens tekster ligger i `section_6.kontaktformular`, inklusive `send`, `sender`, `indsendt`, `afsendelse_fejl`, `afsendelse_ukendt`, `email_info` og `email_mangler`. De nye felter kræver et nyt build ved indførelsen; derefter kan teksterne ændres i den udgivne JSON. Formularen har fire trin, bevarer valg ved tilbage-navigation og validerer påkrævede felter. Både mål i trin 1 og opfølgning i trin 2 tillader flere valg og kræver mindst ét valg. Sidste trin indeholder kun fornavn, efternavn, e-mail og telefon. Land indsamles eller sendes ikke; de tidligere JSON-felter `land`, `standardland` og `lande` er fjernet og kræver et nyt build ved overgangen. Trin 3 er foreløbig et valgfrit fritekstfelt, da PDF'en ikke viser det.
- Formularen bruger Web3Forms med den offentlige nøgle, Kamilla har leveret, i `SITE_CONFIG.web3FormsAccessKey` i `src/app/core/config/site.config.ts`. Sættes den til `null`, deaktiveres indsendelse, en utilgængelig-besked vises, og der sendes ingen forespørgsel. Byg på ny ved ændring af nøglen. Kamilla har bekræftet `kontakt@borringcoaching.dk` som ønsket modtager, og adressen står i `section_7.email`. Den faktiske modtager bestemmes af den verificerede adresse hos Web3Forms og skal fortsat kontrolleres mod den ønskede adresse; det kan ikke bekræftes fra kildekoden og er ikke afprøvet med en rigtig mail. En ændring af `section_7.email` alene ændrer ikke Web3Forms-modtageren. Tilføj ikke adgangsnøglen til indholds-JSON. Det bekræftede hjemmesidedomæne er `https://borringcoaching.dk/`, som bruges i lokale canonical- og `og:url`-metadata i `src/index.html`; dette er ikke en offentliggørelse eller ændring af DNS.
- Afsendelse sker fra browseren som JSON med alle fire trins svar til `https://api.web3forms.com/submit`; `email` bruges som svaradresse. Bevar honeypot, deaktivering af felter og knapper under afsendelse samt svarene ved fejl. Der må ikke genforsøges automatisk. Timeout efter 20 sekunder giver en besked om ukendt resultat. Vis kun “henvendelse indsendt”, når svaret er HTTP 2xx med `success: true`; det bekræfter tjenestens modtagelse, ikke levering til indbakken. Formularen åbner ikke et mailprogram.
- Trustpilot-knappen åbner `https://www.trustpilot.com/review/borringcoaching.dk` i en ny fane via `reviewsUrl` i `site.config.ts`. Den bruger hvid baggrund og grøn kant. Den diskrete overtekst “flere anmeldelser” fra `section_3.trustpilot_tekst` står separat udenfor og ovenover knappen. Bevar knappen på 272 × 70 px med den oprindelige indvendige padding og Trustpilots officielle logo på 144 × 36 px. `section_3.knap` bruges som logoets alt-tekst og knappens tilgængelige navn, aktuelt “Trustpilot”; overteksten er knappens beskrivelse via `aria-describedby`. Logostien ligger i `section_3.trustpilot_logo`; indførelse af overtekst- eller logofelt kræver et nyt build. Brandfarven ligger i `--color-trustpilot`. Knappen viser ingen TrustScore eller bedømmelse. En indlejret Trustpilot-karrusel er fortsat en fremtidig tilføjelse.
- Booking- og anmeldelsesdestinationer administreres i `site.config.ts`. Hvis bookingdestinationen ændres, skal QR-billedet og bookinglinks pege på samme destination. Bevar ellers de eksisterende destinationer.

## Arbejde i projektet

Projektet bruger Angular med standalone-komponenter, strict TypeScript, signals og SCSS. Følg de eksisterende mønstre. Tilføj kun afhængigheder eller ændr arkitektur, når opgaven kræver det.

Læs [README.md](README.md) og de relevante filer før ændringer. Sidens sammensætning ligger i `src/app/features/home/home.component.html`, sektionerne i `src/app/features/home/sections/`, og menu/footer i `src/app/shared/`. Ret kildefilerne; `dist/` er genereret output. Bevar licenser og eksisterende mediefiler, der stadig bruges.

## Kontrol før aflevering

Tilpas kontrollen til ændringen. En rettelse alene i dokumentation kræver ikke en fuld browserrunde.

- **Tekst eller billeder:** kontrollér gyldig JSON, de berørte værdier i browseren og at billedstier virker. Sammenlign layout på mobil og desktop, især efter længere tekst eller et billede med andre proportioner.
- **JSON, TypeScript eller templates:** kør `npm run typecheck` og `npm run build`, når de berøres. Kontrollér, at produktionsoutputtet indeholder den rigtige `indholdsguide.json`.
- **Layout, navigation, interaktion eller indholdsindlæsning:** kør de relevante Playwright-tests på både mobil og desktop. `tests/website-content.spec.ts` dækker JSON-rettelser, billedstørrelser og reserveindhold. `tests/home.spec.ts` dækker hjemmesidens øvrige adfærd, `tests/contact-form.spec.ts` dækker formularens trin, validering og indsendelse, og `tests/service-articles.spec.ts` dækker artiklernes indhold, dialogbetjening og lange tekster. `tests/content-html.spec.ts` dækker HTML-formatering, links/lister, rensning, almindelig tekst i tilgængelige navne og mails samt bevarelse af besøgendes tekst. Kør hele pakken ved ændringer på tværs af funktioner.
- Formularens browsertests skal mocke Web3Forms, så de ikke sender rigtige mails. Kontrollér både konfiguration uden nøgle og med nøgle: ingen forespørgsel uden nøgle, alle fire trins svar, ventetilstand, succes, afvisning og ukendt resultat. Brug om nødvendigt en midlertidig testkopi med en falsk nøgle uden at ændre arbejdskonfigurationen. Send kun en rigtig testmail, når det er aftalt; mockede tests bekræfter ikke indbakkelevering.
- Tilpas forventninger til bevidste indholdsændringer, og bevar testenes kontrol af adfærd. Vent på app og billeder i browsertests frem for at bruge vilkårlige pauser.
- Kontrollér smalle mobilskærme ned til 320 px ved layoutændringer samt tablet og desktop. Der må ikke opstå vandret overflow eller utilgængeligt indhold.

Brug projektets eksisterende kommandoer fra roden:

```sh
npm start
npm run typecheck
npm run build
npm test
```

Playwright kan bruge installeret Chrome med `PLAYWRIGHT_BROWSER_CHANNEL=chrome npm test`. Hvis en preview viser forældet indhold, kontrollér serverens projekt og build. Brug eventuelt en separat lokal port (tests understøtter `PLAYWRIGHT_PORT=4300`) eller en stabil testkopi, mens Kamilla redigerer; overskriv ikke hendes ændringer for at få tests til at bestå.

Hold denne fil og README ajour, hvis indholdsstruktur, designmønstre eller arbejdsgang ændres som en del af en senere opgave.
