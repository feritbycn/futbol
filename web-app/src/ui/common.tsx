import React, { useEffect, useRef } from 'react';
import { Player, cardTier, emblemSvg, jerseySvg, STAR_LABEL_KEYS } from '@fi/shared';
import { t, fmt } from '../i18n';
import { useStore } from '../game/store';

export const asset = (p: string) => `./assets/${p}`;
export const Emblem = ({ club, size = 40 }: { club: { colors: [string, string]; emblem: { shape: number; icon: number; pattern: number } }; size?: number }) => (
  <span style={{ display: 'inline-block', width: size, height: size, flex: 'none' }} dangerouslySetInnerHTML={{ __html: emblemSvg({ ...club.emblem, c1: club.colors[0], c2: club.colors[1], size }) }} />
);
export const Jersey = ({ c1, c2, pattern = 0, num, size = 56 }: { c1: string; c2: string; pattern?: number; num?: number; size?: number }) => (
  <span style={{ display: 'inline-block', width: size, height: size }} dangerouslySetInnerHTML={{ __html: jerseySvg({ c1, c2, pattern, number: num, size }) }} />
);
export function Bar({ v, max = 100, kind = '' }: { v: number; max?: number; kind?: string }) {
  return <div className={`bar ${kind}`}><i style={{ width: `${Math.max(0, Math.min(100, (v / max) * 100))}%` }} /></div>;
}
export function PlayerCard({ p, small, onClick, bad, pos }: { p: Player; small?: boolean; onClick?: () => void; bad?: boolean; pos?: string }) {
  const tier = cardTier(p.ovr, p.gender), cb = useStore((s) => s.save?.settings.colorblind);
  const pal = tier.palette;
  return (
    <div className={`pcard ${small ? 'sm' : ''} ${bad ? 'bad' : ''}`} onClick={onClick}
      style={{ borderColor: pal.frame, background: `linear-gradient(160deg,${pal.bg1},${pal.bg2})`, color: pal.text }}>
      <div className="pt" style={{ backgroundImage: `url(${asset(`player-portraits/${p.portrait}.webp`)})` }} />
      <div className="ov" style={{ color: pal.accent }}>{p.ovr}</div>
      <div className="ps">{t(`pos.${pos || p.position}`)}</div>
      {cb && <div className="sym">{tier.symbol}</div>}
      <div className="st">{'★'.repeat(Math.min(p.stars, 7))}</div>
      <div className="nm">{p.name.split(' ').slice(-1)[0]}</div>
    </div>
  );
}
export const Tag = ({ c, children }: { c?: 'r' | 'g' | 'y'; children: React.ReactNode }) => <span className={`tag ${c || ''}`}>{children}</span>;
export function Modal({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return <div className="modal" onClick={onClose}><div onClick={(e) => e.stopPropagation()}>{children}</div></div>;
}
export function TopBar({ title, back, right }: { title: string; back?: boolean; right?: React.ReactNode }) {
  const s = useStore((x) => x.save), goBack = useStore((x) => x.back);
  return (
    <div className="top">
      {back && <button className="btn sec sm" onClick={goBack}>‹</button>}
      <h1>{title}</h1>
      {right}
      {s && <><span className="chip gold">💰 {fmt(s.money)}</span><span className="chip">💎 {s.diamonds}</span></>}
    </div>
  );
}
export const TABS: [string, string, string][] = [['home', '🏠', 'nav.home'], ['team', '👥', 'nav.team'], ['transfer', '🔁', 'nav.transfer'], ['matches', '⚽', 'nav.matches'], ['ranking', '🏆', 'nav.ranking'], ['clan', '🛡️', 'nav.clan'], ['more', '⋯', 'nav.more']];
export function Nav() {
  const sc = useStore((s) => s.screen), root = useStore((s) => s.root);
  return <div className="nav">{TABS.map(([id, ic, k]) => <button key={id} className={sc === id ? 'on' : ''} onClick={() => root(id)}><span className="i">{ic}</span>{t(k)}</button>)}</div>;
}
export const posColor = (g: string) => ({ GK: '#e0a62d', DEF: '#3b82f6', MID: '#2ecc71', ATT: '#e74c3c' }[g] || '#999');
export const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(Math.max(0, 7 - n));
export const starLabel = (n: number) => t(STAR_LABEL_KEYS[n]);

/** Isı haritası (12x8). Sayılar motor olaylarından gelir. */
export function HeatMap({ data, cols = 12, rows = 8, w = 300 }: { data: number[]; cols?: number; rows?: number; w?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return; const g = c.getContext('2d')!; const h = w * 0.64; c.width = w; c.height = h;
    g.fillStyle = '#0d4d26'; g.fillRect(0, 0, w, h);
    const mx = Math.max(1, ...data), cw = w / cols, ch = h / rows;
    data.forEach((v, i) => { const x = i % cols, y = Math.floor(i / cols); const a = Math.pow(v / mx, 0.6); g.fillStyle = `rgba(${255},${Math.round(200 - 150 * a)},40,${0.08 + 0.7 * a})`; g.fillRect(x * cw, y * ch, cw, ch); });
    g.strokeStyle = '#fff6'; g.lineWidth = 1; g.strokeRect(1, 1, w - 2, h - 2); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, h * 0.14, 0, 7); g.stroke();
    g.strokeRect(1, h * 0.25, w * 0.15, h * 0.5); g.strokeRect(w * 0.85 - 1, h * 0.25, w * 0.15, h * 0.5);
  }, [data, cols, rows, w]);
  return <canvas ref={ref} className="pitch" style={{ width: '100%' }} />;
}
export { t, fmt };
