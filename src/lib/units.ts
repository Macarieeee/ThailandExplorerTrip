export function displayWeight(grams: number, units: "metric" | "imperial") {
  return units === "imperial"
    ? `${(grams / 453.59237).toFixed(2)} lb`
    : `${(grams / 1000).toFixed(2)} kg`;
}
export function displayDistance(km: number, units: "metric" | "imperial") {
  return units === "imperial"
    ? `${(km / 1.609344).toFixed(2)} mi`
    : `${km.toFixed(2)} km`;
}
