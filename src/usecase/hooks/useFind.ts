import React from 'react';
import { FlatList } from 'react-native';

import { findMatches } from '~/usecase/util/findMatches';

export const useFind = (lines: string[]) => {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [selected, setSelected] = React.useState(0);
  const list = React.useRef<FlatList<string>>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const matches = React.useMemo(() => findMatches(lines, query), [lines, query]);
  const current = matches.length ? selected % matches.length : 0;
  const byLine = React.useMemo(() => {
    const result = new Map<number, { start: number; end: number; current: boolean }[]>();
    matches.forEach((match, index) => {
      const row = result.get(match.line) ?? [];
      row.push({ start: match.start, end: match.end, current: index === current });
      result.set(match.line, row);
    });
    return result;
  }, [matches, current]);

  React.useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (open && matches[current]) list.current?.scrollToIndex({ index: matches[current].line, viewPosition: 0.5 });
  }, [open, matches, current]);
  React.useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const changeQuery = (value: string) => {
    setQuery(value);
    setSelected(0);
  };
  const move = (delta: number) => {
    if (matches.length) setSelected((current + delta + matches.length) % matches.length);
  };
  const scrollFailed = (info: { index: number; averageItemLength: number }) => {
    list.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: false });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => list.current?.scrollToIndex({ index: info.index, viewPosition: 0.5 }), 100);
  };
  return { open, setOpen, query, changeQuery, current, matches, byLine, move, list, scrollFailed };
};
