export interface TextMatch {
  line: number;
  start: number;
  end: number;
}

export const findMatches = (lines: string[], query: string): TextMatch[] => {
  if (!query) return [];
  const pattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  const matches: TextMatch[] = [];
  lines.forEach((text, line) => {
    for (const match of text.matchAll(pattern)) {
      matches.push({ line, start: match.index, end: match.index + match[0].length });
    }
  });
  return matches;
};
