import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import type { RecordItem } from "../types";
import { useApp, useTrip } from "../stores/useApp";
import { recordSchema } from "../validation/schemas";
import { Button, Modal } from "./ui";
export default function RecordEditor({
  item,
  onClose,
}: {
  item: RecordItem;
  onClose: () => void;
}) {
  const upsert = useApp((s) => s.upsert);
  const { destinations, records } = useTrip();
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<RecordItem>({ defaultValues: item });
  const [details, setDetails] = useState(Object.entries(item.details));
  const financial = [
    "expense",
    "accommodation",
    "transport",
    "gear",
    "itinerary",
    "activity",
    "food",
    "diving",
  ].includes(item.kind);
  const field = (
    key: keyof RecordItem,
    label: string,
    type = "text",
    extra: Record<string, string | number> = {},
  ) => (
    <label key={key}>
      {label}
      <input
        type={type}
        {...extra}
        {...register(key, { valueAsNumber: type === "number" })}
      />
      {errors[key] && (
        <span className="error-text">
          {String(errors[key]?.message || "Valoare invalidă")}
        </span>
      )}
    </label>
  );
  return (
    <Modal
      open
      onClose={onClose}
      title={
        records.some((r) => r.id === item.id)
          ? "Editează detaliile"
          : "Adaugă în aventura ta"
      }
      wide
    >
      <form
        onSubmit={handleSubmit((values) => {
          const parsed = recordSchema.safeParse({
            ...values,
            lat:
              values.lat == null || Number.isNaN(values.lat)
                ? null
                : values.lat,
            lng:
              values.lng == null || Number.isNaN(values.lng)
                ? null
                : values.lng,
          });
          if (!parsed.success) {
            parsed.error.issues.forEach((i) =>
              setError(i.path[0] as keyof RecordItem, { message: i.message }),
            );
            return;
          }
          if (
            ["itinerary", "work"].includes(item.kind) &&
            values.endTime <= values.startTime
          ) {
            setError("endTime", {
              message: "Ora finală trebuie să fie după început.",
            });
            return;
          }
          if (values.endDate && values.endDate < values.date) {
            setError("endDate", { message: "Data finală precedă începutul." });
            return;
          }
          if (
            !upsert({
              ...values,
              ...parsed.data,
              details: Object.fromEntries(details.filter(([k]) => k.trim())),
            })
          )
            return;
          toast.success("Salvat în călătoria ta");
          onClose();
        })}
      >
        <div className="form-grid">
          {field("title", "Nume / titlu")}
          {field("category", "Categorie")}
          <label>
            Destinație
            <input list="destinations" {...register("destination")} />
            <datalist id="destinations">
              {destinations.map((d) => (
                <option key={d.id}>{d.title}</option>
              ))}
            </datalist>
          </label>
          <label>
            Status
            <select {...register("status")}>
              {[
                "Idea",
                "Planned",
                "Booked",
                "Completed",
                "Cancelled",
                "Postponed",
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          {field(
            "date",
            item.kind === "document" ? "Deadline" : "Dată",
            "date",
          )}
          {field(
            "endDate",
            item.kind === "document" ? "Data expirării" : "Dată finală",
            "date",
          )}
          {["itinerary", "work", "transport", "diving"].includes(item.kind) && (
            <>
              {field("startTime", "Ora de început (Thailanda)", "time")}
              {field("endTime", "Ora de final (Thailanda)", "time")}
            </>
          )}
          {financial && (
            <>
              {field(
                "estimated",
                item.kind === "accommodation"
                  ? "Taxe suplimentare"
                  : "Cost estimat",
                "number",
                { min: 0, step: 0.01 },
              )}
              {field("actual", "Cost real total", "number", {
                min: 0,
                step: 0.01,
              })}
              <label>
                Monedă
                <select {...register("currency")}>
                  {["RON", "EUR", "THB", "USD"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <small>Cursuri manuale configurabile în Setări.</small>
              </label>
              <label className="check-label">
                <input type="checkbox" {...register("paid")} />
                Plătit
              </label>
            </>
          )}
          {["destination", "accommodation"].includes(item.kind) && (
            <>
              {field("nights", "Nopți", "number", { min: 0, max: 365 })}
              {field("rate", "Tarif / noapte", "number", {
                min: 0,
                step: 0.01,
              })}
            </>
          )}
          {item.kind === "destination" && (
            <label className="check-label">
              <input type="checkbox" {...register("transit")} />
              Oprire de tranzit
            </label>
          )}
          {item.kind === "gear" && (
            <>
              {field("quantity", "Cantitate", "number", { min: 1 })}
              {field("weight", "Greutate / bucată (g)", "number", { min: 0 })}
              {field("volume", "Volum / bucată (litri)", "number", {
                min: 0,
                step: 0.1,
              })}
              <label>
                Bagaj
                <select {...register("luggageId")}>
                  <option value="">Neatribuit</option>
                  {records
                    .filter((r) => r.kind === "luggage")
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                </select>
              </label>
              <label className="check-label">
                <input type="checkbox" {...register("selected")} />
                Selectat pentru călătorie
              </label>
              <label className="check-label">
                <input type="checkbox" {...register("packed")} />
                Împachetat
              </label>
            </>
          )}
          {item.kind === "luggage" &&
            field("limit", "Limită de greutate (kg)", "number", {
              min: 0,
              step: 0.1,
            })}
          {["activity", "itinerary", "hiking", "work", "diving"].includes(
            item.kind,
          ) && (
            <>
              {field("hours", "Durată (ore)", "number", { min: 0, step: 0.25 })}
              {field("distance", "Distanță (km)", "number", {
                min: 0,
                step: 0.1,
              })}
              <label>
                Dificultate
                <select {...register("difficulty")}>
                  {[
                    "Easy",
                    "Moderate",
                    "Hard",
                    "Instructor required",
                    "Check certification",
                  ].map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>
            </>
          )}
          {item.kind === "hiking" &&
            field("elevation", "Diferență de nivel (m)", "number", { min: 0 })}
          {field("url", "Link de referință / rezervare", "url")}
          {["activity", "food", "destination", "accommodation"].includes(
            item.kind,
          ) && field("image", "Adresă fotografie (URL https:// sau /images/…)")}
          {field("tags", "Taguri, separate prin virgulă")}
          <label>
            Prioritate
            <select {...register("priority")}>
              {["Low", "Medium", "High"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          {field("rating", "Rating personal (0–5)", "number", {
            min: 0,
            max: 5,
          })}
          {item.kind !== "document" && (
            <>
              {field("lat", "Latitudine verificată (opțional)", "number", {
                min: -90,
                max: 90,
                step: "any",
              })}
              {field("lng", "Longitudine verificată (opțional)", "number", {
                min: -180,
                max: 180,
                step: "any",
              })}
            </>
          )}
          <label className="full">
            Descriere
            <textarea rows={3} {...register("description")} />
          </label>
          <label className="full">
            {item.kind === "document"
              ? "Notițe — fără numere de document sau date sensibile"
              : "Notițe / jurnal"}
            <textarea rows={5} {...register("notes")} />
          </label>
        </div>
        <details className="details-fields">
          <summary>
            Detalii personalizate (facilități, echipament, instructor, client…)
          </summary>
          {details.map(([key, value], i) => (
            <div className="detail-input" key={i}>
              <input
                aria-label="Nume detaliu"
                value={key}
                onChange={(e) =>
                  setDetails(
                    details.map((d, j) =>
                      j === i ? [e.target.value, d[1]] : d,
                    ),
                  )
                }
              />
              <input
                aria-label="Valoare detaliu"
                value={value}
                onChange={(e) =>
                  setDetails(
                    details.map((d, j) =>
                      j === i ? [d[0], e.target.value] : d,
                    ),
                  )
                }
              />
              <Button
                type="button"
                variant="ghost"
                aria-label="Șterge detaliul"
                onClick={() => setDetails(details.filter((_, j) => j !== i))}
              >
                <Trash2 size={16} />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="secondary"
            onClick={() => setDetails([...details, ["", ""]])}
          >
            <Plus size={16} />
            Adaugă detaliu
          </Button>
        </details>
        <div className="modal-footer">
          <Button type="button" variant="secondary" onClick={onClose}>
            Renunță
          </Button>
          <Button type="submit">Salvează modificările</Button>
        </div>
      </form>
    </Modal>
  );
}
