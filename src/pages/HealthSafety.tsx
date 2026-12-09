import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  Droplets,
  ShieldPlus,
  HeartPulse,
  Phone,
  LockKeyhole,
  CalendarDays,
  CheckCheck,
} from "lucide-react";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { Button, Photo, Progress, Stat, Badge } from "../components/ui";
import { useTrip } from "../stores/useApp";
import { useHealth } from "../health/store";
import {
  defaults,
  localDate,
  newHealthEntry,
  type HealthEntry,
} from "../health/model";
import {
  sections,
  images,
  waterGuides,
  foodGuides,
  riskGuides,
  templates,
  vaccines,
} from "../health/catalog";
import {
  hydrationTotal,
  findGear,
  checklistProgress,
  activityTemplate,
  healthAlerts,
  isExpired,
} from "../health/logic";
import { kit } from "../health/catalog";
import { Guides, Source } from "../health/guides";
import { HealthEntries, HealthEditor } from "../health/Entries";
import {
  Hydration,
  MedicalKit,
  TreatmentProducts,
  Checklist,
  RestaurantChecklists,
  HealthBudget,
} from "../health/Trackers";
import HealthSettingsPanel from "../health/Settings";
import Emergency from "../health/Emergency";
import "../health/health.css";
import { HealthWeather } from "../health/weather";

export default function HealthSafety() {
  const { trip, records, settings } = useTrip(),
    en = settings.language === "en";
  const { db, privateEntries, error, unlocked } = useHealth(),
    config = db.settings[trip.id] || defaults;
  const [params, setParams] = useSearchParams(),
    requested = params.get("section") || "overview";
  const section =
    sections.some(([id]) => id === requested) &&
    !config.hidden.includes(requested)
      ? requested
      : "overview";
  const [date, setDate] = useState(localDate()),
    [template, setTemplate] = useState("daily"),
    [editing, setEditing] = useState<HealthEntry | null>(null);
  const [today, setToday] = useState(localDate());
  useEffect(() => {
    const timer = setInterval(() => setToday(localDate()), 30000);
    return () => clearInterval(timer);
  }, []);
  const entries = [...db.entries, ...privateEntries].filter(
      (e) => e.tripId === trip.id,
    ),
    total = hydrationTotal(entries, today);
  const gear = kit
      .map((p) => findGear(records, p))
      .filter((r) => r !== undefined)
      .filter((r) => r.selected),
    packed = gear.filter((r) => r.packed).length;
  const alerts = healthAlerts(entries, records, today),
    checkKey = `${trip.id}:daily:${today}`,
    dailyProgress = checklistProgress(
      db.lists[checkKey] || config.dailyItems,
      db.checks[checkKey] || [],
    );
  const daysToTrip = Math.max(
    0,
    differenceInCalendarDays(parseISO(trip.startDate), new Date()),
  );
  const goto = (id: string) => setParams({ section: id });
  const privateStatus = unlocked
    ? en
      ? "Encrypted vault unlocked"
      : "Seif criptat deblocat"
    : en
      ? "Private journal · memory or locked vault"
      : "Jurnal privat · memorie sau seif blocat";
  const policies = entries.filter((e) => e.kind === "insurance");
  return (
    <div className="health-page">
      {error && (
        <div className="notice danger" role="alert">
          {error}
        </div>
      )}
      {section === "overview" && (
        <section className="health-hero">
          <Photo
            src={images.hero}
            alt={
              en ? "A quiet tropical bungalow" : "Un bungalow tropical liniștit"
            }
          />
          <div className="health-hero-shade" />
          <div className="health-hero-content">
            <Badge>
              <ShieldPlus size={14} /> YOUR WELLBEING, ON THE ISLANDS
            </Badge>
            <h1>
              Stay healthy.
              <br />
              <em>Explore more.</em>
            </h1>
            <p>
              {en
                ? "A little preparation for a month of unforgettable adventures."
                : "Puțină pregătire pentru o lună de aventuri de neuitat."}
            </p>
            <div className="health-hero-tags">
              <span>KOH SAMUI</span>
              <span>KOH PHANGAN</span>
              <span>KOH TAO</span>
            </div>
          </div>
          <span className="health-hero-caption">
            {en
              ? "Tropical stays · illustrative photograph"
              : "Cazări tropicale · fotografie ilustrativă"}
          </span>
        </section>
      )}
      <header className="health-heading">
        <div>
          <span className="eyebrow">FEEL GOOD. GO FURTHER.</span>
          <h1>Health & Safety Center</h1>
          <p>
            {en
              ? "Your everyday companion for a healthier island adventure."
              : "Grijă pentru tine, în fiecare zi a aventurii."}
          </p>
        </div>
        <Button variant="danger" onClick={() => goto("emergency")}>
          <Phone size={16} />
          Emergency
        </Button>
      </header>
      <nav className="health-tabs" aria-label="Health sections">
        {sections
          .filter(([id]) => !config.hidden.includes(id))
          .map(([id, title, ro]) => (
            <button
              key={id}
              aria-current={section === id ? "page" : undefined}
              className={section === id ? "active" : ""}
              onClick={() => goto(id)}
            >
              {en ? title : ro}
            </button>
          ))}
      </nav>
      {section === "overview" && (
        <>
          <div className="health-main-stats">
            <button
              className="panel health-stat-card"
              onClick={() => goto("hydration")}
            >
              <Droplets />
              <span>{en ? "Hydration today" : "Hidratare astăzi"}</span>
              <strong>
                {config.units === "L" ? (total / 1000).toFixed(2) : total}
                <small>
                  {" "}
                  /{" "}
                  {config.units === "L"
                    ? (config.goal / 1000).toFixed(2)
                    : config.goal}{" "}
                  {config.units}
                </small>
              </strong>
              <Progress
                value={Math.min(100, Math.round((total / config.goal) * 100))}
              />
              <small>
                {Math.round((total / config.goal) * 100)}%{" "}
                {en ? "of your goal" : "din obiectivul tău"}
              </small>
            </button>
            <button
              className="panel health-stat-card"
              onClick={() => goto("kit")}
            >
              <ShieldPlus />
              <span>{en ? "Medical kit" : "Trusă medicală"}</span>
              <strong>
                {packed}
                <small> / {gear.length}</small>
              </strong>
              <Progress
                value={
                  gear.length ? Math.round((packed / gear.length) * 100) : 0
                }
              />
              <small>
                {en ? "Selected items packed" : "Produse selectate împachetate"}
              </small>
            </button>
          </div>
          <div className="health-feature-grid">
            {[
              [
                "water",
                "Water Safety",
                en
                  ? "Every sip, a little more confidence."
                  : "Apă, filtre și purificatoare.",
                images.water,
              ],
              [
                "food",
                "Food Safety",
                en
                  ? "Enjoy every taste of Thailand."
                  : "Bucură-te de gusturile Thailandei.",
                images.food,
              ],
              [
                "kit",
                "Medical Kit",
                en
                  ? "The essentials, ready to go."
                  : "Inventar, expirări și împachetare.",
                images.kit,
              ],
              [
                "adventure",
                "Adventure Safety",
                en
                  ? "A little care for the wild days."
                  : "Trekking, diving și explorare.",
                images.adventure,
              ],
            ].map(([id, title, description, image]) => (
              <button
                key={id}
                className="health-feature"
                onClick={() => goto(id)}
              >
                <Photo src={image} alt={title} />
                <div>
                  <h2>{title}</h2>
                  <p>{description}</p>
                  <ArrowUpRight size={20} />
                </div>
              </button>
            ))}
          </div>
          <button
            className="health-emergency-strip"
            onClick={() => goto("emergency")}
          >
            <Phone />
            <span>
              <b>Emergency Center</b>
              <small>
                {en
                  ? "Contacts, location & help, close at hand."
                  : "Contacte, locație și ajutor la îndemână."}
              </small>
            </span>
            <ArrowUpRight />
          </button>
          <div className="toolbar health-quick-actions">
            <Button
              variant="secondary"
              onClick={() =>
                setEditing(
                  newHealthEntry("hydration", trip.id, {
                    title: "Water",
                    amount: 250,
                    data: { drink: "Water" },
                  }),
                )
              }
            >
              <Droplets size={16} />
              {en ? "Log water" : "Adaugă apă"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => setEditing(newHealthEntry("meal", trip.id))}
            >
              {en ? "Log a meal" : "Adaugă masă"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => setEditing(newHealthEntry("symptom", trip.id))}
            >
              <HeartPulse size={16} />
              {en ? "Log symptoms" : "Adaugă simptome"}
            </Button>
            <Button variant="ghost" onClick={() => goto("settings")}>
              <LockKeyhole size={15} />
              {privateStatus}
            </Button>
          </div>
          <div className="stats-grid">
            <Stat
              label={en ? "Departure in" : "Plecarea în"}
              value={`${daysToTrip} ${en ? "days" : "zile"}`}
              detail={trip.startDate}
              icon={<CalendarDays size={18} />}
            />
            <Stat
              label={en ? "Daily prevention" : "Prevenție zilnică"}
              value={`${dailyProgress}%`}
              detail={
                en
                  ? "Checklist completion, not a medical score"
                  : "Progres checklist, nu scor medical"
              }
              icon={<CheckCheck size={18} />}
            />
            <Stat
              label={en ? "Insurance policies" : "Polițe asigurare"}
              value={policies.length}
              detail={
                en
                  ? "Check dates, activities and insurer confirmation"
                  : "Verifică datele, activitățile și confirmarea asigurătorului"
              }
            />
          </div>
          <div className="health-two-columns">
            <Checklist
              scope={`daily:${today}`}
              items={config.dailyItems}
              title={
                en ? "A little care, every day" : "Puțină grijă, în fiecare zi"
              }
            />
            <section className="panel">
              <span className="eyebrow">SMART HEALTH ASSISTANT</span>
              <h2>
                {en
                  ? "Before your next adventure"
                  : "Înainte de următoarea aventură"}
              </h2>
              {alerts.length ? (
                alerts.map((a, i) => (
                  <p className="health-alert" key={i}>
                    {a}
                  </p>
                ))
              ) : (
                <p>
                  {en
                    ? "No administrative reminders right now."
                    : "Niciun reminder administrativ acum."}
                </p>
              )}
              <Link to="/weather">
                {en
                  ? "Check current weather, UV & humidity"
                  : "Verifică vremea actuală, UV și umiditatea"}{" "}
                →
              </Link>
              <p>
                {en
                  ? "No forecast is assumed for your 2027 dates."
                  : "Nu presupunem o prognoză pentru datele din 2027."}
              </p>
              {entries
                .filter((e) => ["symptom", "appointment"].includes(e.kind))
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 3)
                .map((e) => (
                  <p key={e.id}>
                    {e.date} · {e.title}
                  </p>
                ))}
            </section>
          </div>
          <Checklist
            scope="departure"
            items={templates.departure}
            title={
              en
                ? "Before departure · administrative preparation"
                : "Înainte de plecare · pregătire administrativă"
            }
          />
          <details className="panel health-history">
            <summary>
              {en ? "Daily history & templates" : "Istoric zilnic & șabloane"}
            </summary>
            <div className="toolbar">
              <input
                aria-label="Checklist date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              <select
                aria-label="Checklist template"
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
              >
                {[
                  "daily",
                  "trekking",
                  "diving",
                  "beach",
                  "transit",
                  "work",
                ].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <Checklist
              scope={
                template === "daily"
                  ? `daily:${date}`
                  : `daily:${date}:${template}`
              }
              items={
                template === "daily" ? config.dailyItems : templates[template]
              }
              title={`${date} · ${template}`}
            />
          </details>
        </>
      )}
      {section === "water" && (
        <>
          <Guides
            items={waterGuides}
            title={en ? "Know your water" : "Cunoaște sursa apei"}
          />
          <section className="panel">
            <h2>
              {en ? "Water for everyday uses" : "Apa în utilizările zilnice"}
            </h2>
            <p>
              {en
                ? "Use potable water for drinking, brushing teeth, coffee, tea, washing fruit, cooking, ice and rinsing drinking containers. Avoid swallowing shower water. Heat and filters have limitations; check the method."
                : "Folosește apă potabilă pentru băut, dinți, cafea, ceai, fructe, gătit, gheață și clătirea recipientelor. Evită înghițirea apei la duș. Căldura și filtrele au limite; verifică metoda."}
            </p>
            <Source id="food" />
          </section>
          <TreatmentProducts />
          <HealthEntries
            kind="assessment"
            title={
              en ? "Water source checks" : "Verificări ale surselor de apă"
            }
          />
        </>
      )}
      {section === "hydration" && <Hydration />}
      {section === "food" && (
        <>
          <Guides
            items={foodGuides}
            title={
              en
                ? "Eat curious. Choose carefully."
                : "Descoperă gusturi. Alege atent."
            }
          />
          <Checklist
            scope="street-food"
            items={templates.restaurant}
            title="How to choose street food"
          />
          <p>
            {en
              ? "A personal checklist is not a hygiene certificate; popularity does not guarantee safety."
              : "Checklist-ul personal nu este certificat sanitar; popularitatea nu garantează siguranța."}
          </p>
          <HealthEntries
            kind="restaurant"
            title={en ? "Restaurant assessments" : "Evaluări restaurante"}
          />
          <RestaurantChecklists />
          <Link to="/food">Food & Restaurants →</Link>
        </>
      )}
      {section === "meal" && (
        <>
          <p className="notice">
            {en
              ? "Meal and symptom timing can be compared; it does not establish a medical cause."
              : "Orele meselor și simptomelor pot fi comparate; nu stabilesc o cauză medicală."}
          </p>
          <HealthEntries
            kind="meal"
            title={en ? "Your food journal" : "Jurnalul tău alimentar"}
          />
          <section className="panel">
            <h3>{en ? "Food discoveries" : "Descoperiri culinare"}</h3>
            <p>
              {
                entries.filter(
                  (e) => e.kind === "meal" && e.data.newDish === "yes",
                ).length
              }{" "}
              {en ? "new dishes logged" : "preparate noi înregistrate"}
            </p>
            <Link to="/bucket">Food bucket list →</Link>
          </section>
        </>
      )}
      {section === "kit" && <MedicalKit />}
      {section === "vaccine" && (
        <>
          <section className="panel">
            <h2>
              {en
                ? "Prepare a travel medicine consultation"
                : "Pregătește consultația de medicină de călătorie"}
            </h2>
            <p>
              {en
                ? "Discuss your itinerary, season, history, vaccines and regional malaria exposure with your clinician. Plan a visit around 4–8 weeks before travel where possible. No vaccine or treatment is selected automatically."
                : "Discută itinerariul, sezonul, istoricul, vaccinurile și expunerea regională la malarie cu medicul. Planifică, dacă este posibil, o consultație cu aproximativ 4–8 săptămâni înainte de plecare. Niciun vaccin sau tratament nu este selectat automat."}
            </p>
            <Source id="thailand" />
            <div className="health-toggle-grid">
              {vaccines.map((v) => (
                <Button
                  variant="secondary"
                  key={v}
                  onClick={() =>
                    setEditing(
                      newHealthEntry("vaccine", trip.id, {
                        title: v,
                        status: "Discuss with doctor",
                      }),
                    )
                  }
                >
                  {v} +
                </Button>
              ))}
            </div>
          </section>
          <HealthEntries
            kind="vaccine"
            title={en ? "Vaccination records" : "Evidență vaccinuri"}
          />
          <HealthEntries
            kind="appointment"
            title={en ? "Medical appointments" : "Consultații medicale"}
          />
        </>
      )}
      {section === "risks" && (
        <>
          <Guides
            items={riskGuides}
            title={
              en
                ? "Tropical risks · prevention library"
                : "Riscuri tropicale · bibliotecă de prevenție"
            }
          />
          <section className="panel">
            <h2>
              {en
                ? "Mosquito & sun protection"
                : "Protecție împotriva țânțarilor & soarelui"}
            </h2>
            <p>
              {en
                ? "Use DEET or icaridin products according to their labels. Protective clothing and screens help day and night. Plan shade breaks, SPF, a hat, sunglasses and UPF clothing. Check UV and weather before each activity."
                : "Folosește produse DEET sau icaridină conform etichetei. Hainele protectoare și plasele ajută ziua și noaptea. Planifică pauze la umbră, SPF, pălărie, ochelari și haine UPF. Verifică UV și vremea înainte de activitate."}
            </p>
            <Link to="/weather">Weather Center →</Link>
            <Source id="thailand" />
          </section>
          {records
            .filter((r) => r.kind === "accommodation")
            .map((r) => (
              <Checklist
                key={r.id}
                scope={`accommodation:${r.id}`}
                items={templates.accommodation}
                title={r.title}
              />
            ))}
        </>
      )}
      {section === "symptom" && (
        <>
          <div className="notice danger">
            <HeartPulse />
            <div>
              <b>
                {en
                  ? "Seek medical assistance for warning signs"
                  : "Solicită asistență medicală pentru semnale de alarmă"}
              </b>
              <p>
                {en
                  ? "Bloody stools, high fever, severe abdominal pain, persistent vomiting, significant dehydration, confusion, fainting, breathing difficulty, severe allergy, unusual symptoms after diving or animal bites/scratches. This list is not exhaustive. In an emergency, call 1669."
                  : "Sânge în scaun, febră ridicată, durere abdominală severă, vărsături persistente, deshidratare importantă, confuzie, leșin, dificultăți respiratorii, alergie severă, simptome neobișnuite după diving sau mușcături/zgârieturi de animale. Lista nu este exhaustivă. În urgență, sună 1669."}
              </p>
            </div>
          </div>
          <HealthEntries
            kind="symptom"
            title={
              en ? "Private symptoms journal" : "Jurnal privat de simptome"
            }
          />
          <section className="panel">
            <h3>
              {en
                ? "Recent meals · timing only"
                : "Mese recente · doar asociere temporală"}
            </h3>
            {entries
              .filter((e) => e.kind === "meal")
              .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
              .slice(0, 10)
              .map((e) => (
                <p key={e.id}>
                  {e.date} {e.time} · {e.title}
                </p>
              ))}
          </section>
        </>
      )}
      {section === "adventure" && (
        <>
          <p className="notice">
            {en
              ? "Checklists are associated with your itinerary activities. Completion does not guarantee safety."
              : "Checklist-urile sunt asociate activităților din itinerariu. Completarea nu garantează siguranța."}
          </p>
          <Source id="dan" />
          <p>
            {en
              ? "After diving, discuss your flight interval with the dive operator using DAN guidance. Do not fly with symptoms suggesting a diving injury."
              : "După diving, discută intervalul înainte de zbor cu centrul, folosind ghidul DAN. Nu zbura cu simptome sugestive pentru o leziune de scufundare."}
          </p>
          {records
            .filter(
              (r) =>
                r.kind === "itinerary" &&
                r.status !== "Cancelled" &&
                activityTemplate(r) !== "daily",
            )
            .map((r) => (
              <Checklist
                key={r.id}
                scope={`activity:${r.id}`}
                items={templates[activityTemplate(r)]}
                title={`${r.title} · ${r.date}`}
              />
            ))}
          <div className="health-two-columns">
            {["trekking", "diving", "water", "scooter"].map((t) => (
              <Checklist
                key={t}
                scope={`template:${t}`}
                items={templates[t]}
                title={t}
              />
            ))}
          </div>
          <Link to="/itinerary">Daily Itinerary →</Link>
        </>
      )}
      {section === "facility" && (
        <>
          <p className="notice">
            {en
              ? "Add facilities from official sources and verify contacts, hours and services. No unverified hospitals or hyperbaric services are prefilled. Saved details work offline; external maps need a connection."
              : "Adaugă facilități din surse oficiale și verifică telefonul, programul și serviciile. Nu sunt precompletate spitale sau servicii hiperbare neverificate. Detaliile salvate funcționează offline; hărțile externe necesită conexiune."}
          </p>
          <HealthEntries
            kind="facility"
            title={
              en ? "Saved medical facilities" : "Facilități medicale salvate"
            }
          />
          <Link className="btn secondary" to="/map">
            {en ? "Open interactive map" : "Deschide harta interactivă"} →
          </Link>
        </>
      )}
      {section === "insurance" && (
        <>
          <HealthEntries
            kind="insurance"
            title={
              en
                ? "Your policies · compare coverage"
                : "Polițele tale · compară acoperirile"
            }
          />
          <section className="panel">
            <h2>Coverage checker</h2>
            <p>
              {en
                ? "Indicative comparison of manually entered activities and dates, not a guarantee of coverage. Confirm exclusions, depth, motorcycle license, evacuation and repatriation with the insurer."
                : "Comparație orientativă a activităților și datelor introduse manual, nu garanție de acoperire. Confirmă excluderile, adâncimea, permisul moto, evacuarea și repatrierea cu asigurătorul."}
            </p>
            <div className="health-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{en ? "Activity" : "Activitate"}</th>
                    {policies.map((p) => (
                      <th key={p.id}>{p.title}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records
                    .filter(
                      (r) =>
                        r.kind === "itinerary" &&
                        r.status !== "Cancelled" &&
                        activityTemplate(r) !== "daily",
                    )
                    .map((r) => (
                      <tr key={r.id}>
                        <td>
                          {r.title} · {r.date}
                        </td>
                        {policies.map((p) => (
                          <td key={p.id}>
                            {p.data.coverage
                              ?.toLowerCase()
                              .includes(activityTemplate(r)) &&
                            p.data.validFrom <= r.date &&
                            p.data.validTo >= r.date &&
                            p.data.confirmed === "yes"
                              ? en
                                ? "Manual match · confirm terms"
                                : "Potrivire manuală · confirmă termenii"
                              : en
                                ? "Needs review"
                                : "Necesită verificare"}
                          </td>
                        ))}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {policies
              .filter((p) => isExpired(p.data.validTo || "", today))
              .map((p) => (
                <p className="notice danger" key={p.id}>
                  {p.title}: {en ? "Expired" : "Expirată"} · {p.data.validTo}
                </p>
              ))}
          </section>
        </>
      )}
      {section === "emergency" && <Emergency />}
      {section === "settings" && <HealthSettingsPanel key={trip.id} />}
      {section === "overview" && (
        <>
          <HealthWeather />
          <HealthBudget budget={config.budget} reserve={config.reserve} />
        </>
      )}
      <footer className="health-disclaimer">
        <ShieldPlus size={17} />
        <span>
          {en
            ? "A planning companion, not medical advice. Sources checked 9 December 2026; recheck before travelling in 2027."
            : "Un ajutor de planificare, nu sfat medical. Surse verificate la 9 decembrie 2026; reverifică înainte de călătoria din 2027."}
        </span>
      </footer>
      {editing && (
        <HealthEditor entry={editing} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}
