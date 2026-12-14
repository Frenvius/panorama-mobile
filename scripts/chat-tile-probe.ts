import nacl from 'tweetnacl';

import { open, local, request, startPairing, type Json } from './session';

const check = (label: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? ` - ${detail}` : ''}`);
  if (!ok) process.exitCode = 1;
};

const sendTo = process.env.PROBE_SEND;

const waitForAssistant = async (conn: Json, tileId: string, timeoutMs: number) => {
  const deadline = Date.now() + timeoutMs;
  let live = 0;
  const pushed: string[] = [];
  while (Date.now() < deadline) {
    const msg = (await conn.recv())?.json;
    if (msg?.t !== 'evt' || msg.tileId !== tileId) continue;
    if (msg.e === 'live') live += 1;
    const items: Json[] = msg.e === 'chat' && !msg.r.reset ? msg.r.items : [];
    pushed.push(...items.map((i) => String(i.id)));
    const reply = items.find((i) => i.kind === 'assistant');
    if (reply) return { reply: reply.text as string, live, status: msg.r.status, pushed };
  }
  return { reply: null, live, status: null, pushed };
};

const main = async () => {
  const before = await local('state');
  const { offer, address } = await startPairing();
  const keys = nacl.box.keyPair();
  const paired = await open(address, offer.serverKey, keys, { t: 'pair', code: offer.code, name: 'chat-tile-probe' });
  paired.ws.close();
  const conn = await open(address, offer.serverKey, keys, { t: 'auth' });
  const caps = await request(conn, 2, 'caps');
  check('caps include agent.stop', caps.r?.methods?.includes('agent.stop'));

  const tiles = await request(conn, 1, 'tiles.list');
  const chats = tiles.r.filter((t: Json) => t.kind === 'chat');
  check('chat tiles listed', chats.length > 0, chats.map((t: Json) => `${t.tileId}:${t.agent}:${t.status}:${t.title}`).join(' | '));
  const started = chats.filter((t: Json) => t.model !== null);
  check('chat tiles carry lastActivity', started.every((t: Json) => typeof t.lastActivity === 'number'), started.map((t: Json) => `${t.tileId}:${t.lastActivity}`).join(' | '));

  let id = 10;
  for (const tile of chats) {
    const history = await request(conn, id++, 'chat.subscribe', { tileId: tile.tileId });
    const items: Json[] = history.r?.items ?? [];
    const kinds = [...new Set(items.map((i) => i.kind))].join(',');
    check(`chat.subscribe ${tile.tileId}`, history.ok === true, history.ok ? `${items.length} items [${kinds}] offset ${history.r.offset} model ${history.r.model}` : history.err);
    if (history.r?.sessionId) {
      const tail = await request(conn, id++, 'chat.subscribe', { tileId: tile.tileId, sessionId: history.r.sessionId, offset: history.r.offset });
      check(`resume ${tile.tileId}`, tail.ok === true && tail.r.reset === false, `${tail.r?.items.length} new`);
    }
  }

  if (sendTo) {
    const initial = await request(conn, id++, 'chat.subscribe', { tileId: sendTo });
    const known = new Set<string>((initial.r?.items ?? []).map((i: Json) => String(i.id)));
    const sent = await request(conn, id++, 'agent.send', { tileId: sendTo, text: 'Reply with exactly the word pong and nothing else.', images: [], files: [] });
    check('agent.send', sent.ok === true, sent.err ?? '');
    const result = await waitForAssistant(conn, sendTo, 120000);
    check('assistant reply pushed', result.reply !== null, `${result.reply} (live evts ${result.live})`);
    const repeated = result.pushed.filter((pid) => known.has(pid));
    const unique = new Set(result.pushed).size === result.pushed.length;
    check('push sends only new items', repeated.length === 0 && unique, `${result.pushed.length} pushed, ${repeated.length} already known`);
  }

  conn.ws.close();
  const deviceId = paired.welcome?.deviceId;
  await local(`revoke?id=${deviceId}`, 'POST');
  if (!before.enabled) await local('enable?on=0', 'POST');
};

await main();
process.exit();
