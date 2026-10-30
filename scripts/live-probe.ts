import { decodeFrame } from '~/adapter/codec/frame.codec';

import { HTTP, openPty, request, pairDevice, type Json, type Connection } from './session';

const TILE = 'probe-live';
const CWD = process.env.PROBE_CWD ?? process.cwd();
const PROMPT = process.env.PROBE_PROMPT ?? 'Write one paragraph of about 120 words about rivers. Do not use any tools.';
const PROMPT_DELAY_MS = Number(process.env.PROBE_PROMPT_DELAY_MS ?? 2000);
const START_TIMEOUT_MS = 60000;
const TURN_TIMEOUT_MS = 90000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const screenText = async (conn: Connection) => {
  await request(conn, 1, 'term.subscribe', { tileId: TILE });
  for (;;) {
    const msg = await conn.recv();
    if (msg?.tile !== TILE || !msg.frame) continue;
    await request(conn, 2, 'term.unsubscribe', { tileId: TILE });
    const grid = decodeFrame(msg.frame);
    return grid?.cells.map((c) => c.join('').trimEnd()).filter(Boolean).join('\n') ?? '';
  }
};

const waitForChat = async (conn: Connection) => {
  const deadline = Date.now() + START_TIMEOUT_MS;
  for (let id = 100; Date.now() < deadline; id++) {
    const res = await request(conn, id, 'chat.subscribe', { tileId: TILE });
    if (res.ok) return res.r;
    await sleep(1000);
  }
  throw new Error(`agent never bound to the tile; screen:\n${await screenText(conn)}`);
};

const watchTurn = async (conn: Connection, startedAt: number) => {
  const timer = setTimeout(() => conn.ws.close(), TURN_TIMEOUT_MS);
  let sawText = false;
  let answered = false;
  for (;;) {
    const msg = await conn.recv();
    if (!msg) return false;
    const evt = msg.json;
    if (evt?.t !== 'evt' || evt.tileId !== TILE) continue;
    const at = `${String(Date.now() - startedAt).padStart(6)}ms`;
    if (evt.e === 'live') {
      const live: Json = evt.r;
      sawText ||= live.phase === 'text';
      console.log(`${at} live  seq=${live.seq} phase=${live.phase} chars=${live.text.length} ${live.tool ?? ''}`);
    }
    if (evt.e === 'chat') {
      const kinds = evt.r.items.map((i: Json) => i.kind).join(',');
      answered ||= evt.r.items.some((i: Json) => i.kind === 'assistant');
      console.log(`${at} chat  status=${evt.r.status} items=[${kinds}]`);
      if (answered && sawText && evt.r.status === 'idle') {
        clearTimeout(timer);
        return true;
      }
    }
  }
};

const main = async () => {
  const device = await pairDevice('live-probe');
  const conn = await device.connect();
  const type = await openPty(TILE, CWD);
  try {
    await sleep(1500);
    type(`claude --model haiku ${process.env.PROBE_CLAUDE_ARGS ?? ''}\r`);
    await waitForChat(conn);
    console.log(`agent bound, sending prompt in ${PROMPT_DELAY_MS}ms`);
    await sleep(PROMPT_DELAY_MS);
    type(PROMPT);
    await sleep(300);
    type('\r');
    const done = await watchTurn(conn, Date.now());
    console.log(done ? 'PASS turn streamed and settled' : 'FAIL turn did not settle in time');
    if (!done) process.exitCode = 1;
  } finally {
    await fetch(`${HTTP}/kill?tileId=${TILE}`);
    await device.revoke();
    conn.ws.close();
  }
};

await main();
process.exit();
