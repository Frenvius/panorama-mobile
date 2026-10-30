import { decodeFrame } from '~/adapter/codec/frame.codec';

import { HTTP, openPty, request, pairDevice, type Json, type Connection } from './session';

const TILE = 'probe-perm';
const CWD = process.env.PROBE_CWD ?? process.cwd();
const START_TIMEOUT_MS = 60000;
const STEP_TIMEOUT_MS = 90000;
const ALLOW = '\r';
const DENY = '\x1b';
const ASK = (marker: string) =>
  `Use the Bash tool to run exactly this command and nothing else: node -e "require('fs').writeFileSync('${marker}.tmp','x')". Then reply with one word.`;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const results: [string, boolean][] = [];
const check = (name: string, ok: boolean) => {
  results.push([name, ok]);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
};

const screenText = async (conn: Connection) => {
  await request(conn, 3, 'term.subscribe', { tileId: TILE });
  for (;;) {
    const msg = await conn.recv();
    if (msg?.tile !== TILE || !msg.frame) continue;
    await request(conn, 4, 'term.unsubscribe', { tileId: TILE });
    const grid = decodeFrame(msg.frame);
    return grid?.cells.map((c) => c.join('').trimEnd()).filter(Boolean).join('\n') ?? '';
  }
};

const waitForChat = async (conn: Connection) => {
  const deadline = Date.now() + START_TIMEOUT_MS;
  for (let id = 100; Date.now() < deadline; id++) {
    const res = await request(conn, id, 'chat.subscribe', { tileId: TILE });
    if (res.ok) return;
    await sleep(1000);
  }
  throw new Error(`agent never bound to the tile; screen:\n${await screenText(conn)}`);
};

const until = async (conn: Connection, done: (chat: Json) => boolean) => {
  const deadline = Date.now() + STEP_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const msg = await conn.recv();
    if (!msg) return null;
    const evt = msg.json;
    if (evt?.t !== 'evt' || evt.e !== 'chat' || evt.tileId !== TILE) continue;
    const kinds = evt.r.items.map((i: Json) => i.kind).join(',');
    console.log(`  chat status=${evt.r.status} prompt=${JSON.stringify(evt.r.prompt)} items=[${kinds}]`);
    if (done(evt.r)) return evt.r;
  }
  return null;
};

const askAndAnswer = async (conn: Connection, type: (d: string) => void, marker: string, key: string) => {
  type(ASK(marker));
  await sleep(300);
  type('\r');
  const waiting = await until(conn, (chat) => chat.status === 'waiting' && chat.prompt);
  check(`${marker}: permission prompt reaches the phone (${waiting?.prompt?.tool})`, waiting?.prompt?.tool === 'Bash');
  check(`${marker}: prompt summary carries the command`, String(waiting?.prompt?.summary).includes(marker));
  const answer = await request(conn, 50, 'term.input', { tileId: TILE, data: key });
  check(`${marker}: answer key accepted`, answer.ok === true);
  return until(conn, (chat) => chat.status === 'idle');
};

const main = async () => {
  const device = await pairDevice('permission-probe');
  const conn = await device.connect();
  const bad = await request(conn, 1, 'push.register', { token: 'https://example.com/x' });
  check('push.register rejects a non-Expo token', bad.ok === false);
  const good = await request(conn, 2, 'push.register', { token: 'ExponentPushToken[panorama-probe]' });
  check('push.register accepts an Expo token', good.ok === true);
  const type = await openPty(TILE, CWD);
  const timer = setTimeout(() => conn.ws.close(), START_TIMEOUT_MS + STEP_TIMEOUT_MS * 4);
  try {
    await sleep(1500);
    type(`claude --model haiku --permission-mode default\r`);
    await waitForChat(conn);
    await sleep(2000);
    const allowed = await askAndAnswer(conn, type, 'perm-allow', ALLOW);
    check('allow: prompt clears once Claude goes idle', allowed !== null && allowed.prompt === null);
    const denied = await askAndAnswer(conn, type, 'perm-deny', DENY);
    check('deny: Claude stops without running the tool', denied !== null && denied.prompt === null);
  } finally {
    clearTimeout(timer);
    await fetch(`${HTTP}/kill?tileId=${TILE}`);
    await device.revoke();
    conn.ws.close();
  }
  const failed = results.filter(([, ok]) => !ok).length;
  console.log(`${results.length - failed}/${results.length} passed`);
  if (failed > 0) process.exitCode = 1;
};

await main();
process.exit();
