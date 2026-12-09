import { useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  Plus,
  Copy,
  Sparkles,
  Pencil,
  Trash2,
  Check,
  CalendarDays,
} from "lucide-react";
import { toast } from "sonner";
import type { RecordItem, Trip } from "../types";
import { useApp, useTrip } from "../stores/useApp";
import { HealthPlannerNotices } from "../health/Integration";
import { record } from "../data/seed";
import { day, schedule, sum, ledger, conflicts } from "../lib/calculations";
import { money } from "../lib/utils";
import { Button, PageHead, Photo, Modal, Badge } from "../components/ui";
import RecordEditor from "../components/RecordEditor";
function SortableStop({
  item,
  onEdit,
  onDelete,
}: {
  item: RecordItem;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: item.id });
  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="planner-stop"
    >
      <button
        className="drag-handle"
        aria-label={`Reordonează ${item.title}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical size={22} />
      </button>
      <Photo src={item.image} alt={item.title} />
      <div className="stop-info">
        <Badge>{item.transit ? "Tranzit" : "Island life"}</Badge>
        <h2>{item.title}</h2>
        <span>
          <CalendarDays size={15} />
          {item.date} — {item.endDate}
        </span>
      </div>
      <div className="stop-nights">
        <strong>{item.nights}</strong>
        <small>nopți</small>
      </div>
      <div className="stop-cost">
        <strong>{money(item.rate * item.nights)}</strong>
        <small>cazare orientativă</small>
      </div>
      <Button
        variant="ghost"
        onClick={onEdit}
        aria-label={`Editează ${item.title}`}
      >
        <Pencil size={17} />
      </Button>
      <Button
        variant="ghost"
        onClick={onDelete}
        aria-label={`Elimină ${item.title}`}
      >
        <Trash2 size={17} />
      </Button>
    </article>
  );
}
export default function Planner() {
  const { db, trip, records, destinations, settings } = useTrip();
  const { commit, cloneTrip, newTrip, switchTrip, updateTrip, reorder } =
    useApp();
  const [editing, setEditing] = useState<RecordItem | null>(null),
    [tripForm, setTripForm] = useState<Trip | null>(null),
    [name, setName] = useState(""),
    [create, setCreate] = useState(false),
    [smart, setSmart] = useState(false),
    [remove, setRemove] = useState<RecordItem | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const clashes = conflicts(records);
  const suggestions = [
    ...clashes.map((s) => "Suprapunere: " + s),
    ...records
      .filter((r) => r.kind === "accommodation" && r.status !== "Booked")
      .map((r) => "Cazare neconfirmată: " + r.destination),
    ...(sum(ledger(records, settings).map((r) => r.planned)) >
    trip.budget + trip.gearBudget
      ? ["Planul depășește bugetul total. Revizuiește cheltuielile."]
      : []),
    "Păstrează o zi flexibilă pentru vreme și odihnă.",
  ];
  function sync() {
    const current = useApp.getState().db;
    const stops = schedule(
      trip,
      current.records.filter((r) => r.tripId === trip.id),
    );
    commit({
      ...current,
      records: current.records.map((r) => {
        const d = stops.find((d) => d.title === r.destination);
        if (r.tripId === trip.id && r.kind === "accommodation" && d)
          return { ...r, nights: d.nights, date: d.date, endDate: d.endDate };
        return r;
      }),
    });
    toast.success("Cazările au fost sincronizate cu opririle.");
  }
  return (
    <>
      <PageHead
        title="Conturează-ți aventura."
        description="De la primul zbor la ultimul apus. Tu alegi ritmul."
      >
        <Button
          variant="secondary"
          onClick={() => {
            cloneTrip();
            toast.success("Varianta a fost creată");
          }}
        >
          <Copy size={16} />
          Clonează
        </Button>
        <Button onClick={() => setSmart(true)}>
          <Sparkles size={16} />
          Optimize My Trip
        </Button>
      </PageHead>
      <HealthPlannerNotices />
      <div className="panel trip-controls">
        <label>
          Călătoria activă
          <select value={trip.id} onChange={(e) => switchTrip(e.target.value)}>
            {db.trips.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <div>
          <Badge>{trip.mode}</Badge>
          <p>
            {trip.travelers} persoană · {sum(destinations.map((d) => d.nights))}{" "}
            nopți · {money(trip.budget + trip.gearBudget)}
          </p>
        </div>
        <Button variant="secondary" onClick={() => setTripForm({ ...trip })}>
          <Pencil size={16} />
          Detalii călătorie
        </Button>
        <Button variant="secondary" onClick={() => setCreate(true)}>
          <Plus size={16} />
          Călătorie nouă
        </Button>
      </div>
      <div className="section-title">
        <h2>Ruta ta prin Thailanda</h2>
        <Button
          variant="secondary"
          onClick={() =>
            setEditing(
              record("destination", trip.id, {
                order: destinations.length,
                date: trip.startDate,
                nights: 3,
              }),
            )
          }
        >
          <Plus size={16} />
          Adaugă destinație
        </Button>
      </div>
      <p className="muted">
        Trage de mâner sau folosește Space și săgețile pentru reordonare. Datele
        se recalculează automat.
      </p>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={({ active, over }) => {
          if (over && active.id !== over.id) {
            const ids = destinations.map((d) => d.id);
            reorder(
              arrayMove(
                ids,
                ids.indexOf(String(active.id)),
                ids.indexOf(String(over.id)),
              ),
            );
          }
        }}
      >
        <SortableContext
          items={destinations.map((d) => d.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="planner-stops">
            {destinations.map((d) => (
              <SortableStop
                key={d.id}
                item={d}
                onEdit={() => setEditing(d)}
                onDelete={() => setRemove(d)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <div className="notice">
        <span>
          Modificarea opririlor schimbă datele rutei. Sincronizează separat
          cazările; activitățile deja planificate rămân la datele alese.
        </span>
        <Button variant="secondary" onClick={sync}>
          Sincronizează cazările
        </Button>
      </div>
      {db.trips.length > 1 && (
        <section className="panel">
          <h2>Compară variantele</h2>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Călătorie</th>
                  <th>Plecare</th>
                  <th>Nopți</th>
                  <th>Buget</th>
                  <th>Estimare</th>
                </tr>
              </thead>
              <tbody>
                {db.trips.map((t) => (
                  <tr key={t.id}>
                    <td>{t.name}</td>
                    <td>{t.startDate}</td>
                    <td>
                      {sum(
                        db.records
                          .filter(
                            (r) =>
                              r.tripId === t.id && r.kind === "destination",
                          )
                          .map((r) => r.nights),
                      )}
                    </td>
                    <td>{money(t.budget + t.gearBudget)}</td>
                    <td>
                      {money(
                        sum(
                          ledger(
                            db.records.filter((r) => r.tripId === t.id),
                            settings,
                          ).map((r) => r.planned),
                        ),
                        settings.currency,
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {editing && (
        <RecordEditor item={editing} onClose={() => setEditing(null)} />
      )}
      <Modal
        open={!!tripForm}
        onClose={() => setTripForm(null)}
        title="Detaliile călătoriei"
      >
        {tripForm && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateTrip(tripForm);
              setTripForm(null);
              toast.success("Călătorie actualizată");
            }}
          >
            <div className="form-grid">
              <label>
                Nume
                <input
                  required
                  value={tripForm.name}
                  onChange={(e) =>
                    setTripForm({ ...tripForm, name: e.target.value })
                  }
                />
              </label>
              <label>
                Plecare din
                <input
                  required
                  value={tripForm.departure}
                  onChange={(e) =>
                    setTripForm({ ...tripForm, departure: e.target.value })
                  }
                />
              </label>
              <label>
                Data plecării
                <input
                  required
                  type="date"
                  value={tripForm.startDate}
                  onChange={(e) =>
                    setTripForm({ ...tripForm, startDate: e.target.value })
                  }
                />
              </label>
              <label>
                Călători
                <input
                  required
                  min="1"
                  max="100"
                  type="number"
                  value={tripForm.travelers}
                  onChange={(e) =>
                    setTripForm({
                      ...tripForm,
                      travelers: Number(e.target.value),
                    })
                  }
                />
              </label>
              <label>
                Buget vacanță (RON)
                <input
                  required
                  type="number"
                  min="0"
                  value={tripForm.budget}
                  onChange={(e) =>
                    setTripForm({ ...tripForm, budget: Number(e.target.value) })
                  }
                />
              </label>
              <label>
                Buget echipamente (RON)
                <input
                  required
                  type="number"
                  min="0"
                  value={tripForm.gearBudget}
                  onChange={(e) =>
                    setTripForm({
                      ...tripForm,
                      gearBudget: Number(e.target.value),
                    })
                  }
                />
              </label>
              <label>
                Stil de călătorie
                <select
                  value={tripForm.mode}
                  onChange={(e) =>
                    setTripForm({ ...tripForm, mode: e.target.value })
                  }
                >
                  {[
                    "Relaxation",
                    "Adventure",
                    "Digital Nomad",
                    "Budget",
                    "Luxury",
                    "Custom",
                  ].map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </label>
            </div>
            <p className="muted">
              Schimbarea plecării deplasează datele înregistrărilor cu același
              număr de zile. Întoarcerea rezultă din durata opririlor.
            </p>
            <Button type="submit">Salvează</Button>
          </form>
        )}
      </Modal>
      <Modal
        open={create}
        onClose={() => setCreate(false)}
        title="O nouă călătorie"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) {
              newTrip(name.trim());
              setCreate(false);
              setName("");
            }
          }}
        >
          <label>
            Numele călătoriei
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <div className="modal-footer">
            <Button type="submit">Creează călătoria</Button>
          </div>
        </form>
      </Modal>
      <Modal
        open={smart}
        onClose={() => setSmart(false)}
        title="Propuneri pentru o călătorie mai lejeră"
        wide
      >
        <p>Analiză locală a planului. Nicio modificare nu a fost aplicată.</p>
        <ul className="suggestions">
          {suggestions.map((s, i) => (
            <li key={i}>
              <Sparkles size={16} />
              {s}
            </li>
          ))}
        </ul>
        <p>
          Propunere aplicabilă: adaugă „Timp liber · odihnă & explorare
          spontană” în prima zi, 17:00–18:00.
        </p>
        <Button
          onClick={() => {
            useApp
              .getState()
              .upsert(
                record("itinerary", trip.id, {
                  title: "Timp liber · odihnă & explorare spontană",
                  date: day(trip.startDate, 0),
                  startTime: "17:00",
                  endTime: "18:00",
                  hours: 1,
                  status: "Planned",
                }),
              );
            setSmart(false);
            toast.success("Pauza a fost adăugată.");
          }}
        >
          <Check size={16} />
          Aplică această propunere
        </Button>
      </Modal>
      <Modal
        open={!!remove}
        onClose={() => setRemove(null)}
        title="Elimini destinația din rută?"
      >
        <p>Cazările și activitățile asociate rămân salvate pentru revizuire.</p>
        <Button
          variant="danger"
          onClick={() => {
            if (remove) useApp.getState().remove(remove.id);
            setRemove(null);
          }}
        >
          Elimină destinația
        </Button>
      </Modal>
    </>
  );
}
