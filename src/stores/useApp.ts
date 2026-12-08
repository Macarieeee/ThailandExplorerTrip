import { create } from "zustand";
import { toast } from "sonner";
import type { Database, RecordItem, Trip, UserSettings } from "../types";
import {
  localRepository,
  validateDatabase,
  photoRepository,
} from "../repositories/local";
import { record, seed } from "../data/seed";
import { day, schedule, nightsBetween } from "../lib/calculations";
interface Store {
  db: Database;
  previous: Database | null;
  error: string;
  commit: (db: Database) => boolean;
  upsert: (r: RecordItem) => boolean;
  remove: (id: string) => void;
  undo: () => void;
  updateTrip: (t: Trip) => void;
  setSettings: (s: Partial<UserSettings>) => void;
  switchTrip: (id: string) => void;
  cloneTrip: () => void;
  newTrip: (name: string) => void;
  reset: () => void;
  reorder: (ids: string[]) => void;
}
let initial: Database;
let error = "";
try {
  initial = localRepository.load();
} catch {
  initial = seed();
  error =
    "Datele salvate nu au putut fi citite. Copia existentă nu a fost suprascrisă. Exportă datele brute din Setări înainte de restaurare.";
}
export const useApp = create<Store>((set, get) => ({
  db: initial,
  previous: null,
  error,
  commit(db) {
    try {
      validateDatabase(db);
      localRepository.save(db);
      set({ previous: get().db, db, error: "" });
      return true;
    } catch {
      toast.error(
        "Salvarea a eșuat: verifică datele și spațiul local disponibil.",
      );
      return false;
    }
  },
  upsert(r) {
    const db = get().db;
    const next = { ...r, updatedAt: new Date().toISOString() };
    return get().commit({
      ...db,
      records: db.records.some((x) => x.id === r.id)
        ? db.records.map((x) => (x.id === r.id ? next : x))
        : [...db.records, next],
    });
  },
  remove(id) {
    const db = get().db;
    get().commit({
      ...db,
      records: db.records
        .filter((r) => r.id !== id)
        .map((r) => ({
          ...r,
          luggageId: r.luggageId === id ? "" : r.luggageId,
          sourceId: r.sourceId === id ? "" : r.sourceId,
        })),
    });
    toast("Element șters", {
      action: { label: "Anulează", onClick: () => get().undo() },
    });
  },
  undo() {
    const old = get().previous;
    if (old) {
      try {
        localRepository.save(old);
        set({ db: old, previous: null });
        toast.success("Modificare anulată");
      } catch {
        toast.error("Nu s-a putut salva.");
      }
    }
  },
  updateTrip(trip) {
    const db = get().db,
      old = db.trips.find((t) => t.id === trip.id)!;
    const shift =
      nightsBetween(old.startDate, trip.startDate) ||
      -nightsBetween(trip.startDate, old.startDate);
    get().commit({
      ...db,
      trips: db.trips.map((t) =>
        t.id === trip.id ? { ...trip, updatedAt: new Date().toISOString() } : t,
      ),
      records: db.records.map((r) =>
        r.tripId === trip.id &&
        r.date &&
        ["itinerary", "accommodation", "transport", "work"].includes(r.kind)
          ? {
              ...r,
              date: day(r.date, shift),
              endDate: r.endDate ? day(r.endDate, shift) : "",
            }
          : r,
      ),
    });
  },
  setSettings(s) {
    get().commit({ ...get().db, settings: { ...get().db.settings, ...s } });
  },
  switchTrip(id) {
    get().commit({ ...get().db, activeTripId: id });
  },
  cloneTrip() {
    const db = get().db,
      old = db.trips.find((t) => t.id === db.activeTripId)!;
    const id = crypto.randomUUID(),
      map = new Map(
        db.records
          .filter((r) => r.tripId === old.id)
          .map((r) => [r.id, crypto.randomUUID()]),
      );
    for (const r of db.records.filter(
      (r) => r.tripId === old.id && r.kind === "photo",
    )) {
      void photoRepository
        .get(r.id)
        .then((blob) =>
          blob ? photoRepository.put(map.get(r.id)!, blob) : undefined,
        )
        .catch(() => toast.error("Fotografia nu a putut fi copiată."));
    }
    get().commit({
      ...db,
      activeTripId: id,
      trips: [
        ...db.trips,
        { ...old, id, tripId: id, name: old.name + " · variantă" },
      ],
      records: [
        ...db.records,
        ...db.records
          .filter((r) => r.tripId === old.id)
          .map((r) => ({
            ...r,
            id: map.get(r.id)!,
            tripId: id,
            sourceId: map.get(r.sourceId) || "",
            luggageId: map.get(r.luggageId) || "",
          })),
      ],
    });
  },
  newTrip(name) {
    const fresh = seed();
    const trip = { ...fresh.trips[0], name };
    get().commit({
      ...get().db,
      activeTripId: trip.id,
      trips: [...get().db.trips, trip],
      records: [
        ...get().db.records,
        record("task", trip.id, { title: "Planifică prima destinație" }),
      ],
    });
  },
  reset() {
    get().commit(seed());
  },
  reorder(ids) {
    const db = get().db;
    get().commit({
      ...db,
      records: db.records.map((r) =>
        ids.includes(r.id) ? { ...r, order: ids.indexOf(r.id) } : r,
      ),
    });
  },
}));
export function useTrip() {
  const db = useApp((s) => s.db);
  const trip = db.trips.find((t) => t.id === db.activeTripId)!;
  const records = db.records.filter((r) => r.tripId === trip.id);
  return {
    db,
    trip,
    records,
    destinations: schedule(trip, records),
    settings: db.settings,
  };
}
