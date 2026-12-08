// Özgün, tek stil (çizgi + altın/mavi dolgu) SVG ikon seti. Emoji kullanılmaz.
import React from 'react';
type P = { d: string; fill?: boolean };
const S = (d: string): P => ({ d });
const F = (d: string): P => ({ d, fill: true });
const ICONS: Record<string, P[]> = {
  home: [S('M3 11.5 12 4l9 7.5'), S('M5.5 10v9.5h13V10'), S('M10 19.5v-5h4v5')],
  team: [S('M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11Z'), S('M2.8 19.5c.4-3.4 3-5.4 6.2-5.4s5.8 2 6.2 5.4'), S('M16 5.2a3 3 0 0 1 0 5.6'), S('M17.5 14.4c2 .5 3.4 2.1 3.7 5.1')],
  cart: [S('M3 4h2.4l2.1 11h10.2l2-8H6.3'), F('M9 20.2a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Zm8 0a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Z')],
  ball: [S('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z'), S('m12 8.2 3.4 2.4-1.3 4H9.9l-1.3-4L12 8.2Z'), S('M12 3v5.2M15.4 10.6l5-1.6M14.1 14.6l3 4M9.9 14.6l-3 4M8.6 10.6 3.6 9')],
  trophy: [S('M7.5 4h9v5.5a4.5 4.5 0 0 1-9 0V4Z'), S('M7.5 6H4.2c0 3 1.2 4.6 3.6 5M16.5 6h3.3c0 3-1.2 4.6-3.6 5'), S('M12 14v3.5M8.5 20.5h7M9.5 17.5h5v3h-5z')],
  shield: [S('M12 3 4.5 5.8v5.6c0 4.6 3 8 7.5 9.6 4.5-1.6 7.5-5 7.5-9.6V5.8L12 3Z'), F('m12 8.2 1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4L12 8.2Z')],
  more: [F('M5 12.5a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2Zm7 0a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2Zm7 0a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2Z')],
  tactics: [S('M4 20 14 10'), S('m13 6 5-2 2 5-5 2'), S('M5 5l4 4M9 5 5 9'), S('M15 15l5 5M20 15l-5 5')],
  wand: [S('M4 20 15 9'), S('m14 5 .8 2.2L17 8l-2.2.8L14 11l-.8-2.2L11 8l2.2-.8L14 5Z'), S('M19 12l.5 1.3 1.3.5-1.3.5L19 15.6l-.5-1.3-1.3-.5 1.3-.5L19 12Z')],
  crown: [S('m3.5 8 4.5 4 4-6.5 4 6.5 4.5-4-1.8 10H5.3L3.5 8Z'), S('M5.5 20.5h13')],
  bell: [S('M6 17.5V11a6 6 0 0 1 12 0v6.5l1.5 1.5h-15L6 17.5Z'), S('M10 21h4')],
  gear: [S('M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z'), S('M19.4 13.5a7.7 7.7 0 0 0 0-3l1.9-1.5-2-3.4-2.3.9a7.5 7.5 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.5a7.5 7.5 0 0 0-2.6 1.5l-2.3-.9-2 3.4L4.6 10.5a7.7 7.7 0 0 0 0 3l-1.9 1.5 2 3.4 2.3-.9c.8.7 1.6 1.2 2.6 1.5l.4 2.5h4l.4-2.5c1-.3 1.8-.8 2.6-1.5l2.3.9 2-3.4-1.9-1.5Z')],
  plus: [S('M12 5v14M5 12h14')],
  filter: [S('M4 5h16l-6 7.5V19l-4-2v-4.5L4 5Z')],
  search: [S('M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z'), S('m15.5 15.5 5 5')],
  heart: [S('M12 20.5s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.5c0 5.4-7.5 10-7.5 10Z')],
  heartFill: [F('M12 20.5s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.5c0 5.4-7.5 10-7.5 10Z')],
  coin: [S('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z'), S('M12 7v10M9.5 9.5c0-1 1.1-1.7 2.5-1.7s2.5.7 2.5 1.7-1.1 1.6-2.5 2-2.5 1-2.5 2 1.1 1.7 2.5 1.7 2.5-.7 2.5-1.7')],
  gem: [S('M6.5 4h11l3.5 5-9 11L3 9l3.5-5Z'), S('M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5')],
  kadro: [S('M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'), S('M3 19c.4-3 2.8-4.8 6-4.8s5.6 1.8 6 4.8'), S('M17 8h4M17 12h4M17 16h3')],
  dumbbell: [S('M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11')],
  trend: [S('M3 17l6-6 4 4 8-8'), S('M15 7h6v6')],
  shirt: [S('M8.5 4 3.5 7l2.2 4.2 2.3-1.2V20h8V10l2.3 1.2L20.5 7l-5-3c-.6 1.4-1.8 2-3.5 2s-2.9-.6-3.5-2Z')],
  formation: [F('M6 6.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm12 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM12 14a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM6 20.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm12 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z'), S('M6 7l5 5M18 7l-5 5M12 13.5l-5 5M12 13.5l5 5')],
  captain: [S('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z'), S('M15 9.2a4 4 0 1 0 0 5.6')],
  bench: [S('M3.5 11h17v3h-17z'), S('M5.5 14v5M18.5 14v5M5 11V8h14v3')],
  boot: [S('M5 4v9c0 1.5.8 2.4 2.4 2.8L19 18.5V15c-2.5-.6-4-1.6-5-3.2L12 9 9 8V4H5Z'), S('M5 19.5h14')],
  corner: [S('M7 21V3'), S('M7 4h11l-3 3.5 3 3.5H7'), S('M4 21h6')],
  freekick: [S('M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z'), S('M3 7c3-3 7-3.5 11-1.5M3 10c2.5-1.5 5-1.8 8-.8')],
  skill: [S('m12 3 2.2 5.2 5.6.5-4.2 3.7 1.3 5.5L12 15l-4.9 2.9 1.3-5.5L4.2 8.7l5.6-.5L12 3Z'), S('M12 20.5v1')],
  run: [S('M14 5.2a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2Z'), S('m11 8-3 2-1 4 3 .5M11 8l3.5 3 3 .5M12.5 12l-1 4-3.5 4M12.5 13l3 3v4')],
  warn: [S('M12 4 2.8 19.5h18.4L12 4Z'), S('M12 10v4.5M12 17.2v.2')],
  injury: [S('M5 5h14v14H5z'), S('M12 8.5v7M8.5 12h7')],
  redcard: [F('M8 3.5h8a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z')],
  battery: [S('M3.5 8h14v8h-14z'), S('M20 10.5v3'), F('M5.5 10h5v4h-5z')],
  back: [S('m14.5 5-7 7 7 7')],
  chev: [S('m9.5 5 7 7-7 7')],
  chevdown: [S('m5 9.5 7 7 7-7')],
  check: [S('m4.5 12.5 5 5 10-11')],
  close: [S('m6 6 12 12M18 6 6 18')],
  lock: [S('M6 11h12v9H6z'), S('M8.5 11V8a3.5 3.5 0 0 1 7 0v3')],
  chat: [S('M4 5h16v11H10l-4 4v-4H4V5Z')],
  friends: [S('M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'), S('M2.5 19c.4-3 2.4-4.6 5.5-4.6s5.1 1.6 5.5 4.6'), S('M16.5 11a2.6 2.6 0 1 0 0-5.2'), S('M17 14.6c2 .3 3.5 1.7 3.8 4.4')],
  store: [S('M4 9l1.5-5h13L20 9'), S('M4 9c0 1.7 1.3 2.8 2.7 2.8S9.3 10.7 9.3 9c0 1.7 1.3 2.8 2.7 2.8s2.7-1.1 2.7-2.8c0 1.7 1.3 2.8 2.7 2.8S20 10.7 20 9'), S('M5.5 12v8h13v-8')],
  stadium: [S('M3 9c0-2.2 4-4 9-4s9 1.8 9 4-4 4-9 4-9-1.8-9-4Z'), S('M3 9v6c0 2.2 4 4 9 4s9-1.8 9-4V9'), S('M8 13.5v5M16 13.5v5M12 14v5.5')],
  building: [S('M5 20V5l8-2v17M13 8h6v12'), S('M8 8h2M8 11h2M8 14h2M16 11h0M16 14h0M3 20h18')],
  press: [S('M9 4h6v9a3 3 0 0 1-6 0V4Z'), S('M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7')],
  profile: [S('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z'), S('M4.5 20.5c.6-4 3.6-6 7.5-6s6.9 2 7.5 6')],
  table: [S('M4 4h16v16H4z'), S('M4 9h16M4 14h16M9 4v16')],
  staff: [S('M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z'), S('M5 20c.6-3.6 3.2-5.5 7-5.5s6.4 1.9 7 5.5'), S('M9 14.5 12 18l3-3.5')],
  globe: [S('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z'), S('M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18')],
  medal: [S('M12 15.5a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z'), S('m8.5 14-2 6.5 5.5-2.5 5.5 2.5-2-6.5'), S('m12 8 1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2L8.8 10.3 11 10l1-2Z')],
  swap: [S('M4 8h14l-3-3M20 16H6l3 3')],
  clipboard: [S('M7 5h10v16H7z'), S('M9.5 3h5v4h-5zM10 12h4M10 15.5h4')],
  game: [S('M3 8.5c0-1 .8-1.8 1.8-1.8h14.4c1 0 1.8.8 1.8 1.8v7c0 1-.8 1.8-1.8 1.8H4.8c-1 0-1.8-.8-1.8-1.8v-7Z'), S('M7 10.5v3M5.5 12h3'), F('M16 11.5a.9.9 0 1 0 0-1.8.9.9 0 0 0 0 1.8Zm2 2.8a.9.9 0 1 0 0-1.8.9.9 0 0 0 0 1.8Z')],
  star: [F('m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7L12 3Z')],
  sword: [S('m5 19 9-9M13 4.5l6.5-1 1 6.5L12 17.5l-5.5-5.5L13 4.5Z'), S('m4 20 2.5-2.5')],
  target: [S('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z'), S('M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z'), F('M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z')],
  glove: [S('M7 21v-6l-2-3V8l1.5-.5L8 10V5l1.5-.5L10.5 9V4h1.5l.5 5V5l1.5-.3.3 5 1.7-.7L17 14c0 3-1 5-3 7H7Z')],
  ads: [S('M4 5h16v11H4z'), S('M9.5 8.5v5l4.5-2.5-4.5-2.5ZM8 20h8')],
  save: [S('M5 4h12l2 2v14H5V4Z'), S('M8 4v5h7V4M8 20v-6h8v6')],
};
export type IconName = keyof typeof ICONS | string;
export function Icon({ name, size = 22, className = '', style }: { name: IconName; size?: number; className?: string; style?: React.CSSProperties }) {
  const parts = ICONS[name] || ICONS.more;
  return (
    <svg className={`ico ${className}`} style={style} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {parts.map((p, i) => <path key={i} d={p.d} fill={p.fill ? 'currentColor' : 'none'} stroke={p.fill ? 'none' : 'currentColor'} />)}
    </svg>
  );
}
/** Özel yetenek → ikon + renk */
const SK: Record<string, [string, string]> = {
  sniper: ['target', '#ff5a4f'], longRange: ['target', '#ff8a3c'], penaltyExpert: ['ball', '#ffd24a'], freeKickMaster: ['freekick', '#ffd24a'], aerialKing: ['trend', '#9bd1ff'], paceBurst: ['run', '#3ddc84'],
  passGenius: ['swap', '#37c8ff'], playmaker: ['wand', '#c58bff'], ironDefender: ['shield', '#7aa7ff'], lastMinuteHero: ['star', '#ffd24a'], leader: ['captain', '#ffd24a'], counterExpert: ['run', '#ff8a3c'],
  twoFooted: ['boot', '#37c8ff'], reflexMaster: ['glove', '#3ddc84'], penaltySaver: ['glove', '#ffd24a'], enduranceMaster: ['battery', '#3ddc84'], calmUnderPressure: ['shield', '#9bd1ff'], dribbleMaster: ['skill', '#ff5ec4'],
};
export function SkillBadge({ id, tier = 1, size = 28 }: { id: string; tier?: number; size?: number }) {
  const [ic, col] = SK[id] || ['skill', '#fff'];
  const ring = ['#b87333', '#c9d1da', '#ffd24a', '#8be9ff'][Math.max(0, Math.min(3, tier - 1))];
  return <span className="skb" title={id} style={{ width: size, height: size, borderColor: ring, color: col }}><Icon name={ic} size={size * 0.62} /></span>;
}
