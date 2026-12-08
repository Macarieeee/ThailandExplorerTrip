import { useState, useRef, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  Polyline,
  useMap,
  useMapEvents,
} from "react-leaflet";
import type { LatLngTuple } from "leaflet";
import { LocateFixed, Download, Maximize, Upload, Ruler } from "lucide-react";
import { toast } from "sonner";
import { useTrip } from "../stores/useApp";
import { record } from "../data/seed";
import type { RecordItem } from "../types";
import { download } from "../lib/utils";
import { haversine, sum } from "../lib/calculations";
import { Button, PageHead } from "../components/ui";
import RecordEditor from "../components/RecordEditor";
import "leaflet/dist/leaflet.css";
function MapActions({
  points,
  locate,
  fit,
}: {
  points: LatLngTuple[];
  locate: boolean;
  fit: number;
}) {
  const map = useMap();
  const prev = useRef({ locate, fit });
  useEffect(() => {
    if (prev.current.locate !== locate) {
      prev.current.locate = locate;
      if (!navigator.geolocation) {
        toast.error("Browserul nu oferă geolocație.");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (p) => map.flyTo([p.coords.latitude, p.coords.longitude], 13),
        () =>
          toast.error(
            "Locația nu este disponibilă sau permisiunea a fost refuzată.",
          ),
      );
    }
    if (prev.current.fit !== fit) {
      prev.current.fit = fit;
      if (points.length)
        map.fitBounds(points, { padding: [40, 40], maxZoom: 13 });
    }
  }, [map, points, locate, fit]);
  return null;
}
function ClickMap({ onClick }: { onClick: (p: LatLngTuple) => void }) {
  useMapEvents({ click: (e) => onClick([e.latlng.lat, e.latlng.lng]) });
  return null;
}
export default function MapPage() {
  const { records, trip } = useTrip();
  const [category, setCategory] = useState(""),
    [favorite, setFavorite] = useState(false),
    [editing, setEditing] = useState<RecordItem | null>(null),
    [locate, setLocate] = useState(false),
    [fit, setFit] = useState(0),
    [mode, setMode] = useState("browse"),
    [measures, setMeasures] = useState<LatLngTuple[]>([]),
    [gpx, setGpx] = useState<LatLngTuple[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const markers = records.filter(
    (r) =>
      r.lat !== null &&
      r.lng !== null &&
      (!category || r.category === category) &&
      (!favorite || r.favorite),
  );
  return (
    <>
      <PageHead
        title="Vezi unde te duce aventura."
        description="Puncte verificate de tine. Fără coordonate sau trasee rutiere inventate."
      >
        <Button
          variant="secondary"
          onClick={() =>
            download(
              "thailand.geojson",
              JSON.stringify(
                {
                  type: "FeatureCollection",
                  features: markers.map((r) => ({
                    type: "Feature",
                    geometry: { type: "Point", coordinates: [r.lng, r.lat] },
                    properties: { name: r.title, category: r.category },
                  })),
                },
                null,
                2,
              ),
            )
          }
        >
          <Download size={16} />
          GeoJSON
        </Button>
      </PageHead>
      <div className="toolbar">
        <select
          aria-label="Categorie markere"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">Toate categoriile</option>
          {[
            ...new Set(
              records.filter((r) => r.lat !== null).map((r) => r.category),
            ),
          ].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <label className="check-label">
          <input
            type="checkbox"
            checked={favorite}
            onChange={(e) => setFavorite(e.target.checked)}
          />
          Favorite
        </label>
        <Button variant="secondary" onClick={() => setLocate(!locate)}>
          <LocateFixed size={16} />
          Locația mea
        </Button>
        <Button variant="secondary" onClick={() => setFit(fit + 1)}>
          Încadrează punctele
        </Button>
        <Button
          variant="secondary"
          onClick={() => setMode(mode === "add" ? "browse" : "add")}
        >
          {mode === "add" ? "Oprește adăugarea" : "Adaugă punct"}
        </Button>
        <Button
          variant={mode === "measure" ? "primary" : "secondary"}
          onClick={() => {
            setMode(mode === "measure" ? "browse" : "measure");
            setMeasures([]);
          }}
        >
          <Ruler size={16} />
          Măsoară
        </Button>
        <label className="btn secondary">
          <Upload size={16} />
          Import GPX
          <input
            className="sr-only"
            type="file"
            accept=".gpx"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                const xml = new DOMParser().parseFromString(
                  await file.text(),
                  "text/xml",
                );
                if (xml.querySelector("parsererror")) throw Error();
                const points = Array.from(
                  xml.querySelectorAll("trkpt,rtept"),
                ).map(
                  (p) =>
                    [
                      Number(p.getAttribute("lat")),
                      Number(p.getAttribute("lon")),
                    ] as LatLngTuple,
                );
                if (
                  !points.length ||
                  points.some(
                    (p) =>
                      !Number.isFinite(p[0]) ||
                      !Number.isFinite(p[1]) ||
                      Math.abs(p[0]) > 90 ||
                      Math.abs(p[1]) > 180,
                  )
                )
                  throw Error();
                setGpx(points);
                toast.success(
                  `${points.length} puncte importate pentru sesiunea curentă`,
                );
              } catch {
                toast.error("Fișier GPX invalid.");
              }
            }}
          />
        </label>
      </div>
      <div className="notice">
        {mode === "add"
          ? "Apasă pe hartă pentru a crea un punct personalizat."
          : mode === "measure"
            ? `Distanță în linie dreaptă: ${sum(measures.slice(1).map((p, i) => haversine(measures[i], p))).toFixed(2)} km. Apasă pentru a adăuga puncte.`
            : `${markers.length} puncte cu coordonate. Adaugă coordonate verificate din editor sau direct pe hartă.`}
      </div>
      <div className="map-wrapper" ref={ref}>
        <button
          aria-label="Hartă pe tot ecranul"
          className="map-fullscreen btn secondary"
          onClick={() => {
            if (document.fullscreenElement) void document.exitFullscreen();
            else void ref.current?.requestFullscreen();
          }}
        >
          <Maximize size={18} />
        </button>
        <MapContainer
          center={[9.8, 100]}
          zoom={9}
          scrollWheelZoom
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {markers.map((r) => (
            <CircleMarker
              key={r.id}
              center={[r.lat!, r.lng!]}
              radius={8}
              pathOptions={{
                color: r.category === "Scuba diving" ? "#0284c7" : "#059669",
                fillOpacity: 0.85,
              }}
            >
              <Popup>
                <h3>{r.title}</h3>
                <p>{r.category}</p>
                <Button onClick={() => setEditing(r)}>Detalii</Button>
              </Popup>
            </CircleMarker>
          ))}
          {gpx.length > 0 && <Polyline positions={gpx} color="#0284c7" />}
          {measures.length > 0 && (
            <Polyline positions={measures} dashArray="5 8" color="#e9a130" />
          )}
          <MapActions
            points={gpx.length ? gpx : markers.map((r) => [r.lat!, r.lng!])}
            locate={locate}
            fit={fit}
          />
          <ClickMap
            onClick={(p) => {
              if (mode === "measure") setMeasures([...measures, p]);
              if (mode === "add")
                setEditing(
                  record("activity", trip.id, {
                    lat: p[0],
                    lng: p[1],
                    category: "Punct personalizat",
                    notes: "Punct ales manual pe hartă.",
                  }),
                );
            }}
          />
        </MapContainer>
      </div>
      <p className="muted">
        Harta necesită internet. Liniile punctate sunt măsurători în linie
        dreaptă. Fișierele GPX sunt afișate ca date importate, fără verificarea
        accesibilității traseului.
      </p>
      {editing && (
        <RecordEditor item={editing} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
