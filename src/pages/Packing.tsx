import { displayWeight } from "../lib/units";
import { useState } from "react";
import {
  DndContext,
  useDraggable,
  useDroppable,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { GripVertical, Plus, Pencil } from "lucide-react";
import { useApp, useTrip } from "../stores/useApp";
import { record } from "../data/seed";
import type { RecordItem } from "../types";
import { weight, percent } from "../lib/calculations";
import { PageHead, Button, Stat, Progress } from "../components/ui";
import RecordEditor from "../components/RecordEditor";
function Item({ r, bags }: { r: RecordItem; bags: RecordItem[] }) {
  const upsert = useApp((s) => s.upsert);
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: r.id,
  });
  return (
    <div
      ref={setNodeRef}
      className="packing-item"
      style={{
        transform: transform
          ? `translate(${transform.x}px,${transform.y}px)`
          : undefined,
        zIndex: transform ? 10 : undefined,
      }}
    >
      <button
        aria-label={`Mută ${r.title}`}
        className="drag-handle"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={17} />
      </button>
      <input
        aria-label={`Împachetat ${r.title}`}
        type="checkbox"
        checked={r.packed}
        onChange={() => upsert({ ...r, packed: !r.packed })}
      />
      <div>
        <b>{r.title}</b>
        <small>
          {r.weight ? `${r.weight * r.quantity} g` : "Greutate necunoscută"}
        </small>
        <select
          aria-label={`Bagaj pentru ${r.title}`}
          value={r.luggageId}
          onChange={(e) => upsert({ ...r, luggageId: e.target.value })}
        >
          <option value="">Neatribuit</option>
          {bags.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
function Bag({
  bag,
  items,
  bags,
  onEdit,
}: {
  bag: RecordItem;
  items: RecordItem[];
  bags: RecordItem[];
  onEdit: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: bag.id });
  const grams = weight(items);
  const units = useApp((s) => s.db.settings.units);
  return (
    <section
      ref={setNodeRef}
      className={`panel luggage-panel ${isOver ? "drop-active" : ""}`}
    >
      <div className="section-title">
        <h2>{bag.title}</h2>
        {bag.id !== "unassigned" && (
          <Button
            variant="ghost"
            onClick={onEdit}
            aria-label="Editează bagajul"
          >
            <Pencil size={16} />
          </Button>
        )}
      </div>
      <p>
        {displayWeight(grams, units)} / {displayWeight(bag.limit * 1000, units)}{" "}
        <span className={grams > bag.limit * 1000 ? "error-text" : ""}>
          {grams > bag.limit * 1000 ? "· Limită depășită" : ""}
        </span>
      </p>
      <Progress value={bag.limit ? grams / (bag.limit * 10) : 0} />
      {items.map((r) => (
        <Item key={r.id} r={r} bags={bags} />
      ))}
      {!items.length && <p className="muted">Mută aici produsele selectate.</p>}
    </section>
  );
}
export default function Packing() {
  const { records, trip, settings } = useTrip();
  const [editing, setEditing] = useState<RecordItem | null>(null);
  const upsert = useApp((s) => s.upsert);
  const gear = records.filter((r) => r.kind === "gear" && r.selected),
    bags = records.filter((r) => r.kind === "luggage");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );
  const unassigned = record("luggage", trip.id, {
    id: "unassigned",
    title: "De repartizat",
    limit: 0,
  });
  return (
    <>
      <PageHead
        title="Ia cu tine doar ce contează."
        description="Lista de cumpărături și bagajul sunt separate. Marchează ce ai pus efectiv în rucsac."
      >
        <Button
          onClick={() =>
            setEditing(record("luggage", trip.id, { title: "Bagaj nou" }))
          }
        >
          <Plus size={16} />
          Bagaj
        </Button>
      </PageHead>
      <div className="stats-grid">
        <Stat
          label="Greutate cunoscută"
          value={displayWeight(weight(gear), settings.units)}
          detail={`${gear.filter((r) => r.weight === 0).length} produse fără greutate completată`}
        />
        <Stat
          label="Împachetat"
          value={`${percent(gear.filter((r) => r.packed).length, gear.length)}%`}
          detail={`${gear.filter((r) => r.packed).length} din ${gear.length} produse`}
        />
        <Stat
          label="Bagaje"
          value={bags.length}
          detail="Limite configurabile individual"
        />
      </div>
      <div className="notice">
        Limitele de bagaj și regulile pentru lichide, baterii și obiecte
        restricționate trebuie verificate cu compania aeriană. Greutățile
        necunoscute nu intră în total.
      </div>
      {gear.some(
        (r) =>
          /UGREEN|power bank|MagGo/i.test(r.title) &&
          bags.find((b) => b.id === r.luggageId)?.title === "Bagaj de cală",
      ) && (
        <div className="notice danger">
          Power bank selectat în bagajul de cală. Revizuiește repartizarea și
          regulile transportatorului.
        </div>
      )}
      <DndContext
        sensors={sensors}
        onDragEnd={({ active, over }) => {
          const r = gear.find((r) => r.id === active.id);
          if (r && over)
            upsert({
              ...r,
              luggageId: over.id === "unassigned" ? "" : String(over.id),
            });
        }}
      >
        <div className="two-columns">
          {[unassigned, ...bags].map((b) => (
            <Bag
              key={b.id}
              bag={b}
              bags={bags}
              items={gear.filter((r) =>
                b.id === "unassigned" ? !r.luggageId : r.luggageId === b.id,
              )}
              onEdit={() => setEditing(b)}
            />
          ))}
        </div>
      </DndContext>
      {editing && (
        <RecordEditor item={editing} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
