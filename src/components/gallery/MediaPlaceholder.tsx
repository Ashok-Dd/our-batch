"use client";

import type { GalleryKind } from "@/data/gallery";

interface MediaPlaceholderProps {
  kind: GalleryKind;
  color: string;
  /** thumbnails skip the "coming soon" label */
  compact?: boolean;
}

const HEAD_FILLS = ["#fff6e3", "#ffd23f", "#ff8fb8", "#7fd4ff", "#7ae8b8"];

/** A cartoon stand-in for a photo or video that has not been added yet. */
export function MediaPlaceholder({ kind, color, compact = false }: MediaPlaceholderProps) {
  return (
    <div className="media-ph" style={{ "--c": color } as React.CSSProperties}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <circle cx="318" cy="72" r="34" fill="#fff6e3" opacity=".9" />
        <rect x="42" y="48" width="92" height="24" rx="12" fill="#fff6e3" opacity=".55" />
        <rect x="74" y="34" width="56" height="24" rx="12" fill="#fff6e3" opacity=".55" />
        <path d="M0 214C80 168 150 190 230 172S350 150 400 184V300H0z" fill="#1b1035" opacity=".16" />
        <path d="M0 246C90 214 170 238 260 220S360 214 400 236V300H0z" fill="#1b1035" opacity=".26" />
        {kind === "photo" ? (
          <g stroke="#1b1035" strokeWidth="5" strokeLinejoin="round" transform="translate(0 -34)">
            {[0, 1, 2, 3, 4].map((i) => {
              const x = 108 + i * 46;
              const lift = i === 2 ? 14 : i % 2 ? 4 : 0;
              return (
                <g key={i}>
                  <path d={`M${x - 20} 262v-26a20 20 0 0 1 40 0v26z`} fill={HEAD_FILLS[(i + 2) % 5]} transform={`translate(0 ${-lift})`} />
                  <circle cx={x} cy={206 - lift} r="17" fill={HEAD_FILLS[i]} />
                </g>
              );
            })}
          </g>
        ) : (
          <g>
            {Array.from({ length: 11 }, (_, i) => (
              <g key={i}>
                <rect x={14 + i * 36} y="12" width="20" height="14" rx="3" fill="#1b1035" opacity=".7" />
                <rect x={14 + i * 36} y="274" width="20" height="14" rx="3" fill="#1b1035" opacity=".7" />
              </g>
            ))}
            <circle cx="200" cy="150" r="50" fill="#fff6e3" stroke="#1b1035" strokeWidth="7" />
            <path d="M184 124v52l46-26z" fill="#1b1035" />
          </g>
        )}
      </svg>
      {!compact && <span className="media-ph-label">{kind === "photo" ? "Photo coming soon" : "Video coming soon"}</span>}
    </div>
  );
}
