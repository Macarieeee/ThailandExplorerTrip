import { addDays, format, parseISO, differenceInCalendarDays } from "date-fns";
import type { RecordItem, Trip, UserSettings } from "../types";
export const day = (date: string, n: number) =>
  format(addDays(parseISO(date), n), "yyyy-MM-dd");
export const nightsBetween = (a: string, b: string) =>
  Math.max(0, differenceInCalendarDays(parseISO(b), parseISO(a)));
export function schedule(trip: Trip, records: RecordItem[]) {
  let offset = 0;
  return records
    .filter((r) => r.kind === "destination")
    .sort((a, b) => a.order - b.order)
    .map((r) => {
      const start = day(trip.startDate, offset);
      offset += r.nights;
      return { ...r, date: start, endDate: day(trip.startDate, offset) };
    });
}
export const estimate = (r: RecordItem) =>
  r.kind === "accommodation"
    ? r.nights * r.rate + r.estimated
    : r.kind === "gear"
      ? r.estimated * r.quantity
      : r.estimated;
export const convert = (
  amount: number,
  from: string,
  to: string,
  rates: Record<string, number>,
) => Math.round(((amount * (rates[from] ?? 1)) / (rates[to] ?? 1)) * 100) / 100;
export function ledger(records: RecordItem[], settings: UserSettings) {
  return records
    .filter(
      (r) =>
        (r.status !== "Cancelled" || r.actual > 0) &&
        (["accommodation", "transport", "expense"].includes(r.kind) ||
          (r.kind === "gear" && (r.selected || r.actual > 0))),
    )
    .map((r) => ({
      ...r,
      planned: convert(
        r.status === "Cancelled" || (r.kind === "gear" && !r.selected)
          ? 0
          : estimate(r),
        r.currency,
        settings.currency,
        settings.rates,
      ),
      spent: convert(r.actual, r.currency, settings.currency, settings.rates),
    }));
}
export const sum = (values: number[]) =>
  Math.round(values.reduce((a, b) => a + b, 0) * 100) / 100;
export const weight = (items: RecordItem[], luggageId?: string) =>
  sum(
    items
      .filter(
        (r) =>
          r.kind === "gear" &&
          r.selected &&
          (!luggageId || r.luggageId === luggageId),
      )
      .map((r) => r.weight * r.quantity),
  );
export const percent = (done: number, total: number) =>
  total ? Math.round((done / total) * 100) : 0;
export function preparation(records: RecordItem[]) {
  const items = records.filter(
    (r) =>
      ["task", "document", "accommodation", "transport"].includes(r.kind) ||
      (r.kind === "gear" && r.selected),
  );
  return percent(
    items.filter(
      (r) => r.status === "Completed" || r.status === "Booked" || r.packed,
    ).length,
    items.length,
  );
}
export function conflicts(records: RecordItem[]) {
  const items = records.filter(
    (r) => ["itinerary", "work"].includes(r.kind) && r.status !== "Cancelled",
  );
  const result: string[] = [];
  for (let i = 0; i < items.length; i++)
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i],
        b = items[j];
      if (
        a.date === b.date &&
        a.startTime < b.endTime &&
        b.startTime < a.endTime
      )
        result.push(`${a.date}: ${a.title} / ${b.title}`);
    }
  return result;
}
export function haversine(
  a: [number, number, number?],
  b: [number, number, number?],
) {
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad,
    dLng = (b[1] - a[1]) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
