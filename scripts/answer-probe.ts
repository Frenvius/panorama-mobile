import { existsSync, rmSync } from 'node:fs';

import { HTTP, openPty, request, pairDevice, type Json, type Connection } from './session';

const TILE = `probe-answer-${Date.now().toString(36)}`;
const CWD = process.env.PROBE_CWD ?? process.cwd();
const START_TIMEOUT_MS = 60000;
const STEP_TIMEOUT_MS = 120000;
const RUN = (marker: string) =>
  `Use the Bash tool to run exactly this command and nothing else: node -e "require('fs').writeFileSync('${marker}.tmp','x')". Then reply with one word.`;
const ASK =
  'Use the AskUserQuestion tool to ask me which color I prefer, with the options Red, Green and Blue. Then reply with only the color I picked.';
const PLAN =
  "Make a two-line plan to create the file plan-probe.tmp containing hi in the current folder and call ExitPlanMode with it. Once approved, create the file.";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let reqId = 100;

const results: [string, boolean][] = [];
const check = (name: string, ok: boolean) => {
  results.push([name, ok]);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
};

const marker = (name: string) => `${CWD}\\${name}.tmp`;
const cleanup = (...names: string[]) => names.forEach((n) => rmSync(marker(n), { force: true }));

const waitForChat = async (conn: Connection) => {
  const deadline = Date.now() + START_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const res = await request(conn, reqId++, 'chat.subscribe', { tileId: TILE });
    if (res.ok) return res.r;
    await sleep(1000);
  }
  throw new Error('agent never bound to the tile');
};

const until = async (conn: Connection, done: (chat: Json) => boolean) => {
  const deadline = Date.now() + STEP_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const msg = await conn.recv();
    if (!msg) return null;
    const evt = msg.json;
    if (evt?.t !== 'evt' || evt.e !== 'chat' || evt.tileId !== TILE) continue;
    seen.push(...evt.r.items);
    console.log(`  chat status=${evt.r.status} prompt=${evt.r.prompt?.kind ?? null}:${evt.r.prompt?.id ?? ''}`);
    if (done(evt.r)) return evt.r;
  }
  return null;
};

const prompted = (kind: string) => (chat: Json) => chat.status === 'waiting' && chat.prompt?.kind === kind;
const idle = (chat: Json) => chat.status === 'idle' && !chat.prompt;

const answer = (conn: Connection, prompt: Json, value: Json) =>
  request(conn, reqId++, 'agent.answer', { tileId: TILE, promptId: prompt.id, answer: value });

const send = async (type: (d: string) => void, text: string) => {
  type(text);
  await sleep(300);
  type('\r');
};

const seen: Json[] = [];

const lastAssistant = () => [...seen].reverse().find((i: Json) => i.kind === 'assistant')?.text ?? '';

const toolSteps = async (conn: Connection, type: (d: string) => void) => {
  await send(type, RUN('answer-allow'));
  const ask = await until(conn, prompted('tool'));
  check('tool prompt carries an id and the command', Boolean(ask?.prompt?.id) && String(ask?.prompt?.summary).includes('answer-allow'));
  const stale = await request(conn, reqId++, 'agent.answer', { tileId: TILE, promptId: 'nope', answer: { action: 'allow' } });
  check('a stale prompt id is refused', stale.ok === false);
  check('allow accepted', (await answer(conn, ask!.prompt, { action: 'allow' })).ok === true);
  await until(conn, idle);
  check('allowed command ran', existsSync(marker('answer-allow')));

  await send(type, RUN('answer-deny'));
  const deny = await until(conn, prompted('tool'));
  check('deny accepted', (await answer(conn, deny!.prompt, { action: 'deny' })).ok === true);
  await until(conn, idle);
  check('denied command did not run', !existsSync(marker('answer-deny')));
};

const questionStep = async (conn: Connection, type: (d: string) => void) => {
  await send(type, ASK);
  const ask = await until(conn, prompted('question'));
  const question = ask?.prompt?.questions?.[0];
  check('question prompt lists the options', question?.options?.map((o: Json) => o.label).join() === 'Red,Green,Blue');
  const partial = await answer(conn, ask!.prompt, { answers: {} });
  check('an unanswered question is refused', partial.ok === false);
  check('answer accepted', (await answer(conn, ask!.prompt, { answers: { [question.question]: 'Blue' } })).ok === true);
  await until(conn, (chat) => idle(chat) && /blue/i.test(lastAssistant()));
  check('Claude got the picked option', /blue/i.test(lastAssistant()));
};

const planSteps = async (conn: Connection, type: (d: string) => void) => {
  type('/exit\r');
  await sleep(3000);
  type('claude --model haiku --permission-mode plan\r');
  await sleep(8000);
  await waitForChat(conn);
  await send(type, PLAN);
  const first = await until(conn, prompted('plan'));
  check('plan prompt carries the plan text', String(first?.prompt?.plan).includes('plan-probe'));
  const revise = await answer(conn, first!.prompt, { action: 'revise', feedback: 'Also print DONE after creating the file.' });
  check('revise accepted', revise.ok === true);
  const second = await until(conn, (chat) => {
    if (prompted('tool')(chat)) {
      const p = { tileId: TILE, promptId: chat.prompt.id, answer: { action: 'allow' } };
      conn.send({ t: 'req', id: reqId++, m: 'agent.answer', p });
    }
    return prompted('plan')(chat) && chat.prompt.id !== first!.prompt.id;
  });
  check('Claude came back with a revised plan', /done/i.test(String(second?.prompt?.plan)));
  check('approve accepted', (await answer(conn, second!.prompt, { action: 'approve', mode: 'acceptEdits' })).ok === true);
  await until(conn, (chat) => idle(chat) && existsSync(marker('plan-probe')));
  check('approved plan ran without another prompt', existsSync(marker('plan-probe')));
};

const main = async () => {
  cleanup('answer-allow', 'answer-deny', 'plan-probe');
  const device = await pairDevice('answer-probe');
  const conn = await device.connect();
  const type = await openPty(TILE, CWD);
  const timer = setTimeout(() => conn.ws.close(), START_TIMEOUT_MS * 2 + STEP_TIMEOUT_MS * 8);
  try {
    await sleep(1500);
    type('claude --model haiku --permission-mode default\r');
    await waitForChat(conn);
    await sleep(2000);
    await toolSteps(conn, type);
    await questionStep(conn, type);
    await planSteps(conn, type);
  } finally {
    clearTimeout(timer);
    await fetch(`${HTTP}/kill?tileId=${TILE}`);
    await device.revoke();
    conn.ws.close();
    cleanup('answer-allow', 'answer-deny', 'plan-probe');
  }
  const failed = results.filter(([, ok]) => !ok).length;
  console.log(`${results.length - failed}/${results.length} passed`);
  if (failed > 0) process.exitCode = 1;
};

await main();
process.exit();
