import { create } from "zustand";
import { toast } from "sonner";
import {
  defaults,
  emptyHealth,
  healthEntrySchema,
  healthSettingsSchema,
  migrateHealth,
  privateKinds,
  type HealthDatabase,
  type HealthEntry,
  type HealthSettings,
} from "./model";
import {
  decryptEntries,
  encryptEntries,
  healthRepository,
  VAULT_KEY,
  validatePrivate,
} from "./repository";
let initial = emptyHealth(),
  initialError = "";
try {
  initial = healthRepository.load();
} catch {
  initialError =
    "Health storage could not be read. Export the original data before recovery.";
}
// The passphrase lives only in this module's memory; never in Zustand, storage or exports.
let passphrase = "";
let lastVault: string | null = null;
let pendingWrites = 0;
let writes: Promise<unknown> = Promise.resolve();
interface Store {
  db: HealthDatabase;
  privateEntries: HealthEntry[];
  error: string;
  unlocked: boolean;
  busy: boolean;
  commit: (db: HealthDatabase) => boolean;
  restore: (db: HealthDatabase) => boolean;
  save: (entry: HealthEntry) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  configure: (tripId: string, settings: HealthSettings) => boolean;
  check: (key: string, label: string) => void;
  favorite: (key: string) => void;
  unlock: (password: string) => Promise<boolean>;
  lock: () => void;
  erasePrivate: () => boolean;
  importPrivate: (entries: HealthEntry[]) => Promise<boolean>;
}
export const useHealth = create<Store>((set, get) => {
  const persistPrivate = (
    transform: (current: HealthEntry[]) => HealthEntry[],
  ) => {
    if (get().busy && pendingWrites === 0) {
      toast.error("Wait until the vault finishes opening.");
      return Promise.resolve(false);
    }
    pendingWrites++;
    set({ busy: true });
    const operation = writes.then(async () => {
      try {
        const next = validatePrivate(transform(get().privateEntries));
        if (localStorage.getItem(VAULT_KEY) && !passphrase)
          throw Error("Unlock your vault before editing private records.");
        if (passphrase) {
          const encrypted = await encryptEntries(next, passphrase);
          if (localStorage.getItem(VAULT_KEY) !== lastVault)
            throw Error(
              "Vault changed in another tab. Lock and unlock before editing.",
            );
          localStorage.setItem(VAULT_KEY, encrypted);
          lastVault = encrypted;
        }
        set({ privateEntries: next });
        return true;
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Private save failed.");
        return false;
      } finally {
        pendingWrites--;
        set({ busy: pendingWrites > 0 });
      }
    });
    writes = operation;
    return operation;
  };
  return {
    db: initial,
    privateEntries: [],
    error: initialError,
    unlocked: false,
    busy: false,
    restore(db) {
      try {
        const valid = migrateHealth(db);
        healthRepository.save(valid);
        set({ db: valid, error: "" });
        return true;
      } catch {
        toast.error(
          "Invalid backup or unavailable storage. Existing data was preserved.",
        );
        return false;
      }
    },
    commit(db) {
      try {
        if (get().error) throw Error(get().error);
        const valid = migrateHealth(db);
        healthRepository.save(valid);
        set({ db: valid });
        return true;
      } catch {
        toast.error(
          "Health data could not be saved. Existing data was preserved.",
        );
        return false;
      }
    },
    async save(entry) {
      const result = healthEntrySchema.safeParse({
        ...entry,
        updatedAt: new Date().toISOString(),
      });
      if (!result.success) {
        toast.error(result.error.issues.map((i) => i.message).join(" "));
        return false;
      }
      const next = result.data;
      if (privateKinds.has(next.kind))
        return persistPrivate((current) => [
          ...current.filter((e) => e.id !== next.id),
          next,
        ]);
      return get().commit({
        ...get().db,
        entries: [...get().db.entries.filter((e) => e.id !== next.id), next],
      });
    },
    async remove(id) {
      return get().privateEntries.some((e) => e.id === id)
        ? persistPrivate((current) => current.filter((e) => e.id !== id))
        : get().commit({
            ...get().db,
            entries: get().db.entries.filter((e) => e.id !== id),
          });
    },
    configure(tripId, settings) {
      const result = healthSettingsSchema.safeParse(settings);
      if (!result.success) {
        toast.error(result.error.issues.map((i) => i.message).join(" "));
        return false;
      }
      return get().commit({
        ...get().db,
        settings: { ...get().db.settings, [tripId]: result.data },
      });
    },
    check(key, label) {
      const db = get().db,
        values = db.checks[key] || [];
      get().commit({
        ...db,
        checks: {
          ...db.checks,
          [key]: values.includes(label)
            ? values.filter((v) => v !== label)
            : [...values, label],
        },
      });
    },
    favorite(key) {
      const db = get().db;
      get().commit({
        ...db,
        favorites: db.favorites.includes(key)
          ? db.favorites.filter((v) => v !== key)
          : [...db.favorites, key],
      });
    },
    async unlock(password) {
      if (get().busy) return false;
      set({ busy: true });
      try {
        if (password.length < 12) throw Error("Use at least 12 characters.");
        const raw = localStorage.getItem(VAULT_KEY);
        let entries = raw
          ? await decryptEntries(raw, password)
          : get().privateEntries;
        const now = Date.now();
        entries = entries.filter((e) => {
          const days = (get().db.settings[e.tripId] || defaults).retentionDays;
          return (
            !days || now - new Date(e.createdAt).getTime() <= days * 86400000
          );
        });
        const encrypted = await encryptEntries(entries, password);
        if (localStorage.getItem(VAULT_KEY) !== raw)
          throw Error("Vault changed while opening.");
        localStorage.setItem(VAULT_KEY, encrypted);
        lastVault = encrypted;
        passphrase = password;
        set({ privateEntries: entries, unlocked: true });
        return true;
      } catch {
        toast.error(
          "Vault could not be opened. Check your password, browser and free storage.",
        );
        return false;
      } finally {
        set({ busy: false });
      }
    },
    lock() {
      if (get().busy) return;
      passphrase = "";
      lastVault = null;
      set({ privateEntries: [], unlocked: false });
    },
    erasePrivate() {
      if (get().busy) return false;
      try {
        localStorage.removeItem(VAULT_KEY);
        passphrase = "";
        lastVault = null;
        set({ privateEntries: [], unlocked: false });
        return true;
      } catch {
        toast.error("Deletion failed.");
        return false;
      }
    },
    importPrivate(entries) {
      return persistPrivate((current) => {
        const imported = validatePrivate(entries);
        return [
          ...current.filter((e) => !imported.some((i) => i.id === e.id)),
          ...imported,
        ];
      });
    },
  };
});
