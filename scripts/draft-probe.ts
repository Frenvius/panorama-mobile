import { HTTP, request, pairDevice, type Json } from './session';

const TILE = `draft-probe-${Date.now()}`;

const check = (label: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? ` - ${detail}` : ''}`);
  if (!ok) process.exitCode = 1;
};

const desktop = async (text?: string): Promise<Json> => {
  const init = text === undefined ? {} : { method: 'POST', body: JSON.stringify({ text, origin: 'probe-desktop' }) };
  return (await fetch(`${HTTP}/chat-sessions/draft?tileId=${TILE}`, init)).json();
};

const main = async () => {
  const ui = new WebSocket(`${HTTP.replace('http', 'ws')}/ui`);
  const uiEvents: Json[] = [];
  ui.onmessage = (event) => uiEvents.push(JSON.parse(String(event.data)));
  await new Promise((resolve) => (ui.onopen = resolve));

  const { connect, revoke } = await pairDevice('draft-probe');
  const conn = await connect();
  const nextDraft = async (): Promise<Json> => {
    for (;;) {
      const msg = (await conn.recv())?.json;
      if (!msg) throw new Error('closed');
      if (msg.t === 'evt' && msg.e === 'draft') return msg;
    }
  };

  try {
    const empty = await request(conn, 1, 'chat.draft', { tileId: TILE });
    check('unknown tile has an empty draft', empty.r?.text === '' && empty.r?.at === 0);

    const typed = await desktop('typed on the desktop ');
    const pushed = await nextDraft();
    check('desktop typing reaches the phone', pushed.tileId === TILE && pushed.r.text === 'typed on the desktop ' && pushed.r.at === typed.at);

    const saved = await request(conn, 2, 'chat.setDraft', { tileId: TILE, text: 'edited on the phone' });
    const read = await desktop();
    check('phone typing reaches the brain', read.text === 'edited on the phone' && read.at === saved.r.at);
    await new Promise((resolve) => setTimeout(resolve, 300));
    const seen = uiEvents.filter((e) => e.t === 'chat.draft' && e.tileId === TILE);
    check('desktop window is told about it', seen.at(-1)?.text === 'edited on the phone' && seen.at(-1)?.origin !== 'probe-desktop');

    await desktop('');
    const cleared = await nextDraft();
    check('sending on the desktop clears the phone, with no echo in between', cleared.r.text === '');
  } finally {
    conn.ws.close();
    ui.close();
    await desktop('');
    await revoke();
  }
};

await main();
process.exit();
