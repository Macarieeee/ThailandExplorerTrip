import { z } from "zod";
export const recordSchema = z.object({
  title: z.string().trim().min(1, "Introdu un nume.").max(180),
  estimated: z.coerce.number().min(0),
  actual: z.coerce.number().min(0),
  quantity: z.coerce.number().int().min(1),
  weight: z.coerce.number().min(0),
  volume: z.coerce.number().min(0),
  rating: z.coerce.number().min(0).max(5),
  distance: z.coerce.number().min(0),
  elevation: z.coerce.number().min(0),
  limit: z.coerce.number().min(0),
  nights: z.coerce.number().int().min(0).max(365),
  rate: z.coerce.number().min(0),
  hours: z.coerce.number().min(0),
  date: z.iso.date(),
  endDate: z.union([z.literal(""), z.iso.date()]),
  image: z
    .string()
    .refine(
      (v) => !v || /^\/images\/|^https?:\/\//i.test(v),
      "Folosește un URL https:// sau o imagine din /images/.",
    ),
  url: z
    .string()
    .refine((v) => !v || /^https?:\/\//i.test(v), "Folosește un URL https://"),
  lat: z.number().min(-90).max(90).nullable(),
  lng: z.number().min(-180).max(180).nullable(),
});
