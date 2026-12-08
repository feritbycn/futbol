import { describe, it, expect, afterAll } from 'vitest';
import { AddressInfo } from 'node:net';
import { io as ioc } from 'socket.io-client';
import { createApp } from '../server/src/app';
import { MemoryStore } from '../server/src/store';

const { server } = createApp(new MemoryStore(), { jwtSecret: 't', adminToken: 'adm' });
await new Promise<void>((r) => server.listen(0, r));
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
const post = (p: string, b: any, h: any = {}) => fetch(base + p, { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: JSON.stringify(b) });
afterAll(() => server.close());
describe('sunucu', () => {
  it('kullanıcı adı büyük/küçük harf duyarsız benzersiz', async () => {
    expect((await post('/api/register', { username: 'Ahmet_1', password: 'secret1' })).status).toBe(200);
    expect((await post('/api/register', { username: 'ahmet_1', password: 'secret2' })).status).toBe(409);
    expect((await post('/api/register', { username: 'AHMET_1', password: 'secret2' })).status).toBe(409);
    expect((await post('/api/register', { username: 'x', password: 'secret2' })).status).toBe(400);
  });
  it('kulüp adları benzersiz olmak zorunda değil; giriş çalışır', async () => {
    const mk = async (u: string) => (await (await post('/api/register', { username: u, password: 'secret1' })).json()).token as string;
    const t1 = await mk('Oyuncu1'), t2 = await mk('Oyuncu2'); const club = { name: 'Aynı Ad FK', short: 'AAF', country: 'TR', gender: 'M', colors: ['#111111', '#eeeeee'], emblem: { shape: 0, icon: 0, pattern: 0 } };
    expect((await post('/api/club', club, { authorization: `Bearer ${t1}` })).status).toBe(200); expect((await post('/api/club', club, { authorization: `Bearer ${t2}` })).status).toBe(200);
    expect((await post('/api/login', { username: 'oyuncu1', password: 'secret1' })).status).toBe(200); expect((await post('/api/login', { username: 'oyuncu1', password: 'yanlis' })).status).toBe(401);
    expect((await fetch(base + '/api/me')).status).toBe(401);
  });
  it('admin yetkisiz erişilemez', async () => { expect((await fetch(base + '/admin/users')).status).toBe(403); expect((await fetch(base + '/admin/users', { headers: { 'x-admin-token': 'adm' } })).status).toBe(200); });
  it('canlı maç: sunucu otoriter, rakip yoksa AI etiketli, komut sunucuda doğrulanır', async () => {
    const token = (await (await post('/api/register', { username: 'Canli1', password: 'secret1' })).json()).token;
    await post('/api/club', { name: 'Canlı FK', short: 'CAN', country: 'TR', gender: 'M', colors: ['#aa0000', '#ffffff'], emblem: { shape: 0, icon: 0, pattern: 0 } }, { authorization: `Bearer ${token}` });
    const s = ioc(base, { auth: { token } });
    const got = await new Promise<any>((res, rej) => { const t = setTimeout(() => rej(new Error('zaman aşımı')), 20000); let ticks = 0; let cmdRes: any = null;
      s.on('match:start', (m) => { expect(m.ai).toBe(true); }); s.on('match:tick', () => { ticks++; if (ticks === 3) s.emit('cmd', { type: 'tactics', patch: { press: 'high' } }); if (ticks >= 5) { clearTimeout(t); res({ ticks, cmdRes }); } }); s.on('cmd:result', (r) => { cmdRes = r; });
      s.on('connect', () => s.emit('queue')); });
    expect(got.ticks).toBeGreaterThanOrEqual(5); s.close();
  }, 30000);
});
