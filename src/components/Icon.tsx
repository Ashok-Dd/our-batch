"use client";

export type IconName = "home" | "people" | "search" | "pen" | "music" | "compass" | "close" | "shuffle" | "sort" | "left" | "right" | "list" | "bulb" | "heart" | "bolt" | "puzzle" | "star" | "stop" | "bell" | "clock" | "speaker" | "speakerOff" | "image" | "video" | "gamepad" | "download";

const iconShapes: Record<IconName, React.ReactNode> = {
  home: <><path className="fill" d="M5.5 10.5V20h13v-9.5" /><path className="fill" d="M3 11.5 12 4l9 7.5" /><path d="M10 20v-5h4v5" /></>,
  people: <><circle className="fill" cx="9" cy="8" r="3.2" /><path className="fill" d="M3 19.5c0-3.3 2.6-5.7 6-5.7s6 2.400 6 5.700z" /><circle className="fill" cx="17.2" cy="9" r="2.5" /><path d="M16.2 14c2.800.1 4.800 1.900 4.800 4.600" /></>,
  search: <><circle className="fill" cx="10.5" cy="10.5" r="6" /><path d="m15.2 15.2 5.300 5.300" /><path d="M8 9.500a3 3 0 0 1 2.500-2" /></>,
  pen: <><path className="fill" d="m4 20 1-4.600L16.300 4.200a2.100 2.100 0 0 1 3 3L8 18.600z" /><path d="m14.400 6.100 3.500 3.500M5 15.400l3.600 3.600" /></>,
  music: <><path className="fill" d="M9 17.500V6l10-2v11.500" /><circle className="fill" cx="6.500" cy="17.500" r="2.600" /><circle className="fill" cx="16.500" cy="15.500" r="2.600" /></>,
  compass: <><circle className="fill" cx="12" cy="12" r="9" /><path className="solid" d="m15.800 8.200-2 5.600-5.600 2 2-5.600z" /><circle className="fill" cx="12" cy="12" r="1.100" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" strokeWidth="3" />,
  shuffle: <path d="M3 7h3.500c4.500 0 6 10 10.500 10H21M3 17h3.500c1.700 0 3-.9 4-2.200M13.500 8.800C14.500 7.700 15.700 7 17 7h4M18 4l3 3-3 3M18 14l3 3-3 3" strokeWidth="2.400" />,
  sort: <path d="M4 6h16M4 12h11M4 18h6" strokeWidth="2.800" />,
  list: <><path d="M9 6h11M9 12h11M9 18h11" strokeWidth="2.600" /><circle className="solid" cx="4.500" cy="6" r="1.300" /><circle className="solid" cx="4.500" cy="12" r="1.300" /><circle className="solid" cx="4.500" cy="18" r="1.300" /></>,
  bulb: <><path className="fill" d="M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.200 1 2.100h5c0-.9.400-1.600 1-2.100A6 6 0 0 0 12 3z" /><path d="M9.500 18.500h5M10.500 21h3" /></>,
  heart: <path className="fill" d="M12 20.500C5 15.500 3 12 3 8.800 3 6.200 5 4.500 7.300 4.500c1.800 0 3.600 1 4.700 2.800 1.100-1.800 2.900-2.800 4.700-2.800C19 4.500 21 6.200 21 8.800c0 3.200-2 6.700-9 11.700z" />,
  bolt: <path className="fill" d="M13.500 2.500 5 13.500h6l-1 8 9-11.500h-6z" />,
  speaker: <><path className="fill" d="M4 9.500h3.500L12 5.500v13L7.500 14.500H4z" /><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11" /></>,
  speakerOff: <><path className="fill" d="M4 9.500h3.500L12 5.500v13L7.500 14.500H4z" /><path d="m15.500 9.500 5 5M20.500 9.500l-5 5" /></>,
  stop: <rect className="solid" x="6" y="6" width="12" height="12" rx="2.500" />,
  bell: <><path className="fill" d="M6 17v-6a6 6 0 0 1 12 0v6l1.500 2h-15z" /><path d="M10 21.200a2 2 0 0 0 4 0" /></>,
  clock: <><circle className="fill" cx="12" cy="12" r="9" /><path d="M12 6.800V12l3.600 2.200" /></>,
  star: <path className="fill" d="m12 3 2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z" />,
  puzzle: <path className="fill" d="M5 6h4.500a2 2 0 1 1 4 0H18v4.500a2 2 0 1 0 0 4V19H5z" />,
  image: <><rect className="fill" x="3.500" y="5" width="17" height="14" rx="2.500" /><circle className="solid" cx="9" cy="10" r="1.600" /><path d="M4 17.500l5-5 3.500 3.500 2.500-2.500 5 4.500" /></>,
  video: <><rect className="fill" x="3" y="6" width="18" height="12" rx="3" /><path className="solid" d="M10.500 9.500v5l4.500-2.500z" /></>,
  gamepad: <><path className="fill" d="M7 8h10a4 4 0 0 1 4 4.200l-.4 3.300a2.400 2.400 0 0 1-4.100 1.400L15 15H9l-1.500 1.900a2.400 2.400 0 0 1-4.100-1.400L3 12.200A4 4 0 0 1 7 8z" /><path d="M8 10.500v3M6.500 12h3" /><circle className="solid" cx="15.500" cy="11" r="1" /><circle className="solid" cx="17.500" cy="13" r="1" /></>,
  download: <><path className="fill" d="M4.500 15v3.500a1.500 1.500 0 0 0 1.500 1.500h12a1.500 1.500 0 0 0 1.500-1.500V15" /><path d="M12 4v10.500M7.500 10.500 12 15l4.500-4.500" strokeWidth="2.800" /></>,
  left: <path d="m15 5-7 7 7 7" strokeWidth="3.200" />,
  right: <path d="m9 5 7 7-7 7" strokeWidth="3.200" />,
};

export function Icon({ name }: { name: IconName }) {
  return <svg className="toon-icon" viewBox="0 0 24 24" aria-hidden="true">{iconShapes[name]}</svg>;
}
