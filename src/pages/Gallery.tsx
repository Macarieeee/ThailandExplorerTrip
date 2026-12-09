import { assetUrl } from "../lib/assetUrl";
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import {
  Upload,
  Heart,
  Trash2,
  Pencil,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { useApp, useTrip } from "../stores/useApp";
import { photoRepository } from "../repositories/local";
import { record } from "../data/seed";
import type { RecordItem } from "../types";
import { PageHead, Button, Empty, Modal } from "../components/ui";
import RecordEditor from "../components/RecordEditor";
export default function Gallery() {
  const { trip, records, destinations } = useTrip();
  const upsert = useApp((s) => s.upsert),
    remove = useApp((s) => s.remove);
  const [urls, setUrls] = useState<Record<string, string>>({}),
    [album, setAlbum] = useState(""),
    [favorite, setFavorite] = useState(false),
    [selected, setSelected] = useState(false),
    [editing, setEditing] = useState<RecordItem | null>(null),
    [deleting, setDeleting] = useState<RecordItem | null>(null),
    [uploading, setUploading] = useState(false);
  const [embla, api] = useEmblaCarousel({ loop: true });
  const all = records.filter((r) => r.kind === "photo"),
    photos = all.filter(
      (r) => (!album || r.destination === album) && (!favorite || r.favorite),
    );
  const ids = all.map((r) => r.id).join(",");
  useEffect(() => {
    let active = true;
    const created: Record<string, string> = {};
    void Promise.all(
      ids
        .split(",")
        .filter(Boolean)
        .map(async (id) => {
          const blob = await photoRepository.get(id);
          if (blob) created[id] = URL.createObjectURL(blob);
        }),
    ).then(() => {
      if (active) setUrls(created);
      else Object.values(created).forEach(URL.revokeObjectURL);
    });
    return () => {
      active = false;
      Object.values(created).forEach(URL.revokeObjectURL);
    };
  }, [ids]);
  async function upload(files: FileList | null) {
    if (!files) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (
          !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
          file.size > 20 * 1024 * 1024
        ) {
          toast.error(`${file.name}: folosește JPG, PNG sau WebP sub 20 MB.`);
          continue;
        }
        const bitmap = await createImageBitmap(file),
          scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);
        canvas
          .getContext("2d")!
          .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close();
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/webp", 0.85),
        );
        if (!blob) throw Error();
        const photo = record("photo", trip.id, {
          title: file.name.replace(/\.[^.]+$/, ""),
          destination: album,
          date: trip.startDate,
        });
        await photoRepository.put(photo.id, blob);
        upsert(photo);
      }
      toast.success("Fotografii salvate pe dispozitiv");
    } catch {
      toast.error(
        "Nu s-au putut salva toate imaginile. Verifică spațiul disponibil.",
      );
    } finally {
      setUploading(false);
    }
  }
  return (
    <>
      <PageHead
        title="Păstrează lumina acestor zile."
        description="Fotografiile tale, salvate local în IndexedDB. Imaginile sunt redimensionate pentru o galerie rapidă."
      >
        <label className="btn primary">
          <Upload size={17} />
          {uploading ? "Se încarcă…" : "Încarcă fotografii"}
          <input
            className="sr-only"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={(e) => void upload(e.target.files)}
          />
        </label>
      </PageHead>
      <div className="toolbar">
        <select
          aria-label="Album"
          value={album}
          onChange={(e) => setAlbum(e.target.value)}
        >
          <option value="">Toate albumele</option>
          {destinations.map((d) => (
            <option key={d.id}>{d.title}</option>
          ))}
        </select>
        <Button
          variant={favorite ? "primary" : "secondary"}
          onClick={() => setFavorite(!favorite)}
        >
          <Heart size={16} />
          Favorite
        </Button>
        {photos.length > 0 && (
          <Button variant="secondary" onClick={() => setSelected(true)}>
            Deschide prezentarea
          </Button>
        )}
      </div>
      {!photos.length ? (
        <Empty
          title="Prima fotografie încă te așteaptă."
          text="Alege un album și încarcă propriile imagini din călătorie."
        />
      ) : (
        <div className="masonry">
          {photos.map((p) => (
            <article className="gallery-card" key={p.id}>
              <button onClick={() => setSelected(true)}>
                <img
                  loading="lazy"
                  src={assetUrl(urls[p.id] || "/images/fallback.svg")}
                  alt={p.title}
                />
              </button>
              <div>
                <h3>{p.title}</h3>
                <small>
                  {p.destination} · {p.date}
                </small>
                <div className="actions">
                  <Button
                    variant="ghost"
                    aria-label="Favorite"
                    onClick={() => upsert({ ...p, favorite: !p.favorite })}
                  >
                    <Heart
                      size={17}
                      fill={p.favorite ? "currentColor" : "none"}
                    />
                  </Button>
                  <Button
                    variant="ghost"
                    aria-label="Editează legenda"
                    onClick={() => setEditing(p)}
                  >
                    <Pencil size={16} />
                  </Button>
                  <Button
                    variant="ghost"
                    aria-label="Șterge fotografia"
                    onClick={() => setDeleting(p)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <Modal
        open={selected}
        onClose={() => setSelected(false)}
        title="Amintiri din Thailanda"
        wide
      >
        <div className="embla" ref={embla}>
          <div className="embla-container">
            {photos.map((p) => (
              <div className="embla-slide" key={p.id}>
                <img src={assetUrl(urls[p.id] || "/images/fallback.svg")} alt={p.title} />
                <h3>{p.title}</h3>
                <p>{p.notes}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="actions">
          <Button
            variant="secondary"
            aria-label="Fotografia precedentă"
            onClick={() => api?.scrollPrev()}
          >
            <ChevronLeft size={18} />
          </Button>
          <Button
            variant="secondary"
            aria-label="Fotografia următoare"
            onClick={() => api?.scrollNext()}
          >
            <ChevronRight size={18} />
          </Button>
        </div>
      </Modal>
      {editing && (
        <RecordEditor item={editing} onClose={() => setEditing(null)} />
      )}
      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Ștergi fotografia?"
      >
        <p>
          Fotografia va fi eliminată din galerie. Fișierul local este păstrat
          pentru a permite anularea.
        </p>
        <Button
          variant="danger"
          onClick={() => {
            if (deleting) remove(deleting.id);
            setDeleting(null);
          }}
        >
          Șterge
        </Button>
      </Modal>
    </>
  );
}
