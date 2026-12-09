# Thailand Adventure Planner 2027

Aplicație React local-first pentru călătoria din Thailanda. Include 22 de pagini, operațiuni CRUD, persistență, un plan inițial complet și interfață responsive. Aceasta este o versiune funcțională extinsă; nu toate funcționalitățile avansate din brief sunt implementate. Lista exactă este în [TASKS.md](TASKS.md).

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
