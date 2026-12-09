import { beforeEach, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { seed, record } from "../data/seed";
import { validateDatabase, localRepository } from "../repositories/local";
import { convert, ledger } from "../lib/calculations";
import {
  defaults,
  emptyHealth,
  healthEntrySchema,
  localDate,
  migrateHealth,
  newHealthEntry,
} from "./model";
import {
  activityTemplate,
  checklistProgress,
  findGear,
  healthCSV,
  hydrationSeries,
  hydrationTotal,
  isExpired,
  makeGear,
  makeHealthExpense,
  waterBudget,
} from "./logic";
import {
  decryptEntries,
  encryptEntries,
  HEALTH_KEY,
  healthRepository,
  VAULT_KEY,
} from "./repository";
import { emergencyNumbers, kit } from "./catalog";

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("crypto", webcrypto);
});
describe("health calculations and integration", () => {
  it("totals drinks by date and includes zero days in descriptive history", () => {
    const tripId = crypto.randomUUID(),
      date = "2027-06-01";
    const entries = [
      newHealthEntry("hydration", tripId, {
        title: "Water",
        date,
        amount: 250,
      }),
      newHealthEntry("hydration", tripId, { title: "Tea", date, amount: 150 }),
      newHealthEntry("hydration", tripId, {
        title: "Water",
        date: "2027-06-02",
        amount: 500,
      }),
    ];
    expect(hydrationTotal(entries, date)).toBe(400);
    expect(hydrationSeries(entries, "2027-06-02", 3).map((e) => e.ml)).toEqual([
      0, 400, 500,
    ]);
  });
  it("rounds required containers up and derives costs without fractional bottles", () => {
    expect(waterBudget(30, 2.5, 1.5, 3)).toEqual({
      containers: 50,
      total: 150,
      daily: 5,
      weekly: 35,
      monthly: 150,
      avoided: 100,
    });
    expect(waterBudget(1, 2.5, 6, 9, 5, 1).total).toBe(14);
    expect(() => waterBudget(1, 2, 0, 3)).toThrow();
    expect(() => waterBudget(NaN, 2, 1, 3)).toThrow();
  });
  it("uses the existing exchange rate convention", () => {
    expect(convert(100, "THB", "RON", { THB: 0.13, RON: 1 })).toBe(13);
  });
  it("ignores stale checked labels and maps activity-specific templates", () => {
    expect(checklistProgress(["water", "map"], ["water", "old"])).toBe(50);
    expect(checklistProgress([], [])).toBe(0);
    expect(
      activityTemplate({ title: "Scuba course", category: "Scuba diving" }),
    ).toBe("diving");
    expect(
      activityTemplate({ title: "Jungle trekking", category: "Outdoor" }),
    ).toBe("trekking");
  });
  it("reuses existing medical products by ID and does not change initial budgets", () => {
    const db = seed(),
      product = kit.find((p) => p.title === "Săruri de rehidratare orală")!,
      existing = findGear(db.records, product)!;
    expect(existing).toBeDefined();
    const next = makeGear(db.activeTripId, product, existing);
    expect(next.id).toBe(existing.id);
    expect(next.selected).toBe(existing.selected);
    expect(
      makeGear(db.activeTripId, { title: "New item", price: 12 }).selected,
    ).toBe(false);
    expect(db.trips[0].budget).toBe(13000);
    expect(db.trips[0].gearBudget).toBe(1550);
  });
  it("updates one expense per health source and preserves private text", () => {
    const db = seed(),
      entry = newHealthEntry("meal", db.activeTripId, {
        title: "Private meal",
        cost: 50,
        notes: "Sensitive detail",
      });
    const first = makeHealthExpense(entry, db.records),
      second = makeHealthExpense({ ...entry, cost: 75 }, [
        ...db.records,
        first,
      ]);
    expect(second.id).toBe(first.id);
    expect(second.actual).toBe(75);
    expect(JSON.stringify(second)).not.toContain("Private meal");
    expect(JSON.stringify(second)).not.toContain("Sensitive detail");
    const next = validateDatabase({ ...db, records: [...db.records, second] });
    expect(
      ledger(next.records, next.settings).filter(
        (r) => r.details.healthEntryId === entry.id,
      ),
    ).toHaveLength(1);
    expect(() =>
      validateDatabase({
        ...db,
        records: [...db.records, first, { ...first, id: crypto.randomUUID() }],
      }),
    ).toThrow("duplicate");
  });
  it("reuses an existing food source expense instead of creating another", () => {
    const db = seed(),
      food = record("food", db.activeTripId, { title: "Restaurant" }),
      expense = record("expense", db.activeTripId, {
        title: "Food",
        sourceId: food.id,
      });
    const entry = newHealthEntry("meal", db.activeTripId, {
      title: "Meal",
      sourceId: food.id,
      cost: 12,
    });
    expect(makeHealthExpense(entry, [food, expense]).id).toBe(expense.id);
  });
  it("validates medical forms, expiry dates and coordinate bounds", () => {
    const id = crypto.randomUUID();
    expect(
      healthEntrySchema.safeParse(
        newHealthEntry("hydration", id, { title: "Water", amount: -1 }),
      ).success,
    ).toBe(false);
    expect(
      healthEntrySchema.safeParse(
        newHealthEntry("symptom", id, {
          title: "Pain",
          data: { severity: "11" },
        }),
      ).success,
    ).toBe(false);
    expect(
      healthEntrySchema.safeParse(
        newHealthEntry("facility", id, {
          title: "Clinic",
          data: { lat: "100" },
        }),
      ).success,
    ).toBe(false);
    expect(
      healthEntrySchema.safeParse(
        newHealthEntry("contact", id, {
          title: "Contact",
          data: { url: "javascript:alert(1)" },
        }),
      ).success,
    ).toBe(false);
    expect(isExpired("2027-05-01", "2027-06-01")).toBe(true);
    expect(isExpired("", "2027-06-01")).toBe(false);
  });
  it("escapes spreadsheet formula injection and exports real quantities", () => {
    const csv = healthCSV([
      newHealthEntry("hydration", crypto.randomUUID(), {
        title: "=SUM(A1)",
        amount: 330,
      }),
    ]);
    expect(csv).toContain("'=SUM(A1)");
    expect(csv).toContain("330");
  });
  it("uses calendar dates rather than UTC date truncation", () => {
    const date = new Date(2027, 5, 1, 0, 1);
    expect(localDate(date)).toBe("2027-06-01");
  });
});
describe("health storage boundaries", () => {
  it("keeps initial trip IDs stable before the first main-app edit", () => {
    const first = localRepository.load();
    const second = localRepository.load();
    expect(second.activeTripId).toBe(first.activeTripId);
    expect(second.records.map((r) => r.id)).toEqual(
      first.records.map((r) => r.id),
    );
  });
  it("migrates health v1 without touching existing application records", () => {
    const entry = newHealthEntry("contact", crypto.randomUUID(), {
      title: "Emergency contact",
    });
    const migrated = migrateHealth({
      version: 1,
      entries: [entry],
      settings: {},
      checks: {},
    });
    expect(migrated.entries[0]).toEqual(entry);
    expect(migrated.version).toBe(2);
    expect(migrated.favorites).toEqual([]);
    const db = seed();
    expect(validateDatabase(db)).toEqual(db);
    expect(() => migrateHealth({ version: 99 })).toThrow();
  });
  it("roundtrips public data but rejects plaintext symptoms", () => {
    const db = emptyHealth();
    db.entries.push(
      newHealthEntry("contact", crypto.randomUUID(), { title: "Contact" }),
    );
    healthRepository.save(db);
    expect(healthRepository.load()).toEqual(db);
    db.entries.push(
      newHealthEntry("symptom", db.entries[0].tripId, {
        title: "Private symptom",
        data: { severity: "3" },
      }),
    );
    expect(() => healthRepository.save(db)).toThrow();
    expect(localStorage.getItem(HEALTH_KEY)).not.toContain("Private symptom");
  });
  it("encrypts, authenticates and decrypts private data", async () => {
    const entries = [
      newHealthEntry("symptom", crypto.randomUUID(), {
        title: "Private abdominal pain",
        data: { severity: "3" },
      }),
    ];
    const encrypted = await encryptEntries(
      entries,
      "a long private passphrase",
    );
    expect(encrypted).not.toContain(entries[0].title);
    expect(
      await decryptEntries(encrypted, "a long private passphrase"),
    ).toEqual(entries);
    await expect(
      decryptEntries(encrypted, "an incorrect long password"),
    ).rejects.toThrow();
    const tampered = JSON.parse(encrypted);
    tampered.cipher[0] ^= 1;
    await expect(
      decryptEntries(JSON.stringify(tampered), "a long private passphrase"),
    ).rejects.toThrow();
  }, 20000);
  it("saves private records to memory, then encrypted vault, and erases both", async () => {
    vi.resetModules();
    const { useHealth } = await import("./store");
    const entry = newHealthEntry("symptom", crypto.randomUUID(), {
      title: "Private marker",
      data: { severity: "2" },
    });
    expect(await useHealth.getState().save(entry)).toBe(true);
    expect(localStorage.getItem(VAULT_KEY)).toBeNull();
    expect(
      await useHealth.getState().unlock("a sufficiently long password"),
    ).toBe(true);
    expect(localStorage.getItem(VAULT_KEY)).not.toContain("Private marker");
    useHealth.getState().lock();
    expect(useHealth.getState().privateEntries).toHaveLength(0);
    expect(
      await useHealth
        .getState()
        .save({ ...entry, title: "Cannot write locked" }),
    ).toBe(false);
    expect(
      await useHealth.getState().unlock("a sufficiently long password"),
    ).toBe(true);
    expect(useHealth.getState().privateEntries[0].title).toBe("Private marker");
    expect(useHealth.getState().erasePrivate()).toBe(true);
    expect(localStorage.getItem(VAULT_KEY)).toBeNull();
    expect(useHealth.getState().privateEntries).toHaveLength(0);
  }, 20000);
  it("preserves both rapid writes and per-trip settings", async () => {
    vi.resetModules();
    const { useHealth } = await import("./store");
    const id = crypto.randomUUID();
    const a = newHealthEntry("meal", id, { title: "First" }),
      b = newHealthEntry("meal", id, { title: "Second" });
    await Promise.all([
      useHealth.getState().save(a),
      useHealth.getState().save(b),
    ]);
    expect(useHealth.getState().privateEntries).toHaveLength(2);
    useHealth.getState().configure(id, { ...defaults, goal: 3000 });
    expect(useHealth.getState().db.settings[id].goal).toBe(3000);
    expect(
      useHealth.getState().db.settings[crypto.randomUUID()],
    ).toBeUndefined();
  });
  it("keeps emergency phone numbers available without network lookups", () => {
    expect(emergencyNumbers.map(([, number]) => number)).toEqual([
      "1669",
      "1155",
      "191",
      "199",
    ]);
  });
});
