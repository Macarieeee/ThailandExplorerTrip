import { describe, it, expect } from "vitest";
import { seed, record } from "../data/seed";
import {
  schedule,
  sum,
  ledger,
  weight,
  convert,
  day,
  nightsBetween,
  conflicts,
  haversine,
} from "./calculations";
import { toICS, toCSV } from "./exports";
import { validateDatabase } from "../repositories/local";
describe("initial trip and finances", () => {
  it("retains real spending after cancellation and gear deselection", () => {
    const db = seed();
    const records = [
      record("accommodation", db.activeTripId, {
        title: "Cancelled stay",
        status: "Cancelled",
        actual: 100,
        estimated: 0,
        nights: 3,
        rate: 150,
      }),
      record("gear", db.activeTripId, {
        title: "Purchased item",
        selected: false,
        actual: 200,
        estimated: 200,
      }),
    ];
    const entries = ledger(records, db.settings);
    expect(sum(entries.map((r) => r.spent))).toBe(300);
    expect(sum(entries.map((r) => r.planned))).toBe(0);
  });
  it("matches all user-provided financial totals without duplication", () => {
    const db = seed(),
      entries = ledger(db.records, db.settings);
    expect(
      sum(
        entries.filter((r) => r.kind === "accommodation").map((r) => r.planned),
      ),
    ).toBe(4325);
    expect(
      sum(entries.filter((r) => r.kind === "transport").map((r) => r.planned)),
    ).toBe(5150);
    expect(
      sum(entries.filter((r) => r.kind === "gear").map((r) => r.planned)),
    ).toBe(1550);
    expect(
      sum(entries.filter((r) => r.kind !== "gear").map((r) => r.planned)),
    ).toBe(12985);
    expect(sum(entries.map((r) => r.planned))).toBe(14535);
    expect(sum(entries.map((r) => r.spent))).toBe(0);
  });
  it("recomputes stops over month and year boundaries", () => {
    const db = seed(),
      stops = schedule(db.trips[0], db.records);
    expect(stops.map((r) => r.date)).toEqual([
      "2027-06-01",
      "2027-06-08",
      "2027-06-24",
      "2027-07-01",
    ]);
    expect(stops.at(-1)?.endDate).toBe("2027-07-02");
    expect(day("2027-12-30", 4)).toBe("2028-01-03");
    expect(nightsBetween("2027-06-01", "2027-07-01")).toBe(30);
  });
  it("converts money via RON with cent rounding", () => {
    expect(convert(100, "EUR", "THB", { RON: 1, EUR: 5, THB: 0.13 })).toBe(
      3846.15,
    );
    expect(convert(100, "RON", "EUR", { RON: 1, EUR: 5 })).toBe(20);
  });
  it("counts quantity and selected luggage only", () => {
    const items = [
      record("gear", "trip", {
        weight: 500,
        quantity: 2,
        selected: true,
        luggageId: "a",
      }),
      record("gear", "trip", { weight: 200, selected: true, luggageId: "b" }),
      record("gear", "trip", { weight: 800, selected: false, luggageId: "a" }),
    ];
    expect(weight(items)).toBe(1200);
    expect(weight(items, "a")).toBe(1000);
  });
  it("does not count activity and itinerary estimates as duplicate expenses", () => {
    const db = seed();
    db.records.push(
      record("activity", db.activeTripId, { estimated: 200 }),
      record("itinerary", db.activeTripId, { estimated: 200 }),
    );
    expect(sum(ledger(db.records, db.settings).map((r) => r.planned))).toBe(
      14535,
    );
  });
  it("detects overlap but permits back-to-back work and exploration", () => {
    const a = record("itinerary", "trip", {
        title: "Beach",
        startTime: "09:00",
        endTime: "12:00",
      }),
      b = record("work", "trip", {
        title: "Work",
        startTime: "11:00",
        endTime: "13:00",
      });
    expect(conflicts([a, b])).toHaveLength(1);
    expect(conflicts([a, { ...b, startTime: "12:00" }])).toHaveLength(0);
  });
  it("calculates geographical distance", () => {
    expect(haversine([0, 0], [0, 0])).toBe(0);
    expect(haversine([0, 0], [0, 1])).toBeCloseTo(111.195, 2);
  });
});
describe("portable data", () => {
  it("round-trips the seed and rejects unsupported versions and broken trip references", () => {
    const db = seed();
    expect(
      validateDatabase(JSON.parse(JSON.stringify(db))).records,
    ).toHaveLength(db.records.length);
    expect(() => validateDatabase({ ...db, version: 99 })).toThrow();
    expect(() =>
      validateDatabase({ ...db, activeTripId: crypto.randomUUID() }),
    ).toThrow();
    expect(() =>
      validateDatabase({ ...db, records: [...db.records, db.records[0]] }),
    ).toThrow();
  });
  it("exports local timezone events and escapes calendar text", () => {
    const event = record("itinerary", "trip", {
      title: "Beach, lunch; sunset",
      date: "2027-06-02",
      startTime: "09:00",
      endTime: "10:00",
    });
    const text = toICS([event]);
    expect(text).toContain("DTSTART;TZID=Asia/Bangkok:20270602T090000");
    expect(text).toContain("Beach\\, lunch\\; sunset");
    expect(text).toContain("END:VCALENDAR");
  });
  it("escapes CSV commas, quotes and spreadsheet formulas", () => {
    const text = toCSV([record("gear", "trip", { title: '=SUM(A1),"test"' })]);
    expect(text).toContain('"\'=SUM(A1),""test"""');
  });
  it("includes the full catalog, no duplicate product names and 32 itinerary days", () => {
    const db = seed();
    const gear = db.records.filter((r) => r.kind === "gear");
    expect(gear).toHaveLength(139);
    expect(new Set(gear.map((r) => r.title)).size).toBe(139);
    expect(
      db.records.filter((r) => r.kind === "activity").length,
    ).toBeGreaterThanOrEqual(100);
    expect(db.records.filter((r) => r.kind === "itinerary")).toHaveLength(32);
  });
});
