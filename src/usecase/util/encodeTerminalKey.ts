export interface TerminalModifiers {
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
}

export const encodeTerminalKey = (key: string, { ctrl, alt, shift }: TerminalModifiers): string => {
  if (key === '\x1b[Z') return encodeTerminalKey('\t', { ctrl, alt, shift: true });
  const modifier = 1 + Number(shift) + 2 * Number(alt) + 4 * Number(ctrl);
  if (modifier === 1) return key;
  if (key === '\t' && shift && !ctrl && !alt) return '\x1b[Z';
  if (key === '\t' && modifier > 1) return `\x1b[1;${modifier}I`;
  const cursor = /^\x1b\[([ABCDHF])$/.exec(key);
  if (cursor) return `\x1b[1;${modifier}${cursor[1]}`;
  const tilde = /^\x1b\[(\d+)~$/.exec(key);
  if (tilde) return `\x1b[${tilde[1]};${modifier}~`;
  let result = shift && key.length === 1 ? key.toUpperCase() : key;
  if (ctrl && /^[a-z]$/i.test(result)) result = String.fromCharCode(result.toUpperCase().charCodeAt(0) & 0x1f);
  return alt ? `\x1b${result}` : result;
};
