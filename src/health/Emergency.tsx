import { useState } from "react";
import { Link } from "react-router-dom";
import { Phone, LocateFixed, Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button, Modal } from "../components/ui";
import { useTrip } from "../stores/useApp";
import { haversine } from "../lib/calculations";
import { useHealth } from "./store";
import { emergencyNumbers, phrases } from "./catalog";
import { HealthEntries } from "./Entries";
import { Source } from "./guides";
import { localDate } from "./model";
export default function Emergency() {
  const { trip, records, settings } = useTrip(),
    en = settings.language === "en";
  const { db, privateEntries } = useHealth();
  const [location, setLocation] = useState<[number, number] | null>(null),
    [busy, setBusy] = useState(false),
    [phrase, setPhrase] = useState("");
  const entries = [...db.entries, ...privateEntries].filter(
      (e) => e.tripId === trip.id,
    ),
    facilities = entries.filter(
      (e) => e.kind === "facility" && e.data.lat && e.data.lng,
    );
  const nearest = location
    ? facilities
        .map((e) => ({
          entry: e,
          km: haversine(location, [Number(e.data.lat), Number(e.data.lng)]),
        }))
        .sort((a, b) => a.km - b.km)[0]
    : null;
  const accommodation = records.filter(
    (r) =>
      r.kind === "accommodation" &&
      r.status !== "Cancelled" &&
      r.date <= localDate() &&
      r.endDate >= localDate(),
  );
  const locationText = location
    ? `${location[0].toFixed(6)}, ${location[1].toFixed(6)}`
    : "";
  return (
    <>
      <section className="health-emergency panel">
        <span className="eyebrow">HELP IS A CALL AWAY</span>
        <h2>{en ? "Emergency Center" : "Centrul de urgență"}</h2>
        <p>
          {en
            ? "Tap to call. These essential numbers are included in the offline app."
            : "Apasă pentru apelare. Aceste numere esențiale sunt incluse în aplicația offline."}
        </p>
        <div className="health-emergency-grid">
          {emergencyNumbers.map(([label, number]) => (
            <a href={`tel:${number}`} key={number}>
              <Phone size={23} />
              <span>
                {label}
                <strong>{number}</strong>
              </span>
            </a>
          ))}
        </div>
        <Source id="emergency" />
      </section>
      <section className="panel">
        <h2>
          {en
            ? "Your location & nearby help"
            : "Locația ta & ajutor în apropiere"}
        </h2>
        <p>
          {en
            ? "Location is requested only when you tap the button; it is not saved or sent automatically."
            : "Locația este cerută numai când apeși butonul; nu este salvată sau trimisă automat."}
        </p>
        <div className="toolbar">
          <Button
            disabled={busy}
            onClick={() => {
              if (!navigator.geolocation) {
                toast.error(
                  en ? "Geolocation unavailable" : "Geolocație indisponibilă",
                );
                return;
              }
              setBusy(true);
              navigator.geolocation.getCurrentPosition(
                (p) => {
                  setLocation([p.coords.latitude, p.coords.longitude]);
                  setBusy(false);
                },
                () => {
                  toast.error(
                    en
                      ? "Location unavailable or permission denied."
                      : "Locație indisponibilă sau permisiune refuzată.",
                  );
                  setBusy(false);
                },
                { timeout: 15000, maximumAge: 60000 },
              );
            }}
          >
            <LocateFixed size={16} />
            {busy ? "…" : en ? "Get my location" : "Obține locația mea"}
          </Button>
          {location && (
            <>
              <Button
                variant="secondary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(locationText);
                    toast.success(en ? "Copied" : "Copiat");
                  } catch {
                    toast.error(
                      en
                        ? "Copy the coordinates manually."
                        : "Copiază coordonatele manual.",
                    );
                  }
                }}
              >
                <Copy size={16} />
                {en ? "Copy" : "Copiază"}
              </Button>
              <Button
                variant="secondary"
                onClick={async () => {
                  try {
                    if (navigator.share)
                      await navigator.share({ text: locationText });
                    else {
                      await navigator.clipboard.writeText(locationText);
                      toast.info(
                        en
                          ? "Sharing unavailable; coordinates copied."
                          : "Distribuire indisponibilă; coordonate copiate.",
                      );
                    }
                  } catch {
                    toast.info(
                      en
                        ? "Sharing cancelled or unavailable."
                        : "Distribuire anulată sau indisponibilă.",
                    );
                  }
                }}
              >
                <Share2 size={16} />
                {en ? "Share" : "Distribuie"}
              </Button>
            </>
          )}
        </div>
        <p>{locationText}</p>
        {nearest ? (
          <p>
            {en
              ? "Nearest saved facility (straight-line distance)"
              : "Cea mai apropiată facilitate salvată (distanță în linie dreaptă)"}
            : <b>{nearest.entry.title}</b> · {nearest.km.toFixed(1)} km ·{" "}
            {nearest.entry.data.address}{" "}
            <a
              href={`tel:${(nearest.entry.data.phone || "").replace(/[^+\d]/g, "")}`}
            >
              {nearest.entry.data.phone}
            </a>
          </p>
        ) : (
          <p>
            {en
              ? "Add verified facilities and coordinates to calculate the nearest saved option."
              : "Adaugă facilități verificate și coordonate pentru a calcula cea mai apropiată opțiune salvată."}
          </p>
        )}
        {accommodation.map((r) => (
          <p key={r.id}>
            {r.title} · {r.details.address || r.destination} ·{" "}
            {r.details.phone || ""}
          </p>
        ))}
        <Link to="/accommodation">
          {en ? "Accommodation details" : "Detalii cazare"} →
        </Link>
        <p>
          <a href="https://bangkok.mae.ro/" target="_blank" rel="noreferrer">
            {en
              ? "Romanian Embassy · official contact page (verify before travel)"
              : "Ambasada României · contacte oficiale (verifică înainte de plecare)"}{" "}
            ↗
          </a>
        </p>
        {entries
          .filter((e) => e.kind === "insurance" && e.data.phone)
          .map((e) => (
            <p key={e.id}>
              {e.title}:{" "}
              <a href={`tel:${e.data.phone.replace(/[^+\d]/g, "")}`}>
                {e.data.phone}
              </a>
            </p>
          ))}
      </section>
      <HealthEntries
        kind="contact"
        title={
          en ? "Personal emergency contacts" : "Contactele tale de urgență"
        }
      />
      <section className="panel">
        <h2>{en ? "Show a phrase" : "Afișează o frază"}</h2>
        <p>
          {en
            ? "English phrases. Thai translations are withheld until verified by a qualified source."
            : "Fraze în engleză. Traducerile thailandeze vor fi adăugate numai după verificare calificată."}
        </p>
        <div className="health-phrases">
          {phrases.map((p) => (
            <Button variant="secondary" key={p} onClick={() => setPhrase(p)}>
              {p}
            </Button>
          ))}
        </div>
      </section>
      <Modal
        open={!!phrase}
        onClose={() => setPhrase("")}
        title={
          en ? "Show to someone nearby" : "Arată unei persoane din apropiere"
        }
        wide
      >
        <p className="health-large-phrase">{phrase}</p>
      </Modal>
    </>
  );
}
