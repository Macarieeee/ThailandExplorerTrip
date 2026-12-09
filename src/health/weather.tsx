import { create } from "zustand";
import { Link } from "react-router-dom";
import { useTrip } from "../stores/useApp";
export interface WeatherObservation {
  place: string;
  time: string;
  temperature: number;
  humidity: number;
  uv?: number;
  sunrise?: string;
  sunset?: string;
}
export const useWeatherObservation = create<{
  observation: WeatherObservation | null;
  setObservation: (observation: WeatherObservation) => void;
}>((set) => ({
  observation: null,
  setObservation: (observation) => set({ observation }),
}));
export function HealthWeather() {
  const observation = useWeatherObservation((s) => s.observation),
    en = useTrip().settings.language === "en";
  return (
    <div className="health-weather">
      {observation ? (
        <p>
          {observation.place} · {observation.temperature}°C ·{" "}
          {en ? "Humidity" : "Umiditate"} {observation.humidity}% ·{" "}
          {en ? "Daily maximum UV" : "UV maxim zilnic"} {observation.uv ?? "—"}
          <br />
          <small>
            {observation.time} · Asia/Bangkok ·{" "}
            {en
              ? "Latest fetched observation, not live"
              : "Ultima observație încărcată, nu în timp real"}
            <br />
            {en ? "Sunrise / sunset" : "Răsărit / apus"}:{" "}
            {observation.sunrise?.slice(11) || "—"} /{" "}
            {observation.sunset?.slice(11) || "—"}
          </small>
        </p>
      ) : (
        <p>
          {en
            ? "Weather has not been loaded in this session."
            : "Datele meteo nu au fost încărcate în această sesiune."}
        </p>
      )}
      <Link to="/weather">
        {en ? "Load current weather" : "Încarcă vremea actuală"} →
      </Link>
    </div>
  );
}
