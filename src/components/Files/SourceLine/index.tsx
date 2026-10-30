import React from 'react';
import { View, Text } from 'react-native';

import styles from './styles';

interface SourceLineProps {
  number: number;
  text: string;
  gutter: number;
}

const SourceLine = ({ number, text, gutter }: SourceLineProps) => (
  <View style={styles.line}>
    <Text style={[styles.number, { width: gutter }]}>{number}</Text>
    <Text style={styles.text}>{text || ' '}</Text>
  </View>
);

export default React.memo(SourceLine);
