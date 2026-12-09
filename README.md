# Thailand Adventure Planner 2027

## Health & Safety Center

Ruta `/health-safety` adaugă 14 secțiuni interactive: overview, apă, hidratare, siguranță alimentară, jurnal alimentar, trusă, vaccinuri/consultații, riscuri tropicale, simptome, activități, facilități, asigurări, urgențe și setări. Interfața reutilizează componentele Radix, designul light/dark, Zustand, Gear Manager, Packing List și registrul financiar existente. Sunt disponibile etichete RO/EN, fotografii locale, căutare, filtre, favorite, formulare validate, calendare, grafice descriptive și exporturi.

### Persistență și confidențialitate

- Datele nesensibile Health au repository separat, cheia `thailand-health-v2`, schemă Zod și migrare v1 → v2. UUID-urile călătoriei inițiale sunt persistate înainte de utilizare; reîncărcarea nu schimbă relațiile dintre module.
- Mesele, simptomele, vaccinurile, consultațiile și polițele sunt **doar în memorie implicit**. Dispar la reîncărcare dacă seiful nu a fost activat. Nu sunt incluse în căutarea globală sau backup-ul public.
- Seiful opțional folosește Web Crypto AES-GCM 256, IV aleator de 96 biți, salt aleator și PBKDF2-SHA-256 cu 600.000 de iterații. Parola de minimum 12 caractere rămâne exclusiv în memorie. Cheia `thailand-health-vault-v1` conține numai plicul criptat. Parola nu poate fi recuperată.
- Blocarea elimină sesiunea privată din memorie; ștergerea confirmată elimină seiful și toate înregistrările private din toate călătoriile. Fișierele exportate și cheltuielile publicate explicit în buget nu sunt șterse automat. Retenția configurată se aplică la deblocare. Modificările concurente ale seifului din alt tab sunt detectate înainte de salvare.
- Exportul CSV/JSON privat cere confirmare, deoarece produce un fișier lizibil. Exportul seifului păstrează criptarea. Backup-urile aplicației, Health public și seifului sunt separate; restaurează întâi aplicația pentru a păstra ID-urile călătoriilor.

### Integrări și utilizare

- Hidratarea pornește de la un obiectiv editabil de 2.500 ml. Zilele și orele jurnalelor folosesc fusul dispozitivului; itinerariul păstrează convenția existentă Asia/Bangkok. Nu se calculează un scor medical și nu se recomandă automat dozaje sau consum suplimentar.
- Trusa referențiază produsele existente prin ID și aliasurile catalogului. Adăugarea în Gear nu selectează automat produsul. Selecția explicită îl include în bagaje și buget; cele două bugete inițiale rămân 13.000 și 1.550 RON.
- Cheltuielile jurnalelor se publică explicit folosind „Adaugă / actualizează cheltuiala publică”. Aceeași sursă actualizează aceeași cheltuială. După schimbarea costului, repetă acțiunea. Datele medicale și titlul privat nu sunt copiate în buget. Ștergerea jurnalului nu șterge istoricul financiar.
- Calculatorul de apă actualizează o singură estimare financiară. Fondurile generale existente pentru mâncare/apă trebuie ajustate manual pentru a evita suprapunerea alocărilor.
- Checklist-urile activităților și cazărilor sunt legate prin ID și editabile. Bifările zilnice sunt separate pe dată; istoricul rămâne disponibil. Dashboard și Planner afișează pregătirea și reguli administrative locale.
- Vremea afișată în Health este ultima observație încărcată explicit în Weather Center, cu data sursei. UV este maximul zilnic, nu o măsurătoare instantanee; nu se inventează prognoze pentru 2027.
- Facilitățile sunt introduse manual din surse verificabile. „Adaugă pe hartă” copiază explicit contactul și coordonatele în harta existentă, fără duplicate. Repetă acțiunea după editarea facilității. Distanța din Emergency este în linie dreaptă, calculată numai între punctele salvate.
- După prima încărcare online și instalarea service worker-ului din build-ul de producție, aplicația, fotografiile și contactele salvate funcționează offline. Hărțile externe, site-urile și încărcarea meteo necesită internet. Geolocația, copierea, distribuirea și apelarea se declanșează numai prin acțiunea utilizatorului.

### Surse și limite explicite

Sursele, datele consultării și datele publicării cunoscute sunt păstrate în `src/health/catalog.ts`. Informațiile sunt marcate pentru reverificare înainte de plecarea din 2027:

- [CDC — Thailand](https://www.cdc.gov/yellow-book/hcp/asia/thailand.html), [Food and water precautions](https://www.cdc.gov/yellow-book/hcp/preparing-international-travelers/food-and-water-precautions-for-travelers.html), [Travelers’ diarrhea](https://www.cdc.gov/yellow-book/hcp/preparing-international-travelers/travelers-diarrhea.html).
- [DAN — Flying after diving](https://world.dan.org/health-medicine/health-resources/diseases-conditions/flying-after-diving/).
- [Guvernul Thailandei — numere de urgență](https://thailand.go.th/public/issue-focus-detail/003_003?hl=en).
- [GRAYL — specificații GeoPress](https://grayl.com/pages/geopress-tech-specs) și [LifeStraw — filtrare versus purificare](https://help.lifestraw.com/en-US/water-filter-vs-water-purifier-%7C-do-i-need-to-use-purification-tablets-or-boil-water-with-your-products-4008358).

Consultate la 9 decembrie 2026. Prețurile în RON provin din brief și sunt estimări, nu oferte comerciale verificate. Specificațiile necunoscute sunt marcate ca atare. Fotografiile de categorie nu reprezintă produsul sau unitatea medicală exactă.

**Limite rămase față de specificația extinsă:** traducerile thailandeze nu sunt afișate până la verificare calificată; frazele engleze sunt afișate într-un dialog cu text mare, nu în fullscreen nativ. Facilitățile nu au un catalog precompletat neverificat. Reminderele funcționează cu aplicația deschisă, cu notificări browser opționale și fallback în aplicație; nu există livrare programată cu aplicația închisă. Fotografii de jurnal se adaugă prin URL, fără upload de fișiere în seif. Comparatorul echipamentelor are specificațiile confirmate disponibile, nu un catalog comercial complet cu consumabile și magazine locale. Nu există atașare de PDF-uri medicale, interpretare automată a polițelor sau diagnostic. Checklist-urile și datele Health nu sunt clonate automat odată cu o călătorie; backup-ul și ștergerea lor sunt separate.

Fotografii noi locale: bungalow ilustrativ — [Bastianos Bangka, superior hillside](https://www.bastianos.com/bastianos-bangka/) (imagine de prezentare a proprietății, fără licență liberă presupusă); apă — [Unsplash](https://images.unsplash.com/photo-1602143407151-7111542de6e8); trusă — [Unsplash](https://images.unsplash.com/photo-1603398938378-e54eab446dde). Fișierele sunt convertite în WebP. Restul fotografiilor reutilizează catalogul și atribuirea existente.

Teste Health: `src/health/health.test.ts`, `e2e/health.spec.ts`. Testul PWA offline se rulează după build: `npx playwright test --config playwright.health-offline.config.ts`. Pentru un browser local deja instalat, `PLAYWRIGHT_CHROMIUM_EXECUTABLE` poate indica executabilul Edge/Chromium.

Verificare 9 decembrie 2026: TypeScript, ESLint și build PWA reușite; 40 teste unitare și 15 teste browser reușite, plus testul separat cu rețeaua dezactivată. Browser utilizat local: Microsoft Edge headless. Testul care navighează consecutiv prin cele 22 de pagini existente are un timeout de 90 secunde.

Aplicație React local-first pentru călătoria din Thailanda. Include 23 de pagini, operațiuni CRUD, persistență, un plan inițial complet și interfață responsive. Aceasta este o versiune funcțională extinsă; nu toate funcționalitățile avansate din brief sunt implementate. Lista exactă este în [TASKS.md](TASKS.md).

## Rulare

Recomandat: Node.js **22.13+** sau Node 24, npm 10+.

```bash
npm ci --legacy-peer-deps
npm run dev
```

Deschide adresa afișată de Vite, implicit `http://127.0.0.1:5173`. Nu este necesar un cont sau un fișier `.env`.

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

Build-ul static este în `dist/`. Pentru găzduire, configurează fallback către `index.html` pentru toate rutele. PWA și service worker sunt active în build-ul de producție, pe HTTPS sau localhost, nu în serverul de dezvoltare.

## Teste în browser

```bash
npx playwright install chromium
npm run test:e2e
```

Opțional, `PLAYWRIGHT_CHROMIUM_EXECUTABLE` poate indica un Chromium deja instalat. Testele folosesc portul 5173 și pornesc Vite dacă nu există deja un server. Nu folosi un server cu alt proiect pe acest port.

## Ce poți folosi acum

- Dashboard cu countdown, bugete, progres, checklist, ceasuri și ruta insulelor.
- Călătorii independente, clonare cu remaparea relațiilor, comparație, editare și reordonarea opririlor prin mouse sau tastatură.
- Calendar lunar/săptămânal/zilnic, listă și timeline; mutarea activităților între zile, duplicare și export ICS în fusul `Asia/Bangkok`.
- Registru financiar comun pentru cazare, transport, cheltuieli și echipamente; estimări vs. costuri reale, plăți, conversii manuale, grafice, scenarii și CSV.
- 139 produse, dintre care 14 selectate (1.550 RON), selecție multiplă, filtre, import JSON, bagaje configurabile și împachetare separată de cumpărare.
- Peste 100 de locuri/idei de experiențe; favorite, planificare, bugetare, cataloage de diving, trekking, plaje și mâncare.
- Cazare cu comparator pentru maximum 4 opțiuni și câmpuri personalizate pentru facilități.
- Leaflet + OpenStreetMap, puncte personale, filtre, geolocație la cerere, GPX pentru sesiunea curentă, GeoJSON și distanțe în linie dreaptă.
- Task-uri, clienți, proiecte, sesiuni de lucru, Pomodoro, coworking și internet logs.
- Prognoza Open-Meteo pentru următoarele 7 zile, fără prognoze inventate pentru 2027.
- Metadate documente, contacte, jurnal cu export Markdown/JSON, bucket list și galerie foto locală cu Embla.
- Tema light/dark/system, accent, monedă, ascunderea modulelor, navigare RO/EN, kg/lb în bagaje, căutare globală, Ctrl/Cmd+K.
- Backup complet cu fotografii, restaurare validată și confirmată, reset demo, anularea ultimei modificări și imprimare.

## Date, bugete și limitări importante

Planul inițial are **30 nopți pe insule + 1 noapte în Bangkok**, deci **32 zile / 31 nopți**, 1 iunie–2 iulie 2027.

Costurile se reproduc exact din brief:

| Componentă                               |    RON |
| ---------------------------------------- | -----: |
| Cazare                                   |  4.325 |
| Transport, inclusiv zborul internațional |  5.150 |
| Mâncare                                  |  1.500 |
| Activități                               |  1.100 |
| Asigurare, internet și diverse           |    910 |
| Total vacanță estimat                    | 12.985 |
| Echipamente selectate                    |  1.550 |
| Total estimat din date                   | 14.535 |
| Buget total alocat                       | 14.550 |

Cazările inițiale sunt **bugete de căutare**, nu proprietăți reale rezervate. Costurile și cursurile valutare sunt orientative. Zero în câmpul cost al unei experiențe înseamnă că nu există încă o estimare, nu că experiența este gratuită.

Registrul citește cazările și transporturile direct; nu le copiază într-un al doilea tabel de cheltuieli. Activitățile intră în registru doar după acțiunea „Adaugă în buget”, legată prin `sourceId`. O aceeași sursă nu poate avea două cheltuieli. Fondurile generale (mâncare/activități/diverse) trebuie reduse manual dacă înlocuiești o parte din ele cu cheltuieli individuale. Costurile reale deja înregistrate rămân contabilizate dacă anulezi rezervarea sau deselectezi produsul; ajustează costul real dacă primești o rambursare.

Datele opririlor se recalculează automat. Cazările se sincronizează printr-o acțiune explicită. Activitățile au date independente și nu sunt mutate automat când schimbi durata unei insule. Schimbarea plecării deplasează datele itinerariului, cazărilor, transportului și sesiunilor de lucru cu același număr de zile. Expirările documentelor și înregistrările istorice nu sunt deplasate.

Datele sunt salvate **pe acest browser și dispozitiv**, în LocalStorage; fotografiile în IndexedDB. Nu există sincronizare între dispozitive. Exportă regulat un backup complet. Resetarea datelor browserului poate elimina planul și fotografiile. Fișierele foto șterse din galerie sunt păstrate local pentru a permite Undo; backup-ul include doar fotografiile încă referite de înregistrări.

Nu introduce parole, documente scanate, numere de pașaport sau alte date sensibile. Managerul acceptă numai metadate, iar această versiune nu oferă un seif criptat.

## Arhitectură

```text
src/
  components/    primitives Radix/shadcn-style, editor, colecții, layout
  pages/         pagini încărcate lazy
  stores/        Zustand; tranzacții, Undo și izolare pe călătorie
  repositories/  interfața Repository, LocalStorage, IndexedDB, validare backup
  types/         modele și tipurile de entități
  data/          seed și catalogul extras din brief
  validation/    scheme Zod pentru formulare
  lib/           calcule financiare, date, unități, exporturi și teste
e2e/             teste Playwright
public/          imagini locale, fallback și iconuri PWA
```

Modelul comun `RecordItem` păstrează câmpurile partajate și `details` pentru atribute specifice (de exemplu adâncime, certificare, internet sau anulare). Tipurile de domeniu sunt identificate prin `kind`. Această flexibilitate permite folosirea aceluiași editor; modulele avansate pot evolua spre scheme și formulare specializate.

Schema locală este versiunea 1. `migrateDatabase` este poarta de versiune: versiunile necunoscute sunt respinse, fără modificarea datelor. Nu există versiuni anterioare de migrat în această primă lansare. Importul validează tipurile, UUID-urile, datele, sumele, legăturile între călătorii, bagaje și surse, precum și duplicarea cheltuielilor.

Pentru Supabase: implementează un adapter în `repositories/`, sincronizare asincronă în store, tabele/foreign keys și RLS per utilizator. Componentele consumă store-ul, nu LocalStorage direct. Backend-ul, autentificarea, RLS și conflictele de sincronizare **nu sunt implementate**. `.env.example` documentează viitoarea integrare; nu introduce secrete în variabile Vite.

## Surse și licențe

Cardurile din Explorează rezolvă imaginile și pentru datele locale deja existente, fără reset. Când nu există o fotografie exactă, legenda identifică fotografia de destinație/categorie. Un URL foto propriu poate fi introdus în editor.

- [Phaeng Waterfall 4 — Christophe95](https://commons.wikimedia.org/wiki/File:Phaeng_Waterfall_4.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Diving boat at Koh Tao — Amada44](https://commons.wikimedia.org/wiki/File:Diving_boat_at_Koh_Tao,_Thailand_1075.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Pad Thai — Index Librorum Permissorum](https://commons.wikimedia.org/wiki/File:Pad_Thai_2018-06-03_(1).jpg), [CC0](https://creativecommons.org/publicdomain/zero/1.0/).

Aceste trei fotografii au fost redimensionate, comprimate WebP și sunt decupate prin CSS; cele CC BY-SA păstrează licența sursei. Creditul apare și pe card.

Fotografiile sunt găzduite local. Versiunile WebP sunt redimensionate și comprimate; interfața le decupează prin CSS. Transformările fotografiilor CC BY-SA păstrează licența originală.

- [Koh Nang Yuan Panorama — Isderion](https://commons.wikimedia.org/wiki/File:Ko_Nang_Yuan_Panorama.JPG), [CC BY-SA 3.0 DE](https://creativecommons.org/licenses/by-sa/3.0/de/).
- [Koh Samui Island Beach — fallix](https://commons.wikimedia.org/wiki/File:Thailand_Koh_Samui_Island_Beach.jpg), CC0.
- [Koh Phangan01 — Manfred Werner / Tsui](https://commons.wikimedia.org/wiki/File:Koh_Phangan01.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), hartă cu atribuire în interfață. Tile-urile nu sunt descărcate pentru utilizare offline.
- [Open-Meteo](https://open-meteo.com/), prognoză și geocodare; date atribuite CC BY 4.0, utilizare conform condițiilor serviciului.
- [DAN — Flying After Diving](https://world.dan.org/health-medicine/health-resources/diseases-conditions/flying-after-diving/), consultat 8 decembrie 2026. Recomandările nu garantează siguranța și nu înlocuiesc evaluarea instructorului/medicului.
- DM Sans și Manrope: distribuție locală prin Fontsource, licențe OFL incluse în pachete.
- SVG fallback și icon: create pentru proiect.

Brief-ul furnizat este sursa itinerariului, a produselor, a sumelor și a listelor de locuri. Nu au fost inventate review-uri, operatori, adâncimi, track-uri sau coordonate exacte. Verifică regulile de intrare și documentele pentru 2027 pe sursele oficiale înainte de plecare.

## Verificări

Publicarea pe GitHub Pages se face prin `.github/workflows/pages.yml`, care compilează aplicația și publică directorul `dist`. În Settings → Pages, sursa este GitHub Actions. Build-ul Actions folosește baza `/ThailandExplorerTrip/`, iar navigarea publicată folosește hash-uri pentru ca reîncărcarea subpaginilor să funcționeze fără reguli de rescriere pe server.

Verificările executate și restanțele detaliate sunt documentate în `TASKS.md`. Nu este revendicată o certificare WCAG sau compatibilitate testată cu toate versiunile Safari/Firefox. Node 22.12 poate afișa un avertisment de engine pentru dependența de lint; folosește versiunea recomandată mai sus.

`glob` are override la o versiune remediată pentru dependențele Workbox; lockfile-ul este inclus. Nu elimina override-ul fără o nouă verificare a build-ului PWA și a auditului.

Dacă, după actualizarea pachetelor pe Windows, Vite raportează `504 Outdated Optimize Dep`, oprește serverul și pornește `node node_modules/vite/bin/vite.js --host 127.0.0.1 --force`. Testele finale au trecut după reinițializarea cache-ului de dezvoltare.

### Fotografii pentru experiențe

Fișele celor 130 de experiențe includ un rezumat, explicații despre vizită, acces, durată orientativă și sugestii practice. Ghidurile din `src/data/guides*.ts` includ sursele consultate; nu reprezintă confirmări în timp real ale accesului sau tarifelor. Descrierile standard vechi sunt actualizate la încărcare/import, iar textele personale sunt păstrate. Galeria din fișa experienței permite navigarea prin miniaturi, butoane și săgețile tastaturii; fotografiile de context au explicații separate.

Catalogul folosește fotografii locale optimizate WebP, selectate din Wikimedia Commons. `src/data/experiencePhotos.json` păstrează asocierea cu locul sau activitatea, autorul, pagina sursă, licența și adresa imaginii originale descărcate. Fotografiile ilustrative sunt etichetate; nu reprezintă un operator confirmat sau neapărat locul exact. Imaginile au fost redimensionate și convertite în WebP; cardurile le pot decupa pentru afișare.

Asocierile se aplică și înregistrărilor deja salvate, fără resetarea bazei locale. Fotografiile personalizate au prioritate. Pentru restaurarea fișierelor lipsă: `python scripts/download-experience-photos.py` (Python, Pillow și curl). Nu este necesară descărcarea la pornirea aplicației.
