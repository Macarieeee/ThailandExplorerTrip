import { day, percent } from "../lib/calculations";
import { record } from "../data/seed";
import type { RecordItem } from "../types";
import type { HealthEntry, MedicalKitItem } from "./model";
export function hydrationTotal(entries: HealthEntry[], date: string) {
  return entries
    .filter((e) => e.kind === "hydration" && e.date === date)
    .reduce((n, e) => n + e.amount, 0);
}
export function hydrationSeries(
  entries: HealthEntry[],
  end: string,
  days: number,
) {
  return Array.from({ length: days }, (_, i) => {
    const date = day(end, i - days + 1);
    return { date, ml: hydrationTotal(entries, date) };
  });
}
export function waterBudget(
  days: number,
  dailyLitres: number,
  bottleLitres: number,
  price: number,
  electrolytePrice = 0,
  electrolytesDaily = 0,
) {
  if (
    ![
      days,
      dailyLitres,
      bottleLitres,
      price,
      electrolytePrice,
      electrolytesDaily,
    ].every(Number.isFinite) ||
    days <= 0 ||
    bottleLitres <= 0 ||
    Math.min(dailyLitres, price, electrolytePrice, electrolytesDaily) < 0
  )
    throw Error("Invalid water budget inputs.");
  const containers = Math.ceil((days * dailyLitres) / bottleLitres),
    total = containers * price + days * electrolytePrice * electrolytesDaily;
  return {
    containers,
    total,
    daily: total / days,
    weekly: (total / days) * 7,
    monthly: (total / days) * 30,
    avoided: Math.max(0, Math.ceil((days * dailyLitres) / 0.5) - containers),
  };
}
export const checklistProgress = (items: string[], checked: string[]) =>
  percent(items.filter((x) => checked.includes(x)).length, items.length);
export function activityTemplate(item: Pick<RecordItem, "title" | "category">) {
  const s = (item.title + " " + item.category).toLowerCase();
  return /diving|scuba|scufund/.test(s)
    ? "diving"
    : /trek|hiking|jung|drume/.test(s)
      ? "trekking"
      : /snork|kayak|caiac/.test(s)
        ? "water"
        : /scoot|scuter/.test(s)
          ? "scooter"
          : "daily";
}
export function findGear(records: RecordItem[], product: MedicalKitItem) {
  const names = [product.title, ...(product.aliases || [])].map((n) =>
    n.toLocaleLowerCase(),
  );
  return records.find(
    (r) =>
      r.kind === "gear" &&
      (names.includes(r.title.toLocaleLowerCase()) ||
        r.details.healthProduct === product.title),
  );
}
export function makeGear(
  tripId: string,
  product: MedicalKitItem,
  existing?: RecordItem,
) {
  return existing
    ? {
        ...existing,
        details: { ...existing.details, healthProduct: product.title },
      }
    : record("gear", tripId, {
        title: product.title,
        estimated: product.price,
        category: "Health · Medical kit",
        details: { healthProduct: product.title },
        selected: false,
      });
}
export function makeHealthExpense(entry: HealthEntry, records: RecordItem[]) {
  const source = records.find(
    (r) => r.id === entry.sourceId && r.tripId === entry.tripId,
  );
  const existing = records.find(
    (r) =>
      r.kind === "expense" &&
      r.tripId === entry.tripId &&
      (r.details.healthEntryId === entry.id ||
        (source && r.sourceId === source.id)),
  );
  const expense =
    existing ||
    record("expense", entry.tripId, {
      title: `Health · ${entry.kind}`,
      category: `Health · ${entry.kind}`,
      estimated: entry.cost,
    });
  // Public budget receives only the explicitly selected cost, never private journal text.
  return {
    ...expense,
    actual: entry.cost,
    currency: entry.currency,
    date: entry.date,
    destination: entry.destination,
    sourceId: source?.id || "",
    details: { ...expense.details, healthEntryId: entry.id },
  };
}
export function isExpired(expiry: string, date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(expiry) && expiry < date;
}
export function healthAlerts(
  entries: HealthEntry[],
  records: RecordItem[],
  date: string,
) {
  const alerts: string[] = [];
  const tomorrow = day(date, 1);
  for (const r of records.filter(
    (r) =>
      r.kind === "itinerary" && r.status !== "Cancelled" && r.date === tomorrow,
  ))
    alerts.push(`${r.title}: ${activityTemplate(r)} checklist · ${r.date}`);
  for (const r of records.filter(
    (r) => r.kind === "gear" && r.selected && r.details.healthProduct,
  )) {
    if (r.details.expiry && r.details.expiry <= day(date, 30))
      alerts.push(`${r.title}: expiry / expirare ${r.details.expiry}`);
    if (r.details.remaining !== undefined && Number(r.details.remaining) < 2)
      alerts.push(`${r.title}: low stock / stoc redus`);
  }
  for (const e of entries.filter(
    (e) => e.kind === "appointment" && e.date >= date,
  ))
    alerts.push(`${e.title}: ${e.date} ${e.time}`);
  for (const r of records.filter(
    (r) =>
      r.kind === "document" && isExpired(r.details.expiry || r.endDate, date),
  ))
    alerts.push(`${r.title}: expired document / document expirat`);
  if (
    records.some(
      (r) =>
        r.kind === "itinerary" &&
        r.status !== "Cancelled" &&
        activityTemplate(r) === "diving",
    ) &&
    !entries.some(
      (e) =>
        e.kind === "insurance" &&
        e.data.coverage?.toLowerCase().includes("diving") &&
        e.data.confirmed === "yes" &&
        e.data.validFrom <= date &&
        e.data.validTo >= date,
    )
  )
    alerts.push(
      "Scuba diving: confirm policy dates, depth and exclusions with your insurer. / Confirmă polița, adâncimea și excluderile.",
    );
  if (!entries.some((e) => e.kind === "contact" && e.destination === "Koh Tao"))
    alerts.push(
      "Koh Tao: add an emergency contact / adaugă un contact de urgență.",
    );
  const dives = records.filter(
    (r) =>
      ["diving", "itinerary"].includes(r.kind) &&
      r.status !== "Cancelled" &&
      activityTemplate(r) === "diving",
  );
  const flights = records.filter(
    (r) =>
      r.kind === "transport" &&
      r.status !== "Cancelled" &&
      /flight|zbor|avion/i.test(r.title + " " + r.category),
  );
  if (
    dives.some((d) =>
      flights.some((f) => f.date >= d.date && f.date <= day(d.date, 2)),
    )
  )
    alerts.push(
      "Diving near a flight: review the surface interval with your dive operator (DAN). / Verifică intervalul scufundare–zbor.",
    );
  return alerts;
}
export function healthCSV(entries: HealthEntry[]) {
  const keys = [
    "kind",
    "title",
    "date",
    "time",
    "destination",
    "amount",
    "cost",
    "currency",
    "status",
    "notes",
    "data",
  ] as const;
  const cell = (v: unknown) =>
    '"' +
    String(v ?? "")
      .replace(/^[\s]*[=+@-]/, "'$&")
      .replace(/"/g, '""') +
    '"';
  return (
    "\uFEFF" +
    [
      keys.join(","),
      ...entries.map((e) =>
        keys
          .map((k) => cell(k === "data" ? JSON.stringify(e.data) : e[k]))
          .join(","),
      ),
    ].join("\r\n")
  );
}
