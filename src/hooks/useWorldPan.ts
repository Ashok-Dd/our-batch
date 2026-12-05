"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface WorldPanOptions {
  /** size of the tile that repeats */
  width: number;
  height: number;
  /** zoom on wide screens and on phones (the world is drawn at this scale) */
  scale?: { desktop: number; phone: number };
  paused?: boolean;
}

/**
 * An endless canvas that is moved like a camera (the picture tile repeats forever in every direction): drag it (it glides on release), use the wheel or trackpad, or the arrow keys.
 * Two background layers move slower than the canvas, for a sense of depth. The page itself never scrolls.
 */
export function useWorldPan({ width, height, scale = { desktop: 0.92, phone: 0.62 }, paused = false }: WorldPanOptions) {
  const viewRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const farRef = useRef<HTMLDivElement>(null);
  const nearRef = useRef<HTMLDivElement>(null);
  const cam = useRef({ x: 0, y: 0, vx: 0, vy: 0, scale: 1, vw: 0, vh: 0 });
  const drag = useRef<{ id: number; sx: number; sy: number; cx: number; cy: number; lx: number; ly: number; moved: boolean } | null>(null);
  const frame = useRef(0);
  const suppressClick = useRef(false);
  /** how many copies of the tile are needed to cover the view in each direction */
  const [copies, setCopies] = useState({ nx: 2, ny: 2 });
  const pausedRef = useRef(paused);
  useEffect(() => { pausedRef.current = paused; }, [paused]);

  const apply = useCallback(() => {
    const c = cam.current;
    // the world never ends: its position wraps around by one tile, and copies of the tile fill the view
    const mod = (value: number, size: number) => ((value % size) + size) % size;
    const ox = mod(c.x, width * c.scale);
    const oy = mod(c.y, height * c.scale);
    if (worldRef.current) worldRef.current.style.transform = `translate3d(${ox}px, ${oy}px, 0) scale(${c.scale})`;
    if (farRef.current) farRef.current.style.backgroundPosition = `${c.x * 0.12}px ${c.y * 0.12}px`;
    if (nearRef.current) nearRef.current.style.backgroundPosition = `${c.x * 0.32}px ${c.y * 0.32}px`;
  }, [width, height]);

  const glide = useCallback(() => {
    window.cancelAnimationFrame(frame.current);
    const step = () => {
      const c = cam.current;
      c.x += c.vx; c.y += c.vy;
      c.vx *= 0.93; c.vy *= 0.93;
      apply();
      frame.current = Math.abs(c.vx) + Math.abs(c.vy) > 0.15 ? window.requestAnimationFrame(step) : 0;
    };
    frame.current = window.requestAnimationFrame(step);
  }, [apply]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const measure = () => {
      const c = cam.current;
      const first = c.vw === 0;
      c.vw = view.clientWidth;
      c.vh = view.clientHeight;
      c.scale = c.vw < 700 ? scale.phone : scale.desktop;
      if (first) { c.x = 0; c.y = 0; }
      setCopies({ nx: Math.ceil(c.vw / (width * c.scale)), ny: Math.ceil(c.vh / (height * c.scale)) });
      apply();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(view);

    const wheel = (event: WheelEvent) => {
      if (pausedRef.current) return;
      event.preventDefault();
      const c = cam.current;
      c.vx = 0; c.vy = 0;
      if (event.shiftKey) c.x -= event.deltaY; else { c.x -= event.deltaX; c.y -= event.deltaY; }
      apply();
    };
    const key = (event: KeyboardEvent) => {
      if (pausedRef.current) return;
      const c = cam.current;
      const kick = 30;
      if (event.key === "ArrowLeft") c.vx += kick;
      else if (event.key === "ArrowRight") c.vx -= kick;
      else if (event.key === "ArrowUp") c.vy += kick;
      else if (event.key === "ArrowDown") c.vy -= kick;
      else return;
      event.preventDefault();
      glide();
    };
    view.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    return () => {
      observer.disconnect();
      view.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
      window.cancelAnimationFrame(frame.current);
    };
  }, [apply, glide, scale.desktop, scale.phone, width, height]);

  const handlers = {
    onPointerDown: (event: React.PointerEvent) => {
      if (event.button !== 0 || pausedRef.current) return;
      window.cancelAnimationFrame(frame.current);
      const c = cam.current;
      c.vx = 0; c.vy = 0;
      drag.current = { id: event.pointerId, sx: event.clientX, sy: event.clientY, cx: c.x, cy: c.y, lx: event.clientX, ly: event.clientY, moved: false };
    },
    onPointerMove: (event: React.PointerEvent) => {
      const g = drag.current;
      if (!g || g.id !== event.pointerId) return;
      const c = cam.current;
      if (!g.moved && Math.hypot(event.clientX - g.sx, event.clientY - g.sy) > 6) {
        g.moved = true;
        suppressClick.current = true;
        viewRef.current?.setPointerCapture(event.pointerId);
      }
      if (!g.moved) return;
      c.vx = event.clientX - g.lx;
      c.vy = event.clientY - g.ly;
      g.lx = event.clientX; g.ly = event.clientY;
      c.x = g.cx + (event.clientX - g.sx);
      c.y = g.cy + (event.clientY - g.sy);
      apply();
    },
    onPointerUp: (event: React.PointerEvent) => {
      const g = drag.current;
      if (!g || g.id !== event.pointerId) return;
      drag.current = null;
      if (g.moved) {
        glide();
        window.setTimeout(() => { suppressClick.current = false; }, 0);
      }
    },
    onPointerCancel: () => { drag.current = null; suppressClick.current = false; },
  };

  return { viewRef, worldRef, farRef, nearRef, handlers, suppressClick, copies };
}
