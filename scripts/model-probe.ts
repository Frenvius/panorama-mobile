import { HTTP, request, pairDevice, type Json, type Connection } from './session';

const CWD = process.env.PROBE_CWD ?? process.cwd();
const TURN_TIMEOUT_MS = 30000;

const check = (label: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? ` - ${detail}` : ''}`);
  if (!ok) process.exitCode = 1;
};

const openUi = async () => {
  const events: Json[] = [];
  const ws = new WebSocket(`${HTTP.replace('http', 'ws')}/ui`);
  ws.onmessage = (e) => events.push(JSON.parse(String(e.data)));
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  return { ws, events };
};

const waitForReply = async (conn: Connection, tileId: string) => {
  const timer = setTimeout(() => conn.ws.close(), TURN_TIMEOUT_MS);
  for (;;) {
    const msg = await conn.recv();
    if (!msg) return null;
    const evt = msg.json;
    if (evt?.t !== 'evt' || evt.e !== 'chat' || evt.tileId !== tileId) continue;
    const reply = evt.r.items.find((item: Json) => item.kind === 'assistant');
    if (reply) {
      clearTimeout(timer);
      return `${reply.text} (${evt.r.model}, ${evt.r.effort})`;
    }
  }
};

const main = async () => {
  const ui = await openUi();
  const device = await pairDevice('model-probe');
  const conn = await device.connect();
  let id = 1;
  const call = (method: string, params: Json = {}) => request(conn, id++, method, params);
  let tileId: string | null = null;
  try {
    const caps = await call('caps');
    check('caps list agent.models and agent.select', ['agent.models', 'agent.select'].every((m) => caps.r.methods.includes(m)));
    const opened = await call('chat.open', { cwd: CWD });
    if (!opened.ok) throw new Error(opened.err);
    tileId = opened.r.tileId as string;

    const options = await call('agent.models', { tileId });
    const models: Json[] = options.r?.models ?? [];
    check('agent.models lists models', models.length > 0, `${models.map((m) => m.id).join(', ')} | current ${options.r?.model} ${options.r?.effort}`);
    const target = models.find((m) => m.id.includes('haiku') && m.efforts?.length > 1) ?? models.find((m) => m.efforts?.length > 1);
    if (!target) throw new Error('no model with effort levels');
    const [first, second] = target.efforts;

    await call('chat.subscribe', { tileId });
    const picked = await call('agent.select', { tileId, model: target.id, effort: first });
    check('agent.select model and effort', picked.ok, picked.err);
    const after = await call('agent.models', { tileId });
    check('the choice is stored', after.r.model === target.id && after.r.effort === first, `${after.r.model} ${after.r.effort}`);
    const event = ui.events.find((e) => e.t === 'tile.selection' && e.tileId === tileId);
    check('the desktop is told', event?.chatSelection.model === target.id && event?.chatSelection.effort === first);
    const badModel = await call('agent.select', { tileId, model: 'nope' });
    const badEffort = await call('agent.select', { tileId, effort: 'nope' });
    check('unknown values are refused', !badModel.ok && !badEffort.ok, `${badModel.err} / ${badEffort.err}`);

    const other = options.r.providers.find((p: Json) => p.provider !== options.r.provider);
    if (other) {
      const switched = await call('agent.select', { tileId, provider: other.provider, model: other.models[0].id });
      const pending = await call('agent.models', { tileId });
      check('another provider can be picked', switched.ok && pending.r.provider === other.provider, `${pending.r.provider} ${pending.r.model}`);
      const told = ui.events.findLast((e) => e.t === 'tile.selection' && e.tileId === tileId);
      check('the desktop is told the provider', told?.chatSelection.provider === other.provider);
      await call('agent.select', { tileId, provider: options.r.provider, model: target.id, effort: first });
      const back = await call('agent.models', { tileId });
      check('the pick can be undone', back.r.provider === options.r.provider && back.r.model === target.id, `${back.r.provider} ${back.r.model}`);
    }

    if (process.env.PROBE_SEND) {
      await call('agent.send', { tileId, text: 'Reply with only the word pong.' });
      const reply = await waitForReply(conn, tileId);
      check('a turn runs on the choice', reply !== null, reply ?? 'no reply');
      await call('agent.select', { tileId, effort: second });
      await call('agent.send', { tileId, text: 'Repeat your previous answer.' });
      const resumed = await waitForReply(conn, tileId);
      check('the conversation survives an effort change', resumed?.toLowerCase().includes('pong') === true, resumed ?? 'no reply');
    }
  } finally {
    if (tileId) await call('tile.close', { tileId });
    conn.ws.close();
    ui.ws.close();
    await device.revoke();
  }
};

await main();
process.exit();
