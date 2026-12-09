import type {
  HealthGuide,
  HealthSourceReference,
  MedicalKitItem,
  WaterTreatmentProduct,
} from "./model";
export const sources: Record<string, HealthSourceReference> = {
  grayl: {
    title: "GRAYL · GeoPress technical specifications",
    url: "https://grayl.com/pages/geopress-tech-specs",
    checkedAt: "2026-12-09",
    category: "Water treatment",
  },
  lifestraw: {
    title: "LifeStraw · Filter versus purifier",
    url: "https://help.lifestraw.com/en-US/water-filter-vs-water-purifier-%7C-do-i-need-to-use-purification-tablets-or-boil-water-with-your-products-4008358",
    checkedAt: "2026-12-09",
    category: "Water treatment",
  },
  thailand: {
    title: "CDC Yellow Book · Thailand",
    url: "https://www.cdc.gov/yellow-book/hcp/asia/thailand.html",
    checkedAt: "2026-12-09",
    updatedAt: "2026-10-05",
    category: "Travel health",
  },
  food: {
    title: "CDC · Food and water precautions",
    url: "https://www.cdc.gov/yellow-book/hcp/preparing-international-travelers/food-and-water-precautions-for-travelers.html",
    checkedAt: "2026-12-09",
    updatedAt: "2025-04-23",
    category: "Food & water",
  },
  diarrhea: {
    title: "CDC · Travelers’ diarrhea",
    url: "https://www.cdc.gov/yellow-book/hcp/preparing-international-travelers/travelers-diarrhea.html",
    checkedAt: "2026-12-09",
    updatedAt: "2026-03-24",
    category: "Medical kit",
  },
  dan: {
    title: "DAN · Flying after diving",
    url: "https://world.dan.org/health-medicine/health-resources/diseases-conditions/flying-after-diving/",
    checkedAt: "2026-12-09",
    category: "Diving",
  },
  emergency: {
    title: "Thailand Government · Emergency telephone numbers",
    url: "https://thailand.go.th/public/issue-focus-detail/003_003?hl=en",
    checkedAt: "2026-12-09",
    updatedAt: "2023-01-16",
    category: "Emergency",
  },
};
export const sections = [
  ["overview", "Health Overview", "Privire de ansamblu"],
  ["water", "Water Safety", "Siguranța apei"],
  ["hydration", "Hydration Tracker", "Hidratare"],
  ["food", "Food Safety", "Siguranța alimentară"],
  ["meal", "Food Journal", "Jurnal alimentar"],
  ["kit", "Medical Kit", "Trusă medicală"],
  ["vaccine", "Vaccination Planner", "Vaccinuri & consultații"],
  ["risks", "Tropical Risks", "Riscuri tropicale"],
  ["symptom", "Symptoms Journal", "Jurnal de simptome"],
  ["adventure", "Adventure Safety", "Siguranța aventurilor"],
  ["facility", "Medical Facilities", "Facilități medicale"],
  ["insurance", "Insurance", "Asigurări"],
  ["emergency", "Emergency Center", "Urgențe"],
  ["settings", "Health Settings", "Setări sănătate"],
] as const;
export const images = {
  hero: "/images/health-bungalow.webp",
  water: "/images/health-water.webp",
  food: "/images/pad-thai.webp",
  kit: "/images/health-kit.webp",
  adventure: "/images/phaeng.webp",
};
const waterRows = [
  [
    "sealed",
    "Apă îmbuteliată sigilată",
    "Sealed bottled water",
    "Lower / Mai redus",
    "Verifică sigiliul și proveniența. / Check seal and supplier.",
  ],
  [
    "tap",
    "Apă de la robinet",
    "Tap water",
    "Avoid direct use / Evită consumul direct",
    "Nu presupune potabilitate. / Do not assume it is potable.",
  ],
  [
    "dispenser",
    "Dozatoare",
    "Water dispensers",
    "Check / Verifică",
    "Verifică sursa și întreținerea. / Check supply and maintenance.",
  ],
  [
    "coconut",
    "Apă de cocos",
    "Fresh coconut water",
    "Lower / Mai redus",
    "Verifică deschiderea și ustensilele. / Check opening and utensils.",
  ],
  [
    "ice",
    "Gheață industrială",
    "Commercial ice",
    "Check / Verifică",
    "Verifică sursa și manipularea. / Check origin and handling.",
  ],
  [
    "unknown-ice",
    "Gheață necunoscută",
    "Unknown ice",
    "Avoid / Evită",
    "Alege băuturi fără gheață. / Choose drinks without ice.",
  ],
  [
    "spring",
    "Izvoare",
    "Springs",
    "Treat / Tratează",
    "Necesită tratare adecvată. / Requires appropriate treatment.",
  ],
  [
    "waterfall",
    "Cascade",
    "Waterfalls",
    "Treat / Tratează",
    "Aspectul limpede nu indică potabilitate. / Clear water is not proof of safety.",
  ],
  [
    "boiled",
    "Apă fiartă",
    "Boiled water",
    "Check / Verifică",
    "Fierberea reduce riscul microbiologic. / Boiling reduces microbial risk.",
  ],
  [
    "filtered",
    "Apă filtrată",
    "Filtered water",
    "Check / Verifică",
    "Protecția depinde de tehnologie. / Protection depends on technology.",
  ],
  [
    "rain",
    "Apă de ploaie",
    "Collected rainwater",
    "Treat / Tratează",
    "Colectarea poate contamina apa. / Collection can contaminate water.",
  ],
  [
    "sea",
    "Apă de mare",
    "Seawater",
    "Not potable / Nepotabilă",
    "Nu bea apă de mare. / Do not drink seawater.",
  ],
];
export const waterGuides: HealthGuide[] = waterRows.map(
  ([id, title, en, risk, advice]) => ({
    id,
    title,
    en,
    risk,
    advice,
    category: "Water",
    description:
      "Posibile bacterii, virusuri, paraziți sau contaminanți chimici, în funcție de sursă. / Possible microbes or chemicals, depending on source.",
    limits:
      "Fierberea și filtrele uzuale nu elimină sărurile sau toți contaminanții chimici. Urmează instrucțiunile produsului. Nicio categorie nu garantează siguranța. / Boiling and ordinary filters do not remove salts or every chemical. Follow product instructions; no category guarantees safety.",
    image: images.water,
    source: "food",
  }),
);
const foodRows = [
  [
    "Lower / Mai redus",
    "Pad Thai pe loc|Curry fierbinte|Supe fierbinți|Carne bine preparată|Pește bine preparat|Orez proaspăt gătit|Fructe curățate personal|Ouă bine preparate|Produse sigilate",
    "Fresh Pad Thai|Hot curry|Hot soups|Fully cooked meat|Fully cooked fish|Fresh cooked rice|Self-peeled fruit|Fully cooked eggs|Sealed products",
  ],
  [
    "Extra care / Atenție",
    "Smoothie-uri|Sucuri proaspete|Salate crude|Fructe tăiate|Sosuri la temperatura camerei|Bufete|Orez păstrat necorespunzător|Mâncare reîncălzită|Gheață necunoscută",
    "Smoothies|Fresh juices|Raw salads|Cut fruit|Room-temperature sauces|Buffets|Improperly stored rice|Reheated food|Unknown ice",
  ],
  [
    "Higher / Mai ridicat",
    "Fructe de mare crude|Stridii crude|Pește crud|Carne insuficient preparată|Lapte nepasteurizat|Mâncare ținută la căldură|Lanț frigorific incert",
    "Raw seafood|Raw oysters|Raw fish|Undercooked meat|Unpasteurized milk|Food held in heat|Uncertain cold chain",
  ],
];
export const foodGuides: HealthGuide[] = foodRows.flatMap(
  ([risk, ro, en], group) =>
    ro.split("|").map((title, i) => ({
      id: `food-${group}-${i}`,
      title,
      en: en.split("|")[i],
      risk,
      category: "Food",
      description:
        "Riscul depinde de preparare, temperatură, apă și manipulare. / Risk depends on preparation, temperature, water and handling.",
      advice:
        "Preferă preparare completă, servire fierbinte, ustensile curate și separarea crud/gătit. / Prefer thorough cooking, hot service, clean utensils and raw/cooked separation.",
      limits:
        "Popularitatea nu certifică igiena; gătitul nu elimină toate toxinele. / Popularity does not certify hygiene; cooking does not remove every toxin.",
      image: images.food,
      source: "food",
    })),
);
export const riskGuides: HealthGuide[] = [
  ["Dengue", "Dengue", "Insects"],
  ["Chikungunya", "Chikungunya", "Insects"],
  ["Zika", "Zika", "Insects"],
  ["Malarie (regional)", "Malaria (regional)", "Jungle"],
  ["Diareea călătorului", "Travelers’ diarrhea", "Food"],
  ["Intoxicații alimentare", "Foodborne illness", "Food"],
  ["Deshidratare", "Dehydration", "Trekking"],
  ["Insolație", "Heatstroke", "Beach"],
  ["Epuizare termică", "Heat exhaustion", "Beach"],
  ["Arsuri solare", "Sunburn", "Beach"],
  ["Infecții ale rănilor", "Wound infections", "Accommodation"],
  ["Mușcături de animale", "Animal bites", "Animals"],
  ["Rabie", "Rabies", "Animals"],
  ["Înțepături", "Insect bites", "Insects"],
  ["Meduze", "Jellyfish", "Water"],
  ["Arici de mare", "Sea urchins", "Water"],
  ["Accidente de scuter", "Scooter accidents", "Transport"],
  ["Accidente trekking", "Trekking injuries", "Trekking"],
  ["Accidente nautice", "Water activity injuries", "Water"],
  ["Probleme după scufundări", "Diving injuries", "Scuba diving"],
  ["Leptospiroză", "Leptospirosis", "Water"],
].map(([title, en, category], i) => ({
  id: `risk-${i}`,
  title,
  en,
  category,
  risk: "Prevention / Prevenție",
  description:
    "Subiect pentru pregătirea călătoriei, nu instrument de diagnostic. / Travel preparation topic, not a diagnostic tool.",
  advice:
    category === "Insects"
      ? "Repelent conform etichetei, haine protectoare, plase; protecție ziua și noaptea. / Follow repellent label, wear protective clothing and use screens day and night."
      : category === "Animals"
        ? "Evită contactul cu animalele. Mușcăturile sau zgârieturile necesită evaluare medicală promptă. / Avoid animal contact. Bites or scratches need prompt medical assessment."
        : "Discută expunerile și prevenția cu un clinician și cu operatorul activității. / Discuss exposure and prevention with a clinician and your activity operator.",
  limits:
    "Cere ajutor medical pentru simptome severe, persistente sau neobișnuite. / Seek medical help for severe, persistent or unusual symptoms.",
  image:
    category === "Water" || category === "Scuba diving"
      ? "/images/diving-tao.webp"
      : images.adventure,
  source: category === "Scuba diving" ? "dan" : "thailand",
}));
export const products: WaterTreatmentProduct[] = [
  {
    title: "GRAYL GeoPress",
    price: 550,
    capacity: "710 ml · 450 g · GRAYL 2026-12-09",
    protection:
      "Producătorul declară reducerea bacteriilor, protozoarelor și virusurilor pentru GeoPress 24 oz. / The manufacturer claims bacteria, protozoa and virus reduction for the 24 oz GeoPress.",
    limits:
      "Durata cartușului, costul consumabilelor și limitele chimice trebuie verificate înainte de cumpărare. / Verify cartridge life, consumable costs and chemical limitations before purchase.",
    url: "https://grayl.com/pages/geopress-tech-specs",
  },
  {
    title: "LifeStraw Go",
    price: 275,
    capacity: "Model dependent / Depinde de model",
    protection:
      "Filtru bacterii/protozoare; nu presupune protecție antivirală. / Bacteria/protozoa filter; do not assume virus protection.",
    limits:
      "Specificațiile și durata filtrului necesită verificarea modelului. / Check exact model specifications and filter lifetime.",
    url: "https://lifestraw.com/products/lifestraw-go-series-1l",
  },
  {
    title: "Sticlă termoizolantă 1L",
    price: 110,
    capacity: "1 L",
    protection: "Transport, fără purificare / Carrying, no purification",
    limits:
      "Necesită apă potabilă și curățare. / Requires potable water and cleaning.",
    url: "",
  },
  {
    title: "Tablete de dezinfectare a apei",
    price: 50,
    capacity: "Conform etichetei / Per label",
    protection:
      "Depinde de substanță și organism / Depends on substance and organism",
    limits:
      "Respectă timpul de contact și limitările producătorului; nu desalinizare. / Follow contact time and manufacturer limitations; not desalination.",
    url: "",
  },
];
export const kit: MedicalKitItem[] = [
  ["Săruri de rehidratare orală", 25, "Săruri rehidratare"],
  ["Loperamidă", 25],
  ["Termometru digital", 30],
  ["Gel dezinfectant", 15],
  ["Șervețele igienice", 15],
  ["Săpun portabil", 25, "Săpun călătorie"],
  ["Sticlă termoizolantă 1L", 110],
  ["Tablete de dezinfectare a apei", 50],
  ["GRAYL GeoPress", 550],
  ["LifeStraw Go", 275],
  ["Repelent DEET sau icaridină", 50, "Repelent DEET/icaridină"],
  ["Cremă solară SPF 50+", 65, "SPF 50+"],
  ["Trusă compactă de prim ajutor", 90, "Trusă prim ajutor"],
  ["Plasturi pentru bășici", 30, "Plasturi bășici"],
  ["Pensetă", 15],
  ["Gel calmant după înțepături", 30, "Gel după înțepături"],
  ["Kit igienă dentară", 45],
  ["Recipiente pentru cosmetice", 30, "Recipiente cosmetice"],
  ["Balsam de buze SPF", 25, "Balsam buze SPF"],
  ["Plasă de țânțari", 90],
  ["Aparat electric antițânțari", 45],
  ["Comprese sterile", 20],
  ["Bandaj elastic", 25],
  ["Plasturi impermeabili", 25],
  ["Soluție antiseptică pentru răni", 30],
  ["Ser fiziologic", 20],
  ["Mănuși de unică folosință", 15],
  ["Foarfecă medicală compactă", 25],
].map(([title, price, alias]) => ({
  title: String(title),
  price: Number(price),
  aliases: alias ? [String(alias)] : [],
}));
export const vaccines = [
  "Hepatitis A",
  "Hepatitis B",
  "Typhoid",
  "Tetanus",
  "Diphtheria",
  "Pertussis",
  "MMR",
  "Polio",
  "Rabies",
  "Japanese encephalitis",
  "Seasonal vaccines",
  "Other · discuss with doctor",
];
export const templates: Record<string, string[]> = {
  departure: [
    "Consultație planificată / Consultation planned",
    "Vaccinuri discutate cu medicul / Vaccines discussed with clinician",
    "Asigurare confirmată / Insurance confirmed",
    "Plan diving verificat / Diving plan reviewed",
    "Trusă pregătită / Medical kit prepared",
    "Contacte de urgență salvate / Emergency contacts saved",
    "Surse reverificate pentru 2027 / Sources rechecked for 2027",
  ],
  daily: ["Apă / Water", "SPF", "Repelent / Repellent", "Odihnă / Rest"],
  trekking: [
    "Apă pentru traseu / Route water",
    "Încălțăminte / Footwear",
    "Repelent",
    "SPF",
    "Hartă offline / Offline map",
    "Telefon / Phone",
    "Power bank",
    "Lanternă / Headlamp",
    "Trusă / First aid",
    "Prognoză / Forecast",
    "Traseu / Route",
    "Ora întoarcerii / Return time",
    "Contact informat / Contact informed",
  ],
  diving: [
    "Certificare / Certification",
    "Evaluare medicală dacă este necesară / Medical clearance if required",
    "Centru verificat / Verified dive center",
    "Instructor",
    "Asigurare confirmată / Confirmed insurance",
    "Echipament / Equipment",
    "Condiții maritime / Sea conditions",
    "Interval înainte de zbor / Preflight interval",
    "Contacte / Contacts",
    "Plan de urgență / Emergency plan",
  ],
  water: [
    "Condiții maritime / Sea conditions",
    "Curenți / Currents",
    "Vânt / Wind",
    "Flotabilitate / Flotation",
    "Dry bag",
    "SPF",
    "Apă / Water",
    "Telefon protejat / Protected phone",
    "Trafic ambarcațiuni / Boat traffic",
    "Contact",
  ],
  scooter: [
    "Permis / License",
    "Permis internațional dacă este necesar / IDP if required",
    "Cască / Helmet",
    "Asigurare / Insurance",
    "Frâne / Brakes",
    "Anvelope / Tires",
    "Lumini / Lights",
    "Fotografii / Photos",
    "Vreme / Weather",
    "Contacte / Contacts",
  ],
  accommodation: [
    "Sursa apei verificată / Water source checked",
    "Plase la ferestre / Window screens",
    "Plasă la pat / Bed net",
    "Uși / Doors",
    "Aer condiționat / Air conditioning",
    "Fără apă stagnantă / No stagnant water",
    "Repelent disponibil / Repellent available",
    "Haine protectoare / Protective clothing",
  ],
  beach: [
    "SPF",
    "Umbră / Shade",
    "Pălărie / Hat",
    "Apă / Water",
    "Condiții maritime / Sea conditions",
  ],
  transit: [
    "Apă / Water",
    "Documente / Documents",
    "Contacte / Contacts",
    "Odihnă / Rest",
  ],
  work: ["Apă / Water", "Pauze / Breaks", "Odihnă / Rest"],
  restaurant: [
    "Curățenie / Cleanliness",
    "Ustensile / Utensils",
    "Preparat pe loc / Cooked to order",
    "Servit fierbinte / Served hot",
    "Depozitare / Storage",
    "Apă / Water",
    "Gheață / Ice",
    "Separare crud-gătit / Raw-cooked separation",
    "Igiena personalului / Staff hygiene",
    "Experiență / Experience",
    "Valoare / Value",
  ],
};
export const emergencyNumbers = [
  ["Medical Emergency", "1669"],
  ["Tourist Police", "1155"],
  ["Police", "191"],
  ["Fire Emergency", "199"],
];
export const phrases = [
  "I need medical help.",
  "Please call an ambulance.",
  "I need a hospital.",
  "I have a food allergy.",
  "I have severe abdominal pain.",
  "I have difficulty breathing.",
  "I have been bitten by an animal.",
  "I had a scuba diving accident.",
  "Please contact my insurance company.",
];
