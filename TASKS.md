# Thailand Adventure Planner — status implementare

## Health & Safety Center — implementare 9 decembrie 2026

- [x] Modele Zod, repository separat versionat, jurnal privat în memorie și seif criptat opțional.
- [x] Dashboard, ghiduri cu surse, hidratare, calculator apă, trusă, checklist-uri zilnice și de activitate, editabile și persistente.
- [x] CRUD pentru mese, simptome, vaccinuri, consultații, polițe, facilități și contacte; calendare, statistici descriptive și galerie prin URL.
- [x] Integrare explicită cu gear/packing/budget, cazare, itinerariu, hartă și căutare; ID-urile călătoriei inițiale sunt stabile după reload.
- [x] Urgențe offline, export/import validat, setări, remindere în aplicație și reguli locale; test PWA de producție cu rețea dezactivată.
- [x] TypeScript, lint și build trec; 40 teste unitare, 15 teste browser și un test PWA offline trec. Verificate seiful, CRUD, import/export, dark/light, mobil, bugetul și paginile existente. Limitele sunt documentate în README.

Limite documentate în README: traduceri thailandeze încă neverificate; facilități introduse manual; notificări numai cu aplicația deschisă; fotografii private prin URL, fără upload de fișiere în seif; comparator comercial și costuri de consumabile incomplete; fraze mari în dialog, fără fullscreen nativ; fără atașamente PDF medicale sau clonare automată a datelor Health. Specificația extinsă nu este declarată integral finalizată.

Actualizat: 8 decembrie 2026. Repository inițial gol; implementare locală, fără publicare și fără backend.

**Livrat:** o versiune local-first utilizabilă, cu 23 de pagini și fluxuri CRUD, inclusiv Health & Safety Center. **Nu este finalizată întreaga specificație de produs.** Elementele avansate rămase sunt enumerate mai jos; nu sunt mascate prin butoane decorative sau date inventate.

## Phase 1 — Setup, design system, navigation, persistence

- [x] React 19, TypeScript strict, Vite, Tailwind 4, React Router.
- [x] Componente locale în stil shadcn/Radix: butoane CVA, dialoguri, tooltips, formulare React Hook Form + Zod.
- [x] Lucide, Motion cu reduced motion, Sonner, fonturi locale, light/dark/system și accent.
- [x] 22 rute lazy, sidebar retractabil, grupare, navigare mobilă, command palette, skeleton și empty states.
- [x] Zustand, UUID-uri, timestamps, izolare per călătorie, repository layer, LocalStorage și IndexedDB pentru fotografii.
- [x] Schema v1, validare integrală a backup-ului și poartă de migrare care respinge versiuni necunoscute. Fiind prima schemă, nu există migrări istorice.
- [ ] Adapter Supabase asincron, autentificare, RLS și sincronizare între dispozitive.

## Phase 2 — Dashboard, trip planner, destinations, itinerary

- [x] Dashboard vizual cu fotografii locale reale, countdown, zile/nopți, buget disponibil, progres, task-uri, favorite și ceasuri.
- [x] Călătorii noi independente, clonare cu remaparea relațiilor, selectare și comparație de variante.
- [x] Editare plecare, nume, călători, bugete și stil. Modurile nu suprascriu datele.
- [x] Destinații CRUD, reordonare dnd-kit inclusiv tastatură, nopți, tranzit și date derivate automat.
- [x] Sincronizare explicită a nopților/datelor cazărilor cu destinațiile.
- [x] Toate locurile din cele trei insule; secțiune de inspirație separată de itinerariu; detalii per insulă și filtre.
- [x] 32 zile inițiale, editare evenimente, month/week/day/timeline/list, drag între zile, duplicare zi, ICS.
- [ ] Modificarea nopților nu mută automat toate activitățile între insule; acestea au date independente. Datele cazărilor se sincronizează explicit.
- [ ] Reordonare dnd-kit a activităților în aceeași zi, intervale multi-day/overnight, înlocuire inteligentă a activităților și golirea unei zile printr-o singură acțiune.
- [ ] Data întoarcerii se deduce din opriri; nu există câmp separat care redistribuie automat nopțile.
- [ ] Pagini dedicate de detalii pentru fiecare obiectiv cu galerii, climatologie și recomandări remote documentate.
- [ ] Widget-uri dashboard configurabile/reordonabile, mini-hartă, rezervări/activități următoare și vreme în dashboard.

## Phase 3 — Budget, accommodation, transportation

- [x] Totaluri inițiale exacte: cazare 4.325, transport 5.150, vacanță estimată 12.985, echipamente 1.550, estimat general 14.535 RON vs. 14.550 alocați.
- [x] Un registru derivat din surse; transport/cazare/gear nu generează duplicate. Expense `sourceId` unic pentru fiecare activitate bugetată.
- [x] CRUD, cost estimat/real, plătit/neplătit, categorii personalizate, monede RON/EUR/THB/USD și cursuri manuale.
- [x] Cost per persoană, medie per zi planificată, grafice pie/bar, buffer, scenarii fără modificarea datelor, CSV și imprimare.
- [x] Cheltuielile reale rămân contabilizate după anularea unei rezervări sau deselectarea unui produs.
- [x] Accommodation manager, nopți × tarif + taxe, status, link, notițe și facilități personalizate; comparator până la 4 proprietăți.
- [x] Transport manager cu toate cele 9 poziții inițiale; date/ore, link, status și câmpuri personalizate.
- [ ] Reduceri săptămânale/lunare automate, costuri comune cu split, recurențe și subcategorii financiare dedicate.
- [ ] Transfer automat al sumelor din fondurile generale în cheltuieli detaliate. Fondurile se ajustează manual pentru a evita dubla alocare.
- [ ] Curs valutar live, burn rate, proiecție calendaristică, cash/card, spending timeline și calendar de cheltuieli.
- [ ] Calculatoare dedicate de conexiuni, escale, aeroporturi, scuter și verificări automate ale documentelor de închiriere.

## Phase 4 — Gear manager, packing list

- [x] Toate cele 139 de produse/servicii, fără duplicate de nume; 14 produse selectate însumând 1.550 RON.
- [x] CRUD, selecție pe rezultatele filtrate, căutare, categorie/destinație/status/cost/favorite, sortare nume/preț/greutate/datǎ, grid/list, export JSON/CSV și import JSON validat cu deduplicare și confirmare.
- [x] Cantitate, greutate și volum editabile, prioritate, link, status, notițe, favorite.
- [x] Bagaje configurabile, drag între bagaje, alternativă accesibilă prin select, checkbox împachetare, greutate per bagaj și total, limite și kg/lb.
- [x] Greutăți necunoscute marcate explicit. Avertisment de exces de greutate și power bank în bagajul numit „Bagaj de cală”.
- [x] Mesaj de verificare a compatibilității carcasei și a regulilor transportatorului.
- [ ] Kanban gear, comparator produse/alternative, import CSV, sortare după prioritate și progress achiziții specializat în pagina gear.
- [ ] Volum cumulat al bagajelor, motor configurabil pentru lichide/restricții/documente și detectare completă a compatibilităților.
- [ ] Adăugarea automată a echipamentului necesar unei activități.

## Phase 5 — Experiences, diving, trekking, beaches, map

- [x] Corecție Explorează: fotografii locale pe carduri și în detalii, inclusiv în list view și pentru înregistrările vechi fără `image`; fotografiile de categorie/destinație sunt etichetate; URL foto personalizat editabil. Verificat în browser pe toate cele 5 pagini (130/22/9/41/14 carduri), inclusiv list view și mobil fără overflow.

- [x] Peste 100 de locuri și categorii relevante (130 în seed), favorite, căutare, filtre, detalii, rating, notes/tags, Add to Itinerary și Add to Budget.
- [x] Cataloage scuba, trekking, cascade/plaje și cele 13 locuri de scufundare cerute.
- [x] Diving log și hiking log cu CRUD, câmpuri comune + detalii personalizate, agregate ore/km și calculator manual de cost.
- [x] Recomandări oficiale DAN cu link, data consultării și limitele interpretării; fără adâncimi, vizibilități, certificări sau prețuri inventate.
- [x] Leaflet + atribuire OSM, puncte manuale, filtre categorie/favorite, popup, geolocație la cerere, fit bounds, fullscreen, import GPX temporar și export GeoJSON.
- [x] Măsurare în linie dreaptă, etichetată; nu sunt simulate rute rutiere.
- [ ] Marker clustering, set verificat de coordonate pentru obiective, GPX persistent și rute furnizate de un serviciu dedicat.
- [ ] Date specializate documentate despre trasee/dive sites (adâncime, elevare, dificultate reală, accesibilitate, curenți, risc etc.).
- [ ] Filtre specializate de durată/dificultate/efort/sezon, beach explorer cu aglomerație/facilități și echipament necesar validat.
- [ ] Calculator dedicat dive-to-flight și detectarea tuturor conflictelor cu zboruri pe fusuri orare diferite.

## Phase 6 — Remote work, food, weather

- [x] Ceasuri IANA București/Bangkok, program orientativ, task-uri, clienți, proiecte, work sessions, ore/venit și raport cu bugetul.
- [x] Pomodoro start/pause/reset și înregistrarea timpului efectiv; coworking și internet logs prin editorul comun.
- [x] Calculator orientativ consum date mobile; rata de venit se simulează local în pagină.
- [x] 14 preparate inițiale, favorite, rating/status, linkuri de restaurante și calculator buget alimentar.
- [x] Open-Meteo live pe 7 zile: temperatură, umiditate, precipitații, vânt, UV, răsărit/apus; loading și eroare explicite.
- [x] Distincție explicită între vremea actuală și iunie 2027, care este în afara orizontului de prognoză.
- [ ] Calendar de lucru dedicat, program zilnic editabil, focus fullscreen, timer persistent între pagini și work-life balance score.
- [ ] Legături relaționale dedicate clienți→proiecte→sesiuni și tarife facturabile persistente.
- [ ] Fotografii și descrieri culinare detaliate documentate; lista de restaurante nu include operatori inventați.
- [ ] Climatologie istorică, date maritime și sugestii meteo personalizate pe evenimente.

## Phase 7 — Documents, journal, gallery, bucket list

- [x] Checklist documente, status, deadline, expirare, URL oficial și notițe; contacte de urgență CRUD.
- [x] Nu sunt acceptate upload-uri de documente sensibile; stocarea locală nu este prezentată ca seif criptat.
- [x] Jurnal CRUD, text, descriere, dată, destinație, tags, rating, favorite și detalii personalizate; export Markdown/JSON și print.
- [x] Galerie masonry, upload JPG/PNG/WebP cu redimensionare, IndexedDB, albume pe destinație, legende/tags/date, favorite, lightbox/Embla manual și ștergere cu Undo.
- [x] 20 obiective bucket list inițiale, obiective proprii și bifare.
- [ ] Rich text editor, jurnal calendar/timeline vizual dedicat și legături foto↔jurnal↔activitate.
- [ ] Albume pe activitate, autoplay slideshow, deschiderea exactă a fotografiei apăsate în lightbox.
- [ ] Reminders programate/notifications OS, surse verificate pentru spitale/farmacii/ambasadă.
- [ ] Fotografii atașate obiectivelor, achievements și milestones.

## Phase 8 — Smart planner, PWA, export/import, settings

- [x] Smart planner local: suprapuneri de evenimente/work, rezervări lipsă, depășire buget și propunere explicită de pauză, aplicată numai prin confirmare.
- [x] Backup complet JSON cu fotografii base64, restaurare validată și confirmată, JSON metadata, CSV, ICS și Markdown journal.
- [x] Undo, confirmări înainte de ștergere/reset, autosave, theme/accent, monedă și ascunderea modulelor.
- [x] PWA cu manifest, iconuri 192/512, service worker și precache al aplicației/fonturilor/fotografiilor locale.
- [x] Modificările sunt disponibile local offline; hărțile și vremea live necesită internet.
- [ ] Traducere integrală RO/EN: navigarea și o parte a dashboard-ului sunt bilingve, restul interfeței/conținutului rămân în română.
- [ ] Unități imperiale integrale: conversia este implementată pentru greutățile bagajelor; câmpurile de intrare sunt metrice.
- [ ] Smart planner complet: recomandări după buget/timp, grupare geografică, duplicare gear, alternative ieftine, muncă vs. explorare la nivel granular și optimizare cu diff pentru multiple schimbări.
- [ ] Favorites hub global dedicat, widget-uri reordonabile și notificări marcabile ca citite.

## Phase 9 — QA, accessibility, performance

- [x] Unit/integration tests pentru bugete, conversii, date, nopți, greutăți, relații, exporturi, clonare, CRUD, reload și Undo.
- [x] Smoke în browser pe toate cele 22 rute fără erori JavaScript.
- [x] Fluxuri browser: expense CRUD + reload + Undo, durată destinație + sincronizare cazare, packing, temă, validare formular, ICS, upload foto + reload, backup + restore și navigare mobilă.
- [x] Capturi și verificare responsive la 1440 și 390 px, fără overflow de pagină pe fluxurile principale.
- [x] Smoke în Chromium și WebKit, inclusiv creare cheltuială și persistență.
- [x] Dialoguri Radix cu focus management, label-uri/aria, skip link, focus vizibil, alternative keyboard pentru ordonarea rutei și bagaje, reduced motion.
- [x] Fotografii WebP locale (~485 KB total), fonturi locale, pagini lazy, chart/map încărcate separat.
- [x] Audit npm: zero vulnerabilități după actualizarea test/lint dependencies și override `glob`.
- [ ] Audit WCAG complet cu contrast pentru toate culorile de accent și toate combinațiile dark/light.
- [ ] Testare Firefox, Safari real/iOS/Android și comportament instalare PWA pe dispozitive fizice.
- [ ] Validarea tuturor fluxurilor specializate și profilare performanță pe dispozitive lente.

## Verificarea finală

| Verificare | Rezultat |
| --- | --- |
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm test` | 16 teste, 2 fișiere — PASS |
| Playwright Chromium | 8 teste — PASS; smoke pe 22 rute inclus |
| Smoke WebKit | Dashboard, formular cheltuială, salvare și reload — PASS |
| Responsive | 1440 px și 390 px; fluxurile principale fără overflow orizontal |
| `npm run build` | PASS; pagini și biblioteci împărțite în chunk-uri; toate sub 500 KB |
| PWA offline în build de producție | Service worker activ; navigare către Packing offline; bifare și reload persistent — PASS |
| `npm audit` | 0 vulnerabilități |

Build-ul PWA pre-cache-uiește 51 de resurse (~2,2 MB), inclusiv fonturi locale și fotografiile optimizate. Cele două avertismente Rollup sunt despre comentarii `@__PURE__` din Zod; comentariile sunt eliminate la build și nu împiedică generarea aplicației. Nu a fost revendicată testarea Safari pe hardware Apple sau Firefox.

În timpul dezvoltării, schimbările de dependențe au produs un cache Vite vechi pe Windows (`504 Outdated Optimize Dep`). Serverul a fost repornit cu `--force`, apoi toate cele 8 teste browser au trecut. Nu există acest blocaj în build-ul static verificat.

## Arhitectură și transparență

Repository local → store versionat → editor/colecții comune → pagini lazy. Modelele de domeniu sunt aliasuri discriminante ale unui model comun cu detalii extensibile; nu sunt încă scheme specializate pentru fiecare manager. Schema actuală poate fi înlocuită gradual fără ca paginile să acceseze direct backend-ul.

Catalogul evită datele inventate: prețurile necompletate și greutățile necunoscute sunt explicit orientative/necunoscute, iar harta pornește fără puncte fabricate. Nu există servicii plătite, chei API sau autentificare obligatorie.
