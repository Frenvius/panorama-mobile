/// <reference types="node" />
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { rmSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';

import { HTTP, openPty, request, pairDevice, type Connection, type Json } from './session';

const TILE = `probe-tools-${Date.now().toString(36)}`;
const STEP_TIMEOUT_MS = 20000;
const REPO_PREFIX = 'panorama-tools-';

const results: [string, boolean][] = [];
const check = (name: string, ok: boolean) => {
  results.push([name, ok]);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const git = (cwd: string, ...args: string[]) => {
  const proc = spawnSync('git', ['-C', cwd, ...args]);
  if (proc.status !== 0) throw new Error(`git ${args.join(' ')}: ${proc.stderr.toString()}`);
};

const sweepOldRepos = () => {
  for (const name of readdirSync(tmpdir()).filter((n) => n.startsWith(REPO_PREFIX))) {
    try {
      rmSync(join(tmpdir(), name), { recursive: true, force: true });
    } catch {
      console.log(`skip ${name}: still held by a closing shell`);
    }
  }
};

const makeRepo = () => {
  sweepOldRepos();
  const dir = mkdtempSync(join(tmpdir(), REPO_PREFIX));
  const scripts = { hello: 'echo hello-from-run', build: 'echo built-ok' };
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'probe', scripts }));
  writeFileSync(join(dir, 'a.txt'), 'one\n');
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'add', '.');
  git(dir, '-c', 'user.name=probe', '-c', 'user.email=probe@local', 'commit', '-qm', 'init');
  writeFileSync(join(dir, 'a.txt'), 'one\nchanged\n');
  writeFileSync(join(dir, 'new.txt'), 'brand new\n');
  return dir;
};

let nextId = 1;
const call = (conn: Connection, m: string, p: Json = {}) => request(conn, nextId++, m, p);

const poll = async (conn: Connection, m: string, p: Json, done: (r: Json) => boolean) => {
  const deadline = Date.now() + STEP_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const res = await call(conn, m, p);
    if (res.ok && done(res.r)) return res.r as Json;
    await sleep(300);
  }
  return null;
};

const watchUi = async () => {
  const ws = new WebSocket(`${HTTP.replace('http', 'ws')}/ui`);
  const events: Json[] = [];
  ws.onmessage = (e) => events.push(JSON.parse(String(e.data)));
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  return { ws, events };
};

const main = async () => {
  const repo = makeRepo();
  const device = await pairDevice('tools-probe');
  const conn = await device.connect();
  const timer = setTimeout(() => conn.ws.close(), STEP_TIMEOUT_MS * 6);
  let uiTile: string | null = null;
  const ptys: { close: () => void }[] = [];
  try {
    ptys.push(await openPty(TILE, repo));
    const overview = await poll(conn, 'run.list', { tileId: TILE }, () => true);
    const commands = (overview?.commands ?? []) as Json[];
    check(
      'run.list classifies commands',
      commands.some((c) => c.cmd === 'bun run hello' && c.kind === 'run') &&
        commands.some((c) => c.cmd === 'bun run build' && c.kind === 'build')
    );
    check('run.list reports no sessions yet', overview?.run.state === 'none' && overview?.build.state === 'none');

    const started = await call(conn, 'run.start', { tileId: TILE, cmd: 'bun run build', kind: 'build' });
    check('run.start accepted', started.ok === true && started.r.sessionId === `build:${TILE}`);
    const built = await poll(conn, 'run.list', { tileId: TILE }, (r) => r.build.state === 'exited');
    check(`build exits 0 (${built?.build.lastLine})`, built?.build.exitCode === 0);
    const again = await call(conn, 'run.start', { tileId: TILE, cmd: 'bun run hello', kind: 'run' });
    check('run and build coexist per tile', again.ok === true && again.r.sessionId === `run:${TILE}`);
    await poll(conn, 'run.list', { tileId: TILE }, (r) => r.run.state === 'exited');
    await call(conn, 'run.stop', { tileId: TILE, kind: 'run' });
    const dismissed = await poll(conn, 'run.list', { tileId: TILE }, () => true);
    check('run.stop on an exited run dismisses it', dismissed?.run.state === 'none' && dismissed?.build.state === 'exited');
    await call(conn, 'run.stop', { tileId: TILE, kind: 'build' });

    const status = await call(conn, 'git.status', { tileId: TILE });
    const files = (status.r?.files ?? []) as Json[];
    check(`git.status branch ${status.r?.branch}`, status.ok === true && status.r.branch === 'main');
    check(
      'git.status lists modified and untracked',
      files.some((f) => f.path === 'a.txt' && f.status === 'M') && files.some((f) => f.path === 'new.txt' && f.status === '?')
    );
    const diff = await call(conn, 'git.diff', { tileId: TILE, path: 'a.txt' });
    check('git.diff shows the added line', diff.ok === true && String(diff.r.diff).includes('\n+changed'));
    const untracked = await call(conn, 'git.diff', { tileId: TILE, path: 'new.txt' });
    check('git.diff of an untracked file is all additions', String(untracked.r?.diff).includes('+brand new'));
    const escape = await call(conn, 'git.diff', { tileId: TILE, path: '../outside.txt' });
    check('git.diff rejects paths outside the repo', escape.ok === false);

    const listing = await call(conn, 'fs.list', { tileId: TILE });
    const names = (listing.r?.entries ?? []).map((e: { name: string }) => e.name);
    check(`fs.list lists the folder without .git (${names.join(', ')})`, names.includes('a.txt') && !names.includes('.git'));
    const read = await call(conn, 'fs.read', { tileId: TILE, path: 'a.txt' });
    check('fs.read returns the working copy', read.r?.text === 'one\nchanged\n' && read.r?.binary === false);
    const outside = await call(conn, 'fs.read', { tileId: TILE, path: '../a.txt' });
    check('fs.read rejects paths outside the folder', outside.ok === false);

    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0]).toString('base64');
    const attached = await call(conn, 'agent.attach', { tileId: TILE, data: jpeg, mime: 'image/jpeg' });
    const attachedPath = String(attached.r?.path ?? '');
    check(`agent.attach saves into panorama-paste (${attachedPath})`, /panorama-paste[\\/]phone_.*\.jpg$/.test(attachedPath));
    if (attachedPath) rmSync(attachedPath, { force: true });
    const badMime = await call(conn, 'agent.attach', { tileId: TILE, data: jpeg, mime: 'text/html' });
    check('agent.attach rejects non-image types', badMime.ok === false);
    const forged = await call(conn, 'agent.send', { tileId: TILE, text: 'x', images: [join(repo, 'a.txt')] });
    check(`agent.send rejects images outside panorama-paste (${forged.err})`, forged.ok === false);

    const headless = await call(conn, 'tile.open', { cwd: repo });
    if (headless.ok) {
      console.log('SKIP tile.open without a window (a Panorama window is connected)');
      await fetch(`${HTTP}/kill?tileId=${headless.r.tileId}`);
    } else {
      check(`tile.open without a window fails (${headless.err})`, true);
    }
    const badAgent = await call(conn, 'tile.open', { cwd: repo, agent: 'rm -rf' });
    check('tile.open rejects unknown agents', badAgent.ok === false);
    const ui = await watchUi();
    const opened = await call(conn, 'tile.open', { cwd: repo });
    uiTile = opened.r?.tileId ?? null;
    await sleep(300);
    const event = ui.events.find((e) => e.t === 'tile.open');
    check('tile.open reaches the window', opened.ok === true && event?.tileId === uiTile && event?.cwd === repo);
    if (uiTile) ptys.push(await openPty(uiTile, repo));
    const listed = await poll(conn, 'tiles.list', {}, (r) => (r as Json[]).some((t) => t.tileId === uiTile));
    check('the new tile shows up in tiles.list', listed !== null);
    ui.ws.close();
  } finally {
    clearTimeout(timer);
    ptys.forEach((pty) => pty.close());
    await fetch(`${HTTP}/kill?tileId=${TILE}`);
    if (uiTile) await fetch(`${HTTP}/kill?tileId=${uiTile}`);
    await device.revoke();
    conn.ws.close();
  }
  const failed = results.filter(([, ok]) => !ok).length;
  console.log(`${results.length - failed}/${results.length} passed`);
  process.exit(failed ? 1 : 0);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
