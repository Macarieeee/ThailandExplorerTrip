import { useState } from "react";
import { Pencil, Plus, Star, Trash2, Download } from "lucide-react";
import { toast } from "sonner";
import { Button, Modal, Empty, Badge, Photo } from "../components/ui";
import { useTrip, useApp } from "../stores/useApp";
import { download } from "../lib/utils";
import { record } from "../data/seed";
import { healthCSV, makeHealthExpense } from "./logic";
import { JournalCalendar, JournalInsights } from "./JournalViews";
import { useHealth } from "./store";
import {
  newHealthEntry,
  privateKinds,
  type HealthEntry,
  type HealthKind,
} from "./model";

type Field = [string, string, string?];
export const fields: Record<HealthKind, Field[]> = {
  hydration: [
    [
      "drink",
      "Băutură / Drink",
      "Water|Coconut water|Electrolytes|Tea|Coffee|Juice|Other",
    ],
    ["source", "Sursă / Source"],
    ["location", "Locație / Location"],
  ],
  meal: [
    [
      "mealType",
      "Masă / Meal",
      "Breakfast|Lunch|Dinner|Snack|Street food|Drinks",
    ],
    ["restaurant", "Restaurant"],
    ["photo", "Foto URL / Photo URL", "url"],
    ["ingredients", "Ingrediente / Ingredients"],
    ["spice", "Iuțeală / Spice", "None|Mild|Medium|Hot"],
    ["rating", "Rating", "number"],
    ["newDish", "Preparat nou / New dish", "no|yes"],
  ],
  restaurant: [
    ["maps", "Google Maps URL", "url"],
    ["photo", "Foto URL / Photo URL", "url"],
    ["lat", "Latitudine / Latitude", "number"],
    ["lng", "Longitudine / Longitude", "number"],
    ["rating", "Rating personal / Personal rating", "number"],
    ["again", "Revin / Would visit again", "Not reviewed|yes|no"],
  ],
  vaccine: [
    ["administered", "Data administrării / Administration date", "date"],
    ["doses", "Doze înregistrate manual / Manually recorded doses"],
    [
      "next",
      "Programare stabilită de medic / Clinician-set appointment",
      "date",
    ],
    ["clinic", "Clinică / Clinic"],
    ["estimated", "Cost estimat / Estimated cost", "number"],
    ["url", "Sursă oficială / Official source", "url"],
  ],
  appointment: [
    ["clinic", "Clinică / Clinic"],
    ["purpose", "Scop / Purpose"],
    ["doctor", "Medic / Clinician"],
    ["next", "Următoarea programare / Next appointment", "date"],
  ],
  symptom: [
    ["severity", "Severitate percepută 1–10 / Perceived severity", "number"],
    ["duration", "Durată / Duration"],
    ["temperature", "Temperatură măsurată °C / Measured temperature", "number"],
    ["activities", "Activități recente / Recent activities"],
    ["meals", "Mese recente / Recent meals"],
    ["fluids", "Lichide / Fluids"],
    [
      "medication",
      "Medicamente introduse manual / Manually entered medication",
    ],
    ["consultation", "Consultații / Consultations"],
    ["redFlag", "Semnal de alarmă / Red flag", "no|yes"],
  ],
  facility: [
    [
      "type",
      "Tip / Type",
      "Hospital|Clinic|Pharmacy|Dental|Travel clinic|Hyperbaric chamber|Emergency",
    ],
    ["address", "Adresă / Address"],
    ["lat", "Latitudine / Latitude", "number"],
    ["lng", "Longitudine / Longitude", "number"],
    ["phone", "Telefon / Phone", "tel"],
    ["hours", "Program / Hours"],
    ["url", "Website", "url"],
    ["maps", "Google Maps URL", "url"],
    ["services", "Servicii confirmate / Confirmed services"],
    ["languages", "Limbi confirmate / Confirmed languages"],
    [
      "emergency",
      "Urgențe confirmate / Emergency service confirmed",
      "Not reviewed|yes|no",
    ],
    ["checked", "Ultima verificare / Last checked", "date"],
  ],
  insurance: [
    ["provider", "Furnizor / Provider"],
    ["number", "Număr poliță / Policy number"],
    ["validFrom", "Valabilă din / Valid from", "date"],
    ["validTo", "Valabilă până / Valid until", "date"],
    ["limit", "Limită acoperire / Coverage limit"],
    ["deductible", "Franșiză / Deductible"],
    ["coverage", "Activități acoperite / Covered activities"],
    ["exclusions", "Excluderi / Exclusions"],
    ["depth", "Limită adâncime / Depth limit"],
    ["license", "Condiții permis moto / Motorcycle license conditions"],
    ["phone", "Telefon urgență / Emergency phone", "tel"],
    [
      "confirmed",
      "Confirmat cu asigurătorul / Confirmed with insurer",
      "no|yes",
    ],
    ["url", "Link", "url"],
  ],
  contact: [
    [
      "type",
      "Tip / Type",
      "Personal|Insurer|Accommodation|Dive center|Embassy",
    ],
    ["phone", "Telefon / Phone", "tel"],
    ["address", "Adresă / Address"],
    ["url", "Website", "url"],
  ],
  assessment: [
    ["water", "Sursă de apă / Water source"],
    ["treatment", "Tratare / Treatment"],
    ["verified", "Verificat personal / Personally checked", "no|yes"],
  ],
  reminder: [
    ["repeat", "Repetare / Repeat", "once|daily"],
    ["instructions", "Instrucțiuni produs / Product instructions"],
  ],
};
export function bilingual(text: string, en: boolean) {
  const parts = text.split(" / ");
  return parts.length === 2 ? parts[en ? 1 : 0] : text;
}
export function HealthEditor({
  entry,
  onClose,
}: {
  entry: HealthEntry;
  onClose: () => void;
}) {
  const { records, settings } = useTrip(),
    en = settings.language === "en";
  const [draft, setDraft] = useState(entry),
    [error, setError] = useState(""),
    [saving, setSaving] = useState(false);
  const save = useHealth((s) => s.save);
  const data = (key: string, value: string) =>
    setDraft({ ...draft, data: { ...draft.data, [key]: value } });
  const statuses =
    entry.kind === "vaccine"
      ? [
          "Not reviewed",
          "Discuss with doctor",
          "Already vaccinated",
          "Appointment scheduled",
          "In progress",
          "Completed",
          "Not recommended by doctor",
        ]
      : [
          "Not reviewed",
          "Planned",
          "In progress",
          "Completed",
          "Resolved",
          "Cancelled",
        ];
  return (
    <Modal
      open
      onClose={onClose}
      title={en ? "Health record" : "Înregistrare sănătate"}
      wide
    >
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setSaving(true);
          setError("");
          if (await save(draft)) onClose();
          else
            setError(
              en
                ? "Check the fields and storage."
                : "Verifică datele și spațiul de stocare.",
            );
          setSaving(false);
        }}
      >
        {privateKinds.has(entry.kind) && (
          <p className="notice">
            {en
              ? "Private: memory only unless you unlock the encrypted vault."
              : "Privat: doar în memorie dacă nu activezi seiful criptat."}
          </p>
        )}
        <div className="health-form">
          <label>
            {en ? "Title" : "Titlu"}
            <input
              required
              maxLength={180}
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
          </label>
          <label>
            {en ? "Date" : "Dată"}
            <input
              type="date"
              required
              value={draft.date}
              onChange={(e) => setDraft({ ...draft, date: e.target.value })}
            />
          </label>
          <label>
            {en ? "Time (device timezone)" : "Oră (fusul dispozitivului)"}
            <input
              type="time"
              required
              value={draft.time}
              onChange={(e) => setDraft({ ...draft, time: e.target.value })}
            />
          </label>
          <label>
            {en ? "Destination" : "Destinație"}
            <select
              value={draft.destinationId}
              onChange={(e) => {
                const d = records.find((r) => r.id === e.target.value);
                setDraft({
                  ...draft,
                  destinationId: e.target.value,
                  destination: d?.title || "",
                });
              }}
            >
              <option value="">—</option>
              {records
                .filter((r) => r.kind === "destination")
                .map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Status
            <select
              value={draft.status}
              onChange={(e) => setDraft({ ...draft, status: e.target.value })}
            >
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          {entry.kind === "hydration" && (
            <label>
              {en ? "Amount (ml)" : "Cantitate (ml)"}
              <input
                type="number"
                min="1"
                step="1"
                required
                value={draft.amount}
                onChange={(e) =>
                  setDraft({ ...draft, amount: Number(e.target.value) })
                }
              />
            </label>
          )}
          <label>
            {en ? "Actual cost" : "Cost real"}
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={draft.cost}
              onChange={(e) =>
                setDraft({ ...draft, cost: Number(e.target.value) })
              }
            />
          </label>
          <label>
            {en ? "Currency" : "Monedă"}
            <select
              value={draft.currency}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  currency: e.target.value as HealthEntry["currency"],
                })
              }
            >
              {["RON", "EUR", "THB", "USD"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          {fields[entry.kind].map(([key, label, type = "text"]) => (
            <label key={key}>
              {bilingual(label, en)}
              {type.includes("|") ? (
                <select
                  value={draft.data[key] || ""}
                  onChange={(e) => data(key, e.target.value)}
                >
                  <option value="">—</option>
                  {type.split("|").map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={type}
                  step={type === "number" ? "any" : undefined}
                  min={key === "severity" ? 1 : undefined}
                  max={key === "severity" ? 10 : undefined}
                  required={key === "severity"}
                  value={draft.data[key] || ""}
                  onChange={(e) => data(key, e.target.value)}
                />
              )}
            </label>
          ))}
          {[
            "meal",
            "symptom",
            "assessment",
            "restaurant",
            "insurance",
          ].includes(entry.kind) && (
            <label>
              {en ? "Related record" : "Înregistrare asociată"}
              <select
                value={draft.sourceId}
                onChange={(e) =>
                  setDraft({ ...draft, sourceId: e.target.value })
                }
              >
                <option value="">—</option>
                {records
                  .filter((r) =>
                    ["food", "itinerary", "accommodation", "document"].includes(
                      r.kind,
                    ),
                  )
                  .map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
              </select>
            </label>
          )}
          <label className="health-wide">
            {en ? "Notes" : "Notițe"}
            <textarea
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
            />
          </label>
        </div>
        {error && <p role="alert">{error}</p>}
        <Button type="submit" disabled={saving}>
          {saving ? "…" : en ? "Save" : "Salvează"}
        </Button>
      </form>
    </Modal>
  );
}
export function HealthEntries({
  kind,
  title,
  initialTitle = "",
}: {
  kind: HealthKind;
  title: string;
  initialTitle?: string;
}) {
  const { trip, settings, records } = useTrip(),
    en = settings.language === "en";
  const { db, privateEntries, remove, save } = useHealth();
  const [editing, setEditing] = useState<HealthEntry | null>(null),
    [deleting, setDeleting] = useState<HealthEntry | null>(null),
    [query, setQuery] = useState(""),
    [favorite, setFavorite] = useState(false),
    [sort, setSort] = useState("date"),
    [date, setDate] = useState("");
  const all = [...db.entries, ...privateEntries].filter(
    (e) => e.tripId === trip.id && e.kind === kind,
  );
  const entries = all
    .filter(
      (e) =>
        (e.title + " " + e.notes + " " + e.destination)
          .toLowerCase()
          .includes(query.toLowerCase()) &&
        (!favorite || e.favorite) &&
        (!date || e.date === date),
    )
    .sort((a, b) =>
      sort === "title"
        ? a.title.localeCompare(b.title)
        : (b.date + b.time).localeCompare(a.date + a.time),
    );
  function add() {
    setEditing(
      newHealthEntry(kind, trip.id, {
        title: initialTitle,
        currency: settings.currency as HealthEntry["currency"],
      }),
    );
  }
  function mapFacility(e: HealthEntry) {
    if (!e.data.lat || !e.data.lng) {
      toast.error(en ? "Add coordinates first." : "Adaugă coordonatele.");
      return;
    }
    const existing = records.find((r) => r.details.healthFacilityId === e.id);
    const item = existing || record("contact", trip.id);
    if (
      useApp.getState().upsert({
        ...item,
        title: e.title,
        category: "Medical facility",
        destination: e.destination,
        lat: Number(e.data.lat),
        lng: Number(e.data.lng),
        url: e.data.url || "",
        notes: e.data.address || "",
        details: {
          ...item.details,
          healthFacilityId: e.id,
          phone: e.data.phone || "",
        },
      })
    )
      toast.success(en ? "Saved to map" : "Salvat pe hartă");
  }
  return (
    <section className="health-section">
      <div className="health-section-head">
        <h2>{title}</h2>
        <Button onClick={add}>
          <Plus size={16} />
          {en ? "Add" : "Adaugă"}
        </Button>
      </div>
      {privateKinds.has(kind) && (
        <p className="health-caption">
          {en
            ? "Private records stay on this device. A locked vault hides them."
            : "Înregistrări private pe acest dispozitiv. Seiful blocat le ascunde."}
        </p>
      )}
      <div className="toolbar">
        <input
          aria-label={en ? "Search records" : "Caută înregistrări"}
          placeholder={en ? "Search…" : "Caută…"}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <input
          aria-label="Date filter"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <select
          aria-label="Sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="date">Date ↓</option>
          <option value="title">A–Z</option>
        </select>
        <Button
          variant="ghost"
          onClick={() => setFavorite(!favorite)}
          aria-pressed={favorite}
        >
          <Star size={16} />
          {en ? "Favorites" : "Favorite"}
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            if (
              !privateKinds.has(kind) ||
              window.confirm(
                en
                  ? "Export private data as a readable file?"
                  : "Exporți datele private într-un fișier lizibil?",
              )
            )
              download(`${kind}.csv`, healthCSV(entries), "text/csv");
          }}
        >
          <Download size={16} />
          CSV
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            if (
              !privateKinds.has(kind) ||
              window.confirm(
                en
                  ? "Export private data as a readable file?"
                  : "Exporți datele private într-un fișier lizibil?",
              )
            )
              download(`${kind}.json`, JSON.stringify(entries, null, 2));
          }}
        >
          JSON
        </Button>
      </div>
      {!entries.length ? (
        <Empty
          title={en ? "No records yet" : "Nicio înregistrare"}
          text={
            en
              ? "Add your first entry or change the filters."
              : "Adaugă prima înregistrare sau schimbă filtrele."
          }
          onAdd={add}
        />
      ) : (
        <div className="health-records">
          {entries.map((e) => (
            <article className="panel health-record" key={e.id}>
              {e.data.photo && <Photo src={e.data.photo} alt={e.title} />}
              <div className="health-section-head">
                <h3>{e.title}</h3>
                <Button
                  variant="ghost"
                  aria-label="Favorite"
                  aria-pressed={e.favorite}
                  onClick={() => void save({ ...e, favorite: !e.favorite })}
                >
                  <Star size={16} fill={e.favorite ? "currentColor" : "none"} />
                </Button>
              </div>
              <small>
                {e.date} · {e.time} · {e.destination}
              </small>
              <p>
                {e.amount ? `${e.amount} ml · ` : ""}
                {e.cost} {e.currency} · {e.status}
              </p>
              <dl>
                {fields[kind]
                  .filter(([key]) => e.data[key])
                  .map(([key, label]) => (
                    <div key={key}>
                      <dt>{bilingual(label, en)}</dt>
                      <dd>
                        {["url", "maps", "photo"].includes(key) ? (
                          <a
                            href={e.data[key]}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {en ? "Open link" : "Deschide link"}
                          </a>
                        ) : key === "phone" ? (
                          <a href={`tel:${e.data[key].replace(/[^+\d]/g, "")}`}>
                            {e.data[key]}
                          </a>
                        ) : (
                          e.data[key]
                        )}
                      </dd>
                    </div>
                  ))}
              </dl>
              <p>{e.notes}</p>
              {e.kind === "symptom" &&
                (e.data.redFlag === "yes" || Number(e.data.severity) >= 8) && (
                  <div className="notice danger" role="alert">
                    {en
                      ? "Seek medical assistance promptly. In an emergency, call 1669."
                      : "Solicită asistență medicală promptă. În urgență, sună 1669."}
                  </div>
                )}
              {e.kind === "restaurant" && (
                <Badge>
                  {en
                    ? "Personal assessment, not certification"
                    : "Evaluare personală, nu certificare"}
                </Badge>
              )}
              <div className="actions">
                <Button variant="secondary" onClick={() => setEditing(e)}>
                  <Pencil size={15} />
                  {en ? "Edit" : "Editează"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setDeleting(e)}
                  aria-label={en ? "Delete" : "Șterge"}
                >
                  <Trash2 size={16} />
                </Button>
                {kind === "facility" && (
                  <Button variant="secondary" onClick={() => mapFacility(e)}>
                    {en ? "Show on map" : "Adaugă pe hartă"}
                  </Button>
                )}
                {e.cost > 0 && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      if (
                        useApp.getState().upsert(makeHealthExpense(e, records))
                      )
                        toast.success(
                          en
                            ? "Budget updated; repeat this action after changing the cost."
                            : "Buget actualizat; repetă acțiunea după schimbarea costului.",
                        );
                    }}
                  >
                    {en
                      ? "Add / update public expense"
                      : "Adaugă / actualizează cheltuiala publică"}
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      {["meal", "symptom"].includes(kind) && (
        <>
          <JournalCalendar entries={all} onSelect={setDate} />
          <JournalInsights entries={entries} />
        </>
      )}
      {editing && (
        <HealthEditor entry={editing} onClose={() => setEditing(null)} />
      )}
      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={en ? "Delete record?" : "Ștergi înregistrarea?"}
      >
        <p>{deleting?.title}</p>
        <Button
          variant="danger"
          onClick={async () => {
            if (deleting && (await remove(deleting.id))) setDeleting(null);
          }}
        >
          {en ? "Confirm deletion" : "Confirmă ștergerea"}
        </Button>
      </Modal>
    </section>
  );
}
