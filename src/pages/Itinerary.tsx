import { useState } from "react";
import {
  format,
  parseISO,
  addMonths,
  startOfMonth,
  startOfWeek,
  endOfMonth,
  endOfWeek,
  eachDayOfInterval,
} from "date-fns";
import { Plus, Download, ChevronLeft, ChevronRight, Copy } from "lucide-react";
import { useApp, useTrip } from "../stores/useApp";
import { record } from "../data/seed";
import { day } from "../lib/calculations";
import { download } from "../lib/utils";
import { toICS } from "../lib/exports";
import type { RecordItem } from "../types";
import { Button, PageHead, Badge, Modal } from "../components/ui";
import RecordEditor from "../components/RecordEditor";
import { HealthPlannerNotices } from "../health/Integration";
export default function Itinerary() {
  const { trip, records } = useTrip();
  const upsert = useApp((s) => s.upsert);
  const [view, setView] = useState("Month"),
    [date, setDate] = useState(trip.startDate),
    [editing, setEditing] = useState<RecordItem | null>(null),
    [duplicate, setDuplicate] = useState(false),
    [target, setTarget] = useState(day(date, 1));
  const current = parseISO(date),
    all = records
      .filter((r) => r.kind === "itinerary")
      .sort(
        (a, b) => a.startTime.localeCompare(b.startTime) || a.order - b.order,
      );
  const dates =
    view === "Month"
      ? eachDayOfInterval({
          start: startOfWeek(startOfMonth(current), { weekStartsOn: 1 }),
          end: endOfWeek(endOfMonth(current), { weekStartsOn: 1 }),
        })
      : view === "Week"
        ? eachDayOfInterval({
            start: startOfWeek(current, { weekStartsOn: 1 }),
            end: endOfWeek(current, { weekStartsOn: 1 }),
          })
        : view === "Day"
          ? [current]
          : [...new Set(all.map((r) => r.date))].sort().map((d) => parseISO(d));
  return (
    <>
      <PageHead
        title="Zile pline de posibilități."
        description="Un plan flexibil pentru fiecare zi. Orele sunt în fusul Asia/Bangkok."
      >
        <Button
          variant="secondary"
          onClick={() => download("thailand.ics", toICS(all), "text/calendar")}
        >
          <Download size={16} />
          Export calendar
        </Button>
        <Button
          onClick={() =>
            setEditing(
              record("itinerary", trip.id, { date, status: "Planned" }),
            )
          }
        >
          <Plus size={16} />
          Activitate
        </Button>
      </PageHead>
      <HealthPlannerNotices />
      <div className="panel">
        <div className="calendar-toolbar">
          <div className="actions">
            <Button
              variant="ghost"
              aria-label="Perioada precedentă"
              onClick={() =>
                setDate(
                  view === "Month"
                    ? format(addMonths(current, -1), "yyyy-MM-dd")
                    : day(date, view === "Week" ? -7 : -1),
                )
              }
            >
              <ChevronLeft size={18} />
            </Button>
            <h2>{format(current, "MMMM yyyy")}</h2>
            <Button
              variant="ghost"
              aria-label="Perioada următoare"
              onClick={() =>
                setDate(
                  view === "Month"
                    ? format(addMonths(current, 1), "yyyy-MM-dd")
                    : day(date, view === "Week" ? 7 : 1),
                )
              }
            >
              <ChevronRight size={18} />
            </Button>
          </div>
          <input
            aria-label="Data selectată"
            type="date"
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
          />
          <div className="tabs">
            {["Month", "Week", "Day", "Timeline", "List"].map((v) => (
              <button
                className={view === v ? "active" : ""}
                key={v}
                onClick={() => setView(v)}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        <p className="muted">
          Mută activitățile între zile prin drag & drop sau schimbă data din
          editor.
        </p>
        <div
          className={
            view === "Month"
              ? "calendar-grid"
              : view === "Week"
                ? "calendar-grid week"
                : "day-list"
          }
        >
          {view === "Month" &&
            ["Lun", "Mar", "Mie", "Joi", "Vin", "Sâm", "Dum"].map((d) => (
              <div className="weekday" key={d}>
                {d}
              </div>
            ))}
          {dates.map((d) => {
            const iso = format(d, "yyyy-MM-dd"),
              items = all.filter((r) => r.date === iso);
            return (
              <div
                key={iso}
                className={`calendar-day ${iso === date ? "selected" : ""} ${d.getMonth() !== current.getMonth() ? "outside" : ""}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const r = all.find(
                    (r) => r.id === e.dataTransfer.getData("text/plain"),
                  );
                  if (r) upsert({ ...r, date: iso, endDate: "" });
                }}
              >
                <button
                  className="day-number"
                  onClick={() => {
                    setDate(iso);
                    if (view === "Month") setView("Day");
                  }}
                >
                  {view === "Month" ? format(d, "d") : format(d, "EEE, d MMM")}
                </button>
                {items.map((r) => (
                  <button
                    draggable
                    onDragStart={(e) =>
                      e.dataTransfer.setData("text/plain", r.id)
                    }
                    className={`calendar-event island-${r.destination.replaceAll(" ", "-").toLowerCase()}`}
                    key={r.id}
                    onClick={() => setEditing(r)}
                  >
                    <small>
                      {r.startTime} · {r.destination}
                    </small>
                    <span>{r.title}</span>
                    {view !== "Month" && (
                      <Badge tone="neutral">{r.status}</Badge>
                    )}
                  </button>
                ))}
                {view !== "Month" && !items.length && (
                  <p className="muted">O zi deschisă aventurii.</p>
                )}
                <button
                  className="add-day"
                  aria-label={`Adaugă pe ${iso}`}
                  onClick={() =>
                    setEditing(
                      record("itinerary", trip.id, {
                        date: iso,
                        status: "Planned",
                      }),
                    )
                  }
                >
                  <Plus size={15} />
                </button>
              </div>
            );
          })}
        </div>
        <div className="inline-actions">
          <Button
            variant="secondary"
            onClick={() => {
              setTarget(day(date, 1));
              setDuplicate(true);
            }}
          >
            <Copy size={15} />
            Duplică ziua selectată
          </Button>
        </div>
      </div>
      {editing && (
        <RecordEditor item={editing} onClose={() => setEditing(null)} />
      )}
      <Modal
        open={duplicate}
        onClose={() => setDuplicate(false)}
        title={`Duplică ziua ${date}`}
      >
        <label>
          Data destinație
          <input
            type="date"
            required
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          />
        </label>
        <Button
          disabled={!target || target === date}
          onClick={() => {
            all
              .filter((r) => r.date === date)
              .forEach((r) =>
                upsert({
                  ...r,
                  id: crypto.randomUUID(),
                  date: target,
                  endDate: "",
                }),
              );
            setDuplicate(false);
          }}
        >
          Duplică activitățile
        </Button>
      </Modal>
    </>
  );
}
