import React, { useMemo, useState } from 'react';
import { Player, FORMATIONS, getFormation, ALL_ATTRS, OUTFIELD_ATTRS, GK_ATTRS, POSITIONS, TRAININGS, TrainingId, xpForNextLevel, STADIUM_STAGES, stadiumUpgradeCost, canStarUp, starUpRequirements,
  ROLES, SKILL_TIER_KEYS, isAvailable, leagueName, countryName, flag, Tactics, LOAN_MATCHES, loanFee, LoanTerm, transferTax, teamStars, posGroup, cardTier } from '@fi/shared';
import { t, fmt, getLang, tCount } from '../i18n';
import { useStore } from '../game/store';
import * as G from '../game/state';
import { Bar, Emblem, Modal, PlayerCard, Tag, TopBar, Nav, Jersey, stars, starLabel, HeatMap } from '../ui/common';

const Page = ({ title, back, children, nav = false, right }: { title: string; back?: boolean; children: React.ReactNode; nav?: boolean; right?: React.ReactNode }) => (
  <><TopBar title={title} back={back} right={right} /><div className="content">{children}</div>{nav && <Nav />}</>
);
const useSave = () => useStore((s) => s.save as G.Save);

export function Home() {
  const s = useSave(), go = useStore((x) => x.go), root = useStore((x) => x.root);
  const f = G.myFixture(s), over = G.seasonOver(s);
  const my = G.mySetup(s), pw = G.setupPower(my);
  const opp = f ? G.clubDef(s, f.home === G.MY_ID ? f.away : f.home) : null;
  const oppPw = f && opp ? G.setupPower(G.botSetup(s, opp.id)) : null;
  const need = xpForNextLevel(s.managerLevel);
  const hurt = s.players.filter((p) => p.injury || p.suspension > 0);
  const last = s.history[0];
  return (
    <Page title={s.club.name} nav right={<span className="badge-demo">{t('home.demoBadge')}</span>}>
      <div className="card">
        <div className="row"><Emblem club={s.club} size={56} />
          <div className="sp"><div className="bold">{s.username}</div><div className="sm mut">{t('xp.level')} {s.managerLevel}</div><Bar v={s.xp} max={need} kind="y" /></div>
          <div className="center"><div className="big gold">{pw.effective}</div><div className="sm mut">{t('home.power')}</div></div></div>
        <div className="grid3" style={{ marginTop: 10 }}>
          <div className="center"><div className="sm mut">{t('home.chemistry')}</div><Bar v={s.chemistry} kind="g" /></div>
          <div className="center"><div className="sm mut">{t('home.morale')}</div><Bar v={s.morale} kind="y" /></div>
          <div className="center"><div className="sm mut">{t('home.rank')}</div><b>{G.myRank(s)}.</b></div>
        </div>
      </div>
      <div className="card">
        <h3>{t('home.nextMatch')} · {t('home.season')} {s.season} / {t('home.week')} {Math.min(s.round, G.totalRounds(s))}</h3>
        {over ? <div><p>{t('league.seasonEnd')}</p><button className="btn full" onClick={() => go('seasonEnd')}>{t('league.newSeason')}</button></div> : opp && f && (
          <>
            <div className="row" style={{ justifyContent: 'space-around' }}>
              <div className="center"><Emblem club={f.home === G.MY_ID ? s.club : opp} size={52} /><div className="sm">{f.home === G.MY_ID ? s.club.short : opp.short}</div></div>
              <div className="center"><div className="big">VS</div><Tag>{f.home === G.MY_ID ? t('match.home') : t('match.away')}</Tag></div>
              <div className="center"><Emblem club={f.home === G.MY_ID ? opp : s.club} size={52} /><div className="sm">{f.home === G.MY_ID ? opp.short : s.club.short}</div></div>
            </div>
            <div className="grid2 sm mut center" style={{ margin: '8px 0' }}><span>{t('home.power')}: <b className="gold">{pw.effective}</b></span><span>{t('home.opponentPower')}: <b>{oppPw?.effective}</b></span></div>
            <button className="btn full" onClick={() => go('prematch')}>⚽ {t('home.playMatch')}</button>
          </>)}
      </div>
      {last && <div className="card"><h3>{t('home.lastResult')}</h3><div className="row"><b>{G.clubDef(s, last.opp).short}</b><span className="sp" /><span className="big">{last.gf} - {last.ga}</span><span className="sp" /><Tag c={last.gf > last.ga ? 'g' : last.gf < last.ga ? 'r' : 'y'}>{t(last.gf > last.ga ? 'result.win' : last.gf < last.ga ? 'result.loss' : 'result.draw')}</Tag></div></div>}
      <div className="card"><h3>{t('home.injured')}</h3>{hurt.length ? hurt.map((p) => <div className="row sm" key={p.id}><span>{p.name}</span><span className="sp" />{p.injury ? <Tag c="r">🩹 {p.injury.matchesLeft}</Tag> : <Tag c="y">🟥 {p.suspension}</Tag>}</div>) : <span className="mut sm">{t('home.noInjuries')}</span>}</div>
      <Assistant />
      <div className="card"><h3>{t('home.tasks')}</h3><Missions /></div>
    </Page>
  );
}

function Assistant() {
  const s = useSave(); const msgs: string[] = [];
  const my = G.mySetup(s);
  const tired = my.lineup.filter((l) => l.player.fitness < 70);
  if (tired[0]) msgs.push(t('assistant.lowFitness', { player: tired[0].player.name }));
  const inj = s.players.filter((p) => p.injury).length; if (inj) msgs.push(t('assistant.injured', { n: inj }));
  const sus = s.players.filter((p) => p.suspension > 0).length; if (sus) msgs.push(t('assistant.suspended', { n: sus }));
  if (s.tactics.press === 'high' || s.tactics.press === 'full') msgs.push(t('assistant.pressTired'));
  if (s.chemistry < 50) msgs.push(t('assistant.chem'));
  const gks = s.players.filter((p) => p.position === 'GK'); if (gks.length && Math.max(...gks.map((g) => g.ovr)) < G.leagueOf(s.leagueId).baseOvr - 6) msgs.push(t('assistant.keeper'));
  const wages = s.players.reduce((a, p) => a + p.contract.salary, 0); if (wages * 8 > s.money) msgs.push(t('assistant.wage'));
  const bf = s.players.find((p) => !s.lineupIds.includes(p.id) && p.position === 'ST' && p.form > 70); if (bf) msgs.push(t('assistant.benchForm'));
  return <div className="card"><h3>🧠 {t('assistant.title')}</h3>{msgs.length ? msgs.slice(0, 4).map((m, i) => <p key={i} className="sm" style={{ margin: '4px 0' }}>• {m}</p>) : <span className="mut sm">{t('assistant.none')}</span>}<p className="mut" style={{ fontSize: 10 }}>{t('assistant.rule')}</p></div>;
}

const MISSIONS = [{ id: 'play3', k: 'mission.play3', f: (s: G.Save) => s.stats.played, goal: 3, xp: 30 }, { id: 'win', k: 'mission.winLeague', f: (s: G.Save) => s.stats.won, goal: 1, xp: 25 },
  { id: 'train', k: 'mission.train1', f: (s: G.Save) => s.stats.trained, goal: 1, xp: 15 }, { id: 'goals20', k: 'mission.goals20', f: (s: G.Save) => s.stats.gf, goal: 20, xp: 80 }, { id: 'win10', k: 'mission.win10', f: (s: G.Save) => s.stats.won, goal: 10, xp: 150 }];
function Missions() {
  const s = useSave(), mut = useStore((x) => x.mutate);
  return <>{MISSIONS.map((m) => { const v = Math.min(m.f(s), m.goal), done = v >= m.goal, got = s.claimed.includes(m.id);
    return <div key={m.id} className="plist"><div className="sp"><div className="sm">{t(m.k)}</div><Bar v={v} max={m.goal} kind="g" /></div><span className="sm mut">{v}/{m.goal}</span>
      <button className="btn sm" disabled={!done || got} onClick={() => mut((x: G.Save) => { x.claimed.push(m.id); G.addXp(x, m.xp); x.money += m.xp * 100; })}>{got ? t('mission.claimed') : `+${m.xp}XP`}</button></div>; })}<p className="mut" style={{ fontSize: 10 }}>{t('mission.noAds')}</p></>;
}

// ---- Takım ----
export function Team() {
  const s = useSave(), mut = useStore((x) => x.mutate), go = useStore((x) => x.go);
  const [sel, setSel] = useState<string | null>(null), [detail, setDetail] = useState<Player | null>(null), [filter, setFilter] = useState('ALL');
  const f = getFormation(s.formationId), byId = new Map(s.players.map((p) => [p.id, p]));
  const xi = s.lineupIds.map((id) => byId.get(id)) as Player[];
  const pw = G.setupPower(G.mySetup(s));
  const tap = (id: string) => {
    if (!sel) return setSel(id);
    if (sel === id) { setDetail(byId.get(id) as Player); return setSel(null); }
    mut((x: G.Save) => {
      const li = x.lineupIds.indexOf(sel), lj = x.lineupIds.indexOf(id), bi = x.benchIds.indexOf(sel), bj = x.benchIds.indexOf(id);
      if (li >= 0 && lj >= 0) [x.lineupIds[li], x.lineupIds[lj]] = [x.lineupIds[lj], x.lineupIds[li]];
      else if (li >= 0) { x.lineupIds[li] = id; if (bj >= 0) x.benchIds[bj] = sel; else x.benchIds.unshift(sel); }
      else if (lj >= 0) { x.lineupIds[lj] = sel; if (bi >= 0) x.benchIds[bi] = id; else x.benchIds.unshift(id); }
      x.benchIds = [...new Set(x.benchIds)].filter((b) => !x.lineupIds.includes(b)).slice(0, 9);
    });
    setSel(null);
  };
  const warn = xi.some((p) => p.injury) ? t('team.warnInjured') : xi.some((p) => p.suspension > 0) ? t('team.warnSuspended') : '';
  const rest = s.players.filter((p) => !s.lineupIds.includes(p.id) && (filter === 'ALL' || posGroup(p.position) === filter)).sort((a, b) => b.ovr - a.ovr);
  return (
    <Page title={t('team.title')} nav right={<button className="btn sec sm" onClick={() => go('tactics')}>{t('tactic.title')}</button>}>
      <div className="card">
        <div className="row"><select value={s.formationId} onChange={(e) => mut((x: G.Save) => { x.formationId = e.target.value; G.autoPick(x); })} style={{ width: 'auto', flex: 1 }}>
          {FORMATIONS.map((fm) => <option key={fm.id} value={fm.id} disabled={fm.unlockLevel > s.managerLevel}>{fm.id}{fm.unlockLevel > s.managerLevel ? ` 🔒 ${t('team.locked')} ${fm.unlockLevel}` : ''}</option>)}</select>
          <button className="btn sm" onClick={() => mut((x: G.Save) => G.autoPick(x))}>{t('team.autoLineup')}</button></div>
        {warn && <p style={{ color: 'var(--red)' }} className="sm">⚠ {warn}</p>}
        <div style={{ position: 'relative', width: '100%', aspectRatio: "3/4.3", background: 'linear-gradient(#0f5a2c,#0b4724)', borderRadius: 12, marginTop: 8, border: '1px solid #fff3' }}>
          {f.slots.map((sl, i) => { const p = xi[i]; if (!p) return null; return (
            <div key={i} style={{ position: 'absolute', left: `${sl.x * 80 + 10}%`, top: `${(1 - sl.y) * 74 + 11}%`, transform: 'translate(-50%,-50%)', outline: sel === p.id ? '2px solid #fff' : 'none', borderRadius: 8 }}>
              <PlayerCard p={p} small pos={sl.pos} bad={!isAvailable(p)} onClick={() => tap(p.id)} /></div>); })}
        </div>
        <div className="grid3 center sm" style={{ marginTop: 8 }}><span>{t('team.attack')} <b>{pw.attack}</b></span><span>{t('team.midfield')} <b>{pw.midfield}</b></span><span>{t('team.defense')} <b>{pw.defense}</b></span><span>{t('team.keeper')} <b>{pw.keeper}</b></span><span>{t('team.power')} <b className="gold">{pw.effective}</b></span><span>★ {pw.stars}</span></div>
        <p className="mut sm">{t('team.dragHint')}</p>
      </div>
      <div className="card"><h3>{t('team.bench')}</h3><div className="row" style={{ overflowX: 'auto' }}>{s.benchIds.map((id) => byId.get(id)).filter(Boolean).map((p) => <div key={p!.id} style={{ outline: sel === p!.id ? '2px solid #fff' : 'none', borderRadius: 8 }}><PlayerCard p={p!} small bad={!isAvailable(p!)} onClick={() => tap(p!.id)} /></div>)}</div></div>
      <div className="card"><h3>{t('team.squad')} ({s.players.length})</h3>
        <div className="seg" style={{ marginBottom: 8 }}>{['ALL', 'GK', 'DEF', 'MID', 'ATT'].map((g) => <button key={g} className={filter === g ? 'on' : ''} onClick={() => setFilter(g)}>{g === 'ALL' ? t('team.all') : g}</button>)}</div>
        {rest.map((p) => <div className="plist" key={p.id} onClick={() => tap(p.id)}><PlayerCard p={p} small bad={!isAvailable(p)} /><div className="sp"><div className="bold sm">{p.name} {flag(p.nationality)}</div><div className="mut sm">{t(`pos.${p.position}`)} · {p.age} · {t('player.fitness')} {Math.round(p.fitness)}%</div>
          <div>{p.injury && <Tag c="r">🩹 {p.injury.matchesLeft}</Tag>} {p.suspension > 0 && <Tag c="y">🟥 {p.suspension}</Tag>} {(p as any)._loanLeft != null && <Tag>{t('transfer.onLoan')} {(p as any)._loanLeft}</Tag>}</div></div>
          <button className="btn sec sm" onClick={(e) => { e.stopPropagation(); setDetail(p); }}>ℹ</button></div>)}
      </div>
      {detail && <PlayerDetail p={byId.get(detail.id) || detail} onClose={() => setDetail(null)} />}
    </Page>
  );
}

export function PlayerDetail({ p, onClose, extra }: { p: Player; onClose: () => void; extra?: React.ReactNode }) {
  const s = useSave(), mut = useStore((x) => x.mutate), tier = cardTier(p.ovr, p.gender);
  const attrs = p.position === 'GK' ? [...GK_ATTRS, 'shortPass', 'longPass'] : OUTFIELD_ATTRS;
  const star = canStarUp(p), isMine = s.players.some((x) => x.id === p.id);
  const avg = p.stats.apps ? (p.stats.ratingSum / p.stats.apps).toFixed(1) : '-';
  return (
    <Modal onClose={onClose}>
      <div className="row"><PlayerCard p={p} /><div className="sp"><h3 style={{ margin: 0 }}>{p.name} {flag(p.nationality)}</h3><div className="sm mut">{t(tier.nameKey)} · {t(`pos.${p.position}`)} · {p.age}y · {p.heightCm}cm/{p.weightKg}kg</div>
        <div className="gold">{stars(p.stars)} <span className="sm">{starLabel(p.stars)}</span></div><div className="sm">{t('player.potential')}: {p.potential} · {t('player.level')}: {p.level}</div>
        <div className="sm">{t('player.value')}: 💰{fmt(p.marketValue)} · {t('player.salary')}: {fmt(p.contract.salary)}</div><div className="sm">{t('player.foot')}: {p.foot === 'L' ? t('player.left') : t('player.right')} · {t('player.weakFoot')}: {'★'.repeat(p.weakFoot)}</div></div></div>
      <div className="grid2" style={{ marginTop: 8 }}>{(attrs as string[]).map((k) => <div key={k}><div className="row sm"><span>{t(`attr.${k}`)}</span><span className="sp" /><b>{(p.attrs as any)[k]}</b></div><Bar v={(p.attrs as any)[k]} kind={(p.attrs as any)[k] > 75 ? 'g' : (p.attrs as any)[k] > 55 ? '' : 'r'} /></div>)}</div>
      <h3 style={{ marginTop: 12 }}>{t('player.skills')}</h3>{p.skills.length ? p.skills.map((k) => <Tag key={k.id} c="y">{t(`skill.${k.id}`)} · {t(SKILL_TIER_KEYS[k.tier])}</Tag>) : <span className="mut sm">-</span>}
      <h3 style={{ marginTop: 12 }}>{t('player.stats')}</h3><div className="grid3 sm center"><span>{t('player.apps')}<br /><b>{p.stats.apps}</b></span><span>{t('player.goals')}<br /><b>{p.stats.goals}</b></span><span>{t('player.assists')}<br /><b>{p.stats.assists}</b></span><span>{t('player.avgRating')}<br /><b>{avg}</b></span><span>{t('player.yellow')}<br /><b>{p.stats.yellow}</b></span><span>{t('player.red')}<br /><b>{p.stats.red}</b></span></div>
      {isMine && <div style={{ marginTop: 10 }}><button className="btn sm" disabled={!star.ok} onClick={() => mut((x: G.Save) => G.starUp(x, p.id))}>⭐ {t('player.starUp')} ({p.devPoints} {t('player.devPoints')})</button>{!star.ok && p.stars < 7 && <span className="sm mut"> {star.missing.join(', ')}</span>}</div>}
      {extra}
    </Modal>
  );
}

// ---- Taktik ----
const OPTS: [keyof Tactics, string, string[], string][] = [
  ['mentality', 'tactic.mentality', ['veryDefensive', 'defensive', 'balanced', 'attacking', 'veryAttacking'], 'mentality.'], ['passing', 'tactic.passing', ['short', 'mixed', 'long', 'direct'], 'passing.'],
  ['attackSide', 'tactic.side', ['left', 'right', 'center', 'both', 'free'], 'side.'], ['press', 'tactic.press', ['low', 'normal', 'high', 'full'], 'press.'], ['defLine', 'tactic.line', ['deep', 'balanced', 'high'], 'line.'],
  ['tempo', 'tactic.tempo', ['slow', 'normal', 'fast'], 'tempo.'], ['possession', 'tactic.possession', ['low', 'normal', 'high'], 'poss.'], ['marking', 'tactic.marking', ['zonal', 'man'], 'marking.'],
  ['tackling', 'tactic.tackling', ['careful', 'aggressive'], 'tackling.'], ['gkDistribution', 'tactic.gk', ['short', 'long'], 'gk.'],
];
const TOGGLES: [keyof Tactics, string][] = [['counter', 'tactic.counter'], ['offsideTrap', 'tactic.offside'], ['timeWasting', 'tactic.timeWasting'], ['wingBacksForward', 'tactic.wbForward'], ['forwardDrops', 'tactic.fwDrop'], ['midfieldSupport', 'tactic.midSupport']];
export function TacticsPanel({ tactics, onChange }: { tactics: Tactics; onChange: (p: Partial<Tactics>) => void }) {
  return <>
    {OPTS.map(([k, label, vals, pre]) => <div key={k}><label>{t(label)}</label><div className="seg">{vals.map((v) => <button key={v} className={(tactics as any)[k] === v ? 'on' : ''} onClick={() => onChange({ [k]: v } as any)}>{t(pre + v)}</button>)}</div></div>)}
    <div className="grid2" style={{ marginTop: 10 }}>{TOGGLES.map(([k, label]) => <button key={k} className={`btn sm ${tactics[k] ? '' : 'sec'}`} onClick={() => onChange({ [k]: !tactics[k] } as any)}>{tactics[k] ? '✓ ' : ''}{t(label)}</button>)}</div>
  </>;
}
export function Tactics_() {
  const s = useSave(), mut = useStore((x) => x.mutate), [pl, setPl] = useState<string>('');
  const xi = s.lineupIds.map((id) => s.players.find((p) => p.id === id)).filter(Boolean) as Player[];
  return (
    <Page title={t('tactic.title')} back>
      <div className="card"><TacticsPanel tactics={s.tactics} onChange={(patch) => mut((x: G.Save) => { x.tactics = { ...x.tactics, ...patch }; })} /><p className="sm mut">{t('tactic.fx.hint')}</p></div>
      <div className="card"><h3>{t('tactic.roles')}</h3>{xi.map((p) => <div className="row" key={p.id} style={{ marginBottom: 6 }}><span className="sm sp">{p.name} ({t(`pos.${p.position}`)})</span>
        <select style={{ width: 150 }} value={s.roles[p.id] || 'none'} onChange={(e) => mut((x: G.Save) => { x.roles[p.id] = e.target.value as any; })}>{ROLES.map((r) => <option key={r.id} value={r.id}>{t(`role.${r.id}`)}</option>)}</select></div>)}</div>
    </Page>
  );
}

// ---- Lig ----
export function League() {
  const s = useSave(); const rows = G.standings(s); const lg = G.leagueOf(s.leagueId);
  const top = [...s.players].sort((a, b) => b.stats.goals - a.stats.goals)[0];
  return (
    <Page title={leagueName(lg, getLang())} nav>
      <div className="card"><h3>{t('league.title')} · {t('league.season')} {s.season}</h3>
        <table className="lt"><thead><tr><th>#</th><th style={{ textAlign: 'start' }}>{t('league.club')}</th><th>{t('league.pow')}</th><th>{t('league.p')}</th><th>{t('league.gd')}</th><th>{t('league.pts')}</th><th>{t('league.form')}</th></tr></thead>
          <tbody>{rows.map((r, i) => { const c = G.clubDef(s, r.id); const up = lg.upSpots && i < lg.upSpots, dn = lg.downSpots && i >= rows.length - lg.downSpots; const pw = r.id === G.MY_ID ? G.setupPower(G.mySetup(s)).effective : Math.round(c.baseOvr);
            return <tr key={r.id} className={`${r.id === G.MY_ID ? 'me' : ''} ${up ? 'up' : ''} ${dn ? 'dn' : ''}`}><td>{i + 1}</td><td className="l"><div className="row"><Emblem club={c} size={22} /><span className="sm">{c.short}</span></div></td><td>{pw}</td><td>{r.played}</td><td>{r.gd}</td><td><b>{r.points}</b></td>
              <td>{r.form.map((f, j) => <span key={j} style={{ color: f === 'W' ? 'var(--green)' : f === 'L' ? 'var(--red)' : 'var(--gold)' }}>●</span>)}</td></tr>; })}</tbody></table>
        <p className="sm mut">{t('league.promotionNote', { n: lg.upSpots, m: lg.downSpots })}</p></div>
      {top && <div className="card"><h3>{t('league.topScorer')} ({t('league.myClub')})</h3><div className="row"><PlayerCard p={top} small /><b>{top.name}</b><span className="sp" /><span className="big gold">{top.stats.goals}</span></div></div>}
      <div className="card"><h3>{t('league.fixtures')}</h3>{s.fixtures.filter((f) => f.round >= s.round && f.round < s.round + 2 && (f.home === G.MY_ID || f.away === G.MY_ID)).map((f) => <div key={f.id} className="row sm"><span>{t('league.round')} {f.round}</span><span className="sp" /><span>{G.clubDef(s, f.home).short} - {G.clubDef(s, f.away).short}</span></div>)}</div>
    </Page>
  );
}

// ---- Transfer ----
export function Transfer() {
  const s = useSave(), mut = useStore((x) => x.mutate), notify = useStore((x) => x.notify);
  const [tab, setTab] = useState<'market' | 'mine'>('market'), [pos, setPos] = useState('ALL'), [det, setDet] = useState<Player | null>(null);
  const list = s.market.filter((p) => pos === 'ALL' || posGroup(p.position) === pos);
  const doBuy = (id: string) => { const r = mut((x: G.Save) => G.buy(x, id)); notify(r.ok ? t('transfer.bought') : t(r.err || 'common.error')); setDet(null); };
  const doSell = (id: string) => { const r = mut((x: G.Save) => G.sell(x, id)); notify(r.ok ? `${t('transfer.sold')} +${fmt(r.net)}` : t(r.err || 'common.error')); setDet(null); };
  const doLoan = (id: string, term: LoanTerm) => { const r = mut((x: G.Save) => G.loanIn(x, id, term)); notify(r.ok ? t('transfer.bought') : t(r.err || 'common.error')); setDet(null); };
  return (
    <Page title={t('transfer.title')} nav>
      <div className="seg" style={{ marginBottom: 8 }}><button className={tab === 'market' ? 'on' : ''} onClick={() => setTab('market')}>{t('transfer.market')}</button><button className={tab === 'mine' ? 'on' : ''} onClick={() => setTab('mine')}>{t('transfer.mySquad')}</button></div>
      <p className="sm mut">{t('transfer.category', { cat: t(s.club.gender === 'M' ? 'club.male' : 'club.female') })} · {t('transfer.capHint')}</p>
      <div className="seg" style={{ marginBottom: 8 }}>{['ALL', 'GK', 'DEF', 'MID', 'ATT'].map((g) => <button key={g} className={pos === g ? 'on' : ''} onClick={() => setPos(g)}>{g === 'ALL' ? t('team.all') : g}</button>)}</div>
      {tab === 'market' ? <div className="card">{list.length === 0 && <span className="mut">{t('transfer.noResults')}</span>}{list.map((p) => <div className="plist" key={p.id} onClick={() => setDet(p)}><PlayerCard p={p} small /><div className="sp"><div className="bold sm">{p.name}</div><div className="sm mut">{t(`pos.${p.position}`)} · {p.age}y · POT {p.potential}</div></div><div className="center"><div className="gold bold">💰{fmt(p.marketValue)}</div></div></div>)}</div>
        : <div className="card">{s.players.map((p) => <div className="plist" key={p.id} onClick={() => setDet(p)}><PlayerCard p={p} small /><div className="sp"><div className="bold sm">{p.name}</div><div className="sm mut">{t('transfer.maxSale')}: {fmt(G.salePrice(s, p))}</div></div><div className="gold bold">💰{fmt(p.marketValue)}</div></div>)}</div>}
      {det && <PlayerDetail p={det} onClose={() => setDet(null)} extra={
        s.market.some((x) => x.id === det.id) ? <div style={{ marginTop: 12 }}><button className="btn full" onClick={() => doBuy(det.id)}>{t('transfer.buy')} 💰{fmt(det.marketValue)}</button>
          <label>{t('transfer.loan')}</label><div className="seg">{([1, 3, 5, 10, 'halfSeason'] as LoanTerm[]).map((term) => <button key={String(term)} onClick={() => doLoan(det.id, term)}>{LOAN_MATCHES[String(term)]} {t('common.matches')}<br />{fmt(loanFee(det.marketValue, term))}</button>)}</div></div>
          : <div style={{ marginTop: 12 }}><div className="sm">{t('transfer.sellFor')}: 💰{fmt(G.salePrice(s, det))} · {t('transfer.tax')}: {fmt(transferTax(G.salePrice(s, det)))}</div><button className="btn danger full" style={{ marginTop: 6 }} onClick={() => doSell(det.id)}>{t('transfer.sell')}</button></div>} />}
    </Page>
  );
}

// ---- Antrenman ----
export function Training() {
  const s = useSave(), mut = useStore((x) => x.mutate), notify = useStore((x) => x.notify);
  const [pid, setPid] = useState(s.players[0]?.id || '');
  const p = s.players.find((x) => x.id === pid) || s.players[0];
  const run = (id: TrainingId) => { const r = mut((x: G.Save) => G.trainPlayer(x, pid, id)); notify(r.ok ? `${t('training.done')}${r.gained?.length ? ' · +1 ' + t(`attr.${r.gained[0]}`) : ''}${r.injured ? ' 🩹' : ''}` : t(r.err || 'common.error')); };
  return (
    <Page title={t('training.title')} back>
      <div className="card"><label>{t('training.pickPlayer')}</label><select value={p.id} onChange={(e) => setPid(e.target.value)}>{s.players.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.ovr}/{x.potential})</option>)}</select>
        <div className="row" style={{ marginTop: 8 }}><PlayerCard p={p} small /><div className="sp sm"><div>{t('player.fitness')}</div><Bar v={p.fitness} kind={p.fitness < 40 ? 'r' : 'g'} /><div className="mut" style={{ marginTop: 4 }}>{t('player.potential')}: {p.potential} · XP {p.xp}</div>{p.fitness < 35 && <div style={{ color: 'var(--red)' }}>{t('training.overtrain')}</div>}</div></div></div>
      <div className="card"><h3>{t('training.boost')}</h3>{Object.entries(s.boosts).filter(([, v]) => v > 0).map(([k, v]) => <Tag key={k} c="g">{t(`boost.${k}`)} · {v}</Tag>)}<p className="sm mut">{t('boost.noStack')}</p></div>
      <div className="grid2">{TRAININGS.filter((tr) => (p.position === 'GK' ? true : tr.id !== 'gkReflex')).map((tr) => <div className="card" key={tr.id} style={{ margin: 0 }}><div className="bold sm">{t(`training.${tr.id === 'recovery' ? 'recoveryName' : tr.id}`)}</div><div className="sm mut">{t('training.cost')}: {tr.cost} · −{tr.fitnessCost}%</div>{tr.team ? <Tag>{t('training.team')}</Tag> : tr.temp ? <Tag c="y">{t('training.temp')}</Tag> : <Tag>{t('training.permanent')}</Tag>}<button className="btn sm full" style={{ marginTop: 6 }} disabled={s.money < tr.cost} onClick={() => run(tr.id)}>{t('training.start')}</button></div>)}</div>
    </Page>
  );
}
export { Page };
