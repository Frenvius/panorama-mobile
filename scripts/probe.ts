import nacl from 'tweetnacl';

import { decodeFrame } from '~/adapter/codec/frame.codec';

import { HTTP, open, local, request, startPairing, type Json } from './session';

const check = (label: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? ` - ${detail}` : ''}`);
  if (!ok) process.exitCode = 1;
};

const main = async () => {
  const before = await local('state');
  const { pairing, offer, address } = await startPairing();
  check('pairing uri parses', true, pairing.uri.slice(0, 60));
  console.log(`addresses offered: ${offer.addresses.join(', ')}`);

  const stranger = nacl.box.keyPair();
  const denied = await open(address, offer.serverKey, stranger, { t: 'auth' });
  check('unpaired key is denied', denied.welcome?.t === 'denied');

  const wrongCode = await open(address, offer.serverKey, stranger, { t: 'pair', code: '0000000000000000', name: 'x' });
  check('wrong pairing code is denied', wrongCode.welcome?.t === 'denied');

  const keys = nacl.box.keyPair();
  const paired = await open(address, offer.serverKey, keys, { t: 'pair', code: offer.code, name: 'probe' });
  check('pairing succeeds', paired.welcome?.t === 'welcome', JSON.stringify(paired.welcome));
  paired.ws.close();

  const reuse = await open(address, offer.serverKey, nacl.box.keyPair(), { t: 'pair', code: offer.code, name: 'y' });
  check('pairing code is single use', reuse.welcome?.t === 'denied');

  const conn = await open(address, offer.serverKey, keys, { t: 'auth' });
  check('paired key authenticates', conn.welcome?.t === 'welcome');
  const tiles = await request(conn, 1, 'tiles.list');
  check('tiles.list', tiles.ok === true, `${tiles.r.length} tiles`);
  const dormantCount = tiles.r.filter((t: Json) => t.dormant === true).length;
  const workerCount = tiles.r.filter((t: Json) => t.worker != null).length;
  const workspaceCount = tiles.r.filter((t: Json) => t.workspace != null).length;
  console.log(`tiles breakdown: ${dormantCount} dormant, ${workerCount} workers, ${workspaceCount} workspace-tagged`);
  const target =
    tiles.r.find((t: Json) => t.alive && t.kind === 'terminal' && !t.worker) ??
    tiles.r.find((t: Json) => t.alive && t.kind === 'terminal');
  if (target) {
    const sub = await request(conn, 2, 'term.subscribe', { tileId: target.tileId });
    check('term.subscribe', sub.ok === true, target.tileId);
    let frame: Uint8Array | undefined;
    while (!frame) {
      const msg = await conn.recv();
      if (msg?.tile === target.tileId) frame = msg?.frame;
    }
    const grid = decodeFrame(frame!);
    check('frame decodes', grid !== null && grid.cells.length === grid.rows, `${grid?.rows}x${grid?.cols}`);
    const text = grid?.cells.map((c) => c.join('').trimEnd()).filter(Boolean).slice(-5).join('\n');
    console.log(`--- last lines of ${target.title ?? target.tileId} ---\n${text}\n---`);
  }
  const agentTile = tiles.r.find((t: Json) => t.agent === 'claude');
  if (agentTile) {
    const history = await request(conn, 4, 'chat.subscribe', { tileId: agentTile.tileId });
    check('chat.subscribe', history.ok === true, history.ok ? `${history.r.items.length} items` : history.err);
    const tail = await request(conn, 5, 'chat.subscribe', {
      tileId: agentTile.tileId,
      sessionId: history.r?.sessionId,
      offset: history.r?.offset
    });
    check('chat.subscribe resumes from offset', tail.ok === true && tail.r.reset === false, `${tail.r?.items.length} new`);
    const off = await request(conn, 6, 'chat.unsubscribe', { tileId: agentTile.tileId });
    check('chat.unsubscribe', off.ok === true);
  }
  const bad = await request(conn, 3, 'nope');
  check('unknown method errors', bad.ok === false, bad.err);
  conn.ws.close();

  const deviceId = paired.welcome?.deviceId;
  const after = await local(`revoke?id=${deviceId}`, 'POST');
  check('revoke removes device', !after.devices.some((d: Json) => d.id === deviceId));
  const revoked = await open(address, offer.serverKey, keys, { t: 'auth' });
  check('revoked key is denied', revoked.welcome?.t === 'denied');
  if (!before.enabled) await local('enable?on=0', 'POST');

  const evil = await fetch(`${HTTP}/mobile/pair`, { method: 'POST', headers: { Origin: 'https://evil.example' } });
  check('foreign origin rejected', evil.status === 403);
};

await main();
process.exit();
