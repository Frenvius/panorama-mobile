import type { TextStyle, StyleProp } from 'react-native';
import type { CellSpan } from '~/domain/interfaces/frame.interface';

import React from 'react';
import { Text } from 'react-native';

import { spanStyle } from '~/usecase/converter/frame.converter';

interface GridRowProps {
  spans: CellSpan[];
  signature: string;
  textStyle: StyleProp<TextStyle>;
}

const GridRow = ({ spans, textStyle }: GridRowProps) => (
  <Text style={textStyle} numberOfLines={1} ellipsizeMode="clip">
    {spans.map((span, i) => (
      <Text key={i} style={spanStyle(span)}>
        {span.text}
      </Text>
    ))}
  </Text>
);

const sameRow = (prev: GridRowProps, next: GridRowProps) =>
  prev.signature === next.signature && prev.textStyle === next.textStyle;

export default React.memo(GridRow, sameRow);
