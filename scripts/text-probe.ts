import type { TextLine, TextPatch, TextCursor } from '~/domain/interfaces/frame.interface';

import { applyTextPatch } from '~/usecase/converter/frame.converter';

import { HTTP, openPty, request, pairDevice, type Connection } from './session';

const TILE = `probe-text-${Date.now().toString(36)}`;
const COLS = 40;
const STEP_TIMEOUT_MS = 15000;
const MARKER = `reflow-${'x'.repeat(90)}-end`;
const ALT_ON = process.env.PROBE_ALT_ON ?? `Write-Host -NoNewline "$([char]27)[?1049h"`;
const ALT_OFF = process.env.PROBE_ALT_OFF ?? `Write-Host -NoNewline "$([char]27)[?1049l"`;

type Event = { kind: 'text'; patch: TextPatch } | { kind: 'frame' };

const nextEvent = async (conn: Connection): Promise<Event | null> => {
  for (;;) {
    const msg = await conn.recv();
    if (!msg) return null;
    if (msg.tile === TILE) return { kind: 'frame' };
    const evt = msg.json;
    if (evt?.t === 'evt' && evt.e === 'text' && evt.tileId === TILE) return { kind: 'text', patch: evt.r };
  }
};

const results: [string, boolean][] = [];
const check = (name: string, ok: boolean) => {
  results.push([name, ok]);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
};

const main = async () => {
  const device = await pairDevice('text-probe');
  const conn = await device.connect();
  const type = await openPty(TILE, process.cwd(), { cols: COLS, rows: 12 });
  const timer = setTimeout(() => conn.ws.close(), STEP_TIMEOUT_MS * 4);
  let lines: TextLine[] = [];
  let cursor: TextCursor | null = null;
  const until = async (done: (e: Event) => boolean) => {
    const deadline = Date.now() + STEP_TIMEOUT_MS;
    while (Date.now() < deadline) {
      const e = await nextEvent(conn);
      if (!e) return false;
      if (e.kind === 'text') {
        lines = applyTextPatch(lines, e.patch);
        cursor = e.patch.cursor ?? null;
      }
      if (process.env.PROBE_VERBOSE) console.log(e.kind === 'text' ? { ...e.patch, lines: e.patch.lines.map((l) => l.t) } : 'frame');
      if (done(e)) return true;
    }
    return false;
  };
  try {
    for (let i = 0; i < 40; i++) {
      const sub = await request(conn, 100 + i, 'term.subscribe', { tileId: TILE, view: 'text' });
      if (sub.ok) break;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    check('first event is text', await until(() => true).then(() => lines.length > 0));
    type(`echo ${MARKER}\r`);
    const joined = await until(() => lines.some((l) => l.t === MARKER));
    check(`${MARKER.length}-char line on ${COLS} cols arrives as one logical line`, joined);
    const before = lines.length;
    const input = await request(conn, 2, 'term.input', { tileId: TILE, data: 'echo second\r' });
    check('term.input accepted', input.ok === true);
    let incremental = false;
    await until((e) => {
      if (e.kind === 'text' && e.patch.keep > 0) incremental = true;
      return lines.some((l) => l.t === 'second');
    });
    check(`later output is a patch, not a resend (had ${before} lines)`, incremental);
    const atPrompt = await until(() => cursor !== null && cursor[0] === lines.length - 1 && cursor[1] > 0);
    check(`cursor sits on the prompt line (${JSON.stringify(cursor)})`, atPrompt);
    const list = await request(conn, 3, 'tiles.list');
    const snippet = list.r?.find((t: { tileId: string }) => t.tileId === TILE)?.snippet;
    check(`tiles.list snippet is the last command (${JSON.stringify(snippet)})`, snippet?.cmd === 'echo second' && snippet?.text === 'second');
    const promptCol = cursor?.[1] ?? 0;
    type('abc');
    const moved = await until(() => cursor?.[1] === promptCol + 3);
    check(`typing moves the cursor 3 columns (${promptCol} -> ${cursor?.[1]})`, moved);
    type('\x1b');
    type(`${ALT_ON}\r`);
    check('alternate screen falls back to grid frames', await until((e) => e.kind === 'frame'));
    type(`${ALT_OFF}\r`);
    let full = false;
    await until((e) => {
      if (e.kind === 'text') full = e.patch.drop === 0 && e.patch.keep === 0;
      return e.kind === 'text';
    });
    check('leaving the alternate screen resends the full text', full && lines.some((l) => l.t === MARKER));
    check('command and its output stay separate lines', lines.some((l) => l.t === 'second'));
    check('escape bytes never leak into text', !lines.some((l) => l.t.includes('\x1b')));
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
