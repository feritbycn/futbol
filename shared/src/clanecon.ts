// Klan kasası: değiştirilemez hareket defteri, günlük destek, ortak giriş ve görev ödülleri (saf mantık; sunucu otoriter).
// Gerçek para ve çekilebilir değer yoktur; klan parası yalnızca klan içi oyun değeridir.
export interface ClanEcoCfg {
  adSupport: { enabled: boolean; amount: number; monthlyCap: number };
  joint: { pct: number; reward: number };
  missions: Record<string, { period: 'day' | 'week'; reward: number; need?: number }>;
  dayCap: number; weekCap: number;
}
export const DEFAULT_CLAN_CFG: ClanEcoCfg = {
  adSupport: { enabled: false, amount: 150, monthlyCap: 100000 }, // reklam desteği varsayılan KAPALI
  joint: { pct: 0.75, reward: 200 },
  missions: {
    dailyWins: { period: 'day', reward: 500, need: 10 }, jointTrain: { period: 'day', reward: 300, need: 15 },
    donate: { period: 'day', reward: 500, need: 20000 }, tourEntry: { period: 'day', reward: 750, need: 10 },
    weeklyWins: { period: 'week', reward: 2500, need: 50 },
  },
  dayCap: 1500, weekCap: 8000,
};
export interface Tx { id: number; at: number; actor: number | 'system'; source: string; amt: number; prev: number; next: number; key: string }
export interface Vault {
  balance: number; nextTx: number; txs: Tx[]; keys: Record<string, 1>;
  ad: { month: string; total: number; users: Record<string, string> };
  joint: { day: string; frozen: number[]; logins: number[]; paid: boolean };
  caps: { day: string; dayAmt: number; week: string; weekAmt: number };
}
export const newVault = (): Vault => ({ balance: 0, nextTx: 1, txs: [], keys: {}, ad: { month: '', total: 0, users: {} }, joint: { day: '', frozen: [], logins: [], paid: false }, caps: { day: '', dayAmt: 0, week: '', weekAmt: 0 } });

const IST = 3 * 3600_000; // Europe/Istanbul sabit UTC+3
/** Sunucu gün anahtarı: 00:00 Europe/Istanbul. Veritabanı zamanları UTC kalır. */
export const istDay = (t: number) => new Date(t + IST).toISOString().slice(0, 10);
export const istMonth = (t: number) => istDay(t).slice(0, 7);
export const istWeek = (t: number) => { const d = new Date(t + IST); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };

/** Tek yazma noktası: bakiye yalnızca burada değişir. Aynı key ikinci kez işlenmez. */
export function credit(v: Vault, amt: number, source: string, actor: number | 'system', key: string, now: number): Tx | null {
  if (!Number.isInteger(amt) || amt <= 0 || v.keys[key]) return null;
  v.keys[key] = 1; const tx: Tx = { id: v.nextTx++, at: now, actor, source, amt, prev: v.balance, next: v.balance + amt, key };
  v.balance = tx.next; v.txs.unshift(tx); if (v.txs.length > 500) v.txs.length = 500;
  const ks = Object.keys(v.keys); if (ks.length > 2000) for (const k of ks.slice(0, 1000)) delete v.keys[k];
  return tx;
}
export function spend(v: Vault, amt: number, source: string, actor: number | 'system', key: string, now: number): Tx | null {
  if (!Number.isInteger(amt) || amt <= 0 || v.keys[key] || v.balance < amt) return null;
  v.keys[key] = 1; const tx: Tx = { id: v.nextTx++, at: now, actor, source, amt: -amt, prev: v.balance, next: v.balance - amt, key };
  v.balance = tx.next; v.txs.unshift(tx); if (v.txs.length > 500) v.txs.length = 500; return tx;
}

/** Günlük klan desteği (reklam ödüllü). Bayrak kapalıyken kasa asla artmaz. Hesap başı günde 1 hak, aylık tavan rezervasyonlu. */
export function adSupport(v: Vault, cfg: ClanEcoCfg, uid: number, now: number): { ok: boolean; err?: string; amt?: number } {
  if (!cfg.adSupport.enabled) return { ok: false, err: 'off' };
  const m = istMonth(now), d = istDay(now); if (v.ad.month !== m) v.ad = { month: m, total: 0, users: {} };
  if (v.ad.users[uid] === d) return { ok: false, err: 'limit' };
  const amt = Math.min(cfg.adSupport.amount, cfg.adSupport.monthlyCap - v.ad.total); if (amt <= 0) return { ok: false, err: 'cap' };
  v.ad.total += amt; v.ad.users[uid] = d; // rezervasyon önce
  if (!credit(v, amt, 'adSupport', uid, `ad:${uid}:${d}`, now)) { v.ad.total -= amt; return { ok: false, err: 'dup' }; }
  return { ok: true, amt };
}

/** Ortak giriş: günün ilk girişinde uygun üyeler dondurulur; eşik = ceil(%75 × dondurulan). Klan başına günde bir kez. */
export function jointLogin(v: Vault, cfg: ClanEcoCfg, members: number[], uid: number, now: number): { logins: number; need: number; paid: boolean; reward: number } {
  const d = istDay(now); if (v.joint.day !== d) v.joint = { day: d, frozen: [...members], logins: [], paid: false };
  const need = Math.ceil(cfg.joint.pct * v.joint.frozen.length);
  if (v.joint.frozen.includes(uid) && !v.joint.logins.includes(uid)) v.joint.logins.push(uid);
  let reward = 0;
  if (!v.joint.paid && v.joint.frozen.length > 0 && v.joint.logins.length >= need && credit(v, cfg.joint.reward, 'jointLogin', 'system', `joint:${d}`, now)) { v.joint.paid = true; reward = cfg.joint.reward; }
  return { logins: v.joint.logins.length, need, paid: v.joint.paid, reward };
}

/** Görev ödülü: olay başına bir kez (idempotent), günlük/haftalık tavanlı (tavan aşımında kalan kadar verilir). */
export function missionReward(v: Vault, cfg: ClanEcoCfg, id: string, progress: number, now: number, eventKey?: string): { ok: boolean; err?: string; amt?: number } {
  const m = cfg.missions[id]; if (!m) return { ok: false, err: 'unknown' };
  if (m.need !== undefined && progress < m.need) return { ok: false, err: 'progress' };
  const d = istDay(now), w = istWeek(now), key = `mis:${id}:${eventKey ?? (m.period === 'day' ? d : w)}`;
  if (v.keys[key]) return { ok: false, err: 'done' };
  if (v.caps.day !== d) { v.caps.day = d; v.caps.dayAmt = 0; } if (v.caps.week !== w) { v.caps.week = w; v.caps.weekAmt = 0; }
  const room = Math.min(cfg.dayCap - v.caps.dayAmt, cfg.weekCap - v.caps.weekAmt), amt = Math.min(m.reward, room);
  if (amt <= 0) return { ok: false, err: 'cap' };
  if (!credit(v, amt, `mission:${id}`, 'system', key, now)) return { ok: false, err: 'dup' };
  v.caps.dayAmt += amt; v.caps.weekAmt += amt; return { ok: true, amt };
}
/** Üye bağışı (üyenin altını başka yerde düşülür). Bağış görevi eşik üstündeyse işlenir. */
export function donate(v: Vault, cfg: ClanEcoCfg, uid: number, amount: number, now: number, nonce: string): { ok: boolean; err?: string; mission?: number } {
  if (!Number.isInteger(amount) || amount < 100 || amount > 10_000_000) return { ok: false, err: 'amount' };
  if (!credit(v, amount, 'donation', uid, `don:${uid}:${nonce}`, now)) return { ok: false, err: 'dup' };
  const r = missionReward(v, cfg, 'donate', amount, now); return { ok: true, mission: r.amt };
}
