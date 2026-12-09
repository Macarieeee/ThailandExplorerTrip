import DataActions from "../components/DataActions";
import { useState } from "react";
import { useLocation, useSearchParams, Link } from "react-router-dom";
import { PageHead, Photo, Button, Badge, Modal, Stat } from "../components/ui";
import Collection from "../components/Collection";
import { useApp, useTrip } from "../stores/useApp";
import { record } from "../data/seed";
import type { Kind, RecordItem } from "../types";
import { money } from "../lib/utils";
import { sum } from "../lib/calculations";
import { Checklist } from "../health/Trackers";
import { templates } from "../health/catalog";
import "../health/health.css";
const config: Record<
  string,
  {
    title: string;
    description: string;
    kind: Kind;
    filter?: (r: RecordItem) => boolean;
  }
> = {
  "/destinations": {
    title: "Găsește-ți locul în paradis.",
    description: "Insule diferite. Același sentiment de libertate.",
    kind: "destination",
  },
  "/accommodation": {
    title: "Un loc pe care să-l numești acasă.",
    description:
      "Căsuțe în junglă, terase liniștite și dimineți fără grabă. Opțiunile inițiale sunt bugete de căutare.",
    kind: "accommodation",
  },
  "/transport": {
    title: "Bucură-te și de drum.",
    description:
      "Zboruri, feriboturi și tot ce leagă aventura. Costurile și orele sunt orientative.",
    kind: "transport",
  },
  "/experiences": {
    title: "Colecționează experiențe.",
    description:
      "Locuri reale și idei de explorat. Fără operatori, tarife sau recenzii inventate.",
    kind: "activity",
  },
  "/diving": {
    title: "O altă lume, sub suprafață.",
    description:
      "Koh Tao · Învață, explorează și păstrează amintirile fiecărei scufundări.",
    kind: "activity",
    filter: (r) => r.category === "Scuba diving",
  },
  "/trekking": {
    title: "Urmează poteca mai departe.",
    description:
      "Junglă, cascade și priveliști care merită fiecare pas. Datele traseelor trebuie verificate.",
    kind: "activity",
    filter: (r) => ["Trekking", "Waterfalls"].includes(r.category),
  },
  "/beaches": {
    title: "Găsește plaja ta preferată.",
    description:
      "Golfuri ascunse, nisip cald și panorame care te fac să încetinești.",
    kind: "activity",
    filter: (r) => ["Beaches", "Trekking"].includes(r.category),
  },
  "/food": {
    title: "Descoperă Thailanda, gust cu gust.",
    description:
      "Piețe de noapte, preparate locale și mici descoperiri delicioase.",
    kind: "food",
  },
  "/gear": {
    title: "Mai puțin bagaj. Mai multă aventură.",
    description:
      "Alege ce îți este util. Prețurile sunt estimative; greutățile se completează manual.",
    kind: "gear",
  },
  "/documents": {
    title: "Pregătit pentru liniște sufletească.",
    description:
      "Doar metadate și checklist-uri. Nu încărca documente, parole sau numere de pașaport.",
    kind: "document",
  },
  "/journal": {
    title: "Poveștile care rămân.",
    description:
      "Surprinde zilele, oamenii și micile momente care fac aventura a ta.",
    kind: "journal",
  },
  "/bucket": {
    title: "Într-o zi? În călătoria asta.",
    description:
      "Micile visuri și experiențele pe care vrei să le transformi în amintiri.",
    kind: "bucket",
  },
};
export default function CatalogPage() {
  const { pathname } = useLocation();
  const cfg = config[pathname] || config["/experiences"];
  const { records, trip, destinations } = useTrip();
  const upsert = useApp((s) => s.upsert);
  const [params, setParams] = useSearchParams();
  const island = params.get("island") || "";
  const [tab, setTab] = useState("catalog"),
    [calculator, setCalculator] = useState(false),
    [rate, setRate] = useState(0),
    [count, setCount] = useState(1);
  const selected = destinations.find((d) => d.title === island);
  const kind =
    tab === "log"
      ? pathname === "/diving"
        ? "diving"
        : pathname === "/trekking"
          ? "hiking"
          : pathname === "/food"
            ? "food"
            : cfg.kind
      : cfg.kind;
  return (
    <>
      <PageHead title={cfg.title} description={cfg.description} />
      {["/food","/accommodation","/diving","/trekking","/documents","/journal"].includes(pathname) && <details className="panel"><summary>Health & Safety</summary><Link className="btn secondary" to={`/health-safety?section=${pathname==='/food'?'meal':pathname==='/accommodation'?'risks':pathname==='/documents'?'insurance':pathname==='/journal'?'overview':'adventure'}`}>Deschide centrul de sănătate →</Link>{pathname==='/accommodation'&&records.filter(r=>r.kind==='accommodation').map(r=><Checklist key={r.id} scope={`accommodation:${r.id}`} items={templates.accommodation} title={r.title}/>)}</details>}
      {pathname === "/destinations" && (
        <>
          <div className="island-tabs tabs">
            <button
              className={!island ? "active" : ""}
              onClick={() => setParams({})}
            >
              Toate destinațiile
            </button>
            {destinations.map((d) => (
              <button
                key={d.id}
                className={island === d.title ? "active" : ""}
                onClick={() => setParams({ island: d.title })}
              >
                {d.title}
              </button>
            ))}
          </div>
          {selected && (
            <>
              <div className="destination-hero">
                <Photo src={selected.image} alt={selected.title} />
                <div>
                  <Badge>{selected.nights} nopți de explorat</Badge>
                  <h2>{selected.title}</h2>
                  <p>{selected.description}</p>
                </div>
              </div>
              <div className="notice">{selected.notes}</div>
              <Collection
                kind="activity"
                filter={(r) => r.destination === island}
                title="Explorează destinația"
              />
              <Collection
                kind="accommodation"
                filter={(r) => r.destination === island}
                title="Unde stai"
              />
            </>
          )}
        </>
      )}
      {pathname === "/gear" && (
        <div className="notice">
          <span>
            Carcasa subacvatică trebuie potrivită exact modelului camerei.
            Verifică compatibilitatea înainte de cumpărare.
          </span>
          <Link className="btn secondary" to="/packing">
            Pregătește bagajul
          </Link>
        </div>
      )}
      {pathname === "/diving" && (
        <div className="notice safety">
          <b>Planifică intervalul dintre scufundări și zbor.</b>
          <p>
            DAN recomandă minimum 12 ore după o singură scufundare fără
            decompresie și minimum 18 ore după scufundări repetate sau în zile
            consecutive; după scufundări cu decompresie este necesar un interval
            substanțial mai lung de 18 ore. Aceste intervale nu garantează
            siguranța și se referă la scafandri fără simptome. Confirmă planul
            cu instructorul și respectă computerul de scufundare.
          </p>
          <a
            href="https://world.dan.org/health-medicine/health-resources/diseases-conditions/flying-after-diving/"
            target="_blank"
            rel="noreferrer"
          >
            Recomandări oficiale DAN · consultate 8 decembrie 2026
          </a>
        </div>
      )}
      {["/diving", "/trekking"].includes(pathname) && (
        <>
          <div className="tabs">
            <button
              className={tab === "catalog" ? "active" : ""}
              onClick={() => setTab("catalog")}
            >
              Explorează
            </button>
            <button
              className={tab === "log" ? "active" : ""}
              onClick={() => setTab("log")}
            >
              Jurnal personal
            </button>
            {pathname === "/diving" && (
              <button onClick={() => setCalculator(true)}>
                Calculator costuri
              </button>
            )}
          </div>
          {tab === "log" && (
            <div className="stats-grid">
              <Stat
                label="Sesiuni înregistrate"
                value={records.filter((r) => r.kind === kind).length}
                detail="Din jurnalul tău"
              />
              <Stat
                label="Ore totale"
                value={sum(
                  records.filter((r) => r.kind === kind).map((r) => r.hours),
                )}
                detail="Durate înregistrate"
              />
              <Stat
                label="Distanță totală"
                value={`${sum(records.filter((r) => r.kind === kind).map((r) => r.distance))} km`}
                detail="Date introduse manual"
              />
            </div>
          )}
        </>
      )}
      {pathname === "/food" && (
        <Button variant="secondary" onClick={() => setCalculator(true)}>
          Calculează bugetul zilnic de mâncare
        </Button>
      )}
      {pathname === "/documents" && (
        <div className="notice">
          Regimul de viză, TDAC, permisele și cerințele pentru 2027 necesită
          verificare înainte de plecare.{" "}
          <a
            href="https://www.mae.ro/travel-conditions/3753"
            target="_blank"
            rel="noreferrer"
          >
            Condiții de călătorie MAE
          </a>
          <a
            href="https://tdac.immigration.go.th/"
            target="_blank"
            rel="noreferrer"
          >
            Portal oficial TDAC
          </a>
        </div>
      )}
      {["/journal", "/gear"].includes(pathname) && (
        <DataActions kind={pathname === "/journal" ? "journal" : "gear"} />
      )}
      {!selected && (
        <Collection
          key={pathname + tab}
          kind={kind}
          filter={tab === "catalog" ? cfg.filter : undefined}
        />
      )}
      {pathname === "/destinations" && !selected && (
        <section className="panel inspiration-places">
          <h2>Poate, data viitoare…</h2>
          <p>Inspirație pentru alte capitole. Nu sunt incluse în ruta ta.</p>
          <div className="chip-list">
            {[
              "Krabi",
              "Phuket",
              "Koh Phi Phi",
              "Koh Yao Yai",
              "Koh Yao Noi",
              "Koh Lanta",
              "Chiang Mai",
              "Koh Chang",
              "Koh Kood",
              "Koh Mak",
            ].map((name) => (
              <Button
                variant="secondary"
                key={name}
                onClick={() => {
                  upsert(
                    record("bucket", trip.id, {
                      title: `Explorează ${name}`,
                      category: "Inspirație",
                    }),
                  );
                }}
              >
                {name} +
              </Button>
            ))}
          </div>
        </section>
      )}
      {pathname === "/documents" && (
        <Collection kind="contact" title="Contacte de urgență" />
      )}
      <Modal
        open={calculator}
        onClose={() => setCalculator(false)}
        title={
          pathname === "/food"
            ? "Buget zilnic de mâncare"
            : "Costul cursurilor și scufundărilor"
        }
      >
        <div className="form-grid">
          <label>
            Cost unitar estimat (RON)
            <input
              type="number"
              min="0"
              value={rate}
              onChange={(e) => setRate(Math.max(0, Number(e.target.value)))}
            />
          </label>
          <label>
            {pathname === "/food" ? "Număr de zile" : "Număr de sesiuni"}
            <input
              type="number"
              min="1"
              value={count}
              onChange={(e) => setCount(Math.max(1, Number(e.target.value)))}
            />
          </label>
        </div>
        <p className="scenario-total">{money(rate * count)}</p>
        <p>
          Simulare pe baza tarifului introdus de tine. Nu este ofertă de la un
          operator.
        </p>
      </Modal>
    </>
  );
}
