import type { ExperienceGuide } from "./experienceGuideTypes";

const site = (summary: string, overview: string, suggestedVisit: string, slug: string, offshore = false): ExperienceGuide => ({
  summary, overview, suggestedVisit,
  access: "Se vizitează printr-un centru de scufundări. La rezervare comunică certificarea și ultima scufundare; ghidul stabilește ruta și adâncimea potrivite condițiilor și grupului. Numele sitului nu reprezintă o confirmare de rezervare.",
  time: offshore ? "O zi sau o ieșire extinsă cu barca" : "Rezervă o jumătate de zi pentru ieșire",
  effort: "Scufundare · nivel confirmat de centru",
  sources: ["https://www.blackturtledive.com/koh-tao-dive-sites/" + slug + "/"],
});

export const guidesDiving: Record<string, ExperienceGuide> = {
  "Chumphon Pinnacle": site(
    "Masiv subacvatic de granit în largul Koh Tao, cu anemone pe partea superioară și bancuri de pești în jur. O experiență de apă deschisă, diferită de scufundările din golfurile de lângă plajă.",
    "Relieful urcă din adânc spre suprafață, iar interesul este atât pe stâncă, cât și în apa din jur. Poți observa pești de recif și bancuri mai mari; întâlnirile cu rechini-balenă sunt posibile, dar niciodată garantate. Vizibilitatea poate schimba complet impresia sitului.",
    "Alege ieșirea după nivel și condiții, nu doar după fotografiile cu animale mari. Păstrează timp pentru briefing, traversare și intervalele la suprafață.", "chumphon-pinnacle", true),
  "Southwest Pinnacle": site(
    "Grup de vârfuri stâncoase scufundate la sud-vest de Koh Tao, cu anemone, pești de recif și spațiu deschis între formațiuni. Un peisaj subacvatic care seamănă cu o mică creastă de munte.",
    "Interesul vine din trecerea vizuală de la un vârf la altul și din observarea vieții de pe stânci. Situl este în larg, deci curentul și vizibilitatea pot fi mai importante decât într-un golf adăpostit.",
    "Discută cu centrul dacă este potrivit pentru experiența ta recentă. Lasă flexibilitate pentru schimbarea sitului dacă marea nu permite o ieșire bună.", "south-west-pinnacle", true),
  "Sail Rock": {
    ...site(
      "Stâncă izolată între Koh Phangan și Koh Tao, care continuă sub apă în pereți și formațiuni populate de pești. O excursie dedicată în larg, cu accent pe relieful vertical și bancurile din jur.",
      "Sail Rock se recunoaște și de la suprafață. Sub apă, pereții și spațiul deschis creează o experiență diferită de un recif de plajă. Situl are și formațiunea numită Chimney; explorarea ei nu este obligatorie și depinde de pregătire și de planul ghidului.",
      "Rezervă timp pentru traversare și o zi mai lungă pe barcă. Confirmă portul de plecare: excursiile din Koh Tao și Koh Phangan nu au aceeași logistică.", "sail-rock", true),
    sources: ["https://www.blackturtledive.com/fun-diving-koh-tao/sail-rock-dive-trips/"],
  },
  "HTMS Sattakut": site(
    "Epavă militară scufundată intenționat în 2011 pentru a crea un sit de diving. Silueta navei, puntea și tunurile oferă o experiență foarte diferită de relieful unui recif natural.",
    "Poți explora exteriorul structurii și peștii care folosesc epava ca adăpost. Vizibilitatea poate fi redusă, iar partea principală a navei este la adâncime. O vizită în jurul epavei nu implică intrarea în interior; aceasta cere pregătire specifică și un plan separat.",
    "Alege situl numai după discuția cu centrul despre nivel și flotabilitate. Pentru fotografii, imaginează-ți cadre cu structura navei și viața marină, nu o plimbare prin încăperi.", "htms-sattakut"),
  "White Rock": site(
    "Sistem de formațiuni de granit și coral în largul coastei vestice, cu o mare varietate de pești. Este folosit atât pentru scufundări de zi, cât și pentru ieșiri nocturne organizate.",
    "Relieful alternează stânca acoperită de viață cu zonele de nisip. Merită explorat lent: detaliile din crăpături, peștii de recif și schimbarea comportamentului la lăsarea întunericului pot fi mai interesante decât distanța parcursă.",
    "Alege o ieșire de zi pentru familiarizare sau una nocturnă dacă ai pregătirea potrivită. Lasă ghidul să adapteze ruta la grup și condiții.", "white-rock"),
  "Japanese Gardens": site(
    "Recif într-un golf de pe partea estică a Koh Nang Yuan, numit pentru aspectul de grădină al coralilor. O experiență axată pe detalii, lumină și pești de recif, în locul epavelor sau pereților adânci.",
    "Formațiunile de coral dau un peisaj variat la o scară mică. Situl este folosit și pentru instruire, dar asta nu înseamnă că orice zi sau orice zonă este potrivită automat unui începător.",
    "Explorează lent și lasă spațiu față de coral. Clarifică dacă programul este snorkeling, o introducere cu instructor sau o scufundare pentru persoane certificate.", "japanese-gardens"),
  "Twins": site(
    "Formațiuni de granit lângă Koh Nang Yuan, înconjurate de nisip și coral. Un sit cunoscut pentru observarea vieții de recif și pentru exerciții de flotabilitate în zonele potrivite.",
    "În jurul grupurilor de bolovani găsești perspective diferite și detalii mici: pești de recif, anemone și viețuitoare ascunse în crăpături. Numele Twins nu înseamnă că întreaga scufundare se reduce la două stânci identice.",
    "Păstrează ritmul lent și discută dacă dorești fotografii sau exersarea flotabilității. Evită să te apropii de coral doar pentru a obține un cadru.", "twins-pinnacle"),
  "Green Rock": site(
    "Ansamblu de bolovani și pasaje subacvatice la nord-vest de Koh Nang Yuan. Interesul principal este relieful tridimensional și viața marină din jurul formațiunilor.",
    "Stâncile creează culoare, umbre și deschideri care schimbă perspectiva. Trecerea prin spații înguste nu este necesară pentru a vedea situl; alegerea lor depinde de pregătire, controlul flotabilității și planul instructorului sau ghidului.",
    "Alege o explorare adaptată nivelului tău și spune dinainte dacă nu dorești pasaje. Privirea de la exterior oferă deja multă varietate.", "green-rock"),
  "Shark Island": site(
    "Insuliță stâncoasă în largul sud-estului Koh Tao, înconjurată de zone de coral și relief subacvatic variat. Este un sit de scufundare distinct de Shark Bay.",
    "Experiența se desfășoară în jurul insuliței, nu pe o plajă. Peisajul de sub apă și speciile observate diferă între laturi, iar curentul poate influența partea aleasă de ghid. Numele nu este o promisiune de rechini.",
    "Confirmă care parte a sitului se vizitează și dacă nivelul grupului este potrivit. Păstrează flexibilitate pentru o alternativă mai adăpostită.", "shark-island"),
  "Aow Leuk": {
    ...site(
      "Scufundare în golful Aow Leuk, unde zonele de nisip se întâlnesc cu reciful de pe margini. Potrivită pentru o explorare atentă a peștilor și coralilor, cu un cadru de golf în locul unui sit în larg.",
      "Această fișă descrie ieșirea cu echipament scuba, separată de vizita pe plajă. Poți observa relieful recifului și viața marină de aproape, păstrând distanță față de coral și urmând ruta aleasă de instructor.",
      "Clarifică dacă plecarea se face cu barca sau din apropierea golfului și ce este inclus în echipament. Păstrează pauza de plajă ca activitate separată.", "aow-leuk"),
    sources: ["https://www.blackturtledive.com/fun-diving-koh-tao/"],
  },
  "Mango Bay": {
    ...site(
      "Scufundare într-un golf din nordul Koh Tao, cu recif și zone nisipoase folosite și pentru instruire. O experiență diferită de simpla oprire la snorkeling de pe o barcă de tur.",
      "În apă, accentul poate fi pus pe observarea peștilor, a coralilor și pe o explorare fără grabă. Pentru participanții aflați la curs, o parte din timp este dedicată abilităților, nu doar plimbării subacvatice.",
      "Spune centrului dacă dorești instruire sau fun diving. Întreabă cât timp este pe barcă și cum se organizează grupurile după experiență.", "mango-bay"),
    sources: ["https://www.blackturtledive.com/fun-diving-koh-tao/"],
  },
  "Hin Wong": site(
    "Zonă de diving de pe coasta estică. Numele «Hin Wong» poate desemna golful sau situl mai adânc Hin Wong Pinnacle; este important să precizezi care variantă intră în excursie.",
    "Golful oferă un cadru apropiat de țărm, în timp ce Pinnacle este o formațiune separată, în largul zonei Hin Wong. Relieful și cerințele de experiență nu sunt identice. Fișa păstrează această diferență în loc să prezinte o singură adâncime pentru ambele.",
    "Cere numele complet al sitului înainte de rezervare. Dacă este Hin Wong Pinnacle, discută potrivirea pentru certificarea și experiența ta recentă.", "hin-wong-pinnacle"),
  "Red Rock": site(
    "Pilon de granit de pe partea estică a Koh Nang Yuan, folosit uneori ca început al unei scufundări de-a lungul coastei spre Japanese Gardens. O combinație de relief stâncos și recif.",
    "Începutul poate urmări stânca izolată, apoi peisajul se schimbă spre bolovanii și coralul de lângă insulă. Există și pasaje între formațiuni, dar ruta exactă depinde de nivelul grupului și de condiții.",
    "Întreabă dacă se face un circuit în jurul pilonului sau o scufundare cu ieșire în alt punct. Nu presupune că toate variantele includ aceleași pasaje.", "red-rock-pinnacle"),
};

export const guidesCourses: Record<string, ExperienceGuide> = {
  "Discover Scuba Diving": {
    summary: "Prima experiență cu echipament scuba, sub supravegherea unui instructor. Înveți elementele de bază și exersezi înainte de partea de explorare; nu este o certificare completă de scafandru.",
    overview: "Programul este pentru a descoperi cum se simte respirația prin regulator și deplasarea sub apă. Include explicații, familiarizarea cu echipamentul și exerciții într-un mediu controlat. Explorarea depinde de confortul participantului și de evaluarea instructorului.",
    access: "Rezervă direct la un centru și completează evaluarea cerută înainte de activitate. Clarifică numărul de participanți, limba instructorului și dacă o scufundare în mare este inclusă.",
    suggestedVisit: "Păstrează o jumătate de zi fără alte activități grăbite. Alege după timpul acordat instruirii și confortului, nu doar după numărul de fotografii incluse.",
    time: "De regulă o jumătate de zi; confirmă programul", effort: "Începător · instructor obligatoriu",
    sources: ["https://www.padi.com/courses/discover-scuba-diving"],
  },
  "Open Water Diver": {
    summary: "Curs de certificare pentru începători, cu teorie, exerciții în apă protejată și scufundări de instruire. Este o parte importantă a călătoriei, cu mai multe sesiuni, nu o simplă excursie de o oră.",
    overview: "Înveți să folosești echipamentul, să comunici sub apă și să lucrezi cu un partener, apoi aplici abilitățile în scufundări supravegheate. Ritmul trebuie să lase timp pentru înțelegere și practică; certificarea presupune îndeplinirea cerințelor cursului.",
    access: "Compară programul complet, materialele, echipamentul și costurile de certificare. Confirmă evaluarea medicală cerută și cerințele de înot înainte de plata cursului.",
    suggestedVisit: "Rezervă mai multe zile consecutive și evită un itinerar fără marjă. Cere centrului să coordoneze programul cu transferurile și zborurile tale.",
    time: "Mai multe zile; frecvent 2–4 zile", effort: "Curs pentru începători",
    sources: ["https://www.padi.com/courses/open-water-diver"],
  },
  "Advanced Open Water": {
    summary: "Continuare practică pentru scafandri deja certificați, prin scufundări tematice cu instructor. Explorezi direcții precum orientarea, controlul în apă și alte specializări, în funcție de program.",
    overview: "Cursul extinde experiența după nivelul de bază. Nu înseamnă că trebuie să fii deja expert, dar presupune o certificare de intrare și exersarea abilităților existente. Temele și siturile se aleg cu centrul, nu doar dintr-o listă de locuri spectaculoase.",
    access: "Prezintă certificarea și istoricul recent. Cere lista scufundărilor incluse și discută ce teme îți sunt utile, precum flotabilitatea sau fotografia.",
    suggestedVisit: "Alege obiective de învățare clare și lasă timp între zile. Nu transforma finalizarea cursului într-o cursă înaintea următorului transfer.",
    time: "Mai multe sesiuni, conform centrului", effort: "Pentru scafandri certificați",
    sources: ["https://www.padi.com/courses/advanced-open-water"],
  },
  "Fun Dives": {
    summary: "Scufundări de explorare pentru persoane deja certificate, cu ghid și situri alese după condiții. Accentul este pe peisaj și viața marină, nu pe obținerea unei noi certificări.",
    overview: "O ieșire poate combina mai multe situri, briefinguri și pauze la suprafață. Experiența diferă mult între un recif de golf, o formațiune în larg și o epavă, așa că spune centrului ce vrei să vezi și la ce te simți confortabil.",
    access: "Prezintă certificarea, numărul aproximativ de scufundări și data ultimei ieșiri. Dacă ai avut o pauză lungă, discută o sesiune de reacomodare.",
    suggestedVisit: "Alege grupul și siturile după nivel, apoi lasă ziua flexibilă pentru schimbări de vreme. Clarifică echipamentul și transferul incluse.",
    time: "Jumătate de zi sau o zi", effort: "Certificare necesară",
    sources: ["https://www.blackturtledive.com/fun-diving-koh-tao/"],
  },
  "Refresher Dive": {
    summary: "Sesiune de reacomodare pentru scafandri certificați care nu au mai intrat de ceva vreme în apă. Reiei echipamentul și abilitățile de bază înainte de o excursie mai ambițioasă.",
    overview: "Scopul este să recapeți confort și control, cu timp pentru întrebări și practică. Formatul poate include recapitulare teoretică și o sesiune în apă; nu toate ofertele numite «refresher» au exact același conținut.",
    access: "Spune centrului cât a durat pauza și ce abilități vrei să revezi. Întreabă dacă programul include o scufundare de explorare sau doar instruirea de reacomodare.",
    suggestedVisit: "Pune sesiunea la începutul șederii în Koh Tao, înaintea epavelor sau ieșirilor în larg. Lasă ritmul să fie stabilit după confortul tău.",
    time: "O sesiune sau jumătate de zi", effort: "Reacomodare ghidată",
    sources: ["https://www.padi.com/us/en-gb/education/specialty-courses"],
  },
  "Freediving certification": {
    summary: "Curs de scufundare în apnee, fără butelie, cu instructor și proceduri de lucru în echipă. Accentul este pe tehnică, relaxare și siguranță, nu pe atingerea rapidă a unei adâncimi.",
    overview: "Programul poate include teorie, exerciții controlate și sesiuni în apă deschisă, după nivelul ales. Este o disciplină diferită de scuba și de snorkelingul recreațional; progresul depinde de confort și de îndeplinirea cerințelor cursului.",
    access: "Confirmă agenția, nivelul, cerințele de intrare și evaluarea necesară. Alege un instructor calificat și practică numai în cadrul procedurilor de supraveghere învățate, niciodată singur.",
    suggestedVisit: "Rezervă mai multe sesiuni fără presiunea unui record. Discută programul înainte de a combina cursul cu alte activități în apă.",
    time: "Mai multe sesiuni, după nivel", effort: "Curs cu instructor",
    sources: ["https://www.padi.com/courses/freediver"],
  },
  "Night Diving": {
    summary: "Scufundare organizată după lăsarea întunericului, cu lanternă și briefing specific. Un recif familiar capătă alt aspect, iar atenția se mută spre detalii și viețuitoarele active noaptea.",
    overview: "Lumina lanternei restrânge câmpul vizual și evidențiază culori sau forme pe care ziua le treci cu vederea. Comunicarea și orientarea sunt diferite, așa că experiența trebuie adaptată pregătirii și confortului tău.",
    access: "Verifică cerințele centrului și echipamentul inclus. Dacă este prima experiență nocturnă, spune asta explicit pentru a primi formatul potrivit de instruire și supraveghere.",
    suggestedVisit: "Păstrează seara liberă pentru pregătire și debriefing. Nu porni de la ideea că întunericul garantează o anumită specie sau un spectacol bioluminescent.",
    time: "O seară", effort: "Certificare și pregătire adecvate",
    sources: ["https://www.padi.com/courses/night-diver"],
  },
  "Underwater Photography": {
    summary: "Sesiune de fotografie subacvatică în care lucrezi la lumină, compoziție și apropierea controlată de subiect. Calitatea imaginii începe cu stabilitatea în apă și respectul față de recif.",
    overview: "Poți urmări cadre largi cu peisaj sau detalii ale vieții marine. Camera adaugă o sarcină în plus, de aceea o sesiune cu obiective simple este mai utilă decât încercarea de a fotografia totul într-o singură scufundare.",
    access: "Clarifică dacă oferta este curs, închiriere de cameră sau scufundare ghidată pentru fotografi. Confirmă cerințele de certificare, echipamentul și modul în care primești imaginile.",
    suggestedVisit: "Alege un singur obiectiv, precum expunerea sau cadrele largi. Păstrează distanță față de animale și nu te sprijini de coral pentru stabilitate.",
    time: "O ieșire sau un curs scurt", effort: "Control bun în apă",
    sources: ["https://www.padi.com/courses/digital-underwater-photographer"],
  },
  "Marine Conservation Diving": {
    summary: "Scufundare educativă legată de observarea ecosistemului și de protejarea recifului. Poate include identificarea speciilor, monitorizare sau colectarea controlată a deșeurilor, după proiect și pregătire.",
    overview: "Nu orice activitate de conservare presupune plantarea coralilor. Unele programe se concentrează pe date, comportamentul responsabil și înțelegerea habitatelor. Intervențiile asupra recifului trebuie făcute doar în cadrul proiectelor autorizate și al instruirii potrivite.",
    access: "Cere descrierea proiectului, partenerii și sarcina concretă a participanților. Verifică nivelul de scufundare cerut și dacă datele sau deșeurile colectate intră într-un proces real de monitorizare.",
    suggestedVisit: "Alege o activitate cu briefing și discuție după scufundare. Păstrează în jurnal ce ai observat și ce ai învățat, nu doar numărul de fotografii.",
    time: "Jumătate de zi sau program dedicat", effort: "După activitate și certificare",
    sources: ["https://www.blackturtledive.com/conservation/marine-conservation-courses/artificial-dive-sites/"],
  },
};
