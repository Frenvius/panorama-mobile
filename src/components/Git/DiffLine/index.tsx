import React from 'react';
import { Text } from 'react-native';

import MatchText from '~/components/commons/MatchText';
import { diffLineKind } from '~/usecase/converter/git.converter';

import styles from './styles';

interface DiffLineProps {
  line: string;
  matches?: { start: number; end: number; current: boolean }[];
}

const DiffLine = ({ line, matches }: DiffLineProps) => <Text style={[styles.line, styles[diffLineKind(line)]]}><MatchText text={line} matches={matches} /></Text>;

export default React.memo(DiffLine);
