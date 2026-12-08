import type { RecordItem } from "../types";
import { explorePhoto } from "../data/explorePhotos";
import { Photo } from "./ui";
export default function RecordPhoto({ item }: { item: RecordItem }) {
  const photo = explorePhoto(item);
  if (!photo) return null;
  return (
    <figure className="record-photo">
      <Photo src={photo.src} alt={photo.alt} />
      <figcaption>
        <span>{photo.caption}</span>
        {photo.source && (
          <small>
            <a href={photo.source} target="_blank" rel="noreferrer">
              {photo.author}
            </a>{" "}
            ·{" "}
            <a href={photo.licenseUrl} target="_blank" rel="noreferrer">
              {photo.license}
            </a>
          </small>
        )}
      </figcaption>
    </figure>
  );
}
