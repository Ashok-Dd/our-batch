/**
 * The shape of a picture or video on the memories wall. Each section lists its own in src/data/sections/a.ts and b.ts:
 * put the file in public/gallery/<a or b>/ (photos p1.webp, p2.webp…, videos v1.mp4… with v1-poster.webp), then add a line.
 * Set `size: [width, height]` of the file so its frame has the picture's exact shape (otherwise `ratio` is used).
 * If a `src` file is missing the cartoon placeholder is shown, so nothing ever looks broken.
 */
export type GalleryKind = "photo" | "video";
export type GalleryRatio = "landscape" | "portrait" | "square" | "wide" | "tall";

export interface GalleryItem {
  id: string;
  kind: GalleryKind;
  title: string;
  ratio: GalleryRatio;
  src?: string;
  poster?: string;
  duration?: string;
  /** real pixel size of the file [width, height]: the frame then has exactly the picture's shape (else `ratio` is used) */
  size?: [number, number];
}

export const galleryRatios: Record<GalleryRatio, number> = { landscape: 4 / 3, portrait: 3 / 4, square: 1, wide: 16 / 9, tall: 9 / 16 };

/** width ÷ height of an item's frame */
export const aspectOf = (item: GalleryItem) => (item.size ? item.size[0] / item.size[1] : galleryRatios[item.ratio]);
