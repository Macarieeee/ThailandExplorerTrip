import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { seed } from "./seed";
import { explorePhoto } from "./explorePhotos";

describe("experience photographs", () => {
  const activities = seed().records.filter((item) => item.kind === "activity");

  it("resolves saved seed experiences to local, attributed photographs", () => {
    for (const activity of activities) {
      const photo = explorePhoto(activity);
      expect(photo, activity.title).not.toBeNull();
      expect(existsSync(resolve("public", photo!.src.slice(1))), activity.title).toBe(true);
      expect(photo!.source).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
      expect(photo!.author).toBeTruthy();
      expect(photo!.license).toBeTruthy();
    }
  });

  it("keeps at least 95 percent of the seeded experience photos distinct", () => {
    const sources = activities.map((item) => explorePhoto(item)?.src);
    expect(new Set(sources).size / sources.length).toBeGreaterThanOrEqual(0.95);
  });

  it("preserves user images and distinguishes places sharing a name", () => {
    const item = activities[0];
    expect(explorePhoto({ ...item, image: "https://example.com/my-photo.jpg" })?.src)
      .toBe("https://example.com/my-photo.jpg");
    const maeHaad = activities.filter((activity) => activity.title === "Mae Haad");
    expect(new Set(maeHaad.map((activity) => explorePhoto(activity)?.src)).size).toBe(2);
    expect(explorePhoto({ ...item, title: "My new activity", category: "Custom", destination: "" }))
      .toBeNull();
  });
});
