// Klan kasası uç noktaları. Sunucu otoriter: bakiye yalnızca shared/clanecon üzerinden değişir; istemci sayı gönderemez.
// Not: tek süreçli kilit (clan başına); çok örnekli kurulumda kv satır kilidi/`SELECT ... FOR UPDATE` gerekir.
import express from 'express';
import { z } from 'zod';
import { DEFAULT_CLAN_CFG, ClanEcoCfg, Vault, newVault, adSupport, jointLogin, missionReward, donate, istDay } from '@fi/shared';
import { Store } from './store';

const locks = new Map<string, Promise<unknown>>();
async function withLock<T>(id: string, fn: () => Promise<T>): Promise<T> {
  const prev = locks.get(id) || Promise.resolve(); let rel!: () => void; const gate = new Promise<void>((r) => (rel = r));
  const run = prev.then(() => gate); locks.set(id, run);
  await prev; try { return await fn(); } finally { rel(); if (locks.get(id) === run) locks.delete(id); }
}
export function registerClanEco(app: express.Express, store: Store, auth: express.RequestHandler, admin: express.RequestHandler, nowFn: () => number) {
  const cfgOf = async (): Promise<ClanEcoCfg> => { const o = (await store.kvGet('clancfg')) || {}; return { ...DEFAULT_CLAN_CFG, ...o, adSupport: { ...DEFAULT_CLAN_CFG.adSupport, ...(o.adSupport || {}) }, joint: { ...DEFAULT_CLAN_CFG.joint, ...(o.joint || {}) } }; };
  const mine = async (uid: number) => { const id = await store.kvGet(`userclan:${uid}`); const c = id ? await store.kvGet(`clan:${id}`) : null; return c && c.members.includes(uid) ? c : null; };
  const run = async <T>(q: express.Request, r: express.Response, fn: (v: Vault, c: any, uid: number, cfg: ClanEcoCfg) => T | Promise<T>) => {
    const uid = (q as any).user.id as number, c = await mine(uid); if (!c) return r.status(403).json({ error: 'clan.none' });
    const out = await withLock(c.id, async () => { const v: Vault = { ...newVault(), ...((await store.kvGet(`clanvault:${c.id}`)) || {}) }; const res = await fn(v, c, uid, await cfgOf()); await store.kvPut(`clanvault:${c.id}`, v); return res; });
    r.json(out);
  };
  const view = (v: Vault, cfg: ClanEcoCfg) => ({ balance: v.balance, txs: v.txs.slice(0, 50), adEnabled: cfg.adSupport.enabled, adMonth: v.ad.total, adCap: cfg.adSupport.monthlyCap, joint: { logins: v.joint.logins.length, frozen: v.joint.frozen.length, paid: v.joint.paid }, caps: v.caps });
  app.get('/api/clan/vault', auth, (q, r) => run(q, r, (v, _c, _u, cfg) => view(v, cfg)));
  app.post('/api/clan/login', auth, (q, r) => run(q, r, (v, c, uid, cfg) => ({ ...jointLogin(v, cfg, c.members, uid, nowFn()), day: istDay(nowFn()), balance: v.balance })));
  app.post('/api/clan/support', auth, (q, r) => run(q, r, (v, _c, uid, cfg) => ({ ...adSupport(v, cfg, uid, nowFn()), balance: v.balance })));
  app.post('/api/clan/donate', auth, (q, r) => {
    const p = z.object({ amount: z.number().int(), nonce: z.string().min(4).max(64) }).safeParse(q.body); if (!p.success) return r.status(400).json({ error: 'invalid' });
    return run(q, r, (v, _c, uid, cfg) => ({ ...donate(v, cfg, uid, p.data.amount, nowFn(), p.data.nonce), balance: v.balance }));
  });
  // Görev ilerlemesi sunucu doğrulamalıdır; burada yalnızca üyenin kendi bildirimi kabul edilir ve eşik/tavan/idempotency uygulanır (maç sonuçları gelecekte sunucu maçından beslenecek).
  app.post('/api/clan/mission', auth, (q, r) => {
    const p = z.object({ id: z.string().max(24), progress: z.number().int().min(0).max(1e9), event: z.string().max(64).optional() }).safeParse(q.body); if (!p.success) return r.status(400).json({ error: 'invalid' });
    return run(q, r, (v, _c, _u, cfg) => ({ ...missionReward(v, cfg, p.data.id, p.data.progress, nowFn(), p.data.event), balance: v.balance }));
  });
  app.put('/admin/clan-config', admin, async (q, r) => { const cur = await cfgOf(); const n = { ...cur, ...q.body, adSupport: { ...cur.adSupport, ...(q.body?.adSupport || {}) } }; await store.kvPut('clancfg', n); r.json(n); });
  app.get('/admin/clan-config', admin, async (_q, r) => r.json(await cfgOf()));
}
