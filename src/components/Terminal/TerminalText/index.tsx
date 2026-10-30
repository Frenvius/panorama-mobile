import type { ListRenderItem } from 'react-native';
import type { TextLine, TextScreen } from '~/domain/interfaces/frame.interface';

import React from 'react';
import { FlatList } from 'react-native';

import TextRow from './TextRow';
import styles from './styles';

interface TerminalTextProps {
  screen: TextScreen;
}

interface Row {
  id: string;
  line: TextLine;
  cursorCol: number;
}

const renderRow: ListRenderItem<Row> = ({ item }) => <TextRow line={item.line} cursorCol={item.cursorCol} />;

const rowKey = (row: Row) => row.id;

const TerminalText = ({ screen }: TerminalTextProps) => {
  const { lines, base, cursor } = screen;
  const newestFirst = React.useMemo(
    () =>
      lines
        .map((line, i) => ({ id: String(base + i), line, cursorCol: cursor?.[0] === i ? cursor[1] : -1 }))
        .reverse(),
    [lines, base, cursor]
  );

  return (
    <FlatList
      inverted
      data={newestFirst}
      keyExtractor={rowKey}
      renderItem={renderRow}
      style={styles.terminal}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
    />
  );
};

export default TerminalText;
