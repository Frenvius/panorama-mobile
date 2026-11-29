import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/pages/TerminalPage/index.tsx', import.meta.url), 'utf8');
const part = (start, end) => source.slice(source.indexOf(start), source.indexOf(end));
const actions = [
  part('  const paste =', '\n  const submit ='),
  part('  const sendPrompt =', '\n  const interrupt ='),
  part('  const runCommand =', '\n  const actions:')
].join('\n');
const createActions = new Function('readText', 'sendKey', 'Alert', 'setError', 'client', 'tile', 'agent', 'setCommandsOpen', 'commandInput',
  new Bun.Transpiler({ loader: 'ts' }).transformSync(`${actions}\nreturn { paste, runCommand };`));

test('paste confirms multiline text and sends it unchanged', async () => {
  const sent = [];
  let buttons;
  let clipboard = 'one';
  const { paste } = createActions(() => Promise.resolve(clipboard), (text) => sent.push(text), {
    alert: (title, message, choices) => { expect(title).toBe('Paste 3 lines into the terminal?'); buttons = choices; }
  }, () => {}, null, 'tile', '', () => {}, () => {});
  paste();
  await Promise.resolve();
  expect(sent).toEqual(['one']);
  clipboard = 'one\r\ntwo\n';
  paste();
  await Promise.resolve();
  expect(sent).toEqual(['one']);
  buttons[1].onPress();
  expect(sent).toEqual(['one', clipboard]);
});

test('quick prompt sends only its text', async () => {
  const requests = [];
  const { runCommand } = createActions(() => {}, () => {}, {}, () => {}, {
    request: async (...args) => requests.push(args)
  }, 'tile', 'agent', () => {}, () => {});
  runCommand({ kind: 'prompt', text: 'hello' });
  await Promise.resolve();
  expect(requests).toEqual([['agent.send', { tileId: 'tile', text: 'hello' }]]);
});
