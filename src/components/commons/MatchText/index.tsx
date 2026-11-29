import React from 'react';
import { Text } from 'react-native';

import styles from './styles';

interface MatchTextProps {
  text: string;
  matches?: { start: number; end: number; current: boolean }[];
}

const MatchText = ({ text, matches }: MatchTextProps) => {
  if (!matches?.length) return <>{text || ' '}</>;
  let offset = 0;
  return <>{matches.map((match) => {
    const before = text.slice(offset, match.start);
    offset = match.end;
    return <React.Fragment key={match.start}>{before}<Text style={match.current ? styles.current : styles.match}>{text.slice(match.start, match.end)}</Text></React.Fragment>;
  })}{text.slice(offset)}</>;
};

export default React.memo(MatchText);
