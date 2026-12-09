import { useState } from "react";
import { CloudSun, RefreshCw, Droplets, Wind } from "lucide-react";
import { PageHead, Button, Stat } from "../components/ui";
import { useWeatherObservation } from "../health/weather";
type WeatherData = {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    precipitation: number;
    wind_speed_10m: number;
    time: string;
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    precipitation_probability_max: number[];
    uv_index_max: number[];
    sunrise: string[];
    sunset: string[];
  };
};
export default function Weather() {
  const [place, setPlace] = useState("Koh Samui"),
    [weather, setWeather] = useState<WeatherData | null>(null),
    [loading, setLoading] = useState(false),
    [error, setError] = useState("");
  async function fetchWeather() {
    setLoading(true);
    setError("");
    setWeather(null);
    try {
      const geo = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=en&format=json`,
      );
      if (!geo.ok) throw Error();
      const data = await geo.json();
      const location = data.results?.[0];
      if (!location)
        throw Error(
          "Localitatea nu a fost găsită. Încearcă Ko Samui, Ko Pha Ngan sau Ko Tao.",
        );
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=temperature_2m_max,precipitation_probability_max,uv_index_max,sunrise,sunset&timezone=Asia%2FBangkok&forecast_days=7`,
      );
      if (!res.ok) throw Error();
      const forecast: WeatherData = await res.json();
      setWeather(forecast);
      useWeatherObservation.getState().setObservation({ place, time: forecast.current.time, temperature: forecast.current.temperature_2m, humidity: forecast.current.relative_humidity_2m, uv: forecast.daily.uv_index_max[0], sunrise: forecast.daily.sunrise[0], sunset: forecast.daily.sunset[0] });
    } catch (e) {
      setError(
        e instanceof Error && e.message
          ? e.message
          : "Prognoza nu este disponibilă. Încearcă din nou când ai conexiune.",
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <>
      <PageHead
        title="În ritmul soarelui și al ploii."
        description="Prognoza actuală este separată de planificarea pentru iunie 2027."
      />
      <div className="notice">
        <CloudSun size={24} />
        <div>
          <b>Iunie 2027: în afara orizontului de prognoză.</b>
          <p>
            Nu există aici o prognoză pentru călătoria din 2027. Planifică
            flexibil și verifică vremea și condițiile maritime aproape de data
            activității.
          </p>
        </div>
      </div>
      <section className="panel">
        <h2>Prognoză actuală · următoarele 7 zile</h2>
        <div className="toolbar">
          <label>
            Localitate
            <input value={place} onChange={(e) => setPlace(e.target.value)} />
          </label>
          <Button
            disabled={loading || !place.trim()}
            onClick={() => void fetchWeather()}
          >
            <RefreshCw size={16} />
            {loading ? "Se încarcă…" : "Actualizează vremea"}
          </Button>
        </div>
        {error && <div className="notice danger">{error}</div>}
        {loading && <div className="skeleton" />}
        {weather && (
          <>
            <p>Date Open-Meteo · {weather.current.time} · Asia/Bangkok</p>
            <div className="stats-grid">
              <Stat
                label="Temperatură"
                value={`${weather.current.temperature_2m}°C`}
                detail="Acum"
                icon={<CloudSun size={20} />}
              />
              <Stat
                label="Umiditate"
                value={`${weather.current.relative_humidity_2m}%`}
                detail="Umiditate relativă"
                icon={<Droplets size={20} />}
              />
              <Stat
                label="Vânt"
                value={`${weather.current.wind_speed_10m} km/h`}
                detail="La 10 metri"
                icon={<Wind size={20} />}
              />
              <Stat
                label="Precipitații"
                value={`${weather.current.precipitation} mm`}
                detail="Interval curent"
              />
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Zi</th>
                    <th>Maximă</th>
                    <th>Probabilitate ploaie</th>
                    <th>UV maxim</th>
                    <th>Răsărit</th>
                    <th>Apus</th>
                  </tr>
                </thead>
                <tbody>
                  {weather.daily.time.map((d, i) => (
                    <tr key={d}>
                      <td>{d}</td>
                      <td>{weather.daily.temperature_2m_max[i]}°C</td>
                      <td>{weather.daily.precipitation_probability_max[i]}%</td>
                      <td>{weather.daily.uv_index_max[i]}</td>
                      <td>{weather.daily.sunrise[i].slice(11)}</td>
                      <td>{weather.daily.sunset[i].slice(11)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
      <section className="panel">
        <h2>Un plan bun are și variante.</h2>
        <p>
          Într-o zi ploioasă: un curs de gătit, o sesiune de lucru, un masaj sau
          timp pentru jurnal. Pentru vânt puternic ori mare agitată, verifică
          activitățile pe apă cu operatorul.
        </p>
        <p>
          Sugestiile nu modifică automat itinerariul. Condițiile maritime și
          mediile climatice nu sunt încă integrate.
        </p>
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          Weather data by Open-Meteo · CC BY 4.0
        </a>
      </section>
    </>
  );
}
