import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { rmSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';

import { HTTP, request, pairDevice, type Json } from './session';

const STEP_TIMEOUT_MS = 15000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const check = (label: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? ` - ${detail}` : ''}`);
  if (!ok) process.exitCode = 1;
};

const openUi = async () => {
  const ws = new WebSocket(`${HTTP.replace('http', 'ws')}/ui`);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  return ws;
};

const makeRepo = () => {
  const cwd = mkdtempSync(join(tmpdir(), 'panorama-rewind-'));
  const git = (...args: string[]) => spawnSync('git', ['-c', 'user.name=probe', '-c', 'user.email=probe@localhost', ...args], { cwd });
  git('init');
  writeFileSync(join(cwd, 'tracked.txt'), 'one\n');
  git('add', '.');
  git('commit', '-m', 'init');
  return cwd;
};

const removeRepo = (cwd: string) => {
  try {
    rmSync(cwd, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
  } catch (error) {
    console.log(`left ${cwd} behind, the agent still holds it: ${String(error)}`);
  }
};

const main = async () => {
  const cwd = makeRepo();
  const ui = await openUi();
  const device = await pairDevice('rewind-probe');
  const conn = await device.connect();
  let id = 1;
  const call = (method: string, params: Json = {}) => request(conn, id++, method, params);
  let tileId: string | null = null;

  const history = async () => (await call('chat.subscribe', { tileId })).r as Json;
  const prompts = (body: Json): Json[] => body.items.filter((item: Json) => item.kind === 'user');
  const settledWith = async (count: number) => {
    const deadline = Date.now() + STEP_TIMEOUT_MS;
    while (Date.now() < deadline) {
      const body = await history();
      if (prompts(body).length >= count && body.status !== 'busy') return body;
      await sleep(300);
    }
    throw new Error(`no settled chat with ${count} prompts: ${JSON.stringify(await history()).slice(0, 800)}`);
  };
  const sendAndStop = async (text: string, count: number) => {
    const sent = await call('agent.send', { tileId, text });
    if (!sent.ok) throw new Error(sent.err);
    await sleep(1500);
    await call('agent.stop', { tileId });
    return settledWith(count);
  };

  try {
    const caps = await call('caps');
    check('caps list agent.rewind', caps.r.methods.includes('agent.rewind'));
    const opened = await call('chat.open', { cwd });
    if (!opened.ok) throw new Error(opened.err);
    tileId = opened.r.tileId as string;

    await sendAndStop('first probe prompt', 1);
    const both = await sendAndStop('second probe prompt', 2);
    const [first, second] = prompts(both);
    writeFileSync(join(cwd, 'tracked.txt'), 'changed\n');
    writeFileSync(join(cwd, 'added.txt'), 'new\n');

    const badRestore = await call('agent.rewind', { tileId, itemId: first.id, restore: 'nope' });
    const badItem = await call('agent.rewind', { tileId, itemId: '999999', restore: 'files' });
    check('bad input is refused', !badRestore.ok && !badItem.ok, `${badRestore.err} / ${badItem.err}`);

    const files = await call('agent.rewind', { tileId, itemId: second.id, restore: 'files' });
    const text = readFileSync(join(cwd, 'tracked.txt'), 'utf8').replace('\r\n', '\n');
    check('files are restored', files.ok && text === 'one\n' && !existsSync(join(cwd, 'added.txt')), files.err);
    check('files keep the conversation', prompts(await history()).length === 2);

    const talk = await call('agent.rewind', { tileId, itemId: second.id, restore: 'conversation' });
    check('the prompt comes back', talk.ok && talk.r.text === 'second probe prompt', talk.err ?? talk.r.text);
    const left = prompts(await history());
    check('the conversation is cut at the message', left.length === 1 && left[0].id === first.id, left.map((p) => p.text).join(' | '));

    const all = await call('agent.rewind', { tileId, itemId: first.id, restore: 'both' });
    check('rewind to the first message empties the chat', all.ok && prompts(await history()).length === 0, all.err);
  } finally {
    if (tileId) await call('tile.close', { tileId });
    conn.ws.close();
    ui.close();
    await device.revoke();
    removeRepo(cwd);
  }
};

await main();
process.exit();
