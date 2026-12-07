"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Student } from "@/types/student";
import { useSection } from "@/components/SectionProvider";
import { BENCH_PITCH, COLS_TOP, WORLD_W } from "@/data/sections/build";
import { clamp } from "@/lib/utils";

/**
 * The classroom is a big canvas that is moved with a drag (with a glide on release), the mouse wheel,
 * trackpad or the arrow keys. It can also follow a student (used by the attendance).
 * The page itself never scrolls, so no scrollbar ever appears.
 */
export function useCameraPan({ paused, onInteract }: { paused: boolean; onInteract: () => void }) {
  const { seatMeta, worldHeight: WORLD_H } = useSection();
  const viewRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const cam = useRef({ x: 0, y: 0, vx: 0, vy: 0, scale: 1, vw: 0, vh: 0, ready: false });
  const gesture = useRef<{ id: number; sx: number; sy: number; cx: number; cy: number; lx: number; ly: number; lt: number; moved: boolean } | null>(null);
  const frame = useRef(0);
  const suppressClick = useRef(false);
  const pausedRef = useRef(paused);
  const interactRef = useRef(onInteract);
  const followOn = useRef(true);
  const followTarget = useRef<{ x: number; y: number } | null>(null);
  const followFrame = useRef(0);
  const followTick = useRef<() => void>(() => {});

  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { interactRef.current = onInteract; }, [onInteract]);

  const apply = useCallback(() => {
    const c = cam.current;
    const w = WORLD_W * c.scale;
    const h = WORLD_H * c.scale;
    const fit = (value: number, size: number, view: number, stop: () => void) => {
      if (size <= view) { stop(); return (view - size) / 2; }
      const clamped = Math.min(0, Math.max(view - size, value));
      if (clamped !== value) stop();
      return clamped;
    };
    c.x = fit(c.x, w, c.vw, () => { c.vx = 0; });
    c.y = fit(c.y, h, c.vh, () => { c.vy = 0; });
    if (worldRef.current) worldRef.current.style.transform = `translate3d(${c.x}px, ${c.y}px, 0) scale(${c.scale})`;
  }, [WORLD_H]);

  useEffect(() => {
    followTick.current = () => {
      const target = followTarget.current;
      const c = cam.current;
      if (!followOn.current || !target) { followFrame.current = 0; return; }
      c.x += (target.x - c.x) * 0.1;
      c.y += (target.y - c.y) * 0.1;
      apply();
      followFrame.current = Math.abs(target.x - c.x) + Math.abs(target.y - c.y) > 0.6 ? window.requestAnimationFrame(followTick.current) : 0;
    };
  }, [apply]);

  const followTo = useCallback((student: Student) => {
    const meta = seatMeta.get(student.id);
    if (!meta || !followOn.current) return;
    const c = cam.current;
    const cy = COLS_TOP + meta.bench * BENCH_PITCH + 60;
    // Roll numbers alternate between the girls' and boys' columns, so the camera only travels down the room.
    followTarget.current = { x: c.x, y: c.vh * 0.4 - cy * c.scale };
    if (!followFrame.current) followFrame.current = window.requestAnimationFrame(followTick.current);
  }, [seatMeta]);
  const enableFollow = useCallback(() => { followOn.current = true; }, []);
  const cancelFollow = useCallback(() => {
    window.cancelAnimationFrame(followFrame.current);
    followFrame.current = 0;
  }, []);
  useEffect(() => () => window.cancelAnimationFrame(followFrame.current), []);

  const glide = useCallback(() => {
    window.cancelAnimationFrame(frame.current);
    const tick = () => {
      const c = cam.current;
      c.x += c.vx;
      c.y += c.vy;
      c.vx *= 0.93;
      c.vy *= 0.93;
      apply();
      frame.current = Math.hypot(c.vx, c.vy) > 0.15 ? window.requestAnimationFrame(tick) : 0;
    };
    frame.current = window.requestAnimationFrame(tick);
  }, [apply]);

  useEffect(() => {
    const layout = () => {
      const view = viewRef.current;
      if (!view) return;
      const c = cam.current;
      c.vw = view.clientWidth;
      c.vh = view.clientHeight;
      // phones see the room a little smaller (more benches at once); everything else keeps the old scale
      // on small phones the room is drawn a little smaller so the whole CSE title fits beside the Explore button
      c.scale = c.vw < 700 ? Math.min(0.58, Math.max(0.44, (c.vw - 80) / 540)) : clamp(c.vw / 1960, 0.72, 1.25);
      if (!c.ready) {
        c.ready = true;
        c.x = (c.vw - WORLD_W * c.scale) / 2;
        c.y = 0;
      }
      apply();
    };
    layout();
    window.addEventListener("resize", layout);
    return () => {
      window.removeEventListener("resize", layout);
      window.cancelAnimationFrame(frame.current);
    };
  }, [apply]);

  // Trackpad / mouse-wheel scrolling pans the canvas.
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const onWheel = (event: WheelEvent) => {
      if (pausedRef.current) return;
      event.preventDefault();
      const c = cam.current;
      c.x -= event.shiftKey ? event.deltaY : event.deltaX;
      c.y -= event.shiftKey ? 0 : event.deltaY;
      c.vx = 0;
      c.vy = 0;
      followOn.current = false;
      apply();
      interactRef.current();
    };
    view.addEventListener("wheel", onWheel, { passive: false });
    return () => view.removeEventListener("wheel", onWheel);
  }, [apply]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (pausedRef.current || event.target instanceof HTMLInputElement) return;
      const c = cam.current;
      const kick = 22;
      if (event.key === "ArrowLeft") c.vx += kick;
      else if (event.key === "ArrowRight") c.vx -= kick;
      else if (event.key === "ArrowUp") c.vy += kick;
      else if (event.key === "ArrowDown") c.vy -= kick;
      else return;
      followOn.current = false;
      interactRef.current();
      glide();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [glide]);

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    window.cancelAnimationFrame(frame.current);
    const c = cam.current;
    c.vx = 0;
    c.vy = 0;
    gesture.current = { id: event.pointerId, sx: event.clientX, sy: event.clientY, cx: c.x, cy: c.y, lx: event.clientX, ly: event.clientY, lt: performance.now(), moved: false };
  };
  const onPointerMove = (event: React.PointerEvent) => {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    const dx = event.clientX - g.sx;
    const dy = event.clientY - g.sy;
    if (!g.moved) {
      if (Math.hypot(dx, dy) < 7) return;
      g.moved = true;
      followOn.current = false;
      viewRef.current?.setPointerCapture(event.pointerId);
      interactRef.current();
    }
    const c = cam.current;
    c.x = g.cx + dx;
    c.y = g.cy + dy;
    const now = performance.now();
    const dt = Math.max(1, now - g.lt);
    c.vx = c.vx * 0.5 + ((event.clientX - g.lx) / dt) * 16 * 0.5;
    c.vy = c.vy * 0.5 + ((event.clientY - g.ly) / dt) * 16 * 0.5;
    g.lx = event.clientX;
    g.ly = event.clientY;
    g.lt = now;
    apply();
  };
  const endPointer = (event: React.PointerEvent) => {
    const g = gesture.current;
    gesture.current = null;
    if (!g) return;
    if (viewRef.current?.hasPointerCapture(event.pointerId)) viewRef.current.releasePointerCapture(event.pointerId);
    if (g.moved) {
      suppressClick.current = true;
      window.setTimeout(() => { suppressClick.current = false; }, 0);
      glide();
    }
  };

  return {
    viewRef,
    worldRef,
    suppressClick,
    followTo,
    enableFollow,
    cancelFollow,
    handlers: { onPointerDown, onPointerMove, onPointerUp: endPointer, onPointerCancel: endPointer },
  };
}
