import { enrichExperience } from "../data/experienceGuides";
import { z } from "zod";
import { openDB } from "idb";
import type { Database } from "../types";
import { seed } from "../data/seed";
export interface Repository {
  load(): Database;
  save(db: Database): void;
}
export const STORAGE_KEY = "thailand-planner-v1";
const isoDate = z.iso.date();
const positive = z.number().finite().nonnegative();
const base = {
  id: z.string().uuid(),
  tripId: z.string().uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
};
const entity = z.object({
  ...base,
  kind: z.enum([
    "destination",
    "activity",
    "itinerary",
    "accommodation",
    "transport",
    "expense",
    "gear",
    "luggage",
    "work",
    "task",
    "journal",
    "photo",
    "diving",
    "hiking",
    "document",
    "contact",
    "bucket",
    "food",
    "coworking",
    "internet",
    "client",
    "project",
  ]),
  title: z.string().min(1).max(180),
  category: z.string(),
  destination: z.string(),
  date: isoDate,
  endDate: z.union([z.literal(""), isoDate]),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  status: z.enum([
    "Idea",
    "Planned",
    "Booked",
    "Completed",
    "Cancelled",
    "Postponed",
  ]),
  notes: z.string(),
  description: z.string(),
  estimated: positive,
  actual: positive,
  currency: z.enum(["RON", "EUR", "THB", "USD"]),
  paid: z.boolean(),
  favorite: z.boolean(),
  selected: z.boolean(),
  packed: z.boolean(),
  quantity: z.number().int().positive(),
  weight: positive,
  volume: positive,
  priority: z.string(),
  nights: z.number().int().min(0).max(365),
  rate: positive,
  order: positive,
  image: z.string().refine((v) => !v || /^\/images\/|^https?:\/\//i.test(v)),
  url: z.string().refine((v) => !v || /^https?:\/\//i.test(v)),
  tags: z.string(),
  luggageId: z.string(),
  sourceId: z.string(),
  lat: z.number().min(-90).max(90).nullable(),
  lng: z.number().min(-180).max(180).nullable(),
  rating: z.number().min(0).max(5),
  difficulty: z.string(),
  hours: positive,
  distance: positive,
  elevation: positive,
  limit: positive,
  transit: z.boolean(),
  details: z.record(z.string(), z.string()),
});
const schema = z.object({
  version: z.literal(1),
  activeTripId: z.string().uuid(),
  trips: z
    .array(
      z.object({
        ...base,
        name: z.string().min(1),
        departure: z.string(),
        mode: z.string(),
        startDate: isoDate,
        travelers: z.number().int().positive(),
        budget: positive,
        gearBudget: positive,
      }),
    )
    .min(1),
  records: z.array(entity),
  settings: z.object({
    theme: z.enum(["light", "dark", "system"]),
    accent: z.string().regex(/^#[0-9a-f]{6}$/i),
    language: z.enum(["ro", "en"]),
    currency: z.enum(["RON", "EUR", "THB", "USD"]),
    units: z.enum(["metric", "imperial"]),
    rates: z.object({
      RON: z.literal(1),
      EUR: z.number().positive(),
      THB: z.number().positive(),
      USD: z.number().positive(),
    }),
    ratesUpdated: z.string(),
    collapsed: z.boolean(),
    hiddenModules: z.array(z.string()),
    buffer: z.number().min(5).max(30),
  }),
});
/** Version gate. Future migrations must run here before committing. */
export function migrateDatabase(raw: unknown): unknown {
  if (!raw || typeof raw !== "object" || !("version" in raw))
    throw Error("Backup fără versiune de schemă.");
  if (raw.version !== 1)
    throw Error(
      `Versiune de schemă nesuportată: ${String(raw.version)}. Datele nu au fost modificate.`,
    );
  return raw;
}
export function validateDatabase(raw: unknown): Database {
  const value = schema.parse(migrateDatabase(raw));
  const trips = new Set(value.trips.map((t) => t.id));
  if (
    trips.size !== value.trips.length ||
    !trips.has(value.activeTripId) ||
    value.records.some((r) => !trips.has(r.tripId))
  )
    throw Error("Relații invalide între călătorii și date.");
  const byId = new Map(value.records.map((r) => [r.id, r]));
  if (byId.size !== value.records.length)
    throw Error("Identificatori duplicați.");
  for (const r of value.records) {
    if (r.luggageId) {
      const bag = byId.get(r.luggageId);
      if (!bag || bag.kind !== "luggage" || bag.tripId !== r.tripId)
        throw Error("Legătură invalidă către bagaj.");
    }
    if (r.sourceId) {
      const source = byId.get(r.sourceId);
      if (!source || source.tripId !== r.tripId)
        throw Error("Legătură invalidă către sursă.");
    }
  }
  const sources = value.records
    .filter((r) => r.kind === "expense" && r.sourceId)
    .map((r) => r.sourceId);
  if (new Set(sources).size !== sources.length)
    throw Error("O sursă are cheltuieli duplicate.");
  const healthSources = value.records.filter(r => r.kind === "expense" && r.details.healthEntryId).map(r => r.details.healthEntryId);
  if (new Set(healthSources).size !== healthSources.length)
    throw Error("O înregistrare Health are cheltuieli duplicate.");
  return { ...value, records: value.records.map(enrichExperience) };
}
export const localRepository: Repository = {
  load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return validateDatabase(JSON.parse(raw));
    // Persist the initial trip IDs before other repositories reference them.
    // Otherwise an untouched trip would receive new UUIDs after every reload.
    const initial = seed();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  },
  save(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  },
};
const photosDB = () =>
  openDB("thailand-photos", 1, {
    upgrade(db) {
      db.createObjectStore("photos");
    },
  });
export const photoRepository = {
  async put(id: string, blob: Blob) {
    const db = await photosDB();
    await db.put("photos", blob, id);
  },
  async get(id: string) {
    const db = await photosDB();
    return db.get("photos", id) as Promise<Blob | undefined>;
  },
  async remove(id: string) {
    const db = await photosDB();
    await db.delete("photos", id);
  },
};
