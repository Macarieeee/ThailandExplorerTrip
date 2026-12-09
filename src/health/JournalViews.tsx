import { useState } from "react";
import {
  eachDayOfInterval,
  startOfMonth,
  endOfMonth,
  format,
  parseISO,
  startOfWeek,
  endOfWeek,
} from "date-fns";
import { useTrip } from "../stores/useApp";
import { convert, sum } from "../lib/calculations";
import { Photo } from "../components/ui";
import type { HealthEntry } from "./model";
import { localDate } from "./model";
export function JournalCalendar({
  entries,
  onSelect,
}: {
  entries: HealthEntry[];
  onSelect: (date: string) => void;
}) {
  const en = useTrip().settings.language === "en";
  const [month, setMonth] = useState(localDate().slice(0, 7));
  const start = parseISO(`${month}-01`),
    days = eachDayOfInterval({
      start: startOfWeek(startOfMonth(start), { weekStartsOn: 1 }),
      end: endOfWeek(endOfMonth(start), { weekStartsOn: 1 }),
    });
  return (
    <section className="panel">
      <label>
        {en ? "Calendar month" : "Luna calendarului"}
        <input
          type="month"
          value={month}
          onChange={(e) => {
            if (e.target.value) setMonth(e.target.value);
          }}
        />
      </label>
      <div className="health-calendar">
        {days.map((day) => {
          const key = format(day, "yyyy-MM-dd"),
            count = entries.filter((e) => e.date === key).length;
          return (
            <button
              key={key}
              className={count ? "has-entries" : ""}
              onClick={() => onSelect(key)}
              aria-label={`${key}: ${count}`}
            >
              <span>{format(day, "d")}</span>
              <small>{count || "·"}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}
export function JournalInsights({ entries }: { entries: HealthEntry[] }) {
  const { settings } = useTrip(),
    en = settings.language === "en";
  const costs = (rows: HealthEntry[]) =>
    sum(
      rows.map((e) =>
        convert(e.cost, e.currency, settings.currency, settings.rates),
      ),
    );
  const dates = [...new Set(entries.map((e) => e.date))].sort().reverse();
  const islands = [...new Set(entries.map((e) => e.destination || "—"))];
  return (
    <details className="panel">
      <summary>
        {en ? "Statistics & photo gallery" : "Statistici & galerie foto"}
      </summary>
      <div className="health-two-columns">
        <div>
          <h3>{en ? "Daily spending" : "Cheltuieli zilnice"}</h3>
          {dates.map((date) => (
            <p key={date}>
              {date}: {costs(entries.filter((e) => e.date === date))}{" "}
              {settings.currency}
            </p>
          ))}
        </div>
        <div>
          <h3>{en ? "Spending by island" : "Cheltuieli pe insulă"}</h3>
          {islands.map((island) => (
            <p key={island}>
              {island}:{" "}
              {costs(entries.filter((e) => (e.destination || "—") === island))}{" "}
              {settings.currency}
            </p>
          ))}
        </div>
      </div>
      <div className="health-photo-gallery">
        {entries
          .filter((e) => e.data.photo)
          .map((e) => (
            <figure key={e.id}>
              <Photo src={e.data.photo} alt={e.title} />
              <figcaption>
                {e.date} · {e.title}
              </figcaption>
            </figure>
          ))}
      </div>
      {entries.some((e) => e.kind === "symptom") && (
        <>
          <h3>
            {en
              ? "Recorded severity · descriptive only"
              : "Severitate înregistrată · doar descriptiv"}
          </h3>
          {entries
            .filter((e) => e.kind === "symptom")
            .sort((a, b) => a.date.localeCompare(b.date))
            .map((e) => (
              <div className="health-severity" key={e.id}>
                <span>
                  {e.date} · {e.title} · {e.data.severity}/10
                </span>
                <meter
                  min={0}
                  max={10}
                  value={Number(e.data.severity)}
                  aria-label={`${e.title}: ${e.data.severity}/10`}
                />
              </div>
            ))}
        </>
      )}
    </details>
  );
}
