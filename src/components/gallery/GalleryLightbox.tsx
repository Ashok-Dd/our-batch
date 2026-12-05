"use client";

import { useEffect, useRef, useState } from "react";
import { MediaPlaceholder } from "@/components/gallery/MediaPlaceholder";
import { Icon } from "@/components/Icon";
import { aspectOf } from "@/data/gallery";
import type { GalleryItem } from "@/data/gallery";

interface GalleryLightboxProps {
  item: GalleryItem;
  color: string;
  position: number;
  total: number;
  failed: boolean;
  onFail: () => void;
  onClose: () => void;
  onStep: (delta: number) => void;
}

/** A video with one big play / pause button in the middle (tap the video or press Space to toggle too). */
function CenterVideo({ src, poster, onFail }: { src: string; poster?: string; onFail: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [flash, setFlash] = useState(false);
  const flashTimer = useRef(0);

  const toggle = () => {
    const element = video.current;
    if (!element) return;
    if (element.paused) void element.play().catch(() => {}); else element.pause();
    setFlash(true);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(false), 1100);
  };

  // it starts playing as soon as it opens (the tap on the picture counts as the permission the browser wants)
  useEffect(() => { void video.current?.play().catch(() => {}); return () => window.clearTimeout(flashTimer.current); }, []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === " ") { event.preventDefault(); toggle(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <video ref={video} src={src} poster={poster} playsInline preload="auto" onClick={toggle} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={onFail} />
      <button type="button" className={`lightbox-play ${playing ? "is-playing" : ""} ${flash ? "flash" : ""}`} onClick={toggle} aria-label={playing ? "Pause video" : "Play video"}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M8 6v12M16 6v12" /> : <path d="M9 6.5v11l9-5.5z" />}</svg>
      </button>
    </>
  );
}

/** A picture or video opened big, with arrows to the neighbours. */
export function GalleryLightbox({ item, color, position, total, failed, onFail, onClose, onStep }: GalleryLightboxProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowLeft") onStep(-1);
      else if (event.key === "ArrowRight") onStep(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onStep]);

  const showFile = Boolean(item.src) && !failed;
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <button type="button" className="lightbox-close" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
      <span className="lightbox-count"><strong>{position + 1}</strong> / {total}</span>
      <button type="button" className="gallery-arrow previous" onClick={(event) => { event.stopPropagation(); onStep(-1); }} aria-label="Previous"><Icon name="left" /></button>
      <figure
        key={item.id}
        className="gallery-frame"
        style={{ "--ar": aspectOf(item), "--c": color } as React.CSSProperties}
        onClick={(event) => event.stopPropagation()}
      >
        {showFile && item.kind === "photo" && <img src={item.src} alt={item.title} draggable={false} onError={onFail} />}
        {showFile && item.kind === "video" && <CenterVideo src={item.src!} poster={item.poster} onFail={onFail} />}
        {!showFile && <MediaPlaceholder kind={item.kind} color={color} />}
      </figure>
      <button type="button" className="gallery-arrow next" onClick={(event) => { event.stopPropagation(); onStep(1); }} aria-label="Next"><Icon name="right" /></button>
    </div>
  );
}
