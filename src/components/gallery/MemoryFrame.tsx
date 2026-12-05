"use client";

import { Icon } from "@/components/Icon";
import { MediaPlaceholder } from "@/components/gallery/MediaPlaceholder";
import type { GalleryItem } from "@/data/gallery";
import type { MemoryRect } from "@/lib/galleryLayout";

interface MemoryFrameProps {
  item: GalleryItem;
  rect: MemoryRect;
  color: string;
  /** the file could not be loaded, so the cartoon stand-in is shown */
  failed: boolean;
  onOpen: () => void;
  onFail: () => void;
  /** a repeated copy of the tile: hidden from screen readers and the Tab key */
  copy?: boolean;
}

/** One picture hanging on the wall: a taped polaroid with its title underneath. */
export function MemoryFrame({ item, rect, color, failed, onOpen, onFail, copy = false }: MemoryFrameProps) {
  const still = !failed && (item.kind === "photo" ? item.src : item.poster);
  return (
    <button
      type="button"
      className="mem"
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, "--r": `${rect.rot}deg`, "--c": color, "--d": `${rect.delay}ms` } as React.CSSProperties}
      onClick={onOpen}
      tabIndex={copy ? -1 : 0}
      aria-hidden={copy || undefined}
      aria-label={`${item.title} (${item.kind}). Open`}
    >
      <span className="mem-tape" aria-hidden="true" />
      <span className="mem-media" style={{ height: rect.mediaH }}>
        {still ? <img src={still} alt="" draggable={false} loading="lazy" onError={onFail} /> : <MediaPlaceholder kind={item.kind} color={color} compact />}
        {item.kind === "video" && <span className="mem-play" aria-hidden="true"><Icon name="video" />{item.duration ?? ""}</span>}
      </span>
    </button>
  );
}
