import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { seed } from "./seed";
import { experienceGuide, enrichExperience } from "./experienceGuides";
import { exploreGallery } from "./explorePhotos";

describe("experience guides", () => {
  const activities = seed().records.filter(r => r.kind === "activity");
  it("provides concrete guides for every seeded activity", () => {
    expect(activities).toHaveLength(130);
    for (const item of activities) {
      const guide = experienceGuide(item);
      expect(guide, item.title).toBeDefined();
      expect(guide!.overview.length, item.title).toBeGreaterThan(100);
      expect(item.description).toBe(guide!.summary);
      const gallery = exploreGallery(item);
      expect(new Set(gallery.map(p => p.src)).size).toBe(gallery.length);
      for (const photo of gallery) expect(existsSync(`public${photo.src}`)).toBe(true);
    }
  });
  it("upgrades old default text without changing personal data", () => {
    const item = activities.find(r => r.title === "Dom Sila Viewpoint")!;
    const old = { ...item, favorite: true, notes: "Ora mea: 08:00", description: `Explorează ${item.title}, ${item.destination}. Verifică accesul și condițiile locale; costul nu este încă documentat.` };
    expect(enrichExperience(old)).toEqual({ ...old, description: experienceGuide(item)!.summary });
    const personal = { ...old, description: "Traseul meu personal" };
    expect(enrichExperience(personal)).toBe(personal);
    expect(exploreGallery(item)).toHaveLength(3);
  });
  it("distinguishes a beach visit from a dive at the same location", () => {
    const visits = activities.filter(r => r.title === "Aow Leuk");
    expect(new Set(visits.map(r => experienceGuide(r)?.overview)).size).toBe(2);
  });
});
