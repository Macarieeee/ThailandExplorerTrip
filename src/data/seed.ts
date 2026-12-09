import { enrichExperience } from "./experienceGuides";
import catalog from "./catalog.json";
import type { Database, Kind, RecordItem, Trip } from "../types";
import { day } from "../lib/calculations";
export function record(
  kind: Kind,
  tripId: string,
  values: Partial<RecordItem> = {},
): RecordItem {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    tripId,
    kind,
    title: "",
    category: "General",
    destination: "",
    date: "2027-06-01",
    endDate: "",
    startTime: "09:00",
    endTime: "12:00",
    status: "Idea",
    notes: "",
    description: "",
    estimated: 0,
    actual: 0,
    currency: "RON",
    paid: false,
    favorite: false,
    selected: false,
    packed: false,
    quantity: 1,
    weight: 0,
    volume: 0,
    priority: "Medium",
    nights: 1,
    rate: 0,
    order: 0,
    image: "",
    url: "",
    tags: "",
    luggageId: "",
    sourceId: "",
    lat: null,
    lng: null,
    rating: 0,
    difficulty: "Easy",
    hours: 2,
    distance: 0,
    elevation: 0,
    limit: 7,
    transit: false,
    details: {},
    ...values,
  };
}
export const islands = ["Koh Samui", "Koh Phangan", "Koh Tao"];
export const islandImage = (name: string) =>
  name === "Koh Samui"
    ? "/images/samui.webp"
    : name === "Koh Phangan"
      ? "/images/phangan.webp"
      : name === "Koh Tao"
        ? "/images/panorama.webp"
        : "/images/fallback.svg";
export const diveSites = [
  "Chumphon Pinnacle",
  "Southwest Pinnacle",
  "Sail Rock",
  "HTMS Sattakut",
  "White Rock",
  "Japanese Gardens",
  "Twins",
  "Green Rock",
  "Shark Island",
  "Aow Leuk",
  "Mango Bay",
  "Hin Wong",
  "Red Rock",
];
export function seed(): Database {
  const now = new Date().toISOString(),
    id = crypto.randomUUID();
  const trip: Trip = {
    id,
    tripId: id,
    createdAt: now,
    updatedAt: now,
    name: "Thailand Adventure 2027",
    departure: "București, România",
    startDate: "2027-06-01",
    travelers: 1,
    budget: 13000,
    gearBudget: 1550,
    mode: "Digital Nomad",
  };
  const records: RecordItem[] = [];
  const add = (kind: Kind, v: Partial<RecordItem>) => {
    const r = record(kind, id, v);
    records.push(r);
    return r;
  };
  [...islands, "Bangkok"].forEach((title, i) => {
    const nights = [7, 16, 7, 1][i],
      rate = [140, 130, 160, 145][i];
    add("destination", {
      title,
      destination: title,
      nights,
      rate,
      order: i,
      image: islandImage(title),
      transit: i === 3,
      description: [
        "Ritm lent, plaje cu palmieri și primele zile de explorare.",
        "O bază tropicală pentru aventură, apusuri și muncă remote.",
        "Golfuri ascunse, viewpoint-uri și o lume de descoperit sub apă.",
        "O ultimă oprire înainte de zborul spre casă.",
      ][i],
      notes:
        "Date orientative. Verifică accesul, condițiile și disponibilitatea înainte de plecare.",
    });
    add("accommodation", {
      title: [
        "Jungle bungalow · de găsit",
        "Tropical cottage · de găsit",
        "Beach bungalow · de găsit",
        "Cazare tranzit · de găsit",
      ][i],
      destination: title,
      nights,
      rate,
      date: day(trip.startDate, [0, 7, 23, 30][i]),
      endDate: day(trip.startDate, [7, 23, 30, 31][i]),
      category: "Cazare",
      description:
        "Buget de căutare; nu reprezintă o proprietate sau o rezervare confirmată.",
      details: {
        Internet: "De verificat",
        Bucătărie: "Preferată",
        Terasă: "Preferată",
        Hamac: "Preferat",
      },
    });
  });
  const routes = [
    "București – Bangkok – București",
    "Bangkok – Surat Thani",
    "Surat Thani – Koh Samui",
    "Koh Samui – Koh Phangan",
    "Koh Phangan – Koh Tao",
    "Koh Tao – Bangkok",
    "Transferuri locale",
    "Închiriere scuter",
    "Combustibil",
  ];
  routes.forEach((title, i) =>
    add("transport", {
      title,
      estimated: [3700, 230, 110, 50, 85, 210, 165, 450, 150][i],
      category: i === 0 ? "Zbor internațional" : "Transport intern",
      date: day(trip.startDate, [0, 0, 0, 7, 23, 30, 0, 0, 0][i]),
      description:
        "Estimare din planul inițial. Orarul și operatorul necesită verificare.",
    }),
  );
  [
    ["Mâncare", 1500],
    ["Fond activități", 1100],
    ["Asigurare, internet și diverse", 910],
  ].forEach(([title, estimated]) =>
    add("expense", {
      title: String(title),
      category: String(title),
      estimated: Number(estimated),
      description:
        "Alocare estimativă. Ajustează această rezervă când adaugi costuri individuale.",
    }),
  );
  catalog.gear.forEach((g) =>
    add("gear", {
      ...g,
      description:
        "Preț orientativ din planul personal. Greutatea necunoscută: completează înainte de împachetare.",
      status: g.estimated === 0 ? "Completed" : "Planned",
    }),
  );
  [
    "Rucsac principal 40–45L",
    "Rucsac zilnic 20L",
    "Dry Bag 10L",
    "Bagaj de cală",
    "Bagaj de cabină",
    "Personal item",
  ].forEach((title) =>
    add("luggage", { title, limit: title === "Bagaj de cală" ? 23 : 7 }),
  );
  catalog.days.forEach((title, i) =>
    add("itinerary", {
      title,
      destination:
        i < 7
          ? islands[0]
          : i < 23
            ? islands[1]
            : i < 30
              ? islands[2]
              : "Bangkok",
      date: day(trip.startDate, i),
      status: "Planned",
      category: i >= 30 ? "Transport" : "Explorare",
      order: i,
      notes:
        "Program orientativ din brief. Ajustează orele fiecărei activități.",
    }),
  );
  for (const [destination, places] of Object.entries(catalog.places))
    places.forEach((title) =>
      add("activity", {
        title,
        destination,
        category: /Viewpoint|Rock|Khao Ra|Laem Thian/.test(title)
          ? "Trekking"
          : /Waterfall/.test(title)
            ? "Waterfalls"
            : /Wat|Buddha/.test(title)
              ? "Temples"
              : "Beaches",
        description: `Explorează ${title}, ${destination}. Verifică accesul și condițiile locale; costul nu este încă documentat.`,
        notes: "Coordonate și tarif necunoscute. Adaugă date verificate.",
        favorite: [
          "Bottle Beach Viewpoint",
          "Koh Nang Yuan",
          "Silver Beach",
        ].includes(title),
      }),
    );
  const ideas = [
    "Snorkeling",
    "Kayaking",
    "Paddleboarding",
    "Photography",
    "Yoga",
    "Meditation",
    "Thai massage",
    "Cooking classes",
    "Night markets",
    "Street food",
    "Muay Thai",
    "Coworking",
    "Sunset watching",
    "Stargazing",
    "Beach cleanup",
    "Freediving introduction",
    "Boat tours",
    "Wellness",
    "Local food walk",
    "Sunrise photography",
  ];
  islands.forEach((destination) =>
    ideas.forEach((category) =>
      add("activity", {
        title: `${category} · ${destination}`,
        destination,
        category,
        description:
          "Idee de experiență, fără operator confirmat. Verifică disponibilitatea, costul și condițiile înainte de rezervare.",
        difficulty:
          category === "Freediving introduction"
            ? "Instructor required"
            : "Easy",
      }),
    ),
  );
  diveSites.forEach((title) =>
    add("activity", {
      title,
      destination: "Koh Tao",
      category: "Scuba diving",
      difficulty: "Check certification",
      description:
        "Loc de scufundare din planul inițial. Instructorul trebuie să confirme nivelul, adâncimea și condițiile potrivite. Datele despre vizibilitate și curenți nu sunt confirmate.",
    }),
  );
  [
    "Discover Scuba Diving",
    "Open Water Diver",
    "Advanced Open Water",
    "Fun Dives",
    "Refresher Dive",
    "Freediving certification",
    "Night Diving",
    "Underwater Photography",
    "Marine Conservation Diving",
  ].forEach((title) =>
    add("activity", {
      title,
      destination: "Koh Tao",
      category: "Scuba diving",
      description:
        "Curs sau experiență de discutat cu un centru autorizat. Certificarea, evaluarea medicală și asigurarea necesită verificare.",
    }),
  );
  [
    "Pașaport",
    "Bilete avion",
    "Rezervări cazare",
    "Rezervări feribot",
    "Asigurare medicală",
    "Regim de viză",
    "Thailand Digital Arrival Card",
    "Permis internațional",
    "Permis moto",
    "Certificări scuba",
    "Asigurare diving",
    "Documente dronă",
    "Contacte de urgență",
    "Copii documente",
    "Backup digital",
  ].forEach((title) =>
    add("document", {
      title,
      date: "2027-05-01",
      description:
        "Salvează doar metadate. Cerințele pentru 2027 trebuie verificate înainte de plecare.",
      url: title.includes("Arrival") ? "https://tdac.immigration.go.th/" : "",
    }),
  );
  [
    "Verifică valabilitatea pașaportului",
    "Compară zborurile spre Bangkok",
    "Găsește căsuța din Koh Phangan",
    "Verifică asigurarea pentru activități",
  ].forEach((title) => add("task", { title, date: "2027-05-01" }));
  catalog.bucket.forEach((title) => add("bucket", { title }));
  [
    "Pad Thai",
    "Tom Yum",
    "Tom Kha Gai",
    "Green Curry",
    "Red Curry",
    "Massaman Curry",
    "Khao Pad",
    "Pad Kra Pao",
    "Som Tam",
    "Mango Sticky Rice",
    "Thai iced tea",
    "Coconut ice cream",
    "Fresh coconut",
    "Grilled seafood",
  ].forEach((title) =>
    add("food", {
      title,
      category: "Thai cuisine",
      description:
        "De încercat în călătorie. Prețul, ingredientele și alergenii se verifică la restaurant.",
    }),
  );
  return {
    version: 1,
    trips: [trip],
    activeTripId: id,
    records: records.map(enrichExperience),
    settings: {
      theme: "light",
      accent: "#059669",
      language: "ro",
      currency: "RON",
      units: "metric",
      rates: { RON: 1, EUR: 5, THB: 0.13, USD: 4.6 },
      ratesUpdated: "2026-12-08",
      collapsed: false,
      hiddenModules: [],
      buffer: 10,
    },
  };
}
