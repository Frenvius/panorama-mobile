import { HTTP, openPty, request, pairDevice, type Json, type Connection } from './session';

const TILE = 'probe-image';
const CWD = process.env.PROBE_CWD ?? process.cwd();
const IMAGE = process.env.PROBE_IMAGE ?? 'assets/icon.png';
const PROMPT = `Use the Read tool on ${IMAGE} and describe it in one short sentence.`;
const START_TIMEOUT_MS = 60000;
const TURN_TIMEOUT_MS = 120000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const waitForChat = async (conn: Connection) => {
  const deadline = Date.now() + START_TIMEOUT_MS;
  for (let id = 100; Date.now() < deadline; id++) {
    const res = await request(conn, id, 'chat.subscribe', { tileId: TILE });
    if (res.ok) return;
    await sleep(1000);
  }
  throw new Error('agent never bound to the tile');
};

const waitForImageRef = async (conn: Connection) => {
  const timer = setTimeout(() => conn.ws.close(), TURN_TIMEOUT_MS);
  for (;;) {
    const msg = await conn.recv();
    if (!msg) throw new Error('turn timed out without a tool image');
    const evt = msg.json;
    if (evt?.t !== 'evt' || evt.e !== 'chat' || evt.tileId !== TILE) continue;
    const ref = evt.r.items.flatMap((i: Json) => i.images ?? [])[0];
    if (ref) {
      clearTimeout(timer);
      return ref as string;
    }
  }
};

const fetchImage = async (conn: Connection, ref: string) => {
  let data = '';
  let mime = '';
  let calls = 0;
  for (let total = Infinity, id = 500; data.length < total; id++) {
    const res = await request(conn, id, 'chat.image', { tileId: TILE, ref, offset: data.length });
    if (!res.ok) throw new Error(`chat.image failed: ${JSON.stringify(res)}`);
    if (!res.r.data) throw new Error('empty chunk before total');
    ({ total, mime } = res.r);
    data += res.r.data;
    calls++;
  }
  return { data, mime, calls };
};

const main = async () => {
  const device = await pairDevice('image-probe');
  const conn = await device.connect();
  const type = await openPty(TILE, CWD);
  try {
    await sleep(1500);
    type(`claude --model haiku ${process.env.PROBE_CLAUDE_ARGS ?? ''}\r`);
    await waitForChat(conn);
    await sleep(2000);
    type(PROMPT);
    await sleep(300);
    type('\r');
    const ref = await waitForImageRef(conn);
    const { data, mime, calls } = await fetchImage(conn, ref);
    const bytes = Buffer.from(data, 'base64');
    const png = bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
    console.log(`ref=${ref} mime=${mime} base64=${data.length} bytes=${bytes.length} chunks=${calls}`);
    console.log(png || jpeg ? 'PASS tool image fetched and decodes' : 'FAIL image bytes have no PNG/JPEG header');
    if (!png && !jpeg) process.exitCode = 1;
  } finally {
    if (!process.env.PROBE_KEEP) await fetch(`${HTTP}/kill?tileId=${TILE}`);
    await device.revoke();
    conn.ws.close();
  }
};

await main();
process.exit();
