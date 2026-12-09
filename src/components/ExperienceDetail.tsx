import { useState } from "react";
import type { RecordItem } from "../types";
import { exploreGallery } from "../data/explorePhotos";
import { experienceGuide } from "../data/experienceGuides";
import { GUIDE_REVIEWED_ON } from "../data/experienceGuideTypes";
import { Photo, Button, Badge } from "./ui";

export default function ExperienceDetail({ item }: { item: RecordItem }) {
  const photos = exploreGallery(item);
  const [index, setIndex] = useState(0);
  const photo = photos[index];
  const guide = experienceGuide(item);
  const step = (direction: number) => setIndex((current) => (current + direction + photos.length) % photos.length);
  return <div className="experience-detail">
    {photo && <section className="experience-gallery" aria-label={`Fotografii: ${item.title}`} onKeyDown={(event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); step(event.key === "ArrowLeft" ? -1 : 1); }
    }}>
      <figure>
        <Photo src={photo.src} alt={photo.alt} />
        <figcaption>{photo.caption}{photo.source && <small><a href={photo.source} target="_blank" rel="noreferrer">{photo.author || "Sursa fotografiei"}</a> · <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a></small>}</figcaption>
      </figure>
      {photos.length > 1 && <>
        <div className="gallery-controls"><Button variant="secondary" onClick={() => step(-1)} aria-label="Fotografia precedentă">←</Button><span aria-live="polite">{index + 1} / {photos.length} fotografii</span><Button variant="secondary" onClick={() => step(1)} aria-label="Fotografia următoare">→</Button></div>
        <div className="gallery-thumbnails">{photos.map((p, i) => <button key={p.src} type="button" aria-label={`Fotografia ${i + 1}: ${p.alt}`} aria-pressed={i === index} onClick={() => setIndex(i)}><Photo src={p.src} alt="" /></button>)}</div>
      </>}
    </section>}
    <Badge>{item.category}</Badge>
    <p className="experience-intro preserve-text">{item.description || guide?.summary}</p>
    {guide && <>
      <div className="guide-facts"><div><small>Timp de rezervat · orientativ</small><strong>{guide.time}</strong></div><div><small>Efort / tipul experienței</small><strong>{guide.effort}</strong></div></div>
      <section><h3>Ce vei vedea și ce vei face</h3><p>{guide.overview}</p></section>
      <section><h3>Cum ajungi și cum te pregătești</h3><p>{guide.access}</p></section>
      <section><h3>Cum aș organiza vizita</h3><p>{guide.suggestedVisit}</p></section>
      {guide.sources.length > 0 && <details className="guide-sources"><summary>Surse și informații pentru planificare</summary><p>Documentare: <time dateTime={GUIDE_REVIEWED_ON}>9 decembrie 2026</time>. Duratele sunt sugestii de planificare; accesul, programul și tarifele se pot schimba până la vizită.</p><ul>{guide.sources.map((url, i) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{new URL(url).hostname.replace(/^www\./, "")} · referința {i + 1}</a></li>)}</ul></details>}
    </>}
  </div>;
}
