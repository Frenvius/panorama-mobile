export interface GridFrame {
  rows: number;
  cols: number;
  cells: string[][];
  attrs: Uint32Array;
  cursorRow: number;
  cursorCol: number;
  cursorHidden: boolean;
}

export type TermView = 'grid' | 'text';

export type TextRun = [length: number, fg: number, bg: number];

export interface TextLine {
  t: string;
  s: TextRun[];
}

export type TextCursor = [line: number, col: number];

export interface TextPatch {
  drop: number;
  keep: number;
  lines: TextLine[];
  cursor?: TextCursor | null;
}

export interface TextScreen {
  base: number;
  lines: TextLine[];
  cursor: TextCursor | null;
}

export type TerminalScreen = { kind: 'grid'; frame: GridFrame } | ({ kind: 'text' } & TextScreen);

export interface CellSpan {
  fg: number;
  text: string;
  bold: boolean;
  italic: boolean;
  bg: number | null;
  underline: boolean;
}
