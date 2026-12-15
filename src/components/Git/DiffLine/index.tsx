import React from 'react';
import { View, Text } from 'react-native';

import MatchText from '~/components/commons/MatchText';
import { diffLineKind } from '~/usecase/converter/git.converter';

import styles from './styles';

interface DiffLineProps {
  line: string;
  lineNum?: number;
  matches?: { start: number; end: number; current: boolean }[];
}

const BG_STYLE: Record<string, object> = {
  context: styles.contextBg,
  add: styles.addBg,
  del: styles.delBg,
  hunk: styles.hunkBg,
  meta: styles.metaBg
};

const TEXT_STYLE: Record<string, object> = {
  context: styles.contextText,
  add: styles.addText,
  del: styles.delText,
  hunk: styles.hunkText,
  meta: styles.metaText
};

const DiffLine = ({ line, lineNum, matches }: DiffLineProps) => {
  const kind = diffLineKind(line);
  const isCode = kind === 'add' || kind === 'del' || kind === 'context';
  const sign = kind === 'add' ? '+' : kind === 'del' ? '-' : '';
  const content = isCode ? line.slice(1) : line;
  const adjustedMatches = isCode && matches
    ? matches
        .map((m) => ({ start: m.start - 1, end: m.end - 1, current: m.current }))
        .filter((m) => m.end > 0)
    : matches;

  return (
    <View style={[styles.row, BG_STYLE[kind]]}>
      <Text style={styles.gutterNum}>{lineNum ?? ''}</Text>
      <Text style={[styles.sign, TEXT_STYLE[kind]]}>{sign}</Text>
      <Text style={[styles.content, TEXT_STYLE[kind]]}>
        <MatchText text={content} matches={adjustedMatches} />
      </Text>
    </View>
  );
};

export default React.memo(DiffLine);
