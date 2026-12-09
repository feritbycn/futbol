import { describe, it, expect } from 'vitest';
import { newVault, credit, spend, adSupport, jointLogin, missionReward, donate, istDay, istWeek, DEFAULT_CLAN_CFG as D, ClanEcoCfg } from '@fi/shared';

const DAY = 86400000, T0 = Date.parse('2026-03-02T05:00:00Z'); // pazartesi 08:00 İstanbul
const on: ClanEcoCfg = { ...D, adSupport: { ...D.adSupport, enabled: true } };
describe('klan kasası', () => {
  it('defter değişmez: önceki/sonraki bakiye zinciri, aynı anahtar iki kez işlenmez, eksiye düşülmez', () => {
    const v = newVault(); credit(v, 500, 'a', 1, 'k1', T0); expect(credit(v, 500, 'a', 1, 'k1', T0)).toBeNull(); credit(v, 250, 'b', 'system', 'k2', T0);
    expect(spend(v, 9999, 's', 1, 'k3', T0)).toBeNull(); spend(v, 100, 's', 1, 'k4', T0);
    expect(v.balance).toBe(650); expect(v.txs.map((t) => [t.prev, t.next])).toEqual([[750, 650], [500, 750], [0, 500]]);
    expect(credit(v, -5, 'x', 1, 'k9', T0)).toBeNull(); expect(credit(v, 1.5, 'x', 1, 'k10', T0)).toBeNull();
  });
  it('gün anahtarı Europe/Istanbul 00:00 (UTC 21:00)', () => {
    expect(istDay(Date.parse('2026-03-02T20:59:59Z'))).toBe('2026-03-02'); expect(istDay(Date.parse('2026-03-02T21:00:00Z'))).toBe('2026-03-03'); expect(istWeek(T0)).toBe('2026-03-02');
  });
  it('reklam desteği: bayrak kapalıyken kasa artmaz; hesap başı günde 1 hak', () => {
    const v = newVault(); expect(adSupport(v, D, 1, T0).err).toBe('off'); expect(v.balance).toBe(0);
    expect(adSupport(v, on, 1, T0).amt).toBe(150); expect(adSupport(v, on, 1, T0 + 1000).err).toBe('limit'); expect(adSupport(v, on, 1, T0 + DAY).ok).toBe(true); expect(v.balance).toBe(300);
  });
  it('20 üye × 30 gün = 90.000; 31 gün = 93.000; 50 üye aylık 100.000 ile sınırlı', () => {
    let v = newVault(); for (let d = 0; d < 30; d++) for (let u = 1; u <= 20; u++) adSupport(v, on, u, Date.parse('2026-04-01T06:00:00Z') + d * DAY); expect(v.balance).toBe(90000);
    v = newVault(); for (let d = 0; d < 31; d++) for (let u = 1; u <= 20; u++) adSupport(v, on, u, Date.parse('2026-03-01T06:00:00Z') + d * DAY); expect(v.balance).toBe(93000);
    v = newVault(); for (let d = 0; d < 31; d++) for (let u = 1; u <= 50; u++) adSupport(v, on, u, Date.parse('2026-03-01T06:00:00Z') + d * DAY); expect(v.balance).toBe(100000); expect(adSupport(v, on, 51, Date.parse('2026-03-31T07:00:00Z')).err).toBe('cap');
    expect(adSupport(v, on, 1, Date.parse('2026-04-01T06:00:00Z')).ok).toBe(true); // yeni ay tavanı sıfırlar
  });
  it('ortak giriş: dondurulan 20 üyede eşik 15; klan başına günde bir kez +200; sonradan katılan sayılmaz', () => {
    const v = newVault(), mem = Array.from({ length: 20 }, (_, i) => i + 1); let paid = 0;
    for (let u = 1; u <= 14; u++) expect(jointLogin(v, D, mem, u, T0).paid).toBe(false);
    expect(jointLogin(v, D, mem, 15, T0).reward).toBe(200); for (let u = 16; u <= 20; u++) paid += jointLogin(v, D, mem, u, T0).reward; expect(paid).toBe(0); expect(jointLogin(v, D, mem, 1, T0).reward).toBe(0); expect(v.balance).toBe(200);
    expect(jointLogin(v, D, [...mem, 99], 99, T0 + DAY).paid).toBe(false); // yeni gün: 21 dondurulur, 99 sayılır, eşik 16
    const w = newVault(); jointLogin(w, D, [1, 2, 3, 4], 1, T0); expect(jointLogin(w, D, [1, 2, 3, 4, 5], 5, T0).logins).toBe(1); // dondurulmuş liste dışı sayılmaz
    expect(jointLogin(w, D, [1, 2, 3, 4], 2, T0).need).toBe(3);
  });
  it('görevler: eşik, olay başına bir kez, günlük 1.500 / haftalık 8.000 tavan', () => {
    const v = newVault(); expect(missionReward(v, D, 'dailyWins', 9, T0).err).toBe('progress'); expect(missionReward(v, D, 'dailyWins', 10, T0).amt).toBe(500); expect(missionReward(v, D, 'dailyWins', 12, T0).err).toBe('done');
    expect(missionReward(v, D, 'jointTrain', 15, T0).amt).toBe(300); expect(donate(v, D, 1, 20000, T0, 'n1').mission).toBe(500); expect(missionReward(v, D, 'tourEntry', 10, T0, 'e1').amt).toBe(200); // günlük tavan 1.500 → kalan 200
    expect(missionReward(v, D, 'tourEntry', 10, T0, 'e2').err).toBe('cap');
    expect(donate(v, D, 1, 20000, T0, 'n1').err).toBe('dup'); expect(missionReward(v, D, 'nope', 1, T0).err).toBe('unknown');
    const w = newVault(); let got = 0; for (let d = 0; d < 7; d++) { for (const id of ['dailyWins', 'jointTrain', 'donate']) got += missionReward(w, D, id, 99999, T0 + d * DAY).amt || 0; got += missionReward(w, D, 'tourEntry', 99, T0 + d * DAY, `t${d}`).amt || 0; }
    got += missionReward(w, D, 'weeklyWins', 50, T0 + 6 * DAY).amt || 0; expect(got).toBeLessThanOrEqual(8000); expect(w.balance).toBe(got);
  });
});
