import { beforeEach, describe, it, expect } from "vitest";
import { useApp } from "./useApp";
import { seed, record } from "../data/seed";
import { localRepository } from "../repositories/local";
describe("persistent workflows", () => {
  beforeEach(() => {
    localStorage.clear();
    useApp.setState({ db: seed(), previous: null, error: "" });
  });
  it("creates, edits, deletes, undoes and reloads an expense", () => {
    const trip = useApp.getState().db.activeTripId;
    const expense = record("expense", trip, { title: "Ferry", estimated: 90 });
    useApp.getState().upsert(expense);
    useApp.getState().upsert({ ...expense, actual: 85, paid: true });
    expect(
      localRepository.load().records.find((r) => r.id === expense.id)?.actual,
    ).toBe(85);
    useApp.getState().remove(expense.id);
    expect(useApp.getState().db.records.some((r) => r.id === expense.id)).toBe(
      false,
    );
    useApp.getState().undo();
    expect(
      localRepository.load().records.find((r) => r.id === expense.id)?.paid,
    ).toBe(true);
  });
  it("clones isolated trips and remaps entity relationships", () => {
    const original = useApp.getState().db.activeTripId;
    const bag = record("luggage", original, { title: "Test bag" }),
      gear = record("gear", original, {
        title: "Test gear",
        luggageId: bag.id,
      });
    useApp.getState().upsert(bag);
    useApp.getState().upsert(gear);
    useApp.getState().cloneTrip();
    const db = useApp.getState().db;
    expect(db.activeTripId).not.toBe(original);
    const cloned = db.records.find(
      (r) => r.tripId === db.activeTripId && r.title === "Test gear",
    )!;
    const clonedBag = db.records.find(
      (r) => r.tripId === db.activeTripId && r.title === "Test bag",
    )!;
    expect(cloned.luggageId).toBe(clonedBag.id);
    expect(cloned.id).not.toBe(gear.id);
    useApp.getState().remove(cloned.id);
    expect(useApp.getState().db.records.some((r) => r.id === gear.id)).toBe(
      true,
    );
  });
  it("moves dates both forwards and backwards when departure changes", () => {
    const trip = useApp.getState().db.trips[0];
    useApp.getState().updateTrip({ ...trip, startDate: "2027-05-30" });
    expect(
      useApp.getState().db.records.find((r) => r.kind === "itinerary")?.date,
    ).toBe("2027-05-30");
    useApp.getState().updateTrip({ ...trip, startDate: "2027-06-03" });
    expect(
      useApp.getState().db.records.find((r) => r.kind === "itinerary")?.date,
    ).toBe("2027-06-03");
  });
  it("removes luggage links without deleting the packed item", () => {
    const db = useApp.getState().db,
      bag = db.records.find((r) => r.kind === "luggage")!,
      gear = db.records.find((r) => r.kind === "gear")!;
    useApp.getState().upsert({ ...gear, luggageId: bag.id });
    useApp.getState().remove(bag.id);
    expect(
      useApp.getState().db.records.find((r) => r.id === gear.id)?.luggageId,
    ).toBe("");
  });
});
