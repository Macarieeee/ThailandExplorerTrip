import { useState } from "react";
import {
  Heart,
  Plus,
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Trash2,
  Pencil,
  CalendarPlus,
  Wallet,
  ExternalLink,
  Download,
  Check,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import type { Kind, RecordItem } from "../types";
import { useApp, useTrip } from "../stores/useApp";
import { record } from "../data/seed";
import { money, download, safeUrl } from "../lib/utils";
import { toCSV } from "../lib/exports";
import { estimate, ledger, sum } from "../lib/calculations";
import RecordEditor from "./RecordEditor";
import { Button, Modal, Badge, Empty } from "./ui";
import RecordPhoto from "./RecordPhoto";
import ExperienceDetail from "./ExperienceDetail";
import { enrichExperience } from "../data/experienceGuides";
export default function Collection({
  kind,
  filter,
  title,
  compact = false,
}: {
  kind: Kind;
  filter?: (r: RecordItem) => boolean;
  title?: string;
  compact?: boolean;
}) {
  const { records, trip, settings } = useTrip();
  const upsert = useApp((s) => s.upsert),
    remove = useApp((s) => s.remove);
  const [search, setSearch] = useState(""),
    [category, setCategory] = useState(""),
    [island, setIsland] = useState(""),
    [status, setStatus] = useState(""),
    [fav, setFav] = useState(false),
    [view, setView] = useState("grid"),
    [sort, setSort] = useState("title"),
    [advanced, setAdvanced] = useState(false),
    [max, setMax] = useState(""),
    [editing, setEditing] = useState<RecordItem | null>(null),
    [deleting, setDeleting] = useState<RecordItem | null>(null),
    [detail, setDetail] = useState<RecordItem | null>(null),
    [compare, setCompare] = useState<string[]>([]),
    [comparing, setComparing] = useState(false);
  const all = records.filter((r) => r.kind === kind && (!filter || filter(r))).map(enrichExperience);
  const items = all
    .filter(
      (r) =>
        (r.title + " " + r.notes + " " + r.tags)
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (!category || r.category === category) &&
        (!island || r.destination === island) &&
        (!status || r.status === status) &&
        (!fav || r.favorite) &&
        (!max || estimate(r) <= Number(max)),
    )
    .sort((a, b) =>
      sort === "price"
        ? estimate(a) - estimate(b)
        : sort === "weight"
          ? a.weight - b.weight
          : sort === "date"
            ? a.date.localeCompare(b.date)
            : a.title.localeCompare(b.title),
    );
  const create = () =>
    setEditing(record(kind, trip.id, { date: trip.startDate }));
  const addBudget = (r: RecordItem) => {
    if (records.some((x) => x.kind === "expense" && x.sourceId === r.id)) {
      toast.info("Acest element există deja în buget.");
      return;
    }
    setEditing(
      record("expense", trip.id, {
        title: r.title,
        estimated: r.estimated,
        currency: r.currency,
        sourceId: r.id,
        destination: r.destination,
        category: r.category,
        notes:
          "Dacă acest cost era inclus într-un fond estimativ, ajustează fondul pentru a evita dubla alocare.",
      }),
    );
  };
  return (
    <section className="collection">
      {title && (
        <div className="section-title">
          <h2>{title}</h2>
          <span>{all.length} elemente</span>
        </div>
      )}
      <div className="toolbar">
        <div className="search-field">
          <Search size={17} />
          <input
            aria-label="Caută în listă"
            placeholder="Caută locuri, idei, notițe…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="secondary" onClick={() => setAdvanced(!advanced)}>
          <SlidersHorizontal size={16} />
          Filtre
        </Button>
        <Button
          variant={fav ? "primary" : "secondary"}
          aria-label="Doar favorite"
          onClick={() => setFav(!fav)}
        >
          <Heart size={16} />
        </Button>
        <div className="view-toggle">
          <button
            aria-label="Vizualizare carduri"
            className={view === "grid" ? "active" : ""}
            onClick={() => setView("grid")}
          >
            <LayoutGrid size={17} />
          </button>
          <button
            aria-label="Vizualizare listă"
            className={view === "list" ? "active" : ""}
            onClick={() => setView("list")}
          >
            <List size={17} />
          </button>
        </div>
        <Button onClick={create}>
          <Plus size={17} />
          Adaugă
        </Button>
      </div>
      {advanced && (
        <div className="filter-panel">
          <label>
            Categorie
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Toate categoriile</option>
              {[...new Set(all.map((r) => r.category))].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Destinație
            <select value={island} onChange={(e) => setIsland(e.target.value)}>
              <option value="">Toate destinațiile</option>
              {[...new Set(all.map((r) => r.destination))]
                .filter(Boolean)
                .map((d) => (
                  <option key={d}>{d}</option>
                ))}
            </select>
          </label>
          <label>
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Toate statusurile</option>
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
          <label>
            Cost maxim
            <input
              type="number"
              min="0"
              value={max}
              onChange={(e) => setMax(e.target.value)}
            />
          </label>
          <label>
            Sortare
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="title">Nume</option>
              <option value="price">Preț</option>
              <option value="weight">Greutate</option>
              <option value="date">Dată</option>
            </select>
          </label>
          <Button
            variant="secondary"
            onClick={() => download(`${kind}.csv`, toCSV(items), "text/csv")}
          >
            <Download size={16} />
            CSV
          </Button>
        </div>
      )}
      {kind === "gear" && (
        <div className="inline-actions">
          <Button
            variant="ghost"
            onClick={() =>
              useApp.getState().commit({
                ...useApp.getState().db,
                records: useApp
                  .getState()
                  .db.records.map((r) =>
                    items.some((i) => i.id === r.id)
                      ? { ...r, selected: true }
                      : r,
                  ),
              })
            }
          >
            Selectează rezultatele
          </Button>
          <Button
            variant="ghost"
            onClick={() =>
              useApp.getState().commit({
                ...useApp.getState().db,
                records: useApp
                  .getState()
                  .db.records.map((r) =>
                    items.some((i) => i.id === r.id)
                      ? { ...r, selected: false }
                      : r,
                  ),
              })
            }
          >
            Deselectează rezultatele
          </Button>
          <span>
            {all.filter((r) => r.selected).length} selectate ·{" "}
            {money(
              sum(ledger(all, settings).map((r) => r.planned)),
              settings.currency,
            )}
          </span>
        </div>
      )}
      {kind === "accommodation" && compare.length > 0 && (
        <Button variant="secondary" onClick={() => setComparing(true)}>
          Compară {compare.length} proprietăți
        </Button>
      )}
      {!items.length ? (
        <Empty onAdd={create} />
      ) : (
        <div
          className={`${view === "grid" ? "record-grid" : "record-list"} ${compact ? "compact" : ""}`}
        >
          {items.map((r) => (
            <article
              className={`record-card ${r.status === "Completed" ? "completed" : ""}`}
              key={r.id}
            >
              <RecordPhoto item={r} />
              <div className="record-body">
                <div className="record-top">
                  <Badge
                    tone={
                      r.kind === "document" && r.status !== "Completed"
                        ? "amber"
                        : "green"
                    }
                  >
                    {r.category}
                  </Badge>
                  <button
                    className={`icon-btn ${r.favorite ? "favorited" : ""}`}
                    aria-label={`Favorite: ${r.title}`}
                    onClick={() => upsert({ ...r, favorite: !r.favorite })}
                  >
                    <Heart
                      size={17}
                      fill={r.favorite ? "currentColor" : "none"}
                    />
                  </button>
                </div>
                <button className="record-title" onClick={() => setDetail(r)}>
                  {r.title}
                </button>
                <p className="record-description">
                  {r.description ||
                    r.notes ||
                    r.destination ||
                    "Pregătește următoarea parte din aventură."}
                </p>
                {kind === "activity" && <Button variant="ghost" onClick={() => setDetail(r)}>Vezi ghidul și fotografiile →</Button>}
                <div className="record-meta">
                  <span>{r.destination || r.date}</span>
                  <Badge tone="neutral">{r.status}</Badge>
                </div>
                {["gear", "expense", "accommodation", "transport"].includes(
                  kind,
                ) && (
                  <strong className="record-price">
                    {money(estimate(r), r.currency)} <small>estimat</small>
                  </strong>
                )}
                {kind === "gear" && (
                  <label className="check-label">
                    <input
                      type="checkbox"
                      checked={r.selected}
                      onChange={() => upsert({ ...r, selected: !r.selected })}
                    />
                    În lista mea ·{" "}
                    {r.weight ? `${r.weight} g` : "greutate necunoscută"}
                  </label>
                )}
                {kind === "accommodation" && (
                  <label className="check-label">
                    <input
                      type="checkbox"
                      checked={compare.includes(r.id)}
                      onChange={() => {
                        if (compare.includes(r.id))
                          setCompare(compare.filter((id) => id !== r.id));
                        else if (compare.length < 4)
                          setCompare([...compare, r.id]);
                        else toast.info("Poți compara maximum 4 proprietăți.");
                      }}
                    />
                    Compară · {r.nights} nopți × {money(r.rate)}
                  </label>
                )}
                <div className="record-actions">
                  {["bucket", "task", "document", "food"].includes(kind) && (
                    <Button
                      variant="secondary"
                      onClick={() =>
                        upsert({
                          ...r,
                          status:
                            r.status === "Completed" ? "Planned" : "Completed",
                        })
                      }
                    >
                      <Check size={15} />
                      {r.status === "Completed" ? "Finalizat" : "Bifează"}
                    </Button>
                  )}
                  {kind === "activity" && (
                    <Button
                      variant="secondary"
                      onClick={() =>
                        setEditing(
                          record("itinerary", trip.id, {
                            title: r.title,
                            destination: r.destination,
                            category: r.category,
                            sourceId: r.id,
                            date: trip.startDate,
                            estimated: r.estimated,
                            status: "Planned",
                          }),
                        )
                      }
                    >
                      <CalendarPlus size={15} />
                      Planifică
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    aria-label={`Editează ${r.title}`}
                    onClick={() => setEditing(r)}
                  >
                    <Pencil size={15} />
                  </Button>
                  <Button
                    variant="ghost"
                    aria-label={`Șterge ${r.title}`}
                    onClick={() => setDeleting(r)}
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {editing && (
        <RecordEditor
          key={editing.id}
          item={editing}
          onClose={() => setEditing(null)}
        />
      )}
      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Ștergi acest element?"
      >
        <p>
          „{deleting?.title}” va fi eliminat. Poți anula imediat după ștergere.
        </p>
        <div className="modal-footer">
          <Button variant="secondary" onClick={() => setDeleting(null)}>
            Păstrează
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (deleting) remove(deleting.id);
              setDeleting(null);
            }}
          >
            Șterge
          </Button>
        </div>
      </Modal>
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={detail?.title || ""}
        wide
      >
        {detail && (
          <>
            <>{detail.kind === "activity" ? <ExperienceDetail key={detail.id} item={detail} /> : <><RecordPhoto item={detail} /><Badge>{detail.category}</Badge><p>{detail.description}</p></>}</>
            <p className="preserve-text">{detail.notes}</p>
            <div className="details-grid">
              {Object.entries({
                Destinație: detail.destination,
                Status: detail.status,
                Dată: detail.date,
                "Cost estimat": detail.kind === "activity" && !estimate(detail) ? "Neadăugat în buget" : money(estimate(detail), detail.currency),
                "Rating personal": detail.rating
                  ? `${detail.rating}/5`
                  : "Neevaluat",
                ...detail.details,
              }).map(
                ([k, v]) =>
                  v && (
                    <div key={k}>
                      <small>{k}</small>
                      <strong>{v}</strong>
                    </div>
                  ),
              )}
            </div>
            {safeUrl(detail.url) && (
              <a
                className="btn secondary"
                href={safeUrl(detail.url)}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={16} />
                Deschide sursa
              </a>
            )}
            <div className="modal-footer">
              {detail.kind === "activity" && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    addBudget(detail);
                    setDetail(null);
                  }}
                >
                  <Wallet size={16} />
                  Adaugă în buget
                </Button>
              )}
              <Button
                variant="secondary"
                onClick={() => {
                  setEditing({
                    ...detail,
                    id: crypto.randomUUID(),
                    title: detail.title + " · copie",
                    sourceId: detail.kind === "expense" ? "" : detail.sourceId,
                  });
                  setDetail(null);
                }}
              >
                <Copy size={16} />
                Duplică
              </Button>
              <Button
                onClick={() => {
                  setEditing(detail);
                  setDetail(null);
                }}
              >
                Editează
              </Button>
            </div>
          </>
        )}
      </Modal>
      <Modal
        open={comparing}
        onClose={() => setComparing(false)}
        title="Compară cazările"
        wide
      >
        <div className="compare-grid">
          {all
            .filter((r) => compare.includes(r.id))
            .map((r) => (
              <div key={r.id}>
                <h3>{r.title}</h3>
                <p>
                  {r.nights} nopți · {money(estimate(r))}
                </p>
                <p>{r.destination}</p>
                {Object.entries(r.details).map(([k, v]) => (
                  <p key={k}>
                    <b>{k}:</b> {v}
                  </p>
                ))}
              </div>
            ))}
        </div>
      </Modal>
    </section>
  );
}
