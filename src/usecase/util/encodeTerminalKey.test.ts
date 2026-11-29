import { encodeTerminalKey } from './encodeTerminalKey';

const check = (key: string, ctrl: boolean, alt: boolean, shift: boolean, expected: string) => {
  if (encodeTerminalKey(key, { ctrl, alt, shift }) !== expected) throw new Error(`Unexpected encoding for ${JSON.stringify(key)}`);
};

check('a', true, false, false, '\x01');
check('x', false, true, false, '\x1bx');
check('a', false, false, true, 'A');
check('\x1b[A', false, false, true, '\x1b[1;2A');
check('\x1b[A', true, true, true, '\x1b[1;8A');
check('\x1b[D', true, false, false, '\x1b[1;5D');
check('\t', false, false, true, '\x1b[Z');
check('\x1b[Z', true, false, false, '\x1b[1;6I');
check('\x1b[3~', true, false, false, '\x1b[3;5~');
check('a', false, false, false, 'a');
