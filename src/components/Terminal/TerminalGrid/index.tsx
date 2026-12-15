import type { LayoutChangeEvent } from 'react-native';
import type { GridFrame } from '~/domain/interfaces/frame.interface';

import React from 'react';
import { ScrollView, Text, View } from 'react-native';

import { MONO_FONT, MAX_TERMINAL_FONT } from '~/usecase/util/constants';
import { DEFAULT_PREFS, usePrefs } from '~/usecase/context/PrefsContext';
import { rowSpans, rowSignature } from '~/usecase/converter/frame.converter';

import GridRow from './GridRow';
import styles, { GRID_PADDING } from './styles';

interface TerminalGridProps {
  width: number;
  frame: GridFrame;
}

const PROBE_SIZE = 10;
const PROBE_TEXT = 'M'.repeat(20);

const TerminalGrid = ({ frame, width }: TerminalGridProps) => {
  const { prefs } = usePrefs();
  const [charRatio, setCharRatio] = React.useState<number | null>(null);

  const measureProbe = (e: LayoutChangeEvent) => setCharRatio(e.nativeEvent.layout.width / PROBE_TEXT.length / PROBE_SIZE);

  const baseFontSize =
    charRatio && frame.cols > 0
      ? Math.min(MAX_TERMINAL_FONT, (width - GRID_PADDING * 2) / (frame.cols * charRatio))
      : null;

  const fontSize = baseFontSize ? baseFontSize * (prefs.terminalFontSize / DEFAULT_PREFS.terminalFontSize) : null;
  const gridWidth = fontSize && charRatio ? frame.cols * fontSize * charRatio + GRID_PADDING * 2 : 0;
  const overflows = gridWidth > width + 1;

  const textStyle = React.useMemo(
    () => (fontSize ? [styles.row, { fontSize, lineHeight: fontSize * 1.25, fontFamily: MONO_FONT }] : null),
    [fontSize]
  );

  const rows = React.useMemo(
    () =>
      Array.from({ length: frame.rows }, (_, row) => ({
        spans: rowSpans(frame, row),
        signature: rowSignature(frame, row)
      })),
    [frame]
  );

  const grid = (
    <View style={overflows ? [styles.grid, { minWidth: Math.ceil(gridWidth) }] : styles.grid}>
      <Text
        numberOfLines={1}
        onLayout={measureProbe}
        style={[styles.probe, { fontSize: PROBE_SIZE, fontFamily: MONO_FONT }]}
      >
        {PROBE_TEXT}
      </Text>
      {textStyle &&
        rows.map((row, i) => (
          <GridRow key={i} spans={row.spans} signature={row.signature} textStyle={textStyle} />
        ))}
    </View>
  );

  if (overflows) {
    return (
      <ScrollView horizontal style={styles.scroll} nestedScrollEnabled>
        {grid}
      </ScrollView>
    );
  }

  return grid;
};

export default TerminalGrid;
