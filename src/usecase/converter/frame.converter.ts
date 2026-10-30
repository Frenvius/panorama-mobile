import type { TextStyle } from 'react-native';
import type { CellSpan, TextLine, GridFrame, TextPatch } from '~/domain/interfaces/frame.interface';

const FLAG_BOLD = 1;
const FLAG_ITALIC = 2;
const FLAG_UNDERLINE = 4;
const BG_SET = 0x80000000;

export const DEFAULT_FG = 0xc7d0e0;
export const DEFAULT_BG = 0x0b0e14;

const cellSpan = (fg: number, bg: number | null, flags: number, text: string): CellSpan => ({
  fg,
  bg,
  text,
  bold: (flags & FLAG_BOLD) !== 0,
  italic: (flags & FLAG_ITALIC) !== 0,
  underline: (flags & FLAG_UNDERLINE) !== 0
});

const cursorColIn =(frame: GridFrame, row: number): number =>
  !frame.cursorHidden && frame.cursorRow === row ? frame.cursorCol : -1;

export const rowSpans = (frame: GridFrame, row: number): CellSpan[] => {
  const spans: CellSpan[] = [];
  const chars = frame.cells[row] ?? [];
  const cursorCol = cursorColIn(frame, row);
  let prevKey = '';
  for (let col = 0; col < frame.cols; col++) {
    const at = (row * frame.cols + col) * 2;
    const fgWord = frame.attrs[at] ?? DEFAULT_FG;
    const bgWord = frame.attrs[at + 1] ?? 0;
    const flags = fgWord >>> 24;
    let fg = fgWord & 0xffffff;
    let bg: number | null = bgWord & BG_SET ? bgWord & 0xffffff : null;
    if (col === cursorCol) {
      const under = bg ?? DEFAULT_BG;
      bg = fg;
      fg = under;
    }
    const key = `${fg}:${bg}:${flags}`;
    const ch = chars[col] ?? ' ';
    if (key === prevKey) {
      spans[spans.length - 1].text += ch;
      continue;
    }
    prevKey = key;
    spans.push(cellSpan(fg, bg, flags, ch));
  }
  return spans;
};

const cursorSpan = (span: CellSpan, text: string): CellSpan => ({
  ...span,
  text,
  fg: span.bg ?? DEFAULT_BG,
  bg: span.fg
});

const glyphLength = (text: string, at: number): number => {
  const code = text.charCodeAt(at);
  return code >= 0xd800 && code <= 0xdbff ? 2 : 1;
};

const splitAtCursor = (spans: CellSpan[], col: number): CellSpan[] => {
  let start = 0;
  for (let i = 0; i < spans.length; i++) {
    const span = spans[i];
    const end = start + span.text.length;
    if (col < end) {
      const at = col - start;
      const glyph = span.text.slice(at, at + glyphLength(span.text, at));
      const parts = [
        { ...span, text: span.text.slice(0, at) },
        cursorSpan(span, glyph),
        { ...span, text: span.text.slice(at + glyph.length) }
      ];
      return [...spans.slice(0, i), ...parts, ...spans.slice(i + 1)].filter((part) => part.text.length > 0);
    }
    start = end;
  }
  const padding = cellSpan(DEFAULT_FG, null, 0, ' '.repeat(col - start));
  return [...spans, padding, cursorSpan(padding, ' ')].filter((part) => part.text.length > 0);
};

export const lineSpans = (line: TextLine, cursorCol = -1): CellSpan[] => {
  let at = 0;
  const spans = line.s.map(([length, fgWord, bgWord]) => {
    const text = line.t.slice(at, at + length);
    at += length;
    return cellSpan(fgWord & 0xffffff, bgWord & BG_SET ? bgWord & 0xffffff : null, fgWord >>> 24, text);
  });
  return cursorCol < 0 ? spans : splitAtCursor(spans, cursorCol);
};

export const applyTextPatch = (lines: TextLine[], patch: TextPatch): TextLine[] =>
  lines.slice(patch.drop, patch.drop + patch.keep).concat(patch.lines);

export const spanStyle = (span: CellSpan): TextStyle => ({
  color: hexColor(span.fg),
  backgroundColor: span.bg === null ? undefined : hexColor(span.bg),
  fontWeight: span.bold ? '700' : undefined,
  fontStyle: span.italic ? 'italic' : undefined,
  textDecorationLine: span.underline ? 'underline' : undefined
});

export const rowSignature = (frame: GridFrame, row: number): string => {
  const start = row * frame.cols * 2;
  const attrs = frame.attrs.subarray(start, start + frame.cols * 2).join(',');
  return `${cursorColIn(frame, row)}|${(frame.cells[row] ?? []).join('')}|${attrs}`;
};

export const hexColor = (rgb: number): string => `#${rgb.toString(16).padStart(6, '0')}`;
