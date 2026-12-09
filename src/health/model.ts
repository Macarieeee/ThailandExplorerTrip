import { z } from "zod";

export const healthKinds = [
  "hydration",
  "meal",
  "restaurant",
  "vaccine",
  "appointment",
  "symptom",
  "facility",
  "insurance",
  "contact",
  "assessment",
  "reminder",
] as const;
export const privateKinds = new Set<string>([
  "meal",
  "vaccine",
  "appointment",
  "symptom",
  "insurance",
]);
const text = z.string().max(12000);
export const healthEntrySchema = z
  .object({
    id: z.uuid(),
    tripId: z.uuid(),
    destinationId: z.union([z.literal(""), z.uuid()]),
    sourceId: z.union([z.literal(""), z.uuid()]),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    kind: z.enum(healthKinds),
    title: z.string().trim().min(1).max(180),
    date: z.iso.date(),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    destination: text,
    notes: text,
    status: text,
    favorite: z.boolean(),
    amount: z.number().finite().nonnegative(),
    cost: z.number().finite().nonnegative(),
    currency: z.enum(["RON", "EUR", "THB", "USD"]),
    data: z.record(z.string().max(100), text),
  })
  .superRefine((entry, ctx) => {
    if (
      entry.kind === "hydration" &&
      (!Number.isInteger(entry.amount) || entry.amount <= 0)
    )
      ctx.addIssue({
        code: "custom",
        path: ["amount"],
        message: "Enter a positive amount in ml.",
      });
    if (
      entry.kind === "symptom" &&
      (!(Number(entry.data.severity) >= 1) || Number(entry.data.severity) > 10)
    )
      ctx.addIssue({
        code: "custom",
        path: ["data", "severity"],
        message: "Severity: 1–10.",
      });
    if (
      entry.data.rating &&
      (!Number.isFinite(Number(entry.data.rating)) ||
        Number(entry.data.rating) < 0 ||
        Number(entry.data.rating) > 5)
    )
      ctx.addIssue({
        code: "custom",
        path: ["data", "rating"],
        message: "Rating: 0–5.",
      });
    if (
      entry.data.estimated &&
      (!Number.isFinite(Number(entry.data.estimated)) ||
        Number(entry.data.estimated) < 0)
    )
      ctx.addIssue({
        code: "custom",
        path: ["data", "estimated"],
        message: "Estimated cost must be nonnegative.",
      });
    for (const key of ["url", "photo", "maps"])
      if (entry.data[key] && !/^https?:\/\//i.test(entry.data[key]))
        ctx.addIssue({
          code: "custom",
          path: ["data", key],
          message: "Use an http(s) URL.",
        });
    for (const key of [
      "expiry",
      "next",
      "validFrom",
      "validTo",
      "administered",
      "checked",
    ])
      if (entry.data[key] && !z.iso.date().safeParse(entry.data[key]).success)
        ctx.addIssue({
          code: "custom",
          path: ["data", key],
          message: "Invalid date.",
        });
    if (
      entry.data.validFrom &&
      entry.data.validTo &&
      entry.data.validTo < entry.data.validFrom
    )
      ctx.addIssue({
        code: "custom",
        message: "End date precedes start date.",
      });
    for (const [key, max] of [
      ["lat", 90],
      ["lng", 180],
    ] as const)
      if (
        entry.data[key] &&
        (!Number.isFinite(Number(entry.data[key])) ||
          Math.abs(Number(entry.data[key])) > max)
      )
        ctx.addIssue({ code: "custom", message: "Invalid coordinates." });
  });
export type HealthEntry = z.infer<typeof healthEntrySchema>;
export type HealthKind = HealthEntry["kind"];
export const healthSettingsSchema = z.object({
  goal: z.number().int().positive().max(20000),
  trekkingGoal: z.number().int().positive().max(20000),
  divingGoal: z.number().int().positive().max(20000),
  workGoal: z.number().int().positive().max(20000),
  units: z.enum(["ml", "L"]),
  currency: z.enum(["RON", "EUR", "THB", "USD"]),
  budget: z.number().finite().nonnegative(),
  reserve: z.number().finite().nonnegative(),
  reminders: z.boolean(),
  reminderTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  retentionDays: z.number().int().min(0).max(3650),
  hidden: z.array(
    z
      .string()
      .refine(
        (value) =>
          [
            "water",
            "hydration",
            "food",
            "meal",
            "kit",
            "vaccine",
            "risks",
            "symptom",
            "adventure",
            "facility",
            "insurance",
          ].includes(value),
        "This section cannot be hidden.",
      ),
  ),
  dailyItems: z
    .array(z.string().trim().min(1).max(180))
    .max(100)
    .refine(
      (items) => new Set(items).size === items.length,
      "Checklist labels must be unique.",
    ),
});
export type HealthSettings = z.infer<typeof healthSettingsSchema>;
export const defaults: HealthSettings = {
  goal: 2500,
  trekkingGoal: 2500,
  divingGoal: 2500,
  workGoal: 2500,
  units: "ml",
  currency: "RON",
  budget: 0,
  reserve: 0,
  reminders: false,
  reminderTime: "10:00",
  retentionDays: 0,
  hidden: [],
  dailyItems: [
    "Apă potabilă / Drinking water",
    "Sticlă / Water bottle",
    "Vreme verificată / Weather checked",
    "SPF",
    "Repelent / Repellent",
    "Echipament verificat / Gear checked",
    "Masă / Meal",
    "Pauze la umbră / Shade breaks",
    "Telefon încărcat / Charged phone",
    "Contacte offline / Offline contacts",
    "Răni verificate / Wounds checked",
    "Odihnă / Rest",
  ],
};
export const healthDatabaseSchema = z
  .object({
    version: z.literal(2),
    entries: z.array(healthEntrySchema),
    settings: z.record(z.string(), healthSettingsSchema),
    checks: z.record(z.string(), z.array(z.string())),
    favorites: z.array(z.string()),
    lists: z
      .record(z.string(), z.array(z.string().trim().min(1).max(180)).max(100))
      .default({}),
  })
  .superRefine((db, ctx) => {
    if (new Set(db.entries.map((e) => e.id)).size !== db.entries.length)
      ctx.addIssue({ code: "custom", message: "Duplicate IDs." });
    if (db.entries.some((e) => privateKinds.has(e.kind)))
      ctx.addIssue({
        code: "custom",
        message: "Private data belongs in the encrypted vault.",
      });
  });
export type HealthDatabase = z.infer<typeof healthDatabaseSchema>;
export const emptyHealth = (): HealthDatabase => ({
  version: 2,
  entries: [],
  settings: {},
  checks: {},
  favorites: [],
  lists: {},
});
export function migrateHealth(raw: unknown): HealthDatabase {
  if (raw && typeof raw === "object" && "version" in raw && raw.version === 1)
    return healthDatabaseSchema.parse({ ...raw, version: 2, favorites: [] });
  return healthDatabaseSchema.parse(raw);
}
export function localDate(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
export function newHealthEntry(
  kind: HealthKind,
  tripId: string,
  values: Partial<HealthEntry> = {},
): HealthEntry {
  const now = new Date();
  return {
    id: crypto.randomUUID(),
    tripId,
    destinationId: "",
    sourceId: "",
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    kind,
    title: "",
    date: localDate(now),
    time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
    destination: "",
    notes: "",
    status: "Not reviewed",
    favorite: false,
    amount: 0,
    cost: 0,
    currency: "RON",
    data: {},
    ...values,
  };
}
export type HydrationEntry = HealthEntry & { kind: "hydration" };
export interface HydrationGoal {
  dayType: "default" | "trekking" | "diving" | "work";
  amount: number;
}
export type FoodJournalEntry = HealthEntry & { kind: "meal" };
export type RestaurantSafetyAssessment = HealthEntry & { kind: "restaurant" };
export type VaccinationRecord = HealthEntry & { kind: "vaccine" };
export type MedicalAppointment = HealthEntry & { kind: "appointment" };
export type SymptomEntry = HealthEntry & { kind: "symptom" };
export type MedicalFacility = HealthEntry & { kind: "facility" };
export type InsurancePolicy = HealthEntry & { kind: "insurance" };
export interface InsuranceCoverage {
  activityId: string;
  policyId: string;
  manuallyConfirmed: boolean;
}
export type EmergencyContact = HealthEntry & { kind: "contact" };
export type HealthReminder = HealthEntry & { kind: "reminder" };
export type WaterSafetyAssessment = HealthEntry & { kind: "assessment" };
export interface HealthSourceReference {
  title: string;
  url: string;
  checkedAt: string;
  updatedAt?: string;
  category: string;
}
export interface HealthGuide {
  id: string;
  title: string;
  en: string;
  category: string;
  risk: string;
  description: string;
  advice: string;
  limits: string;
  image: string;
  source: string;
}
export type WaterSource = HealthGuide;
export type FoodSafetyCategory = HealthGuide;
export type TropicalRisk = HealthGuide;
export interface WaterTreatmentProduct {
  title: string;
  price: number;
  capacity: string;
  protection: string;
  limits: string;
  url: string;
}
export interface MedicalKitItem {
  title: string;
  price: number;
  aliases?: string[];
}
export interface MedicalInventoryEntry {
  gearId: string;
  remaining: number;
  expiry: string;
  storage: string;
}
export interface EmergencyPhrase {
  english: string;
  thai?: string;
  verified: boolean;
}
export interface HealthChecklistItem {
  id: string;
  label: string;
  done: boolean;
}
export interface HealthChecklist {
  tripId: string;
  date: string;
  activityId?: string;
  items: HealthChecklistItem[];
}
export interface HealthExpense {
  sourceId: string;
  expenseId: string;
}
