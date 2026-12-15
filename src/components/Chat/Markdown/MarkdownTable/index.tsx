import type { Tokens } from 'marked';

import React from 'react';
import { usePrefs } from '~/usecase/context/PrefsContext';
import { View, Text, ScrollView } from 'react-native';

import MarkdownInline from '~/components/Chat/Markdown/MarkdownInline';
import { asMarkedTokens } from '~/usecase/converter/markdown.converter';

import styles from './styles';

interface MarkdownTableProps {
  table: Tokens.Table;
}

const CHAR_WIDTH = 8;
const MIN_COLUMN = 64;
const MAX_COLUMN = 240;

const columnWidths = (table: Tokens.Table) =>
  table.header.map((_, column) => {
    const longest = Math.max(...[table.header, ...table.rows].map((row) => row[column]?.text.length ?? 0));
    return Math.min(MAX_COLUMN, Math.max(MIN_COLUMN, longest * CHAR_WIDTH + 16));
  });

const MarkdownTable = ({ table }: MarkdownTableProps) => {
  const { prefs } = usePrefs();
  const widths = React.useMemo(() => columnWidths(table), [table]);

  const renderRow = (cells: Tokens.TableCell[], key: number) => (
    <View key={key} style={[styles.row, key === 0 && styles.headerRow]}>
      {cells.map((cell, column) => (
        <Text key={column} selectable style={[styles.cell, cell.header && styles.headerCell, { width: widths[column] * prefs.chatFontSize / 15, fontSize: 13 * prefs.chatFontSize / 15, lineHeight: 18 * prefs.chatFontSize / 15 }]}>
          <MarkdownInline tokens={asMarkedTokens(cell.tokens)} />
        </Text>
      ))}
    </View>
  );

  return (
    <ScrollView horizontal style={styles.scroll} showsHorizontalScrollIndicator={false}>
      <View style={styles.table}>
        {renderRow(table.header, 0)}
        {table.rows.map((row, i) => renderRow(row, i + 1))}
      </View>
    </ScrollView>
  );
};

export default MarkdownTable;
