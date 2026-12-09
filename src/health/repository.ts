import { z } from "zod";
import {
  emptyHealth,
  migrateHealth,
  healthEntrySchema,
  privateKinds,
  type HealthDatabase,
  type HealthEntry,
} from "./model";
export const HEALTH_KEY = "thailand-health-v2";
export const VAULT_KEY = "thailand-health-vault-v1";
export const healthRepository = {
  load(): HealthDatabase {
    const raw = localStorage.getItem(HEALTH_KEY);
    return raw ? migrateHealth(JSON.parse(raw)) : emptyHealth();
  },
  save(value: HealthDatabase) {
    localStorage.setItem(HEALTH_KEY, JSON.stringify(migrateHealth(value)));
  },
};
const envelopeSchema = z.object({
  version: z.literal(1),
  salt: z.array(z.number().int().min(0).max(255)).length(16),
  iv: z.array(z.number().int().min(0).max(255)).length(12),
  cipher: z.array(z.number().int().min(0).max(255)).min(16),
});
async function derive(password: string, salt: Uint8Array<ArrayBuffer>) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    key,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export function validatePrivate(raw: unknown): HealthEntry[] {
  const entries = z.array(healthEntrySchema).parse(raw);
  if (
    entries.some((e) => !privateKinds.has(e.kind)) ||
    new Set(entries.map((e) => e.id)).size !== entries.length
  )
    throw Error("Invalid private data.");
  return entries;
}
export async function encryptEntries(
  entries: HealthEntry[],
  password: string,
): Promise<string> {
  if (password.length < 12) throw Error("Use at least 12 characters.");
  validatePrivate(entries);
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(password, salt);
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(JSON.stringify(entries)),
  );
  return JSON.stringify({
    version: 1,
    salt: [...salt],
    iv: [...iv],
    cipher: [...new Uint8Array(cipher)],
  });
}
export async function decryptEntries(
  raw: string,
  password: string,
): Promise<HealthEntry[]> {
  const env = envelopeSchema.parse(JSON.parse(raw));
  const key = await derive(password, new Uint8Array(env.salt));
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: new Uint8Array(env.iv) },
    key,
    new Uint8Array(env.cipher),
  );
  return validatePrivate(JSON.parse(new TextDecoder().decode(plain)));
}
