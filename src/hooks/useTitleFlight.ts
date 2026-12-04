"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * The intro's "CSE — A" lifts off the coin and glides to exactly where the classroom heading sits.
 * 1) once `lift` is true the title appears on the coin; 2) once the classroom is on screen it flies to its spot.
 */
export function useTitleFlight({ intro, lift }: { intro: boolean; lift: boolean }) {
  const [titleLanded, setTitleLanded] = useState(false);
  const [flyStyle, setFlyStyle] = useState<React.CSSProperties>({ opacity: 0 });
  const [coinSpot, setCoinSpot] = useState<{ x: number; y: number } | null>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const flyMetrics = useRef<{ w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    if (!lift || titleLanded || flyMetrics.current) return;
    const element = flyRef.current;
    const coin = document.querySelector<HTMLElement>(".float-home .rangoli-center");
    if (!element || !coin) return;
    const w = element.offsetWidth;
    const h = element.offsetHeight;
    const headline = element.querySelector<HTMLElement>("strong");
    flyMetrics.current = { w, h };
    const rect = coin.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setCoinSpot({ x: cx, y: cy });
    // start small, with just "CSE — A" centred on the coin (the subtitle pill fades in during the flight)
    const startScale = (rect.width * 0.95) / (headline?.offsetWidth ?? w);
    const headlineCentre = headline ? headline.offsetTop + headline.offsetHeight / 2 : h / 2;
    setFlyStyle({ translate: `${cx - w / 2}px ${cy - h / 2 - startScale * (headlineCentre - h / 2)}px`, scale: startScale, opacity: 0 });
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => setFlyStyle((style) => ({ ...style, opacity: 1, transition: "opacity .45s ease" }))));
  }, [lift, titleLanded]);

  useEffect(() => {
    if (intro || !lift || titleLanded || !flyMetrics.current) return;
    let inner = 0;
    let landTimer = 0;
    const outer = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => {
        const target = document.querySelector<HTMLElement>(".class-title");
        const metrics = flyMetrics.current;
        if (!target || !metrics) { setTitleLanded(true); return; }
        const rect = target.getBoundingClientRect();
        setFlyStyle({
          translate: `${rect.left + rect.width / 2 - metrics.w / 2}px ${rect.top + rect.height / 2 - metrics.h / 2}px`,
          scale: rect.width / metrics.w,
          opacity: 1,
          transition: "translate 1.6s cubic-bezier(.3, .8, .25, 1), scale 1.6s cubic-bezier(.3, .8, .25, 1)",
        });
        landTimer = window.setTimeout(() => setTitleLanded(true), 1680);
      });
    });
    return () => { window.cancelAnimationFrame(outer); window.cancelAnimationFrame(inner); window.clearTimeout(landTimer); };
  }, [intro, lift, titleLanded]);

  const flying = Boolean(flyStyle.transition && String(flyStyle.transition).startsWith("translate"));
  return { titleLanded, flyRef, flyStyle, coinSpot, flying };
}
