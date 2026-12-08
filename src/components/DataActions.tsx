import { useState } from "react";
import { Download, Upload } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useApp, useTrip } from "../stores/useApp";
import { record } from "../data/seed";
import { download } from "../lib/utils";
import { Button, Modal } from "./ui";
import type { RecordItem } from "../types";
const gearSchema = z
  .array(
    z.object({
      title: z.string().min(1).max(180),
      estimated: z.number().min(0).default(0),
      category: z.string().default("Import"),
      weight: z.number().min(0).default(0),
      quantity: z.number().int().positive().default(1),
      selected: z.boolean().default(false),
      currency: z.enum(["RON", "EUR", "THB", "USD"]).default("RON"),
    }),
  )
  .max(1000);
export default function DataActions({ kind }: { kind: "journal" | "gear" }) {
  const { records, trip } = useTrip();
  const commit = useApp((s) => s.commit);
  const [pending, setPending] = useState<RecordItem[]>([]);
  const items = records.filter((r) => r.kind === kind);
  return (
    <div className="inline-actions">
      <Button
        variant="secondary"
        onClick={() => download(`${kind}.json`, JSON.stringify(items, null, 2))}
      >
        <Download size={16} />
        Export JSON
      </Button>
      {kind === "journal" && (
        <Button
          variant="secondary"
          onClick={() =>
            download(
              "thailand-journal.md",
              items
                .sort((a, b) => a.date.localeCompare(b.date))
                .map(
                  (r) =>
                    `# ${r.title}\n\n${r.date} · ${r.destination}\n\n${r.description}\n\n${r.notes}\n\n---\n`,
                )
                .join("\n"),
              "text/markdown",
            )
          }
        >
          <Download size={16} />
          Export Markdown
        </Button>
      )}
      {kind === "gear" && (
        <label className="btn secondary">
          <Upload size={16} />
          Import produse JSON
          <input
            className="sr-only"
            type="file"
            accept=".json"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                const rows = gearSchema.parse(JSON.parse(await file.text()));
                const titles = new Set(items.map((r) => r.title.toLowerCase()));
                const incoming = rows
                  .filter((r) => {
                    const title = r.title.toLowerCase();
                    if (titles.has(title)) return false;
                    titles.add(title);
                    return true;
                  })
                  .map((r) => record("gear", trip.id, r));
                if (!incoming.length)
                  toast.info("Toate produsele există deja în catalog.");
                else setPending(incoming);
              } catch {
                toast.error(
                  "JSON invalid. Folosește o listă de produse cu title, estimated, category, weight și quantity.",
                );
              }
              e.target.value = "";
            }}
          />
        </label>
      )}
      <Modal
        open={pending.length > 0}
        onClose={() => setPending([])}
        title="Confirmă produsele importate"
      >
        <p>
          {pending.length} produse noi. Produsele cu nume deja existente au fost
          ignorate.
        </p>
        <ul>
          {pending.slice(0, 8).map((r) => (
            <li key={r.id}>{r.title}</li>
          ))}
        </ul>
        <Button
          onClick={() => {
            const db = useApp.getState().db;
            commit({ ...db, records: [...db.records, ...pending] });
            setPending([]);
            toast.success("Produse importate");
          }}
        >
          Importă {pending.length} produse
        </Button>
      </Modal>
    </div>
  );
}
