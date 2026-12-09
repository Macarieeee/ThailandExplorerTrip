import { useState } from "react";
import { Star } from "lucide-react";
import { Badge, Button, Modal, Photo } from "../components/ui";
import { useTrip } from "../stores/useApp";
import type { HealthGuide } from "./model";
import { useHealth } from "./store";
import { bilingual } from "./Entries";
import { sources } from "./catalog";
export function Source({ id }: { id: string }) {
  const s = sources[id];
  return s ? (
    <small className="health-source">
      <a href={s.url} target="_blank" rel="noreferrer">
        {s.title} ↗
      </a>{" "}
      · {s.checkedAt} · {s.updatedAt && `Updated ${s.updatedAt} · `}Recheck
      before 2027 departure / Reverifică înainte de plecare.
    </small>
  ) : null;
}
export function Guides({
  items,
  title,
}: {
  items: HealthGuide[];
  title: string;
}) {
  const { trip, settings } = useTrip(),
    en = settings.language === "en";
  const { db, favorite } = useHealth();
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState(""),
    [onlyFavorite, setOnlyFavorite] = useState(false),
    [selected, setSelected] = useState<HealthGuide | null>(null);
  const filtered = items.filter(
    (i) =>
      (i.title + " " + i.en).toLowerCase().includes(query.toLowerCase()) &&
      (!filter || i.category === filter || i.risk === filter) &&
      (!onlyFavorite || db.favorites.includes(`${trip.id}:${i.id}`)),
  );
  return (
    <section className="health-section">
      <h2>{title}</h2>
      <div className="toolbar">
        <input
          aria-label="Search guide"
          placeholder={en ? "Search the guide…" : "Caută în ghid…"}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Guide filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">
            {en ? "All categories" : "Toate categoriile"}
          </option>
          {[...new Set(items.flatMap((i) => [i.category, i.risk]))].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <Button
          variant="ghost"
          aria-pressed={onlyFavorite}
          onClick={() => setOnlyFavorite(!onlyFavorite)}
        >
          <Star size={16} />
          {en ? "Favorites" : "Favorite"}
        </Button>
      </div>
      <div className="health-guide-grid">
        {filtered.map((item) => (
          <article className="health-guide-card" key={item.id}>
            <button
              className="health-guide-open"
              onClick={() => setSelected(item)}
            >
              <Photo
                src={item.image}
                alt={
                  en
                    ? "Representative category image"
                    : "Imagine reprezentativă de categorie"
                }
              />
              <div>
                <Badge
                  tone={
                    item.risk.startsWith("Higher") ||
                    item.risk.startsWith("Avoid")
                      ? "orange"
                      : "green"
                  }
                >
                  {item.risk}
                </Badge>
                <h3>{en ? item.en : item.title}</h3>
                <p>{bilingual(item.advice, en)}</p>
              </div>
            </button>
            <Button
              variant="ghost"
              aria-label="Favorite guide"
              aria-pressed={db.favorites.includes(`${trip.id}:${item.id}`)}
              onClick={() => favorite(`${trip.id}:${item.id}`)}
            >
              <Star
                size={16}
                fill={
                  db.favorites.includes(`${trip.id}:${item.id}`)
                    ? "currentColor"
                    : "none"
                }
              />
            </Button>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <p>{en ? "No matching guides." : "Niciun ghid găsit."}</p>
      )}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? (en ? selected.en : selected.title) : ""}
      >
        {selected && (
          <>
            <Photo
              className="health-detail-photo"
              src={selected.image}
              alt={en ? selected.en : selected.title}
            />
            <Badge>{selected.risk}</Badge>
            <p>{bilingual(selected.description, en)}</p>
            <p>{bilingual(selected.advice, en)}</p>
            <p>{bilingual(selected.limits, en)}</p>
            <Source id={selected.source} />
          </>
        )}
      </Modal>
    </section>
  );
}
