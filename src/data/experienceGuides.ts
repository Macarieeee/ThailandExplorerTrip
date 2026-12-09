import type { RecordItem } from "../types";
import { guidesPhangan } from "./guidesPhangan";
import { guidesTao } from "./guidesTao";
import { guidesSamui } from "./guidesSamui";
import { guidesDiving, guidesCourses } from "./guidesDiving";
import { guidesActivities } from "./guidesActivities";

export function experienceGuide(item: RecordItem) {
  if (item.kind !== "activity") return undefined;
  if (item.category === "Scuba diving") return guidesDiving[item.title] ?? guidesCourses[item.title];
  const places = item.destination === "Koh Phangan" ? guidesPhangan : item.destination === "Koh Tao" ? guidesTao : item.destination === "Koh Samui" ? guidesSamui : {};
  return places[item.title] ?? guidesCourses[item.title] ?? guidesActivities[item.category];
}

/** Upgrade only untouched seed copy; personal descriptions and notes remain intact. */
export function enrichExperience(item: RecordItem): RecordItem {
  const guide = experienceGuide(item);
  const placeholders = [
    `Explorează ${item.title}, ${item.destination}. Verifică accesul și condițiile locale; costul nu este încă documentat.`,
    "Idee de experiență, fără operator confirmat. Verifică disponibilitatea, costul și condițiile înainte de rezervare.",
    "Loc de scufundare din planul inițial. Instructorul trebuie să confirme nivelul, adâncimea și condițiile potrivite. Datele despre vizibilitate și curenți nu sunt confirmate.",
    "Curs sau experiență de discutat cu un centru autorizat. Certificarea, evaluarea medicală și asigurarea necesită verificare.",
  ];
  if (!guide || !placeholders.includes(item.description)) return item;
  return { ...item, description: guide.summary, notes: item.notes === "Coordonate și tarif necunoscute. Adaugă date verificate." ? "" : item.notes };
}
