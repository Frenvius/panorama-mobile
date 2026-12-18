import type { SentFile } from '~/domain/interfaces/chat.interface';

const TITLE_SUFFIX = /\s+(?:"[^"]*"|'[^']*'|\([^)]*\))$/;

export const normalizeTarget = (raw: string): string => {
  const trimmed = raw.trim();
  if (trimmed.startsWith('<')) {
    const end = trimmed.indexOf('>');
    if (end > 0) return trimmed.slice(1, end);
  }
  return trimmed.replace(TITLE_SUFFIX, '');
};

const safeDecode = (value: string): string => {
  try {
    return decodeURI(value);
  } catch {
    return value;
  }
};

export const toLinkedFiles = (files: SentFile[] | undefined): Map<string, SentFile> => {
  const map = new Map<string, SentFile>();
  for (const file of files ?? []) {
    if (file.target) map.set(normalizeTarget(file.target), file);
  }
  return map;
};

export const findLinkedFile = (files: Map<string, SentFile>, href: string): SentFile | null => {
  if (files.size === 0) return null;
  const target = normalizeTarget(href);
  return files.get(target) ?? files.get(safeDecode(target)) ?? null;
};

interface InlineToken {
  type: string;
  raw: string;
  href?: string;
}

export type InlineSegment<T> = { kind: 'inline'; tokens: T[] } | { kind: 'image'; file: SentFile };

const isBlank = <T extends InlineToken>(tokens: T[]) => tokens.every((token) => token.raw.trim() === '');

export const splitLinkedImages = <T extends InlineToken>(tokens: T[], files: Map<string, SentFile>): InlineSegment<T>[] => {
  const segments: InlineSegment<T>[] = [];
  let run: T[] = [];
  const flush = () => {
    if (run.length > 0 && !isBlank(run)) segments.push({ kind: 'inline', tokens: run });
    run = [];
  };
  for (const token of tokens) {
    const file = token.type === 'image' && token.href ? findLinkedFile(files, token.href) : null;
    if (!file?.image) {
      run.push(token);
      continue;
    }
    flush();
    segments.push({ kind: 'image', file });
  }
  flush();
  return segments;
};
