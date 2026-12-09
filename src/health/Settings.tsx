import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Button, Modal } from "../components/ui";
import { useTrip } from "../stores/useApp";
import { download } from "../lib/utils";
import {
  defaults,
  healthEntrySchema,
  migrateHealth,
  privateKinds,
  type HealthEntry,
} from "./model";
import { HEALTH_KEY, VAULT_KEY, decryptEntries } from "./repository";
import { useHealth } from "./store";
import { sections } from "./catalog";
import { HealthEntries } from "./Entries";
export default function HealthSettingsPanel() {
  const { trip, db: app, settings } = useTrip(),
    en = settings.language === "en";
  const health = useHealth(),
    saved = health.db.settings[trip.id] || defaults;
  const [draft, setDraft] = useState(saved),
    [password, setPassword] = useState(""),
    [erase, setErase] = useState(false),
    [importing, setImporting] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  async function importFile() {
    if (!file) return;
    setImporting(true);
    try {
      if (file.size > 10_000_000) throw Error("Maximum 10 MB.");
      const raw = await file.text();
      let entries: HealthEntry[];
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        entries = z.array(healthEntrySchema).parse(parsed);
        if (entries.some((e) => !app.trips.some((t) => t.id === e.tripId)))
          throw Error("Unknown trip.");
        const hasPrivate = entries.some((e) => privateKinds.has(e.kind));
        if (hasPrivate && entries.some((e) => !privateKinds.has(e.kind)))
          throw Error("Import public and private entries separately.");
        if (hasPrivate && (await health.importPrivate(entries)))
          toast.success(
            en ? "Private data imported" : "Date private importate",
          );
        if (!hasPrivate) {
          for (const entry of entries) {
            if (
              entry.destinationId &&
              !app.records.some(
                (r) =>
                  r.id === entry.destinationId &&
                  r.tripId === entry.tripId &&
                  r.kind === "destination",
              )
            )
              throw Error("Unknown destination.");
            if (
              entry.sourceId &&
              !app.records.some(
                (r) => r.id === entry.sourceId && r.tripId === entry.tripId,
              )
            )
              throw Error("Unknown source.");
          }
          const next = migrateHealth({
            ...health.db,
            entries: [
              ...health.db.entries.filter(
                (e) => !entries!.some((i) => i.id === e.id),
              ),
              ...entries,
            ],
          });
          if (health.error ? health.restore(next) : health.commit(next))
            toast.success(en ? "Records imported" : "Înregistrări importate");
        }
      } else if (parsed && typeof parsed === "object" && "cipher" in parsed) {
        entries = await decryptEntries(raw, password);
        if (entries.some((e) => !app.trips.some((t) => t.id === e.tripId)))
          throw Error("Unknown trip.");
        if (await health.importPrivate(entries))
          toast.success(
            en
              ? "Encrypted backup imported into current private session."
              : "Backup criptat importat în sesiunea privată curentă.",
          );
      } else {
        const incoming = migrateHealth(parsed);
        if (
          incoming.entries.some(
            (e) => !app.trips.some((t) => t.id === e.tripId),
          ) ||
          Object.keys(incoming.settings).some(
            (id) => !app.trips.some((t) => t.id === id),
          )
        )
          throw Error("Unknown trip.");
        for (const entry of incoming.entries)
          if (
            entry.destinationId &&
            !app.records.some(
              (r) =>
                r.id === entry.destinationId &&
                r.tripId === entry.tripId &&
                r.kind === "destination",
            )
          )
            throw Error("Unknown destination.");
        const merged = migrateHealth({
          ...health.db,
          entries: [
            ...health.db.entries.filter(
              (e) => !incoming.entries.some((i) => i.id === e.id),
            ),
            ...incoming.entries,
          ],
          settings: { ...health.db.settings, ...incoming.settings },
          checks: { ...health.db.checks, ...incoming.checks },
          lists: { ...health.db.lists, ...incoming.lists },
          favorites: [
            ...new Set([...health.db.favorites, ...incoming.favorites]),
          ],
        });
        if (health.error ? health.restore(merged) : health.commit(merged))
          toast.success(en ? "Backup imported" : "Backup importat");
      }
      setFile(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Import failed.");
    } finally {
      setImporting(false);
    }
  }
  return (
    <>
      <section className="panel">
        <h2>{en ? "Make it yours" : "Configurează pentru tine"}</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (health.configure(trip.id, draft))
              toast.success(en ? "Settings saved" : "Setări salvate");
          }}
        >
          <div className="health-form">
            {(
              [
                "goal",
                "trekkingGoal",
                "divingGoal",
                "workGoal",
                "budget",
                "reserve",
                "retentionDays",
              ] as const
            ).map((key, i) => (
              <label key={key}>
                {
                  (en
                    ? [
                        "Daily goal (ml)",
                        "Trekking goal (ml)",
                        "Diving goal (ml)",
                        "Remote work goal (ml)",
                        "Health budget (app currency)",
                        "Reserve (app currency)",
                        "Private retention days (0 = unlimited)",
                      ]
                    : [
                        "Obiectiv zilnic (ml)",
                        "Obiectiv trekking (ml)",
                        "Obiectiv diving (ml)",
                        "Obiectiv remote work (ml)",
                        "Buget sănătate (moneda aplicației)",
                        "Rezervă (moneda aplicației)",
                        "Retenție privată zile (0 = nelimitată)",
                      ])[i]
                }
                <input
                  type="number"
                  min={key.endsWith("Goal") || key === "goal" ? 1 : 0}
                  max={key === "retentionDays" ? 3650 : undefined}
                  value={draft[key]}
                  onChange={(e) =>
                    setDraft({ ...draft, [key]: Number(e.target.value) })
                  }
                />
              </label>
            ))}
            <label>
              {en ? "Units" : "Unități"}
              <select
                value={draft.units}
                onChange={(e) =>
                  setDraft({ ...draft, units: e.target.value as "ml" | "L" })
                }
              >
                <option>ml</option>
                <option>L</option>
              </select>
            </label>
            <label>
              {en ? "Default currency" : "Monedă implicită"}
              <select
                value={draft.currency}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    currency: e.target.value as typeof draft.currency,
                  })
                }
              >
                {["RON", "EUR", "THB", "USD"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              {en
                ? "Reminder time (device timezone)"
                : "Oră reminder (fus dispozitiv)"}
              <input
                type="time"
                value={draft.reminderTime}
                onChange={(e) =>
                  setDraft({ ...draft, reminderTime: e.target.value })
                }
              />
            </label>
            <label className="health-check">
              <input
                type="checkbox"
                checked={draft.reminders}
                onChange={(e) =>
                  setDraft({ ...draft, reminders: e.target.checked })
                }
              />
              {en
                ? "Hydration reminder while app is open"
                : "Reminder hidratare cât aplicația este deschisă"}
            </label>
            <label className="health-wide">
              {en
                ? "Daily checklist: one item per line"
                : "Checklist zilnic: un element pe linie"}
              <textarea
                rows={7}
                value={draft.dailyItems.join("\n")}
                onChange={(e) =>
                  setDraft({ ...draft, dailyItems: e.target.value.split("\n") })
                }
              />
            </label>
          </div>
          <h3>{en ? "Visible sections" : "Secțiuni vizibile"}</h3>
          <div className="health-toggle-grid">
            {sections
              .filter(
                ([id]) => !["settings", "emergency", "overview"].includes(id),
              )
              .map(([id, title, ro]) => (
                <label className="health-check" key={id}>
                  <input
                    type="checkbox"
                    checked={!draft.hidden.includes(id)}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hidden: e.target.checked
                          ? draft.hidden.filter((x) => x !== id)
                          : [...draft.hidden, id],
                      })
                    }
                  />
                  {en ? title : ro}
                </label>
              ))}
          </div>
          <Button type="submit">
            {en ? "Save settings" : "Salvează setările"}
          </Button>
        </form>
        <p>
          {en
            ? "Reminders require the app to remain open; background delivery is not guaranteed. Retention is applied when unlocking the vault."
            : "Reminderele necesită aplicația deschisă; livrarea în fundal nu este garantată. Retenția se aplică la deblocarea seifului."}
        </p>
        <Button
          variant="secondary"
          onClick={async () => {
            if (!("Notification" in window)) {
              toast.info(
                en
                  ? "Browser notifications unavailable; in-app reminders remain available."
                  : "Notificările browserului nu sunt disponibile; reminderele din aplicație rămân active.",
              );
              return;
            }
            const permission = await Notification.requestPermission();
            toast.info(`Notifications: ${permission}`);
          }}
        >
          {en ? "Allow browser notifications" : "Permite notificări în browser"}
        </Button>
      </section>
      <section className="panel">
        <h2>{en ? "Your private vault" : "Seiful tău privat"}</h2>
        <p>
          {en
            ? "Meals, symptoms, vaccines, appointments and policies stay in memory by default and disappear on reload. Enable encrypted storage with a passphrase of at least 12 characters. The passphrase cannot be recovered. Locking clears the private session."
            : "Mesele, simptomele, vaccinurile, consultațiile și polițele rămân implicit în memorie și dispar la reîncărcare. Activează stocarea criptată cu o parolă de minimum 12 caractere. Parola nu poate fi recuperată. Blocarea golește sesiunea privată."}
        </p>
        <p>
          {health.unlocked
            ? en
              ? "Vault unlocked · encrypted saving active"
              : "Seif deblocat · salvare criptată activă"
            : localStorage.getItem(VAULT_KEY)
              ? en
                ? "Vault locked"
                : "Seif blocat"
              : en
                ? "Memory-only mode"
                : "Mod exclusiv în memorie"}
        </p>
        <label>
          {en ? "Passphrase" : "Parolă"}
          <input
            type="password"
            autoComplete="off"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <div className="toolbar">
          <Button
            disabled={health.busy || health.unlocked}
            onClick={async () => {
              if (await health.unlock(password)) {
                setPassword("");
                toast.success(en ? "Vault unlocked" : "Seif deblocat");
              }
            }}
          >
            {health.busy
              ? "…"
              : en
                ? "Enable / unlock vault"
                : "Activează / deblochează seiful"}
          </Button>
          <Button
            disabled={health.busy}
            variant="secondary"
            onClick={() => {
              if (
                health.unlocked ||
                window.confirm(
                  en
                    ? "Discard private in-memory entries?"
                    : "Renunți la datele private nesalvate din memorie?",
                )
              )
                health.lock();
            }}
          >
            {en ? "Lock / clear session" : "Blochează / golește sesiunea"}
          </Button>
          <Button
            variant="danger"
            disabled={health.busy}
            onClick={() => setErase(true)}
          >
            {en
              ? "Erase all private health data"
              : "Șterge toate datele medicale private"}
          </Button>
        </div>
      </section>
      <section className="panel">
        <h2>{en ? "Backup & portability" : "Backup & portabilitate"}</h2>
        <p>
          {en
            ? "Public Health backups cover all trips; the application backup covers Gear, packing, contacts copied to the map and expenses. Encrypted vault backups are separate."
            : "Backup-ul Health nesensibil include toate călătoriile; backup-ul aplicației include Gear, bagaje, contacte copiate pe hartă și cheltuieli. Backup-ul seifului criptat este separat."}
        </p>
        <div className="toolbar">
          <Button
            variant="secondary"
            onClick={() =>
              download("health-public.json", JSON.stringify(health.db, null, 2))
            }
          >
            Export JSON
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              const raw = localStorage.getItem(VAULT_KEY);
              if (raw) download("health-vault.encrypted.json", raw);
              else
                toast.info(
                  en
                    ? "Enable the vault first."
                    : "Activează seiful mai întâi.",
                );
            }}
          >
            {en ? "Export encrypted vault" : "Export seif criptat"}
          </Button>
          <Button variant="ghost" onClick={() => window.print()}>
            {en ? "Print current view" : "Imprimă vizualizarea"}
          </Button>
          {health.error && (
            <Button
              onClick={() =>
                download(
                  "health-original.json",
                  localStorage.getItem(HEALTH_KEY) || "",
                )
              }
            >
              Export original storage
            </Button>
          )}
        </div>
        <label>
          {en
            ? "Import validated JSON (maximum 10 MB)"
            : "Import JSON validat (maximum 10 MB)"}
          <input
            type="file"
            accept=".json,application/json"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </label>
        {file && (
          <div className="notice">
            <span>
              {file.name} ·{" "}
              {en
                ? "Existing matching IDs will be replaced; other entries will remain. For encrypted files, enter the backup passphrase above."
                : "Identificatorii existenți vor fi actualizați; restul înregistrărilor rămân. Pentru fișiere criptate, introdu parola backup-ului mai sus."}
            </span>
            <Button disabled={importing} onClick={() => void importFile()}>
              {importing ? "…" : en ? "Confirm import" : "Confirmă importul"}
            </Button>
          </div>
        )}
      </section>
      <HealthEntries
        kind="reminder"
        title={
          en
            ? "Custom reminders · SPF, shade, repellent"
            : "Remindere personalizate · SPF, umbră, repelent"
        }
      />
      <Modal
        open={erase}
        onClose={() => setErase(false)}
        title={
          en
            ? "Erase private data for ALL trips?"
            : "Ștergi datele private pentru TOATE călătoriile?"
        }
      >
        <p>
          {en
            ? "This permanently removes the encrypted vault and private in-memory entries. Previously exported files and manually copied data remain outside the vault."
            : "Se șterg definitiv seiful criptat și datele private din memorie. Fișierele exportate anterior și datele copiate manual rămân în afara seifului."}
        </p>
        <Button
          variant="danger"
          disabled={health.busy}
          onClick={() => {
            if (health.erasePrivate()) setErase(false);
          }}
        >
          {en ? "Permanently erase" : "Șterge definitiv"}
        </Button>
      </Modal>
    </>
  );
}
