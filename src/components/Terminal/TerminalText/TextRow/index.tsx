import type { TextLine } from '~/domain/interfaces/frame.interface';

import React from 'react';
import { Text } from 'react-native';

import { lineSpans, spanStyle } from '~/usecase/converter/frame.converter';

import styles from './styles';

interface TextRowProps {
  line: TextLine;
  cursorCol: number;
}

const TextRow = ({ line, cursorCol }: TextRowProps) => (
  <Text style={styles.row} selectable>
    {line.t.length === 0 && cursorCol < 0
      ? ' '
      : lineSpans(line, cursorCol).map((span, i) => (
          <Text key={i} style={spanStyle(span)}>
            {span.text}
          </Text>
        ))}
  </Text>
);

export default React.memo(TextRow);
