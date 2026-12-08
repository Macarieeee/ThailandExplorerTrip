import type { RecordItem } from "../types";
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
const diving: CatalogPhoto = {
  src: "/images/diving-tao.webp",
  alt: "Barcă de scufundări la Koh Tao",
  caption: "Diving în Koh Tao · imagine de categorie",
  source:
    "https://commons.wikimedia.org/wiki/File:Diving_boat_at_Koh_Tao,_Thailand_1075.jpg",
  author: "Amada44",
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
const islands: Record<string, CatalogPhoto> = {
  "Koh Samui": {
    src: "/images/samui.webp",
    alt: "Coasta insulei Koh Samui",
    caption: "Koh Samui · fotografie de destinație",
  },
  "Koh Phangan": {
    src: "/images/phangan.webp",
    alt: "Vedere de coastă din Koh Phangan",
    caption: "Koh Phangan · fotografie de destinație",
  },
  "Koh Tao": {
    src: "/images/panorama.webp",
    alt: "Koh Nang Yuan, lângă Koh Tao",
    caption: "Koh Nang Yuan · zona Koh Tao",
  },
};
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
  if (item.title === "Phaeng Waterfall") return nature;
  if (
    item.category === "Scuba diving" ||
    /Freediving|Snorkeling/.test(item.category)
  )
    return diving;
  if (
    item.destination === "Koh Phangan" &&
    ["Trekking", "Waterfalls"].includes(item.category)
  )
    return {
      ...nature,
      caption:
        "Phaeng Waterfall · natură în Koh Phangan (imagine de categorie)",
    };
  const image = islands[item.destination];
  return (
    image || {
      ...islands["Koh Phangan"],
      caption: "Koh Phangan · inspirație pentru explorare",
    }
  );
}
