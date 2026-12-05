"use client";

import { useMemo, useState } from "react";
import { GalleryLightbox } from "@/components/gallery/GalleryLightbox";
import { MemoryFrame } from "@/components/gallery/MemoryFrame";
import { useSection } from "@/components/SectionProvider";
import { useWorldPan } from "@/hooks/useWorldPan";
import { buildMemoryWall } from "@/lib/galleryLayout";
import { playSfx } from "@/lib/sfx";
import { toonColors } from "@/lib/theme";

/** the tiles that are drawn: one before the origin, then as many as the screen needs */
const tileRange = (count: number) => Array.from({ length: count + 1 }, (_, i) => i - 1);

/** Our memories on one big wall: drag the camera around, tap a picture to open it. Nothing scrolls. */
export function Gallery() {
  const { gallery, title } = useSection();
  const [openId, setOpenId] = useState<string | null>(null);
  const [failed, setFailed] = useState<Set<string>>(() => new Set());

  const wall = useMemo(() => buildMemoryWall(gallery, title), [gallery, title]);
  const pan = useWorldPan({ width: wall.width, height: wall.height, paused: openId !== null });

  const visible = gallery;
  const openIndex = openId ? visible.findIndex((item) => item.id === openId) : -1;
  const opened = openIndex >= 0 ? visible[openIndex] : null;
  const colorOf = (id: string) => toonColors[gallery.findIndex((item) => item.id === id) % toonColors.length];
  const step = (delta: number) => {
    playSfx("tick");
    setOpenId(visible[(openIndex + delta + visible.length) % visible.length].id);
  };

  return (
    <section className="experience gallery-experience" aria-label="Group pictures and videos">
      <div ref={pan.viewRef} className="wall-view" {...pan.handlers}>
        <div ref={pan.farRef} className="wall-far" aria-hidden="true" />
        <div ref={pan.nearRef} className="wall-near" aria-hidden="true" />
        <div ref={pan.worldRef} className="wall-world" style={{ width: wall.width, height: wall.height }}>
          {tileRange(pan.copies.ny).map((row) => tileRange(pan.copies.nx).map((col) => (
            <div key={`${row}:${col}`} className="wall-tile" style={{ left: col * wall.width, top: row * wall.height, width: wall.width, height: wall.height }}>
              {wall.decor.map((spark, i) => (
                <span key={i} className="wall-spark" aria-hidden="true" style={{ left: spark.x, top: spark.y, fontSize: spark.size, animationDelay: `${spark.delay}s`, animationDuration: `${spark.duration}s` }}>{spark.glyph}</span>
              ))}
              {wall.notes.map((note, i) => (
                <div key={i} className="wall-note" aria-hidden="true" style={{ left: note.x, top: note.y, width: note.size, height: note.size, "--r": `${note.rot}deg`, "--bg": note.color, "--d": `${note.delay}ms`, fontFamily: `"${note.font}", cursive` } as React.CSSProperties}>
                  <span>{note.text}</span>
                </div>
              ))}
              {gallery.map((item, i) => (
                <MemoryFrame
                  key={item.id}
                  item={item}
                  rect={wall.rects[i]}
                  color={colorOf(item.id)}
                  failed={failed.has(item.id)}
                  copy={row !== 0 || col !== 0}
                  onFail={() => setFailed((set) => new Set(set).add(item.id))}
                  onOpen={() => { if (pan.suppressClick.current) return; playSfx("pop"); setOpenId(item.id); }}
                />
              ))}
            </div>
          )))}
        </div>
      </div>

      {opened && (
        <GalleryLightbox
          item={opened}
          color={colorOf(opened.id)}
          position={openIndex}
          total={visible.length}
          failed={failed.has(opened.id)}
          onFail={() => setFailed((set) => new Set(set).add(opened.id))}
          onClose={() => setOpenId(null)}
          onStep={step}
        />
      )}
    </section>
  );
}
