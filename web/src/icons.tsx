import type { CSSProperties } from 'react';

/* Small stroke icon set (24×24 grid). Paths are separated by "|". */
const PATHS = {
  workspace: 'M4 5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z|M9 4v16|M9 10h11',
  graph: 'M4 4v16h16|M8 15l3.5-4.5 3 3L19 7',
  history: 'M3.5 12a8.5 8.5 0 1 0 2.6-6.1|M3.5 4v4.5H8|M12 7.5V12l3 2',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z',
  book: 'M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z|M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3|M9 7.5h6',
  settings: 'M4 7h9|M17 7h3|M4 17h3|M11 17h9|M15 4.5v5|M9 14.5v5',
  search: 'M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z|M20.5 20.5l-4.2-4.2',
  plus: 'M12 5v14|M5 12h14',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z|M12 2.5v2|M12 19.5v2|M4.9 4.9l1.4 1.4|M17.7 17.7l1.4 1.4|M2.5 12h2|M19.5 12h2|M4.9 19.1l1.4-1.4|M17.7 6.3l1.4-1.4',
  moon: 'M20.5 13A8.5 8.5 0 1 1 11 3.5a6.5 6.5 0 0 0 9.5 9.5z',
  monitor: 'M3.5 4.5h17v11h-17z|M8.5 20h7|M12 15.5V20',
  panel: 'M3.5 4.5h17v15h-17z|M15 4.5v15',
  menu: 'M4 7h16|M4 12h16|M4 17h16',
  x: 'M6 6l12 12|M18 6L6 18',
  chevronRight: 'M9 6l6 6-6 6',
  chevronLeft: 'M15 6l-6 6 6 6',
  chevronDown: 'M6 9l6 6 6-6',
  copy: 'M9 9h11v11H9z|M5.5 15H4V4h11v1.5',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  trash: 'M4 7h16|M10 11v6|M14 11v6|M6 7l1 13h10l1-13|M9 7V4h6v3',
  alert: 'M12 3.5l9.5 16.5h-19z|M12 10v4.5|M12 17.5h.01',
  arrowRight: 'M5 12h14|M13 6l6 6-6 6',
  command: 'M9 9V6.5A2.5 2.5 0 1 0 6.5 9H17.5A2.5 2.5 0 1 0 15 6.5V17.5A2.5 2.5 0 1 0 17.5 15H6.5A2.5 2.5 0 1 0 9 17.5z',
  shield: 'M12 3l7.5 3v6c0 4.6-3.2 7.7-7.5 9-4.3-1.3-7.5-4.4-7.5-9V6z|M8.8 12l2.3 2.3 4.2-4.6',
  info: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z|M12 11v5|M12 8h.01',
  download: 'M12 4v11|M7 11l5 5 5-5|M4.5 20h15',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z|M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  bulb: 'M9.5 18h5|M10.5 21h3|M12 3a6 6 0 0 0-3.7 10.7c.7.6 1.2 1.4 1.2 2.3h5c0-.9.5-1.7 1.2-2.3A6 6 0 0 0 12 3z',
  cpu: 'M6.5 6.5h11v11h-11z|M9.5 9.5h5v5h-5z|M9.5 3v3.5|M14.5 3v3.5|M9.5 17.5V21|M14.5 17.5V21|M3 9.5h3.5|M3 14.5h3.5|M17.5 9.5H21|M17.5 14.5H21',
  zoomIn: 'M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z|M20.5 20.5l-4.2-4.2|M11 8.5v5|M8.5 11h5',
  zoomOut: 'M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z|M20.5 20.5l-4.2-4.2|M8.5 11h5',
  reset: 'M4 9V4h5|M20 9V4h-5|M4 15v5h5|M20 15v5h-5',
  keyboard: 'M3 6.5h18v11H3z|M7 10.5h.01|M11 10.5h.01|M15 10.5h.01|M7 14h10',
  lock: 'M5.5 11h13v9.5h-13z|M8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z|M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 16,
  fill = false,
  style,
}: {
  name: IconName;
  size?: number;
  fill?: boolean;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={style}
    >
      {PATHS[name].split('|').map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
