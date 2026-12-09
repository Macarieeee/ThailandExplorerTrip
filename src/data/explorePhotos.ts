import type { RecordItem } from "../types";
import experiencePhotos from "./experiencePhotos.json";
import { diveSites, islands as destinations } from "./seed";
export interface CatalogPhoto {
  src: string;
  alt: string;
  caption: string;
  source?: string;
  author?: string;
  license?: string;
  licenseUrl?: string;
}
const nature: CatalogPhoto = {
  src: "/images/phaeng.webp",
  alt: "Cascada Phaeng, Koh Phangan",
  caption: "Phaeng Waterfall · Koh Phangan",
  source: "https://commons.wikimedia.org/wiki/File:Phaeng_Waterfall_4.jpg",
  author: "Christophe95",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
};
const food: CatalogPhoto = {
  src: "/images/pad-thai.webp",
  alt: "O porție de Pad Thai servită în Thailanda",
  caption: "Pad Thai · Thailanda",
  source: "https://commons.wikimedia.org/wiki/File:Pad_Thai_2018-06-03_(1).jpg",
  author: "Index Librorum Permissorum",
  license: "CC0",
  licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
};
const photos: Record<string, CatalogPhoto[]> = experiencePhotos;
export function exploreGallery(item: RecordItem): CatalogPhoto[] {
  const cover = explorePhoto(item);
  if (item.kind !== "activity") return cover ? [cover] : [];
  const category = /Freediving/i.test(item.title) ? "Freediving introduction" : item.category;
  const place = item.category !== "Scuba diving" ? photos[`place:${item.destination}:${item.title}`] : undefined;
  const pool = place ?? photos[`category:${category}`] ?? [];
  const extra = category === "Scuba diving" ? [pool[0], pool[9], pool[10]] : pool;
  return [cover, ...extra].filter((p): p is CatalogPhoto => !!p).filter((p, index, list) => list.findIndex((other) => other.src === p.src) === index).slice(0, 5);
}
const divingExperiences = [
  ...diveSites,
  "Discover Scuba Diving",
  "Open Water Diver",
  "Advanced Open Water",
  "Fun Dives",
  "Refresher Dive",
  "Freediving certification",
  "Night Diving",
  "Underwater Photography",
  "Marine Conservation Diving",
];

function stableIndex(value: string, length: number) {
  let hash = 0;
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % length;
}
/** Resolve at render time so old saved records receive photos without a destructive seed reset. */
export function explorePhoto(
  item: Pick<
    RecordItem,
    "kind" | "title" | "image" | "category" | "destination"
  >,
): CatalogPhoto | null {
  if (item.image)
    return { src: item.image, alt: item.title, caption: item.title };
  if (item.kind === "food")
    return {
      ...food,
      caption:
        item.title === "Pad Thai"
          ? food.caption
          : "Bucătărie thailandeză · Pad Thai (imagine de categorie)",
    };
  if (item.kind !== "activity") return null;
  // Resolve by destination as names such as Mae Haad exist on multiple islands.
  const place = photos[`place:${item.destination}:${item.title}`];
  if (place && item.category !== "Scuba diving") return place[0];
  if (item.title === "Phaeng Waterfall") return nature;
  const category = /Freediving/i.test(item.title)
    ? "Freediving introduction"
    : item.category;
  const pool = photos[`category:${category}`];
  if (!pool?.length) return null;
  const knownIndex =
    category === "Scuba diving"
      ? divingExperiences.indexOf(item.title)
      : destinations.indexOf(item.destination);
  const index =
    knownIndex < 0
      ? stableIndex(item.title + item.destination, pool.length)
      : knownIndex % pool.length;
  return pool[index];
}
