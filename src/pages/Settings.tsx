import { useState } from "react";
import { Download, Upload, Undo2, RotateCcw, Printer } from "lucide-react";
import { toast } from "sonner";
import { useApp, useTrip } from "../stores/useApp";
import { photoRepository, validateDatabase } from "../repositories/local";
import { download } from "../lib/utils";
import { navigation } from "../data/navigation";
import type { Database } from "../types";
import { PageHead, Button, Modal } from "../components/ui";
async function blobToBase64(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
export default function Settings() {
  const { db, settings } = useTrip();
  const { setSettings, commit, reset, undo } = useApp();
  const [pending, setPending] = useState<{
      db: Database;
      photos: Record<string, string>;
    } | null>(null),
    [resetting, setResetting] = useState(false),
    [busy, setBusy] = useState(false);
  async function backup() {
    setBusy(true);
    try {
      const photos: Record<string, string> = {};
      for (const r of db.records.filter((r) => r.kind === "photo")) {
        const blob = await photoRepository.get(r.id);
        if (blob) photos[r.id] = await blobToBase64(blob);
      }
      download(
        "thailand-complete-backup.json",
        JSON.stringify({ db, photos }, null, 2),
      );
      toast.success("Backup complet exportat");
    } catch {
      toast.error("Exportul fotografiilor a eșuat.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHead
        title="Exact așa cum îți place."
        description="Personalizare, date și control. Aventura rămâne a ta."
      />
      <div className="two-columns">
        <section className="panel">
          <h2>Aspect & preferințe</h2>
          <div className="form-grid">
            <label>
              Temă
              <select
                aria-label="Temă"
                value={settings.theme}
                onChange={(e) =>
                  setSettings({
                    theme: e.target.value as "light" | "dark" | "system",
                  })
                }
              >
                <option value="light">Luminoasă</option>
                <option value="dark">Întunecată</option>
                <option value="system">Sistem</option>
              </select>
            </label>
            <label>
              Culoare accent
              <input
                type="color"
                value={settings.accent}
                onChange={(e) => setSettings({ accent: e.target.value })}
              />
            </label>
            <label>
              Limbă navigare
              <select
                value={settings.language}
                onChange={(e) =>
                  setSettings({ language: e.target.value as "ro" | "en" })
                }
              >
                <option value="ro">Română</option>
                <option value="en">English</option>
              </select>
              <small>
                Conținutul și formularele sunt în română; traducerea integrală
                este în curs.
              </small>
            </label>
            <label>
              Monedă afișare
              <select
                value={settings.currency}
                onChange={(e) => setSettings({ currency: e.target.value })}
              >
                {["RON", "EUR", "THB", "USD"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Unități preferate
              <select
                value={settings.units}
                onChange={(e) =>
                  setSettings({
                    units: e.target.value as "metric" | "imperial",
                  })
                }
              >
                <option value="metric">Metric</option>
                <option value="imperial">Imperial</option>
              </select>
              <small>
                Greutățile bagajelor se afișează în kg sau lb. Introducerea
                datelor rămâne metrică.
              </small>
            </label>
            <label>
              Buffer buget (%)
              <input
                type="number"
                min="5"
                max="30"
                value={settings.buffer}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (n >= 5 && n <= 30) setSettings({ buffer: n });
                }}
              />
            </label>
          </div>
        </section>
        <section className="panel">
          <h2>Cursuri valutare manuale</h2>
          <p>
            Cât valorează o unitate în RON. Valorile inițiale sunt ipoteze de
            planificare, nu cotații live.
          </p>
          <div className="form-grid">
            {["EUR", "THB", "USD"].map((c) => (
              <label key={c}>
                1 {c} = RON
                <input
                  type="number"
                  min="0.0001"
                  step="0.0001"
                  value={settings.rates[c]}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (n > 0)
                      setSettings({
                        rates: { ...settings.rates, [c]: n },
                        ratesUpdated: new Date().toISOString().slice(0, 10),
                      });
                  }}
                />
              </label>
            ))}
          </div>
          <p className="muted">Ultima actualizare: {settings.ratesUpdated}</p>
        </section>
      </div>
      <section className="panel">
        <h2>Datele tale, în siguranța unui backup.</h2>
        <p>
          Salvarea locală nu sincronizează dispozitivele. Ștergerea datelor
          browserului poate elimina planul și fotografiile. Exportul complet
          include ambele.
        </p>
        <div className="actions">
          <Button disabled={busy} onClick={() => void backup()}>
            <Download size={16} />
            {busy ? "Se pregătește…" : "Backup complet"}
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              download("thailand-data.json", JSON.stringify(db, null, 2))
            }
          >
            <Download size={16} />
            Export JSON
          </Button>
          <label className="btn secondary">
            <Upload size={16} />
            Restaurează backup
            <input
              className="sr-only"
              type="file"
              accept=".json"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  if (file.size > 150 * 1024 * 1024)
                    throw Error("Fișier prea mare.");
                  const data = JSON.parse(await file.text());
                  const imported = validateDatabase(data.db || data);
                  const photos = data.photos || {};
                  if (
                    typeof photos !== "object" ||
                    Object.values(photos).some(
                      (v) =>
                        typeof v !== "string" ||
                        !/^data:image\/(webp|png|jpeg);base64,/.test(v),
                    )
                  )
                    throw Error("Fotografii invalide.");
                  setPending({ db: imported, photos });
                } catch (e) {
                  toast.error(
                    e instanceof Error ? e.message : "Backup invalid.",
                  );
                }
                e.target.value = "";
              }}
            />
          </label>
          <Button variant="secondary" onClick={undo}>
            <Undo2 size={16} />
            Anulează ultima modificare
          </Button>
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer size={16} />
            Printează
          </Button>
          <Button variant="danger" onClick={() => setResetting(true)}>
            <RotateCcw size={16} />
            Resetează demo
          </Button>
        </div>
        <Button
          variant="ghost"
          onClick={() =>
            download(
              "thailand-raw-recovery.json",
              localStorage.getItem("thailand-planner-v1") || "{}",
            )
          }
        >
          Export copie brută pentru recuperare
        </Button>
      </section>
      <section className="panel">
        <h2>Module vizibile în navigare</h2>
        <div className="module-grid">
          {navigation
            .filter((n) => !["/", "/settings"].includes(n.path))
            .map((n) => (
              <label className="check-label" key={n.path}>
                <input
                  type="checkbox"
                  checked={!settings.hiddenModules.includes(n.path)}
                  onChange={() =>
                    setSettings({
                      hiddenModules: settings.hiddenModules.includes(n.path)
                        ? settings.hiddenModules.filter((p) => p !== n.path)
                        : [...settings.hiddenModules, n.path],
                    })
                  }
                />
                {n.label}
              </label>
            ))}
        </div>
      </section>
      <section className="panel sources">
        <h2>Surse & credite</h2>
        <p>
          Bugetele, itinerariul și cataloagele provin din planul personal
          furnizat. Sunt editabile și nu reprezintă oferte confirmate.
          Coordonatele se introduc manual sau provin din geocodarea Open-Meteo
          pentru vreme.
        </p>
        <ul>
          <li>
            Panoramă Koh Nang Yuan:{" "}
            <a href="https://commons.wikimedia.org/wiki/File:Ko_Nang_Yuan_Panorama.JPG">
              Isderion / Wikimedia Commons
            </a>{" "}
            ·{" "}
            <a href="https://creativecommons.org/licenses/by-sa/3.0/de/">
              CC BY-SA 3.0 DE
            </a>
            . Redimensionare, conversie WebP și afișare decupată prin CSS.
          </li>
          <li>
            Koh Nang Yuan (stânci):{" "}
            <a
              href="https://commons.wikimedia.org/wiki/File:Koh_Nang_Yuan_-_panoramio.jpg"
              target="_blank"
              rel="noreferrer"
            >
              easy4444 / Wikimedia Commons
            </a>{" "}
            ·{" "}
            <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>
            . Redimensionare, conversie WebP și afișare decupată prin CSS.
          </li>
          <li>
            Koh Samui:{" "}
            <a href="https://commons.wikimedia.org/wiki/File:Thailand_Koh_Samui_Island_Beach.jpg">
              fallix / Wikimedia Commons
            </a>{" "}
            · CC0.
          </li>
          <li>
            Koh Phangan:{" "}
            <a href="https://commons.wikimedia.org/wiki/File:Koh_Phangan01.jpg">
              Manfred Werner (Tsui) / Wikimedia Commons
            </a>{" "}
            ·{" "}
            <a href="https://creativecommons.org/licenses/by-sa/3.0/">
              CC BY-SA 3.0
            </a>
            . Redimensionare, conversie WebP și afișare decupată prin CSS.
          </li>
          <li>
            Hărți: © OpenStreetMap contributors. Meteo: Open-Meteo, CC BY 4.0.
          </li>
          <li>
            Scufundări și zbor:{" "}
            <a href="https://world.dan.org/health-medicine/health-resources/diseases-conditions/flying-after-diving/">
              DAN World
            </a>
            , consultat 8 decembrie 2026.
          </li>
        </ul>
      </section>
      <Modal
        open={!!pending}
        onClose={() => setPending(null)}
        title="Înlocuiești datele cu acest backup?"
      >
        <p>
          {pending?.db.trips.length} călătorii și {pending?.db.records.length}{" "}
          înregistrări. Exportă întâi datele curente dacă vrei să le păstrezi.
        </p>
        <Button
          onClick={async () => {
            if (!pending) return;
            try {
              for (const [id, data] of Object.entries(pending.photos)) {
                const response = await fetch(data);
                await photoRepository.put(id, await response.blob());
              }
              commit(pending.db);
              setPending(null);
              toast.success("Backup restaurat");
            } catch {
              toast.error(
                "Restaurarea fotografiilor a eșuat. Datele nu au fost înlocuite.",
              );
            }
          }}
        >
          Restaurează acum
        </Button>
      </Modal>
      <Modal
        open={resetting}
        onClose={() => setResetting(false)}
        title="Resetezi datele aplicației?"
      >
        <p>
          Toate călătoriile curente vor fi înlocuite cu planul inițial. Exportă
          un backup înainte.
        </p>
        <Button
          variant="danger"
          onClick={() => {
            reset();
            setResetting(false);
            toast.success("Date demo restaurate");
          }}
        >
          Confirmă resetarea
        </Button>
      </Modal>
    </>
  );
}
