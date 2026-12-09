import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Droplets, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button, Progress, Stat, Photo, Modal } from "../components/ui";
import RecordEditor from "../components/RecordEditor";
import { useApp, useTrip } from "../stores/useApp";
import { record } from "../data/seed";
import { convert, ledger, sum } from "../lib/calculations";
import type { RecordItem } from "../types";
import { useHealth } from "./store";
import {
  defaults,
  localDate,
  newHealthEntry,
  type MedicalKitItem,
} from "./model";
import { HealthEntries, HealthEditor, bilingual } from "./Entries";
import {
  hydrationSeries,
  hydrationTotal,
  waterBudget,
  findGear,
  makeGear,
  checklistProgress,
} from "./logic";
import { images, kit, products, templates } from "./catalog";
import { Source } from "./guides";
import { HealthWeather } from "./weather";

export function Hydration() {
  const { trip, settings } = useTrip(),
    en = settings.language === "en";
  const { db, save } = useHealth(),
    config = db.settings[trip.id] || defaults;
  const [days, setDays] = useState(7),
    [dayType, setDayType] = useState("default"),
    [custom, setCustom] = useState(false),
    [saving, setSaving] = useState(false);
  const today = localDate(),
    entries = db.entries.filter((e) => e.tripId === trip.id),
    total = hydrationTotal(entries, today),
    goal =
      dayType === "trekking"
        ? config.trekkingGoal
        : dayType === "diving"
          ? config.divingGoal
          : dayType === "work"
            ? config.workGoal
            : config.goal;
  const series = hydrationSeries(entries, today, days),
    average = Math.round(series.reduce((a, b) => a + b.ml, 0) / days);
  return (
    <>
      <section className="panel health-hydration">
        <div className="health-hydration-top">
          <div>
            <span className="eyebrow">A LITTLE SIP, A BETTER DAY</span>
            <h2>{en ? "Your daily hydration" : "Hidratarea de zi cu zi"}</h2>
            <p>
              {en
                ? "Your editable goal, not a medical prescription. Adapt to activity, heat and your clinician’s advice."
                : "Obiectivul tău editabil, nu o prescripție medicală. Adaptează-l la efort, căldură și recomandările medicului."}
            </p>
            <select
              aria-label="Day type"
              value={dayType}
              onChange={(e) => setDayType(e.target.value)}
            >
              <option value="default">Daily</option>
              <option value="trekking">Trekking</option>
              <option value="diving">Diving</option>
              <option value="work">Remote work</option>
            </select>
          </div>
          <div
            className="health-bottle"
            role="img"
            aria-label={`${total} / ${goal} ml`}
          >
            <div
              style={{ height: `${Math.min(100, (total / goal) * 100)}%` }}
            />
            <Droplets />
            <strong>{total}</strong>
            <small>/ {goal} ml</small>
          </div>
        </div>
        <Progress value={Math.min(100, Math.round((total / goal) * 100))} />
        <div className="toolbar">
          {[150, 250, 330, 500, 750, 1000].map((amount) => (
            <Button
              key={amount}
              variant="secondary"
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                await save(
                  newHealthEntry("hydration", trip.id, {
                    title: "Water",
                    amount,
                    data: { drink: "Water" },
                    currency: config.currency,
                  }),
                );
                setSaving(false);
              }}
            >
              <Plus size={14} />
              {amount} ml
            </Button>
          ))}
          <Button onClick={() => setCustom(true)}>
            {en ? "Custom drink" : "Altă băutură"}
          </Button>
        </div>
        <small>
          {en
            ? "Avoid forcing excessive fluid intake. All logged drinks are counted by volume; this is not a physiological hydration score."
            : "Evită consumul forțat excesiv. Băuturile sunt însumate după volum; acesta nu este un scor fiziologic de hidratare."}
        </small>
        <p>
          <Link to="/weather">
            {en
              ? "Current temperature, humidity & UV →"
              : "Temperatură, umiditate și UV actuale →"}
          </Link>
        </p>
      </section>
      <section className="panel">
        <div className="health-section-head">
          <h2>{en ? "Your rhythm" : "Ritmul tău"}</h2>
          <select
            aria-label="History period"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          >
            <option value={1}>{en ? "Day" : "Zi"}</option>
            <option value={7}>{en ? "7 days" : "7 zile"}</option>
            <option value={30}>{en ? "30 days" : "30 zile"}</option>
          </select>
        </div>
        <div className="health-chart">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series}>
              <XAxis dataKey="date" tickFormatter={(v) => String(v).slice(5)} />
              <YAxis unit=" ml" width={65} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="ml"
                stroke="#0d9488"
                fill="#0d948833"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="stats-grid">
          <Stat
            label={en ? "Daily average" : "Medie zilnică"}
            value={`${average} ml`}
            detail={`${days} ${en ? "calendar days" : "zile calendaristice"}`}
          />
          <Stat
            label={en ? "Electrolytes today" : "Electroliți azi"}
            value={`${entries.filter((e) => e.kind === "hydration" && e.date === today && e.data.drink === "Electrolytes").reduce((n, e) => n + e.amount, 0)} ml`}
            detail={en ? "Logged manually" : "Înregistrat manual"}
          />
          <Stat
            label={en ? "Drink spending" : "Cost băuturi"}
            value={`${sum(entries.filter((e) => e.kind === "hydration").map((e) => convert(e.cost, e.currency, config.currency, settings.rates)))} ${config.currency}`}
            detail={en ? "All logged drinks" : "Toate băuturile înregistrate"}
          />
        </div>
      </section>
      <HealthWeather />
      <HealthEntries
        kind="hydration"
        title={en ? "Drink history" : "Istoric băuturi"}
      />
      {custom && (
        <HealthEditor
          entry={newHealthEntry("hydration", trip.id, {
            title: "Water",
            amount: 250,
            currency: config.currency,
          })}
          onClose={() => setCustom(false)}
        />
      )}
      <WaterBudget />
    </>
  );
}
export function WaterBudget() {
  const { trip, settings, destinations, records } = useTrip(),
    en = settings.language === "en",
    config = useHealth((s) => s.db.settings[trip.id]) || defaults;
  const [days, setDays] = useState(30),
    [litres, setLitres] = useState(2.5),
    [size, setSize] = useState(1.5),
    [price, setPrice] = useState(3),
    [electrolytes, setElectrolytes] = useState(0),
    [electroPrice, setElectroPrice] = useState(5),
    [currency, setCurrency] = useState("RON"),
    [bulkPrice, setBulkPrice] = useState(9);
  let result: ReturnType<typeof waterBudget> | null = null;
  try {
    result = waterBudget(days, litres, size, price, electroPrice, electrolytes);
  } catch {
    /* invalid input shown below */
  }
  const chosen = result;
  function budget() {
    if (!chosen) return;
    const existing = records.find(
      (r) => r.kind === "expense" && r.details.healthWaterBudget === "true",
    );
    const next =
      existing ||
      record("expense", trip.id, {
        title: "Health · Water budget",
        category: "Health · Water",
        date: trip.startDate,
        details: { healthWaterBudget: "true" },
      });
    if (
      useApp.getState().upsert({ ...next, estimated: chosen.total, currency })
    )
      toast.success(
        en
          ? "Budget updated, without duplicates."
          : "Buget actualizat, fără duplicate.",
      );
  }
  return (
    <section className="panel">
      <h2>{en ? "Water budget calculator" : "Calculator buget apă"}</h2>
      <p>
        {en
          ? "Planning estimates. Currency changes convert the editable prices using your manual exchange rates."
          : "Estimări de planificare. Schimbarea monedei convertește prețurile editabile folosind cursurile tale manuale."}
      </p>
      <div className="health-form">
        {[
          ["days", en ? "Days" : "Zile", days, setDays],
          ["litres", en ? "Litres / day" : "Litri / zi", litres, setLitres],
          [
            "size",
            en ? "Container litres" : "Litri / recipient",
            size,
            setSize,
          ],
          [
            "price",
            en ? "Price / container" : "Preț / recipient",
            price,
            setPrice,
          ],
          [
            "electrolytes",
            en ? "Electrolyte drinks / day" : "Băuturi electroliți / zi",
            electrolytes,
            setElectrolytes,
          ],
          [
            "electroprice",
            en ? "Price / electrolyte drink" : "Preț / băutură electroliți",
            electroPrice,
            setElectroPrice,
          ],
          [
            "bulk",
            en ? "Price / 6 L container" : "Preț / bidon 6 L",
            bulkPrice,
            setBulkPrice,
          ],
        ].map(([key, label, value, setter]) => (
          <label key={String(key)}>
            {String(label)}
            <input
              type="number"
              min="0"
              step="0.01"
              value={Number(value)}
              onChange={(e) =>
                (setter as (n: number) => void)(Number(e.target.value))
              }
            />
          </label>
        ))}
        <label>
          {en ? "Currency" : "Monedă"}
          <select
            value={currency}
            onChange={(e) => {
              const to = e.target.value;
              setPrice(convert(price, currency, to, settings.rates));
              setBulkPrice(convert(bulkPrice, currency, to, settings.rates));
              setElectroPrice(
                convert(electroPrice, currency, to, settings.rates),
              );
              setCurrency(to);
            }}
          >
            {["RON", "EUR", "THB", "USD"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="toolbar">
        {[
          [0.5, 1.5],
          [1.5, 3],
          [6, 9],
        ].map(([s, p]) => (
          <Button
            key={s}
            variant="ghost"
            onClick={() => {
              setSize(s);
              setPrice(convert(p, "RON", currency, settings.rates));
            }}
          >
            {s} L · {convert(p, "RON", currency, settings.rates)} {currency}
          </Button>
        ))}
        <span>
          {en ? "Coconut estimate" : "Estimare cocos"}:{" "}
          {convert(7, "RON", currency, settings.rates)} {currency}
        </span>
      </div>
      {result ? (
        <>
          <div className="stats-grid">
            <Stat
              label={en ? "Total" : "Total"}
              value={`${result.total.toFixed(2)} ${currency}`}
              detail={`${result.containers} ${en ? "containers" : "recipiente"}`}
            />
            <Stat
              label={
                en ? "Daily / weekly / monthly" : "Zilnic / săptămânal / lunar"
              }
              value={`${result.daily.toFixed(2)} / ${result.weekly.toFixed(2)} / ${result.monthly.toFixed(2)}`}
              detail={currency}
            />
            <Stat
              label={
                en ? "Potential 6 L savings" : "Economii potențiale cu 6 L"
              }
              value={`${(result.total - waterBudget(days, litres, 6, bulkPrice, electroPrice, electrolytes).total).toFixed(2)} ${currency}`}
              detail={`${result.avoided} ${en ? "fewer containers vs 500 ml" : "recipiente mai puține față de 500 ml"}`}
            />
          </div>
          <div className="health-islands">
            {destinations.map((d) => (
              <span key={d.id}>
                {d.title}: {(d.nights * result!.daily).toFixed(2)} {currency} (
                {d.nights} {en ? "nights" : "nopți"})
              </span>
            ))}
          </div>
          <p>
            {en
              ? "Island estimates use itinerary nights and may cover a different duration than the calculator. Adjust the existing general food/water allowance to avoid overlapping allocations."
              : "Estimările pe insule folosesc nopțile itinerariului și pot avea altă durată decât calculatorul. Ajustează fondul general existent pentru hrană/apă ca să eviți alocările suprapuse."}
          </p>
          <Button onClick={budget}>
            {en ? "Add / update in Budget" : "Adaugă / actualizează în Buget"}
          </Button>
        </>
      ) : (
        <p role="alert">
          {en
            ? "Enter valid positive days and container size."
            : "Introdu zile și volum recipient pozitive."}
        </p>
      )}
      <HealthBudget budget={config.budget} reserve={config.reserve} />
    </section>
  );
}
export function HealthBudget({
  budget,
  reserve,
}: {
  budget: number;
  reserve: number;
}) {
  const { records, settings, destinations, trip } = useTrip(),
    en = settings.language === "en";
  const entries = ledger(records, settings).filter(
    (r) => r.category.startsWith("Health") || r.details.healthProduct,
  );
  const estimated = sum(entries.map((r) => r.planned)),
    actual = sum(entries.map((r) => r.spent));
  return (
    <div className="health-budget-summary">
      <h3>{en ? "Health spending" : "Cheltuieli sănătate"}</h3>
      <p>
        {en ? "Estimated / actual / remaining" : "Estimat / real / rămas"}:{" "}
        {estimated.toFixed(2)} / {actual.toFixed(2)} /{" "}
        {(budget - actual).toFixed(2)} {settings.currency} ·{" "}
        {en ? "Reserve" : "Rezervă"}: {reserve} {settings.currency}
      </p>
      <Link to="/budget">Budget Manager →</Link>
      {budget > 0 && actual > budget && (
        <p className="notice danger">
          {en
            ? "Health budget exceeded."
            : "Bugetul pentru sănătate a fost depășit."}
        </p>
      )}
      <details>
        <summary>
          {en
            ? "Daily, island and pre-departure breakdown"
            : "Detaliere zilnică, pe insulă și înainte de plecare"}
        </summary>
        <p>
          {en ? "Actual per planned day" : "Real pe zi planificată"}:{" "}
          {(
            actual / Math.max(1, sum(destinations.map((d) => d.nights)))
          ).toFixed(2)}{" "}
          {settings.currency}
        </p>
        <p>
          {en ? "Before departure" : "Înainte de plecare"}:{" "}
          {sum(
            entries.filter((e) => e.date < trip.startDate).map((e) => e.spent),
          )}{" "}
          {settings.currency} · {en ? "From departure" : "De la plecare"}:{" "}
          {sum(
            entries.filter((e) => e.date >= trip.startDate).map((e) => e.spent),
          )}{" "}
          {settings.currency}
        </p>
        {destinations.map((d) => (
          <p key={d.id}>
            {d.title}:{" "}
            {sum(
              entries
                .filter((e) => e.destination === d.title)
                .map((e) => e.spent),
            )}{" "}
            {settings.currency}
          </p>
        ))}
      </details>
    </div>
  );
}
export function Checklist({
  scope,
  items,
  title,
}: {
  scope: string;
  items: string[];
  title: string;
}) {
  const { trip, settings } = useTrip(),
    { db, check, commit } = useHealth();
  const [editing, setEditing] = useState(false),
    [draft, setDraft] = useState("");
  const key = `${trip.id}:${scope}`,
    checked = db.checks[key] || [];
  const currentItems = db.lists[key] || items;
  return (
    <section className="panel health-checklist">
      <div className="health-section-head">
        <h3>{title}</h3>
        <b>{checklistProgress(currentItems, checked)}%</b>
      </div>
      <Progress value={checklistProgress(currentItems, checked)} />
      {currentItems.map((label) => (
        <label key={label}>
          <input
            type="checkbox"
            checked={checked.includes(label)}
            onChange={() => check(key, label)}
          />
          <span>{bilingual(label, settings.language === "en")}</span>
        </label>
      ))}
      <Button
        variant="ghost"
        onClick={() => {
          setDraft(currentItems.join("\n"));
          setEditing(true);
        }}
      >
        {settings.language === "en" ? "Edit checklist" : "Editează checklist"}
      </Button>
      <Modal open={editing} onClose={() => setEditing(false)} title={title}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const next = [
              ...new Set(
                draft
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
              ),
            ];
            if (commit({ ...db, lists: { ...db.lists, [key]: next } }))
              setEditing(false);
          }}
        >
          <label>
            {settings.language === "en"
              ? "One item per line"
              : "Un element pe linie"}
            <textarea
              rows={10}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </label>
          <Button type="submit">
            {settings.language === "en" ? "Save" : "Salvează"}
          </Button>
        </form>
      </Modal>
    </section>
  );
}
export function MedicalKit() {
  const { trip, records, settings } = useTrip(),
    en = settings.language === "en",
    upsert = useApp((s) => s.upsert);
  const [query, setQuery] = useState(""),
    [editing, setEditing] = useState<RecordItem | null>(null);
  const selected = records.filter(
    (r) => r.kind === "gear" && r.details.healthProduct && r.selected,
  );
  function add(product: MedicalKitItem) {
    const gear = makeGear(trip.id, product, findGear(records, product));
    if (upsert(gear))
      toast.success(
        en ? "Available in Gear Manager" : "Disponibil în Gear Manager",
      );
  }
  return (
    <>
      <section className="panel">
        <h2>
          {en
            ? "A little preparation. More peace of mind."
            : "Puțină pregătire. Mai multă liniște."}
        </h2>
        <p>
          {en
            ? "Prices are editable estimates in RON. Add a product first, then explicitly select it to include it in packing and budget."
            : "Prețurile sunt estimări editabile în RON. Adaugă produsul, apoi selectează-l explicit pentru a-l include în bagaje și buget."}
        </p>
        <Progress
          value={checklistProgress(
            selected.map((r) => r.id),
            selected.filter((r) => r.packed).map((r) => r.id),
          )}
        />
        <p>
          {selected.filter((r) => r.packed).length} / {selected.length}{" "}
          {en ? "packed" : "împachetate"}
        </p>
        <div className="notice">
          {en
            ? "Do not self-start preventive antibiotics. Do not use loperamide without medical advice when fever or bloody stools are present."
            : "Nu lua preventiv antibiotice din proprie inițiativă. Nu utiliza loperamidă fără recomandare medicală în prezența febrei sau sângelui în scaun."}
        </div>
        <Source id="diarrhea" />
        <input
          aria-label="Search medical kit"
          placeholder={en ? "Search the kit…" : "Caută în trusă…"}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </section>
      <div className="health-products">
        {kit
          .filter((p) => p.title.toLowerCase().includes(query.toLowerCase()))
          .map((product) => {
            const existing = findGear(records, product);
            return (
              <article className="panel" key={product.title}>
                <h3>{product.title}</h3>
                <p>
                  {existing
                    ? `${existing.estimated} ${existing.currency}`
                    : `~${product.price} RON`}
                </p>
                {existing ? (
                  <>
                    <label className="health-check">
                      <input
                        type="checkbox"
                        checked={existing.selected}
                        onChange={(e) =>
                          upsert({
                            ...makeGear(trip.id, product, existing),
                            selected: e.target.checked,
                          })
                        }
                      />
                      {en
                        ? "Select for packing & budget"
                        : "Selectează pentru bagaje & buget"}
                    </label>
                    <label className="health-check">
                      <input
                        type="checkbox"
                        checked={existing.packed}
                        onChange={(e) =>
                          upsert({ ...existing, packed: e.target.checked })
                        }
                      />
                      {en ? "Packed" : "Împachetat"}
                    </label>
                    <label className="health-check">
                      <input
                        type="checkbox"
                        checked={existing.status === "Completed"}
                        onChange={(e) =>
                          upsert({
                            ...existing,
                            status: e.target.checked ? "Completed" : "Planned",
                          })
                        }
                      />
                      {en ? "Already owned / purchased" : "Deținut / cumpărat"}
                    </label>
                    <div className="health-form">
                      <label>
                        {en ? "Expiry" : "Expirare"}
                        <input
                          type="date"
                          value={existing.details.expiry || ""}
                          onChange={(e) =>
                            upsert({
                              ...existing,
                              details: {
                                ...existing.details,
                                expiry: e.target.value,
                              },
                            })
                          }
                        />
                      </label>
                      <label>
                        {en ? "Remaining quantity" : "Cantitate rămasă"}
                        <input
                          type="number"
                          min="0"
                          value={
                            existing.details.remaining ?? existing.quantity
                          }
                          onChange={(e) =>
                            upsert({
                              ...existing,
                              details: {
                                ...existing.details,
                                remaining: e.target.value,
                              },
                            })
                          }
                        />
                      </label>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => setEditing(existing)}
                    >
                      {en
                        ? "Edit / storage / notes"
                        : "Editează / depozitare / notițe"}
                    </Button>
                  </>
                ) : (
                  <Button variant="secondary" onClick={() => add(product)}>
                    <Plus size={16} />
                    Gear Manager
                  </Button>
                )}
              </article>
            );
          })}
      </div>
      <div className="toolbar">
        <Link to="/gear">Gear Manager →</Link>
        <Link to="/packing">Packing List →</Link>
        <Button
          onClick={() =>
            setEditing(
              record("gear", trip.id, {
                title: en ? "Personal medical item" : "Produs medical personal",
                category: "Health · Medical kit",
                details: { healthProduct: "Custom" },
              }),
            )
          }
        >
          {en ? "Custom item" : "Produs personalizat"}
        </Button>
      </div>
      {editing && (
        <RecordEditor item={editing} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
export function TreatmentProducts() {
  const { trip, records, settings } = useTrip(),
    en = settings.language === "en";
  return (
    <section className="health-section">
      <h2>
        {en ? "Water treatment & equipment" : "Tratarea apei & echipamente"}
      </h2>
      <p>
        {en
          ? "Prices supplied as planning estimates. Unknown specifications are not inferred."
          : "Prețuri furnizate ca estimări de planificare. Specificațiile necunoscute nu sunt deduse."}
      </p>
      <div className="health-products">
        {products.map((p) => (
          <article className="panel" key={p.title}>
            <Photo
              src={images.water}
              alt={
                en
                  ? "Representative water equipment image"
                  : "Imagine reprezentativă echipamente apă"
              }
            />
            <small>
              {en
                ? "Category image, not product photo"
                : "Imagine de categorie, nu fotografie produs"}
            </small>
            <h3>{p.title}</h3>
            <p>
              ~{p.price} RON · {p.capacity}
            </p>
            <p>{bilingual(p.protection, en)}</p>
            <p>{bilingual(p.limits, en)}</p>
            {p.url && (
              <a href={p.url} target="_blank" rel="noreferrer">
                {en ? "Manufacturer" : "Producător"} ↗
              </a>
            )}
            <Button
              variant="secondary"
              onClick={() => {
                if (
                  useApp
                    .getState()
                    .upsert(makeGear(trip.id, p, findGear(records, p)))
                )
                  toast.success(
                    en
                      ? "Added to Gear; select there to budget."
                      : "Adăugat în Gear; selectează pentru buget.",
                  );
              }}
            >
              {en ? "Add to Gear Manager" : "Adaugă în Gear Manager"}
            </Button>
          </article>
        ))}
      </div>
      <div className="health-table-wrap">
        <table>
          <caption>
            {en
              ? "Treatment comparison · manufacturer claims, not a safety guarantee"
              : "Comparație tratare · declarații ale producătorilor, nu garanție de siguranță"}
          </caption>
          <thead>
            <tr>
              <th>Product</th>
              <th>Bacteria</th>
              <th>Protozoa</th>
              <th>Viruses</th>
              <th>{en ? "Chemical limitations" : "Limite chimice"}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>GeoPress 24 oz</td>
              <td>Declared</td>
              <td>Declared</td>
              <td>Declared</td>
              <td>
                {en
                  ? "Check contaminant-specific claims"
                  : "Verifică afirmațiile pentru contaminantul specific"}
              </td>
            </tr>
            <tr>
              <td>LifeStraw Go</td>
              <td>Declared</td>
              <td>Declared</td>
              <td>No</td>
              <td>
                {en
                  ? "Check exact filter model"
                  : "Verifică modelul exact de filtru"}
              </td>
            </tr>
            <tr>
              <td>{en ? "Insulated bottle" : "Sticlă termoizolantă"}</td>
              <td>No</td>
              <td>No</td>
              <td>No</td>
              <td>No treatment</td>
            </tr>
            <tr>
              <td>{en ? "Disinfection tablets" : "Tablete de dezinfectare"}</td>
              <td colSpan={4}>
                {en
                  ? "Product and contact time dependent; follow the label."
                  : "Depinde de produs și timpul de contact; urmează eticheta."}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <Source id="grayl" />
      <Source id="lifestraw" />
      <p>
        {en
          ? "Also compare gravity filters, pump filters, UV purifiers, activated carbon, collapsible bottles and hydration reservoirs. Select the exact model and enter manufacturer specifications in Gear Manager."
          : "Compară și filtre gravitaționale, filtre cu pompă, purificatoare UV, carbon activ, recipiente pliabile și rezervoare de hidratare. Alege modelul exact și introdu specificațiile producătorului în Gear Manager."}
      </p>
    </section>
  );
}
export function RestaurantChecklists() {
  const { records } = useTrip();
  return (
    <>
      {records
        .filter((r) => r.kind === "food")
        .map((r) => (
          <Checklist
            key={r.id}
            scope={`restaurant:${r.id}`}
            items={templates.restaurant}
            title={r.title}
          />
        ))}
    </>
  );
}
