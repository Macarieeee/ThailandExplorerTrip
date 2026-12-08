import type { RecordItem } from "../types";
const escapeICS = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
export function toICS(items: RecordItem[]) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Thailand Planner//RO",
    "CALSCALE:GREGORIAN",
    ...items
      .filter((r) => r.kind === "itinerary" && r.status !== "Cancelled")
      .flatMap((r) => [
        "BEGIN:VEVENT",
        `UID:${r.id}@thailand-planner`,
        `DTSTAMP:${r.updatedAt.replace(/[-:]/g, "").split(".")[0]}Z`,
        `DTSTART;TZID=Asia/Bangkok:${r.date.replace(/-/g, "")}T${r.startTime.replace(":", "")}00`,
        `DTEND;TZID=Asia/Bangkok:${(r.endDate || r.date).replace(/-/g, "")}T${r.endTime.replace(":", "")}00`,
        `SUMMARY:${escapeICS(r.title)}`,
        `DESCRIPTION:${escapeICS(r.notes)}`,
        `LOCATION:${escapeICS(r.destination)}`,
        "END:VEVENT",
      ]),
    "END:VCALENDAR",
  ].join("\r\n");
}
export function toCSV(items: RecordItem[]) {
  const fields = [
    "title",
    "category",
    "destination",
    "date",
    "estimated",
    "actual",
    "currency",
    "status",
    "weight",
    "quantity",
  ] as const;
  const cell = (v: unknown) =>
    '"' +
    String(v ?? "")
      .replace(/^[=+@-]/, "'$&")
      .replace(/"/g, '""') +
    '"';
  return (
    "\uFEFF" +
    [
      fields.join(","),
      ...items.map((r) => fields.map((k) => cell(r[k])).join(",")),
    ].join("\r\n")
  );
}
