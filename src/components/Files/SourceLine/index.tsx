import React from 'react';
import { View, Text } from 'react-native';

import MatchText from '~/components/commons/MatchText';

import styles from './styles';

interface SourceLineProps {
  number: number;
  text: string;
  gutter: number;
  matches?: { start: number; end: number; current: boolean }[];
}

const SourceLine = ({ number, text, gutter, matches }: SourceLineProps) => (
  <View style={styles.line}>
    <Text style={[styles.number, { width: gutter }]}>{number}</Text>
    <Text style={styles.text}><MatchText text={text} matches={matches} /></Text>
  </View>
);

export default React.memo(SourceLine);
