"use client";

import type { DoodleKind } from "@/components/signature/signatureData";

export function Doodle({ kind, color, word }: { kind: DoodleKind; color: string; word: string }) {
  const stroke = { fill: "none", stroke: color, strokeWidth: 3.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "heart": return <svg viewBox="0 0 40 40"><path {...stroke} d="M20 34C6 24 4 14 11 9c4-3 8 0 9 4 1-4 5-7 9-4 7 5 5 15-9 25z" /></svg>;
    case "star": return <svg viewBox="0 0 40 40"><path {...stroke} d="m20 5 4.500 10 11 1-8.300 7.200 2.600 10.800L20 28l-9.800 6 2.600-10.800L4.500 16l11-1z" /></svg>;
    case "spiral": return <svg viewBox="0 0 40 40"><path {...stroke} d="M20 20c0-3 4-3 4 1s-6 6-9 1-1-12 6-12 12 8 8 15" /></svg>;
    case "arrow": return <svg viewBox="0 0 40 40"><path {...stroke} d="M5 28c8-14 18-16 29-10M27 11l8 7-9 5" /></svg>;
    case "smile": return <svg viewBox="0 0 40 40"><circle {...stroke} cx="20" cy="20" r="14" /><path {...stroke} d="M13 23c3 5 11 5 14 0" /><path {...stroke} d="M14 15v2M26 15v2" /></svg>;
    case "bolt": return <svg viewBox="0 0 40 40"><path {...stroke} d="M23 4 9 23h10l-3 13 15-21H21z" /></svg>;
    default: return <span className="doodle-word" style={{ color }}>{word}</span>;
  }
}
